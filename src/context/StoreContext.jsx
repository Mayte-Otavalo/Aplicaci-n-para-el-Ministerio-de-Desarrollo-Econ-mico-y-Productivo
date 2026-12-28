import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_ORGANIZATION,
  INITIAL_PRODUCTS,
} from '../data/mockData';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  cart: 'fvb_cart_v1',
  orders: 'fvb_orders_v1',
  products: 'fvb_products_v1',
  categories: 'fvb_categories_v1',
  org: 'fvb_org_v1',
  adminSession: 'fvb_admin_demo_session_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [organization, setOrganization] = useState(() =>
    readStorage(STORAGE_KEYS.org, INITIAL_ORGANIZATION)
  );
  const [categories, setCategories] = useState(() =>
    readStorage(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [products, setProducts] = useState(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    readStorage(STORAGE_KEYS.adminSession, false)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignorar si el navegador bloquea almacenamiento
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.org, JSON.stringify(organization));
    } catch {}
  }, [organization]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.adminSession,
        JSON.stringify(isAdminAuthenticated)
      );
    } catch {}
  }, [isAdminAuthenticated]);

  const addToCart = (product, quantity = 1) => {
    if (!product?.disponible) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productoId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productoId === product.id
            ? { ...item, cantidad: item.cantidad + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productoId: product.id,
          nombre: product.nombre,
          precio: product.precio,
          unidad: product.unidad,
          imagenUrl: product.imagenUrl,
          cantidad: quantity,
        },
      ];
    });
  };

  const updateCartQuantity = (productoId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productoId === productoId
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const removeFromCart = (productoId) => {
    setCart((prev) => prev.filter((item) => item.productoId !== productoId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.cantidad, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [cart]
  );

  const submitOrder = ({
    clienteNombre,
    clienteTelefono,
    modalidadEntrega,
    direccionONota,
  }) => {
    const codeNum = 1004 + orders.length;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder = {
      id: `ord-${Date.now()}`,
      codigoPedido: `FVB-${codeNum}`,
      clienteNombre: clienteNombre.trim(),
      clienteTelefono: clienteTelefono.trim(),
      modalidadEntrega,
      direccionONota: direccionONota.trim() || 'Sin observaciones adicionales.',
      items: cart.map((item) => ({
        productoId: item.productoId,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
      })),
      subtotalReferencial: Number(cartSubtotal.toFixed(2)),
      estado: 'Nuevo',
      creadoEn: formattedDate,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId, estado) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, estado } : order))
    );
  };

  const toggleProductAvailability = (productId) => {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId ? { ...prod, disponible: !prod.disponible } : prod
      )
    );
  };

  const addDemoProduct = (payload) => {
    const newProduct = {
      id: `prod-${Date.now()}`,
      nombre: payload.nombre.trim(),
      categoriaId: payload.categoriaId,
      precio: Number(payload.precio) || 0,
      unidad: payload.unidad?.trim() || 'Presentación artesanal',
      descripcion: payload.descripcion.trim(),
      historiaProducto:
        payload.historiaProducto?.trim() ||
        'Elaborado artesanalmente en pequeños lotes en Finca Villa Bonita.',
      imagenUrl: payload.imagenUrl || '/images/prod-cacao.jpg',
      organizacionNombre: organization.nombre,
      disponible: true,
      destacado: false,
      etiquetaArtesanal: payload.etiquetaArtesanal?.trim() || 'Hecho a mano',
    };
    setProducts((prev) => [newProduct, ...prev]);
  };

  const addDemoCategory = (nombre, descripcionCorta) => {
    const newCat = {
      id: `cat-${Date.now()}`,
      nombre: nombre.trim(),
      orden: categories.length + 1,
      activa: true,
      descripcionCorta: descripcionCorta?.trim() || 'Selección artesanal',
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const toggleCategoryActive = (catId) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === catId ? { ...cat, activa: !cat.activa } : cat))
    );
  };

  const updateOrganization = (updates) => {
    setOrganization((prev) => ({
      ...prev,
      ...updates,
      actualizadoEn: new Date().toISOString().slice(0, 10),
    }));
  };

  const resetDemoData = () => {
    setOrganization(INITIAL_ORGANIZATION);
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
  };

  const loginAdmin = () => setIsAdminAuthenticated(true);
  const logoutAdmin = () => setIsAdminAuthenticated(false);

  const value = {
    organization,
    categories,
    products,
    orders,
    cart,
    cartCount,
    cartSubtotal,
    isAdminAuthenticated,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    submitOrder,
    updateOrderStatus,
    toggleProductAvailability,
    addDemoProduct,
    addDemoCategory,
    toggleCategoryActive,
    updateOrganization,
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
