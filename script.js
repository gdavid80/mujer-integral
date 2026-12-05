/* CONFIG, PRODUCTOS y CATEGORIAS viven en datos.js (compartido con admin.html).
   Los guardados creados desde el panel ya vienen aplicados desde datos.js. */
/* ============ ESTADO ============ */
const money = n => CONFIG.moneda + new Intl.NumberFormat("es-AR", { maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
const $ = s => document.querySelector(s);
let categoriaActiva = "Todos";
let audienciaActiva = "Todos";
let soloFavoritos = false;
let carrito = JSON.parse(localStorage.getItem("mi_carrito") || "{}");       // {id: cantidad}
let favoritos = new Set(JSON.parse(localStorage.getItem("mi_favoritos") || "[]"));
let productoModal = null, cantidadModal = 1;

const guardar = () => { localStorage.setItem("mi_carrito", JSON.stringify(carrito)); localStorage.setItem("mi_favoritos", JSON.stringify([...favoritos])); };
const prod = id => PRODUCTOS.find(p => p.id === id);
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),2600); }

/* ============ CATEGORÍAS ============ */
function tarjetaCategoria(c){
  const n = PRODUCTOS.filter(p => p.categoria === c.nombre).length;
  if (c.nombre === "Perfumes" && c.imgFemenino && c.imgMasculino) {
    return `<button class="cat-card" onclick="scrollToShop('${c.nombre}')">
      <span class="perf-duo">
        <span class="perf-half" onclick="irPerfumes('Mujeres',event)"><img src="${c.imgFemenino}" alt="Perfumes femeninos" loading="lazy"><em>👩 Femenino</em></span>
        <span class="perf-half" onclick="irPerfumes('Hombres',event)"><img src="${c.imgMasculino}" alt="Perfumes masculinos" loading="lazy"><em>👨 Masculino</em></span>
      </span>
      <span class="cat-info"><strong>${c.nombre}</strong><small>${c.detalle} · ${n} productos</small></span></button>`;
  }
  return `<button class="cat-card" onclick="scrollToShop('${c.nombre}')">
    <img src="${c.img}" alt="${c.nombre}" loading="lazy">
    <span class="cat-info"><strong>${c.nombre}</strong><small>${c.detalle} · ${n} productos</small></span></button>`;
}
function irPerfumes(aud, ev){
  if (ev) ev.stopPropagation();
  setAudiencia(aud); setCategoria("Perfumes");
  document.getElementById("tienda").scrollIntoView({behavior:"smooth"});
}
window.irPerfumes = irPerfumes;
$("#category-grid").innerHTML = CATEGORIAS.map(tarjetaCategoria).join("");

const todasCats = ["Todos", ...CATEGORIAS.map(c => c.nombre)];
$("#category-chips").innerHTML = todasCats.map(c =>
  `<button class="chip${c==="Todos"?" active":""}" data-cat="${c}" onclick="setCategoria('${c}')">${c}</button>`).join("");

const todasAudiencias = ["Todos", "Mujeres", "Hombres", "Unisex"];
$("#audience-chips").innerHTML = todasAudiencias.map(a =>
  `<button class="chip${a==="Todos"?" active":""}" data-aud="${a}" onclick="setAudiencia('${a}')">${a}</button>`).join("");

function setAudiencia(a){
  audienciaActiva = a;
  document.querySelectorAll("[data-aud]").forEach(ch => ch.classList.toggle("active", ch.dataset.aud === a));
  renderProductos();
}
function irAudiencia(a){
  setAudiencia(a);
  document.getElementById("tienda").scrollIntoView({behavior:"smooth"});
}
window.setAudiencia = setAudiencia; window.irAudiencia = irAudiencia;

function setCategoria(c){
  categoriaActiva = c; soloFavoritos = false; updateFavBtn();
  document.querySelectorAll("[data-cat]").forEach(ch => ch.classList.toggle("active", ch.dataset.cat === c));
  renderProductos();
}
function scrollToShop(c){ setCategoria(c); document.getElementById("tienda").scrollIntoView({behavior:"smooth"}); }
window.scrollToShop = scrollToShop; window.setCategoria = setCategoria;

