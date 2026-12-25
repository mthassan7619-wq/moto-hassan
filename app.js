const WA_NUMBER = "212660540211"; // بدّل برقم واتساب المحل
const SHEET_WEBHOOK_URL = "";
const FALLBACK_IMG = "https://placehold.co/600x600/f5f6f8/111111?text=MOTO+HASSAN";

const PRODUCTS = [
  { id: "p1", name: "Boîte vitesse NK 13D", nameAr: "علبة سرعات NK 13D", cat: "moteur", price: "Prix sur demande", priceNum: 0, img: "images/1.jpeg", gallery: ["images/1.jpeg"] },
  { id: "p2", name: "Bloque-Disque Alarme LK 303", nameAr: "قفل قرص إنذار LK 303", cat: "accessoires", price: "Prix sur demande", priceNum: 0, img: "images/2.jpeg", gallery: ["images/2.jpeg"] },
  { id: "p3", name: "Culbuteurs JWEB 200CC", nameAr: "روكرات JWEB 200CC", cat: "moteur", price: "Prix sur demande", priceNum: 0, img: "images/3.jpeg", gallery: ["images/3.jpeg"] },
  { id: "p4", name: "Carters C50 DOCKER MAT", nameAr: "كارطير C50 DOCKER MAT", cat: "accessoires", price: "Prix sur demande", priceNum: 0, img: "images/4.jpeg", gallery: ["images/4.jpeg"] },
  { id: "p5", name: "Vilebrequin NAKATA NK824", nameAr: "فيلبروكان NAKATA NK824", cat: "moteur", price: "Prix sur demande", priceNum: 0, img: "images/5.jpeg", gallery: ["images/5.jpeg"] },
  { id: "p6", name: "Garde-boue arrière avec feu", nameAr: "واقي خلفي مع ضوء", cat: "accessoires", price: "Prix sur demande", priceNum: 0, img: "images/6.jpeg", gallery: ["images/6.jpeg", "images/7.jpeg"] }
];

const I18N = {
  fr: {
    langBtn: "AR", menu: "Menu", allProducts: "Tous les produits",
    catFreinage: "Freinage", catMoteur: "Moteur", catAccessoires: "Accessoires",
    wholesale: "Demi-gros / Gros", heroTitle: "Pièces & Accessoires Moto",
    heroSub: "Ajoutez vos pièces au panier et commandez directement sur WhatsApp.",
    viewCatalog: "Voir le catalogue", trust1: "Livraison rapide", trust2: "Paiement cash",
    trust2Sub: "À la livraison", trust3: "Qualité", cart: "Panier",
    addCart: "Ajouter au panier", remove: "Retirer", totalPrefix: "Total : ",
    cartNote: "Prix, disponibilité et livraison à confirmer avec le magasin.",
    sendWa: "Envoyer la commande sur WhatsApp", emptyCart: "Votre panier est vide."
  },
  ar: {
    langBtn: "FR", menu: "القائمة", allProducts: "جميع المنتجات",
    catFreinage: "الفرامل", catMoteur: "المحرك", catAccessoires: "الإكسسوارات",
    wholesale: "نصف جملة / جملة", heroTitle: "قطع غيار وإكسسوارات الدراجات",
    heroSub: "أضف القطع إلى السلة واطلب مباشرة عبر واتساب.",
    viewCatalog: "تصفح الكتالوج", trust1: "توصيل سريع", trust2: "الدفع عند الاستلام",
    trust2Sub: "نقداً عند التسليم", trust3: "الجودة", cart: "السلة",
    addCart: "أضف إلى السلة", remove: "حذف", totalPrefix: "المجموع : ",
    cartNote: "الثمن والتوفر والتوصيل يتم تأكيدهما مع المحل.",
    sendWa: "إرسال الطلب عبر واتساب", emptyCart: "السلة فارغة."
  }
};

let lang = localStorage.getItem("mh_lang") || "fr";
let activeCat = "all";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("mh_cart") || "[]");

const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
const saveCart = () => { localStorage.setItem("mh_cart", JSON.stringify(cart)); updateCartUI(); };

function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  const langBtn = document.getElementById("langBtn");
  if (langBtn) langBtn.textContent = t.langBtn;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
}

function addToCart(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  const existing = cart.find((x) => x.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: p.id, qty: 1 });
  saveCart();
}

function changeQty(id, delta) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((x) => x.id !== id);
  saveCart();
}

