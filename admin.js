/* ============================================================
   PANEL ADMIN ONLINE — Mujer Integral
   La cuenta y los datos viven en el servidor (server.js + SQLite).
   CONFIG y CATEGORIAS vienen de datos.js como valores por defecto;
   productos, pedidos, ajustes y logo se leen/guardan por API.
   ============================================================ */
const $ = s => document.querySelector(s);
const copiar = o => JSON.parse(JSON.stringify(o));
let productos = [];
let adminAudiencia = "Todos";
const audDe = p => ["Mujeres", "Hombres", "Unisex"].includes(p.audiencia) ? p.audiencia : "Mujeres";
function audBadge(p){
  const a = audDe(p);
  const icon = a === "Mujeres" ? "👩" : a === "Hombres" ? "👨" : "🌈";
  return `<span class="aud-badge aud-${a}">${icon} ${a}</span>`;
}
function renderAdminAudFilters(){
  const cont = $("#admin-aud-filters"); if (!cont) return;
  const opts = [
    ["Todos", "🧑 Todos", productos.length],
    ["Mujeres", "👩 Mujeres", productos.filter(p => audDe(p) === "Mujeres").length],
    ["Hombres", "👨 Hombres", productos.filter(p => audDe(p) === "Hombres").length],
    ["Unisex", "🌈 Unisex", productos.filter(p => audDe(p) === "Unisex").length],
  ];
  cont.innerHTML = opts.map(([v, label, n]) =>
    `<button type="button" class="aud-chip${adminAudiencia === v ? " active" : ""}" onclick="setAdminAudiencia('${v}')">${label} (${n})</button>`).join("");
}
function setAdminAudiencia(a){ adminAudiencia = a; renderProductosAdmin(); }
window.setAdminAudiencia = setAdminAudiencia;
let pedidosCache = [];
let config = copiar(CONFIG);
let editandoId = null;

const moneyA = n => (config.moneda || "$ ") + new Intl.NumberFormat("es-AR", { maximumFractionDigits: Number.isInteger(+n) ? 0 : 2 }).format(+n || 0);
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),2800); }
function flashGuardado(){ const el=$("#save-state"); el.textContent="✓ Guardado en línea"; setTimeout(()=>el.textContent="● Todo guardado en la base de datos",1600); }
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fecha = iso => { try { return new Date(iso).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}); } catch(e){ return ""; } };

async function api(ruta, opts = {}){
  const r = await fetch(ruta, { credentials: "same-origin", headers: { "Content-Type": "application/json" }, ...opts });
  if (r.status === 401) { mostrarLock(); throw new Error("sesion"); }
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || "Error del servidor"); }
  return r.json().catch(() => ({}));
}
function mostrarLock(msg){
  $("#lock").hidden = false;
  if (msg) $("#lock-msg").textContent = msg;
  setTimeout(() => $("#lock-pin").focus(), 50);
}
function ocultarLock(){ $("#lock").hidden = true; $("#lock-msg").textContent = ""; }

$("#lock-form").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    await api("/api/login", { method: "POST", body: JSON.stringify({ password: $("#lock-pin").value }) });
    $("#lock-pin").value = ""; ocultarLock(); await cargarTodo();
    toast("🔓 Bienvenida al panel");
  } catch(err){
    $("#lock-msg").textContent = err.message === "sesion" ? "Clave incorrecta." : err.message;
  }
});

/* ---------- Tabs ---------- */
function irTab(nombre){
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === nombre));
  document.querySelectorAll(".tab-page").forEach(p => p.hidden = p.id !== "tab-" + nombre);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.irTab = irTab;
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => irTab(t.dataset.tab)));

/* ---------- Imagen: redimensionar antes de subir ---------- */
function procesarImagen(file, max, mime, cb){
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    cb(canvas.toDataURL(mime || "image/jpeg", 0.85));
  };
  img.onerror = () => toast("⚠️ No pude leer esa imagen.");
  img.src = url;
}

