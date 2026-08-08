# Método CASA

Metodología de gestión doméstica familiar. **Existe con independencia del software**: se puede
ejecutar en papel con una calculadora. La app (`tech-spec.md`) automatiza el cálculo, el registro
y la cadencia, pero no introduce ninguna idea que no exista ya aquí.

Versión inicial: 2026-08-07. Diseñada para un hogar de dos adultos con hijos pequeños; los
ejemplos numéricos asumen ese caso.

Síntesis de cuatro tradiciones, cada una resolviendo un problema distinto:

| Problema | Tradición | Qué aporta |
|---|---|---|
| El trabajo no está definido | Trabajo estandarizado (Toyota) | Tarjetas con tiempo y definición de terminado |
| El plan no cabe en el tiempo disponible | Profit First (transpuesto de dinero a tiempo) | Reservar antes de gastar, no gastar y ver qué sobra |
| "Ayudar" no es lo mismo que "ser responsable" | Fair Play | Propiedad completa de la tarea (Concebir-Planificar-Ejecutar) |
| El sistema se degrada sin revisión | 4DX (Las 4 Disciplinas de la Ejecución) | Meta, tablero, cadencia semanal, compromiso público |

Cuatro etapas: **C**atálogo → **A**foro → **S**incronización → **A**juste. Se ejecutan en ese
orden la primera vez; después, Ajuste retroalimenta a las tres anteriores en un ciclo continuo.

```
┌──────────┐     ┌───────┐     ┌────────────────┐     ┌─────────┐
│ Catálogo │ ──▶ │ Aforo │ ──▶ │ Sincronización  │ ──▶ │ Ajuste  │
└──────────┘     └───────┘     └────────────────┘     └────┬────┘
     ▲                                                       │
     └───────────────────── kaizen semanal ────────────────┘
```

---

## C — Catálogo: el trabajo estandarizado

**Principio:** una tarea que no es tarjeta no existe para el sistema, y por eso recae siempre en
la misma persona (la que se acuerda, no la que "le toca").

### La tarjeta

Cada tarea doméstica se convierte en una tarjeta con estos campos:

| Campo | Qué responde | Ejemplo |
|---|---|---|
| Nombre | — | "Lavar y guardar ropa" |
| Área | Para agrupar y detectar desequilibrio por zona | Cocina · Ropa · Limpieza · Niños · Compras · Mantenimiento · Administración |
| Frecuencia | ¿Cada cuánto? | Diaria · semanal · quincenal · mensual · trimestral |
| `veces_por_semana` | Conversión numérica de la frecuencia, para poder sumar | diaria=7, semanal=1, quincenal=0.5, mensual=0.231, trimestral=0.077 |
| Tiempo estándar | ¿Cuánto dura, en condiciones normales? | 25 min |
| Definición de terminado | ¿Qué significa "está hecho"? | "Ropa doblada y en su cajón, no solo lavada" |
| Peso mental (1-3) | ¿Cuánto cuesta acordarse y planificar, aparte de ejecutar? | 3: hay que anticipar, decidir y coordinar |
| Factor de interrupción | ¿Cuánto más tarda con niños pequeños despiertos alrededor? | 1.6× |
| Rotativa (sí/no) | ¿Cambia de dueño periódicamente? | — |

**El tiempo estándar es una hipótesis a medir, no un decreto.** Se arranca con un valor de
referencia (el catálogo semilla) y se corrige con las duraciones reales que se van registrando.
Un catálogo que nunca se corrige deja de representar la casa real.

**Sin definición de terminado no hay estándar, hay discusión.** "Limpiar la cocina" significa
cosas distintas para cada persona; la tarjeta fija por escrito cuál es la versión que cuenta como
hecha, para que dejar de discutirlo cada vez.

### El factor de interrupción

Con niños pequeños despiertos y sin repartir su cuidado a un tercero, cualquier tarea que exija
atención sostenida tarda más de lo que tardaría en silencio: se interrumpe, se retoma, se pierde
el hilo. Un valor de referencia razonable es **1.6×** para tareas que requieren concentración
(cocinar algo nuevo, pagos, planificación) y **1.1-1.2×** para tareas mecánicas (tender ropa,
recoger juguetes). Es la mayor fuente de error al planificar un hogar con niños pequeños, y por
eso se modela de forma explícita en vez de absorberse como "margen general".

