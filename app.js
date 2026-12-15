// === НАСТРОЙКИ TELEGRAM И SUPABASE ===
const TG_BOT_TOKEN = "9039429467:AAHMsE_Vg_5eIemda1OjkaFgMC5MMENeYxs";
const TG_CHAT_ID = "7813898392";

const SUPABASE_URL = "https://" + "momorpbzfcafsaxomcuk.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vbW9ycGJ6ZmNhZnNheG9tY3VrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMTYwNTIsImV4cCI6MjExMjg5MjA1Mn0.W18S02KNfMxtmYf7wpKLSnkvqDCaCOBb4J1CqIooOk4";
const ADMIN_EMAIL = "kaganoyoisoma@gmail.com";

let sbClient = null;
function getSupabase() {
  if (!sbClient && window.supabase) {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
  return sbClient;
}

let currentUser = null;
let authMode = "login";

let cart = JSON.parse(localStorage.getItem("mcyt_cart")) || new Array();
let favorites = JSON.parse(localStorage.getItem("mcyt_favs")) || new Array();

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
  setTimeout(initAuth, 300);
});

function initConfig() {
  document.getElementById("store-name").textContent = storeConfig.name;
  document.getElementById("link-tg").href = storeConfig.tgChannel;
  document.getElementById("link-support").href = storeConfig.supportLink;
}

function checkUrlItem() {
  const params = new URLSearchParams(window.location.search);
  const itemId = parseInt(params.get("item"), 10);
  if (itemId && products.some(function (p) { return p.id === itemId; })) {
    setTimeout(function () {
      openProductModal(itemId);
    }, 150);
  }
}

async function initAuth() {
  const client = getSupabase();
  if (!client) return;
  const res = await client.auth.getSession();
  if (res.data && res.data.session) {
    currentUser = res.data.session.user;
    updateProfileUI();
  }
}

function setAuthMode(mode) {
  authMode = mode;
  document.getElementById("btn-mode-login").classList.toggle("active", mode === "login");
  document.getElementById("btn-mode-register").classList.toggle("active", mode === "register");
  document.getElementById("auth-tg-group").classList.toggle("hidden", mode === "login");
  document.getElementById("auth-submit-btn").textContent = mode === "login" ? "Войти в аккаунт" : "Зарегистрироваться";
}

async function handleAuthSubmit() {
  const client = getSupabase();
  if (!client) {
    showToast("Ошибка подключения базы данных. Обновите страницу.", true);
    return;
  }

  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value.trim();
  let tg = document.getElementById("auth-tg").value.trim();

  if (!email || !password) {
    showToast("Введите Email и пароль!", true);
    return;
  }

  if (authMode === "register") {
    if (!tg) {
      showToast("Укажите ваш @username в Telegram!", true);
      return;
    }
    if (tg.charAt(0) !== "@") tg = "@" + tg;

    const res = await client.auth.signUp({
      email: email,
      password: password,
      options: { data: { tg_username: tg } }
    });

    if (res.error) {
      showToast("Ошибка: " + res.error.message, true);
      return;
    }

    currentUser = res.data.user;
    showToast("Аккаунт успешно создан ");
    updateProfileUI();
  } else {
    const res = await client.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (res.error) {
      showToast("Неверный Email или пароль", true);
      return;
    }

    currentUser = res.data.user;
    showToast("Вы вошли в аккаунт ");
    updateProfileUI();
  }
}

async function logoutUser() {
  const client = getSupabase();
  if (client) await client.auth.signOut();
  currentUser = null;
  updateProfileUI();
  showToast("Вы вышли из аккаунта");
}

function updateProfileUI() {
  const authSection = document.getElementById("auth-section");
  const dashboard = document.getElementById("user-dashboard");
  const navLabel = document.getElementById("nav-profile-label");
  const cartHint = document.getElementById("auth-cart-hint");

  if (currentUser) {
    authSection.classList.add("hidden");
    dashboard.classList.remove("hidden");
    if (cartHint) cartHint.classList.add("hidden");

    const isAdmin = currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    const userTg = (currentUser.user_metadata && currentUser.user_metadata.tg_username) || "";

    document.getElementById("profile-email").textContent = currentUser.email + (isAdmin ? " (Админ 👑)" : "");
    document.getElementById("profile-tg").textContent = userTg || "Telegram не указан";
    document.getElementById("orders-section-title").textContent = isAdmin ? "Все заказы магазина 👑" : "Мои заказы 📦";
    navLabel.textContent = isAdmin ? "Админка" : "Кабинет";

    if (userTg && !document.getElementById("tg-username").value) {
      document.getElementById("tg-username").value = userTg;
    }

    loadOrders();
  } else {
    authSection.classList.remove("hidden");
    dashboard.classList.add("hidden");
    if (cartHint) cartHint.classList.remove("hidden");
    navLabel.textContent = "Профиль";
  }
}

