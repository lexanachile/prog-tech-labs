"use strict";

const STORAGE_KEY = "prog-tech-labs-task7-db-v1";
const PAGE_SIZE = 2;
const MONTHS = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

const STATUS_MESSAGES = {
  added: "Товар добавлен.",
  updated: "Изменения сохранены.",
  deleted: "Товар удалён.",
  reset: "Демо-данные восстановлены."
};

/* ------------------------------------------------------------------ */
/* Данные                                                              */
/* ------------------------------------------------------------------ */

function seedDatabase() {
  return {
    enterprises: [
      { id: "e1", name: "ООО «Санта Бремор»", details: "УНП 100000001, г. Брест" },
      { id: "e2", name: "ОАО «Брестский мясокомбинат»", details: "УНП 200000002, г. Брест" }
    ],
    categories: [
      { id: "c1", name: "Пельмени" }
    ],
    products: [
      { id: "p1", article: "P-001", name: "«Бабушка Аня» Домашние, 1 кг", categoryId: "c1", enterpriseId: "e1" },
      { id: "p2", article: "P-002", name: "«Мясные подушечки» Классические, 430 г", categoryId: "c1", enterpriseId: "e2" },
      { id: "p3", article: "P-003", name: "«Мясные подушечки» Потешные («Потешки»), 430 г", categoryId: "c1", enterpriseId: "e2" }
    ],
    priceLists: [
      { id: "pl1", number: "ПЛ-01", date: "2026-01-05", enterpriseId: "e1" },
      { id: "pl2", number: "ПЛ-02", date: "2026-01-05", enterpriseId: "e2" },
      { id: "pl3", number: "ПЛ-03", date: "2026-03-25", enterpriseId: "e1" },
      { id: "pl4", number: "ПЛ-04", date: "2026-03-25", enterpriseId: "e2" },
      { id: "pl5", number: "ПЛ-05", date: "2026-09-19", enterpriseId: "e1" },
      { id: "pl6", number: "ПЛ-06", date: "2026-09-19", enterpriseId: "e2" },
      { id: "pl7", number: "ПЛ-07", date: "2026-11-09", enterpriseId: "e2" },
      { id: "pl8", number: "ПЛ-08", date: "2026-11-23", enterpriseId: "e2" }
    ],
    positions: [
      { id: "pos1", priceListId: "pl1", productId: "p1", price: 10.99, quantity: 500 },
      { id: "pos2", priceListId: "pl2", productId: "p3", price: 4.69, quantity: 420 },
      { id: "pos3", priceListId: "pl3", productId: "p1", price: 13.09, quantity: 500 },
      { id: "pos4", priceListId: "pl4", productId: "p2", price: 5.79, quantity: 450 },
      { id: "pos5", priceListId: "pl5", productId: "p1", price: 13.45, quantity: 480 },
      { id: "pos6", priceListId: "pl6", productId: "p2", price: 4.65, quantity: 450 },
      { id: "pos7", priceListId: "pl6", productId: "p3", price: 5.92, quantity: 470 },
      { id: "pos8", priceListId: "pl7", productId: "p3", price: 4.59, quantity: 460 },
      { id: "pos9", priceListId: "pl8", productId: "p2", price: 4.39, quantity: 440 }
    ],
    clients: [
      { id: "cl1", name: "ООО «Заря»", contacts: "zarya@example.by" },
      { id: "cl2", name: "ИП Иванов И. И.", contacts: "ivanov@example.by" },
      { id: "cl3", name: "ООО «Продмаркет»", contacts: "prod@example.by" }
    ],
    orders: [
      { id: "o1", clientId: "cl1", productId: "p1", date: "2026-09-19", quantity: 120 },
      { id: "o2", clientId: "cl2", productId: "p1", date: "2026-09-19", quantity: 40 },
      { id: "o3", clientId: "cl3", productId: "p2", date: "2026-09-19", quantity: 75 },
      { id: "o4", clientId: "cl1", productId: "p3", date: "2026-09-19", quantity: 60 },
      { id: "o5", clientId: "cl2", productId: "p2", date: "2026-11-23", quantity: 30 }
    ]
  };
}

