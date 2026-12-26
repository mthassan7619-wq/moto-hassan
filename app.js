const WA_NUMBER = "212660540211";
const SHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzk10I2pt3RfJbyNZ0wDuqdka4Xw7dFBKZ09k9BFTMcnb9ZdPWewPMdSGDNwevaLY3P5A/exec";
const FALLBACK_IMG = "https://placehold.co/600x600/ffffff/111111?text=MOTO+HASSAN";

// mode: "form" => opens order modal + Google Sheet
// mode: "whatsapp" => direct WhatsApp link
const PRODUCTS = [
  { id: "p1", name: "BOIT VITESSE 13 D NK", nameAr: "علبة سرعات 13 D NK", cat: "moteur", price: "Prix sur demande", priceNum: 0, mode: "whatsapp", img: "images/1.jpeg", gallery: ["images/1.jpeg"] },
  { id: "p2", name: "GARDE BOU TROTT SANS SPISYAL", nameAr: "واقي خلفي بدون سبيسيال", cat: "accessoires", price: "Prix sur demande", priceNum: 0, mode: "whatsapp", img: "images/2.jpeg", gallery: ["images/2.jpeg"] },
  { id: "p3", name: "CULUBTEUR 200CC JEWB", nameAr: "روكرات 200CC JEWB", cat: "moteur", price: "Prix sur demande", priceNum: 0, mode: "form", img: "images/3.jpeg", gallery: ["images/3.jpeg"] },
  { id: "p4", name: "SYM 80", nameAr: "SYM 80", cat: "moteur", price: "Prix sur demande", priceNum: 0, mode: "whatsapp", img: "images/4.jpeg", gallery: ["images/4.jpeg"] },
  { id: "p5", name: "CARTRERTA C50 DOCKEFR", nameAr: "كارتر C50 DOCKER", cat: "accessoires", price: "Prix sur demande", priceNum: 0, mode: "form", img: "images/5.jpeg", gallery: ["images/5.jpeg"] },
  { id: "p6", name: "CULLASE 140", nameAr: "كيلاس 140", cat: "moteur", price: "Prix sur demande", priceNum: 0, mode: "whatsapp", img: "images/6.jpeg", gallery: ["images/6.jpeg"] }
];

const I18N = {
  fr: {
    langBtn: "AR",
    allProducts: "Tous les produits",
    orderFormBtn: "Commander (Form)",
    orderWaBtn: "Commander sur WhatsApp",
    addCart: "Ajouter au panier",
    remove: "Supprimer",
    totalPrefix: "Total: ",
    cartEmpty: "Votre panier est vide.",
    sentOk: "Commande enregistrée !",
    confirmWa: "Confirmer sur WhatsApp"
  },
  ar: {
    langBtn: "FR",
    allProducts: "جميع المنتجات",
    orderFormBtn: "اطلب عبر النموذج",
    orderWaBtn: "اطلب عبر واتساب",
    addCart: "أضف إلى السلة",
    remove: "حذف",
    totalPrefix: "المجموع: ",
    cartEmpty: "السلة فارغة.",
    sentOk: "تم تسجيل الطلب!",
    confirmWa: "تأكيد عبر واتساب"
  }
};

let lang = localStorage.getItem("mh_lang") || "fr";
let activeCat = "all";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("mh_cart") || "[]");
let pendingOrderName = "";
let pendingOrderType = "ads_form";

function waLink(text) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

function toggleDrawer(open) {
  const drawer = document.getElementById("cartDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  if (drawer) drawer.classList.toggle("open", open);
  if (backdrop) backdrop.classList.toggle("open", open);
}

function saveCart() {
  localStorage.setItem("mh_cart", JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: prod.id, qty: 1 });
  saveCart();
  toggleDrawer(true);
}

