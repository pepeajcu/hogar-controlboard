import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Esquema de la aplicación.
 *
 * Toda tabla de dominio lleva `household_id NOT NULL` desde esta primera
 * migración (constitución, principio 4), pero SIN Row-Level Security: hay un
 * solo hogar y las políticas no protegerían de nada todavía (ver
 * tech-spec.md, Decisión 1). El día que exista un segundo hogar real, esto
 * se revisa — no antes.
 *
 * Solo se modelan aquí las tablas de las fases 0 y 1. Las de IA (fase 2) y
 * comidas (fase 3) se documentan en tech-spec.md y se crean cuando toque, no
 * antes: constitución, principio 4 aplicado también a la anticipación.
 */

// --- Enumerados ---------------------------------------------------------

export const memberRole = pgEnum("member_role", ["adulto", "nino"]);

export const frecuencia = pgEnum("frecuencia", [
  "diaria",
  "semanal",
  "quincenal",
  "mensual",
  "trimestral",
]);

export const completionEstado = pgEnum("completion_estado", [
  "hecha",
  "omitida",
  "reasignada",
]);

// --- Hogar y acceso ------------------------------------------------------

export const households = pgTable("households", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: text("nombre").notNull(),
  creadoEn: timestamp("creado_en", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Una persona del hogar. Sin email ni contraseña (ver tech-spec.md,
 * Decisión 2): el acceso es por enlace de invitación + PIN.
 */
export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    nombre: text("nombre").notNull(),
    rol: memberRole("rol").notNull().default("adulto"),
    /** Para distinguir personas de un vistazo en el tablero, sin foto. */
    color: text("color").notNull(),
    pinHash: text("pin_hash"),
    /**
     * Bloqueo progresivo obligatorio (constitución, principio 5): un PIN de
     * 4 dígitos son 10.000 combinaciones, trivial sin límite de intentos.
     */
    intentosFallidos: integer("intentos_fallidos").notNull().default(0),
    bloqueadoHasta: timestamp("bloqueado_hasta", { withTimezone: true }),
    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("members_household_idx").on(t.householdId)],
);

/**
 * Invitación de un solo uso para dar de alta un dispositivo. Se guarda el
 * HASH del token, nunca el token en claro (igual que un PIN o una
 * contraseña): si la base de datos se filtra, los enlaces siguen sin poder
 * usarse.
 */
export const invites = pgTable(
  "invites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    caducaEn: timestamp("caduca_en", { withTimezone: true }).notNull(),
    usadoEn: timestamp("usado_en", { withTimezone: true }),
    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("invites_token_hash_key").on(t.tokenHash),
    index("invites_household_idx").on(t.householdId),
  ],
);

// --- Aforo -----------------------------------------------------------------

/**
 * El presupuesto de tiempo de una persona (metodologia.md, etapa Aforo).
 * Horas semanales; `lib/metodo/aforo.ts` las convierte en el aforo final.
 */
export const capacityProfiles = pgTable(
  "capacity_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    horasSueno: doublePrecision("horas_sueno").notNull(),
    horasTrabajo: doublePrecision("horas_trabajo").notNull(),
    horasCuidadoPersonal: doublePrecision(
      "horas_cuidado_personal",
    ).notNull(),
    /** Reservas innegociables: se descuentan antes de calcular el aforo. */
    horasReservaPersonal: doublePrecision(
      "horas_reserva_personal",
    ).notNull(),
    horasReservaPareja: doublePrecision("horas_reserva_pareja").notNull(),
    horasReservaCrianza: doublePrecision("horas_reserva_crianza").notNull(),
    /** 0.30 por defecto para hogares con niños pequeños (metodologia.md). */
    bufferPct: doublePrecision("buffer_pct").notNull().default(0.3),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("capacity_profiles_member_key").on(t.memberId),
    index("capacity_profiles_household_idx").on(t.householdId),
  ],
);

/**
 * Franjas libres por día de la semana, usadas por la nivelación para no
 * exceder el aforo de un día concreto.
 */
export const availabilityBlocks = pgTable(
  "availability_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    /** 0 = domingo … 6 = sábado. */
    diaSemana: integer("dia_semana").notNull(),
    horaInicio: time("hora_inicio").notNull(),
    horaFin: time("hora_fin").notNull(),
    /** Si los niños están despiertos, aplica el factor de interrupción. */
    ninosDespiertos: boolean("ninos_despiertos").notNull().default(false),
  },
  (t) => [index("availability_blocks_household_idx").on(t.householdId)],
);

// --- Catálogo ----------------------------------------------------------

/**
 * Una tarjeta del catálogo (metodologia.md, etapa Catálogo). El tiempo
 * estándar es una hipótesis a medir, no un decreto: se corrige con las
 * duraciones reales de `completions`.
 */