/* ---------- Guardar / cargar todo desde el servidor ---------- */
async function guardarProductos(){
  try { await api("/api/admin/productos", { method: "PUT", body: JSON.stringify({ productos }) }); flashGuardado(); }
  catch(e){ if (e.message !== "sesion") toast("⚠️ " + e.message); }
}
async function cargarTodo(){
  try {
    const [prods, cfg, peds] = await Promise.all([
      api("/api/admin/productos"), api("/api/admin/config"), api("/api/admin/pedidos"),
    ]);
    productos = Array.isArray(prods) ? prods : [];
    config = { ...config, ...cfg };
    pedidosCache = Array.isArray(peds) ? peds : [];
    llenarAjustes(); renderPanel(); renderProductosAdmin(); renderPedidos();
  } catch(e){ /* el candado ya se mostró si faltaba sesión */ }
}

/* ---------- Panel / estadísticas ---------- */
function renderPanel(){
  const ventas = pedidosCache.filter(p => p.estado !== "Cancelado").reduce((s,p) => s + (+p.total || 0), 0);
  const clientas = new Set(pedidosCache.map(p => (p.telefono || "").replace(/\D/g,"")).filter(Boolean)).size;
  $("#stat-productos").textContent = productos.length;
  $("#stat-pedidos").textContent = pedidosCache.length;
  $("#stat-ventas").textContent = moneyA(ventas);
  $("#stat-clientas").textContent = clientas;
  $("#pill-productos").textContent = productos.length;
  const pill = $("#pill-pedidos");
  pill.hidden = pedidosCache.length === 0; pill.textContent = pedidosCache.length;

  const maxCat = Math.max(1, ...CATEGORIAS.map(c => productos.filter(p => p.categoria === c.nombre).length));
  $("#resumen-categorias").innerHTML = CATEGORIAS.map(c => {
    const n = productos.filter(p => p.categoria === c.nombre).length;
    return `<div class="cat-row"><span class="cat-name">${c.nombre}</span><span class="cat-bar"><i style="width:${n/maxCat*100}%"></i></span><span class="cat-n">${n} prod.</span></div>`;
  }).join("");

  const auds = [["Mujeres", "👩 Mujeres"], ["Hombres", "👨 Hombres"], ["Unisex", "🌈 Unisex"]];
  const maxAud = Math.max(1, ...auds.map(([a]) => productos.filter(p => audDe(p) === a).length));
  $("#resumen-audiencia").innerHTML = auds.map(([a, label]) => {
    const n = productos.filter(p => audDe(p) === a).length;
    return `<div class="cat-row"><span class="cat-name">${label}</span><span class="cat-bar"><i style="width:${n/maxAud*100}%"></i></span><span class="cat-n">${n} prod.</span></div>`;
  }).join("");

  $("#ultimos-pedidos").innerHTML = pedidosCache.length
    ? pedidosCache.slice(0,5).map(p => `<div class="mini-pedido"><div><strong>${esc(p.nombre || "Sin nombre")}</strong><small>${fecha(p.fecha)} · ${esc(p.ciudad || "")} · ${esc(p.estado || "")}</small></div><strong>${moneyA(p.total)}</strong></div>`).join("")
    : `<p class="empty-note">Todavía no hay pedidos. Cuando una clienta confirme una compra en la tienda, aparece acá. 🌸</p>`;
}

/* ---------- Productos: lista ---------- */
function renderProductosAdmin(){
  renderAdminAudFilters();
  const q = $("#admin-search").value.toLowerCase().trim();
  const cat = $("#admin-cat-filter").value;
  const lista = productos.filter(p =>
    (cat === "Todos" || p.categoria === cat) &&
    (adminAudiencia === "Todos" || audDe(p) === adminAudiencia) &&
    (!q || (p.nombre + " " + (p.linea || "") + " " + p.categoria + " " + (p.audiencia || "")).toLowerCase().includes(q)));
  $("#admin-count").textContent = `(${lista.length})`;
  $("#admin-productos").innerHTML = lista.length ? lista.map(p => `
    <div class="admin-item">
      <img src="${esc(p.img || "")}" alt="" onerror="this.style.visibility='hidden'">
      <div class="ai-info"><strong>${esc(p.nombre)}${audBadge(p)}</strong><small>${esc(p.linea || "")} · ${esc(p.categoria)}${p.badge ? " · 🏷 " + esc(p.badge) : ""}</small></div>
      <label class="ai-price">$ <input type="number" min="0" step="any" value="${p.precio}" onchange="cambiarPrecio(${p.id}, this.value)" aria-label="Precio de ${esc(p.nombre)}"></label>
      <div class="ai-actions">
        <button class="mini-btn" onclick="editarProducto(${p.id})">✏️ Editar</button>
        <button class="mini-btn" onclick="duplicarProducto(${p.id})">⧉ Duplicar</button>
        <button class="mini-btn red" onclick="eliminarProducto(${p.id})">🗑</button>
      </div>
    </div>`).join("")
    : `<p class="empty-note">No hay productos con ese criterio.</p>`;
}
$("#admin-search").addEventListener("input", renderProductosAdmin);
$("#admin-cat-filter").addEventListener("change", renderProductosAdmin);

