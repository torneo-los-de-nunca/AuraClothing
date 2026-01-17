import "./common.js";
import { getProducts } from "../lib/store.js";
import { addToCart } from "../lib/cart.js";

const productDetail = document.getElementById("productDetail");
const breadcrumbName = document.getElementById("breadcrumbName");
const sizeDialog = document.getElementById("sizeDialog");

const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));

const state = {
  size: "",
  color: "",
  qty: 1,
};

let currentProduct = null;

function renderDetail(product) {
  currentProduct = product;
  state.size = product.sizes[0];
  state.color = product.colors[0];

  if (breadcrumbName) {
    breadcrumbName.textContent = product.name;
  }

  productDetail.innerHTML = `
    <div class="product-gallery">
      <img class="gallery-main" src="${product.images?.[0] || product.image}" alt="${product.name}" onerror="this.src='/images/placeholder.svg'">
      <div class="gallery-thumbs">
        ${(product.images || [product.image])
          .map(
            (img, index) =>
              `<img class="gallery-thumb" src="${img}" alt="${product.name} vista ${index + 1}" onerror="this.src='/images/placeholder.svg'">`
          )
          .join("")}
      </div>
    </div>
    <div class="product-info">
      <h1>${product.name}</h1>
      <p class="price">$${Number(product.price).toLocaleString("es-AR")}</p>
      <p class="product-description">${product.description || "Descripcion disponible al confirmar el producto."}</p>
      <div class="product-meta">
        <p><strong>Stock:</strong> ${product.stock > 0 ? product.stock : "Sin stock"}</p>
        <p><strong>Cuotas:</strong> 3 cuotas sin interes desde $50.000.</p>
      </div>
      <div class="field">
        <label for="colorSelect">Color</label>
        <select id="colorSelect">
          ${product.colors.map((color) => `<option value="${color}">${color}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="sizeSelect">Talle</label>
        <select id="sizeSelect">
          ${product.sizes.map((size) => `<option value="${size}">${size}</option>`).join("")}
        </select>
      </div>
      <div class="field qty-field">
        <label>Cantidad</label>
        <div class="qty-control">
          <button type="button" id="qtyMinus">-</button>
          <span id="qtyValue">1</span>
          <button type="button" id="qtyPlus">+</button>
        </div>
      </div>
      <div class="product-actions">
        <button class="btn primary" id="addToCart">Agregar al carrito</button>
        <a class="btn ghost" href="/cart.html">Comprar ahora</a>
      </div>
      <div class="shipping-box">
        <p><strong>Calcular envio</strong></p>
        <div class="shipping-row">
          <input type="text" placeholder="Codigo postal" id="zipInput">
          <button type="button" class="btn ghost" id="zipCalc">Calcular</button>
        </div>
        <p class="form-note" id="zipResult">Ingresá tu CP para ver opciones.</p>
      </div>
      <button class="link size-link" type="button" data-open-size>Ver guia de talles</button>
    </div>
  `;

  const colorSelect = document.getElementById("colorSelect");
  const sizeSelect = document.getElementById("sizeSelect");
  const qtyMinus = document.getElementById("qtyMinus");
  const qtyPlus = document.getElementById("qtyPlus");
  const qtyValue = document.getElementById("qtyValue");
  const addButton = document.getElementById("addToCart");
  const zipCalc = document.getElementById("zipCalc");
  const zipResult = document.getElementById("zipResult");

  colorSelect.addEventListener("change", (event) => {
    state.color = event.target.value;
  });

  sizeSelect.addEventListener("change", (event) => {
    state.size = event.target.value;
  });

  qtyMinus.addEventListener("click", () => {
    state.qty = Math.max(1, state.qty - 1);
    qtyValue.textContent = state.qty;
  });

  qtyPlus.addEventListener("click", () => {
    state.qty += 1;
    qtyValue.textContent = state.qty;
  });

  addButton.addEventListener("click", () => {
    if (!currentProduct) {
      return;
    }
    addToCart(currentProduct, { size: state.size, color: state.color, qty: state.qty });
  });

  zipCalc.addEventListener("click", () => {
    zipResult.textContent = "Envio disponible a todo el pais. Precio estimado: $2.500.";
  });
}

async function init() {
  const items = await getProducts();
  const product = items.find((item) => String(item.id) === String(productId)) || items[0];
  renderDetail(product);
}

init();

document.body.addEventListener("click", (event) => {
  if (event.target.hasAttribute("data-open-size")) {
    sizeDialog.showModal();
  }
  if (event.target.hasAttribute("data-close-size")) {
    sizeDialog.close();
  }
});