### Propiedad completa de la tarea (CPE)

Tomado de Fair Play. Toda tarjeta tiene **un solo dueño**, y ese dueño es responsable de las tres
fases:

1. **Concebir** — darse cuenta de que la tarea existe y cuándo toca.
2. **Planificar** — decidir cómo, cuándo y con qué se hace.
3. **Ejecutar** — hacerla.

**"Ayudar" no es tener la tarjeta.** Si la persona A ejecuta pero la persona B tiene que
acordarse, decidir y pedírselo, la tarjeta sigue siendo de B — A solo prestó las manos. Esta
distinción importa porque el desgaste real en la gestión doméstica no está en ejecutar, está en
cargar mentalmente con acordarse de todo: por eso el **peso mental se registra y se reparte por
separado de los minutos**. Una persona puede tener menos minutos asignados y más peso mental, y
eso también debe quedar equilibrado, no solo el tiempo.

---

## A — Aforo: cuánto tiempo hay de verdad

**Principio, tomado de Profit First:** se reserva primero lo innegociable; las tareas domésticas
viven de lo que sobra. Es la inversión deliberada del hábito natural, que es dejar que el trabajo
doméstico se expanda hasta llenar el tiempo disponible y sacrificar al final lo que no defiende
nadie: el descanso y el tiempo de pareja.

### El cálculo, por persona

```
168 h semanales
− sueño                              (horas por noche × 7)
− trabajo remunerado + traslado
− comidas y cuidado personal
− RESERVAS INNEGOCIABLES:
    · tiempo personal
    · tiempo de pareja
    · crianza dedicada (jugar, leer, estar — no logística)
= horas brutas disponibles
× (1 − buffer)                       buffer de referencia: 30 % con niños pequeños
= AFORO DOMÉSTICO de la persona
```

**La crianza dedicada se reserva como innegociable y no entra al catálogo de tareas.** Es el
objetivo del sistema, no una carga que minimizar. Lo que sí entra al catálogo son las tarjetas
logísticas que la rodean: bañar, vestir, preparar la mochila, la rutina de dormir. La frontera es
simple: si se puede tachar de una lista sin que nadie note la ausencia del vínculo, es logística
y va al catálogo; si el vínculo es el punto, es tiempo de crianza reservado.

### Por qué un buffer del 30 % y no del 10 %

Esto viene de teoría de colas, no de pesimismo: cuanto mayor es la variabilidad de un sistema,
antes se dispara su tiempo de espera al acercarse a la utilización plena. Un niño pequeño es una
fuente enorme de variabilidad — se enferma, no duerme, tiene una tarde difícil — así que un hogar
con niños pequeños necesita más colchón que uno sin ellos, no menos. **Planificar al 100 % del
aforo garantiza el fallo** en la primera semana con un imprevisto, que en la práctica es casi
cualquier semana.

### El número que lo decide todo: el índice de carga (ρ)

```
carga_semanal(tarjeta) = tiempo_estándar × factor_interrupción × veces_por_semana

ρ = Σ carga_semanal de todas las tarjetas  ÷  Σ aforo de los adultos del hogar
```

| ρ | Lectura | Qué significa en la práctica |
|---|---|---|
| ≤ 0.70 | **Sano** | El sistema absorbe un imprevisto sin romperse |
| 0.70 – 0.85 | **Tenso** | Funciona en una semana normal; falla con la primera enfermedad o viaje |
| 0.85 – 1.00 | **Al límite** | Cualquier variación lo rompe; es cuestión de cuándo, no de si |
| > 1.00 | **Muri (sobrecarga)** | El plan es matemáticamente imposible. No es un problema de esfuerzo ni de actitud |

Decirle a una familia *"vuestro plan pide 61 horas semanales y entre los dos tenéis 44: no es que
no os estéis esforzando, es que el plan no cabe"* es, por sí solo, la mitad del valor de este
método. Convierte un conflicto de pareja en un problema de ingeniería con solución.

### Las palancas cuando ρ > 1, en orden estricto

Se aplican de la más barata a la más cara. Saltarse el orden — típicamente, contratar ayuda antes
de haber eliminado desperdicio — es pagar dinero por seguir haciendo trabajo que no hacía falta.

