# Especificación de producto

Versión inicial: 2026-08-07. Complementa `metodologia.md` (el qué y el porqué) con el detalle de
producto (el cómo se ve y se usa). Ver `tech-spec.md` para el cómo se construye.

---

## Quién lo usa

Un hogar: dos adultos y uno o más hijos pequeños. Un adulto actúa como administrador (da de alta
al resto, gestiona el catálogo y el aforo); ambos adultos operan el sistema en igualdad una vez
configurado. Los hijos, cuando la edad lo permite, tienen acceso de solo tablero sin PIN o con un
PIN muy simple, orientado a marcar sus propias tareas.

## Principio de interacción: el celular, con una mano, en movimiento

La mayoría de las interacciones ocurren mientras se sostiene a un niño, se cocina o se sale por la
puerta. Consecuencias de diseño:

- Ninguna pantalla del uso diario ("Hoy", registrar una tarea) requiere más de dos toques.
- Los formularios de configuración (catálogo, aforo) pueden ser más largos: se hacen sentado,
  una vez, no todos los días.
- Nada de scroll horizontal, nada de gestos complejos, tipografía legible sin acercar el celular.

## Pantallas

### Tablero (inicio)
Lo primero que se ve al abrir la app. Legible en cinco segundos:
- MCI vigente con su progreso.
- Cumplimiento de la semana (tareas hechas / programadas).
- Índice de carga ρ con su categoría y color.
- Barra comparativa de tensión entre los adultos.

### Hoy
Lista de las tareas asignadas a la persona que tiene sesión iniciada, para el día de hoy, en
orden de hora ancla. Cada tarea se marca como:
- **Hecha** → pide la duración real (un selector rápido: minutos, con el tiempo estándar
  preseleccionado y ajustable).
- **Omitida** → pide un motivo breve, opcional.
- **Tirar de la cuerda (andon)** → dispara reasignación o reprogramación inmediata.

### Semana
Vista de calendario de 7 días con los bloques ya nivelados. Permite mover un bloque a otro
momento del mismo día (no cambia el reparto, solo el horario) y ver de un vistazo si algún día
excede su aforo.

### Catálogo
Lista de tarjetas por área, con alta, edición y archivado (no se borran tarjetas con historial:
se marcan inactivas). Edición de nombre, área, frecuencia, tiempo estándar, definición de
terminado, peso mental, factor de interrupción y si es rotativa.

### Aforo
Un formulario por adulto: horas de sueño, horas de trabajo + traslado, comidas y cuidado
personal, reservas innegociables (tiempo personal, tiempo de pareja, crianza dedicada) y el
buffer (con 30 % como valor por defecto, editable). Muestra el aforo resultante en horas
semanales.

### Reparto
Ejecuta el algoritmo de sincronización y muestra: ρ resultante con su categoría, la tensión de
cada adulto lado a lado, y la lista de tarjetas con su dueño propuesto. Permite fijar
manualmente una tarjeta a una persona concreta (excepción) antes de recalcular el resto.

### Junta
Guion de la junta semanal de 20 minutos: las tres preguntas del método, con espacio para anotar
los compromisos de la semana y un cronómetro visible en pantalla.

### Ajustes
Alta de miembros del hogar y generación de sus enlaces de invitación; gestión de sesiones
activas; edición de la MCI vigente.

## Fuera de alcance del MVP (fase 1)

Explícitamente diferido, para no repetir las trampas de alcance ya identificadas en proyectos
anteriores (ver `roadmap.md`):

- Cualquier recomendación generada por IA (fase 2).
- Comidas, recetario y lista de compra (fase 3).
- Rotación automática de tarjetas rotativas (fase 4): en el MVP la rotación se marca a mano.
- Notificaciones push (fase 4).
- Constructor genérico de catálogos o de formularios de aforo: los campos de este documento son
  fijos hasta que exista una segunda familia real usando el sistema.