function loadDatabase() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const db = JSON.parse(raw);
      if (db && Array.isArray(db.products) && Array.isArray(db.positions)) {
        return db;
      }
    }
  } catch (error) {
    // Если localStorage недоступен, работаем с демо-данными в памяти.
  }

  const db = seedDatabase();
  saveDatabase(db);
  return db;
}

function saveDatabase(db) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Вспомогательные функции                                             */
/* ------------------------------------------------------------------ */

function clean(value) {
  return String(value ?? "").trim();
}

function normalize(value) {
  return clean(value).toLowerCase().replaceAll("ё", "е");
}

function byId(items, id) {
  return items.find((item) => item.id === id) || null;
}

function nextId(items, prefix) {
  let maximum = 0;
  for (const item of items) {
    const match = String(item.id).match(/(\d+)$/);
    if (match) {
      maximum = Math.max(maximum, Number(match[1]));
    }
  }
  return prefix + (maximum + 1);
}

function parseNumber(value) {
  const number = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(number) ? number : NaN;
}

function formatDate(value) {
  if (!value) {
    return "—";
  }
  const [year, month, day] = value.split("-");
  return day + "." + month + "." + year;
}

function formatMoney(value) {
  return Number(value).toFixed(2).replace(".", ",") + " BYN";
}

function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parseDate(value).getTime());
}

function isoDate(year, monthIndex, day) {
  return year + "-" +
    String(monthIndex + 1).padStart(2, "0") + "-" +
    String(day).padStart(2, "0");
}

function toSearchParams(values) {
  if (values instanceof URLSearchParams) {
    return new URLSearchParams(values);
  }

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values || {})) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  }

  return params;
}

function buildUrl(values) {
  return "index.html?" + toSearchParams(values).toString();
}

function readFormParams(form) {
  const params = new URLSearchParams();

  for (const [name, value] of new FormData(form).entries()) {
    if (typeof value === "string") {
      params.append(name, value);
    }
  }

  return params;
}

function categoryName(db, id) {
  const category = byId(db.categories, id);
  return category ? category.name : "—";
}

function enterpriseName(db, id) {
  const enterprise = byId(db.enterprises, id);
  return enterprise ? enterprise.name : "—";
}

function priceListDate(db, position) {
  const priceList = byId(db.priceLists, position.priceListId);
  return priceList ? priceList.date : "";
}

function latestPosition(db, productId) {
  const positions = db.positions.filter((position) => position.productId === productId);
  positions.sort((a, b) => priceListDate(db, b).localeCompare(priceListDate(db, a)));
  return positions[0] || null;
}

function positionOnOrBefore(db, productId, date) {
  const positions = db.positions.filter((position) =>
    position.productId === productId && priceListDate(db, position) <= date
  );
  positions.sort((a, b) => priceListDate(db, b).localeCompare(priceListDate(db, a)));
  return positions[0] || null;
}

