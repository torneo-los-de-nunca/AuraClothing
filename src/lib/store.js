import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, firebaseReady, storage } from "../firebase.js";
import localCategories from "../data/categories.js";
import localProducts from "../data/products.js";

async function getCategories() {
  if (!firebaseReady || !db) {
    return localCategories;
  }
  const snapshot = await getDocs(query(collection(db, "categories"), orderBy("name")));
  if (snapshot.empty) {
    return localCategories;
  }
  return snapshot.docs.map((docSnap) => docSnap.data().name);
}

async function getCategoryDocs() {
  if (!firebaseReady || !db) {
    return localCategories.map((name) => ({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
    }));
  }
  const snapshot = await getDocs(query(collection(db, "categories"), orderBy("name")));
  if (snapshot.empty) {
    return localCategories.map((name) => ({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
    }));
  }
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

async function getProducts() {
  if (!firebaseReady || !db) {
    return localProducts;
  }
  const snapshot = await getDocs(collection(db, "products"));
  if (snapshot.empty) {
    return localProducts;
  }
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

async function addCategory(name) {
  if (!firebaseReady || !db) {
    return;
  }
  const clean = name.trim();
  if (!clean) {
    return;
  }
  await setDoc(doc(db, "categories", clean.toLowerCase().replace(/\s+/g, "-")), {
    name: clean,
  });
}

async function deleteCategory(categoryId) {
  if (!firebaseReady || !db) {
    return;
  }
  await deleteDoc(doc(db, "categories", categoryId));
}

async function createProduct(product) {
  if (!firebaseReady || !db) {
    return;
  }
  const productId = doc(collection(db, "products")).id;
  await setDoc(doc(db, "products", productId), product);
}

async function updateProduct(productId, updates) {
  if (!firebaseReady || !db) {
    return;
  }
  await updateDoc(doc(db, "products", productId), updates);
}

async function deleteProduct(productId) {
  if (!firebaseReady || !db) {
    return;
  }
  await deleteDoc(doc(db, "products", productId));
}

async function uploadImages(files) {
  if (!firebaseReady || !storage) {
    return [];
  }
  const uploads = Array.from(files).map(async (file) => {
    const fileRef = ref(storage, `products/${Date.now()}-${file.name}`);
    await uploadBytes(fileRef, file);
    return getDownloadURL(fileRef);
  });
  return Promise.all(uploads);
}

export {
  addCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCategoryDocs,
  getCategories,
  getProducts,
  updateProduct,
  uploadImages,
};