async function loadOrders() {
  const client = getSupabase();
  if (!client || !currentUser) return;
  const container = document.getElementById("orders-list-container");
  container.innerHTML = "";

  const loadingEl = document.createElement("div");
  loadingEl.className = "empty-state";
  loadingEl.textContent = "Загрузка заказов...";
  container.appendChild(loadingEl);

  const res = await client
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  container.innerHTML = "";

  if (res.error) {
    const errEl = document.createElement("div");
    errEl.className = "empty-state";
    errEl.textContent = "Ошибка базы: " + res.error.message;
    container.appendChild(errEl);
    return;
  }

  const orders = res.data;
  if (!orders || orders.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "empty-state";
    emptyEl.textContent = "Заказов пока нет 📦";
    container.appendChild(emptyEl);
    return;
  }

  const isAdmin = currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  orders.forEach(function (order) {
    const card = document.createElement("div");
    card.className = "order-card";

    const header = document.createElement("div");
    header.className = "order-header";

    const dateSpan = document.createElement("span");
    dateSpan.className = "order-date";
    dateSpan.textContent = "Заказ №" + order.id + " • " + new Date(order.created_at).toLocaleString("ru-RU");

    const statusBadge = document.createElement("span");
    statusBadge.className = "order-status";
    statusBadge.textContent = order.status;

    header.appendChild(dateSpan);
    header.appendChild(statusBadge);

    const itemsDiv = document.createElement("div");
    itemsDiv.className = "order-items-list";
    const itemsArr = Array.isArray(order.items) ? order.items : new Array();

    itemsArr.forEach(function (it) {
      const line = document.createElement("div");
      line.textContent = "• " + it.title + " (" + it.count + " шт.) — " + (it.price * it.count) + " ₽";
      itemsDiv.appendChild(line);
    });

    if (isAdmin) {
      const buyerLine = document.createElement("div");
      buyerLine.style.color = "#22c55e";
      buyerLine.textContent = "Покупатель: " + order.tg_username;
      itemsDiv.appendChild(buyerLine);
    }
    if (order.comment) {
      const commLine = document.createElement("div");
      commLine.style.color = "#9ca3af";
      commLine.textContent = "Комментарий: " + order.comment;
      itemsDiv.appendChild(commLine);
    }
    if (order.track_number) {
      const trackLine = document.createElement("div");
      trackLine.style.cssText = "color: #4ade80; font-weight: bold;";
      trackLine.textContent = "Трек-номер: " + order.track_number;
      itemsDiv.appendChild(trackLine);
    }

    const footer = document.createElement("div");
    footer.className = "order-footer";

    const lbl = document.createElement("span");
    lbl.textContent = "Итого:";
    const sumVal = document.createElement("span");
    sumVal.style.color = "#22c55e";
    sumVal.textContent = order.total + " ₽";

    footer.appendChild(lbl);
    footer.appendChild(sumVal);

    card.appendChild(header);
    card.appendChild(itemsDiv);
    card.appendChild(footer);

    if (isAdmin) {
      const adminBox = document.createElement("div");
      adminBox.className = "admin-controls";

      const row = document.createElement("div");
      row.className = "admin-row";

      const statusSelect = document.createElement("select");
      const statuses = new Array("Ожидает подтверждения", "Принято", "Оплачено", "В печати", "Отправлено", "Отменено");
      statuses.forEach(function (st) {
        const opt = document.createElement("option");
        opt.value = st;
        opt.textContent = st;
        if (order.status === st) opt.selected = true;
        statusSelect.appendChild(opt);
      });

      const trackInput = document.createElement("input");
      trackInput.type = "text";
      trackInput.placeholder = "Трек-номер";
      trackInput.value = order.track_number || "";

      const saveBtn = document.createElement("button");
      saveBtn.className = "btn btn-primary";
      saveBtn.style.cssText = "padding: 8px 12px; font-size: 12px;";
      saveBtn.textContent = "ОК";
      saveBtn.onclick = function () {
        updateOrderAdmin(order.id, statusSelect.value, trackInput.value.trim());
      };

      row.appendChild(statusSelect);
      row.appendChild(trackInput);
      row.appendChild(saveBtn);
      adminBox.appendChild(row);
      card.appendChild(adminBox);
    }

    container.appendChild(card);
  });
}
async function updateOrderAdmin(orderId, newStatus, newTrack) {
  const client = getSupabase();
  if (!client) return;
  const res = await client
    .from("orders")
    .update({ status: newStatus, track_number: newTrack })
    .eq("id", orderId);

  if (res.error) {
    showToast("Ошибка обновления заказа", true);
  } else {
    showToast("Статус заказа №" + orderId + " обновлён ");
    loadOrders();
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

  grid.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Ничего не найдено . Попробуйте изменить фильтры";
    grid.appendChild(empty);
    return;
  }

  list.forEach(function (item) {
    const isFav = favorites.indexOf(item.id) !== -1;

    const card = document.createElement("div");
    card.className = "product-card";

    const topPart = document.createElement("div");

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-img-wrap";
    imgWrap.onclick = function () { openProductModal(item.id); };

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.title;
    img.onerror = function () {
      this.src = "https://" + "https://placeholder.com";
    };

    const tag = document.createElement("span");
    tag.className = "fandom-tag";
    tag.textContent = item.fandom;

    const favBtn = document.createElement("button");
    favBtn.className = isFav ? "fav-btn active" : "fav-btn";
    favBtn.textContent = isFav ? "💚" : "🤍";
    favBtn.onclick = function (e) {
      e.stopPropagation();
      toggleFavorite(item.id);
    };

    imgWrap.appendChild(img);
    imgWrap.appendChild(tag);
    imgWrap.appendChild(favBtn);

    const authorEl = document.createElement("div");
    authorEl.className = "card-author";
    authorEl.textContent = getAuthorName(item.authorId);

    const titleEl = document.createElement("div");
    titleEl.className = "card-title";
    titleEl.textContent = item.title;
    titleEl.onclick = function () { openProductModal(item.id); };

    topPart.appendChild(imgWrap);
    topPart.appendChild(authorEl);
    topPart.appendChild(titleEl);

    const bottomPart = document.createElement("div");

    const priceEl = document.createElement("div");
    priceEl.className = "card-price";
    priceEl.textContent = item.price + " ₽";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const addBtn = document.createElement("button");
    addBtn.className = "btn btn-primary";
    addBtn.textContent = "В корзину";
    addBtn.onclick = function () { addToCart(item.id); };

    const infoBtn = document.createElement("button");
    infoBtn.className = "btn btn-outline";
    infoBtn.textContent = "Подробнее";
    infoBtn.onclick = function () { openProductModal(item.id); };

    actions.appendChild(addBtn);
    actions.appendChild(infoBtn);

    bottomPart.appendChild(priceEl);
    bottomPart.appendChild(actions);

    card.appendChild(topPart);
    card.appendChild(bottomPart);
    grid.appendChild(card);
  });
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

  if (sort === "asc") filtered.sort(function (a, b) { return a.price - b.price; });
  if (sort === "desc") filtered.sort(function (a, b) { return b.price - a.price; });

  renderProducts(filtered, "products-grid");
}