/* ============ PRODUCTOS ============ */
function estrellas(r, n){ return `<div class="stars">${"★".repeat(Math.round(r))}${"☆".repeat(5-Math.round(r))} <small>${r} (${n})</small></div>`; }

function renderProductos(){
  const q = $("#search").value.toLowerCase().trim();
  const sort = $("#sort").value;
  let lista = PRODUCTOS.filter(p =>
    (categoriaActiva==="Todos" || p.categoria===categoriaActiva) &&
    (audienciaActiva==="Todos" || (p.audiencia || "Mujeres")===audienciaActiva) &&
    (!soloFavoritos || favoritos.has(p.id)) &&
    (!q || (p.nombre+" "+p.linea+" "+p.categoria+" "+(p.audiencia||"")).toLowerCase().includes(q))
  );
  if (sort==="price-asc") lista.sort((a,b)=>a.precio-b.precio);
  if (sort==="price-desc") lista.sort((a,b)=>b.precio-a.precio);
  if (sort==="name") lista.sort((a,b)=>a.nombre.localeCompare(b.nombre));
  if (sort==="rating") lista.sort((a,b)=>b.rating-a.rating);

  $("#results-note").textContent = lista.length ? `${lista.length} producto${lista.length>1?"s":""}${soloFavoritos?" en favoritos":""}${audienciaActiva!=="Todos"?" · Para "+audienciaActiva.toLowerCase():""}${categoriaActiva!=="Todos"?" · "+categoriaActiva:""}` : "";
  $("#empty-state").hidden = lista.length > 0;

  $("#product-grid").innerHTML = lista.map(p => {
    const off = p.precioAntes ? Math.round((1-p.precio/p.precioAntes)*100) : 0;
    return `<article class="product-card">
      <div class="p-img">
        <img src="${p.img}" alt="${p.nombre}" loading="lazy" onclick="abrirDetalle(${p.id})" style="cursor:pointer">
        ${p.badge ? `<span class="p-badge">${p.badge}</span>` : ""}
        <button class="p-fav${favoritos.has(p.id)?" on":""}" onclick="toggleFav(${p.id},event)" aria-label="Agregar a favoritos">${favoritos.has(p.id)?"♥":"♡"}</button>
      </div>
      <div class="p-body">
        <span class="p-cat">${p.linea} · ${p.categoria} · ${p.audiencia || "Mujeres"}</span>
        <h3 class="p-name">${p.nombre}</h3>
        ${estrellas(p.rating, p.reviews)}
        <p class="p-desc">${p.desc}</p>
        <div class="p-price"><strong>${money(p.precio)}</strong>${p.precioAntes?`<s>${money(p.precioAntes)}</s><span class="off">-${off}%</span>`:""}</div>
        <div class="p-actions">
          <button class="p-add add" onclick="agregarAlCarrito(${p.id},1)">🛍 Agregar</button>
          <button class="p-detail" onclick="abrirDetalle(${p.id})">Ver más</button>
        </div>
      </div></article>`;
  }).join("");
}
$("#search").addEventListener("input", renderProductos);
$("#sort").addEventListener("change", renderProductos);

/* ============ FAVORITOS ============ */
function toggleFav(id, ev){
  if (ev) ev.stopPropagation();
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  guardar(); updateFavBtn(); renderProductos();
  toast(favoritos.has(id) ? "♥ Guardado en favoritos" : "Eliminado de favoritos");
}
function updateFavBtn(){
  const b = $("#fav-count");
  b.hidden = favoritos.size===0; b.textContent = favoritos.size;
  $("#btn-favoritos").style.borderColor = soloFavoritos ? "var(--terra)" : "";
}
$("#btn-favoritos").addEventListener("click", () => {
  soloFavoritos = !soloFavoritos; updateFavBtn(); renderProductos();
  document.getElementById("tienda").scrollIntoView({behavior:"smooth"});
  toast(soloFavoritos ? "Mostrando tus favoritos ♥" : "Mostrando todos los productos");
});
window.toggleFav = toggleFav;

