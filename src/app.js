import {
  auth,
  createUserWithEmailAndPassword,
  firebaseReady,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "./firebase.js";

const ADMIN_EMAILS = ["ezequielddietta@gmail.com"];

const products = [
  {
    id: 1,
    name: "Vestido Lirio",
    price: 28500,
    category: "Vestidos",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Crema", "Negro"],
    tags: ["best", "weekly"],
    stock: 4,
    image: "/images/product-1.jpg",
  },
  {
    id: 2,
    name: "Remera Softline",
    price: 14800,
    category: "Remeras",
    sizes: ["S", "M", "L"],
    colors: ["Arena", "Blanco"],
    tags: ["new", "best"],
    stock: 9,
    image: "/images/product-2.jpg",
  },
  {
    id: 3,
    name: "Jean Urban",
    price: 32500,
    category: "Jeans",
    sizes: ["S", "M", "L"],
    colors: ["Denim", "Negro"],
    tags: ["weekly"],
    stock: 3,
    image: "/images/product-3.jpg",
  },
  {
    id: 4,
    name: "Saco Milan",
    price: 39500,
    category: "Abrigos",
    sizes: ["S", "M", "L"],
    colors: ["Oliva", "Negro"],
    tags: ["new", "best"],
    stock: 2,
    image: "/images/product-4.jpg",
  },
  {
    id: 5,
    name: "Cartera Studio",
    price: 18900,
    category: "Accesorios",
    sizes: ["U"],
    colors: ["Arena", "Camel"],
    tags: ["weekly"],
    stock: 7,
    image: "/images/product-5.jpg",
  },
  {
    id: 6,
    name: "Vestido Aura",
    price: 31200,
    category: "Vestidos",
    sizes: ["S", "M", "L"],
    colors: ["Rosa", "Negro"],
    tags: ["new"],
    stock: 5,
    image: "/images/product-6.jpg",
  },
  {
    id: 7,
    name: "Remera Line",
    price: 13200,
    category: "Remeras",
    sizes: ["XS", "S", "M"],
    colors: ["Blanco", "Arena"],
    tags: ["best"],
    stock: 12,
    image: "/images/product-7.jpg",
  },
  {
    id: 8,
    name: "Abrigo North",
    price: 45500,
    category: "Abrigos",
    sizes: ["M", "L"],
    colors: ["Negro", "Camel"],
    tags: ["weekly"],
    stock: 1,
    image: "/images/product-8.jpg",
  },
  {
    id: 9,
    name: "Jean Straight",
    price: 29800,
    category: "Jeans",
    sizes: ["S", "M", "L"],
    colors: ["Denim"],
    tags: ["new"],
    stock: 8,
    image: "/images/product-9.jpg",
  },
  {
    id: 10,
    name: "Aros Minimal",
    price: 9200,
    category: "Accesorios",
    sizes: ["U"],
    colors: ["Dorado"],
    tags: ["best"],
    stock: 14,
    image: "/images/product-10.jpg",
  },
];

const state = {
  filters: {
    category: "",
    size: "",
    color: "",
    price: "",
    search: "",
    sort: "new",
  },
  cart: [],
};

const productGrid = document.getElementById("productGrid");
const productDetail = document.getElementById("productDetail");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartCount = document.getElementById("cartCount");
const shippingEstimate = document.getElementById("shippingEstimate");
const categoryFilter = document.getElementById("categoryFilter");
const sizeFilter = document.getElementById("sizeFilter");
const colorFilter = document.getElementById("colorFilter");
const priceFilter = document.getElementById("priceFilter");
const sortSelect = document.getElementById("sortSelect");
const searchInput = document.getElementById("searchInput");

const bestSellers = document.getElementById("bestSellers");
const newArrivals = document.getElementById("newArrivals");
const weekly = document.getElementById("weekly");

const menuToggle = document.getElementById("menuToggle");
const mobilePanel = document.getElementById("mobilePanel");

const sizeDialog = document.getElementById("sizeDialog");
const newsletterBar = document.getElementById("newsletterBar");
const newsletterClose = document.getElementById("newsletterClose");
const newsletterForm = document.getElementById("newsletterForm");
const cartCheckout = document.getElementById("cartCheckout");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutStatus = document.getElementById("checkoutStatus");
const accountStatus = document.getElementById("accountStatus");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginStatus = document.getElementById("loginStatus");
const registerStatus = document.getElementById("registerStatus");
const adminCard = document.getElementById("adminCard");
const logoutCard = document.getElementById("logoutCard");
const logoutButton = document.getElementById("logoutButton");

const STORAGE_KEY = "aura-cart-v1";
const FREE_SHIPPING_THRESHOLD = 45000;
const BASE_SHIPPING = 2500;
const CHECKOUT_ENDPOINT = "/api/checkout";

const selection = {
  productId: null,
  size: null,
  color: null,
};

function getShippingAmount(subtotal) {
  if (subtotal === 0) {
    return 0;
  }
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : BASE_SHIPPING;
}

const currency = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function uniq(values) {
  return [...new Set(values)];
}

function fillFilters() {
  const categories = uniq(products.map((product) => product.category));
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  const sizes = uniq(products.flatMap((product) => product.sizes));
  sizes.forEach((size) => {
    const option = document.createElement("option");
    option.value = size;
    option.textContent = size;
    sizeFilter.appendChild(option);
  });

  const colors = uniq(products.flatMap((product) => product.colors));
  colors.forEach((color) => {
    const option = document.createElement("option");
    option.value = color;
    option.textContent = color;
    colorFilter.appendChild(option);
  });
}

function applyFilters() {
  let filtered = products.filter((product) => {
    const matchesCategory = !state.filters.category || product.category === state.filters.category;
    const matchesSize = !state.filters.size || product.sizes.includes(state.filters.size);
    const matchesColor = !state.filters.color || product.colors.includes(state.filters.color);
    const matchesSearch =
      !state.filters.search || product.name.toLowerCase().includes(state.filters.search.toLowerCase());

    let matchesPrice = true;
    if (state.filters.price) {
      const [min, max] = state.filters.price.split("-").map(Number);
      matchesPrice = product.price >= min && product.price <= max;
    }

    return matchesCategory && matchesSize && matchesColor && matchesPrice && matchesSearch;
  });

  if (state.filters.sort === "price-asc") {
    filtered = filtered.sort((a, b) => a.price - b.price);
  }
  if (state.filters.sort === "price-desc") {
    filtered = filtered.sort((a, b) => b.price - a.price);
  }

  renderProducts(filtered);
}

function renderProducts(items) {
  productGrid.innerHTML = "";
  items.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
        ${product.stock <= 3 ? '<span class="badge">Ultimas unidades</span>' : ""}
      </div>
      <h4>${product.name}</h4>
      <span class="price">${currency.format(product.price)}</span>
      <div class="product-actions">
        <button class="btn ghost" data-view="${product.id}">Ver</button>
        <button class="btn primary" data-add="${product.id}">Agregar</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

function renderFeatured() {
  const makeMini = (product) => `
    <div class="product-mini">
      <img class="thumb" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
      <div>
        <p>${product.name}</p>
        <span class="price">${currency.format(product.price)}</span>
      </div>
    </div>
  `;

  bestSellers.innerHTML = products.filter((p) => p.tags.includes("best")).slice(0, 3).map(makeMini).join("");
  newArrivals.innerHTML = products.filter((p) => p.tags.includes("new")).slice(0, 3).map(makeMini).join("");
  weekly.innerHTML = products.filter((p) => p.tags.includes("weekly")).slice(0, 3).map(makeMini).join("");
}

function renderProductDetail(product) {
  selection.productId = product.id;
  selection.size = product.sizes[0];
  selection.color = product.colors[0];
  const sizes = product.sizes
    .map((size, index) => `<button type="button" data-size="${size}" class="${index === 0 ? "active" : ""}">${size}</button>`)
    .join("");
  const colors = product.colors
    .map((color, index) => `<button type="button" data-color="${color}" class="${index === 0 ? "active" : ""}">${color}</button>`)
    .join("");

  productDetail.innerHTML = `
    <div class="gallery">
      <img class="gallery-main" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
      <div class="gallery-thumbs">
        <img class="gallery-thumb" src="${product.image}" alt="${product.name} vista 1" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
        <img class="gallery-thumb" src="/images/detail-1.jpg" alt="${product.name} detalle" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
        <img class="gallery-thumb" src="/images/detail-2.jpg" alt="${product.name} textura" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
      </div>
    </div>
    <div class="product-meta">
      <h3>${product.name}</h3>
      <span class="price">${currency.format(product.price)}</span>
      <p>Cuotas con tarjeta y transferencias directas. Stock disponible: ${product.stock}.</p>
      <div>
        <p><strong>Talle</strong></p>
        <div class="selector" id="sizeSelector">${sizes}</div>
      </div>
      <div>
        <p><strong>Color</strong></p>
        <div class="selector" id="colorSelector">${colors}</div>
      </div>
      <div class="product-actions">
        <button class="btn primary" data-add="${product.id}">Agregar al carrito</button>
        <button class="btn ghost" type="button" data-open-size>Guia de talles</button>
      </div>
      <ul>
        <li>Descripcion clara y minimal.</li>
        <li>Composicion: 65% algodon, 35% lino.</li>
        <li>Cuidado: lavado suave y secado a la sombra.</li>
      </ul>
      <div>
        <h4>Productos relacionados</h4>
        <ul>
          <li>Remera Softline</li>
          <li>Jean Urban</li>
          <li>Aros Minimal</li>
        </ul>
      </div>
    </div>
  `;

  const sizeSelector = document.getElementById("sizeSelector");
  const colorSelector = document.getElementById("colorSelector");
  [sizeSelector, colorSelector].forEach((selector) => {
    selector.addEventListener("click", (event) => {
      if (event.target.tagName !== "BUTTON") {
        return;
      }
      selector.querySelectorAll("button").forEach((button) => button.classList.remove("active"));
      event.target.classList.add("active");
      if (event.target.dataset.size) {
        selection.size = event.target.dataset.size;
      }
      if (event.target.dataset.color) {
        selection.color = event.target.dataset.color;
      }
    });
  });
}

function addToCart(productId, options = {}) {
  const product = products.find((item) => item.id === productId);
  const size = options.size || product.sizes[0];
  const color = options.color || product.colors[0];
  const key = `${productId}-${size}-${color}`;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ ...product, qty: 1, size, color, key });
  }
  renderCart();
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
}

