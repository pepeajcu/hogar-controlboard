# Hoja de ruta

Versión inicial: 2026-08-07.

---

## Fases

### Fase 0 — Metodología y cimientos (~1 semana)
- `docs/spec/metodologia.md` — Método CASA completo. **Hecho.**
- `docs/spec/constitution.md`, `product-spec.md`, `tech-spec.md`. **Hecho.**
- Andamiaje Next.js 16 + Tailwind + Vitest.
- Esquema de base de datos y primera migración.
- Acceso por enlace + PIN, con bloqueo progresivo.
- Catálogo semilla (~65 tarjetas de referencia).

### Fase 1 — MVP núcleo, sin IA (~2 semanas) → primer despliegue en Coolify
- `lib/metodo/` con tests, incluido el caso de referencia.
- Pantallas de catálogo y aforo.
- Pantalla de reparto: ρ y tensión de cada adulto.
- Agenda semanal nivelada.
- "Hoy": registro con duración real.
- Tablero.
- **Criterio de cierre:** una semana real de uso por la familia.
- **Hecho:** todas las pantallas construidas y verificadas en vivo contra Postgres real; imagen
  Docker construida y probada de extremo a extremo. Primer intento de despliegue en Coolify
  falló por Build Pack mal configurado (Nixpacks en vez de Dockerfile) — ver tech-spec.md,
  sección Despliegue en Coolify.

### Fase 2 — IA por OpenRouter (~1.5 semanas)
- Cliente servidor contra la API de OpenRouter, selector de modelo dinámico
  (Anthropic, DeepSeek, MiniMax, cualquiera disponible en el catálogo de OpenRouter).
- Prompt de sistema versionado: ingeniero industrial y organizacional, con el Método CASA
  incorporado como marco de referencia obligatorio.
- Análisis de varianza real vs. estándar, detección de sobrecarga, propuestas de kaizen,
  comentario sobre el reparto calculado por el algoritmo (nunca lo sustituye).
- Contabilidad de tokens y coste por llamada, con tope de gasto mensual configurable.

### Fase 3 — Comidas (~2 semanas)
- Recetario con ingredientes.
- Ciclo de menú rotativo.
- Planificación de desayuno / almuerzo / cena.
- Lista de compra por explosión de ingredientes del menú.
- Generación de menús asistida por IA (ya disponible desde la fase 2), respetando tiempo de
  preparación, presupuesto y preferencias declaradas.

### Fase 4 — Refinamiento
- Rotación automática de tarjetas rotativas.
- Andon integrado en la interfaz (hoy es un evento registrado, falta la experiencia completa).
- Historial y gráficas de kaizen.
- PWA con notificaciones.
- Exportación a calendario externo.

---

## Cabos sueltos

| # | Asunto | Bloquea |
|---|---|---|
| 1 | Dominio y DNS apuntando al VPS con Coolify | Sí, al primer despliegue |
| 2 | Automatizar copia de seguridad de Postgres a almacenamiento externo al VPS | No, pero antes de acumular semanas de datos de duración real |
| 3 | Los tiempos estándar del catálogo semilla son valores de referencia genéricos; el ρ inicial será aproximado hasta calibrar con 3-4 semanas de medición real en esta casa | No |
| 4 | Clave de API de OpenRouter y tope de gasto mensual | Solo a la fase 2 |
| 5 | Definir a partir de qué edad un hijo pasa de "genera carga" a "tarjeta propia" en el catálogo | No, es una decisión de familia, no técnica |
