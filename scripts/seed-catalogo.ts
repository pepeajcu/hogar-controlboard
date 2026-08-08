import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, schema, closeDb } from "../lib/db";
import { vecesPorSemana, type Frecuencia } from "../lib/metodo/frecuencia";

/**
 * Catálogo semilla (tech-spec.md, Decisión: MVP sin IA). 65 tarjetas de
 * referencia para un hogar de dos adultos con hijos pequeños, cubriendo las
 * siete áreas de product-spec.md.
 *
 * Los tiempos estándar y factores de interrupción son HIPÓTESIS DE PARTIDA
 * (metodologia.md, etapa Catálogo), no medidas de esta casa concreta —
 * roadmap.md, cabo suelto 3. Se corrigen con las duraciones reales que la
 * familia registre en las primeras semanas de uso.
 *
 * Idempotente: se puede ejecutar varias veces sin duplicar tarjetas (se
 * compara por nombre dentro del hogar).
 */

interface TarjetaSemilla {
  nombre: string;
  area: string;
  frecuencia: Frecuencia;
  tiempoEstandarMin: number;
  /** 1.0 = sin interrupción; referencia con niños pequeños despiertos: 1.6 en tareas de concentración. */
  factorInterrupcion: number;
  definicionTerminado: string;
  pesoMental: 1 | 2 | 3;
  rotativa: boolean;
}

