# Flujo de trabajo con Codex — Catálogo Joyería

Guía paso a paso para construir la aplicación con Codex. Cada fase trae:
- **Prompt** listo para copiar y pegar en Codex.
- **Criterios de aceptación** para revisar lo que entregó.
- **Tú verificas** lo que debes probar a mano antes de seguir.

> Regla de oro: **una fase = una tarea de Codex = un commit.** Si una fase falla, se corrige en esa misma tarea antes de pasar a la siguiente.

---

## Mapa general

| Fase | Qué se construye | Depende de |
|---|---|---|
| 0 | Preparación (repo, Supabase, Codex) | — |
| 1 | Proyecto base, configuración editable, diseño | 0 |
| 2 | Base de datos, seguridad y almacenamiento en Supabase | 1 |
| 3 | Catálogo + tarjeta con efecto hover | 2 |
| 4 | Ficha de producto, galería, dashboard de materiales, WhatsApp | 3 |
| 5 | Panel de administración | 2 (y 4 para la vista previa) |
| 6 | Hero 360 con placeholders + guía de fotos | 1 |
| 7 | Home completa, contacto, SEO, rendimiento | 3, 4, 6 |
| 8 | Despliegue | 7 |
| 9 | (Futuro) chatbot de IA en WhatsApp | 8 |

---

## Fase 0 — Preparación (la haces tú, sin Codex)

1. Crear una carpeta del proyecto e iniciar git:
   ```powershell
   git init joyeria-catalogo
   ```
2. Copiar a la raíz `AGENTS.md` y a `docs/` este archivo.
3. En **Supabase**: crear un proyecto nuevo (región más cercana, p. ej. São Paulo). Guardar:
   - `Project URL` y `anon public key` (Settings → API). Van en `.env`.
   - La `service_role key` **no** se le da a Codex ni se pone en el front.
4. Instalar la CLI de Supabase (para correr las migraciones) y Node.js LTS.
5. Abrir Codex (CLI, extensión de VS Code o Codex web conectado al repo de GitHub) en la carpeta del proyecto.
6. Poner un `logo.png` temporal (cualquiera) en `public/assets/img/logo.png`.

---

## Fase 1 — Proyecto base, configuración y sistema de diseño

**Prompt:**
```
Lee AGENTS.md completo. Ejecuta solo la FASE 1:

1. Crea el proyecto con Vite + React (JavaScript, sin TypeScript), React Router, Tailwind CSS y Framer Motion.
2. Crea src/config/site.config.js exactamente con la forma descrita en AGENTS.md §4 (valores placeholder).
3. Genera las variables CSS de color y fuentes a partir de siteConfig.theme y conéctalas a Tailwind (bg-emerald, text-gold, etc.).
4. Crea el layout: Header (logo + nombre desde config, menú: Inicio, Catálogo, Contacto), Footer (dirección, horario, redes, contacto desde config) y el botón flotante de WhatsApp.
5. Crea src/lib/whatsapp.js con la interfaz descrita en §5.7 y src/lib/format.js para precios COP.
6. Crea páginas vacías con ruteo: /, /catalogo, /producto/:slug, /contacto, /admin.
7. Crea .env.example, README.md inicial y un componente /dev/estilos (solo en desarrollo) que muestre la paleta, tipografías y botones.

No conectes Supabase todavía. Al terminar, dame el resumen indicado en AGENTS.md §7.
```

**Criterios de aceptación**
- `npm run dev` levanta sin errores.
- Cambiar `brand.name` o `contact.whatsapp` en `site.config.js` se refleja en header, footer, título de la pestaña y botón de WhatsApp.
- No hay colores hexadecimales escritos dentro de componentes.

**Tú verificas:** cambia el nombre a "Prueba" y el color esmeralda; deben cambiar en todo el sitio.

---

## Fase 2 — Supabase: base de datos, RLS y almacenamiento

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 2:

1. Crea supabase/migrations/ con el SQL del modelo de datos de AGENTS.md §6: tablas, índices, índice único parcial por rol de imagen, trigger que valide que la suma de porcentajes de materiales por producto sea <= 100 y columna updated_at automática.
2. Activa RLS en todas las tablas con políticas: lectura pública solo de productos publicados (y sus categorías, materiales e imágenes); insertar/editar/borrar solo si auth.uid() está en la tabla admins. Crea una función is_admin() SECURITY DEFINER para reutilizar en las políticas.
3. Crea el bucket de Storage "product-images" (lectura pública, escritura y borrado solo admins) con sus políticas en SQL.
4. Crea supabase/seed.sql con: 4 categorías (Anillos, Collares, Aretes, Pulseras), materiales (Oro 18K, Oro 14K, Plata 925, Cobre, Esmeralda, Diamante, Circón) con color_hex, y 8 productos de ejemplo con composición realista (p. ej. Plata 92.5 % + Cobre 7.5 %, con esmeralda 0.25 ct como detalle) e imágenes placeholder.
5. Crea src/lib/supabase.js (cliente único con variables de entorno) y src/services/ con funciones: listProducts(filtros), getProductBySlug, listCategories, listMaterials. Devuelven las URLs públicas de las imágenes ya resueltas y agrupadas por rol.
6. Documenta en README cómo aplicar las migraciones (supabase db push), cómo correr el seed y cómo crear el usuario admin (crear usuario en Auth y luego insertar su id en admins).