export const taskCards = pgTable(
  "task_cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    nombre: text("nombre").notNull(),
    area: text("area").notNull(),
    frecuencia: frecuencia("frecuencia").notNull(),
    /** Conversión numérica de `frecuencia` (lib/metodo/frecuencia.ts), para poder sumar. */
    vecesPorSemana: doublePrecision("veces_por_semana").notNull(),
    tiempoEstandarMin: integer("tiempo_estandar_min").notNull(),
    /** Con niños pequeños despiertos, referencia 1.6× (metodologia.md). */
    factorInterrupcion: doublePrecision("factor_interrupcion")
      .notNull()
      .default(1),
    definicionTerminado: text("definicion_terminado").notNull(),
    /** 1-3: cuánto cuesta acordarse y planificar, aparte de ejecutar. */
    pesoMental: integer("peso_mental").notNull().default(1),
    rotativa: boolean("rotativa").notNull().default(false),
    activa: boolean("activa").notNull().default(true),
    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("task_cards_household_idx").on(t.householdId)],
);

/** Quién no puede o no debe hacer una tarjeta concreta (alergia, horario, preferencia). */
export const cardExclusions = pgTable(
  "card_exclusions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    taskCardId: uuid("task_card_id")
      .notNull()
      .references(() => taskCards.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    motivo: text("motivo"),
  },
  (t) => [index("card_exclusions_card_idx").on(t.taskCardId)],
);

// --- Reparto y agenda ----------------------------------------------------

/**
 * Dueño de una tarjeta en el tiempo. `vigenteHasta` NULL = asignación
 * actual; se conserva el histórico para las tarjetas rotativas en vez de
 * sobrescribir quién la tuvo antes.
 */
export const assignments = pgTable(
  "assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    taskCardId: uuid("task_card_id")
      .notNull()
      .references(() => taskCards.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    vigenteDesde: timestamp("vigente_desde", { withTimezone: true })
      .notNull()
      .defaultNow(),
    vigenteHasta: timestamp("vigente_hasta", { withTimezone: true }),
  },
  (t) => [
    index("assignments_card_idx").on(t.taskCardId),
    index("assignments_member_idx").on(t.memberId),
  ],
);

/** Un bloque concreto, nivelado, en el calendario de una persona. */
export const scheduledBlocks = pgTable(
  "scheduled_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    taskCardId: uuid("task_card_id")
      .notNull()
      .references(() => taskCards.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    fecha: date("fecha").notNull(),
    horaInicio: time("hora_inicio"),
    duracionPrevistaMin: integer("duracion_prevista_min").notNull(),
    /** "después de la cena", "mientras hierve el agua" — sin esto no se ejecuta. */
    ancla: text("ancla"),
  },
  (t) => [
    index("scheduled_blocks_household_fecha_idx").on(t.householdId, t.fecha),
    index("scheduled_blocks_member_fecha_idx").on(t.memberId, t.fecha),
  ],
);

// --- Ejecución -----------------------------------------------------------

/**
 * Cierre de un bloque. `duracionRealMin` es la base de todo el kaizen
 * (constitución, principio 3): sin ella no hay varianza que analizar.
 * Solo puede faltar cuando `estado = 'omitida'`.
 */
export const completions = pgTable(
  "completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    scheduledBlockId: uuid("scheduled_block_id")
      .notNull()
      .references(() => scheduledBlocks.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    estado: completionEstado("estado").notNull(),
    duracionRealMin: integer("duracion_real_min"),
    completadoEn: timestamp("completado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
    nota: text("nota"),
  },
  (t) => [
    uniqueIndex("completions_scheduled_block_key").on(t.scheduledBlockId),
  ],
);

/**
 * "Tirar de la cuerda": alguien declara que no puede con un bloque
 * asignado. Nunca se penaliza (metodologia.md, etapa Ajuste); lo único que
 * el sistema corrige es el fallo silencioso.
 */
export const andonEvents = pgTable(
  "andon_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    scheduledBlockId: uuid("scheduled_block_id")
      .notNull()
      .references(() => scheduledBlocks.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    motivo: text("motivo").notNull(),
    resueltoEn: timestamp("resuelto_en", { withTimezone: true }),
    resolucion: text("resolucion"),
    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("andon_events_household_idx").on(t.householdId)],
);

// --- Cadencia ------------------------------------------------------------

/** Meta Crucialmente Importante: "de X a Y para cuándo" (4DX). */
export const wigs = pgTable(
  "wigs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    enunciado: text("enunciado").notNull(),
    valorDesde: text("valor_desde").notNull(),
    valorHasta: text("valor_hasta").notNull(),
    fechaLimite: date("fecha_limite").notNull(),
    activa: boolean("activa").notNull().default(true),
  },
  (t) => [index("wigs_household_idx").on(t.householdId)],
);

/** Registro de la junta semanal de 20 minutos. */
export const weeklyReviews = pgTable(
  "weekly_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    semanaInicio: date("semana_inicio").notNull(),
    cumpliLoPrometido: text("cumpli_lo_prometido"),
    notas: text("notas"),
    compromisos: text("compromisos"),
  },
  (t) => [
    uniqueIndex("weekly_reviews_household_semana_key").on(
      t.householdId,
      t.semanaInicio,
    ),
  ],
);
