import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

export const COLLECTIONS = {
  ORGANIZATION: 'organizacion',
  CATEGORIES: 'categorias',
  PRODUCTS: 'productos',
  ORDERS: 'pedidos',
};

const ORGANIZATION_DOC_ID = 'principal';

function requireDb() {
  if (!db) {
    throw new Error('Firebase Firestore no está configurado en el archivo .env.');
  }
  return db;
}

export function subscribeOrganization(onData, onError) {
  const firestore = requireDb();
  const ref = doc(firestore, COLLECTIONS.ORGANIZATION, ORGANIZATION_DOC_ID);
  return onSnapshot(
    ref,
    (snapshot) => {
      onData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeCategories(onData, onError) {
  const firestore = requireDb();
  const q = query(
    collection(firestore, COLLECTIONS.CATEGORIES),
    orderBy('orden', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeProducts(onData, onError) {
  const firestore = requireDb();
  const q = query(collection(firestore, COLLECTIONS.PRODUCTS));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeOrders(onData, onError) {
  const firestore = requireDb();
  const q = query(
    collection(firestore, COLLECTIONS.ORDERS),
    orderBy('creadoEn', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveOrganizationProfile(updates) {
  const firestore = requireDb();
  const ref = doc(firestore, COLLECTIONS.ORGANIZATION, ORGANIZATION_DOC_ID);
  const payload = {
    ...updates,
    actualizadoEn: new Date().toISOString().slice(0, 10),
    actualizadoServerAt: serverTimestamp(),
  };
  await setDoc(ref, payload, { merge: true });
  return payload;
}

export async function createCategoryDoc({
  nombre,
  descripcionCorta = '',
  orden = 1,
  activa = true,
  iconoOpcional = '',
}) {
  const firestore = requireDb();
  const payload = {
    nombre: nombre.trim(),
    descripcionCorta: descripcionCorta.trim() || 'Selección artesanal',
    orden: Math.max(1, Math.round(Number(orden) || 1)),
    activa: Boolean(activa),
    iconoOpcional: iconoOpcional.trim(),
    creadoEn: serverTimestamp(),
  };
  const ref = await addDoc(collection(firestore, COLLECTIONS.CATEGORIES), payload);
  return { id: ref.id, ...payload };
}

export async function updateCategoryDoc(categoryId, updates) {
  const firestore = requireDb();
  const ref = doc(firestore, COLLECTIONS.CATEGORIES, categoryId);
  const clean = { ...updates };
  if (typeof clean.nombre === 'string') clean.nombre = clean.nombre.trim();
  if (typeof clean.descripcionCorta === 'string') {
    clean.descripcionCorta = clean.descripcionCorta.trim();
  }
  if (clean.orden !== undefined) {
    clean.orden = Math.max(1, Math.round(Number(clean.orden) || 1));
  }
  if (clean.activa !== undefined) {
    clean.activa = Boolean(clean.activa);
  }
  await updateDoc(ref, clean);
}

export async function deleteCategoryDoc(categoryId) {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, COLLECTIONS.CATEGORIES, categoryId));
}

export async function reorderCategoriesBatch(orderedCategories) {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  orderedCategories.forEach((cat, idx) => {
    const ref = doc(firestore, COLLECTIONS.CATEGORIES, cat.id);
    batch.update(ref, { orden: idx + 1 });
  });
  await batch.commit();
}

export async function createProductDoc(payload) {
  const firestore = requireDb();
  const clean = {
    nombre: payload.nombre.trim(),
    categoriaId: payload.categoriaId,
    precio: Number(payload.precio) || 0,
    unidad: payload.unidad?.trim() || 'Presentación artesanal',
    descripcion: payload.descripcion.trim(),
    historiaProducto:
      payload.historiaProducto?.trim() ||
      'Elaborado artesanalmente en pequeños lotes en Finca Villa Bonita.',
    imagenUrl: payload.imagenUrl || '/images/prod-cacao.jpg',
    organizacionNombre: payload.organizacionNombre || 'Finca Villa Bonita',
    disponible: payload.disponible !== undefined ? Boolean(payload.disponible) : true,
    destacado: Boolean(payload.destacado),
    etiquetaArtesanal: payload.etiquetaArtesanal?.trim() || 'Hecho a mano',
    creadoEn: serverTimestamp(),
  };
  const ref = await addDoc(collection(firestore, COLLECTIONS.PRODUCTS), clean);
  return { id: ref.id, ...clean };
}

export async function updateProductDoc(productId, updates) {
  const firestore = requireDb();
  const clean = { ...updates };
  if (typeof clean.nombre === 'string') clean.nombre = clean.nombre.trim();
  if (typeof clean.unidad === 'string') clean.unidad = clean.unidad.trim();
  if (typeof clean.descripcion === 'string') {
    clean.descripcion = clean.descripcion.trim();
  }
  if (typeof clean.historiaProducto === 'string') {
    clean.historiaProducto = clean.historiaProducto.trim();
  }
  if (typeof clean.etiquetaArtesanal === 'string') {
    clean.etiquetaArtesanal = clean.etiquetaArtesanal.trim();
  }
  if (typeof clean.organizacionNombre === 'string') {
    clean.organizacionNombre = clean.organizacionNombre.trim();
  }
  if (clean.precio !== undefined) {
    clean.precio = Math.max(0, Number(clean.precio) || 0);
  }
  if (clean.disponible !== undefined) {
    clean.disponible = Boolean(clean.disponible);
  }
  if (clean.destacado !== undefined) {
    clean.destacado = Boolean(clean.destacado);
  }
  await updateDoc(doc(firestore, COLLECTIONS.PRODUCTS, productId), clean);
}

export async function deleteProductDoc(productId) {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, COLLECTIONS.PRODUCTS, productId));
}

export async function createOrderDoc(orderPayload) {
  const firestore = requireDb();
  const payload = {
    ...orderPayload,
    estado: 'Nuevo',
    creadoServerAt: serverTimestamp(),
  };
  const ref = await addDoc(collection(firestore, COLLECTIONS.ORDERS), payload);
  return { id: ref.id, ...payload };
}

export async function updateOrderStatusDoc(orderId, estado) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, COLLECTIONS.ORDERS, orderId), { estado });
}

export async function deleteOrderDoc(orderId) {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, COLLECTIONS.ORDERS, orderId));
}

export async function deleteOrdersBatch(orderIds) {
  if (!Array.isArray(orderIds) || orderIds.length === 0) return;
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  orderIds.forEach((id) => {
    batch.delete(doc(firestore, COLLECTIONS.ORDERS, id));
  });
  await batch.commit();
}

export async function seedInitialFirestoreData({
  organization,
  categories,
  products,
}) {
  const firestore = requireDb();
  const batch = writeBatch(firestore);

  batch.set(
    doc(firestore, COLLECTIONS.ORGANIZATION, ORGANIZATION_DOC_ID),
    {
      ...organization,
      actualizadoEn: new Date().toISOString().slice(0, 10),
      actualizadoServerAt: serverTimestamp(),
    },
    { merge: true }
  );

  categories.forEach((cat, idx) => {
    const { id, ...rest } = cat;
    batch.set(
      doc(firestore, COLLECTIONS.CATEGORIES, id),
      {
        ...rest,
        orden: Math.max(1, Math.round(Number(rest.orden) || idx + 1)),
        activa: Boolean(rest.activa),
        creadoEn: serverTimestamp(),
      },
      { merge: true }
    );
  });

  products.forEach((prod) => {
    const { id, ...rest } = prod;
    batch.set(
      doc(firestore, COLLECTIONS.PRODUCTS, id),
      {
        ...rest,
        precio: Number(rest.precio) || 0,
        disponible: Boolean(rest.disponible),
        creadoEn: serverTimestamp(),
      },
      { merge: true }
    );
  });

  await batch.commit();
}