Al terminar, dame el resumen de AGENTS.md §7 e incluye una lista de pruebas de seguridad que debo hacer.
```

**Criterios de aceptación**
- Las migraciones corren limpias en un proyecto vacío.
- Con la `anon key` y sin sesión: se pueden **leer** productos publicados, pero **no** insertar, editar ni subir archivos.
- Un producto en borrador no aparece para el público.

**Tú verificas:** en el SQL Editor de Supabase intenta `insert` como `anon` (debe fallar). Crea tu usuario admin y agrégalo a `admins`.

---

## Fase 3 — Catálogo y tarjeta con efecto hover

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 3:

1. Página /catalogo con grilla responsive (§5.2), filtros por categoría, material y rango de precio, y orden. Los filtros se reflejan en la URL (query params) para poder compartir el enlace.
2. Componente ProductCard con: imagen principal (fondo blanco, producto "flotando"), nombre, medidas/talla corta, precio COP y material principal, siguiendo el estilo de la referencia De Colombia Joyas / Tiffany.
3. Efecto de imagen (§5.3): implementa un componente RevealImage con dos modos seleccionables por constante:
   - "crossfade": fundido a la imagen hover + zoom leve 1.00→1.06 en ~500 ms.
   - "circle": revelado circular con clip-path que sigue al cursor.
   En móvil: primer toque muestra la imagen hover, segundo toque abre la ficha. Sin imagen hover: solo zoom leve. Respeta prefers-reduced-motion.
4. Estados de carga (skeleton), vacío ("No encontramos joyas con esos filtros") y error.
5. Lazy loading y srcset en imágenes.

Usa los datos del seed. Al terminar, dame el resumen de AGENTS.md §7.
```

**Criterios de aceptación**
- El efecto se ve fluido (sin saltos) en escritorio y funciona con toque en celular.
- Filtros combinados funcionan y la URL se puede recargar sin perder el filtro.

**Tú verificas:** prueba ambos modos del efecto y decide cuál te gusta más (o pide que sea configurable por producto).

---

## Fase 4 — Ficha de producto, galería, materiales y WhatsApp

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 4:

1. Página /producto/:slug y, desde el catálogo, apertura como modal (con URL propia, de modo que recargar abre la página completa).
2. Galería (§5.4): orden principal → caja → puesta → extras. Flechas, teclado (← → Esc), swipe, miniaturas y zoom al hacer clic. Etiqueta discreta en cada foto: "En estuche", "Puesta".
3. Bloque de información: nombre, referencia, precio, descripción, medidas, talla, peso.
4. Componente MaterialComposition (§5.5): gráfico de dona en SVG con animación de entrada + leyenda con porcentajes, usando color_hex de cada material. Chips aparte para piedras con su detalle (quilates, número, mm). Muestra la ley del metal (Oro 18K = 75 %, Plata 925 = 92.5 %). Si los porcentajes no suman 100, muestra el resto como "Otros".
5. Botón "Me interesa" que usa src/lib/whatsapp.js con intent "interes" e incluye nombre, referencia, precio y URL del producto.
6. Sección "También te puede gustar" (misma categoría).
7. Metadatos Open Graph por producto (título, imagen principal) para que el enlace se vea bien al compartirse por WhatsApp.

