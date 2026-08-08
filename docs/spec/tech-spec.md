# Especificación técnica

Versión inicial: 2026-08-07.

---

## Decisión 1 — Un solo hogar, sin RLS por ahora

Se descartó implementar Row-Level Security y roles de base de datos separados (como en el
proyecto de referencia `wedding-app`, que sí es multi-inquilino real). Este proyecto tiene un
único hogar. Aplicando la constitución, principio 4: se añade `household_id NOT NULL` a toda
tabla de dominio desde la primera migración (barato, evita una migración dolorosa después), pero
sin políticas de aislamiento (caras, y hoy no protegen de nada porque no hay un segundo hogar del
que aislarse). Un único rol de aplicación en Postgres, con permisos de lectura/escritura y sin
permiso de alterar el esquema — las migraciones corren con la cadena de conexión directa del
propietario en desarrollo, y en Coolify con la misma base.

## Decisión 2 — Acceso por enlace + PIN, no correo y contraseña

Ver constitución, principio 5, y `metodologia.md` para el porqué de fondo. Implementación:

1. **Invitación.** El administrador crea un miembro y genera un token:
   `crypto.randomBytes(16).toString("base64url")` (128 bits). Se guarda su hash (no el token en
   claro) en `invites`, con caducidad de 72 horas y bandera de uso único.
2. **Alta de dispositivo.** `/entrar/[token]` valida el token, lo marca usado, pide fijar un PIN
   de 4 a 6 dígitos. El PIN se guarda con `scrypt` (nunca en claro ni con un hash rápido tipo
   SHA-256).
3. **Sesión.** Cookie firmada con `jose` (HS256), 90 días, `httpOnly`, `secure` en producción,
   `sameSite=lax`. Contiene el `memberId` y se verifica en cada petición mediante middleware.
4. **Reingreso.** Sesión caducada o dispositivo nuevo → pantalla "¿quién eres?": selector de
   miembro (por nombre y color, no por email) + PIN.
5. **Bloqueo progresivo (obligatorio, constitución principio 5).** Se cuenta
   `intentos_fallidos` por miembro. A partir del quinto intento fallido, bloqueo temporal con
   backoff (1 min, 5 min, 30 min, 24 h), reseteado por un acierto o por el administrador.

No hay recuperación de PIN por correo (no hay correo). La recuperación es que el administrador
genere una invitación nueva para ese miembro, lo que invalida el PIN anterior.

## Decisión 3 — Next.js 16 + Drizzle + Postgres, sin Caddy

Mismo stack que `wedding-app`: Next.js 16 (App Router, `output: "standalone"`), React 19,
TypeScript estricto, Tailwind 4, Drizzle ORM sobre `postgres`, Zod 4 para validar entorno y
formularios, `jose` para sesiones, Vitest para tests, Docker para producción.

**Diferencia deliberada:** no se incluye Caddy ni gestión propia de TLS. Coolify ya resuelve
proxy inverso y certificados (Traefik) a nivel de plataforma; añadir un segundo proxy sería
duplicar infraestructura que la plataforma de despliegue ya provee. El repositorio expone
únicamente el `Dockerfile` de la aplicación y un `docker-compose.yml` con Postgres para
desarrollo local.

**Importante en Coolify:** el recurso debe tener el *Build Pack* fijado en **Dockerfile**, no en
el valor por defecto (Nixpacks). Coolify no usa el `Dockerfile` del repo si el Build Pack está en
Nixpacks, y su autodetección de Node (`npm ci`) puede chocar con un bug conocido de npm 10.9.0 al
manejar dependencias opcionales anidadas (el `esbuild` que empaqueta `tsx` para plataformas que
nunca se usan, como `aix-ppc64`). El `Dockerfile` de este repo usa `node:24-alpine`, sin ese bug,
y ya está verificado de extremo a extremo.

## Decisión 4 — El núcleo de cálculo es una capa pura, sin base de datos