function eachDecade(startValue, endValue, callback) {
  const start = parseDate(startValue);
  const end = parseDate(endValue);
  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();
  const endYear = end.getUTCFullYear();
  const endMonth = end.getUTCMonth();

  while (year < endYear || (year === endYear && month <= endMonth)) {
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    for (const [first, last] of [[1, 10], [11, 20], [21, lastDay]]) {
      const firstDate = isoDate(year, month, first);
      const lastDate = isoDate(year, month, last);

      if (lastDate < startValue || firstDate > endValue) {
        continue;
      }

      callback({ first, last, firstDate, lastDate, year, month });
    }

    month += 1;
    if (month === 12) {
      month = 0;
      year += 1;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Элементы управления                                                 */
/* ------------------------------------------------------------------ */

function activateScreen(id) {
  let found = false;
  for (const screen of document.querySelectorAll(".screen")) {
    const active = screen.id === id;
    screen.classList.toggle("active", active);
    found = found || active;
  }

  if (!found) {
    const home = document.querySelector("#home");
    if (home) {
      home.classList.add("active");
    }
  }

  window.scrollTo(0, 0);
}

function showError(message) {
  const status = document.querySelector("#status");
  if (status) {
    status.hidden = true;
  }

  const element = document.querySelector("#error-message");
  if (element) {
    element.textContent = message;
  }
  activateScreen("error");
}

function showStatus(params) {
  const element = document.querySelector("#status");
  if (!element) {
    return;
  }

  const message = STATUS_MESSAGES[params.get("status")];
  element.textContent = message || "";
  element.hidden = !message;
}

function fillSelect(select, items, emptyLabel, selectedValue) {
  select.replaceChildren();

  if (emptyLabel !== null) {
    select.add(new Option(emptyLabel, ""));
  }

  for (const item of items) {
    select.add(new Option(item.name, item.id));
  }

  select.value = selectedValue ?? "";

  if (select.value === "" && emptyLabel === null && items.length > 0) {
    select.selectedIndex = 0;
  }
}

function renderCategoryDatalist(db) {
  const datalist = document.querySelector("#category-options");
  if (!datalist) {
    return;
  }

  datalist.replaceChildren();

  for (const category of db.categories) {
    const option = document.createElement("option");
    option.value = category.name;
    datalist.append(option);
  }
}

/* ------------------------------------------------------------------ */
/* Каталог                                                             */
/* ------------------------------------------------------------------ */

function catalogRows(db, params) {
  const productFilter = normalize(params.get("product"));
  const categoryFilter = params.get("category") || "";
  const sort = params.get("sort") || "name-asc";

  const rows = db.products
    .map((product) => {
      const position = latestPosition(db, product.id);
      return {
        product,
        category: categoryName(db, product.categoryId),
        enterprise: enterpriseName(db, product.enterpriseId),
        price: position ? position.price : null
      };
    })
    .filter((row) =>
      (!productFilter || normalize(row.product.name).includes(productFilter)) &&
      (!categoryFilter || row.product.categoryId === categoryFilter)
    );

  rows.sort((a, b) => {
    if (sort === "price-asc" || sort === "price-desc") {
      const first = a.price === null ? Number.POSITIVE_INFINITY : a.price;
      const second = b.price === null ? Number.POSITIVE_INFINITY : b.price;

      if (first !== second) {
        return sort === "price-asc" ? first - second : second - first;
      }
    }

    return a.product.name.localeCompare(b.product.name, "ru");
  });

  return rows;
}

function renderCatalog(db, params) {
  renderCategoryDatalist(db);

  const form = document.querySelector("#catalog-filter-form");
  if (form) {
    form.elements.namedItem("product").value = params.get("product") || "";
    form.elements.namedItem("sort").value = params.get("sort") || "name-asc";
  }

  const categorySelect = document.querySelector("#filter-category");
  if (categorySelect) {
    fillSelect(categorySelect, db.categories, "Все категории", params.get("category") || "");
  }

  const rows = catalogRows(db, params);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  let page = Number.parseInt(params.get("page") || "1", 10);

  if (!Number.isInteger(page) || page < 1) {
    page = 1;
  }
  if (page > totalPages) {
    page = totalPages;
  }

  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const list = document.querySelector("#catalog-list");
  list.replaceChildren();

  for (const row of visible) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = buildUrl({ screen: "product", id: row.product.id });
    link.textContent = row.product.name;

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = " — " + row.enterprise + ", " + row.category +
      (row.price === null ? "" : ", " + formatMoney(row.price));

    item.append(link, meta);
    list.append(item);
  }

  const summary = document.querySelector("#catalog-summary");
  summary.textContent = "Найдено товаров: " + rows.length + ".";

  const empty = document.querySelector("#catalog-empty");
  empty.hidden = rows.length !== 0;
  list.hidden = rows.length === 0;

  renderPagination(params, page, totalPages);
}

function renderPagination(params, page, totalPages) {
  const navigation = document.querySelector("#catalog-pagination");
  navigation.replaceChildren();

  const base = { screen: "products" };
  for (const key of ["product", "category", "sort"]) {
    if (params.get(key)) {
      base[key] = params.get(key);
    }
  }

  if (page > 1) {
    const previous = document.createElement("a");
    previous.className = "button";
    previous.href = buildUrl({ ...base, page: page - 1 });
    previous.textContent = "Назад";
    navigation.append(previous);
  } else {
    const previous = document.createElement("button");
    previous.type = "button";
    previous.disabled = true;
    previous.textContent = "Назад";
    navigation.append(previous);
  }

  const label = document.createElement("span");
  label.textContent = "Страница " + page + " из " + totalPages;
  navigation.append(label);

  if (page < totalPages) {
    const next = document.createElement("a");
    next.className = "button";
    next.href = buildUrl({ ...base, page: page + 1 });
    next.textContent = "Далее";
    navigation.append(next);
  } else {
    const next = document.createElement("button");
    next.type = "button";
    next.disabled = true;
    next.textContent = "Далее";
    navigation.append(next);
  }
}

/* ------------------------------------------------------------------ */
/* Карточка товара и CRUD                                              */
/* ------------------------------------------------------------------ */

function productDetails(db, product) {
  const position = latestPosition(db, product.id);
  const priceList = position ? byId(db.priceLists, position.priceListId) : null;
  const enterprise = byId(db.enterprises, product.enterpriseId);

  return [
    ["Артикул", product.article],
    ["Наименование товара", product.name],
    ["Категория", categoryName(db, product.categoryId)],
    ["Предприятие", enterprise ? enterprise.name : "—"],
    ["Реквизиты предприятия", enterprise ? enterprise.details : "—"],
    ["Номер прайс-листа", priceList ? priceList.number : "—"],
    ["Дата выпуска прайс-листа", priceList ? formatDate(priceList.date) : "—"],
    ["Цена за единицу", position ? formatMoney(position.price) : "—"],
    ["Количество", position ? String(position.quantity) : "—"]
  ];
}

function renderProduct(db, params) {
  const product = byId(db.products, params.get("id"));

  if (!product) {
    showError("Товар не найден.");
    return;
  }

  const list = document.querySelector("#product-card");
  list.replaceChildren();

  for (const [term, value] of productDetails(db, product)) {
    const name = document.createElement("dt");
    name.textContent = term;
    const description = document.createElement("dd");
    description.textContent = value;
    list.append(name, description);
  }

  document.querySelector("#product-edit").href = buildUrl({
    screen: "edit-product",
    id: product.id
  });
  document.querySelector("#product-delete").href = buildUrl({
    screen: "delete-product",
    id: product.id
  });
}

function renderAddForm(db) {
  renderCategoryDatalist(db);

  const form = document.querySelector("#add-form");
  if (form) {
    form.reset();
  }
}

function renderEditForm(db, params) {
  renderCategoryDatalist(db);

  const product = byId(db.products, params.get("id"));

  if (!product) {
    showError("Товар не найден.");
    return;
  }

  const form = document.querySelector("#edit-form");
  const position = latestPosition(db, product.id);
  const priceList = position ? byId(db.priceLists, position.priceListId) : null;
  const enterprise = byId(db.enterprises, product.enterpriseId);
  const category = byId(db.categories, product.categoryId);

  form.elements.namedItem("id").value = product.id;
  form.elements.namedItem("article").value = product.article;
  form.elements.namedItem("product").value = product.name;
  form.elements.namedItem("category").value = category ? category.name : "";
  form.elements.namedItem("company").value = enterprise ? enterprise.name : "";
  form.elements.namedItem("company-details").value = enterprise ? enterprise.details : "";
  form.elements.namedItem("price-list").value = priceList ? priceList.number : "";
  form.elements.namedItem("price-list-date").value = priceList ? priceList.date : "";
  form.elements.namedItem("price").value = position ? position.price : "";
  form.elements.namedItem("quantity").value = position ? position.quantity : "";

  document.querySelector("#edit-cancel").href = buildUrl({
    screen: "product",
    id: product.id
  });
}

function renderDeleteForm(db, params) {
  const product = byId(db.products, params.get("id"));

  if (!product) {
    showError("Товар не найден.");
    return;
  }

  document.querySelector("#delete-form").elements.namedItem("id").value = product.id;
  document.querySelector("#delete-name").textContent = product.name;
  document.querySelector("#delete-cancel").href = buildUrl({
    screen: "product",
    id: product.id
  });
}

function readProductForm(db, params, editingId) {
  const data = {
    article: clean(params.get("article")),
    name: clean(params.get("product")),
    category: clean(params.get("category")),
    company: clean(params.get("company")),
    details: clean(params.get("company-details")),
    priceListNumber: clean(params.get("price-list")),
    priceListDate: clean(params.get("price-list-date")),
    price: parseNumber(params.get("price")),
    quantity: Number.parseInt(params.get("quantity") || "", 10)
  };

  if (!data.article || !data.name || !data.category || !data.company ||
      !data.priceListNumber || !data.priceListDate) {
    throw new Error("Заполните все обязательные поля.");
  }

  if (!isValidDate(data.priceListDate)) {
    throw new Error("Укажите корректную дату прайс-листа.");
  }

  if (!Number.isFinite(data.price) || data.price < 0) {
    throw new Error("Цена должна быть неотрицательным числом.");
  }

  if (!Number.isInteger(data.quantity) || data.quantity < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом.");
  }

  const duplicate = db.products.some((product) =>
    product.id !== editingId && normalize(product.article) === normalize(data.article)
  );

  if (duplicate) {
    throw new Error("Товар с таким артикулом уже существует.");
  }

  return data;
}

function ensureEnterprise(db, name, details) {
  let enterprise = db.enterprises.find((item) => normalize(item.name) === normalize(name));

  if (!enterprise) {
    enterprise = {
      id: nextId(db.enterprises, "e"),
      name,
      details
    };
    db.enterprises.push(enterprise);
  } else if (details) {
    enterprise.details = details;
  }

  return enterprise;
}

function ensureCategory(db, name) {
  let category = db.categories.find((item) => normalize(item.name) === normalize(name));

  if (!category) {
    category = { id: nextId(db.categories, "c"), name };
    db.categories.push(category);
  }

  return category;
}

function ensurePriceList(db, number, date, enterpriseId) {
  let priceList = db.priceLists.find((item) =>
    normalize(item.number) === normalize(number) &&
    item.date === date &&
    item.enterpriseId === enterpriseId
  );

  if (!priceList) {
    priceList = {
      id: nextId(db.priceLists, "pl"),
      number,
      date,
      enterpriseId
    };
    db.priceLists.push(priceList);
  }

  return priceList;
}

function addProduct(db, params) {
  const data = readProductForm(db, params, null);
  const enterprise = ensureEnterprise(db, data.company, data.details);
  const category = ensureCategory(db, data.category);
  const priceList = ensurePriceList(db, data.priceListNumber, data.priceListDate, enterprise.id);

  const product = {
    id: nextId(db.products, "p"),
    article: data.article,
    name: data.name,
    categoryId: category.id,
    enterpriseId: enterprise.id
  };

  db.products.push(product);
  db.positions.push({
    id: nextId(db.positions, "pos"),
    priceListId: priceList.id,
    productId: product.id,
    price: data.price,
    quantity: data.quantity
  });

  saveDatabase(db);
  return { screen: "products", status: "added" };
}

function updateProduct(db, params) {
  const product = byId(db.products, params.get("id"));

  if (!product) {
    throw new Error("Товар не найден.");
  }

  const data = readProductForm(db, params, product.id);
  const enterprise = ensureEnterprise(db, data.company, data.details);
  const category = ensureCategory(db, data.category);
  const priceList = ensurePriceList(db, data.priceListNumber, data.priceListDate, enterprise.id);

  product.article = data.article;
  product.name = data.name;
  product.categoryId = category.id;
  product.enterpriseId = enterprise.id;

  let position = db.positions.find((item) =>
    item.priceListId === priceList.id && item.productId === product.id
  );

  if (!position) {
    position = {
      id: nextId(db.positions, "pos"),
      priceListId: priceList.id,
      productId: product.id,
      price: 0,
      quantity: 0
    };
    db.positions.push(position);
  }

  position.price = data.price;
  position.quantity = data.quantity;

  saveDatabase(db);
  return {
    screen: "product",
    id: product.id,
    status: "updated"
  };
}

function deleteProduct(db, params) {
  const product = byId(db.products, params.get("id"));

  if (!product) {
    throw new Error("Товар не найден.");
  }

  db.products = db.products.filter((item) => item.id !== product.id);
  db.positions = db.positions.filter((item) => item.productId !== product.id);
  db.orders = db.orders.filter((item) => item.productId !== product.id);

  const usedPriceLists = new Set(db.positions.map((item) => item.priceListId));
  db.priceLists = db.priceLists.filter((item) => usedPriceLists.has(item.id));

  saveDatabase(db);
  return { screen: "products", status: "deleted" };
}

/* ------------------------------------------------------------------ */
/* Отчёты                                                              */
/* ------------------------------------------------------------------ */

function renderClientsForm(db, params) {
  const form = document.querySelector("#clients-form");
  fillSelect(form.elements.namedItem("product"), db.products, null, params.get("product") || "");
  form.elements.namedItem("date").value = params.get("date") || "2026-09-19";
}

function renderClientsResult(db, params) {
  const product = byId(db.products, params.get("product"));
  const date = params.get("date") || "";

  if (!product) {
    showError("Выберите товар из каталога.");
    return;
  }
  if (!isValidDate(date)) {
    showError("Укажите корректную дату заказа.");
    return;
  }

  const totals = new Map();

  for (const order of db.orders) {
    if (order.productId === product.id && order.date === date) {
      totals.set(order.clientId, (totals.get(order.clientId) || 0) + order.quantity);
    }
  }

  const rows = [];
  for (const [clientId, quantity] of totals) {
    const client = byId(db.clients, clientId);
    if (client) {
      rows.push({ client, quantity });
    }
  }
  rows.sort((a, b) => a.client.name.localeCompare(b.client.name, "ru"));

  document.querySelector("#clients-summary").textContent =
    "Товар: " + product.name + ". Дата заказа: " + formatDate(date) + ".";

  const body = document.querySelector("#clients-rows");
  body.replaceChildren();

  for (const row of rows) {
    const tr = body.insertRow();
    tr.insertCell().textContent = row.client.name;
    tr.insertCell().textContent = String(row.quantity);
  }

  document.querySelector("#clients-table").hidden = rows.length === 0;
  document.querySelector("#clients-empty").hidden = rows.length !== 0;
  document.querySelector("#clients-back").href = buildUrl({
    screen: "clients",
    product: product.id,
    date
  });
}

function renderCategoryForm(db, params) {
  renderCategoryDatalist(db);

  const form = document.querySelector("#category-form");
  form.elements.namedItem("category").value = params.get("category") || "Пельмени";
  form.elements.namedItem("date").value = params.get("date") || "2026-09-19";
}

function renderCategoryResult(db, params) {
  const categoryText = clean(params.get("category"));
  const date = params.get("date") || "";

  if (!categoryText) {
    showError("Укажите категорию товара.");
    return;
  }
  if (!isValidDate(date)) {
    showError("Укажите корректную дату цены.");
    return;
  }

  const category = db.categories.find((item) => normalize(item.name) === normalize(categoryText));
  const rows = [];

  if (category) {
    for (const product of db.products) {
      if (product.categoryId !== category.id) {
        continue;
      }

      const position = positionOnOrBefore(db, product.id, date);
      if (position) {
        rows.push({ product, position });
      }
    }
  }

  rows.sort((a, b) => a.product.name.localeCompare(b.product.name, "ru"));

  document.querySelector("#category-summary").textContent =
    "Категория: " + categoryText + ". Дата цены: " + formatDate(date) + ".";

  const body = document.querySelector("#category-rows");
  body.replaceChildren();

  for (const row of rows) {
    const tr = body.insertRow();
    tr.insertCell().textContent = row.product.name;
    tr.insertCell().textContent = formatMoney(row.position.price);
  }

  document.querySelector("#category-table").hidden = rows.length === 0;
  document.querySelector("#category-empty").hidden = rows.length !== 0;
  document.querySelector("#category-back").href = buildUrl({
    screen: "category",
    category: categoryText,
    date
  });
}

function renderHistoryForm(db, params) {
  const form = document.querySelector("#history-form");
  fillSelect(form.elements.namedItem("product"), db.products, "Все товары", params.get("product") || "");

  form.elements.namedItem("start").value = params.get("start") || "2026-01-01";
  form.elements.namedItem("end").value = params.get("end") || "2026-12-31";
}

function renderHistoryResult(db, params) {
  const product = params.get("product") ? byId(db.products, params.get("product")) : null;
  const start = params.get("start") || "";
  const end = params.get("end") || "";

  if (params.get("product") && !product) {
    showError("Выберите товар из каталога.");
    return;
  }
  if (!isValidDate(start) || !isValidDate(end)) {
    showError("Укажите корректные начало и конец периода.");
    return;
  }
  if (start > end) {
    showError("Конечная дата раньше начальной. Исправьте период запроса.");
    return;
  }

  const positions = db.positions
    .filter((position) => {
      const date = priceListDate(db, position);
      return (!product || position.productId === product.id) && date >= start && date <= end;
    })
    .sort((a, b) => priceListDate(db, a).localeCompare(priceListDate(db, b)));

  document.querySelector("#history-summary").textContent =
    (product ? product.name : "Все товары") +
    ". Период: " + formatDate(start) + "–" + formatDate(end) + ".";

  const body = document.querySelector("#history-rows");
  body.replaceChildren();
  let entriesCount = 0;

  eachDecade(start, end, (decade) => {
    const entries = positions.filter((position) => {
      const date = priceListDate(db, position);
      return date >= decade.firstDate && date <= decade.lastDate;
    });

    const tr = body.insertRow();
    tr.insertCell().textContent =
      decade.first + "–" + decade.last + " " + MONTHS[decade.month] + " " + decade.year;

    const details = tr.insertCell();

    if (entries.length === 0) {
      details.textContent = "Нет записей";
      return;
    }

    for (const position of entries) {
      const date = priceListDate(db, position);
      const entryProduct = byId(db.products, position.productId);
      const line = document.createElement("div");
      const time = document.createElement("time");
      time.dateTime = date;
      time.textContent = formatDate(date);

      line.append(
        time,
        " · " + (entryProduct ? entryProduct.name : "Товар удалён") +
        " · " + formatMoney(position.price)
      );
      details.append(line);
      entriesCount += 1;
    }
  });

  document.querySelector("#history-empty").hidden = entriesCount !== 0;
  document.querySelector("#history-table").hidden = false;
  document.querySelector("#history-back").href = buildUrl({
    screen: "price-history",
    product: product ? product.id : "",
    start,
    end
  });
}

/* ------------------------------------------------------------------ */
/* Действия и маршрутизация                                            */
/* ------------------------------------------------------------------ */

function readLocationParams() {
  if (window.location.hash.startsWith("#!")) {
    return new URLSearchParams(window.location.hash.slice(2));
  }
  return new URLSearchParams(window.location.search);
}

function renderRoute(params) {
  showStatus(params);

  const requested = params.get("screen") || "home";
  const element = document.getElementById(requested);
  const screen = element && element.classList.contains("screen") ? requested : "home";

  document.body.dataset.screen = screen;
  activateScreen(screen);

  const render = renderers[screen] || renderers.home;
  render(database, params);
}

function renderFromLocation() {
  renderRoute(readLocationParams());
}

function navigate(values, options = {}) {
  if (searchTimer !== null) {
    window.clearTimeout(searchTimer);
    searchTimer = null;
  }

  const params = toSearchParams(values);
  const query = params.toString();
  const url = "index.html" + (query ? "?" + query : "");

  try {
    if (options.replace) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }
    renderRoute(params);
  } catch (error) {
    // Если History API недоступен (например, в некоторых браузерах при открытии file://),
    // переходим на hash-маршрут: hashchange вызовет отрисовку без перезагрузки.
    window.location.hash = "#!" + query;
  }
}

function performAction(action, form) {
  const params = readFormParams(form);

  if (action === "add") {
    return addProduct(database, params);
  }
  if (action === "update") {
    return updateProduct(database, params);
  }
  if (action === "delete") {
    return deleteProduct(database, params);
  }
  if (action === "reset") {
    database = seedDatabase();
    saveDatabase(database);
    return { screen: "products", status: "reset" };
  }

  throw new Error("Неизвестное действие.");
}

function handleSubmit(event) {
  const form = event.target;
  if (!form || form.tagName !== "FORM") {
    return;
  }

  event.preventDefault();

  const action = readFormParams(form).get("action");

  if (!action) {
    navigate(readFormParams(form));
    return;
  }

  try {
    navigate(performAction(action, form));
  } catch (error) {
    showError(error.message || "Не удалось выполнить действие.");
  }
}

function handleClick(event) {
  if (event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return;
  }

  const link = event.target.closest ? event.target.closest("a[href]") : null;
  if (!link) {
    return;
  }

  const href = link.getAttribute("href");
  if (!href || !href.startsWith("index.html?")) {
    return;
  }

  const url = new URL(link.href, window.location.href);
  event.preventDefault();
  navigate(new URLSearchParams(url.search));
}

function bindCatalogFilter(form) {
  if (!form) {
    return;
  }

  form.addEventListener("change", (event) => {
    if (event.target.matches("select")) {
      navigate(readFormParams(form), { replace: true });
    }
  });

  const search = form.elements.namedItem("product");
  if (search) {
    search.addEventListener("input", () => {
      if (searchTimer !== null) {
        window.clearTimeout(searchTimer);
      }
      searchTimer = window.setTimeout(() => {
        searchTimer = null;
        navigate(readFormParams(form), { replace: true });
      }, 250);
    });
  }
}

function bindEvents() {
  document.addEventListener("click", handleClick);
  document.addEventListener("submit", handleSubmit);
  window.addEventListener("popstate", renderFromLocation);
  window.addEventListener("hashchange", renderFromLocation);

  bindCatalogFilter(document.querySelector("#catalog-filter-form"));
}

const renderers = {
  home: () => {},
  products: renderCatalog,
  product: renderProduct,
  "add-product": renderAddForm,
  "edit-product": renderEditForm,
  "delete-product": renderDeleteForm,
  search: () => {},
  clients: renderClientsForm,
  "clients-result": renderClientsResult,
  category: renderCategoryForm,
  "category-result": renderCategoryResult,
  "price-history": renderHistoryForm,
  "price-history-result": renderHistoryResult,
  error: () => {}
};

let database = loadDatabase();
let searchTimer = null;

function init() {
  bindEvents();
  renderFromLocation();
}

init();