function updateCartUI() {
  const t = I18N[lang];
  const count = cart.reduce((s, x) => s + x.qty, 0);
  const countEl = document.getElementById("cartCount");
  if (countEl) countEl.textContent = count;

  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  const waBtn = document.getElementById("cartWaBtn");
  if (!itemsEl) return;

  if (!cart.length) {
    itemsEl.innerHTML = `<div class="empty">${t.emptyCart}</div>`;
    if (totalEl) totalEl.textContent = `${t.totalPrefix}0 DH`;
    if (waBtn) waBtn.href = waLink("Salam MOTO HASSAN");
    return;
  }

  let totalDh = 0;
  const lines = [];
  itemsEl.innerHTML = cart.map((item) => {
    const p = PRODUCTS.find((x) => x.id === item.id);
    if (!p) return "";
    const title = lang === "ar" ? p.nameAr : p.name;
    totalDh += (p.priceNum || 0) * item.qty;
    lines.push(`- ${title} x${item.qty}`);
    return `
      <div class="cart-row">
        <div>
          <strong>${title}</strong>
          <div class="price">${p.price}</div>
        </div>
        <div class="cart-qty">
          <button type="button" onclick="changeQty('${p.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button type="button" onclick="changeQty('${p.id}', 1)">+</button>
          <button type="button" onclick="changeQty('${p.id}', -999)">${t.remove}</button>
        </div>
      </div>
    `;
  }).join("");

  if (totalEl) totalEl.textContent = `${t.totalPrefix}${totalDh > 0 ? totalDh + " DH" : "Prix sur demande"}`;
  if (waBtn) waBtn.href = waLink(`Salam MOTO HASSAN, commande panier:\n${lines.join("\n")}`);
}

function renderCatalog() {
  const catalogEl = document.getElementById("catalog");
  if (!catalogEl) return;
  const t = I18N[lang];
  const q = searchTerm.trim().toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (activeCat === "all" || p.cat === activeCat) &&
    (!q || p.name.toLowerCase().includes(q) || p.nameAr.includes(q))
  );

  catalogEl.innerHTML = list.map((p) => {
    const title = lang === "ar" ? p.nameAr : p.name;
    return `
      <article class="card">
        <a class="card-link" href="product.html?id=${p.id}">
          <div class="card-media">
            <img class="card-img" src="${p.img}" alt="${title}" onerror="this.src='${FALLBACK_IMG}'" />
          </div>
          <div class="brand-tag">MOTO HASSAN</div>
          <div class="title">${title}</div>
          <div class="price">${p.price}</div>
        </a>
        <div class="card-cta">
          <button class="btn-red" type="button" onclick="addToCart('${p.id}')">${t.addCart}</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderProductPage() {
  const titleEl = document.getElementById("ppTitle");
  if (!titleEl) return;
  const params = new URLSearchParams(location.search);
  const p = PRODUCTS.find((x) => x.id === params.get("id")) || PRODUCTS[0];
  const t = I18N[lang];

  const mainImg = document.getElementById("ppImg");
  mainImg.src = p.img;
  mainImg.onerror = () => { mainImg.src = FALLBACK_IMG; };

  const thumbsEl = document.getElementById("ppThumbs");
  thumbsEl.innerHTML = (p.gallery || [p.img]).map((src) => `<img src="${src}" onclick="document.getElementById('ppImg').src='${src}'" />`).join("");

  titleEl.textContent = lang === "ar" ? p.nameAr : p.name;
  document.getElementById("ppPrice").textContent = p.price;
  const addBtn = document.getElementById("ppAddCart");
  addBtn.textContent = t.addCart;
  addBtn.onclick = () => addToCart(p.id);
  document.getElementById("ppWa").href = waLink(`Salam MOTO HASSAN, bghit: ${p.name}`);
}

const langBtn = document.getElementById("langBtn");
if (langBtn) {
  langBtn.onclick = () => {
    lang = lang === "fr" ? "ar" : "fr";
    localStorage.setItem("mh_lang", lang);
    applyLang();
    renderCatalog();
    renderProductPage();
    updateCartUI();
  };
}

const cartModal = document.getElementById("cartModal");
const backdrop = document.getElementById("backdrop");
const drawer = document.getElementById("drawer");
const cartFab = document.getElementById("cartFab");
if (cartFab && cartModal) cartFab.onclick = () => { cartModal.hidden = false; };
const closeCart = document.getElementById("closeCart");
if (closeCart && cartModal) closeCart.onclick = () => { cartModal.hidden = true; };

const menuBtn = document.getElementById("menuBtn");
if (menuBtn && drawer && backdrop) menuBtn.onclick = () => { drawer.hidden = false; backdrop.hidden = false; };
const closeMenu = document.getElementById("closeMenu");
if (closeMenu && drawer && backdrop) closeMenu.onclick = () => { drawer.hidden = true; backdrop.hidden = true; };
if (backdrop) backdrop.onclick = () => { if (drawer) drawer.hidden = true; backdrop.hidden = true; };

document.querySelectorAll("[data-cat]").forEach((el) => {
  el.onclick = () => {
    activeCat = el.dataset.cat;
    document.querySelectorAll(".cat-chip").forEach((c) => c.classList.toggle("active", c.dataset.cat === activeCat));
    if (drawer && backdrop) { drawer.hidden = true; backdrop.hidden = true; }
    renderCatalog();
  };
});

const searchInput = document.getElementById("searchInput");
if (searchInput) searchInput.oninput = (e) => { searchTerm = e.target.value; renderCatalog(); };

window.addToCart = addToCart;
window.changeQty = changeQty;

applyLang();
renderCatalog();
renderProductPage();
updateCartUI();