1. **Eliminar** — tarjetas que, si dejaran de hacerse, nadie echaría en falta al cabo de un mes
   (muda: desperdicio puro).
2. **Bajar la frecuencia** — ¿de verdad hace falta trapear todos los días, o alcanza con tres?
3. **Bajar el estándar** — decidir en voz alta qué significa "suficientemente bien" y aceptarlo,
   en vez de perseguir un nivel que nadie pidió.
4. **Mejorar el método** — agrupar tareas en lote, dejar cada cosa donde se usa, hacer el proceso
   a prueba de errores. Reduce el tiempo estándar de la tarjeta sin reducir el resultado.
5. **Comprar capacidad** — limpieza quincenal externa, lavandería, comida preparada. Se decide
   comparando el coste contra el valor por hora de lo que libera, no por costumbre ni por culpa.
6. **Añadir personas al reparto** — los hijos, según edad y capacidad (ver más abajo).

---

## S — Sincronización: repartir y nivelar

### Equidad proporcional, no minutos iguales

**El reparto es justo cuando se iguala la tensión, no los minutos:**

```
tensión(persona) = carga_asignada(persona) ÷ aforo(persona)
```

Quien tiene 50 horas semanales de trabajo remunerado fuera de casa no debe recibir la misma
cantidad de minutos domésticos que quien tiene 20: eso no es igualdad, es ignorar que parten de
aforos distintos. Repartir minutos iguales es lo que *parece* justo a primera vista y en la
práctica no lo es.

### El algoritmo de reparto es determinista, no una decisión de la IA

