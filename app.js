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
});

function initConfig() {
  document.getElementById("store-name").textContent = storeConfig.name;
  document.getElementById("link-tg").href = storeConfig.tgChannel;
  document.getElementById("link-support").href = storeConfig.supportLink;
  document.getElementById("instruction-text").textContent = storeConfig.instructionText;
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
    const favIcon = isFav ? "♥" : "♡";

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
  const fallbackAvatar = "https://placeholder.com✦";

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

function addToCart(id) {
  const existing = cart.find(function (item) { return item.id === id; });
  if (existing) {
    existing.count += 1;
  } else {
    cart.push({ id: id, count: 1 });
  }
  saveCart();
  alert("Товар добавлен в корзину!");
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

  if (cart.length === 0) {
    container.innerHTML = '<div class="empty-state">Корзина пока пуста 🛍</div>';
    checkoutBox.classList.add("hidden");
    return;
  }

  checkoutBox.classList.remove("hidden");
  let total = 0;

  container.innerHTML = cart.map(function (item) {
    const product = products.find(function (p) { return p.id === item.id; });
    if (!product) return "";
    const sum = product.price * item.count;
    total += sum;

    return (
      '<div class="cart-item">' +
        '<div class="cart-item-info">' +
          '<h4>' + product.title + '</h4>' +
          '<div class="cart-item-meta">Автор: ' + getAuthorName(product.authorId) + ' • ' + product.price + ' ₽/шт.</div>' +
        '</div>' +
        '<div class="qty-controls">' +
          '<button class="qty-btn" onclick="changeQty(' + item.id + ', -1)">−</button>' +
          '<b>' + item.count + '</b>' +
          '<button class="qty-btn" onclick="changeQty(' + item.id + ', 1)">+</button>' +
        '</div>' +
      '</div>'
    );
  }).join("");

  document.getElementById("cart-total").textContent = total + " ₽";
}

function updateBadges() {
  document.getElementById("fav-badge").textContent = favorites.length;
  document.getElementById("nav-fav-count").textContent = favorites.length > 0 ? "(" + favorites.length + ")" : "";
  const totalCount = cart.reduce(function (sum, item) { return sum + item.count; }, 0);
  document.getElementById("cart-badge").textContent = totalCount;
  document.getElementById("nav-cart-count").textContent = totalCount > 0 ? "(" + totalCount + ")" : "";
}


function openProductModal(id) {
  const p = products.find(function (item) { return item.id === id; });
  if (!p) return;

  const fallbackImg = "https://placeholder.com";

  document.getElementById("product-modal-body").innerHTML =
    '<div class="card-img-wrap" style="margin-top: 10px;">' +
      '<img src="' + p.image + '" alt="' + p.title + '" onerror="this.src=\'' + fallbackImg + '\'">' +
      '<span class="fandom-tag">' + p.status + '</span>' +
    '</div>' +
    '<div class="card-author">' + getAuthorName(p.authorId) + ' • ' + p.fandom + '</div>' +
    '<h3 style="margin: 4px 0 8px; font-size: 20px;">' + p.title + '</h3>' +
    '<div class="card-price" style="font-size: 22px;">' + p.price + ' ₽</div>' +
    '<div style="font-size: 13px; color: #6b7280; margin-bottom: 10px;">' + 'Категория: ' + p.category + ' • Материал: ' + p.material + '' +
'' +
'' + p.description + '' +
'Добавить в корзину';
document.getElementById("product-modal").classList.remove("hidden");
}
function openInstruction() {
document.getElementById("dropdown-menu").classList.add("hidden");
document.getElementById("instruction-modal").classList.remove("hidden");
}
function closeModal(modalId) {
document.getElementById(modalId).classList.add("hidden");
}
function switchTab(tabName) {
document.querySelectorAll(".tab-content").forEach(function (el) {
el.classList.remove("active");
});
document.querySelectorAll(".nav-item").forEach(function (el) {
el.classList.remove("active");
});
document.getElementById("tab-" + tabName).classList.add("active");
const navBtn = document.querySelector('.nav-item[data-tab="' + tabName + '"]');
if (navBtn) navBtn.classList.add("active");
window.scrollTo({ top: 0, behavior: "smooth" });
}
function setupEventListeners() {
document.getElementById("menu-toggle").addEventListener("click", function () {
document.getElementById("dropdown-menu").classList.toggle("hidden");
});
document.querySelectorAll(".chip").forEach(function (chip) {
chip.addEventListener("click", function () {
document.querySelectorAll(".chip").forEach(function (c) {
c.classList.remove("active");
});
chip.classList.add("active");
document.getElementById("filter-category").value = chip.dataset.category;
applyFilters();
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
alert("Пожалуйста, укажите ваш @username в Telegram!");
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
if (TG_BOT_TOKEN === "ВСТАВЬТЕ_ТОКЕН_БОТА") {
alert("Тестовый режим (бот еще не подключен).\n\nВот так будет выглядеть заявка:\n\n" + message.replace(/<[^>]*>/g, ""));
cart = [];
saveCart();
return;
}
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
alert("Заявка успешно отправлена! Скоро мы напишем вам в Telegram ✦");
cart = [];
document.getElementById("tg-username").value = "";
document.getElementById("order-comment").value = "";
saveCart();
switchTab("catalog");
} else {
alert("Ошибка при отправке. Проверьте настройки бота или напишите в поддержку.");
}
} catch (err) {
alert("Ошибка сети. Попробуйте еще раз.");
}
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

function goToFaq() {
  document.getElementById("dropdown-menu").classList.add("hidden");
  switchTab("catalog");
  setTimeout(function () {
    const section = document.getElementById("faq-section");
    if (section) section.scrollIntoView({ behavior: "smooth" });
  }, 100);
}