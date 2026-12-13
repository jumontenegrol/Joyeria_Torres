# Guía de fotografía para el hero 360

Esta guía prepara una secuencia turntable que se pueda integrar reemplazando imágenes y ajustando `public/assets/hero360/manifest.json`. El hero actual usa ilustraciones de muestra; no representa el acabado real de una joya.

## Secuencia recomendada

| Nivel | Fotos por vuelta | Giro entre fotos | Filas de cámara | Total aproximado |
|---|---:|---:|---:|---:|
| Básico | 36 | 10° | 1 fila a 0° | 36 |
| Premium | 72 | 5° | 3 filas a 0°, 20° y 40° | 216 |

- **Básico:** suficiente para un giro fluido en escritorio y celular. Mantén la cámara nivelada con el centro de la pieza.
- **Premium:** ofrece más fluidez y permite que el visitante cambie la elevación con el arrastre vertical. Toma las tres filas con el mismo paso horizontal.
- Para una sola fila usa una vista ligeramente elevada, entre 10° y 15°, si muestra mejor el diseño que una toma perfectamente horizontal. Registra ese cambio en el manifiesto.
- La secuencia principal debe conservar encuadre, escala, exposición, balance de blancos y enfoque. No agregues tomas cenitales o macros dentro de la vuelta: entrégalas aparte como detalles para la galería del producto.

## Montaje de la sesión

1. Limpia la pieza con guantes y elimina polvo, huellas e hilos visibles.
2. Usa una base giratoria manual con pasos marcados o una base motorizada. Coloca el centro de rotación justo debajo del centro visual de la joya.
3. Fija la cámara en trípode. El eje del lente debe apuntar al centro de la pieza; marca altura, distancia, zoom y posición del trípode para poder repetir la sesión.
4. Mantén suficiente distancia para evitar distorsión. Como punto de partida, usa un lente macro de 90–105 mm en cámara full-frame (o equivalente) y encuadra la pieza ocupando cerca del 60–70 % del alto del cuadro.
5. Usa enfoque manual y no lo cambies durante la vuelta. En piezas pequeñas, captura cada posición con una serie de foco apilado y combina cada serie antes de exportar un cuadro.
6. Desactiva autofocus, exposición automática, balance de blancos automático, estabilización que mueva el encuadre y cualquier ajuste que cambie entre tomas.
7. Conecta cámara y giro a una secuencia repetible: gira, espera a que pare la vibración, dispara y confirma que el número de foto corresponde al ángulo.

## Luz para metales y piedras

- Trabaja en una caja de luz amplia con difusores grandes para obtener reflejos limpios y controlados.
- Coloca tarjetas blancas para dibujar líneas suaves en el metal y tarjetas negras para crear contornos definidos en oro, plata y platino. Las tarjetas deben reflejarse en la joya sin aparecer en el encuadre.
- Evita puntos de luz desnudos. Si necesitas destellos en una piedra, añade una fuente pequeña fija como luz de acento y mantenla idéntica en todos los cuadros.
- Si usas polarización cruzada para controlar reflejos, fija el polarizador del lente y la polarización de las luces para toda la sesión. Comprueba que las gemas sigan teniendo brillo.
- Ajusta la exposición y el balance de blancos con una carta gris al inicio. No los cambies durante la vuelta.
- Conserva el brillo natural del metal y el color de las piedras; evita quemar las altas luces o saturar las esmeraldas.

## Fondo, recorte y centrado

- **Recomendado:** fondo blanco mate y sin horizonte visible. Facilita el recorte y coincide con las imágenes principales del catálogo.
- Un fondo verde o croma permite extraer la pieza, pero puede contaminar los reflejos de los metales. Si se usa, deja distancia entre producto y fondo y evita que el color rebote en la pieza.
- Mantén la base y el producto en el mismo eje durante toda la vuelta. No recentres cada foto por separado: el centro debe permanecer fijo para que la joya no salte al girar.
- Recorta todos los cuadros con el mismo tamaño y el mismo centro. Conserva una sombra suave si forma parte de la estética; elimina polvo, soporte e imperfecciones del fondo.
- Entrega una versión con fondo limpio y, si se necesita, una versión con transparencia. Evita cambiar el tamaño aparente entre ángulos.

## Entrega de archivos

- Captura RAW y conserva los originales. Entrega también TIFF o JPG de alta calidad para procesar; el sitio usará WebP o AVIF optimizado.
- Resolución de captura recomendada: al menos 2500 px en el lado mayor. Exporta los cuadros cuadrados, con la joya ocupando de 70–85 % del área útil y el centro alineado.
- Usa nombres con índice de tres dígitos desde cero:
  - Una fila: `frame_000.webp`, `frame_001.webp` …
  - Varias filas: `row_000_frame_000.webp`, `row_001_frame_000.webp` …