async function cambiarPrecio(id, valor){
  const p = productos.find(x => x.id === id); if (!p) return;
  const n = parseFloat(valor);
  if (isNaN(n) || n < 0) { toast("⚠️ Ingresá un precio válido."); renderProductosAdmin(); return; }
  p.precio = n; await guardarProductos(); renderPanel();
  toast(`💲 Precio de “${p.nombre}” actualizado a ${moneyA(n)} en línea`);
}
window.cambiarPrecio = cambiarPrecio;

async function duplicarProducto(id){
  const p = productos.find(x => x.id === id); if (!p) return;
  const copia = copiar(p); copia.id = Date.now(); copia.nombre = p.nombre + " (copia)";
  productos.unshift(copia); await guardarProductos(); renderProductosAdmin(); renderPanel();
  toast("⧉ Producto duplicado");
}
window.duplicarProducto = duplicarProducto;

async function eliminarProducto(id){
  const p = productos.find(x => x.id === id); if (!p) return;
  if (!confirm(`¿Eliminar “${p.nombre}” de la tienda?`)) return;
  productos = productos.filter(x => x.id !== id);
  await guardarProductos(); renderProductosAdmin(); renderPanel();
  if (editandoId === id) cancelarEdicion();
  toast("🗑 Producto eliminado");
}
window.eliminarProducto = eliminarProducto;

/* ---------- Productos: formulario ---------- */
function llenarSelectCategorias(){
  const nombres = CATEGORIAS.map(c => c.nombre);
  $("#admin-cat-filter").innerHTML = `<option>Todos</option>` + nombres.map(n => `<option>${n}</option>`).join("");
  $("#f-categoria").innerHTML = nombres.map(n => `<option>${n}</option>`).join("");
}
function resetFormulario(){
  $("#producto-form").reset(); $("#f-id").value = ""; editandoId = null;
  $("#form-title").textContent = "＋ Nuevo producto";
  $("#btn-eliminar-form").hidden = true;
  $("#f-preview").src = "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=400&q=80";
  $("#f-rating").value = 4.8; $("#f-reviews").value = 0; $("#f-audiencia").value = "Mujeres";
  delete $("#f-img-url").dataset.data;
}
function cancelarEdicion(){ resetFormulario(); document.querySelector(".editor").scrollIntoView({ behavior:"smooth" }); }
$("#btn-cancelar-edicion").addEventListener("click", cancelarEdicion);
$("#btn-nuevo").addEventListener("click", () => { resetFormulario(); $("#f-nombre").focus(); });
$("#btn-nuevo-panel").addEventListener("click", () => { irTab("productos"); resetFormulario(); });

