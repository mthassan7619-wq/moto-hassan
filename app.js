const WA_NUMBER = "212600000000"; // بدّل برقم واتساب المحل
const SHEET_WEBHOOK_URL = ""; // حط هنا رابط Apps Script Web App (/exec) ملي تبغي تفعّلو

const FALLBACK_IMG = "https://placehold.co/600x600/f5f6f8/111111?text=MOTO+HASSAN";

const PRODUCTS = [
  {
    id: "p1",
    name: "Boîte vitesse NK 13D",
    cat: "moteur",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/1.jpeg",
    gallery: ["images/1.jpeg"],
    mode: "whatsapp"
  },
  {
    id: "p2",
    name: "Bloque-Disque Alarme LK 303",
    cat: "accessoires",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/2.jpeg",
    gallery: ["images/2.jpeg"],
    mode: "whatsapp"
  },
  {
    id: "p3",
    name: "Culbuteurs JWEB 200CC",
    cat: "moteur",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/3.jpeg",
    gallery: ["images/3.jpeg"],
    mode: "whatsapp"
  },
  {
    id: "p4",
    name: "Carters C50 DOCKER MAT",
    cat: "accessoires",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/4.jpeg",
    gallery: ["images/4.jpeg"],
    mode: "whatsapp"
  },
  {
    id: "p5",
    name: "Vilebrequin NAKATA NK824",
    cat: "moteur",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/5.jpeg",
    gallery: ["images/5.jpeg"],
    mode: "whatsapp"
  },
  {
    id: "p6",
    name: "Garde-boue arrière avec feu",
    cat: "accessoires",
    price: "Prix sur demande",
    oldPrice: "",
    badge: "",
    img: "images/6.jpeg",
    gallery: ["images/6.jpeg", "images/7.jpeg"],
    mode: "whatsapp"
  }
];

let activeCat = "all";
let searchTerm = "";

const catalogEl = document.getElementById("catalog");
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");
const productModal = document.getElementById("productModal");
const orderModal = document.getElementById("orderModal");
const orderForm = document.getElementById("orderForm");
const omSubmit = document.getElementById("omSubmit");

const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

function setDrawer(open) {
  drawer.hidden = !open;
  backdrop.hidden = !open;
}

function closeModals() {
  productModal.hidden = true;
  orderModal.hidden = true;
}

function resolveImg(src, el) {
  if (!src) {
    el.src = FALLBACK_IMG;
    return;
  }
  el.src = src;
  el.onerror = () => {
    if (src.endsWith(".jpeg")) {
      const jpgAlt = src.replace(/\.jpeg$/i, ".jpg");
      el.onerror = () => {
        el.onerror = null;
        el.src = FALLBACK_IMG;
      };
      el.src = jpgAlt;
    } else {
      el.onerror = null;
      el.src = FALLBACK_IMG;
    }
  };
}

function render() {
  const q = searchTerm.trim().toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (activeCat === "all" || p.cat === activeCat) &&
    (!q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q))
  );

  if (!list.length) {
    catalogEl.innerHTML = `<div class="empty">Aucun produit trouvé.</div>`;
    return;
  }

  catalogEl.innerHTML = list.map((p) => {
    const cta = p.mode === "buy_now"
      ? `<button class="btn-red" type="button" onclick="openOrder('${p.name.replace(/'/g, "\\'")}', 'retail')">Buy Now</button>`
      : `<a class="btn-wa" target="_blank" rel="noopener" href="${waLink("Salam MOTO HASSAN, bghit ncommandi mn catalogue: " + p.name)}">Commander WhatsApp</a>`;

    return `
      <article class="card" onclick="openProduct('${p.id}')">
        <div class="card-media">
          ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
          <img class="card-img" data-src="${p.img}" alt="${p.name}" />
        </div>
        <div class="brand-tag">MOTO HASSAN</div>
        <div class="title">${p.name}</div>
        <div class="price-row">
          <span class="price">${p.price || "Prix sur demande"}</span>
          ${p.oldPrice ? `<span class="old-price">${p.oldPrice}</span>` : ""}
        </div>
        <div class="card-cta" onclick="event.stopPropagation()">${cta}</div>
      </article>
    `;
  }).join("");

  catalogEl.querySelectorAll(".card-img").forEach((img) => resolveImg(img.dataset.src, img));
}

