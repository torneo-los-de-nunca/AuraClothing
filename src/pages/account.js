import "./common.js";
import {
  auth,
  createUserWithEmailAndPassword,
  firebaseReady,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "../firebase.js";
import {
  addCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCategoryDocs,
  getProducts,
  updateProduct,
  uploadImages,
} from "../lib/store.js";

const ADMIN_EMAILS = ["ezequielddietta@gmail.com"];

const accountStatus = document.getElementById("accountStatus");
const adminMode = document.getElementById("adminMode");
const logoutButton = document.getElementById("logoutButton");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginStatus = document.getElementById("loginStatus");
const registerStatus = document.getElementById("registerStatus");
const adminPanel = document.getElementById("adminPanel");
const categoryForm = document.getElementById("categoryForm");
const categoryName = document.getElementById("categoryName");
const categoryList = document.getElementById("categoryList");
const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");
const productCategory = document.getElementById("productCategory");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productSizes = document.getElementById("productSizes");
const productColors = document.getElementById("productColors");
const productStock = document.getElementById("productStock");
const productFeatured = document.getElementById("productFeatured");
const productDescription = document.getElementById("productDescription");
const productImages = document.getElementById("productImages");
const productStatus = document.getElementById("productStatus");

function setStatus({ email, isAdmin }) {
  if (accountStatus) {
    accountStatus.textContent = email ? `Sesion: ${email}` : "Sesion: invitada";
  }
  if (adminMode) {
    adminMode.textContent = isAdmin ? "Modo administrador: activo" : "Modo administrador: inactivo";
  }
  if (logoutButton) {
    logoutButton.hidden = !email;
  }
  if (adminPanel) {
    adminPanel.hidden = !isAdmin;
  }
}

if (!firebaseReady) {
  setStatus({ email: null, isAdmin: false });
} else {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const isAdmin = ADMIN_EMAILS.includes(user.email);
      setStatus({ email: user.email, isAdmin });
      if (isAdmin) {
        loadAdminData();
      }
    } else {
      setStatus({ email: null, isAdmin: false });
    }
  });
}

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!firebaseReady) {
    loginStatus.textContent = "Configura Firebase para activar el login.";
    return;
  }
  loginStatus.textContent = "Ingresando...";
  const formData = new FormData(loginForm);
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginStatus.textContent = "Sesion iniciada.";
    loginForm.reset();
  } catch (error) {
    loginStatus.textContent = friendlyAuthError(error, "login");
  }
});

registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!firebaseReady) {
    registerStatus.textContent = "Configura Firebase para activar el registro.";
    return;
  }
  registerStatus.textContent = "Creando cuenta...";
  const formData = new FormData(registerForm);
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    registerStatus.textContent = "Cuenta creada. Ya podes comprar.";
    registerForm.reset();
  } catch (error) {
    registerStatus.textContent = friendlyAuthError(error, "register");
  }
});

logoutButton?.addEventListener("click", async () => {
  if (!firebaseReady) {
    return;
  }
  await signOut(auth);
});

async function loadAdminData() {
  await renderCategories();
  await renderProducts();
}

async function renderCategories() {
  if (!categoryList || !productCategory) {
    return;
  }
  const categories = await getCategoryDocs();
  categoryList.innerHTML = categories
    .map(
      (category) => `
      <div class="list-item">
        <span>${category.name}</span>
        <div class="list-actions">
          <button class="btn ghost" type="button" data-category-delete="${category.id}">Eliminar</button>
        </div>
      </div>
    `
    )
    .join("");
  productCategory.innerHTML = categories
    .map((category) => `<option value="${category.name}">${category.name}</option>`)
    .join("");
}

async function renderProducts() {
  if (!productList) {
    return;
  }
  const products = await getProducts();
  if (products.length === 0) {
    productList.innerHTML = "<p class=\"form-note\">No hay productos cargados.</p>";
    return;
  }
  productList.innerHTML = products
    .map(
      (product) => `
      <div class="list-item">
        <div>
          <strong>${product.name}</strong>
          <span class="form-note">$${Number(product.price).toLocaleString("es-AR")}</span>
        </div>
        <div class="list-actions">
          <label class="checkbox">
            <input type="checkbox" data-featured="${product.id}" ${product.featured ? "checked" : ""}>
            Destacado
          </label>
          <a class="btn ghost" href="/product.html?id=${product.id}">Ver</a>
          <button class="btn ghost" type="button" data-product-delete="${product.id}">Eliminar</button>
        </div>
      </div>
    `
    )
    .join("");
}

categoryForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!categoryName?.value) {
    return;
  }
  await addCategory(categoryName.value);
  categoryName.value = "";
  await renderCategories();
});

productForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  productStatus.textContent = "Guardando producto...";
  const images = productImages?.files?.length ? await uploadImages(productImages.files) : [];
  const data = {
    name: productName.value.trim(),
    price: Number(productPrice.value),
    category: productCategory.value,
    sizes: productSizes.value ? productSizes.value.split(",").map((s) => s.trim()) : ["U"],
    colors: productColors.value ? productColors.value.split(",").map((c) => c.trim()) : ["Unico"],
    stock: Number(productStock.value || 0),
    featured: productFeatured.checked,
    description: productDescription.value.trim(),
    image: images[0] || "/images/placeholder.svg",
    images: images.length ? images : ["/images/placeholder.svg"],
  };
  await createProduct(data);
  productForm.reset();
  productStatus.textContent = "Producto guardado.";
  await renderProducts();
});

document.body.addEventListener("click", async (event) => {
  const deleteCategoryButton = event.target.closest("[data-category-delete]");
  if (deleteCategoryButton) {
    await deleteCategory(deleteCategoryButton.dataset.categoryDelete);
    await renderCategories();
  }

  const deleteProductButton = event.target.closest("[data-product-delete]");
  if (deleteProductButton) {
    await deleteProduct(deleteProductButton.dataset.productDelete);
    await renderProducts();
  }
});

document.body.addEventListener("change", async (event) => {
  const featuredToggle = event.target.closest("[data-featured]");
  if (featuredToggle) {
    await updateProduct(featuredToggle.dataset.featured, {
      featured: featuredToggle.checked,
    });
    await renderProducts();
  }
});

function friendlyAuthError(error, type) {
  const code = error?.code || "";
  if (code === "auth/email-already-in-use") {
    return "Ese email ya esta registrado. Probá iniciar sesion.";
  }
  if (code === "auth/invalid-email") {
    return "Email invalido. Revisalo y probá otra vez.";
  }
  if (code === "auth/weak-password") {
    return "La contrasena es muy corta. Usa al menos 6 caracteres.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Registro deshabilitado en Firebase. Activa Email/Password.";
  }
  if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
    return "Email o contrasena incorrectos.";
  }
  if (code === "auth/user-not-found") {
    return "No encontramos ese usuario. Registrate primero.";
  }
  if (type === "login") {
    return "No pudimos iniciar sesion. Verifica tus datos y probá otra vez.";
  }
  return "No pudimos crear la cuenta. Verifica los datos e intenta otra vez.";
}
