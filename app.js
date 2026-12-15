const TG_BOT_TOKEN = "9039429467:AAHMsE_Vg_5eIemda1OjkaFgMC5MMENeYxs";
const TG_CHAT_ID = "7813898392";

let cart = JSON.parse(localStorage.getItem("mcyt_cart")) || [];
let favorites = JSON.parse(localStorage.getItem("mcyt_favs")) || [];

document.addEventListener("DOMContentLoaded", function () {
  initConfig();
  initFilters();
  renderProducts(products, "products-grid");
  renderAuthors();
  renderFaq();
  renderFavorites();
  renderCart();
  updateBadges();
  setupEventListeners();
  checkUrlItem();
});

function checkUrlItem() {
  const params = new URLSearchParams(window.location.search);
  const itemId = parseInt(params.get("item"), 10);
  if (itemId && products.some(function (p) { return p.id === itemId; })) {
    setTimeout(function () {
      openProductModal(itemId);
    }, 150);
  }
}

function initConfig() {
  document.getElementById("store-name").textContent = storeConfig.name;
  document.getElementById("link-tg").href = storeConfig.tgChannel;
  document.getElementById("link-support").href = storeConfig.supportLink;
  if (document.getElementById("instruction-text")) {
    document.getElementById("instruction-text").textContent = storeConfig.instructionText;
  }
}

function initFilters() {
  const authorSelect = document.getElementById("filter-author");
  authors.forEach(function (a) {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = a.name;
    authorSelect.appendChild(opt);
  });

  const fandoms = Array.from(new Set(products.map(function (p) { return p.fandom; })));
  const fandomSelect = document.getElementById("filter-fandom");
  fandoms.forEach(function (f) {
    const opt = document.createElement("option");
    opt.value = f;
    opt.textContent = f;
    fandomSelect.appendChild(opt);
  });

  const categories = Array.from(new Set(products.map(function (p) { return p.category; })));
  const catSelect = document.getElementById("filter-category");
  categories.forEach(function (c) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    catSelect.appendChild(opt);
  });

  const materials = Array.from(new Set(products.map(function (p) { return p.material; })));
  const matSelect = document.getElementById("filter-material");
  materials.forEach(function (m) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    matSelect.appendChild(opt);
  });
}

function getAuthorName(authorId) {
  const author = authors.find(function (a) { return a.id === authorId; });
  return author ? author.name : "Автор";
}

