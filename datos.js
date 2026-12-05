/* ============================================================
   MUJER INTEGRAL — CONFIGURACIÓN (edita estos datos)
   ============================================================ */
const CONFIG = {
  // 📱 WhatsApp de Mujer Integral (Argentina): +54 9 381 212-0282
  // Formato para wa.me: código de país (54) + 9 (móvil) + área (381) + número (2120282)
  whatsapp: "5493812120282",
  moneda: "$ ",                       // Pesos argentinos
  envioModo: "coordinar",             // 📞 "coordinar" (a coordinar por WhatsApp) o "fijo" (costo + gratis desde monto)
  envioGratisDesde: 80000,            // 👉 Monto para envío gratis (solo modo fijo)
  costoEnvio: 5000,                   // 👉 Costo de envío (solo modo fijo)
  nombreTienda: "Mujer Integral",
};

/* ============================================================
   PRODUCTOS NATURA — edita nombres, precios y descripciones
   ============================================================ */
let PRODUCTOS = [
  { id:1, audiencia:"Mujeres", nombre:"Kit Chronos Antiseñales 60+", categoria:"Rostro", linea:"Chronos", precio:35000, precioAntes:45300, rating:4.9, reviews:132, badge:"Más vendido",
    desc:"Rutina completa antiedad: limpieza, hidratación y firmeza para piel madura.",
    beneficios:["Reduce líneas de expresión","Firmeza y luminosidad","Para todo tipo de piel"],
    img:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80" },
  { id:2, audiencia:"Mujeres", nombre:"Sérum Chronos Intensivo Antiseñales", categoria:"Rostro", linea:"Chronos", precio:26800, precioAntes:33300, rating:4.8, reviews:98,
    desc:"Sérum concentrado con acción intensiva contra los signos de la edad.",
    beneficios:["Textura ligera de rápida absorción","Piel más uniforme y descansada"],
    img:"https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80" },
  { id:3, audiencia:"Mujeres", nombre:"Crema Chronos Día FPS 30 · 45+", categoria:"Rostro", linea:"Chronos", precio:22000, precioAntes:27600, rating:4.8, reviews:87, badge:"Con FPS",
    desc:"Hidratación diaria con protección solar para pieles desde los 45.",
    beneficios:["Protección FPS 30","Hidrata sin dejar brillo"],
    img:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80" },
  { id:4, audiencia:"Mujeres", nombre:"Pulpa para Manos Ekos Castaña", categoria:"Cuerpo", linea:"Ekos", precio:9100, precioAntes:11500, rating:4.9, reviews:210, badge:"Favorito",
    desc:"Nutrición intensa para manos con manteca de castaña de la Amazonía.",
    beneficios:["Manos suaves y protegidas","Fragancia natural y acogedora"],
    img:"https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=900&q=80" },
  { id:5, audiencia:"Mujeres", nombre:"Crema Corporal Tododia Cereza y Avellana", categoria:"Cuerpo", linea:"Tododia", precio:10700, precioAntes:13300, rating:4.9, reviews:301, badge:"Más vendido",
    desc:"Hidratación profunda con fragancia dulce y envolvente. Piel suave todo el día.",
    beneficios:["Hidratación por 24 horas","Fragancia irresistible"],
    img:"https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80" },
  { id:6, audiencia:"Mujeres", nombre:"Hidratante de Manos Tododia", categoria:"Cuerpo", linea:"Tododia", precio:5900, precioAntes:7400, rating:4.7, reviews:164,
    desc:"Cuidado rápido para manos: hidratación y fragancia en un tamaño práctico.",
    beneficios:["Ideal para llevar en la cartera","No deja sensación grasosa"],
    img:"https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=80" },
  { id:7, audiencia:"Mujeres", nombre:"Shampoo Lumina Reconstrucción", categoria:"Cabello", linea:"Lumina", precio:10000, precioAntes:12600, rating:4.8, reviews:143,
    desc:"Reconstruye la fibra capilar dañada desde la raíz. Cabello fuerte y brillante.",
    beneficios:["Repara daños por química y calor","Brillo inmediato"],
    img:"https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80" },
  { id:8, audiencia:"Mujeres", nombre:"Máscara Lumina Reconstrucción Intensa", categoria:"Cabello", linea:"Lumina", precio:11500, precioAntes:14400, rating:4.9, reviews:119, badge:"Tratamiento",
    desc:"Tratamiento semanal de reconstrucción profunda para cabellos dañados.",
    beneficios:["Resultados en 3 minutos","Sin siliconas pesadas"],
    img:"https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80" },
  { id:9, audiencia:"Mujeres", nombre:"Perfume Humor Primeiro Humor", categoria:"Perfumes", linea:"Humor", precio:30500, precioAntes:36800, rating:4.9, reviews:256, badge:"Icónico",
    desc:"La fragancia icónica de Natura: floral vibrante con un toque cítrico alegre.",
    beneficios:["Fijación prolongada","Ideal para todos los días y ocasiones"],
    img:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80" },
  { id:10, audiencia:"Unisex", nombre:"Frescor Ekos Maracuyá", categoria:"Perfumes", linea:"Ekos", precio:17600, precioAntes:21800, rating:4.7, reviews:88,
    desc:"Fragancia fresca y tropical con maracuyá de la Amazonía brasileña.",
    beneficios:["Perfecta para el día a día","Sensación de frescura inmediata"],
    img:"https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80" },
  { id:11, audiencia:"Mujeres", nombre:"Labial Una Matte", categoria:"Maquillaje", linea:"Una", precio:8900, precioAntes:11100, rating:4.8, reviews:177, badge:"Nuevo tono",
    desc:"Color intenso matte que no reseca, con manteca de cacao y acabo aterciopelado.",
    beneficios:["Larga duración","Hidrata mientras colorea"],
    img:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80" },
  { id:12, audiencia:"Mujeres", nombre:"Base Líquida Una FPS 15", categoria:"Maquillaje", linea:"Una", precio:13300, precioAntes:16500, rating:4.7, reviews:96,
    desc:"Cobertura natural y luminosa que cuida la piel con protección solar.",
    beneficios:["Acabado piel desnuda","Varios tonos disponibles"],
    img:"https://images.unsplash.com/photo-1631730486572-226d1f595b68?auto=format&fit=crop&w=900&q=80" },
  { id:13, audiencia:"Mujeres", nombre:"Dúo de Sombras Una", categoria:"Maquillaje", linea:"Una", precio:10400, precioAntes:12800, rating:4.6, reviews:74,
    desc:"Dos tonos combinables para un maquillaje de día o de noche en minutos.",
    beneficios:["Alta pigmentación","Fácil de difuminar"],
    img:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80" },
  { id:14, audiencia:"Mujeres", nombre:"Aceite Trifásico Corporal Ekos", categoria:"Cuerpo", linea:"Ekos", precio:12600, precioAntes:15700, rating:4.8, reviews:132,
    desc:"Aceite trifásico con activos amazónicos para una piel nutrida y perfumada.",
    beneficios:["Nutrición profunda","Fragancia natural exquisita"],
    img:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80" },
  { id:15, audiencia:"Mujeres", nombre:"Jabón Líquido Tododia", categoria:"Cuerpo", linea:"Tododia", precio:7000, precioAntes:8500, rating:4.7, reviews:201,
    desc:"Limpieza suave perfumada para manos y cuerpo, ideal para toda la familia.",
    beneficios:["Piel limpia sin resecar","Fragancia Tododia clásica"],
    img:"https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=900&q=80" },
  { id:16, audiencia:"Mujeres", nombre:"Kit Regalo Tododia · Día de la Madre", categoria:"Kits & Regalos", linea:"Tododia", precio:16500, precioAntes:22000, rating:5.0, reviews:67, badge:"Listo para regalar",
    desc:"Caja de regalo con crema corporal, jabón líquido e hidratante de manos.",
    beneficios:["Presentación lista para entregar","La favorita para regalar"],
    img:"https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80" },
  { id:17, audiencia:"Hombres", nombre:"Perfume Kaiak Clásico 100 ml", categoria:"Perfumes", linea:"Kaiak", precio:38500, precioAntes:46000, rating:4.8, reviews:214, badge:"Ícono masculino",
    desc:"Fragancia aromática, fresca y envolvente: un clásico de Natura para todos los días.",
    beneficios:["Fragancia fresca de larga duración","Ideal para uso diario y ocasiones especiales"],
    img:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80" },
  { id:18, audiencia:"Hombres", nombre:"Shampoo 2 en 1 Natura Homem", categoria:"Cabello", linea:"Natura Homem", precio:18900, precioAntes:23500, rating:4.7, reviews:167, badge:"2 en 1",
    desc:"Limpieza para cabello y cuerpo con fragancia amaderada. Práctico y efectivo.",
    beneficios:["Cabello y cuerpo en un solo producto","Fragancia masculina suave"],
    img:"https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80" },
  { id:19, audiencia:"Hombres", nombre:"Crema Corporal Tododia Hombre", categoria:"Cuerpo", linea:"Tododia", precio:21500, precioAntes:26900, rating:4.8, reviews:98,
    desc:"Hidratación profunda con fragancia fresca para el cuidado diario de la piel masculina.",
    beneficios:["Hidratación por 24 horas","Textura ligera de absorción rápida"],
    img:"https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80" },
];

const CATEGORIAS = [
  { nombre:"Rostro",        detalle:"Chronos · cuidado facial antiedad", img:"https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80" },
  { nombre:"Cuerpo",        detalle:"Tododia & Ekos · hidratación diaria", img:"https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80" },
  { nombre:"Cabello",       detalle:"Lumina · reconstrucción y brillo", img:"https://images.unsplash.com/photo-1522337094846-8a818192de1f?auto=format&fit=crop&w=900&q=80" },
  { nombre:"Perfumes",      detalle:"Humor, Ekos & Essence", img:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
    imgFemenino:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=80",
    imgMasculino:"https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=80" },
  { nombre:"Maquillaje",    detalle:"Una · color que cuida", img:"https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80" },
  { nombre:"Kits & Regalos",detalle:"Cajas listas para sorprender", img:"https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80" },
];

const PRODUCTOS_ORIGINALES = JSON.parse(JSON.stringify(PRODUCTOS));
const CONFIG_ORIGINAL = JSON.parse(JSON.stringify(CONFIG));
try { const c = JSON.parse(localStorage.getItem("mi_config") || "null"); if (c) Object.assign(CONFIG, c); } catch (e) {}
try { const p = JSON.parse(localStorage.getItem("mi_productos") || "null"); if (Array.isArray(p) && p.length) PRODUCTOS = p; } catch (e) {}
