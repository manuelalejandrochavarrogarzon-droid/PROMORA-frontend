class ThirdPartyApi {
  constructor(baseUrl) {
    this._baseUrl = baseUrl;
  }

  // MÉTODO GENERAL PARA REALIZAR SOLICITUDES

  _request(url, options = {}) {
    return fetch(`${this._baseUrl}${url}`, options).then((response) => {
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return response.json();
    });
  }

  // OBTENER TODOS LOS PRODUCTOS (GET)

  getProducts() {
    return this._request("/products?limit=30");
  }

  // OBTENER UN PRODUCTO POR SU ID (GET)

  getProductById(productId) {
    return this._request(`/products/${productId}`);
  }

  // BUSCAR PRODUCTOS (GET)

  searchProducts(query) {
    return this._request(`/products/search?q=${encodeURIComponent(query)}`);
  }

  // OBTENER CATEGORÍAS (GET)

  getCategories() {
    return this._request("/products/category-list");
  }

  // OBTENER PRODUCTOS POR CATEGORÍA (GET)

  getProductsByCategory(category) {
    return this._request(`/products/category/${encodeURIComponent(category)}`);
  }

  // AGREGAR UN PRODUCTO (POST)

  addProduct(productData) {
    return this._request("/products/add", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(productData),
    });
  }
}

// CONFIGURACIÓN DE LA API

const api = new ThirdPartyApi("https://dummyjson.com");

export default api;