/* ============ CARRITO ============ */
function agregarAlCarrito(id, cant=1){
  carrito[id] = (carrito[id]||0) + cant;
  guardar(); renderCarrito();
  toast(`🛍 ${prod(id).nombre} agregado al carrito`);
}
function cambiarCant(id, delta){
  carrito[id] = (carrito[id]||0) + delta;
  if (carrito[id] <= 0) delete carrito[id];
  guardar(); renderCarrito();
}
function quitarDelCarrito(id){ delete carrito[id]; guardar(); renderCarrito(); }
window.agregarAlCarrito = agregarAlCarrito; window.cambiarCant = cambiarCant; window.quitarDelCarrito = quitarDelCarrito;

function totales(){
  let subtotal=0, cant=0;
  for (const [id,q] of Object.entries(carrito)){ subtotal += prod(+id).precio*q; cant += q; }
  const envio = subtotal===0 || CONFIG.envioModo === "coordinar" ? 0 : (subtotal >= CONFIG.envioGratisDesde ? 0 : CONFIG.costoEnvio);
  return { subtotal, cant, envio, total: subtotal + envio };
}
function renderCarrito(){
  const {subtotal, cant, envio, total} = totales();
  const badge = $("#cart-count"); badge.hidden = cant===0; badge.textContent = cant;
  $("#drawer-count").textContent = cant ? `(${cant})` : "";
  $("#cart-empty").style.display = Object.keys(carrito).length ? "none" : "block";
  $("#checkout-form").style.display = Object.keys(carrito).length ? "flex" : "none";

  $("#cart-items").innerHTML = Object.entries(carrito).map(([id,q]) => {
    const p = prod(+id);
    return `<div class="cart-item">
      <img src="${p.img}" alt="${p.nombre}">
      <div class="ci-info">
        <strong>${p.nombre}</strong><small>${money(p.precio)} c/u</small>
        <div class="ci-row">
          <span class="qty"><button onclick="cambiarCant(${p.id},-1)">−</button>${q}<button onclick="cambiarCant(${p.id},1)">+</button></span>
          <strong>${money(p.precio*q)}</strong>
          <button class="ci-remove" onclick="quitarDelCarrito(${p.id})" aria-label="Quitar">🗑</button>
        </div>
      </div></div>`;
  }).join("");

  $("#subtotal").textContent = money(subtotal);
  $("#shipping-label").textContent = subtotal===0 ? "—" : (CONFIG.envioModo === "coordinar" ? "A coordinar 📞" : (envio===0 ? "¡GRATIS! 🎉" : money(envio)));
  $("#total").textContent = money(total);
  $("#free-ship-msg").textContent = subtotal>0 && envio>0
    ? `Te faltan ${money(CONFIG.envioGratisDesde - subtotal)} para el envío gratis 🚚` : "";
}

/* drawer */
const drawer = $("#cart-drawer"), overlay = $("#overlay");
function abrirCarrito(){ drawer.classList.add("open"); overlay.classList.add("show"); }
function cerrarCarrito(){ drawer.classList.remove("open"); overlay.classList.remove("show"); }
$("#btn-carrito").addEventListener("click", abrirCarrito);
$("#btn-close-cart").addEventListener("click", cerrarCarrito);
overlay.addEventListener("click", cerrarCarrito);