function changeQty(productId, delta) {
  const idx = cart.findIndex((item) => item.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function openOrderModal(productName, type = "ads_form") {
  pendingOrderName = productName || "";
  pendingOrderType = type;
  const modal = document.getElementById("orderModal");
  const titleEl = document.getElementById("omProduct");
  const statusEl = document.getElementById("omStatus");
  const confirmWrap = document.getElementById("omConfirmWrap");
  if (titleEl) titleEl.textContent = pendingOrderName;
  if (statusEl) statusEl.textContent = "";
  if (confirmWrap) confirmWrap.innerHTML = "";
  if (modal) modal.classList.add("open");
}

function closeOrderModal() {
  const modal = document.getElementById("orderModal");
  if (modal) modal.classList.remove("open");
}

function openOrderFromBtn(el, type = "ads_form") {
  const name = decodeURIComponent((el && el.dataset && el.dataset.prod) || "");
  openOrderModal(name, type);
}

function buildActionHtml(p) {
  const t = I18N[lang] || I18N.fr;
  const mode = String(p.mode || "form").trim().toLowerCase();
  const waHref = waLink(`Salam MOTO HASSAN, bghit: ${p.name}`);

  const primaryBtn = mode === "whatsapp"
    ? `<a class="btn-wa" target="_blank" rel="noopener" href="${waHref}">${t.orderWaBtn}</a>`
    : `<button class="btn-red" type="button" data-prod="${encodeURIComponent(p.name)}" onclick="openOrderFromBtn(this, 'ads_form')">${t.orderFormBtn}</button>`;

  const cartBtn = `<button class="btn-cart" type="button" onclick="addToCart('${p.id}')">${t.addCart}</button>`;
  return `${primaryBtn}${cartBtn}`;
}

function renderCatalog() {
  const catalogEl = document.getElementById("catalog");
  if (!catalogEl) return;

  const t = I18N[lang] || I18N.fr;
  const q = searchTerm.trim().toLowerCase();

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCat === "all" || p.cat === activeCat;
    const matchQuery = !q ||
      p.name.toLowerCase().includes(q) ||
      (p.nameAr && p.nameAr.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  catalogEl.innerHTML = filtered.map((p) => {
    const title = lang === "ar" && p.nameAr ? p.nameAr : p.name;
    const imgSrc = p.img || FALLBACK_IMG;
    return `
      <article class="card">
        <a class="card-media" href="product.html?id=${encodeURIComponent(p.id)}">
          <img class="card-img" src="${imgSrc}" alt="${title}" onerror="this.src='${FALLBACK_IMG}'" />
        </a>
        <div class="card-body">
          <h3 class="card-title">${title}</h3>
          <div class="card-price">${p.price}</div>
          <div class="card-actions">${buildActionHtml(p)}</div>
        </div>
      </article>
    `;
  }).join("");

  const allBtn = document.getElementById("allProductsBtn");
  if (allBtn) allBtn.textContent = t.allProducts;
}

function renderProductPage() {
  const wrap = document.getElementById("productDetail");
  if (!wrap) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const p = PRODUCTS.find((item) => item.id === id) || PRODUCTS[0];
  if (!p) return;

  const title = lang === "ar" && p.nameAr ? p.nameAr : p.name;
  const gallery = Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.img || FALLBACK_IMG];

  wrap.innerHTML = `
    <div class="pp-gallery">
      <img class="pp-img" src="${gallery[0]}" alt="${title}" onerror="this.src='${FALLBACK_IMG}'" />
    </div>
    <div class="pp-info">
      <h1>${title}</h1>
      <div class="pp-price">${p.price}</div>
      <div class="pp-actions">${buildActionHtml(p)}</div>
    </div>
  `;
}

function updateCartUI() {
  const t = I18N[lang] || I18N.fr;
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  const countEl = document.getElementById("cartCount");
  const waBtn = document.getElementById("cartWaBtn");

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  if (countEl) countEl.textContent = String(totalQty);

  if (!itemsEl) return;
  if (!cart.length) {
    itemsEl.innerHTML = `<p>${t.cartEmpty}</p>`;
    if (totalEl) totalEl.textContent = "";
    if (waBtn) waBtn.href = waLink("Salam MOTO HASSAN");
    return;
  }

  let totalDh = 0;
  const lines = [];

  itemsEl.innerHTML = cart.map((item) => {
    const p = PRODUCTS.find((prod) => prod.id === item.id);
    if (!p) return "";
    const title = lang === "ar" && p.nameAr ? p.nameAr : p.name;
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

function bindEvents() {
  const langBtn = document.getElementById("langBtn");
  if (langBtn) {
    langBtn.onclick = () => {
      lang = lang === "fr" ? "ar" : "fr";
      localStorage.setItem("mh_lang", lang);
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      langBtn.textContent = I18N[lang].langBtn;
      renderCatalog();
      renderProductPage();
      updateCartUI();
    };
    langBtn.textContent = (I18N[lang] || I18N.fr).langBtn;
  }

  document.getElementById("cartToggleBtn")?.addEventListener("click", () => toggleDrawer(true));
  document.getElementById("cartCloseBtn")?.addEventListener("click", () => toggleDrawer(false));
  document.getElementById("drawerBackdrop")?.addEventListener("click", () => toggleDrawer(false));

  document.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat || "all";
      document.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
      renderCatalog();
    });
  });

  document.getElementById("searchInput")?.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    renderCatalog();
  });

  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    orderForm.onsubmit = async (e) => {
      e.preventDefault();
      const t = I18N[lang] || I18N.fr;
      const name = document.getElementById("omName")?.value.trim() || "";
      const phone = document.getElementById("omPhone")?.value.trim() || "";
      const city = document.getElementById("omCity")?.value.trim() || "";
      const statusEl = document.getElementById("omStatus");
      const confirmWrap = document.getElementById("omConfirmWrap");

      const payload = {
        product: pendingOrderName,
        type: pendingOrderType,
        name,
        phone,
        city,
        source: window.location.href
      };

      try {
        await fetch(SHEET_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (_) {}

      if (statusEl) statusEl.textContent = t.sentOk;
      if (confirmWrap) {
        const msg = `Salam MOTO HASSAN, commande: ${pendingOrderName} | Nom: ${name} | Tel: ${phone} | Ville: ${city}`;
        confirmWrap.innerHTML = `<a class="btn-wa" target="_blank" rel="noopener" href="${waLink(msg)}">${t.confirmWa}</a>`;
      }
    };
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  bindEvents();
  renderCatalog();
  renderProductPage();
  updateCartUI();
});

window.addToCart = addToCart;
window.changeQty = changeQty;
window.openOrderModal = openOrderModal;
window.closeOrderModal = closeOrderModal;
window.openOrderFromBtn = openOrderFromBtn;
