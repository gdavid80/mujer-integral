/* ============================================================
   MUJER INTEGRAL — Servidor de la tienda online
   - Sirve la tienda (index.html) y el panel (admin.html)
   - Base de datos: Neon/PostgreSQL si existe DATABASE_URL (producción,
     persistente y gratis); si no, SQLite local (archivo mujer-integral.db).
   - Cuenta del panel con contraseña real (hash scrypt + sesión)
   Requiere Node.js >= 22.
   ============================================================ */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, "mujer-integral.db");
const SEMILLA = path.join(ROOT, "data.json"); // catálogo inicial (solo si la DB está vacía)

/* ---------- Base de datos (memoria + persistencia) ---------- */
let cache = {};          // { config, productos, pedidos, admin }
let db = null;           // SQLite (solo modo local)
let pool = null;         // Postgres/Neon (producción)
let colaEscritura = Promise.resolve();

function crearAdmin(password){
  const salt = crypto.randomBytes(16).toString("hex");
  return { salt, hash: crypto.scryptSync(password, salt, 64).toString("hex") };
}
function persistir(k, v){
  const texto = JSON.stringify(v);
  if (pool) {
    colaEscritura = colaEscritura
      .then(() => pool.query("INSERT INTO kv(k,v) VALUES($1,$2) ON CONFLICT(k) DO UPDATE SET v=excluded.v", [k, texto]))
      .catch(e => console.error("Error guardando en Postgres:", e.message));
  } else if (db) {
    db.prepare("INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(k, texto);
  }
}
const getKV = k => (k in cache ? cache[k] : null);
function setKV(k, v){ cache[k] = v; persistir(k, v); }
const leerDB = () => ({ config: cache.config || {}, productos: cache.productos || [], pedidos: cache.pedidos || [], admin: cache.admin || null });

async function inicializarStore(){
  if (process.env.DATABASE_URL) {
    const { Pool } = require("pg");
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: false },
    });
    await pool.query("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    const res = await pool.query("SELECT k, v FROM kv");
    for (const fila of res.rows) cache[fila.k] = JSON.parse(fila.v);
    console.log("🗄️ Base Postgres (Neon) conectada");
  } else {
    const { DatabaseSync } = require("node:sqlite");
    db = new DatabaseSync(DB_PATH);
    db.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    for (const fila of db.prepare("SELECT k, v FROM kv").all()) cache[fila.k] = JSON.parse(fila.v);
    console.log("🗄️ Base SQLite local:", DB_PATH);
  }
  // Semilla inicial solo si la base está vacía
  let semilla = { config: {}, productos: [], pedidos: [], admin: null };
  try { if (fs.existsSync(SEMILLA)) semilla = JSON.parse(fs.readFileSync(SEMILLA, "utf8")); } catch(e) {}
  if (!cache.config) setKV("config", semilla.config || {});
  if (!cache.productos) setKV("productos", semilla.productos || []);
  if (!cache.pedidos) setKV("pedidos", semilla.pedidos || []);
  if (!cache.admin) setKV("admin", semilla.admin || crearAdmin(process.env.ADMIN_PASSWORD || "mujer1234"));
}

/* ---------- Contraseña y sesiones ---------- */
// La clave guardada en la base de datos es la que manda (se puede cambiar
// desde el panel). ADMIN_PASSWORD solo se usa para crear la clave inicial
// si la base está recién creada.
function claveValida(password){
  if (!password || typeof password !== "string") return false;
  const { admin } = leerDB();
  const ref = admin;
  if (!ref || !ref.salt || !ref.hash) return false;
  const intento = crypto.scryptSync(password, ref.salt, 64);
  return crypto.timingSafeEqual(intento, Buffer.from(ref.hash, "hex"));
}
const sesiones = new Map(); // token -> expira
function sesionValida(req){
  const cookie = (req.headers.cookie || "").split(";").map(s => s.trim());
  const par = cookie.find(c => c.startsWith("mi_admin="));
  if (!par) return false;
  const token = decodeURIComponent(par.slice("mi_admin=".length));
  const exp = sesiones.get(token);
  if (!exp || exp < Date.now()) { sesiones.delete(token); return false; }
  return true;
}
const intentosLogin = new Map(); // ip -> {n, hasta}
function loginBloqueado(ip){
  const r = intentosLogin.get(ip);
  return r && r.n >= 8 && r.hasta > Date.now();
}
function registrarIntento(ip){
  const r = intentosLogin.get(ip) || { n: 0, hasta: 0 };
  r.n++; if (r.n >= 8) r.hasta = Date.now() + 10 * 60 * 1000;
  intentosLogin.set(ip, r);
}

/* ---------- Utilidades HTTP ---------- */
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".jpeg":"image/jpeg", ".jpg":"image/jpeg", ".png":"image/png", ".svg":"image/svg+xml", ".webp":"image/webp", ".ico":"image/x-icon" };
function json(res, code, obj){
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", "X-MI-Version": "7" });
  res.end(body);
}
function leerBody(req, limite = 12 * 1024 * 1024){
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", c => { data += c; if (data.length > limite) { reject(new Error("too-big")); req.destroy(); } });
    req.on("end", () => { try { resolve(data ? JSON.parse(data) : {}); } catch(e){ reject(e); } });
    req.on("error", reject);
  });
}
const num = (v, def = 0) => { const n = parseFloat(v); return isFinite(n) && n >= 0 ? n : def; };
const txt = (v, max = 300) => String(v ?? "").trim().slice(0, max);

