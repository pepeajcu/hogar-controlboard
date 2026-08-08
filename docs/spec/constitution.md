# Constitución del proyecto

Reglas no negociables. Preceden a cualquier decisión de diseño posterior: si una propuesta
choca con un principio de este documento, se cambia la propuesta, no el principio. Cambiar
un principio exige justificarlo aquí, con fecha.

Versión inicial: 2026-08-07.

---

## 1. La metodología existe con independencia del software

El Método CASA (`metodologia.md`) debe poder ejecutarse en papel. La app no es el sistema; es
lo que hace sostenible al sistema. Si una función no puede explicarse como "esto es lo que
haríamos con lápiz y una hoja, más rápido", probablemente no pertenece al MVP.

**Por qué:** la causa más común de fracaso de estos proyectos no es la falta de una app, es que
la familia nunca calculó si el plan cabía en el tiempo disponible. Eso se resuelve con
aritmética, no con pantallas. Construir la pantalla antes que la aritmética es construir sobre
un vacío.

## 2. El índice de carga (ρ) es la fuente de verdad, no la sensación de agobio

Cuando algo no funciona, la primera pregunta es "¿qué dice ρ?", no "¿quién no se esforzó?".

- Todo reparto se calcula, nunca se decide a ojo dentro de la app.
- Si ρ > 1, el plan es imposible por aritmética. Ninguna cantidad de disciplina lo arregla; hace
  falta una palanca (eliminar, reducir frecuencia, bajar el estándar, mejorar el método, comprar
  capacidad, sumar personas), en ese orden.

**Por qué:** la alternativa es que el sistema se use para confirmar quién "no coopera", que es
exactamente el conflicto que existía antes de la app y que el proyecto pretende eliminar.

## 3. Toda tarea registra tiempo real, no solo si se hizo

Marcar una tarea como completada sin su duración real es una pérdida de datos irreversible.

- El formulario de "hoy" pide la duración real en cada cierre de tarea.
- Sin esto no hay varianza que analizar, no hay kaizen (constitución del método, etapa Ajuste) y
  la IA de la fase 2 no tiene con qué trabajar: analizaría estimaciones, no realidad.

## 4. No se construye generalidad sin un segundo caso real

Constructores de plantillas, motores de reglas configurables, multi-inquilino genérico: se
implementa el caso concreto (un hogar) hasta que exista una segunda demanda real.

- `household_id NOT NULL` desde la primera migración porque cuesta casi nada y evita una
  migración dolorosa después.
- Sin Row-Level Security ni roles de base de datos separados por ahora: protegen de un
  cruce entre hogares que hoy no puede ocurrir porque solo hay un hogar. El día que exista un
  segundo hogar real, esto se revisa — no antes.

**Por qué:** la generalidad se paga por adelantado y se cobra tarde o nunca. En este proyecto el
operador del hogar es también el único usuario administrador, así que puede resolver a mano lo
que todavía no merece código.

## 5. Un PIN corto es aceptable solo si el bloqueo de intentos es obligatorio

El acceso por enlace + PIN (ver `tech-spec.md`) prioriza la fricción cero en el celular sobre la
robustez de una contraseña larga. Eso es correcto para el modelo de amenaza de un hogar, pero
solo si:

- Todo intento fallido de PIN queda contado por miembro.
- El bloqueo tras 5 fallos es progresivo y no se puede desactivar por configuración.
- Los enlaces de invitación son de un solo uso, caducan y usan como mínimo 128 bits de aleatoriedad.

**Por qué:** 10 000 combinaciones (PIN de 4 dígitos) son triviales de romper por fuerza bruta sin
límite de intentos. El bloqueo es lo que hace aceptable la comodidad del PIN corto, no un extra.

## 6. La IA comenta y ajusta; no decide sola sobre datos que no puede ver

A partir de la fase 2, la IA analiza duraciones reales y sugiere kaizen, pero:

- El reparto de tareas lo calcula el algoritmo determinista de `lib/metodo/`, siempre. La IA
  puede comentar el resultado o proponer una redistribución puntual, nunca sustituir el cálculo.
- Toda respuesta de la IA que vaya a escribir en la base de datos pasa por un esquema Zod antes
  de tocar una fila.
- El gasto en tokens tiene tope mensual configurado y visible.

**Por qué:** los modelos de lenguaje son buenos explicando y malos resolviendo problemas de
optimización con restricciones aritméticas exactas. Pedirles lo segundo produce repartos que
parecen razonables y no lo son.

## 7. Una copia de seguridad no restaurada no es una copia de seguridad

El autoalojamiento en Dokploy traslada la responsabilidad del respaldo al proyecto.

- Volcado periódico de Postgres a almacenamiento externo al VPS.
- Perder el histórico de `completions` (duraciones reales) destruye la base del kaizen y de los
  insights de la IA: no es un dato reconstruible.

## 8. Una fase termina cuando se ha probado de extremo a extremo, no cuando compila

Cada fase tiene su prueba manual definida en `tech-spec.md`, en un celular real. "Funciona en mi
máquina" no es un criterio de terminación en un producto que se usa mientras se carga a un niño
en brazos y con una sola mano libre.

**Regla adicional para la fase 1:** no se da por cerrada sin una semana real de uso por la
familia. Es la única forma de saber si los tiempos estándar del catálogo semilla se parecen a la
realidad de esta casa concreta.
