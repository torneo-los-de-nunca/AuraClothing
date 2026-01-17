const STORAGE_KEY = "aura-cart-v1";

function loadCart() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getCart() {
  return loadCart();
}

function addToCart(product, options = {}) {
  const cart = loadCart();
  const size = options.size || product.sizes?.[0] || "U";
  const color = options.color || product.colors?.[0] || "Unico";
  const key = `${product.id}-${size}-${color}`;
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += options.qty || 1;
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      color,
      qty: options.qty || 1,
    });
  }
  saveCart(cart);
  return cart;
}

function updateQty(key, qty) {
  const cart = loadCart().map((item) => (item.key === key ? { ...item, qty } : item));
  saveCart(cart.filter((item) => item.qty > 0));
  return loadCart();
}

function removeFromCart(key) {
  const cart = loadCart().filter((item) => item.key !== key);
  saveCart(cart);
  return cart;
}

function cartCount() {
  return loadCart().reduce((sum, item) => sum + item.qty, 0);
}

export { addToCart, cartCount, getCart, removeFromCart, updateQty };