function sanitizarConfig(c = {}){
  const actual = leerDB().config;
  return {
    nombreTienda: txt(c.nombreTienda, 80) || actual.nombreTienda || "Mujer Integral",
    whatsapp: txt(c.whatsapp, 20).replace(/\D/g, "") || actual.whatsapp || "",
    moneda: txt(c.moneda, 10) || actual.moneda || "$ ",
    envioModo: (c.envioModo === "fijo" || c.envioModo === "coordinar") ? c.envioModo : (actual.envioModo === "fijo" ? "fijo" : "coordinar"),
    envioGratisDesde: num(c.envioGratisDesde, actual.envioGratisDesde || 0),
    costoEnvio: num(c.costoEnvio, actual.costoEnvio || 0),
    logo: typeof c.logo === "string" && (c.logo.startsWith("data:image/") || c.logo === "") ? c.logo.slice(0, 2000000) : (actual.logo || ""),
  };
}
function sanitizarProductos(arr){
  if (!Array.isArray(arr)) return null;
  const vistos = new Set();
  return arr.slice(0, 1000).map((p, i) => {
    let id = parseInt(p.id, 10);
    if (!id || vistos.has(id)) id = Date.now() + i;
    vistos.add(id);
    return {
      id,
      nombre: txt(p.nombre, 160) || "Producto sin nombre",
      categoria: txt(p.categoria, 60) || "Cuerpo",
      audiencia: ["Mujeres", "Hombres", "Unisex"].includes(p.audiencia) ? p.audiencia : "Mujeres",
      linea: txt(p.linea, 60) || "Natura",
      precio: num(p.precio), precioAntes: num(p.precioAntes) || undefined,
      badge: txt(p.badge, 40) || undefined,
      rating: Math.min(5, num(p.rating, 4.8)), reviews: Math.round(num(p.reviews)),
      desc: txt(p.desc, 600), beneficios: Array.isArray(p.beneficios) ? p.beneficios.map(b => txt(b, 200)).filter(Boolean).slice(0, 12) : [],
      img: txt(p.img, 3000000),
    };
  }).filter(p => p.nombre);
}