`lib/metodo/` contiene únicamente funciones puras (entrada → salida, sin I/O), para que el
álgebra del método (carga, aforo, índice, reparto, nivelación) se pueda testear con Vitest sin
levantar Postgres y sin mocks. Las rutas y componentes de servidor leen de la base de datos,
llaman a estas funciones puras, y persisten el resultado. Es la parte del sistema con menor
tolerancia al error, así que es la que más se prueba.

| Módulo | Firma principal | Responsabilidad |
|---|---|---|
| `frecuencia.ts` | `vecesPorSemana(frecuencia): number` | Conversión frecuencia declarativa → numérico |
| `carga.ts` | `cargaSemanal(tarjeta): number` | Minutos/semana de una tarjeta, con factor de interrupción |
| `aforo.ts` | `aforo(perfil): number` | Horas/semana disponibles de una persona, con buffer |
| `indice.ts` | `indiceDeCarga(tarjetas, perfiles): { rho, categoria }` | ρ y su clasificación |
| `reparto.ts` | `repartir(tarjetas, miembros): Asignacion[]` | LPT igualando tensión, con exclusiones |
| `nivelacion.ts` | `nivelar(asignaciones, disponibilidad): BloqueProgramado[]` | Distribución por día sin exceder aforo diario |

## Decisión 5 — Registro de duración real desde la primera versión

Ver constitución, principio 3. La tabla `completions` incluye `duracion_real_min` como campo no
opcional en el flujo de "hecha" (puede omitirse solo si el estado es "omitida"). No se contempla
una versión del registro que no lo pida: añadirlo después significaría que las primeras semanas
de datos —justo las que more falta para calibrar el catálogo semilla— quedarían incompletas.

## Modelo de datos

Todas las tablas de dominio llevan `household_id uuid not null` (decisión 1). Definidas en
`lib/db/schema.ts` con Drizzle; las migraciones viven en `lib/db/migrations/`.

**Hogar y acceso**
- `households(id, nombre, creado_en)`
- `members(id, household_id, nombre, rol[adulto|nino], color, pin_hash, intentos_fallidos, bloqueado_hasta, creado_en)`
- `invites(id, household_id, member_id, token_hash, caduca_en, usado_en, creado_en)`

**Aforo**
- `capacity_profiles(id, household_id, member_id, horas_sueno, horas_trabajo, horas_cuidado_personal, horas_reserva_personal, horas_reserva_pareja, horas_reserva_crianza, buffer_pct, actualizado_en)`
- `availability_blocks(id, household_id, member_id, dia_semana, hora_inicio, hora_fin, ninos_despiertos)`

**Catálogo**
- `task_cards(id, household_id, nombre, area, frecuencia, veces_por_semana, tiempo_estandar_min, factor_interrupcion, definicion_terminado, peso_mental, rotativa, activa, creado_en)`
- `card_exclusions(id, task_card_id, member_id, motivo)`

**Reparto y agenda**
- `assignments(id, task_card_id, member_id, vigente_desde, vigente_hasta)`
- `scheduled_blocks(id, household_id, task_card_id, member_id, fecha, hora_inicio, duracion_prevista_min, ancla)`

**Ejecución**
- `completions(id, scheduled_block_id, member_id, estado[hecha|omitida|reasignada], duracion_real_min, completado_en, nota)`
- `andon_events(id, household_id, scheduled_block_id, member_id, motivo, resuelto_en, resolucion)`

**Cadencia**
- `wigs(id, household_id, enunciado, valor_desde, valor_hasta, fecha_limite, activa)`
- `weekly_reviews(id, household_id, semana_inicio, cumpli_lo_prometido, notas, compromisos)`

**Diferido a fase 2 (IA)** — `ai_settings`, `ai_conversations`, `ai_messages`, `ai_insights`, `ai_usage`.
**Diferido a fase 3 (comidas)** — `recipes`, `ingredients`, `recipe_ingredients`, `menu_plans`, `menu_entries`, `shopping_lists`, `shopping_items`.

No se crean estas tablas en la fase 0/1: se documentan aquí para que el modelo de datos completo
sea visible desde el principio y las tablas del MVP no colisionen con nombres futuros.

