import "./common.js";
import { getProducts } from "../lib/store.js";

const featuredGrid = document.getElementById("featuredGrid");

async function renderFeatured() {
  if (!featuredGrid) {
    return;
  }
  const products = await getProducts();
  const featured = products.filter((product) => product.featured);
  if (featured.length === 0) {
    featuredGrid.innerHTML = "<p class=\"form-note\">No hay destacados activos por ahora.</p>";
    return;
  }
  featuredGrid.innerHTML = featured
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='/images/placeholder.svg'">
        </div>
        <h4>${product.name}</h4>
        <span class="price">$${Number(product.price).toLocaleString("es-AR")}</span>
        <div class="product-actions">
          <a class="btn ghost" href="/product.html?id=${product.id}">Ver</a>
          <a class="btn primary" href="/product.html?id=${product.id}">Comprar</a>
        </div>
      </article>
    `
    )
    .join("");
}

renderFeatured();
