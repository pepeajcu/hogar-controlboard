<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Hogar Controller

Antes de tocar código, lee `docs/spec/`:

- `constitution.md` — reglas no negociables del proyecto.
- `metodologia.md` — el Método CASA. Toda decisión de producto se justifica contra esto.
- `product-spec.md` — pantallas y alcance del MVP.
- `tech-spec.md` — decisiones técnicas, modelo de datos, estructura de archivos.
- `roadmap.md` — fases y cabos sueltos.

Convenciones: comentarios de código en español, solo donde el porqué no es obvio. Sin RLS (un
solo hogar, ver tech-spec Decisión 1). `lib/metodo/` son funciones puras, sin base de datos.