function loadCart() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return;
  }
  try {
    state.cart = JSON.parse(stored);
  } catch (error) {
    state.cart = [];
  }
}

function renderCart() {
  cartItems.innerHTML = "";
  let subtotal = 0;
  if (state.cart.length === 0) {
    cartItems.innerHTML = '<div class="cart-item empty">Tu carrito esta vacio.</div>';
  }
  state.cart.forEach((item) => {
    subtotal += item.price * item.qty;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <span><strong>${item.name}</strong></span>
        <span>${item.category}</span>
        <span>Talle: ${item.size} · Color: ${item.color}</span>
      </div>
      <div>
        <span>Cant: ${item.qty}</span>
        <span>${currency.format(item.price * item.qty)}</span>
      </div>
    `;
    cartItems.appendChild(row);
  });

  cartSubtotal.textContent = currency.format(subtotal);
  cartCount.textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const shippingCost = getShippingAmount(subtotal);
  shippingEstimate.textContent = shippingCost === 0 ? "Gratis" : currency.format(shippingCost);
  saveCart();
}

function setupEvents() {
  [categoryFilter, sizeFilter, colorFilter, priceFilter].forEach((select) => {
    select.addEventListener("change", (event) => {
      state.filters[event.target.id.replace("Filter", "")] = event.target.value;
      applyFilters();
    });
  });

  sortSelect.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    applyFilters();
  });

  searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value;
    applyFilters();
  });

  document.body.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      const productId = Number(addButton.dataset.add);
      const options =
        productId === selection.productId
          ? { size: selection.size, color: selection.color }
          : undefined;
      addToCart(productId, options);
    }

    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      const product = products.find((item) => item.id === Number(viewButton.dataset.view));
      renderProductDetail(product);
      document.getElementById("product").scrollIntoView({ behavior: "smooth" });
    }

    if (event.target.hasAttribute("data-open-size")) {
      sizeDialog.showModal();
    }

    if (event.target.hasAttribute("data-close-size")) {
      sizeDialog.close();
    }
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = mobilePanel.style.display === "flex";
    mobilePanel.style.display = isOpen ? "none" : "flex";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobilePanel.setAttribute("aria-hidden", String(isOpen));
  });

  newsletterClose.addEventListener("click", () => {
    newsletterBar.style.display = "none";
  });

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  cartCheckout.addEventListener("click", () => {
    document.getElementById("checkout").scrollIntoView({ behavior: "smooth" });
  });

  checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (state.cart.length === 0) {
      checkoutStatus.textContent = "Tu carrito esta vacio. Agrega productos antes de pagar.";
      return;
    }

    const formData = new FormData(checkoutForm);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const payload = {
      customer: {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("tel"),
        address: formData.get("address"),
        city: formData.get("city"),
        state: formData.get("state"),
        postalCode: formData.get("postal-code"),
      },
      items: state.cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: item.qty,
        size: item.size,
        color: item.color,
      })),
      shipping: {
        method: formData.get("shipping"),
        amount: getShippingAmount(subtotal),
        freeThreshold: FREE_SHIPPING_THRESHOLD,
      },
      payment: formData.get("payment"),
      source: "aura-web",
    };

    try {
      checkoutStatus.textContent = "Redirigiendo a Mercado Pago...";
      const response = await fetch(CHECKOUT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.init_point) {
        checkoutStatus.textContent = "No pudimos iniciar el pago. Intenta nuevamente.";
        return;
      }
      window.location.href = data.init_point;
    } catch (error) {
      checkoutStatus.textContent =
        "No pudimos iniciar el pago. Verifica la conexion o intenta mas tarde.";
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!firebaseReady) {
      loginStatus.textContent = "Configura Firebase para activar el login.";
      return;
    }
    loginStatus.textContent = "Ingresando...";
    const formData = new FormData(loginForm);
    try {
      await signInWithEmailAndPassword(auth, formData.get("email"), formData.get("password"));
      loginStatus.textContent = "Sesion iniciada.";
      loginForm.reset();
    } catch (error) {
      loginStatus.textContent = "No pudimos iniciar sesion. Revisalo y probá otra vez.";
    }
  });

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!firebaseReady) {
      registerStatus.textContent = "Configura Firebase para activar el registro.";
      return;
    }
    registerStatus.textContent = "Creando cuenta...";
    const formData = new FormData(registerForm);
    try {
      await createUserWithEmailAndPassword(auth, formData.get("email"), formData.get("password"));
      registerStatus.textContent = "Cuenta creada. Ya podes comprar.";
      registerForm.reset();
    } catch (error) {
      registerStatus.textContent = "No pudimos crear la cuenta. Revisá los datos.";
    }
  });

  logoutButton.addEventListener("click", async () => {
    if (!firebaseReady) {
      return;
    }
    await signOut(auth);
  });

  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const filter = card.dataset.filter;
      if (!filter || filter === "Ofertas") {
        return;
      }
      categoryFilter.value = filter;
      state.filters.category = filter;
      applyFilters();
    });
  });
}

function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

function setupAuth() {
  if (!firebaseReady) {
    accountStatus.textContent = "Sesion: invitada (Firebase pendiente)";
    logoutCard.hidden = true;
    adminCard.hidden = true;
    return;
  }
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const isAdmin = ADMIN_EMAILS.includes(user.email);
      accountStatus.textContent = isAdmin ? `Sesion: ${user.email} (Admin)` : `Sesion: ${user.email}`;
      logoutCard.hidden = false;
      adminCard.hidden = !isAdmin;
      return;
    }

    accountStatus.textContent = "Sesion: invitada";
    logoutCard.hidden = true;
    adminCard.hidden = true;
  });
}

fillFilters();
renderProducts(products);
renderFeatured();
renderProductDetail(products[0]);
loadCart();
renderCart();
setupEvents();
setupReveal();
setupAuth();
