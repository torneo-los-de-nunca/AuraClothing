import { cartCount } from "../lib/cart.js";
import { getCategories } from "../lib/store.js";

async function fillCategoryMenus() {
  const categories = await getCategories();
  const menu = document.getElementById("categoryMenu");
  const mobileMenu = document.getElementById("mobileCategoryMenu");
  if (!menu && !mobileMenu) {
    return;
  }
  const makeLink = (category) =>
    `<a href="/products.html?category=${encodeURIComponent(category)}">${category}</a>`;
  if (menu) {
    menu.innerHTML = categories.map(makeLink).join("");
  }
  if (mobileMenu) {
    mobileMenu.innerHTML = categories.map(makeLink).join("");
  }
}

function setupMobileMenu() {
  const menuToggle = document.getElementById("menuToggle");
  const mobilePanel = document.getElementById("mobilePanel");
  if (!menuToggle || !mobilePanel) {
    return;
  }
  menuToggle.addEventListener("click", () => {
    const isOpen = mobilePanel.style.display === "flex";
    mobilePanel.style.display = isOpen ? "none" : "flex";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobilePanel.setAttribute("aria-hidden", String(isOpen));
  });
}

function updateCartCount() {
  const count = document.getElementById("cartCount");
  if (count) {
    count.textContent = cartCount();
  }
}

fillCategoryMenus();
setupMobileMenu();
updateCartCount();
