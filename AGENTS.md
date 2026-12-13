# AGENTS.md — Catálogo "Joyería Torres"

> Codex lee este archivo de forma automática al inicio de cada tarea. Contiene el **qué** (requerimientos) y el **cómo** (reglas técnicas). Las tareas concretas por fase están en `docs/FLUJO_DE_TRABAJO.md`.

---

## 1. Contexto del proyecto

Catálogo web para una joyería (nombre provisional **"Joyería Torres"**; el nombre final cambiará). El sitio **no tiene carrito ni pagos**: la compra se inicia por WhatsApp. En el futuro un chatbot de IA atenderá ese WhatsApp, así que el envío del mensaje debe quedar aislado en un solo módulo.

Estética: lujo sobrio, mucho espacio en blanco, fotografía protagonista. Referencias:
- **Tiffany & Co.** — grilla de producto con fondo blanco y fotos "flotando"; bloques editoriales con escenas de color.
- **Rolex** — hero cinematográfico con la pieza girando/revelándose (render 360 / secuencia de imágenes).
- **De Colombia Joyas** — tarjetas de producto simples: nombre, medidas, precio en COP, material.

Paleta (definida como tokens, nunca hardcodeada en componentes):
| Token | Uso | Valor inicial |
|---|---|---|
| `--color-bg` | Fondo principal | `#FFFFFF` |
| `--color-surface` | Fondos suaves, tarjetas | `#F7F7F5` |
| `--color-emerald` | Color de marca, botones, acentos | `#046307` (ajustable; alternativa `#0B6E4F`) |
| `--color-emerald-dark` | Hover, footer, escenas | `#033F2A` |
| `--color-gold` | Detalles, líneas, íconos, precios destacados | `#C9A227` |
| `--color-gold-light` | Brillos, gradientes | `#E6C76A` |
| `--color-text` | Texto | `#1E1E1E` |
| `--color-muted` | Texto secundario | `#6B6B6B` |

Tipografía sugerida: serif elegante para títulos (p. ej. *Cormorant Garamond* o *Playfair Display*) + sans limpia para texto (p. ej. *Montserrat* o *Inter*). Títulos en mayúsculas con tracking amplio, como "LO NUEVO" en la referencia.

---

## 2. Stack técnico (obligatorio)

- **Lenguaje:** JavaScript (ES2022+). **No usar TypeScript.** JSDoc para documentar tipos cuando ayude.
- **Framework:** React 18 + **Vite**. Ruteo con **React Router**.
- **Estilos:** Tailwind CSS, leyendo los colores desde variables CSS generadas a partir de `src/config/site.config.js`.
- **Backend / BD / Auth / Archivos:** **Supabase** (plan Pro) con `@supabase/supabase-js` v2.
  - Postgres para datos, Supabase Auth para el admin, Supabase Storage para imágenes.
- **Animación:** Framer Motion (transiciones, hover, modal). Canvas nativo para el visor 360.
- **Gráficas de materiales:** componente propio en SVG (dona o barras). No añadir librerías pesadas de gráficas.
- **Despliegue objetivo:** Vercel o Netlify (sitio estático + Supabase).
- **Gestor de paquetes:** npm.

No añadir dependencias nuevas sin justificarlo en el resumen de la tarea.

---

## 3. Estructura de carpetas esperada

```
/
├─ AGENTS.md
├─ docs/
│  ├─ FLUJO_DE_TRABAJO.md
│  └─ GUIA_RENDER_360.md          ← la genera Codex en la fase 6
├─ public/
│  └─ assets/
│     ├─ img/logo.png             ← el dueño lo reemplaza después
│     └─ hero360/                 ← frames del render (placeholders al inicio)
├─ supabase/
│  ├─ migrations/                 ← SQL versionado (tablas, RLS, storage)
│  └─ seed.sql                    ← productos de ejemplo
├─ src/
│  ├─ config/
│  │  └─ site.config.js           ← TODA la info editable de la marca
│  ├─ lib/
│  │  ├─ supabase.js              ← cliente único
│  │  ├─ whatsapp.js              ← única puerta de salida a WhatsApp
│  │  └─ format.js                ← precios COP, etc.
│  ├─ services/                   ← acceso a datos (products, materials, storage)
│  ├─ components/
│  ├─ pages/                      ← Home, Catalogo, Producto, Contacto, Admin/*
│  ├─ hooks/
│  └─ styles/
├─ .env.example
└─ README.md
```

---

## 4. Archivo de configuración editable (`src/config/site.config.js`)

Requisito del dueño: **el nombre de la joyería, logo, punto físico y contacto se editan en un solo archivo JS**, sin tocar componentes. Ningún componente puede tener estos datos escritos a mano.

Forma mínima:

```js
export const siteConfig = {
  brand: {
    name: "Joyería Torres",          // nombre provisional
    shortName: "Torres",
    tagline: "Joyas en oro, plata y esmeralda",
    logo: "/assets/img/logo.png",
    logoAlt: "Logo Joyería Torres",
  },
  contact: {
    whatsapp: "573000000000",        // formato internacional sin + ni espacios
    whatsappDefaultMessage: "Hola, estoy interesado en {producto} ({referencia}). ¿Me pueden dar más información?",
    phone: "+57 300 000 0000",
    email: "contacto@ejemplo.com",
  },
  store: {
    address: "Calle 00 # 00-00, Ciudad",
    city: "Bogotá",
    country: "Colombia",
    hours: [{ days: "Lunes a sábado", time: "9:00 a.m. – 7:00 p.m." }],
    mapsUrl: "https://maps.google.com/?q=...",
    mapsEmbedUrl: "",                 // opcional, iframe de Google Maps
  },
  social: { instagram: "", facebook: "", tiktok: "" },
  theme: {
    colors: { bg: "#FFFFFF", surface: "#F7F7F5", emerald: "#046307", emeraldDark: "#033F2A",
              gold: "#C9A227", goldLight: "#E6C76A", text: "#1E1E1E", muted: "#6B6B6B" },
    fonts: { heading: "Cormorant Garamond", body: "Montserrat" },
  },
  currency: { code: "COP", locale: "es-CO" },
  seo: { title: "Joyería Torres | Catálogo", description: "..." },
};
```

Los valores de ejemplo son placeholders. El `<title>`, metadatos, footer, header, página de contacto y mensajes de WhatsApp deben salir de aquí.

---

## 5. Requerimientos funcionales

### 5.1 Inicio (Home)
1. **Hero 360** a pantalla completa (estilo Rolex): una joya que gira. Ver §5.6.
2. Sección "Lo nuevo" (carrusel/grilla de productos destacados).
3. Bloques editoriales por categoría (anillos, collares, aretes, pulseras) con fotos en escena (verde esmeralda / dorado), como la fila inferior de Tiffany.
4. Franja de punto físico + botón de WhatsApp.

### 5.2 Catálogo
- Grilla responsive (4 columnas escritorio, 2 tablet, 1–2 móvil).
- Filtros: categoría, material, rango de precio. Orden: recientes, precio ↑, precio ↓.
- **Tarjeta de producto:** imagen principal, nombre, medidas/talla corta (p. ej. `2.6mm · t: 7`), precio en COP (`$291.999`), material principal (p. ej. "Plata 925").

