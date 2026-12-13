-- Datos de demostración. Se puede ejecutar varias veces sin duplicar registros.
insert into public.categories (name, slug, sort_order) values
  ('Anillos', 'anillos', 1),
  ('Collares', 'collares', 2),
  ('Aretes', 'aretes', 3),
  ('Pulseras', 'pulseras', 4)
on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order;

insert into public.materials (name, kind, color_hex) values
  ('Oro 18K', 'metal', '#C9A227'),
  ('Oro 14K', 'metal', '#B99137'),
  ('Plata 925', 'metal', '#AEB4B8'),
  ('Cobre', 'metal', '#B87355'),
  ('Esmeralda', 'piedra', '#046307'),
  ('Diamante', 'piedra', '#BFD9E8'),
  ('Circón', 'piedra', '#D6C7E8')
on conflict (name) do update set kind = excluded.kind, color_hex = excluded.color_hex;

with examples(slug, reference, name, description, price_cop, category_slug, size_label, dimensions, weight_grams, main_material_label) as (
  values
    ('anillo-esmeralda-luz', 'JT-AN-001', 'Anillo Esmeralda Luz', 'Anillo de líneas delicadas con esmeralda central.', 1290000, 'anillos', 'Talla 7', 'Piedra central de 4 mm', 3.200::numeric, 'Oro 18K'),
    ('anillo-plata-orbita', 'JT-AN-002', 'Anillo Órbita', 'Diseño contemporáneo en plata de ley.', 291999, 'anillos', 'Talla 7', 'Aro de 2.6 mm', 2.800::numeric, 'Plata 925'),
    ('collar-esmeralda-gota', 'JT-CO-001', 'Collar Gota Esmeralda', 'Cadena fina con una esmeralda en corte gota.', 980000, 'collares', 'Cadena 45 cm', 'Dije de 8 × 5 mm', 2.600::numeric, 'Oro 18K'),
    ('collar-circon-brisa', 'JT-CO-002', 'Collar Brisa', 'Punto de luz con circón brillante.', 420000, 'collares', 'Cadena 45 cm', 'Dije de 5 mm', 1.900::numeric, 'Plata 925'),
    ('aretes-diamante-aurora', 'JT-AR-001', 'Aretes Aurora', 'Aretes clásicos con diamantes de brillo sutil.', 1850000, 'aretes', '12 mm', 'Piedras de 2 mm', 2.100::numeric, 'Oro 18K'),
    ('aretes-plata-hoja', 'JT-AR-002', 'Aretes Hoja', 'Silueta botánica ligera en plata pulida.', 185000, 'aretes', '18 mm', 'Largo 18 mm', 3.500::numeric, 'Plata 925'),
    ('pulsera-oro-esmeralda', 'JT-PU-001', 'Pulsera Esmeralda', 'Pulsera fina con pequeños acentos de esmeralda.', 1120000, 'pulseras', '18 cm', 'Piedras de 2 mm', 4.100::numeric, 'Oro 18K'),
    ('pulsera-plata-circon', 'JT-PU-002', 'Pulsera Destello', 'Pulsera de plata con detalles de circón.', 365000, 'pulseras', '18 cm + extensor', 'Ancho 3 mm', 5.200::numeric, 'Plata 925')
)
insert into public.products (slug, reference, name, description, price_cop, category_id, size_label, dimensions, weight_grams, main_material_label, is_published, is_featured)
select e.slug, e.reference, e.name, e.description, e.price_cop, c.id, e.size_label, e.dimensions, e.weight_grams, e.main_material_label, true, e.slug in ('anillo-esmeralda-luz', 'collar-esmeralda-gota', 'aretes-diamante-aurora', 'pulsera-oro-esmeralda')
from examples e join public.categories c on c.slug = e.category_slug
on conflict (slug) do update set
  reference = excluded.reference,
  name = excluded.name,
  description = excluded.description,
  price_cop = excluded.price_cop,
  category_id = excluded.category_id,
  size_label = excluded.size_label,
  dimensions = excluded.dimensions,
  weight_grams = excluded.weight_grams,
  main_material_label = excluded.main_material_label,
  is_published = excluded.is_published,
  is_featured = excluded.is_featured,
  updated_at = now();

with compositions(product_slug, material_name, percentage, detail) as (
  values
    ('anillo-esmeralda-luz', 'Oro 18K', 75.00::numeric, null::text),
    ('anillo-esmeralda-luz', 'Cobre', 25.00::numeric, null::text),
    ('anillo-esmeralda-luz', 'Esmeralda', null::numeric, '1 piedra de 4 mm · 0.25 ct'),
    ('anillo-plata-orbita', 'Plata 925', 92.50::numeric, null::text),
    ('anillo-plata-orbita', 'Cobre', 7.50::numeric, null::text),
    ('collar-esmeralda-gota', 'Oro 18K', 75.00::numeric, null::text),
    ('collar-esmeralda-gota', 'Cobre', 25.00::numeric, null::text),
    ('collar-esmeralda-gota', 'Esmeralda', null::numeric, '1 piedra corte gota · 0.30 ct'),
    ('collar-circon-brisa', 'Plata 925', 92.50::numeric, null::text),
    ('collar-circon-brisa', 'Cobre', 7.50::numeric, null::text),
    ('collar-circon-brisa', 'Circón', null::numeric, '1 piedra de 5 mm'),
    ('aretes-diamante-aurora', 'Oro 18K', 75.00::numeric, null::text),
    ('aretes-diamante-aurora', 'Cobre', 25.00::numeric, null::text),
    ('aretes-diamante-aurora', 'Diamante', null::numeric, '2 piedras de 2 mm · 0.10 ct total'),
    ('aretes-plata-hoja', 'Plata 925', 92.50::numeric, null::text),
    ('aretes-plata-hoja', 'Cobre', 7.50::numeric, null::text),
    ('pulsera-oro-esmeralda', 'Oro 18K', 75.00::numeric, null::text),
    ('pulsera-oro-esmeralda', 'Cobre', 25.00::numeric, null::text),
    ('pulsera-oro-esmeralda', 'Esmeralda', null::numeric, '4 piedras de 2 mm'),
    ('pulsera-plata-circon', 'Plata 925', 92.50::numeric, null::text),
    ('pulsera-plata-circon', 'Cobre', 7.50::numeric, null::text),
    ('pulsera-plata-circon', 'Circón', null::numeric, '3 piedras de 2 mm')
)
insert into public.product_materials (product_id, material_id, percentage, detail)
select p.id, m.id, c.percentage, c.detail
from compositions c
join public.products p on p.slug = c.product_slug
join public.materials m on m.name = c.material_name
on conflict (product_id, material_id) do update set
  percentage = excluded.percentage,
  detail = excluded.detail;

delete from public.product_images where storage_path like 'placeholder://%';
insert into public.product_images (product_id, role, storage_path, alt, sort_order, width, height)
select p.id, 'principal', 'placeholder://' || p.slug || '.svg', 'Imagen de muestra: ' || p.name, 0, 800, 800
from public.products p
where p.slug in (
  'anillo-esmeralda-luz', 'anillo-plata-orbita', 'collar-esmeralda-gota', 'collar-circon-brisa',
  'aretes-diamante-aurora', 'aretes-plata-hoja', 'pulsera-oro-esmeralda', 'pulsera-plata-circon'
);