/* ============ DETALLE ============ */
function abrirDetalle(id){
  productoModal = prod(id); cantidadModal = 1;
  const p = productoModal;
  $("#modal-img").src = p.img; $("#modal-img").alt = p.nombre;
  $("#modal-category").textContent = `${p.linea} · ${p.categoria} · Para ${p.audiencia || "Mujeres"}`;
  $("#modal-name").textContent = p.nombre;
  $("#modal-stars").innerHTML = estrellas(p.rating, p.reviews) + `<span style="color:var(--muted)"> reseñas</span>`;
  $("#modal-price").textContent = money(p.precio);
  $("#modal-old-price").textContent = p.precioAntes ? money(p.precioAntes) : "";
  $("#modal-off").textContent = p.precioAntes ? `-${Math.round((1-p.precio/p.precioAntes)*100)}% HOY` : "";
  $("#modal-desc").textContent = p.desc;
  $("#modal-benefits").innerHTML = p.beneficios.map(b=>`<li>${b}</li>`).join("");
  $("#modal-qty").textContent = 1;
  $("#modal-fav").textContent = favoritos.has(p.id) ? "♥ En tus favoritos" : "♡ Guardar en favoritos";
  $("#product-modal").hidden = false;
  document.body.style.overflow = "hidden";
}
function cerrarDetalle(){ $("#product-modal").hidden = true; document.body.style.overflow = ""; }
$("#btn-close-modal").addEventListener("click", cerrarDetalle);
$("#product-modal").addEventListener("click", e => { if (e.target.id==="product-modal") cerrarDetalle(); });
$("#modal-minus").addEventListener("click", () => { cantidadModal = Math.max(1, cantidadModal-1); $("#modal-qty").textContent = cantidadModal; });
$("#modal-plus").addEventListener("click", () => { cantidadModal++; $("#modal-qty").textContent = cantidadModal; });
$("#modal-add").addEventListener("click", () => { agregarAlCarrito(productoModal.id, cantidadModal); cerrarDetalle(); abrirCarrito(); });
$("#modal-fav").addEventListener("click", () => { toggleFav(productoModal.id); if(!$("#product-modal").hidden) $("#modal-fav").textContent = favoritos.has(productoModal.id) ? "♥ En tus favoritos" : "♡ Guardar en favoritos"; });
window.abrirDetalle = abrirDetalle;
document.addEventListener("keydown", e => { if (e.key==="Escape"){ cerrarDetalle(); cerrarCarrito(); } });

/* ============ PEDIDO POR WHATSAPP ============ */
$("#checkout-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const {subtotal, envio, total} = totales();
  const lineas = Object.entries(carrito).map(([id,q]) => {
    const p = prod(+id); return `• ${q}× ${p.nombre} — ${money(p.precio*q)}`;
  }).join("\n");
  const msg =
`🌸 *Nuevo pedido — ${CONFIG.nombreTienda}*

🛍 *Mi pedido:*
${lineas}

💰 Subtotal: ${money(subtotal)}
🚚 Envío: ${CONFIG.envioModo === "coordinar" ? "A coordinar 📞" : (envio===0 ? "GRATIS" : money(envio))}
*TOTAL: ${money(total)}*

👤 Nombre: ${f.get("nombre")}
📱 Teléfono: ${f.get("telefono")}
📍 Dirección: ${f.get("direccion")}
🏙 Ciudad: ${f.get("ciudad")}
💳 Pago: ${f.get("pago")}
${f.get("nota") ? "📝 Nota: " + f.get("nota") : ""}`;
  // Guardar el pedido en la base de datos online (el servidor recalcula el total)
  try {
    await fetch("/api/pedidos", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: f.get("nombre"), telefono: f.get("telefono"), direccion: f.get("direccion"),
        ciudad: f.get("ciudad"), pago: f.get("pago"), nota: f.get("nota") || "",
        items: Object.entries(carrito).map(([pid,q]) => ({ id: +pid, cantidad: q })),
      }),
    });
  } catch (e) { /* si falla la red, igual abrimos WhatsApp con el pedido */ }
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
  toast("💬 Te abrimos WhatsApp con tu pedido listo");
});

/* ============ LOGO PROPIO ============
   Deja tu archivo en la carpeta mujer-integral con uno de estos nombres
   y aparece solo arriba y en el pie de página (si no hay, se ve el MI). */