function editarProducto(id){
  const p = productos.find(x => x.id === id); if (!p) return;
  editandoId = id;
  $("#f-id").value = p.id; $("#f-nombre").value = p.nombre || "";
  $("#f-categoria").value = p.categoria || "Cuerpo"; $("#f-audiencia").value = p.audiencia || "Mujeres"; $("#f-linea").value = p.linea || "";
  $("#f-precio").value = p.precio ?? ""; $("#f-precioantes").value = p.precioAntes || "";
  $("#f-badge").value = p.badge || ""; $("#f-rating").value = p.rating ?? "";
  $("#f-reviews").value = p.reviews ?? ""; $("#f-desc").value = p.desc || "";
  $("#f-beneficios").value = (p.beneficios || []).join("\n");
  const esData = (p.img || "").startsWith("data:");
  $("#f-img-url").value = esData ? "" : (p.img || "");
  $("#f-img-url").dataset.data = esData ? p.img : "";
  $("#f-preview").src = p.img || "";
  $("#form-title").textContent = "✏️ Editar producto";
  $("#btn-eliminar-form").hidden = false;
  document.querySelector(".editor").scrollIntoView({ behavior: "smooth" });
}
window.editarProducto = editarProducto;
$("#btn-eliminar-form").addEventListener("click", () => { if (editandoId) eliminarProducto(editandoId); });

$("#f-img-url").addEventListener("input", e => { if (e.target.value.trim()) $("#f-preview").src = e.target.value.trim(); });
$("#f-img-file").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  procesarImagen(file, 900, "image/jpeg", dataUrl => {
    $("#f-img-url").value = ""; $("#f-preview").src = dataUrl;
    $("#f-img-url").dataset.data = dataUrl;
    toast("📸 Foto cargada. Tocá Guardar producto.");
  });
});

$("#producto-form").addEventListener("submit", async e => {
  e.preventDefault();
  const imgManual = $("#f-img-url").value.trim();
  const img = imgManual || $("#f-img-url").dataset.data || $("#f-preview").src || "";
  const datosProd = {
    nombre: $("#f-nombre").value.trim(),
    categoria: $("#f-categoria").value,
    audiencia: $("#f-audiencia").value,
    linea: $("#f-linea").value.trim() || "Natura",
    precio: parseFloat($("#f-precio").value) || 0,
    precioAntes: parseFloat($("#f-precioantes").value) || undefined,
    badge: $("#f-badge").value.trim() || undefined,
    rating: Math.min(5, Math.max(0, parseFloat($("#f-rating").value) || 4.8)),
    reviews: parseInt($("#f-reviews").value) || 0,
    desc: $("#f-desc").value.trim(),
    beneficios: $("#f-beneficios").value.split("\n").map(s => s.trim()).filter(Boolean),
    img: img,
  };
  if (!datosProd.img) datosProd.img = "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80";
  if (editandoId) {
    const i = productos.findIndex(x => x.id === editandoId);
    if (i >= 0) productos[i] = { ...productos[i], ...datosProd };
    toast("💾 Producto actualizado en línea");
  } else {
    productos.unshift({ id: Date.now(), ...datosProd });
    toast("🎉 Producto agregado a la tienda online");
  }
  await guardarProductos(); renderProductosAdmin(); renderPanel(); resetFormulario();
});

/* Exportar / importar / restaurar */
$("#btn-exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(productos, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "mujer-integral-catalogo.json"; a.click();
  URL.revokeObjectURL(a.href); toast("⬇️ Catálogo exportado");
});
$("#importar-json").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const arr = JSON.parse(await file.text());
    if (!Array.isArray(arr) || !arr.length) throw 0;
    productos = arr.map((p,i) => ({ id: p.id || Date.now()+i, ...p }));
    await guardarProductos(); renderProductosAdmin(); renderPanel(); resetFormulario();
    toast(`🎉 Catálogo importado en línea: ${productos.length} productos`);
  } catch(err){ toast("⚠️ Ese archivo no es un catálogo válido."); }
  e.target.value = "";
});
async function restaurarOriginal(){
  if (!confirm("¿Volver al catálogo original de ejemplo? Se reemplaza el catálogo online actual (exportá una copia antes).")) return;
  productos = copiar(PRODUCTOS_ORIGINALES);
  await guardarProductos(); renderProductosAdmin(); renderPanel(); resetFormulario();
  toast("↩️ Catálogo original restaurado en línea");
}
$("#btn-restaurar").addEventListener("click", restaurarOriginal);
$("#btn-restaurar2").addEventListener("click", restaurarOriginal);