const CATALOGO_SEMILLA: TarjetaSemilla[] = [
  // --- Cocina --------------------------------------------------------------
  {
    nombre: "Preparar desayuno",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.3,
    definicionTerminado: "Todos con su desayuno servido y la mesa recogida después.",
    pesoMental: 1,
    rotativa: true,
  },
  {
    nombre: "Preparar comida principal",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 40,
    factorInterrupcion: 1.4,
    definicionTerminado: "Comida servida a todos y cocina recogida durante la preparación.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Preparar cena",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 35,
    factorInterrupcion: 1.4,
    definicionTerminado: "Cena servida a todos y cocina recogida durante la preparación.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Lavar y guardar platos tras las comidas",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.2,
    definicionTerminado: "Fregadero vacío, platos lavados o en el lavavajillas, encimera limpia.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Vaciar y llenar el lavavajillas",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 10,
    factorInterrupcion: 1.1,
    definicionTerminado: "Vajilla limpia guardada en su sitio, lavavajillas listo para la siguiente carga.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Preparar loncheras o snacks para el día siguiente",
    area: "Cocina",
    frecuencia: "diaria",
    tiempoEstandarMin: 10,
    factorInterrupcion: 1.2,
    definicionTerminado: "Lonchera de cada niño lista y en el refrigerador o junto a la mochila.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Planificar el menú semanal",
    area: "Cocina",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.6,
    definicionTerminado: "Menú de comida y cena de los 7 días escrito y visible para toda la familia.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Cocinar en lote para varios días (meal prep)",
    area: "Cocina",
    frecuencia: "semanal",
    tiempoEstandarMin: 90,
    factorInterrupcion: 1.3,
    definicionTerminado: "Al menos 3 raciones de una comida principal guardadas y etiquetadas.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Limpiar el refrigerador por dentro",
    area: "Cocina",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.2,
    definicionTerminado: "Sin comida caducada, baldas limpias, todo reorganizado.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Limpiar horno y microondas",
    area: "Cocina",
    frecuencia: "mensual",
    tiempoEstandarMin: 25,
    factorInterrupcion: 1.1,
    definicionTerminado: "Sin restos de grasa ni comida a la vista, olor neutro.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Revisar y descartar comida caducada de la despensa",
    area: "Cocina",
    frecuencia: "quincenal",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.1,
    definicionTerminado: "Despensa revisada, nada caducado, lista de reposición anotada si falta algo.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Afilar cuchillos y mantenimiento de utensilios",
    area: "Cocina",
    frecuencia: "trimestral",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.0,
    definicionTerminado: "Cuchillos principales afilados, utensilios revisados.",
    pesoMental: 1,
    rotativa: false,
  },

  // --- Ropa ------------------------------------------------------------
  {
    nombre: "Poner y tender una carga de ropa",
    area: "Ropa",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.1,
    definicionTerminado: "Lavadora puesta y ropa tendida o en la secadora.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Doblar y guardar ropa limpia",
    area: "Ropa",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.2,
    definicionTerminado: "Ropa doblada y guardada en su cajón, no solo lavada y seca.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Lavar ropa de cama y toallas",
    area: "Ropa",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Sábanas y toallas de todas las camas cambiadas, lavadas y guardadas.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Planchar",
    area: "Ropa",
    frecuencia: "semanal",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.1,
    definicionTerminado: "Prendas que lo necesitan planchadas y colgadas.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Rotar ropa de temporada de los niños",
    area: "Ropa",
    frecuencia: "trimestral",
    tiempoEstandarMin: 60,
    factorInterrupcion: 1.2,
    definicionTerminado: "Armario con solo la talla y temporada actuales; lo que sobra, guardado o donado.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Coser y reparar ropa",
    area: "Ropa",
    frecuencia: "mensual",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Botones, dobladillos y roturas pendientes, arreglados.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Llevar y recoger ropa de la tintorería",
    area: "Ropa",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.1,
    definicionTerminado: "Prendas entregadas o recogidas según corresponda.",
    pesoMental: 2,
    rotativa: false,
  },

  // --- Limpieza --------------------------------------------------------
  {
    nombre: "Recoger y ordenar zonas comunes",
    area: "Limpieza",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.3,
    definicionTerminado: "Sala y comedor sin objetos fuera de su sitio.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Barrer o aspirar zonas comunes",
    area: "Limpieza",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.2,
    definicionTerminado: "Suelo de sala, comedor y cocina sin migas ni suciedad visible.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Limpiar baños",
    area: "Limpieza",
    frecuencia: "semanal",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.2,
    definicionTerminado: "Inodoro, lavabo, ducha y espejo limpios; toallas repuestas.",
    pesoMental: 1,
    rotativa: true,
  },
  {
    nombre: "Trapear pisos",
    area: "Limpieza",
    frecuencia: "semanal",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.3,
    definicionTerminado: "Todos los suelos de la casa trapeados, sin manchas visibles.",
    pesoMental: 1,
    rotativa: true,
  },
  {
    nombre: "Limpieza general profunda",
    area: "Limpieza",
    frecuencia: "semanal",
    tiempoEstandarMin: 90,
    factorInterrupcion: 1.4,
    definicionTerminado: "Todas las áreas de la casa limpias según el estándar acordado en familia.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Sacar la basura y el reciclaje",
    area: "Limpieza",
    frecuencia: "diaria",
    tiempoEstandarMin: 5,
    factorInterrupcion: 1.0,
    definicionTerminado: "Bolsas fuera de la casa, cubos con bolsa nueva puesta.",
    pesoMental: 1,
    rotativa: true,
  },
  {
    nombre: "Limpiar vidrios y espejos",
    area: "Limpieza",
    frecuencia: "quincenal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.1,
    definicionTerminado: "Vidrios y espejos principales sin marcas ni huellas.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Quitar el polvo de muebles y superficies",
    area: "Limpieza",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.2,
    definicionTerminado: "Superficies principales sin polvo visible.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Lavar cortinas y persianas",
    area: "Limpieza",
    frecuencia: "trimestral",
    tiempoEstandarMin: 40,
    factorInterrupcion: 1.0,
    definicionTerminado: "Cortinas lavadas o persianas limpias en toda la casa.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Limpiar electrodomésticos grandes por fuera",
    area: "Limpieza",
    frecuencia: "mensual",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Refrigerador, lavadora y horno limpios por fuera.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Cambiar sábanas de las camas",
    area: "Limpieza",
    frecuencia: "semanal",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.1,
    definicionTerminado: "Sábanas de todas las camas cambiadas por limpias.",
    pesoMental: 1,
    rotativa: false,
  },

  // --- Niños -------------------------------------------------------------
  {
    nombre: "Bañar a los niños",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 25,
    factorInterrupcion: 1.3,
    definicionTerminado: "Niños bañados, secados y baño recogido.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Vestir a los niños por la mañana",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.3,
    definicionTerminado: "Niños vestidos y listos para salir o para el día en casa.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Rutina de dormir",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.2,
    definicionTerminado: "Pijama puesto, cuento leído, luces apagadas, niños en la cama.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Preparar mochila y ropa del día siguiente",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 10,
    factorInterrupcion: 1.1,
    definicionTerminado: "Mochila con todo lo necesario y ropa elegida, listas junto a la puerta.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Llevar y recoger del colegio o guardería",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.0,
    definicionTerminado: "Niños entregados o recogidos a la hora acordada.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Supervisar tarea escolar",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 25,
    factorInterrupcion: 1.4,
    definicionTerminado: "Tarea del día revisada y terminada.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Recoger los juguetes",
    area: "Niños",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.3,
    definicionTerminado: "Juguetes de vuelta en su caja o estante.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Agendar y llevar a citas médicas",
    area: "Niños",
    frecuencia: "mensual",
    tiempoEstandarMin: 60,
    factorInterrupcion: 1.2,
    definicionTerminado: "Cita agendada o realizada, y próxima anotada en el calendario.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Cuidado personal de los niños (uñas, pelo)",
    area: "Niños",
    frecuencia: "semanal",
    tiempoEstandarMin: 10,
    factorInterrupcion: 1.2,
    definicionTerminado: "Uñas cortadas y pelo peinado o cortado según toque.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Preparar material para juego o actividad estructurada",
    area: "Niños",
    frecuencia: "semanal",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.0,
    definicionTerminado: "Material listo para una actividad concreta con los niños.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Revisar vacunas y documentos médicos",
    area: "Niños",
    frecuencia: "trimestral",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.1,
    definicionTerminado: "Cartilla de vacunación al día y documentos médicos ordenados.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Comprar ropa y calzado de talla nueva",
    area: "Niños",
    frecuencia: "mensual",
    tiempoEstandarMin: 45,
    factorInterrupcion: 1.1,
    definicionTerminado: "Ropa o calzado que ya no queda, reemplazado.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Organizar cumpleaños y eventos escolares",
    area: "Niños",
    frecuencia: "trimestral",
    tiempoEstandarMin: 60,
    factorInterrupcion: 1.3,
    definicionTerminado: "Evento organizado: invitaciones, materiales o regalo resueltos.",
    pesoMental: 3,
    rotativa: false,
  },

  // --- Compras ---------------------------------------------------------
  {
    nombre: "Compra semanal del supermercado",
    area: "Compras",
    frecuencia: "semanal",
    tiempoEstandarMin: 60,
    factorInterrupcion: 1.2,
    definicionTerminado: "Todo lo del menú semanal y la lista básica, comprado y guardado.",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Compra de reposición entre semana",
    area: "Compras",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Lo que faltó a mitad de semana, comprado.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Compra de artículos de limpieza y aseo",
    area: "Compras",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.0,
    definicionTerminado: "Despensa de limpieza y aseo personal repuesta para el mes.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Compra de productos para bebé o niños pequeños",
    area: "Compras",
    frecuencia: "quincenal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Pañales, toallitas u otros consumibles infantiles, repuestos.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Revisar precios y planificar presupuesto de compras",
    area: "Compras",
    frecuencia: "mensual",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.5,
    definicionTerminado: "Presupuesto de compras del mes revisado contra lo gastado.",
    pesoMental: 2,
    rotativa: false,
  },

  // --- Mantenimiento -----------------------------------------------------
  {
    nombre: "Regar las plantas",
    area: "Mantenimiento",
    frecuencia: "diaria",
    tiempoEstandarMin: 5,
    factorInterrupcion: 1.0,
    definicionTerminado: "Todas las plantas de interior y exterior regadas.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Sacar el reciclaje según el calendario municipal",
    area: "Mantenimiento",
    frecuencia: "semanal",
    tiempoEstandarMin: 5,
    factorInterrupcion: 1.0,
    definicionTerminado: "Reciclaje separado y sacado el día que corresponde.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Revisar y cambiar focos o pilas",
    area: "Mantenimiento",
    frecuencia: "mensual",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.0,
    definicionTerminado: "Ningún foco fundido ni control con pilas bajas.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Mantenimiento básico del auto",
    area: "Mantenimiento",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.0,
    definicionTerminado: "Niveles y presión revisados, tanque con suficiente combustible.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Reparaciones menores del hogar",
    area: "Mantenimiento",
    frecuencia: "mensual",
    tiempoEstandarMin: 45,
    factorInterrupcion: 1.1,
    definicionTerminado: "Lista de arreglos pendientes reducida en al menos uno.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Limpiar filtros de aire acondicionado o ventiladores",
    area: "Mantenimiento",
    frecuencia: "trimestral",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Filtros limpios o cambiados en todos los equipos.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Mantenimiento de jardín o patio",
    area: "Mantenimiento",
    frecuencia: "semanal",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.0,
    definicionTerminado: "Césped, plantas y patio en orden según la temporada.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Revisión de seguridad del hogar",
    area: "Mantenimiento",
    frecuencia: "trimestral",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Cerraduras, detectores de humo y extintor revisados y funcionando.",
    pesoMental: 2,
    rotativa: false,
  },

  // --- Administración ------------------------------------------------
  {
    nombre: "Pagar cuentas y servicios",
    area: "Administración",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.6,
    definicionTerminado: "Todas las facturas del mes pagadas antes de su vencimiento.",
    pesoMental: 3,
    rotativa: true,
  },
  {
    nombre: "Revisar y organizar correspondencia y papeles",
    area: "Administración",
    frecuencia: "semanal",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.2,
    definicionTerminado: "Correspondencia abierta, clasificada o archivada; nada acumulado.",
    pesoMental: 1,
    rotativa: false,
  },
  {
    nombre: "Planificar y actualizar el calendario familiar",
    area: "Administración",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.5,
    definicionTerminado: "Todos los compromisos de la semana en el calendario compartido.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Gestionar seguros y trámites",
    area: "Administración",
    frecuencia: "trimestral",
    tiempoEstandarMin: 45,
    factorInterrupcion: 1.3,
    definicionTerminado: "Pólizas vigentes y trámites pendientes, al día.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Trámites e impuestos periódicos",
    area: "Administración",
    frecuencia: "trimestral",
    tiempoEstandarMin: 60,
    factorInterrupcion: 1.4,
    definicionTerminado: "Declaraciones o trámites del periodo, presentados a tiempo.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Revisar y actualizar el presupuesto familiar",
    area: "Administración",
    frecuencia: "mensual",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.5,
    definicionTerminado: "Gasto del mes revisado contra el presupuesto y ajustado si hace falta.",
    pesoMental: 3,
    rotativa: false,
  },
  {
    nombre: "Organizar documentos importantes",
    area: "Administración",
    frecuencia: "trimestral",
    tiempoEstandarMin: 30,
    factorInterrupcion: 1.1,
    definicionTerminado: "Identificaciones, escrituras y documentos clave, localizables en menos de un minuto.",
    pesoMental: 2,
    rotativa: false,
  },
  {
    nombre: "Coordinar la junta semanal de la familia",
    area: "Administración",
    frecuencia: "semanal",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1.0,
    definicionTerminado: "Junta de 20 minutos realizada: tablero revisado, compromisos anotados (metodologia.md, etapa Ajuste).",
    pesoMental: 2,
    rotativa: true,
  },
  {
    nombre: "Responder mensajes y coordinar logística familiar",
    area: "Administración",
    frecuencia: "diaria",
    tiempoEstandarMin: 15,
    factorInterrupcion: 1.4,
    definicionTerminado: "Mensajes del colegio, grupo familiar y citas del día, respondidos.",
    pesoMental: 2,
    rotativa: false,
  },
];