- Mantén siempre el orden horario y los mismos grados por vuelta. No omitas archivos intermedios.
- Entrega una carpeta por pieza con el manifiesto, los cuadros exportados y una imagen fija de respaldo. Mantén aparte los RAW y los detalles de galería.

### Manifiesto para una fila de 36 fotos

Copia los archivos a `public/assets/hero360/` y ajusta el manifiesto:

```json
{
  "frames": 36,
  "rows": 1,
  "framePattern": "/assets/hero360/frame_{frame}.webp",
  "digits": 3,
  "format": "webp",
  "staticFallback": "/assets/hero360/frame_000.webp"
}
```

Para tres filas de 72 fotos, usa `"frames": 72`, `"rows": 3` y `"framePattern": "/assets/hero360/row_{row}_frame_{frame}.webp"`. Ambos índices comienzan en `000`. Verifica que el patrón coincida exactamente con los nombres de los archivos y que la imagen de respaldo exista.

## Ángulos por tipo de joya

| Pieza | Posición en la base | Elevaciones sugeridas | Vistas de detalle aparte |
|---|---|---|---|
| Anillo | Vertical en soporte fino, oculto detrás de la pieza | 0°, 20°, 40° | Interior del aro, engaste, perfil y sello de ley |
| Collar | Cadena suspendida y centrada; cierre recogido detrás | 0°, 15°, 30° | Broche, dije, textura de cadena y reverso |
| Aretes | Pareja alineada a la misma altura o un arete por secuencia | 0°, 20°, 40° | Broche, reverso, engaste y ambos aretes juntos |
| Pulsera | Círculo regular sobre soporte transparente discreto | 0°, 20°, 40° | Broche, cierre, piedras y acabado interior |

**Pieza recomendada para el primer hero:** un anillo con una piedra central. Se ve bien en cuadro, tiene un centro de giro sencillo y sus perfiles muestran metal y engaste durante una vuelta corta.

## Alternativa: fotogrametría y archivo GLB

Una alternativa es capturar una nube de fotografías y reconstruir una malla texturizada `.glb`, que luego se presenta con `<model-viewer>` o three.js. Para empezar, conviene hacer 60–100 fotos alrededor de la pieza en varias elevaciones, además de una serie desde arriba y otra desde abajo. En joyas reflectantes puede hacer falta más cobertura, luz polarizada, marcadores y bastante limpieza manual.

| Secuencia de imágenes | Modelo 3D `.glb` |
|---|---|
| Carga rápido y mantiene cada reflejo como fue fotografiado. | El usuario puede girar e inclinar la pieza libremente. |
| La rotación es por ángulos definidos; pesa más si hay muchas filas. | Puede ser más ligero que cientos de cuadros cuando la malla está optimizada. |
| Es más fácil conseguir un acabado fiel para oro y gemas reflectantes. | La reconstrucción de metal pulido, piedras transparentes y piezas pequeñas puede ser difícil; suele necesitar limpieza y retoque. |
| Recomendado para lanzar el hero con una sesión fotográfica controlada. | Recomendado si luego se requiere interacción 3D real y se dispone de un flujo de fotogrametría especializado. |

## Checklist imprimible

### Antes de fotografiar

- [ ] Pieza limpia, inspeccionada y sin etiquetas o hilos visibles.
- [ ] Base giratoria marcada cada 10° o 5°.
- [ ] Cámara y trípode firmes; distancia, altura y zoom anotados.
- [ ] Centro de la joya alineado con el eje de giro.
- [ ] Fondo y soportes limpios, discretos y fuera de los reflejos.
- [ ] Tarjetas blancas y negras colocadas; luces suavizadas y fijas.
- [ ] Balance de blancos, exposición y enfoque manual fijados.
- [ ] Prueba de una vuelta completa revisada antes de hacer toda la serie.

### Durante la sesión

- [ ] Mantener el mismo orden de giro y esperar a que se detenga antes de disparar.
- [ ] Revisar reflejos, enfoque, encuadre y exposición cada pocos cuadros.
- [ ] Para focus stacking, capturar la misma serie de foco en cada posición.
- [ ] Anotar cualquier foto repetida o fallida y repetirla en el mismo ángulo.

### Al entregar

- [ ] RAW originales y exportaciones de alta calidad incluidos.
- [ ] Ningún índice faltante ni duplicado.
- [ ] Archivos nombrados desde `000` y con el orden horario acordado.
- [ ] Todos los cuadros recortados al mismo tamaño y centro.
- [ ] Manifiesto y respaldo estático incluidos y verificados.
- [ ] Una imagen de contacto permite revisar toda la secuencia antes de integrarla.
