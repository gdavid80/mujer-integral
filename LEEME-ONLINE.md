# 🌸 Mujer Integral — Versión ONLINE (con cuenta + base de datos)

Esta carpeta es la tienda funcionando **con servidor**:

- 🛍️ Tienda pública en `/` (cualquiera puede comprar y confirmar por WhatsApp)
- 🔐 Panel privado en `/admin.html` con **contraseña real** (login con sesión segura)
- 🗄️ **Base de datos SQLite** en el servidor (archivo `mujer-integral.db`):
  productos, precios, fotos, ajustes, logo y pedidos viven ahí.
  Todo cambio que hagas en el panel se ve al instante para todas tus clientas.

## ▶️ Cómo usarla en tu computadora (probar ahora)

Necesitás Node.js 22 o superior (ya lo tenés en esta compu).

1. Doble clic a `iniciar-tienda-online.bat` **o** en una terminal:
   `node server.js`
2. Tienda: **http://localhost:3000**
3. Panel: **http://localhost:3000/admin.html**
4. Clave inicial del panel: **`mujer1234`**
   → Entrá y cambiala en **Ajustes → Clave** (clave actual: `mujer1234`).

## 🌐 Cómo publicarla en internet (para que entren tus clientas)

El servidor tiene que vivir en un hosting. La opción gratuita más simple:

### Opción A — Render (recomendado)
1. Subí esta carpeta a un repositorio en **github.com** (cuenta gratis).
2. En **render.com** → *New + → Web Service* → elegí el repositorio.
3. Render detecta `package.json` solo: dejá el comando de arranque en `node server.js`.
4. En *Environment* agregá la variable `ADMIN_PASSWORD` con tu clave secreta.
5. Deploy → te dan una dirección como `mujerintegral.onrender.com` 🌸

### Opción B — Railway / Fly.io / tu propio servidor
Mismo principio: Node ≥22, comando `node server.js`, puerto el que te asigne el hosting (variable `PORT`, ya soportado).

> ⚠️ **Persistencia:** en planes gratuitos el disco puede reiniciarse al redeplegar
> (se regenera el catálogo inicial desde `data.json`). Para que la base nunca se borre,
> usá un *disco persistente* del hosting — o exportá el catálogo desde el panel
> (copia de seguridad JSON) y volvé a importarlo si hace falta.

## 🔐 Seguridad
- La contraseña nunca viaja ni se guarda en el navegador: el servidor guarda solo un
  hash seguro (scrypt). La sesión va en una cookie *HttpOnly*.
- Después de 8 intentos fallidos, el login se bloquea 10 minutos.
- Si definís `ADMIN_PASSWORD` en el hosting, esa clave manda sobre la de la base
  (ideal en producción) y ya no se puede cambiar desde el panel.
- La base (`mujer-integral.db`) nunca se sirve por web: el servidor la bloquea.

## 📁 Archivos clave
| Archivo | Qué es |
| --- | --- |
| `server.js` | El servidor (tienda + API + login + base SQLite) |
| `data.json` | Catálogo inicial con el que se crea la base la primera vez |
| `datos.js` | Datos por defecto si la tienda se abre sin servidor (modo archivo) |
| `mujer-integral.db` | **Tu base de datos real** (se crea sola al primer arranque) |
| `admin.html` | Panel de administración (con login) |

## 🧪 Producto de prueba
Incluí un producto “✨ Producto de prueba — borralo desde el panel” para que veas
que todo funciona. Borralo desde **Productos → 🗑** cuando quieras.