function cargarLogoPropio(){
  // Logo subido desde el panel admin (si existe, tiene prioridad sobre el archivo logo.jpeg)
  try {
    const guardado = localStorage.getItem("mi_logo");
    if (guardado) {
      document.querySelectorAll(".logo").forEach(l => {
        l.classList.add("has-logo");
        const im = l.querySelector(".logo-img");
        if (im) im.src = guardado;
      });
      return;
    }
  } catch (e) {}
  const formatos = ["logo.png", "logo.jpg", "logo.jpeg", "logo.svg", "logo.webp"];
  let i = 0;
  const probar = () => {
    if (i >= formatos.length) return;
    const img = new Image();
    img.onload = () => document.querySelectorAll(".logo").forEach(l => {
      l.classList.add("has-logo");
      const im = l.querySelector(".logo-img");
      // En el pie (fondo oscuro) se usa la versión con fondo claro para que se lea;
      // en el menú superior va la versión transparente (color del menú).
      if (im) im.src = l.closest(".footer") ? "logo.jpeg" : formatos[i];
    });
    img.onerror = () => { i++; probar(); };
    img.src = formatos[i];
  };
  probar();
}
cargarLogoPropio();

/* ============ VARIOS ============ */
function actualizarPromo(){
  const p = document.getElementById("promo-bar"); if (!p) return;
  p.innerHTML = CONFIG.envioModo === "coordinar"
    ? "📞 Envío <strong>a coordinar</strong> con tu asesora por WhatsApp &nbsp;·&nbsp; Asesoría de belleza gratis"
    : `✨ Envío gratis en compras desde <span data-free-shipping>${money(CONFIG.envioGratisDesde)}</span> &nbsp;·&nbsp; Asesoría de belleza gratis por WhatsApp`;
}
actualizarPromo();
document.querySelector("[data-hero-price]").textContent = money(PRODUCTOS[0].precio);
$("#year").textContent = new Date().getFullYear();
const waMsg = encodeURIComponent(`Hola ${CONFIG.nombreTienda} 🌸 Quiero información sobre productos Natura.`);
document.querySelectorAll(".wa-link").forEach(a => a.href = `https://wa.me/${CONFIG.whatsapp}?text=${waMsg}`);
$("#btn-menu").addEventListener("click", () => $(".nav").classList.toggle("open"));
$("#newsletter-form").addEventListener("submit", e => {
  e.preventDefault();
  $("#newsletter-msg").textContent = "🎉 ¡Bienvenida a Mujer Integral! Revisa tu correo para tu descuento de bienvenida.";
  e.target.reset();
});

/* ============ CARGA ONLINE (base de datos del servidor) ============
   Reemplaza config/productos por defecto por los de la DB.
   Si el servidor no responde (tienda abierta como archivo), se usa datos.js. */
(async function iniciarOnline(){
  try {
    const [cfgRes, prodRes] = await Promise.all([
      fetch("/api/config", { cache: "no-store" }),
      fetch("/api/productos", { cache: "no-store" }),
    ]);
    if (cfgRes.ok) {
      const cfg = await cfgRes.json();
      Object.assign(CONFIG, cfg);
      actualizarPromo();
      const waMsg2 = encodeURIComponent(`Hola ${CONFIG.nombreTienda} 🌸 Quiero información sobre productos Natura.`);
      document.querySelectorAll(".wa-link").forEach(a => a.href = `https://wa.me/${CONFIG.whatsapp}?text=${waMsg2}`);
      if (cfg.logo) document.querySelectorAll(".logo").forEach(l => {
        l.classList.add("has-logo");
        const im = l.querySelector(".logo-img");
        if (im) im.src = cfg.logo;
      });
    }
    if (prodRes.ok) {
      const prods = await prodRes.json();
      if (Array.isArray(prods) && prods.length) PRODUCTOS = prods;
      PRODUCTOS.forEach(p => { if (!p.audiencia) p.audiencia = "Mujeres"; });
      // Reconstruir las tarjetas de categorías con los conteos reales de la DB
      $("#category-grid").innerHTML = CATEGORIAS.map(tarjetaCategoria).join("");
      const heroPrecio = document.querySelector("[data-hero-price]");
      if (heroPrecio && PRODUCTOS[0]) heroPrecio.textContent = money(PRODUCTOS[0].precio);
      // Limpiar del carrito ids que ya no existen en el catálogo online
      Object.keys(carrito).forEach(id => { if (!prod(+id)) delete carrito[id]; });
    }
  } catch (e) { /* modo archivo local: quedan los datos de datos.js */ }
  renderProductos(); renderCarrito(); updateFavBtn();
})();
