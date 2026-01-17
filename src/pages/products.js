import "./common.js";
import { getCategories, getProducts } from "../lib/store.js";
import { addToCart } from "../lib/cart.js";

const productGrid = document.getElementById("productGrid");
const categoryList = document.getElementById("categoryList");
const colorList = document.getElementById("colorList");
const sizeList = document.getElementById("sizeList");
const sortSelect = document.getElementById("sortSelect");

const state = {
  category: new URLSearchParams(window.location.search).get("category") || "",
  color: "",
  size: "",
  sort: "new",
};

function uniq(values) {
  return [...new Set(values)];
}

async function renderFilters() {
  const categories = await getCategories();
  const products = await getProducts();
  if (categoryList) {
    categoryList.innerHTML = categories
      .map(
        (category) => `
        <label class="filter-item">
          <input type="radio" name="category" value="${category}" ${state.category === category ? "checked" : ""}>
          <span>${category}</span>
        </label>
      `
      )
      .join("");
  }

  if (colorList) {
    const colors = uniq(products.flatMap((product) => product.colors));
    colorList.innerHTML = colors
      .map(
        (color) => `
        <label class="filter-item">
          <input type="radio" name="color" value="${color}" ${state.color === color ? "checked" : ""}>
          <span>${color}</span>
        </label>
      `
      )
      .join("");
  }

  if (sizeList) {
    const sizes = uniq(products.flatMap((product) => product.sizes));
    sizeList.innerHTML = sizes
      .map(
        (size) => `
        <label class="filter-item">
          <input type="radio" name="size" value="${size}" ${state.size === size ? "checked" : ""}>
          <span>${size}</span>
        </label>
      `
      )
      .join("");
  }
}

async function applyFilters() {
  const products = await getProducts();
  let filtered = [...products];
  if (state.category) {
    filtered = filtered.filter((product) => product.category === state.category);
  }
  if (state.color) {
    filtered = filtered.filter((product) => product.colors.includes(state.color));
  }
  if (state.size) {
    filtered = filtered.filter((product) => product.sizes.includes(state.size));
  }

  if (state.sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  }
  if (state.sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  renderProducts(filtered);
}

function renderProducts(items) {
  if (!productGrid) {
    return;
  }
  productGrid.innerHTML = items
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
          ${product.stock <= 3 ? '<span class="badge">Ultimas unidades</span>' : ""}
        </div>
        <h4>${product.name}</h4>
        <span class="price">$${Number(product.price).toLocaleString("es-AR")}</span>
        <div class="product-actions">
          <a class="btn ghost" href="/product.html?id=${product.id}">Ver</a>
          <button class="btn primary" data-add="${product.id}">Agregar</button>
        </div>
      </article>
    `
    )
    .join("");
}

function bindEvents() {
  document.body.addEventListener("change", (event) => {
    if (event.target.name === "category") {
      state.category = event.target.value;
      applyFilters();
    }
    if (event.target.name === "color") {
      state.color = event.target.value;
      applyFilters();
    }
    if (event.target.name === "size") {
      state.size = event.target.value;
      applyFilters();
    }
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", (event) => {
      state.sort = event.target.value;
      applyFilters();
    });
  }

  document.body.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      getProducts().then((items) => {
        const product = items.find((item) => item.id === Number(addButton.dataset.add));
        if (product) {
          addToCart(product);
        }
      });
    }
  });
}

renderFilters();
applyFilters();
bindEvents();