Al terminar, dame el resumen de AGENTS.md §7.
```

**Criterios de aceptación**
- El mensaje de WhatsApp abre con el texto correcto en celular y escritorio.
- El gráfico es legible y accesible (tiene texto alternativo con los porcentajes).

**Tú verificas:** pulsa "Me interesa" desde tu celular.

> Nota sobre Open Graph: en un sitio Vite (SPA) WhatsApp no lee metadatos generados con JavaScript. Si la vista previa al compartir es importante, pide a Codex en esta fase una solución (pre-render de rutas de producto o una función serverless en Vercel/Netlify que sirva los meta tags).

---

## Fase 5 — Panel de administración

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 5:

1. /admin/login con Supabase Auth (correo + contraseña), recuperación de contraseña por correo y cierre de sesión. Rutas /admin/* protegidas; si el usuario autenticado no está en admins, mostrar "Sin permisos".
2. /admin/productos: tabla con búsqueda, filtro por categoría y estado, toggles de Publicado y Destacado.
3. Formulario de producto (crear/editar/duplicar/archivar) con validaciones: slug autogenerado desde el nombre, referencia única, precio entero en COP.
4. Gestor de imágenes por rol (§5.8): cinco zonas — Principal, Hover, En caja, Puesta, Extras (múltiples y reordenables). Arrastrar y soltar, vista previa, reemplazar y eliminar (borra también el archivo en Storage). Compresión en el navegador a WebP, máx. 2000 px, calidad 0.82. Indica qué imágenes faltan con un checklist por producto. Muestra un consejo junto a cada zona con el tipo de foto esperado.
5. Editor de composición: filas material + porcentaje + detalle, suma en vivo, bloqueo al guardar si supera 100 %, vista previa con el mismo componente MaterialComposition del sitio.
6. CRUD simple de categorías y materiales (con selector de color para la gráfica).
7. Vista previa del producto tal como se verá en el sitio antes de publicar.
8. Interfaz usable desde el celular.

Al terminar, dame el resumen de AGENTS.md §7 e indica cómo probar que un usuario no admin no puede escribir.
```

**Criterios de aceptación**
- El dueño puede crear un producto de principio a fin desde el celular, con sus 4 fotos.
- Las fotos subidas pesan < 400 KB aprox.
- Sin sesión, `/admin` redirige al login; con un usuario no admin, la base de datos rechaza escrituras.

**Tú verificas:** crea un segundo usuario que no esté en `admins` e intenta editar un producto.

---

## Fase 6 — Hero 360 (con placeholders) + guía de fotos

**Prompt:**
```
Lee AGENTS.md, en especial §5.6. Ejecuta solo la FASE 6.

Contexto importante: TODAVÍA NO TENGO FOTOS REALES del producto para el render 360. Quiero un hero parecido al de la página de inicio de Rolex (pieza que gira y se revela de forma cinematográfica). Necesito dos cosas:

A) EL COMPONENTE, listo para cambiar las imágenes sin tocar código:
1. Hero360 sobre <canvas> que reproduce una secuencia de frames (turntable) leída de public/assets/hero360/manifest.json (frames, filas de elevación, patrón de nombre, formato).
2. Autorrotación lenta, arrastre con mouse/touch (con inercia), y modo scroll-scrub: al hacer scroll la pieza gira mientras aparecen el nombre de la marca y un llamado a la acción ("Ver colección").
3. Precarga progresiva (1 de cada 4 frames primero, luego el resto) con barra de carga dorada; fallback a imagen estática si falla o si prefers-reduced-motion.
4. Genera frames PLACEHOLDER para probar (por ejemplo, un anillo simple dibujado por código o un SVG rotado exportado a 36 imágenes), para que el componente funcione ya.
5. Explica en el README cómo reemplazar los frames.

B) LA GUÍA DE FOTOGRAFÍA. Crea docs/GUIA_RENDER_360.md diciéndome exactamente qué fotos necesitas para generar el render, con:
- Número de frames recomendado y grados entre cada foto (opción básica y opción premium).
- Ángulos de elevación de cámara (cuántas filas y a qué grados) y si necesitas tomas cenitales o de detalle.
- Montaje: base giratoria, distancia y altura de cámara fijas, lente recomendado, trípode, enfoque manual y apilamiento de foco (focus stacking) para joyas pequeñas.
- Iluminación para metales y piedras (caja de luz, difusores, tarjetas negras/blancas para reflejos), balance de blancos y exposición fijos.
- Fondo y recorte: fondo blanco o croma, cómo quitar el fondo y alinear el centro de rotación.
- Resolución, formato de entrega (RAW + JPG), nombres de archivo (frame_000.jpg…) y estructura de carpetas.
- Una tabla con los ángulos por tipo de joya (anillo, collar, aretes, pulsera) y qué pieza recomiendas para el hero.
- Alternativa: fotogrametría para un modelo 3D .glb (cuántas fotos y ángulos harían falta) y pros/contras frente a la secuencia de imágenes.
- Un checklist imprimible para el día de la sesión de fotos.

Al terminar, dame el resumen de AGENTS.md §7.
```

**Criterios de aceptación**
- El hero gira con los placeholders, responde al arrastre y al scroll, y carga rápido en móvil.
- Cambiar los frames solo requiere reemplazar archivos y editar `manifest.json`.
- La guía es lo bastante clara para entregársela a un fotógrafo.