## Estructura de archivos

```
app/
  entrar/[token]/page.tsx      alta de dispositivo y fijado de PIN
  entrar/page.tsx              selector de miembro + PIN
  (app)/page.tsx               tablero
  (app)/hoy/page.tsx           tareas de hoy + registro de duración real
  (app)/semana/page.tsx        agenda semanal nivelada
  (app)/catalogo/page.tsx      alta y edición de tarjetas
  (app)/aforo/page.tsx         presupuesto de tiempo por persona
  (app)/reparto/page.tsx       cálculo de ρ y asignación propuesta
  (app)/junta/page.tsx         guion de la junta semanal
  (app)/ajustes/page.tsx       miembros, invitaciones, MCI
lib/
  env.ts
  db/{index,schema,migrate}.ts + migrations/
  auth/{sesion,pin,invitacion}.ts
  metodo/{frecuencia,carga,aforo,indice,reparto,nivelacion}.ts
docs/spec/{constitution,metodologia,product-spec,tech-spec,roadmap}.md
scripts/seed-catalogo.ts
tests/
Dockerfile
docker-compose.yml            (postgres de desarrollo)
```

## Despliegue en Coolify

1. Repositorio Git conectado a un recurso de Coolify tipo "Application". **Build Pack: Dockerfile**
   (no Nixpacks — ver la nota más abajo, es la causa del primer intento de despliegue fallido).
2. Servicio de base de datos Postgres 17 gestionado por Coolify (o contenedor propio), con
   volumen persistente.
3. Variables de entorno de la aplicación (ver `.env.example`): `DATABASE_URL`,
   `MIGRATION_DATABASE_URL`, `SESSION_SECRET` (32 bytes en base64), `NODE_ENV=production`.
4. Migraciones: `npm run db:migrate` como paso de despliegue (o job manual) antes de que el
   contenedor nuevo reciba tráfico.
5. Dominio gestionado por Coolify/Traefik: certificado automático, sin configuración de TLS en
   este repositorio.
6. Volcado periódico de Postgres a almacenamiento externo al VPS (constitución, principio 7) —
   pendiente de automatizar; ver "Cabos sueltos" en `roadmap.md`.

**Nota sobre el build de la imagen:** todas las páginas de `(app)/` son dinámicas porque leen la
sesión, pero `/entrar` no llama a `cookies()` (es la única pública) y Next intenta
pre-renderizarla en build si no se le indica lo contrario — de ahí el
`export const dynamic = "force-dynamic"` en `app/entrar/page.tsx`. Además, `lib/env.ts` valida la
configuración al importarse, y Next importa `lib/db` al recopilar datos de rutas durante el
build: el `Dockerfile` fija un `DATABASE_URL`/`SESSION_SECRET` de mentira solo para esa etapa
(nunca conecta a nada real); los valores de verdad los pone Coolify como variables de entorno del
contenedor en producción.

## Verificación

**Automática (Vitest, sin base de datos):** cobertura completa de `lib/metodo/` — conversión de
cada frecuencia, `aforo` nunca negativo, `indiceDeCarga` clasifica correctamente los cuatro
regímenes, `repartir` respeta exclusiones y dejar la tensión de los adultos dentro de un margen
estrecho, `nivelar` no deja ningún día por encima de su aforo. Caso de referencia fijo: familia de
dos adultos y dos niños pequeños con el catálogo semilla completo, con su ρ calculado a mano y
verificado en el test.

**Manual de extremo a extremo, en un celular real** (constitución, principio 8): recibir el
enlace por WhatsApp → fijar PIN → ver las tareas de hoy → marcar una como hecha con su duración
real → verla reflejada en el tablero → cerrar la app y volver a abrirla sin tener que
autenticarse de nuevo.

**Criterio de cierre de la fase 1:** una semana real de uso por la familia, no solo la prueba
manual puntual. Es la única forma de detectar si los tiempos estándar del catálogo semilla se
parecen a los de esta casa.
