import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_ORGANIZATION,
  INITIAL_PRODUCTS,
} from '../data/mockData';
import { auth, isFirebaseConfigured } from '../services/firebase';
import { isEmailConfigured } from '../services/config';
import { sendOrderEmailNotification } from '../services/emailNotificationService';
import {
  createCategoryDoc,
  createOrderDoc,
  createProductDoc,
  deleteCategoryDoc,
  deleteOrderDoc,
  deleteOrdersBatch,
  deleteProductDoc,
  reorderCategoriesBatch,
  saveOrganizationProfile,
  seedInitialFirestoreData,
  subscribeCategories,
  subscribeOrders,
  subscribeOrganization,
  subscribeProducts,
  updateCategoryDoc,
  updateOrderStatusDoc,
  updateProductDoc,
} from '../services/firestoreService';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  cart: 'fvb_cart_v1',
  orders: 'fvb_orders_v1',
  products: 'fvb_products_v1',
  categories: 'fvb_categories_v1',
  org: 'fvb_org_v1',
  adminSession: 'fvb_admin_demo_session_v1',
  firestoreCache: 'fvb_firestore_cache_v1',
};

function readFirestoreCache() {
  const cached = readStorage(STORAGE_KEYS.firestoreCache, null);
  if (!cached || typeof cached !== 'object') return null;
  return cached;
}

function writeFirestoreCache(partial) {
  try {
    const prev = readFirestoreCache() || {};
    localStorage.setItem(
      STORAGE_KEYS.firestoreCache,
      JSON.stringify({ ...prev, ...partial, cachedAt: Date.now() })
    );
  } catch {
    // Ignorar si el almacenamiento local está lleno o bloqueado
  }
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapFirebaseAuthError(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Correo o contraseña incorrectos. Verifica las credenciales registradas en Firebase Authentication.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/user-disabled':
      return 'Esta cuenta administrativa ha sido deshabilitada.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos e inténtalo de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Verifica tu red para autenticarte con Firebase.';
    default:
      return 'No se pudo iniciar sesión. Revisa tu configuración de Firebase Authentication.';
  }
}

function sortByOrder(list) {
  return [...list].sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0));
}

function sortOrdersByNewest(list) {
  return [...list].sort((a, b) => {
    const aSec = a.creadoServerAt?.seconds ?? 0;
    const bSec = b.creadoServerAt?.seconds ?? 0;
    if (aSec !== bSec) return bSec - aSec;
    return String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''));
  });
}