function renderAuthors() {
  const container = document.getElementById("authors-list");
  container.innerHTML = "";

  authors.forEach(function (a) {
    const card = document.createElement("div");
    card.className = "author-card";

    const img = document.createElement("img");
    img.className = "author-avatar";
    img.src = a.avatar;
    img.alt = a.name;
    img.onerror = function () {
      this.src = "https://" + "https://placeholder.com🎨";
    };

    const info = document.createElement("div");
    info.className = "author-info";

    const nameEl = document.createElement("h3");
    nameEl.textContent = a.name;

    const bioEl = document.createElement("p");
    bioEl.textContent = a.bio;

    const links = document.createElement("div");
    links.className = "author-links";

    const worksBtn = document.createElement("button");
    worksBtn.className = "btn btn-primary";
    worksBtn.style.cssText = "padding: 6px 12px; font-size: 12px;";
    worksBtn.textContent = "Работы автора";
    worksBtn.onclick = function () { filterByAuthor(a.id); };

    const tgLink = document.createElement("a");
    tgLink.href = a.tg;
    tgLink.target = "_blank";
    tgLink.className = "btn btn-outline";
    tgLink.style.cssText = "padding: 6px 12px; font-size: 12px;";
    tgLink.textContent = "ТГК автора";

    links.appendChild(worksBtn);
    links.appendChild(tgLink);

    info.appendChild(nameEl);
    info.appendChild(bioEl);
    info.appendChild(links);

    card.appendChild(img);
    card.appendChild(info);
    container.appendChild(card);
  });
}

