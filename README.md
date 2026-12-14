# Catálogo Joyería Torres

Catálogo web para Joyería Torres, construido con React, Vite y JavaScript. La compra se inicia por WhatsApp.

## Requisitos

- Node.js LTS
- npm

## Instalación y desarrollo

```bash
npm install
npm run dev
```

## Configuración de la marca

Edita `src/config/site.config.js` para cambiar el nombre, logo, contacto, dirección, horarios, redes, colores, tipografías y metadatos. El logo se espera en `public/assets/img/logo.png`.

La paleta se publica como variables CSS y está disponible en las clases Tailwind `bg-emerald`, `bg-emerald-dark`, `text-gold`, `bg-surface`, `text-ink` y `text-muted`.

## Variables de entorno

Copia `.env.example` como `.env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Vite también carga estas variables desde `.env`.

## Rutas actuales

- `/` Inicio
- `/catalogo` Catálogo con filtros de categoría, material y precio
- `/producto/:slug` Ficha con galería, composición de materiales y contacto por WhatsApp
- `/contacto` Contacto
- `/admin/login` Acceso al panel
- `/admin/productos` Gestión protegida de productos
- `/dev/estilos` Muestra de diseño, solo en desarrollo
- `/dev/hero360` Demostración del hero con scroll-scrub, solo en desarrollo

## WhatsApp

Los enlaces del sitio se centralizan en `src/lib/whatsapp.js`. Configura el número internacional sin `+` ni espacios en `site.config.js`. El enlace de una ficha incluye referencia, precio y URL del producto.

Las fotos de ejemplo apuntan al placeholder local `public/assets/placeholders/jewelry.svg`. Las fotos reales se gestionan en Supabase Storage con los roles `principal`, `hover`, `caja`, `puesta` y `extra`.

## Supabase y administración

Nombre actual del proyecto Supabase: `Joyeria_Torres`.

1. Instala la CLI de Supabase y autentícate con `supabase login`.
2. Enlaza este repositorio al proyecto: `supabase link --project-ref <project-ref>`. El project ref es el identificador de la URL del proyecto.
3. Copia `.env.example` a `.env.local` y agrega el Project URL y la anon public key desde **Settings → API**. Nunca pongas la `service_role key` en el frontend.
4. Aplica el esquema: `supabase db push`.
5. Para los ejemplos, abre `supabase/seed.sql` en el SQL Editor de Supabase y ejecútalo. Los productos usan una imagen SVG local de muestra hasta que se carguen fotos reales.

### Crear usuarios administradores

En Supabase Auth, crea cada usuario con correo y contraseña. Copia sus UUID y, desde el SQL Editor con permisos de propietario, ejecuta:

```sql
insert into public.admins (user_id) values
  ('UUID_DEL_PRIMER_ADMIN'),
  ('UUID_DEL_SEGUNDO_ADMIN');
```

La tabla `admins` y las políticas RLS controlan la autorización de escrituras. Las contraseñas se administran en Supabase Auth y no deben guardarse en archivos del repositorio.

El panel está en `/admin`: permite administrar productos, fotos, categorías y materiales. Para recuperar contraseñas en desarrollo, agrega `http://localhost:5173/admin/login` a **Authentication → URL Configuration → Redirect URLs** en Supabase.

En el panel, archivar retira la publicación y deja el producto como borrador. Duplicar copia los datos y la composición; las fotos se asignan desde el gestor de imágenes del duplicado.

## Hero 360

Prueba el componente en `/dev/hero360`. La fase actual usa 36 SVG de anillo generados como placeholders; la Home se conectará con el hero en una fase posterior.

Para reemplazarlos, copia la secuencia optimizada a `public/assets/hero360/` y actualiza `manifest.json` con el total de cuadros, filas, patrón de nombres, formato y archivo de respaldo. Con una sola fila, el patrón es `frame_{frame}.webp`; con varias filas, usa `row_{row}_frame_{frame}.webp`. Los índices empiezan en `000`. La guía completa está en `docs/GUIA_RENDER_360.md`.

Puedes regenerar las ilustraciones de muestra con `node scripts/generate-hero-placeholders.mjs` mientras aún no tengas fotos reales.

## SEO y publicación

La Home y Contacto, el Catálogo, Producto y la página 404 actualizan sus títulos y descripciones. `public/sitemap.xml` y `public/robots.txt` apuntan al dominio desplegado en Netlify. El sitemap incluye las rutas estáticas principales; las fichas de producto son dinámicas y no se enumeran aún. El JSON-LD de tienda y producto se genera en el sitio. Los metadatos de producto se insertan en el navegador; para que WhatsApp genere una vista previa con la foto y el título antes de ejecutar JavaScript, se necesitará prerenderizado o una función de servidor.