window.openProduct = (id) => {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;

  const mainImg = document.getElementById("pmImg");
  resolveImg(p.img, mainImg);

  const thumbs = (p.gallery && p.gallery.length ? p.gallery : [p.img]).slice(0, 3);
  const thumbsEl = document.getElementById("pmThumbs");
  thumbsEl.innerHTML = thumbs.map((src, i) => `<img data-idx="${i}" alt="" />`).join("");
  thumbsEl.querySelectorAll("img").forEach((img, i) => {
    resolveImg(thumbs[i], img);
    img.onclick = () => resolveImg(thumbs[i], mainImg);
  });

  document.getElementById("pmTitle").textContent = p.name;
  document.getElementById("pmPrice").textContent = p.price || "Prix sur demande";
  document.getElementById("pmOldPrice").textContent = p.oldPrice || "";

  const waBtn = `<a class="btn-wa" target="_blank" rel="noopener" href="${waLink("Salam MOTO HASSAN, bghit ma3loumat 3la: " + p.name)}">Commander WhatsApp</a>`;
  const buyBtn = p.mode === "buy_now"
    ? `<button class="btn-red" type="button" onclick="openOrder('${p.name.replace(/'/g, "\\'")}', 'retail')">Buy Now</button>`
    : "";

  document.getElementById("pmActions").innerHTML = buyBtn + waBtn;
  productModal.hidden = false;
};

window.openOrder = (productName, type = "retail") => {
  closeModals();
  document.getElementById("omTitle").textContent = type === "wholesale"
    ? "Demande Demi-gros / Gros"
    : `Buy Now — ${productName}`;
  document.getElementById("omProduct").value = productName;
  document.getElementById("omType").value = type;
  document.getElementById("omStatus").textContent = "";
  orderModal.hidden = false;
};

document.getElementById("wholesaleLink").addEventListener("click", (e) => {
  e.preventDefault();
  setDrawer(false);
  openOrder("Pack Demi-gros / Gros", "wholesale");
});

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("omStatus");
  const payload = {
    date: new Date().toISOString(),
    type: document.getElementById("omType").value,
    product: document.getElementById("omProduct").value,
    name: document.getElementById("omName").value.trim(),
    phone: document.getElementById("omPhone").value.trim(),
    city: document.getElementById("omCity").value.trim(),
    qty: document.getElementById("omQty").value
  };

  if (!SHEET_WEBHOOK_URL) {
    status.textContent = "Webhook Google Sheet مازال ما تحطش.";
    return;
  }

  omSubmit.disabled = true;
  status.textContent = "Envoi...";
  try {
    await fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    status.textContent = "Commande enregistrée.";
    e.target.reset();
  } catch {
    status.textContent = "Erreur d'envoi.";
  } finally {
    omSubmit.disabled = false;
  }
});

document.getElementById("menuBtn").onclick = () => setDrawer(true);
document.getElementById("closeMenu").onclick = () => setDrawer(false);
backdrop.onclick = () => { setDrawer(false); closeModals(); };
document.getElementById("closeProduct").onclick = () => productModal.hidden = true;
document.getElementById("closeOrder").onclick = () => orderModal.hidden = true;
document.getElementById("searchInput").oninput = (e) => { searchTerm = e.target.value; render(); };
drawer.querySelectorAll("[data-cat]").forEach((a) => {
  a.onclick = () => { activeCat = a.dataset.cat; setDrawer(false); render(); };
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setDrawer(false);
    closeModals();
  }
});

render();
