# 🌸 Mujer Integral — Tienda online de productos Natura

Tienda web completa y lista para usar: catálogo con buscador y filtros, carrito
funcional, favoritos, detalle de producto y pedidos por **WhatsApp**.

## ▶️ Cómo verla
Abre el archivo **`index.html`** con doble clic en tu navegador. ¡Eso es todo!
(No necesita instalar nada.)

## ✏️ Cómo personalizarla (importantísimo)
La configuración y el catálogo viven en **`datos.js`** (compartido tienda + panel):

| Qué cambiar | Dónde |
| --- | --- |
| **Tu número de WhatsApp** (donde recibirás los pedidos) | `CONFIG.whatsapp` — ya configurado: `5493812120282` (+54 9 381 212-0282) |
| Moneda | `CONFIG.moneda` — ej. `"S/"`, `"$"`, `"$us"` |
| Monto para envío gratis / costo de envío | `CONFIG.envioGratisDesde` y `CONFIG.costoEnvio` |
| **Precios, nombres y fotos de productos** | Lista `PRODUCTOS` en `datos.js` (o desde el panel) |
| Categorías e imágenes | Lista `CATEGORIAS` en `datos.js` |

> 📱 El WhatsApp ya está configurado con el número de Mujer Integral
> (+54 9 381 212-0282). Todos los pedidos y consultas llegarán ahí.

## 🎨 Cómo poner mi logo

1. Guardá tu logo en la carpeta `mujer-integral` con el nombre **`logo.png`**
   (también funciona `logo.jpg`, `logo.svg` o `logo.webp`).
2. Recargá la página con **F5**: tu logo aparece automáticamente arriba y en el pie.
3. Sin archivo de logo, la tienda muestra el monograma "MI" rosa y lila.
4. Tip: un PNG con fondo transparente se ve mejor. Si tu logo es ancho, también queda bien.

## 🧭 Panel de administración (CRM) — `admin.html`

Abrí **`admin.html`** (o el enlace “⚙️ Administrar tienda” al pie de la tienda).
Desde ahí, sin tocar código:

- **Productos:** agregar/editar/eliminar/duplicar, **subir fotos** desde el celu
  o la compu, **cambiar precios** (también directo en la lista), categorías,
  descripciones y beneficios.
- **Pedidos:** los pedidos confirmados en la tienda se guardan solos. Podés
  cambiar el estado (Nuevo → Entregado), escribirle a la clienta por WhatsApp
  y eliminarlos.
- **Panel:** totales de productos, pedidos, ventas y clientas.
- **Ajustes:** WhatsApp, moneda, costos de envío, logo (subirlo desde el panel)
  y clave opcional para abrir el panel.
- **Copia de seguridad:** exportá/importá el catálogo completo en un archivo JSON.

> ⚠️ **Importante:** el panel guarda todo en **este navegador** (es una tienda
> estática, sin servidor). Perfecto para cargar tu catálogo y probarlo, pero
> las clientas que entren desde sus teléfonos verán el catálogo *publicado*.
> Para que los cambios del panel se vean online/worldwide hace falta una
> versión con servidor/base de datos — pedila cuando quieras dar el paso.

## 🛍️ Cómo subir los productos de mi catálogo Natura (a mano, sin panel)

La forma más fácil: **envíame las fotos o capturas de las páginas del catálogo
con los precios** y yo cargo todo por ti.

Si prefieres hacerlo tú misma:

1. Abrí `datos.js` con el Bloc de notas (clic derecho → Abrir con → Bloc de notas). *(Ojo: `script.js` ya no tiene la lista; se mudó a `datos.js`.)*
2. Busca la lista `PRODUCTOS` (está justo debajo de la configuración).
3. Cada producto es un bloque como este — copia uno y cambia los datos:

```js
{ id:17, nombre:"Crema Tododia Frutos Rojos", categoria:"Cuerpo", linea:"Tododia",
  precio:12500, precioAntes:14900, rating:4.9, reviews:10, badge:"Nuevo",
  desc:"Hidratación profunda con fragancia a frutos rojos.",
  beneficios:["Hidrata 24 horas","Piel suave y perfumada"],
  img:"img/mi-crema.jpg" },
```

4. **Precios:** escribe solo el número, sin `$` ni puntos. Ej.: `precio:12500` se muestra como **$ 12.500**.
5. **Categoría:** usa una de estas palabras exactas: `Rostro`, `Cuerpo`, `Cabello`,
   `Perfumes`, `Maquillaje`, `Kits & Regalos` (así aparece en los filtros).
6. **Fotos:** guarda las fotos del catálogo en una carpeta `img` dentro de
   `mujer-integral` y escribe su nombre en `img:`. Ej.: `img:"img/crema-tododia.jpg"`.
   Nombra los archivos sin espacios ni acentos: `crema-tododia.jpg`.
7. Guarda con **Ctrl+G** y recarga la página con **F5**. ¡Ya está publicado en tu tienda!
8. Para borrar un producto de ejemplo, elimina su bloque completo (desde `{ id:` hasta `},`).

## 🚀 Cómo publicarla gratis en internet
1. Entra a **netlify.com** → crea cuenta → "Add new site" → **Deploy manually**.
2. Arrastra la carpeta `mujer-integral` completa.
3. ¡Listo! Te da una dirección como `mujerintegral.netlify.app`.
   (Alternativa: Vercel o GitHub Pages, igual de gratis.)

## ✨ Funciones incluidas
- Buscador en vivo + filtro por categoría + orden por precio/nombre/rating
- Ficha de producto con beneficios, descuento y cantidad
- Carrito lateral con cantidades, totales y envío gratis progresivo
- Checkout que genera el mensaje de pedido listo para **WhatsApp**
- Favoritos ♥ guardados en el navegador
- Diseño responsive (celular, tablet y computadora)
- Secciones: categorías, ritual de belleza, nosotros, opiniones, FAQ y newsletter

## 💡 Notas
- Los precios y textos son de referencia: ajústalos a tu catálogo real de Natura.
- Las fotos son ilustrativas (Unsplash). Puedes reemplazarlas por fotos reales
  de tus productos cambiando la URL `img` de cada producto.
- Mujer Integral es una tienda independiente de venta de productos Natura.
