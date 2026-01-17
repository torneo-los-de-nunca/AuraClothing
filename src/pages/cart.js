import "./common.js";
import { getCart, updateQty, removeFromCart } from "../lib/cart.js";

const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const shippingEstimate = document.getElementById("shippingEstimate");
const checkoutButton = document.getElementById("checkoutButton");

const FREE_SHIPPING_THRESHOLD = 50000;
const BASE_SHIPPING = 2500;

function getShipping(subtotal) {
  if (subtotal === 0) {
    return 0;
  }
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : BASE_SHIPPING;
}

function renderCart() {
  const cart = getCart();
  let subtotal = 0;
  if (!cartItems) {
    return;
  }
  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="cart-item empty">Tu carrito esta vacio.</div>';
  } else {
    cartItems.innerHTML = cart
      .map((item) => {
        subtotal += item.price * item.qty;
        return `
          <div class="cart-item">
            <div class="cart-item-info">
              <img src="${item.image}" alt="${item.name}" onerror="this.src='/images/placeholder.svg'">
              <div>
                <strong>${item.name}</strong>
                <span>Talle: ${item.size}</span>
                <span>Color: ${item.color}</span>
              </div>
            </div>
            <div class="cart-item-actions">
              <div class="qty-control">
                <button type="button" data-qty="${item.key}" data-step="-1">-</button>
                <span>${item.qty}</span>
                <button type="button" data-qty="${item.key}" data-step="1">+</button>
              </div>
              <span class="price">$${(item.price * item.qty).toLocaleString("es-AR")}</span>
              <button class="link remove" type="button" data-remove="${item.key}">Eliminar</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  cartSubtotal.textContent = `$${subtotal.toLocaleString("es-AR")}`;
  const shipping = getShipping(subtotal);
  shippingEstimate.textContent = shipping === 0 ? "Gratis" : `$${shipping.toLocaleString("es-AR")}`;
}

document.body.addEventListener("click", (event) => {
  const qtyButton = event.target.closest("[data-qty]");
  if (qtyButton) {
    const key = qtyButton.dataset.qty;
    const step = Number(qtyButton.dataset.step);
    const cart = getCart();
    const item = cart.find((entry) => entry.key === key);
    const nextQty = Math.max(0, (item?.qty || 0) + step);
    updateQty(key, nextQty);
    renderCart();
  }

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    renderCart();
  }
});

checkoutButton?.addEventListener("click", () => {
  window.location.href = "/account.html#checkout";
});

renderCart();