async function main() {
  let [household] = await db.select().from(schema.households).limit(1);

  if (!household) {
    [household] = await db
      .insert(schema.households)
      .values({ nombre: "Mi Hogar" })
      .returning();
    console.log(`Hogar creado: "${household.nombre}" (${household.id}).`);
  } else {
    console.log(`Usando hogar existente: "${household.nombre}" (${household.id}).`);
  }

  const existentes = await db
    .select({ nombre: schema.taskCards.nombre })
    .from(schema.taskCards)
    .where(eq(schema.taskCards.householdId, household.id));
  const nombresExistentes = new Set(existentes.map((t) => t.nombre));

  const nuevas = CATALOGO_SEMILLA.filter((t) => !nombresExistentes.has(t.nombre));

  if (nuevas.length === 0) {
    console.log("El catálogo semilla ya está cargado en este hogar. Nada que hacer.");
    return;
  }

  await db.insert(schema.taskCards).values(
    nuevas.map((t) => ({
      householdId: household.id,
      nombre: t.nombre,
      area: t.area,
      frecuencia: t.frecuencia,
      vecesPorSemana: vecesPorSemana(t.frecuencia),
      tiempoEstandarMin: t.tiempoEstandarMin,
      factorInterrupcion: t.factorInterrupcion,
      definicionTerminado: t.definicionTerminado,
      pesoMental: t.pesoMental,
      rotativa: t.rotativa,
    })),
  );

  console.log(
    `${nuevas.length} tarjetas insertadas (de ${CATALOGO_SEMILLA.length} en el catálogo semilla).`,
  );
}

main()
  .catch((err) => {
    console.error("Fallo al sembrar el catálogo:", err);
    process.exit(1);
  })
  .finally(() => closeDb());