/* ---------- Pedidos ---------- */
function telWa(tel){
  let d = (tel || "").replace(/\D/g, "");
  if (d.length === 10) d = "549" + d;
  return d;
}
function renderPedidos(){
  $("#admin-pedidos").innerHTML = pedidosCache.length ? pedidosCache.map(p => `
    <article class="pedido">
      <div class="pedido-head">
        <div><strong>${esc(p.nombre || "Sin nombre")}</strong><small>${fecha(p.fecha)} · Pedido #${String(p.id).slice(-6)}</small></div>
        <select class="estado" onchange="cambiarEstado(${p.id}, this.value)" aria-label="Estado del pedido">
          ${["Nuevo","Confirmado","En preparación","Entregado","Cancelado"].map(e => `<option ${e===p.estado?"selected":""}>${e}</option>`).join("")}
        </select>
      </div>
      <ul>${(p.items||[]).map(i => `<li>• ${i.cantidad}× ${esc(i.nombre)} — ${moneyA(i.precio*i.cantidad)}</li>`).join("")}</ul>
      <p class="pedido-meta">🚚 Envío: ${p.envioModo === "coordinar" ? "A coordinar 📞" : (p.envio === 0 ? "¡Gratis!" : moneyA(p.envio))} · 💳 ${esc(p.pago||"-")} · <span class="p-total">Total ${moneyA(p.total)}</span></p>
      <p class="pedido-meta">📍 ${esc(p.direccion||"")} · ${esc(p.ciudad||"")} · 📱 ${esc(p.telefono||"")}${p.nota ? "<br>📝 " + esc(p.nota) : ""}</p>
      <div class="pedido-actions">
        <a class="wa-btn" target="_blank" rel="noopener" href="https://wa.me/${telWa(p.telefono)}?text=${encodeURIComponent("Hola " + (p.nombre||"") + " 🌸 Soy de Mujer Integral y te escribo por tu pedido #" + String(p.id).slice(-6) + ".")}">💬 WhatsApp a la clienta</a>
        <button class="mini-btn red" onclick="eliminarPedido(${p.id})">🗑 Eliminar</button>
      </div>
    </article>`).join("")
    : `<p class="empty-note card">📭 Todavía no hay pedidos.<br>Se guardan solos en la base de datos cuando una clienta confirma su compra en la tienda online.</p>`;
}
async function cambiarEstado(id, estado){
  try {
    const r = await api("/api/admin/pedidos/" + id, { method: "PATCH", body: JSON.stringify({ estado }) });
    const p = pedidosCache.find(x => x.id === id); if (p && r.pedido) p.estado = r.pedido.estado;
    renderPanel(); flashGuardado(); toast(`📦 Pedido marcado como “${estado}”`);
  } catch(e){ if (e.message !== "sesion") toast("⚠️ " + e.message); }
}
window.cambiarEstado = cambiarEstado;
async function eliminarPedido(id){
  if (!confirm("¿Eliminar este pedido?")) return;
  try {
    await api("/api/admin/pedidos/" + id, { method: "DELETE" });
    pedidosCache = pedidosCache.filter(x => x.id !== id);
    renderPedidos(); renderPanel(); toast("🗑 Pedido eliminado");
  } catch(e){ if (e.message !== "sesion") toast("⚠️ " + e.message); }
}
window.eliminarPedido = eliminarPedido;
$("#btn-borrar-pedidos2").addEventListener("click", async () => {
  if (!confirm("¿Vaciar todos los pedidos de la base de datos?")) return;
  try { await api("/api/admin/pedidos", { method: "DELETE" }); pedidosCache = []; renderPedidos(); renderPanel(); toast("📭 Pedidos vaciados"); }
  catch(e){ if (e.message !== "sesion") toast("⚠️ " + e.message); }
});