function renderProducts(list, containerId) {
  const grid = document.getElementById(containerId);
  if (containerId === "products-grid") {
    document.getElementById("products-count").textContent = list.length;
  }

  if (list.length === 0) {
    grid.innerHTML = '<div class="empty-state">Ничего не найдено. Попробуйте изменить фильтры</div>';
    return;
  }

  const fallbackImg = "https://placeholder.com";

  grid.innerHTML = list.map(function (item) {
    const isFav = favorites.indexOf(item.id) !== -1;
    const favClass = isFav ? "fav-btn active" : "fav-btn";
    const favIcon = isFav ? "💚" : "🤍";

    return (
      '<div class="product-card">' +
        '<div>' +
          '<div class="card-img-wrap" onclick="openProductModal(' + item.id + ')">' +
            '<img src="' + item.image + '" alt="' + item.title + '" onerror="this.src=\'' + fallbackImg + '\'">' +
            '<span class="fandom-tag">' + item.fandom + '</span>' +
            '<button class="' + favClass + '" onclick="event.stopPropagation(); toggleFavorite(' + item.id + ')">' + favIcon + '</button>' +
          '</div>' +
          '<div class="card-author">' + getAuthorName(item.authorId) + '</div>' +
          '<div class="card-title" onclick="openProductModal(' + item.id + ')">' + item.title + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="card-price">' + item.price + ' ₽</div>' +
          '<div class="card-actions">' +
            '<button class="btn btn-primary" onclick="addToCart(' + item.id + ')">В корзину</button>' +
            '<button class="btn btn-outline" onclick="openProductModal(' + item.id + ')">Подробнее</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join("");
}

function applyFilters() {
  const search = document.getElementById("search-input").value.toLowerCase().trim();
  const author = document.getElementById("filter-author").value;
  const fandom = document.getElementById("filter-fandom").value;
  const category = document.getElementById("filter-category").value;
  const material = document.getElementById("filter-material").value;
  const sort = document.getElementById("sort-price").value;

  let filtered = products.filter(function (p) {
    const authorName = getAuthorName(p.authorId).toLowerCase();
    const matchSearch = !search ||
      p.title.toLowerCase().indexOf(search) !== -1 ||
      p.fandom.toLowerCase().indexOf(search) !== -1 ||
      authorName.indexOf(search) !== -1;

    const matchAuthor = author === "all" || p.authorId === author;
    const matchFandom = fandom === "all" || p.fandom === fandom;
    const matchCategory = category === "all" || p.category === category;
    const matchMaterial = material === "all" || p.material === material;

    return matchSearch && matchAuthor && matchFandom && matchCategory && matchMaterial;
  });

  if (sort === "asc") {
    filtered.sort(function (a, b) { return a.price - b.price; });
  }
  if (sort === "desc") {
    filtered.sort(function (a, b) { return b.price - a.price; });
  }

  renderProducts(filtered, "products-grid");
}

function renderAuthors() {
  const container = document.getElementById("authors-list");
  const fallbackAvatar = "https://placeholder.com🎨";

  container.innerHTML = authors.map(function (a) {
    return (
      '<div class="author-card">' +
        '<img class="author-avatar" src="' + a.avatar + '" alt="' + a.name + '" onerror="this.src=\'' + fallbackAvatar + '\'">' +
        '<div class="author-info">' +
          '<h3>' + a.name + '</h3>' +
          '<p>' + a.bio + '</p>' +
          '<div class="author-links">' +
            '<button class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;" onclick="filterByAuthor(\'' + a.id + '\')">Работы автора</button>' +
            '<a href="' + a.tg + '" target="_blank" class="btn btn-outline" style="padding: 6px 12px; font-size: 12px;">ТГК автора</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join("");
}

function filterByAuthor(authorId) {
  switchTab("catalog");
  document.getElementById("filter-author").value = authorId;
  applyFilters();
}

function renderFaq() {
  const container = document.getElementById("faq-list");
  if (!container || typeof faqList === "undefined") return;

  container.innerHTML = faqList.map(function (item, idx) {
    return (
      '<div class="faq-item" id="faq-' + idx + '">' +
        '<button class="faq-question" onclick="toggleFaq(' + idx + ')">' +
          '<span>' + item.question + '</span>' +
          '<span class="faq-arrow">▼</span>' +
        '</button>' +
        '<div class="faq-answer">' + item.answer + '</div>' +
      '</div>'
    );
  }).join("");
}

function toggleFaq(idx) {
  const el = document.getElementById("faq-" + idx);
  if (el) el.classList.toggle("open");
}

function toggleMenu() {
  const menu = document.getElementById("dropdown-menu");
  if (menu) menu.classList.toggle("hidden");
}

function goToFaq() {
  const menu = document.getElementById("dropdown-menu");
  if (menu) menu.classList.add("hidden");

  const isCatalogActive = document.getElementById("tab-catalog").classList.contains("active");
  if (!isCatalogActive) {
    document.querySelectorAll(".tab-content").forEach(function (el) { el.classList.remove("active"); });
    document.querySelectorAll(".nav-item").forEach(function (el) { el.classList.remove("active"); });
    document.getElementById("tab-catalog").classList.add("active");
    const navBtn = document.querySelector('.nav-item[data-tab="catalog"]');
    if (navBtn) navBtn.classList.add("active");
  }

  setTimeout(function () {
    const section = document.getElementById("faq-section");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 50);
}

function toggleFavorite(id) {
  if (favorites.indexOf(id) !== -1) {
    favorites = favorites.filter(function (favId) { return favId !== id; });
  } else {
    favorites.push(id);
  }
  localStorage.setItem("mcyt_favs", JSON.stringify(favorites));
  applyFilters();
  renderFavorites();
  updateBadges();
}

function renderFavorites() {
  const favProducts = products.filter(function (p) { return favorites.indexOf(p.id) !== -1; });
  renderProducts(favProducts, "favorites-grid");
}

let toastTimer;
function showToast(text, isError) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.className = isError ? "toast error" : "toast";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.add("hidden");
  }, 2800);
}

function addToCart(id) {
  const existing = cart.find(function (item) { return item.id === id; });
  if (existing) {
    existing.count += 1;
  } else {
    cart.push({ id: id, count: 1 });
  }
  saveCart();
  showToast("Товар добавлен в корзину");
}

function changeQty(id, delta) {
  const item = cart.find(function (i) { return i.id === id; });
  if (!item) return;
  item.count += delta;
  if (item.count <= 0) {
    cart = cart.filter(function (i) { return i.id !== id; });
  }
  saveCart();
}

function saveCart() {
  localStorage.setItem("mcyt_cart", JSON.stringify(cart));
  renderCart();
  updateBadges();
}
function renderCart() {
  const container = document.getElementById("cart-items-container");
  const checkoutBox = document.getElementById("checkout-box");
  container.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Корзина пока пуста 🛍";
    container.appendChild(empty);
    checkoutBox.classList.add("hidden");
    return;
  }

  checkoutBox.classList.remove("hidden");
  let total = 0;

  cart.forEach(function (item) {
    const product = products.find(function (p) { return p.id === item.id; });
    if (!product) return;
    total += product.price * item.count;

    const row = document.createElement("div");
    row.className = "cart-item";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const title = document.createElement("h4");
    title.textContent = product.title;

    const meta = document.createElement("div");
    meta.className = "cart-item-meta";
    meta.textContent = "Автор: " + getAuthorName(product.authorId) + " • " + product.price + " ₽/шт.";

    info.appendChild(title);
    info.appendChild(meta);

    const controls = document.createElement("div");
    controls.className = "qty-controls";

    const btnMinus = document.createElement("button");
    btnMinus.className = "qty-btn";
    btnMinus.textContent = "−";
    btnMinus.onclick = function () { changeQty(item.id, -1); };

    const countEl = document.createElement("b");
    countEl.textContent = item.count;

    const btnPlus = document.createElement("button");
    btnPlus.className = "qty-btn";
    btnPlus.textContent = "+";
    btnPlus.onclick = function () { changeQty(item.id, 1); };

    controls.appendChild(btnMinus);
    controls.appendChild(countEl);
    controls.appendChild(btnPlus);

    row.appendChild(info);
    row.appendChild(controls);
    container.appendChild(row);
  });

  document.getElementById("cart-total").textContent = total + " ₽";
}
function updateBadges() {
document.getElementById("fav-badge").textContent = favorites.length;
const navFav = document.getElementById("nav-fav-count");
if (navFav) navFav.textContent = favorites.length > 0 ? "(" + favorites.length + ")" : "";
const totalCount = cart.reduce(function (sum, item) { return sum + item.count; }, 0);
document.getElementById("cart-badge").textContent = totalCount;
document.getElementById("nav-cart-count").textContent = totalCount > 0 ? "(" + totalCount + ")" : "";
}
function openProductModal(id) {
  const p = products.find(function (item) { return item.id === id; });
  if (!p) return;

  const body = document.getElementById("product-modal-body");
  body.innerHTML = "";

  const imgWrap = document.createElement("div");
  imgWrap.className = "card-img-wrap holo-card";
  imgWrap.style.marginTop = "10px";

  const img = document.createElement("img");
  img.src = p.image;
  img.alt = p.title;
  img.onerror = function () {
    this.src = "https://placeholder.com";
  };

  const tag = document.createElement("span");
  tag.className = "fandom-tag";
  tag.textContent = p.status;

  // Слой голографического блика и стартовый перелив
  const glare = document.createElement("div");
  glare.className = "holo-glare";

  const autoShine = document.createElement("div");
  autoShine.className = "holo-auto-shine";

  imgWrap.appendChild(img);
  imgWrap.appendChild(tag);
  imgWrap.appendChild(glare);
  imgWrap.appendChild(autoShine);

  // Логика 3D-наклона и движения блика по пальцу / мышке
  function handleMove(clientX, clientY) {
    const rect = imgWrap.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const percentX = (x / rect.width) * 100;
    const percentY = (y / rect.height) * 100;

    const rotateY = ((x / rect.width) - 0.5) * 18;
    const rotateX = (0.5 - (y / rect.height)) * 18;

    imgWrap.style.transform = "rotateX(" + rotateX.toFixed(1) + "deg) rotateY(" + rotateY.toFixed(1) + "deg) scale(1.02)";
    glare.style.setProperty("--mx", percentX.toFixed(1) + "%");
    glare.style.setProperty("--my", percentY.toFixed(1) + "%");
    glare.style.opacity = "1";
  }

  function resetHolo() {
    imgWrap.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    glare.style.opacity = "0";
  }

  imgWrap.addEventListener("mousemove", function (e) {
    handleMove(e.clientX, e.clientY);
  });
  imgWrap.addEventListener("mouseleave", resetHolo);

  imgWrap.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  imgWrap.addEventListener("touchend", resetHolo);

  const authorEl = document.createElement("div");
  authorEl.className = "card-author";
  authorEl.textContent = getAuthorName(p.authorId) + " • " + p.fandom;

  const titleEl = document.createElement("h3");
  titleEl.style.cssText = "margin: 4px 0 8px; font-size: 20px; color: #ffffff;";
  titleEl.textContent = p.title;

  const priceEl = document.createElement("div");
  priceEl.className = "card-price";
  priceEl.style.cssText = "font-size: 22px; color: #22c55e;";
  priceEl.textContent = p.price + " ₽";

  const metaEl = document.createElement("div");
  metaEl.style.cssText = "font-size: 13px; color: #9ca3af; margin-bottom: 10px;";
  metaEl.textContent = "Категория: " + p.category + " • Материал: " + p.material;

  const descEl = document.createElement("p");
  descEl.className = "modal-text";
  descEl.textContent = p.description;

  const actionsRow = document.createElement("div");
  actionsRow.style.cssText = "display: flex; gap: 10px; align-items: center;";

  const addBtn = document.createElement("button");
  addBtn.className = "btn btn-primary";
  addBtn.style.cssText = "flex: 1; padding: 13px; font-size: 15px;";
  addBtn.textContent = "Добавить в корзину";
  addBtn.onclick = function () {
    addToCart(p.id);
    closeModal("product-modal");
  };

  const shareBtn = document.createElement("button");
  shareBtn.className = "btn btn-outline";
  shareBtn.style.cssText = "padding: 13px 16px; font-size: 16px; flex-shrink: 0;";
  shareBtn.title = "Поделиться товаром";
  shareBtn.textContent = "🔗";
  shareBtn.onclick = function () {
    shareProduct(p);
  };

  actionsRow.appendChild(addBtn);
  actionsRow.appendChild(shareBtn);

  body.appendChild(imgWrap);
  body.appendChild(authorEl);
  body.appendChild(titleEl);
  body.appendChild(priceEl);
  body.appendChild(metaEl);
  body.appendChild(descEl);
  body.appendChild(actionsRow);

  document.getElementById("product-modal").classList.remove("hidden");
}
function shareProduct(product) {
  const baseUrl = window.location.origin + window.location.pathname;
  const shareUrl = baseUrl + "?item=" + product.id;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(function () {
      showToast("Ссылка на «" + product.title + "» скопирована 🔗");
    }).catch(function () {
      fallbackCopy(shareUrl, product.title);
    });
  } else {
    fallbackCopy(shareUrl, product.title);
  }
}

function fallbackCopy(text, title) {
  const tempInput = document.createElement("input");
  tempInput.value = text;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand("copy");
  document.body.removeChild(tempInput);
  showToast("Ссылка на «" + title + "» скопирована 🔗");
}
function closeModal(modalId) {
document.getElementById(modalId).classList.add("hidden");
}
const tabOrder = ["catalog", "authors", "favorites", "cart"];
let currentTab = "catalog";

function switchTab(tabName) {
  if (tabName === currentTab) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const oldIndex = tabOrder.indexOf(currentTab);
  const newIndex = tabOrder.indexOf(tabName);
  const directionClass = newIndex >= oldIndex ? "slide-right" : "slide-left";
  currentTab = tabName;

  document.querySelectorAll(".tab-content").forEach(function (el) {
    el.classList.remove("active", "slide-right", "slide-left");
  });
  document.querySelectorAll(".nav-item").forEach(function (el) {
    el.classList.remove("active");
  });

  const nextTab = document.getElementById("tab-" + tabName);
  if (nextTab) {
    nextTab.classList.add("active", directionClass);
  }

  const navBtn = document.querySelector('.nav-item[data-tab="' + tabName + '"]');
  if (navBtn) navBtn.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}
function setupEventListeners() {
document.querySelectorAll(".chip").forEach(function (chip) {
chip.addEventListener("click", function () {
document.querySelectorAll(".chip").forEach(function (c) {
c.classList.remove("active");
});
chip.classList.add("active");
document.getElementById("filter-category").value = chip.dataset.category;
applyFilters();
const catalogHeader = document.querySelector("#tab-catalog .section-header");
if (catalogHeader) {
catalogHeader.scrollIntoView({ behavior: "smooth", block: "start" });
}
});
});
document.getElementById("search-btn").addEventListener("click", applyFilters);
document.getElementById("search-input").addEventListener("input", applyFilters);
["filter-author", "filter-fandom", "filter-category", "filter-material", "sort-price"].forEach(function (id) {
document.getElementById(id).addEventListener("change", applyFilters);
});
document.getElementById("reset-filters").addEventListener("click", function () {
document.getElementById("search-input").value = "";
["filter-author", "filter-fandom", "filter-category", "filter-material"].forEach(function (id) {
document.getElementById(id).value = "all";
});
document.getElementById("sort-price").value = "default";
document.querySelectorAll(".chip").forEach(function (c) {
c.classList.remove("active");
});
document.querySelector('.chip[data-category="all"]').classList.add("active");
applyFilters();
});
document.getElementById("submit-order-btn").addEventListener("click", sendOrder);
}
async function sendOrder() {
let username = document.getElementById("tg-username").value.trim();
const comment = document.getElementById("order-comment").value.trim();
if (!username) {
showToast("Укажите ваш @username в Telegram!", true);
return;
}
if (username.charAt(0) !== "@") {
username = "@" + username;
}
const date = new Date().toLocaleString("ru-RU");
let total = 0;
const itemsText = cart.map(function (item, idx) {
const p = products.find(function (prod) { return prod.id === item.id; });
const sum = p.price * item.count;
total += sum;
return (idx + 1) + ". " + p.title + " (" + getAuthorName(p.authorId) + ") — " + item.count + " шт. × " + p.price + " ₽ = " + sum + " ₽";
}).join("\n");
let message = "🛍 Новый заказ в MCYT.store!\n" +
"📅 Дата: " + date + "\n" +
"👤 Покупатель: " + username + "\n";
if (comment) {
message += "💬 Комментарий: " + comment + "\n";
}
message += "\nСостав заказа:\n" + itemsText + "\n\n💰 Итого: " + total + " ₽";
const apiUrl = "https://" + "api.telegram.org/bot" + TG_BOT_TOKEN + "/sendMessage";
try {
const res = await fetch(apiUrl, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
chat_id: TG_CHAT_ID,
text: message,
parse_mode: "HTML"
})
});
if (res.ok) {
showToast("Заявка отправлена! Скоро напишем в Telegram ");
cart = [];
document.getElementById("tg-username").value = "";
document.getElementById("order-comment").value = "";
saveCart();
switchTab("catalog");
} else {
showToast("Ошибка при отправке. Напишите в поддержку.", true);
}
} catch (err) {
showToast("Ошибка сети. Попробуйте еще раз.");
}
}