export function StoreProvider({ children }) {
  const storageMode = isFirebaseConfigured ? 'firebase' : 'demo';
  const cachedSnapshot = useMemo(
    () => (isFirebaseConfigured ? readFirestoreCache() : null),
    []
  );

  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [organization, setOrganization] = useState(() =>
    isFirebaseConfigured
      ? cachedSnapshot?.organization || INITIAL_ORGANIZATION
      : readStorage(STORAGE_KEYS.org, INITIAL_ORGANIZATION)
  );
  const [organizationExistsInDb, setOrganizationExistsInDb] = useState(
    !isFirebaseConfigured || Boolean(cachedSnapshot?.organization)
  );
  const [categories, setCategories] = useState(() =>
    sortByOrder(
      isFirebaseConfigured
        ? cachedSnapshot?.categories || []
        : readStorage(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
    )
  );
  const [products, setProducts] = useState(() =>
    isFirebaseConfigured
      ? cachedSnapshot?.products || []
      : readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState(() =>
    sortOrdersByNewest(
      isFirebaseConfigured
        ? []
        : readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
    )
  );
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));

  const [adminUser, setAdminUser] = useState(() => {
    if (isFirebaseConfigured) return null;
    const saved = readStorage(STORAGE_KEYS.adminSession, false);
    if (saved && typeof saved === 'object' && saved.email) return saved;
    if (saved === true) {
      return { email: 'admin@fincavillabonita.ec', uid: 'demo-admin' };
    }
    return null;
  });
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [dataLoading, setDataLoading] = useState(
    isFirebaseConfigured && !(cachedSnapshot?.products?.length > 0)
  );
  const [syncError, setSyncError] = useState('');

  const isAdminAuthenticated = Boolean(adminUser);

  // Monitoreo de conexión móvil / rural (Paso 6.2)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Suscripción a Firebase Authentication (Paso 2.3)
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAdminUser({
          uid: user.uid,
          email: user.email || 'admin@fincavillabonita.ec',
        });
      } else {
        setAdminUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Suscripciones públicas en tiempo real a Cloud Firestore (organizacion, categorias, productos)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setDataLoading(false);
      return;
    }

    let orgReady = false;
    let catsReady = false;
    let prodsReady = false;
    const checkLoaded = () => {
      if (orgReady && catsReady && prodsReady) {
        setDataLoading(false);
      }
    };

    const handleError = (err) => {
      console.error('Error de sincronización Firestore:', err);
      setSyncError(
        err?.code === 'permission-denied'
          ? 'Permiso denegado en Cloud Firestore. Verifica que las reglas de firestore.rules estén publicadas.'
          : 'No se pudo sincronizar con Cloud Firestore. Verifica tu conexión.'
      );
      setDataLoading(false);
    };

    const unsubOrg = subscribeOrganization((docData) => {
      orgReady = true;
      setSyncError('');
      if (docData) {
        setOrganizationExistsInDb(true);
        const mergedOrg = {
          ...INITIAL_ORGANIZATION,
          ...docData,
          pilares:
            Array.isArray(docData.pilares) && docData.pilares.length > 0
              ? docData.pilares
              : INITIAL_ORGANIZATION.pilares,
        };
        setOrganization(mergedOrg);
        writeFirestoreCache({ organization: mergedOrg });
      } else {
        setOrganizationExistsInDb(false);
        setOrganization(INITIAL_ORGANIZATION);
      }
      checkLoaded();
    }, handleError);

    const unsubCats = subscribeCategories((items) => {
      catsReady = true;
      setSyncError('');
      const ordered = sortByOrder(items);
      setCategories(ordered);
      writeFirestoreCache({ categories: ordered });
      checkLoaded();
    }, handleError);

    const unsubProds = subscribeProducts((items) => {
      prodsReady = true;
      setSyncError('');
      setProducts(items);
      writeFirestoreCache({ products: items });
      checkLoaded();
    }, handleError);

    return () => {
      unsubOrg();
      unsubCats();
      unsubProds();
    };
  }, []);

  // Suscripción privada a pedidos (solo administradores autenticados por REQ-06)
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    if (!isAdminAuthenticated) {
      setOrders([]);
      return;
    }

    const unsubOrders = subscribeOrders(
      (items) => {
        setOrders(sortOrdersByNewest(items));
      },
      (err) => {
        console.error('Error al leer pedidos en Firestore:', err);
        setSyncError(
          'No se pudieron cargar los pedidos. Revisa los permisos de la colección pedidos en firestore.rules.'
        );
      }
    );

    return () => unsubOrders();
  }, [isAdminAuthenticated]);

  // Persistencia del carrito siempre en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignorar si el navegador bloquea almacenamiento
    }
  }, [cart]);

  // Persistencia local solo en modo demo (sin Firebase .env)
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.org, JSON.stringify(organization));
    } catch {}
  }, [organization]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.adminSession, JSON.stringify(adminUser));
    } catch {}
  }, [adminUser]);

  // Sincronización en vivo del carrito con los productos vigentes del catálogo
  const syncedCart = useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    const activeCatSet = new Set(
      categories.filter((c) => c.activa).map((c) => c.id)
    );
    const hasCatalogLoaded = !dataLoading && products.length > 0;

    return cart.map((item) => {
      const liveProduct = productMap.get(item.productoId);
      if (!liveProduct) {
        return {
          ...item,
          disponible: !hasCatalogLoaded,
          motivoNoDisponible: hasCatalogLoaded
            ? 'Este producto ya no está en el catálogo.'
            : '',
        };
      }
      const categoryVisible =
        categories.length === 0 || activeCatSet.has(liveProduct.categoriaId);
      const isAvailable = Boolean(liveProduct.disponible) && categoryVisible;

      return {
        ...item,
        nombre: liveProduct.nombre,
        precio: Number(liveProduct.precio) || 0,
        unidad: liveProduct.unidad,
        imagenUrl: liveProduct.imagenUrl,
        disponible: isAvailable,
        motivoNoDisponible: !liveProduct.disponible
          ? 'Marcado como agotado temporalmente.'
          : !categoryVisible
          ? 'Su categoría está oculta temporalmente.'
          : '',
      };
    });
  }, [cart, products, categories, dataLoading]);

  const unavailableCartItems = useMemo(
    () => syncedCart.filter((item) => item.disponible === false),
    [syncedCart]
  );

  // Carrito de compras
  const addToCart = (product, quantity = 1) => {
    if (!product?.disponible) return;
    const safeQty = Math.max(1, Math.min(99, Math.round(Number(quantity) || 1)));
    setCart((prev) => {
      const existing = prev.find((item) => item.productoId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productoId === product.id
            ? { ...item, cantidad: Math.min(99, item.cantidad + safeQty) }
            : item
        );
      }
      return [
        ...prev,
        {
          productoId: product.id,
          nombre: product.nombre,
          precio: Number(product.precio) || 0,
          unidad: product.unidad,
          imagenUrl: product.imagenUrl,
          cantidad: safeQty,
        },
      ];
    });
  };

  const updateCartQuantity = (productoId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productoId === productoId
            ? { ...item, cantidad: Math.min(99, item.cantidad + delta) }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const removeFromCart = (productoId) => {
    setCart((prev) => prev.filter((item) => item.productoId !== productoId));
  };

  const removeUnavailableCartItems = () => {
    const unavailableIds = new Set(
      unavailableCartItems.map((item) => item.productoId)
    );
    if (unavailableIds.size === 0) return;
    setCart((prev) =>
      prev.filter((item) => !unavailableIds.has(item.productoId))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => syncedCart.reduce((acc, item) => acc + item.cantidad, 0),
    [syncedCart]
  );

  const cartSubtotal = useMemo(
    () =>
      syncedCart.reduce(
        (acc, item) =>
          acc + (item.disponible === false ? 0 : item.precio * item.cantidad),
        0
      ),
    [syncedCart]
  );

  // Pedidos (REQ-04 — alineado a validPublicOrder en firestore.rules)
  const submitOrder = async ({
    clienteNombre,
    clienteTelefono,
    modalidadEntrega,
    direccionONota,
  }) => {
    const cleanName = String(clienteNombre || '').trim();
    const cleanPhone = String(clienteTelefono || '').trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const validModes = ['Retiro en finca', 'Entrega a coordinar'];
    const cleanMode = validModes.includes(modalidadEntrega)
      ? modalidadEntrega
      : 'Retiro en finca';

    if (cleanName.length < 2 || cleanName.length > 120) {
      throw new Error(
        'Ingresa tu nombre completo (entre 2 y 120 caracteres).'
      );
    }
    if (phoneDigits.length < 7 || cleanPhone.length > 30) {
      throw new Error(
        'Ingresa un número de teléfono o WhatsApp válido (mínimo 7 dígitos).'
      );
    }
    if (unavailableCartItems.length > 0) {
      throw new Error(
        'Hay productos agotados en tu carrito. Retíralos antes de enviar tu pedido.'
      );
    }
    if (syncedCart.length === 0) {
      throw new Error('Tu carrito está vacío. Agrega al menos un producto.');
    }
    if (syncedCart.length > 50) {
      throw new Error('El pedido supera el máximo de 50 ítems permitidos.');
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const shortCode = String(Date.now()).slice(-4);
    const itemsPayload = syncedCart.map((item) => ({
      productoId: item.productoId,
      nombre: item.nombre,
      precio: Number(item.precio) || 0,
      cantidad: item.cantidad,
    }));
    const computedSubtotal = Number(
      itemsPayload
        .reduce((acc, item) => acc + item.precio * item.cantidad, 0)
        .toFixed(2)
    );

    const basePayload = {
      codigoPedido: `FVB-${shortCode}`,
      clienteNombre: cleanName,
      clienteTelefono: cleanPhone,
      modalidadEntrega: cleanMode,
      direccionONota:
        String(direccionONota || '').trim() || 'Sin observaciones adicionales.',
      items: itemsPayload,
      subtotalReferencial: computedSubtotal,
      estado: 'Nuevo',
      creadoEn: formattedDate,
    };

    if (isFirebaseConfigured) {
      const created = await createOrderDoc(basePayload);
      clearCart();
      const emailResult = await sendOrderEmailNotification(
        created,
        organization
      );
      return { ...created, emailAlertSent: emailResult.sent };
    }

    const newOrder = {
      id: `ord-${Date.now()}`,
      ...basePayload,
    };
    setOrders((prev) => sortOrdersByNewest([newOrder, ...prev]));
    clearCart();
    const emailResult = await sendOrderEmailNotification(
      newOrder,
      organization
    );
    return { ...newOrder, emailAlertSent: emailResult.sent };
  };

  const updateOrderStatus = async (orderId, estado) => {
    const allowed = ['Nuevo', 'En revisión', 'Atendido'];
    if (!allowed.includes(estado)) return;
    if (isFirebaseConfigured) {
      await updateOrderStatusDoc(orderId, estado);
      return;
    }
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, estado } : order))
    );
  };

  const deleteOrder = async (orderId) => {
    if (isFirebaseConfigured) {
      await deleteOrderDoc(orderId);
      return;
    }
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const clearPilotOrders = async (onlyAttended = false) => {
    const targets = onlyAttended
      ? orders.filter((o) => o.estado === 'Atendido')
      : orders;
    if (targets.length === 0) return 0;

    const targetIds = targets.map((o) => o.id);
    if (isFirebaseConfigured) {
      await deleteOrdersBatch(targetIds);
    } else {
      const idSet = new Set(targetIds);
      setOrders((prev) => prev.filter((o) => !idSet.has(o.id)));
    }
    return targetIds.length;
  };

  // Productos (CRUD completo — Semana 3)
  const toggleProductAvailability = async (productId) => {
    const current = products.find((p) => p.id === productId);
    if (!current) return;
    if (isFirebaseConfigured) {
      await updateProductDoc(productId, { disponible: !current.disponible });
      return;
    }
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId ? { ...prod, disponible: !prod.disponible } : prod
      )
    );
  };

  const createProduct = async (payload) => {
    const trimmedName = (payload.nombre || '').trim();
    if (!trimmedName) {
      throw new Error('Ingresa el nombre del producto.');
    }
    const numericPrice = Number(payload.precio);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      throw new Error('Ingresa un precio referencial válido.');
    }
    if (!payload.categoriaId) {
      throw new Error('Selecciona una categoría para el producto.');
    }

    const clean = {
      nombre: trimmedName,
      categoriaId: payload.categoriaId,
      precio: Number(numericPrice.toFixed(2)),
      unidad: payload.unidad?.trim() || 'Presentación artesanal',
      descripcion: (payload.descripcion || '').trim(),
      historiaProducto:
        payload.historiaProducto?.trim() ||
        'Elaborado artesanalmente en pequeños lotes en Finca Villa Bonita.',
      imagenUrl: payload.imagenUrl || '/images/prod-cacao.jpg',
      organizacionNombre:
        payload.organizacionNombre?.trim() || organization.nombre,
      disponible:
        payload.disponible !== undefined ? Boolean(payload.disponible) : true,
      destacado: Boolean(payload.destacado),
      etiquetaArtesanal: payload.etiquetaArtesanal?.trim() || 'Hecho a mano',
    };

    if (isFirebaseConfigured) {
      return await createProductDoc(clean);
    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      ...clean,
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = async (productId, updates) => {
    const current = products.find((p) => p.id === productId);
    if (!current) return;

    const clean = { ...updates };
    if (clean.nombre !== undefined) {
      const trimmedName = clean.nombre.trim();
      if (!trimmedName) {
        throw new Error('El nombre del producto no puede quedar vacío.');
      }
      clean.nombre = trimmedName;
    }
    if (clean.precio !== undefined) {
      const numericPrice = Number(clean.precio);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        throw new Error('Ingresa un precio referencial válido.');
      }
      clean.precio = Number(numericPrice.toFixed(2));
    }
    if (clean.unidad !== undefined) {
      clean.unidad = clean.unidad.trim() || 'Presentación artesanal';
    }
    if (clean.descripcion !== undefined) {
      clean.descripcion = clean.descripcion.trim();
    }
    if (clean.historiaProducto !== undefined) {
      clean.historiaProducto = clean.historiaProducto.trim();
    }
    if (clean.organizacionNombre !== undefined) {
      clean.organizacionNombre =
        clean.organizacionNombre.trim() || organization.nombre;
    }
    if (clean.etiquetaArtesanal !== undefined) {
      clean.etiquetaArtesanal = clean.etiquetaArtesanal.trim();
    }
    if (clean.disponible !== undefined) {
      clean.disponible = Boolean(clean.disponible);
    }
    if (clean.destacado !== undefined) {
      clean.destacado = Boolean(clean.destacado);
    }

    if (isFirebaseConfigured) {
      await updateProductDoc(productId, clean);
      return;
    }

    setProducts((prev) =>
      prev.map((prod) => (prod.id === productId ? { ...prod, ...clean } : prod))
    );
  };

  const deleteProduct = async (productId) => {
    if (isFirebaseConfigured) {
      await deleteProductDoc(productId);
    } else {
      setProducts((prev) => prev.filter((prod) => prod.id !== productId));
    }
    setCart((prev) => prev.filter((item) => item.productoId !== productId));
  };

  const addDemoProduct = (payload) => createProduct(payload);

  // CRUD completo de Categorías (Paso 2.5)
  const createCategory = async ({
    nombre,
    descripcionCorta = '',
    orden,
    activa = true,
  }) => {
    const trimmedName = nombre.trim();
    if (!trimmedName) {
      throw new Error('Ingresa un nombre para la categoría.');
    }
    const duplicated = categories.some(
      (c) => c.nombre.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicated) {
      throw new Error(`Ya existe una categoría llamada "${trimmedName}".`);
    }

    const maxOrder = categories.reduce(
      (max, c) => Math.max(max, Number(c.orden) || 0),
      0
    );
    const parsedOrder =
      orden !== undefined && orden !== ''
        ? Math.max(1, Math.round(Number(orden) || 1))
        : maxOrder + 1;

    if (isFirebaseConfigured) {
      return await createCategoryDoc({
        nombre: trimmedName,
        descripcionCorta,
        orden: parsedOrder,
        activa,
      });
    }

    const newCat = {
      id: `cat-${Date.now()}`,
      nombre: trimmedName,
      orden: parsedOrder,
      activa: Boolean(activa),
      descripcionCorta: descripcionCorta.trim() || 'Selección artesanal',
    };
    setCategories((prev) => sortByOrder([...prev, newCat]));
    return newCat;
  };

  const updateCategory = async (categoryId, updates) => {
    const current = categories.find((c) => c.id === categoryId);
    if (!current) return;

    const cleanUpdates = { ...updates };
    if (cleanUpdates.nombre !== undefined) {
      const trimmedName = cleanUpdates.nombre.trim();
      if (!trimmedName) {
        throw new Error('El nombre de la categoría no puede quedar vacío.');
      }
      const duplicated = categories.some(
        (c) =>
          c.id !== categoryId &&
          c.nombre.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicated) {
        throw new Error(`Ya existe otra categoría llamada "${trimmedName}".`);
      }
      cleanUpdates.nombre = trimmedName;
    }

    if (cleanUpdates.orden !== undefined) {
      cleanUpdates.orden = Math.max(1, Math.round(Number(cleanUpdates.orden) || 1));
    }

    if (cleanUpdates.descripcionCorta !== undefined) {
      cleanUpdates.descripcionCorta =
        cleanUpdates.descripcionCorta.trim() || 'Selección artesanal';
    }

    if (isFirebaseConfigured) {
      await updateCategoryDoc(categoryId, cleanUpdates);
      return;
    }

    setCategories((prev) =>
      sortByOrder(
        prev.map((cat) =>
          cat.id === categoryId ? { ...cat, ...cleanUpdates } : cat
        )
      )
    );
  };

  const toggleCategoryActive = async (catId) => {
    const current = categories.find((c) => c.id === catId);
    if (!current) return;
    await updateCategory(catId, { activa: !current.activa });
  };

  const moveCategoryOrder = async (catId, direction) => {
    const sorted = sortByOrder(categories);
    const index = sorted.findIndex((c) => c.id === catId);
    if (index === -1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const swapped = [...sorted];
    const temp = swapped[index];
    swapped[index] = swapped[targetIndex];
    swapped[targetIndex] = temp;

    const normalized = swapped.map((cat, idx) => ({
      ...cat,
      orden: idx + 1,
    }));

    if (isFirebaseConfigured) {
      await reorderCategoriesBatch(normalized);
      return;
    }

    setCategories(normalized);
  };

  const deleteCategory = async (catId) => {
    const linkedProducts = products.filter((p) => p.categoriaId === catId);
    if (linkedProducts.length > 0) {
      throw new Error(
        `Esta categoría tiene ${linkedProducts.length} producto(s) asociado(s). Reasigna esos productos o simplemente ocúltala.`
      );
    }

    if (isFirebaseConfigured) {
      await deleteCategoryDoc(catId);
      return;
    }

    setCategories((prev) =>
      sortByOrder(prev.filter((cat) => cat.id !== catId)).map((cat, idx) => ({
        ...cat,
        orden: idx + 1,
      }))
    );
  };

  // Alias retrocompatible
  const addDemoCategory = (nombre, descripcionCorta) =>
    createCategory({ nombre, descripcionCorta });

  // Perfil e Historia de la Organización (Paso 2.4)
  const updateOrganization = async (updates) => {
    const trimmedName = (updates.nombre ?? organization.nombre).trim();
    if (!trimmedName) {
      throw new Error('El nombre de la organización es obligatorio.');
    }

    const nextOrg = {
      ...organization,
      ...updates,
      nombre: trimmedName,
      actualizadoEn: new Date().toISOString().slice(0, 10),
    };

    if (isFirebaseConfigured) {
      await saveOrganizationProfile(nextOrg);
      return;
    }

    setOrganization(nextOrg);
  };

  // Inicializar datos base en Firestore (solo cuando está vacío)
  const seedFirestoreDemoData = async () => {
    if (!isFirebaseConfigured) {
      resetDemoData();
      return;
    }
    await seedInitialFirestoreData({
      organization: INITIAL_ORGANIZATION,
      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
    });
  };

  const resetDemoData = () => {
    if (isFirebaseConfigured) return;
    setOrganization(INITIAL_ORGANIZATION);
    setCategories(sortByOrder(INITIAL_CATEGORIES));
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
  };

  // Autenticación Administrador (Paso 2.3)
  const loginAdmin = async (email = '', password = '') => {
    if (isFirebaseConfigured && auth) {
      try {
        const credential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        return credential.user;
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err?.code));
      }
    }

    const demoUser = {
      email: email.trim() || 'admin@fincavillabonita.ec',
      uid: 'demo-admin',
    };
    setAdminUser(demoUser);
    return demoUser;
  };

  const logoutAdmin = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      return;
    }
    setAdminUser(null);
  };

  const value = {
    storageMode,
    isFirebaseConfigured,
    isEmailConfigured,
    isOnline,
    organizationExistsInDb,
    authLoading,
    dataLoading,
    syncError,
    adminUser,
    organization,
    categories,
    products,
    orders,
    cart: syncedCart,
    unavailableCartItems,
    cartCount,
    cartSubtotal,
    isAdminAuthenticated,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    removeUnavailableCartItems,
    clearCart,
    submitOrder,
    updateOrderStatus,
    deleteOrder,
    clearPilotOrders,
    toggleProductAvailability,
    createProduct,
    updateProduct,
    deleteProduct,
    addDemoProduct,
    addDemoCategory,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    moveCategoryOrder,
    deleteCategory,
    updateOrganization,
    seedFirestoreDemoData,
    resetDemoData,
    loginAdmin,
    logoutAdmin,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