**Referencia rápida (para que sepas qué esperar de la guía):** lo habitual es una base giratoria con la cámara fija, **36 fotos cada 10°** (básico) o **72 cada 5°** (más fluido), en 1 a 3 alturas de cámara (≈0°, 15–20° y 35–45°), con luz y exposición fijas, y la pieza bien centrada en el eje de giro.

---

## Fase 7 — Home completa, contacto, SEO y pulido

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 7:

1. Home (§5.1): Hero360 → "Lo nuevo" (productos destacados en carrusel con flechas, como la referencia) → bloques editoriales por categoría con fotos en escena y fondo esmeralda/dorado → franja de tienda física con mapa y botón de WhatsApp.
2. /contacto con dirección, horario, mapa embebido, teléfono, correo y redes, todo desde site.config.js.
3. Animaciones de entrada sutiles al hacer scroll (Framer Motion), sin exagerar.
4. SEO: títulos y descripciones por página, sitemap.xml, robots.txt, datos estructurados JSON-LD (JewelryStore y Product).
5. Página 404 con estilo de la marca.
6. Auditoría: accesibilidad (teclado, contraste, alt), rendimiento (Lighthouse móvil ≥ 85), responsive desde 360 px. Corrige lo que encuentres y reporta los puntajes.

Al terminar, dame el resumen de AGENTS.md §7.
```

**Tú verificas:** recorre todo el sitio en celular y escritorio; prueba con conexión lenta (DevTools → Network → Slow 4G).

---

## Fase 8 — Despliegue

**Prompt:**
```
Lee AGENTS.md. Ejecuta solo la FASE 8:
1. Prepara el despliegue en Vercel (o Netlify): archivo de configuración con rewrites para el ruteo de la SPA y cabeceras de caché para imágenes.
2. Lista las variables de entorno a configurar en el hosting.
3. Escribe en el README una sección "Puesta en producción" con: dominio propio, URL del sitio en Supabase Auth (Site URL y Redirect URLs) para que funcione la recuperación de contraseña, y checklist final.
```

**Tú verificas:** login de admin y subida de fotos en producción; enlace de WhatsApp desde el dominio real.

---

## Fase 9 — (Futuro) Chatbot de IA en WhatsApp

No se hace todavía; queda preparado porque todo pasa por `src/lib/whatsapp.js`. Cuando llegue el momento, se pedirá a Codex:
- Integrar la API de WhatsApp Business (Cloud API de Meta) con un webhook en Supabase Edge Functions.
- Un agente de IA que consulte el catálogo en Supabase (precios, materiales, disponibilidad) y registre a los interesados en una tabla `leads`.
- Cambiar `whatsapp.js` para enviar el `intent` y la referencia del producto al chatbot.

---

## Sugerencias para la imagen del hover

En orden de impacto, pensando en tu paleta blanco / esmeralda / dorado:

1. **Escena de marca (recomendada):** la misma joya sobre terciopelo o seda verde esmeralda, con luz cálida dorada y un reflejo suave. Al pasar el cursor, el blanco "se transforma" en el mundo de la marca. Es lo que hace Tiffany con su color.
2. **Macro de detalle:** primerísimo plano de la piedra o la textura del metal. Bueno para mostrar calidad de talla.
3. **Puesta en modelo:** en mano o cuello. Vende mucho, pero repite la imagen 3, así que conviene más como foto de la galería.
4. **Mini-video (cinemagraph) de 2–3 s:** la joya girando o un destello de luz, en bucle y sin sonido. Es el más llamativo, pero pesa más; dejarlo para una segunda etapa.

Para que el catálogo se vea parejo: misma luz, mismo encuadre y mismo fondo en todas las fotos principales, y la misma tela o superficie en todas las fotos hover.

---

## Consejos para trabajar con Codex

- Empieza cada tarea con: *"Lee AGENTS.md. Ejecuta solo la FASE X."* No mezcles fases.
- Pídele siempre el plan antes de que programe en fases grandes (2, 5 y 6): *"Primero muéstrame tu plan y espera mi aprobación."*
- Revisa el diff antes de aceptar. Si algo no te gusta, corrígelo en la misma tarea: *"En la tarjeta, el precio debe ir en dorado y el material en gris."*
- Haz commit al cerrar cada fase (`git commit -m "fase 3: catálogo"`). Si algo se daña, puedes volver atrás.
- Cuando cambies una regla general (por ejemplo, un color o una librería), actualiza `AGENTS.md` para que las siguientes tareas la respeten.
- Nunca pegues la `service_role key` ni contraseñas en el chat de Codex.