/* ---------- API ---------- */
async function api(req, res, url){
  const metodo = req.method;
  const dbActual = leerDB();

  // Públicos
  if (url.pathname === "/api/diag" && metodo === "GET") return json(res, 200, { ok: true, version: 7, db: process.env.DATABASE_URL ? "postgres" : "sqlite" });
  if (url.pathname === "/api/config" && metodo === "GET") return json(res, 200, dbActual.config);
  if (url.pathname === "/api/productos" && metodo === "GET") return json(res, 200, dbActual.productos);
  if (url.pathname === "/api/pedidos" && metodo === "POST") {
    const body = await leerBody(req).catch(() => null);
    if (!body) return json(res, 400, { error: "Datos inválidos" });
    const itemsIn = Array.isArray(body.items) ? body.items : [];
    if (!itemsIn.length) return json(res, 400, { error: "Pedido vacío" });
    const items = [];
    let subtotal = 0;
    for (const it of itemsIn) {
      const p = dbActual.productos.find(x => x.id === parseInt(it.id, 10));
      const cant = Math.min(99, Math.max(1, parseInt(it.cantidad, 10) || 1));
      if (!p) continue;
      items.push({ id: p.id, nombre: p.nombre, cantidad: cant, precio: p.precio });
      subtotal += p.precio * cant;
    }
    if (!items.length) return json(res, 400, { error: "Productos no válidos" });
    const cfg = dbActual.config;
    const envioModo = cfg.envioModo === "fijo" ? "fijo" : "coordinar";
    const envio = envioModo === "coordinar" ? 0 : (subtotal >= (cfg.envioGratisDesde || Infinity) ? 0 : num(cfg.costoEnvio));
    const pedido = {
      id: Date.now() + Math.floor(Math.random() * 999), fecha: new Date().toISOString(), estado: "Nuevo",
      nombre: txt(body.nombre, 120), telefono: txt(body.telefono, 30), direccion: txt(body.direccion, 250),
      ciudad: txt(body.ciudad, 100), pago: txt(body.pago, 60), nota: txt(body.nota, 400),
      items, subtotal, envio, envioModo, total: subtotal + envio,
    };
    if (!pedido.nombre || !pedido.telefono) return json(res, 400, { error: "Faltan datos de la clienta" });
    const pedidos = dbActual.pedidos; pedidos.unshift(pedido); setKV("pedidos", pedidos);
    return json(res, 201, { ok: true, pedido });
  }

  // Sesión
  if (url.pathname === "/api/login" && metodo === "POST") {
    const ip = req.socket.remoteAddress || "local";
    if (loginBloqueado(ip)) return json(res, 429, { error: "Demasiados intentos. Esperá 10 minutos." });
    const body = await leerBody(req).catch(() => ({}));
    if (!claveValida(body.password)) { registrarIntento(ip); return json(res, 401, { error: "Clave incorrecta" }); }
    intentosLogin.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    sesiones.set(token, Date.now() + 12 * 3600 * 1000);
    res.setHeader("Set-Cookie", `mi_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${12*3600}; SameSite=Lax`);
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/api/logout" && metodo === "POST") {
    const cookie = (req.headers.cookie || "").split(";").map(s => s.trim()).find(c => c.startsWith("mi_admin="));
    if (cookie) sesiones.delete(decodeURIComponent(cookie.slice(10)));
    res.setHeader("Set-Cookie", "mi_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax");
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/api/admin/sesion" && metodo === "GET") {
    return sesionValida(req) ? json(res, 200, { ok: true }) : json(res, 401, { ok: false });
  }

  // Todo /api/admin/* requiere sesión
  if (url.pathname.startsWith("/api/admin/")) {
    if (!sesionValida(req)) return json(res, 401, { error: "Iniciá sesión en el panel" });
    const body = metodo === "GET" ? {} : await leerBody(req).catch(() => null);
    if (metodo !== "GET" && body === null) return json(res, 400, { error: "Datos inválidos o muy grandes" });

    if (url.pathname === "/api/admin/productos" && metodo === "GET") return json(res, 200, dbActual.productos);
    if (url.pathname === "/api/admin/productos" && metodo === "PUT") {
      const limpios = sanitizarProductos(body.productos ?? body);
      if (!limpios) return json(res, 400, { error: "Catálogo inválido" });
      setKV("productos", limpios); return json(res, 200, { ok: true, total: limpios.length });
    }
    if (url.pathname === "/api/admin/config" && metodo === "GET") return json(res, 200, dbActual.config);
    if (url.pathname === "/api/admin/config" && metodo === "PUT") {
      const nuevo = sanitizarConfig(body); setKV("config", nuevo); return json(res, 200, { ok: true, config: nuevo });
    }
    if (url.pathname === "/api/admin/logo" && metodo === "POST") {
      const cfg = leerDB().config; cfg.logo = sanitizarConfig({ ...cfg, logo: body.logo ?? "" }).logo;
      setKV("config", cfg); return json(res, 200, { ok: true });
    }
    if (url.pathname === "/api/admin/pedidos" && metodo === "GET") return json(res, 200, dbActual.pedidos);
    if (url.pathname === "/api/admin/pedidos" && metodo === "DELETE") { setKV("pedidos", []); return json(res, 200, { ok: true }); }
    const mPedido = url.pathname.match(/^\/api\/admin\/pedidos\/(\d+)$/);
    if (mPedido && metodo === "PATCH") {
      const pedidos = leerDB().pedidos; const p = pedidos.find(x => x.id === +mPedido[1]);
      if (!p) return json(res, 404, { error: "Pedido no encontrado" });
      p.estado = txt(body.estado, 30) || p.estado; setKV("pedidos", pedidos); return json(res, 200, { ok: true, pedido: p });
    }
    if (mPedido && metodo === "DELETE") {
      setKV("pedidos", leerDB().pedidos.filter(x => x.id !== +mPedido[1])); return json(res, 200, { ok: true });
    }
    if (url.pathname === "/api/admin/password" && metodo === "POST") {
      if (!claveValida(body.actual)) return json(res, 401, { error: "La clave actual no coincide" });
      const nueva = String(body.nueva || "");
      if (nueva.length < 6) return json(res, 400, { error: "La nueva clave necesita al menos 6 caracteres" });
      setKV("admin", crearAdmin(nueva)); return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: "Ruta no encontrada" });
  }
  return json(res, 404, { error: "Ruta no encontrada" });
}

/* ---------- Archivos estáticos ---------- */
function servirEstatico(req, res, url){
  let ruta = decodeURIComponent(url.pathname);
  if (ruta === "/") ruta = "/index.html";
  const destino = path.normalize(path.join(ROOT, ruta));
  if (!destino.startsWith(ROOT)) { res.writeHead(403); return res.end("Prohibido"); }
  // Nunca servir la base de datos ni el código del servidor
  if (destino === DB_PATH || destino.endsWith("server.js") || destino.endsWith("data.json")) { res.writeHead(404); return res.end("No encontrado"); }
  fs.readFile(destino, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("No encontrado"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(destino).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  try {
    if (url.pathname.startsWith("/api/")) await api(req, res, url);
    else servirEstatico(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: "Error interno del servidor" });
  }
});
inicializarStore()
  .then(() => servidor.listen(PORT, HOST, () => {
    console.log(`🌸 Mujer Integral online en http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
    console.log(`   Tienda:  http://localhost:${PORT}/`);
    console.log(`   Panel:   http://localhost:${PORT}/admin.html`);
    console.log(`   Base:    ${process.env.DATABASE_URL ? "Postgres/Neon (permanente)" : "SQLite local " + DB_PATH}`);
  }))
  .catch(e => { console.error("No se pudo abrir la base de datos:", e); process.exit(1); });