function filterByAuthor(authorId) {
  switchTab("catalog");
  document.getElementById("filter-author").value = authorId;
  applyFilters();
}

function renderFaq() {
  const container = document.getElementById("faq-list");
  if (!container || typeof faqList === "undefined") return;
  container.innerHTML = "";

  faqList.forEach(function (item, idx) {
    const faqItem = document.createElement("div");
    faqItem.className = "faq-item";
    faqItem.id = "faq-" + idx;

    const qBtn = document.createElement("button");
    qBtn.className = "faq-question";
    qBtn.onclick = function () { toggleFaq(idx); };

    const qText = document.createElement("span");
    qText.textContent = item.question;

    const arrow = document.createElement("span");
    arrow.className = "faq-arrow";
    arrow.textContent = "▼";

    qBtn.appendChild(qText);
    qBtn.appendChild(arrow);

    const ans = document.createElement("div");
    ans.className = "faq-answer";
    ans.textContent = item.answer;

    faqItem.appendChild(qBtn);
    faqItem.appendChild(ans);
    container.appendChild(faqItem);
  });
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

  if (currentTab !== "catalog") {
    switchTab("catalog");
  }

  setTimeout(function () {
    const section = document.getElementById("faq-section");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 80);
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
showToast("Товар добавлен в корзину ");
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
imgWrap.style.marginTop = "0";
const img = document.createElement("img");
img.src = p.image;
img.alt = p.title;
img.onerror = function () {
this.src = "https://" + "placeholder.com";
};
const tag = document.createElement("span");
tag.className = "fandom-tag";
tag.textContent = p.status;
const glare = document.createElement("div");
glare.className = "holo-glare";
const autoShine = document.createElement("div");
autoShine.className = "holo-auto-shine";
imgWrap.appendChild(img);
imgWrap.appendChild(tag);
imgWrap.appendChild(glare);
imgWrap.appendChild(autoShine);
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
imgWrap.addEventListener("mousemove", function (e) { handleMove(e.clientX, e.clientY); });
imgWrap.addEventListener("mouseleave", resetHolo);
imgWrap.addEventListener("touchmove", function (e) {
if (e.touches && e.touches.item(0)) {
handleMove(e.touches.item(0).clientX, e.touches.item(0).clientY);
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
showToast("Ссылка на «" + product.title + "» скопирована ");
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
showToast("Ссылка на «" + title + "» скопирована ");
}
function closeModal(modalId) {
document.getElementById(modalId).classList.add("hidden");
if (window.location.search) {
window.history.replaceState({}, "", window.location.pathname);
}
}
const tabOrder = new Array("catalog", "authors", "favorites", "cart", "profile");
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
document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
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
const filterIds = new Array("filter-author", "filter-fandom", "filter-category", "filter-material", "sort-price");
filterIds.forEach(function (id) {
document.getElementById(id).addEventListener("change", applyFilters);
});
document.getElementById("reset-filters").addEventListener("click", function () {
document.getElementById("search-input").value = "";
const resetIds = new Array("filter-author", "filter-fandom", "filter-category", "filter-material");
resetIds.forEach(function (id) {
document.getElementById(id).value = "all";
});
document.getElementById("sort-price").value = "default";
document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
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
let total = 0;
const orderItems = new Array();
const itemsText = cart.map(function (item, idx) {
const p = products.find(function (prod) { return prod.id === item.id; });
const sum = p.price * item.count;
total += sum;
orderItems.push({ id: p.id, title: p.title, price: p.price, count: item.count });
return (idx + 1) + ". " + p.title + " (" + getAuthorName(p.authorId) + ") — " + item.count + " шт. × " + p.price + " ₽ = " + sum + " ₽";
}).join("\n");
const client = getSupabase();
if (client && currentUser) {
await client.from("orders").insert(new Array({
user_id: currentUser.id,
tg_username: username,
comment: comment,
items: orderItems,
total: total
}));
}
  const date = new Date().toLocaleString("ru-RU");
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
        text: message
      })
    });
if (res.ok) {
showToast("Заявка отправлена! Статус можно смотреть в Профиле ");
cart = new Array();
if (!currentUser) document.getElementById("tg-username").value = "";
document.getElementById("order-comment").value = "";
saveCart();
switchTab(currentUser ? "profile" : "catalog");
if (currentUser) loadOrders();
} else {
const errData = await res.json();
showToast("TG: " + (errData.description || res.status), true);
}
} catch (err) {
showToast("Ошибка сети. Проверьте VPN или интернет.", true);
}
}