Se ordenan las tarjetas de mayor a menor carga semanal y cada una se asigna a la persona que en
ese momento tiene menor tensión y puede realizarla (heurística *Longest Processing Time*),
respetando exclusiones declaradas (alergias, horarios imposibles, preferencia explícita). Es
reproducible, explicable con una frase ("te tocó porque en ese momento tenías menos carga
relativa que él") y se puede testear con casos conocidos.

Esto es deliberado: los modelos de lenguaje son buenos explicando y comentando, y **malos**
resolviendo problemas de optimización con restricciones aritméticas exactas — tienden a producir
repartos que suenan razonables y no cuadran. Cuando exista una IA en el sistema (fase 2), su papel
es comentar el reparto que ya calculó el algoritmo y sugerir ajustes puntuales, nunca sustituirlo.

### Nivelación (heijunka): ningún día por encima de su aforo

No basta con que la semana cuadre en total si todo el peso cae el sábado. La nivelación reparte la
carga día a día de forma que **cada día individual se mantenga por debajo del aforo disponible
ese día concreto** (que varía: un día de oficina tiene menos aforo que un día libre). El sábado
sobrecargado — "ya lo hago todo el fin de semana" — es la causa más frecuente de abandono del
sistema a las pocas semanas, porque convierte el único tiempo de descanso compartido en una
segunda jornada laboral.

### Anclaje a la rutina

Un bloque de trabajo sin ancla temporal no se ejecuta: compite contra la inercia del momento y
pierde. Cada bloque se define en relación a algo que **ya ocurre de todos modos**:

> "después de acostar a los niños", "mientras hierve el agua de la pasta", "nada más llegar a
> casa, antes de sentarse", "durante la siesta"

### Rotación

Las tarjetas marcadas como rotativas cambian de dueño en un ciclo (mensual, por ejemplo). Dos
efectos: evita que la tarea menos deseable recaiga siempre en la misma persona (resentimiento
acumulado), y crea **polivalencia** — ambos adultos saben hacer todo lo esencial, así que una
gripe o un viaje no paraliza esa función del hogar.

### Los hijos en el reparto

Un hijo pequeño **genera** carga (no la absorbe): sus tarjetas logísticas entran al catálogo con
su propio tiempo estándar y su factor de interrupción alto. A medida que crece, algunas tarjetas
sencillas (recoger sus juguetes, poner su plato) pasan a tener al hijo como dueño parcial, con un
tiempo estándar mayor que si lo hiciera un adulto — el objetivo en esa etapa no es la eficiencia,
es la capacidad futura. Esta transición se revisa por edad, no se automatiza.

---

## A — Ajuste: la cadencia que sostiene el sistema

**Sin esta etapa, las tres anteriores se degradan en aproximadamente tres semanas.** Un catálogo,
un aforo y un reparto calculados una sola vez y nunca revisados dejan de representar la realidad
en cuanto cambia el horario de trabajo de alguien, nace una rutina nueva o un niño crece.

### Meta Crucialmente Importante (MCI)

Tomado de 4DX. Una por trimestre, dos como máximo. Formato obligatorio: **de X a Y para
cuándo**.

> "De cenar juntos en familia 2 noches por semana a 5 noches por semana, para el 30 de
> septiembre de 2026."

Todo lo demás del hogar sigue funcionando con normalidad; la MCI es lo único que recibe atención
y seguimiento extra en la junta semanal. Tener más de dos MCI a la vez equivale, en la práctica, a
no tener ninguna: la atención dedicada se diluye.

### El tablero

La pantalla de inicio de la aplicación. Debe leerse en cinco segundos desde el celular, sin
necesidad de interpretar nada:

- Progreso de la MCI vigente.
- Cumplimiento de la semana en curso (tareas hechas / tareas programadas).
- Índice de carga ρ actual y su categoría (sano / tenso / al límite / muri).
- Equilibrio de tensión entre los adultos (¿alguno va muy por encima del otro esta semana?).

### Junta semanal — 20 minutos, mismo día, misma hora

Tres preguntas, en este orden, cronometradas:

1. ¿Cumplí lo que me comprometí la semana pasada?
2. ¿Qué dice el tablero hoy?
3. ¿A qué me comprometo esta semana?

La brevedad es una característica, no una limitación: una junta que se alarga deja de sostenerse
en el tiempo. Es mejor una junta corta cada semana que una larga cada mes.

### Andon: tirar de la cuerda

Cualquier miembro puede declarar en cualquier momento que no puede con una tarjeta asignada. Eso
dispara una reasignación o una reprogramación inmediata, no una negociación.

**Tirar de la cuerda nunca se penaliza.** Lo único que el sistema corrige es el **fallo
silencioso** — la tarea que simplemente no se hizo y nadie avisó — porque un fallo que no se
declara no se puede arreglar a tiempo, y penalizar el aviso solo enseña a la gente a dejar de
avisar.

### Kaizen semanal: tiempo real contra tiempo estándar

Se compara, tarjeta por tarjeta, la duración real registrada contra el tiempo estándar del
catálogo. Una desviación sostenida (varias semanas seguidas, no un día aislado) mayor al 30 %
abre la pregunta de **cinco porqués**, y la respuesta siempre termina en uno de dos sitios:

- Un cambio de **método** (la tarea se puede hacer distinto y más rápido), o
- Un cambio de **estándar** (el tiempo original estaba mal calculado y se corrige).

**Nunca termina en "hay que esforzarse más".** Si el estándar estaba mal, corregirlo es la forma
correcta de aprender del dato; interpretarlo como un fallo de la persona es desperdiciar la
información que el propio sistema generó para evitar justo ese tipo de conflicto.

> **Consecuencia de diseño, no opcional:** para que el kaizen exista hace falta la duración real
> de cada tarea, no solo si se hizo o no. Es la razón por la que la constitución (principio 3) y
> la implementación técnica (`tech-spec.md`) exigen ese dato desde la primera versión del
> registro de tareas, aunque parezca un paso de fricción extra en el celular.

---

## Resumen operativo: cómo se usa esto en la práctica

1. **Una vez, al empezar:** se rellena el catálogo (con el catálogo semilla como punto de
   partida) y el aforo de cada adulto.
2. **El sistema calcula ρ.** Si ρ > 1, se aplican palancas en orden hasta bajarlo a un rango
   sano o tenso, nunca se reparte por encima de la capacidad real esperando que "se compense".
3. **El sistema reparte y nivela** automáticamente con el algoritmo determinista.
4. **Cada día**, cada persona ve sus tareas de hoy y registra qué hizo y cuánto tardó de verdad.
5. **Cada semana**, junta de 20 minutos: se revisa el tablero, se cierra el ciclo de kaizen y se
   ajusta lo que haga falta para la semana siguiente.
6. El ciclo completo (Catálogo → Aforo → Sincronización) se revisa por completo cuando cambia
   algo estructural: un cambio de trabajo, una mudanza, el crecimiento de un hijo.