### 5.3 Imagen principal con efecto (detalle clave)
- **Imagen 1 – Principal:** el producto solo, "flotando", fondo blanco puro (#FFF), sombra suave.
- **Imagen hover / reveal:** al pasar el cursor (escritorio) o al tocar/deslizar (móvil) la principal se transforma en una imagen más atractiva.
  - Efecto por defecto: **crossfade + zoom leve (scale 1.00 → 1.06) en ~500 ms**. Implementar también como opción un **revelado circular que sigue al cursor** (`clip-path: circle()`), seleccionable por una constante.
  - Si un producto no tiene imagen hover, solo hacer zoom leve de la principal.
  - Respetar `prefers-reduced-motion`.
- Imagen sugerida para el hover (en orden de preferencia): escena estilizada sobre terciopelo/seda verde esmeralda con luz dorada → macro de detalle (textura del metal, piedra) → pieza puesta en modelo.

### 5.4 Galería de producto (al hacer clic)
Al hacer clic en la tarjeta se abre la ficha (ruta `/producto/:slug`, también puede abrirse como modal desde el catálogo) con galería:
- **Imagen 2 – En caja:** joya dentro de su estuche.
- **Imagen 3 – Puesta:** en mano (anillos, pulseras), en cuello (collares), en oreja (aretes).
- Imágenes adicionales opcionales (sin límite fijo, orden configurable).
- Navegación con flechas, teclado, swipe en móvil y miniaturas. Zoom al hacer clic sobre la imagen grande.

### 5.5 Ficha de producto + "dashboard" de materiales
- Nombre, referencia, precio, descripción breve, medidas, talla, peso (g) si existe.
- **Composición de materiales** con porcentaje: gráfico de dona o barras horizontales en SVG con los colores de marca, más leyenda (`Plata 92.5 % · Cobre 7.5 %`).
  - Validar que la suma de porcentajes sea ≤ 100.
  - Las **piedras** (esmeralda, diamante, circón) se muestran además como "chips" con su dato específico (quilates, número de piedras, tamaño en mm), porque las piedras normalmente no se expresan como % del peso.
  - Mostrar también la **ley** del metal cuando aplique (Oro 18K = 75 %, Plata 925 = 92.5 %).
- Botón principal **"Me interesa"** → WhatsApp (§5.7).

### 5.6 Hero 360 (render pendiente)
- **Aún no hay fotos reales.** Construir el componente completo con frames de placeholder y dejarlo listo para cambiar las imágenes sin tocar código.
- Técnica: **secuencia de imágenes (turntable) sobre `<canvas>`**, con:
  - autorrotación lenta al cargar,
  - arrastre con mouse/touch para girar,
  - opción de "scroll-scrub" (al hacer scroll la pieza gira y se revela el texto, como Rolex),
  - precarga progresiva (primero 1 de cada 4 frames, luego el resto) y barra de carga dorada,
  - formato WebP/AVIF, fallback a imagen estática.
- La lista de frames se lee de un manifiesto (`public/assets/hero360/manifest.json`) con número de frames, filas y patrón de nombre.
- Alternativa futura documentada: modelo 3D `.glb` con `<model-viewer>` o three.js (si se hace fotogrametría).
- Codex debe generar **`docs/GUIA_RENDER_360.md`** con la guía de fotos que necesita (ver fase 6).

### 5.7 WhatsApp
- `src/lib/whatsapp.js` es la **única** función que construye el enlace: `https://wa.me/<numero>?text=<mensaje codificado>`.
- Mensaje por defecto: "Hola, estoy interesado en *{producto}* (Ref. {referencia}) – {precio}. {url del producto}".
- Diseñar la función con una interfaz pensada para el futuro chatbot: recibe un objeto producto y un `intent` (`"interes"`, `"consulta_talla"`, …) y devuelve la URL. Así luego se cambia la implementación sin tocar componentes.
- Botón flotante de WhatsApp global (como en la referencia de De Colombia Joyas).

### 5.8 Panel de administración
- Ruta `/admin` protegida. **Login con Supabase Auth (correo + contraseña).** Prohibido guardar contraseñas en el código o en `site.config.js`.
- Solo usuarios en la tabla `admins` pueden escribir (comprobado por RLS en la base de datos, no solo en el front).
- Funciones:
  - Listado de productos con búsqueda, filtro, estado (publicado / borrador) y destacado ("Lo nuevo").
  - Crear / editar / duplicar / archivar producto.
  - **Subir imágenes por rol:** `principal`, `hover`, `caja`, `puesta`, `extra` (varias). Arrastrar y soltar, vista previa, reordenar extras, reemplazar, eliminar.
  - Compresión y redimensión en el navegador antes de subir (máx. 2000 px lado mayor, WebP, calidad ~0.82).
  - Avisos de calidad: la principal debe tener fondo blanco (sugerencia visual, no bloqueo).
  - Editor de composición de materiales con validación de suma ≤ 100 % y vista previa del gráfico.
  - Gestión de categorías y materiales.
- Interfaz del admin simple y funcional, usable desde el celular.

---

## 6. Modelo de datos de referencia (Supabase)

Codex puede ajustarlo, pero debe justificar los cambios.

```
categories        id uuid pk, name text, slug text unique, sort_order int, created_at
materials         id uuid pk, name text unique, kind text check (kind in ('metal','piedra','otro')),
                  color_hex text   -- color para la gráfica
products          id uuid pk, slug text unique, reference text unique, name text,
                  description text, price_cop integer, category_id fk,
                  size_label text, dimensions text, weight_grams numeric,
                  main_material_label text,           -- "Plata 925", "Oro 18K"
                  is_published bool default false, is_featured bool default false,
                  created_at, updated_at
product_materials product_id fk, material_id fk, percentage numeric(5,2) check (0..100),
                  detail text,                         -- "0.25 ct", "3 piedras de 2.6 mm"
                  primary key (product_id, material_id)
product_images    id uuid pk, product_id fk, role text check (role in
                  ('principal','hover','caja','puesta','extra')),
                  storage_path text, alt text, sort_order int, width int, height int
admins            user_id uuid pk references auth.users
```

Reglas:
- Índice único parcial: un solo `principal`, `hover`, `caja` y `puesta` por producto.
- Trigger o función que valide `sum(percentage) <= 100` por producto.
- **RLS activado en todas las tablas.** Lectura pública solo de productos `is_published = true` y sus relaciones; escritura solo si `auth.uid()` está en `admins`.
- **Storage:** bucket `product-images` con lectura pública y escritura/borrado solo para admins. Rutas: `products/<product_id>/<role>-<timestamp>.webp`.
- Todo cambio de esquema va en `supabase/migrations/*.sql`, nunca solo en el panel de Supabase.

---

## 7. Reglas de trabajo para Codex

1. **Una fase por tarea.** No adelantar fases futuras salvo que se pida.
2. Antes de programar, escribir un plan corto; al terminar, un resumen con: archivos creados/modificados, cómo probarlo, pendientes y decisiones tomadas.
3. **Secretos:** solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el front (vía `.env`, con `.env.example` en el repo). **Nunca** usar ni commitear la `service_role key`.
4. Textos de la interfaz en **español (Colombia)**. Precios con `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.
5. Accesibilidad: `alt` en todas las imágenes, foco visible, navegación por teclado en galería y modal, contraste AA.
6. Rendimiento: `loading="lazy"` y `srcset` en imágenes del catálogo, Lighthouse móvil ≥ 85 en rendimiento.
7. Responsive desde 360 px de ancho.
8. Código limpio: componentes pequeños, acceso a datos solo dentro de `src/services/`, sin lógica de Supabase dentro de componentes de presentación.
9. Si algo del requerimiento es ambiguo, elegir la opción más simple, dejarla anotada en el resumen y seguir.
10. Mantener el `README.md` actualizado: cómo instalar, variables de entorno, cómo crear el usuario admin, cómo cambiar marca/logo, cómo reemplazar los frames del 360.
