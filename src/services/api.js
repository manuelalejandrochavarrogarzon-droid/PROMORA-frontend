const BASE_URL = "https://promora-backend-4z5b.onrender.com/api";

const request = async (endpoint, options = {}) => {
  let response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "No fue posible conectar con el servidor de PROMORA. Verifica que el backend esté funcionando.",
    );
  }

  const contentType = response.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();

    if (!response.ok) {
      throw new Error(
        `Error del servidor (${response.status}). Verifica la ruta solicitada.`,
      );
    }

    throw new Error(
      "El servidor devolvió una respuesta inesperada. Verifica las rutas del backend.",
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "Ha ocurrido un error en la solicitud.");
  }

  return data;
};

// ==========================================
// AUTENTICACIÓN
// ==========================================

export const registerUser = async (userData) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const loginUser = async (credentials) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const changePassword = async (passwordData, token) =>
  request("/auth/change-password", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwordData),
  });

// ==========================================
// USUARIOS
// ==========================================

export const getCurrentUser = async (token) =>
  request("/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const updateCurrentUser = async (userData, token) =>
  request("/users/me", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });

// ADMIN: CONSULTAR TODOS LOS USUARIOS

export const getAllUsers = async (token, filters = {}) => {
  const params = new URLSearchParams();

  if (filters.role) {
    params.set("role", filters.role);
  }

  if (filters.search) {
    params.set("search", filters.search);
  }

  const query = params.toString();

  return request(`/users${query ? `?${query}` : ""}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ==========================================
// PROMOCIONES
// ==========================================

export const getPromotions = async () => request("/promotions");

export const getPromotionsByCategory = async (category) =>
  request(`/promotions?category=${encodeURIComponent(category)}`);

export const searchPromotions = async (search) =>
  request(`/promotions?search=${encodeURIComponent(search)}`);

export const getPromotionById = async (id) => request(`/promotions/${id}`);

export const getMyPromotions = async (token) =>
  request("/promotions/my-promotions", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const createPromotion = async (promotionData, token) =>
  request("/promotions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(promotionData),
  });

export const updatePromotion = async (id, promotionData, token) =>
  request(`/promotions/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(promotionData),
  });

export const deletePromotion = async (id, token) =>
  request(`/promotions/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const recordPromotionClick = async (id) =>
  request(`/promotions/${id}/click`, {
    method: "POST",
  });

// ADMIN: CONSULTAR TODAS LAS PROMOCIONES

export const getAllPromotionsAdmin = async (token, filters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.search) {
    params.set("search", filters.search);
  }

  const query = params.toString();

  return request(`/promotions/admin/all${query ? `?${query}` : ""}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ADMIN: ACTIVAR O PAUSAR PROMOCIÓN

export const updatePromotionStatusAdmin = async (id, status, token) =>
  request(`/promotions/admin/${id}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

// ADMIN: ELIMINAR CUALQUIER PROMOCIÓN

export const deletePromotionAdmin = async (id, token) =>
  request(`/promotions/admin/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// ==========================================
// ESTADÍSTICAS
// ==========================================

export const getMerchantStatistics = async (token) =>
  request("/statistics/merchant", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// ADMIN: ESTADÍSTICAS GENERALES

export const getAdminStatistics = async (token) =>
  request("/statistics/admin", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// ==========================================
// FAVORITOS
// ==========================================

export const getFavorites = async (token) =>
  request("/favorites", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const addFavorite = async (promotionId, token) =>
  request(`/favorites/${promotionId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const removeFavorite = async (promotionId, token) =>
  request(`/favorites/${promotionId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