/* ---------- Ajustes ---------- */
function toggleEnvioInputs(){
  const coordinar = $("#a-envio-modo").value === "coordinar";
  $("#a-envio-costo").disabled = coordinar;
  $("#a-envio-gratis").disabled = coordinar;
}
$("#a-envio-modo").addEventListener("change", toggleEnvioInputs);
function llenarAjustes(){
  $("#a-nombre").value = config.nombreTienda || "";
  $("#a-whatsapp").value = config.whatsapp || "";
  $("#a-moneda").value = config.moneda || "";
  $("#a-envio-costo").value = config.costoEnvio ?? "";
  $("#a-envio-gratis").value = config.envioGratisDesde ?? "";
  $("#a-envio-modo").value = config.envioModo === "fijo" ? "fijo" : "coordinar";
  toggleEnvioInputs();
  const prev = $("#logo-preview");
  if (config.logo) { prev.src = config.logo; $("#logo-origen").textContent = "Logo guardado en la base de datos (este)."; }
  else { prev.src = "logo.jpeg"; $("#logo-origen").textContent = "Logo actual: el archivo de la carpeta del servidor. Si subís uno nuevo, se guarda en la base de datos."; }
}
$("#ajustes-form").addEventListener("submit", async e => {
  e.preventDefault();
  const nuevo = {
    nombreTienda: $("#a-nombre").value.trim() || config.nombreTienda,
    whatsapp: $("#a-whatsapp").value.replace(/\D/g, "") || config.whatsapp,
    moneda: $("#a-moneda").value.trim() || "$ ",
    envioModo: $("#a-envio-modo").value,
    costoEnvio: parseFloat($("#a-envio-costo").value) || 0,
    envioGratisDesde: parseFloat($("#a-envio-gratis").value) || 0,
    logo: config.logo || "",
  };
  try {
    const r = await api("/api/admin/config", { method: "PUT", body: JSON.stringify(nuevo) });
    config = { ...config, ...r.config }; Object.assign(CONFIG, r.config);
    flashGuardado(); renderPanel();
    toast("💾 Ajustes guardados en línea. La tienda ya los usa.");
  } catch(err){ if (err.message !== "sesion") toast("⚠️ " + err.message); }
});
$("#logo-file").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  procesarImagen(file, 700, file.type.includes("png") ? "image/png" : "image/jpeg", async dataUrl => {
    try {
      await api("/api/admin/logo", { method: "POST", body: JSON.stringify({ logo: dataUrl }) });
      config.logo = dataUrl;
      $("#logo-preview").src = dataUrl;
      $("#logo-origen").textContent = "Logo guardado en la base de datos (este).";
      flashGuardado(); toast("🖼️ Logo actualizado en línea. Miralo en la tienda ↗");
    } catch(err){ if (err.message !== "sesion") toast("⚠️ " + err.message); }
  });
});
$("#logo-quitar").addEventListener("click", async () => {
  try {
    await api("/api/admin/logo", { method: "POST", body: JSON.stringify({ logo: "" }) });
    config.logo = ""; llenarAjustes(); flashGuardado();
    toast("Logo quitado de la base: vuelve el de la carpeta.");
  } catch(e){ if (e.message !== "sesion") toast("⚠️ " + e.message); }
});
$("#pin-guardar").addEventListener("click", async () => {
  const actual = $("#pin-actual").value, nueva = $("#pin-nuevo").value.trim();
  try {
    await api("/api/admin/password", { method: "POST", body: JSON.stringify({ actual, nueva }) });
    $("#pin-actual").value = ""; $("#pin-nuevo").value = "";
    $("#pin-msg").textContent = "🔒 Clave cambiada. Usá la nueva en tu próximo ingreso.";
    toast("🔒 Contraseña actualizada");
  } catch(e){ $("#pin-msg").textContent = "⚠️ " + e.message; }
});
$("#pin-quitar").addEventListener("click", () => {
  $("#pin-msg").textContent = "Por seguridad el panel siempre tiene clave. Cambiala con el botón de arriba.";
});
$("#btn-borrar-todo").addEventListener("click", () => {
  toast("ℹ️ Para borrar todo: vaciá Pedidos y restaurá el catálogo desde este panel.");
});

/* ---------- Inicio: verificar sesión y cargar ---------- */
llenarSelectCategorias();
resetFormulario();
(async function inicio(){
  try {
    await api("/api/admin/sesion");
    ocultarLock();
    await cargarTodo();
  } catch(e){
    llenarAjustes(); renderPanel(); renderProductosAdmin(); renderPedidos();
    mostrarLock();
  }
})();
