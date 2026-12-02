import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getPromotions,
  searchPromotions,
  recordPromotionClick,
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../../services/api";

import { useAuth } from "../../contexts/AuthContext";

import "./TopDiscounts.css";

// Formatear precios en pesos colombianos
function formatPrice(price) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price || 0);
}

function TopDiscounts() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleProducts, setVisibleProducts] = useState(3);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingPromotion, setLoadingPromotion] = useState(null);

  // FAVORITOS
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loadingFavorite, setLoadingFavorite] = useState(null);
  const [favoriteMessage, setFavoriteMessage] = useState("");

  // Ordenar promociones de mayor a menor descuento
  function sortPromotions(promotions) {
    return [...promotions].sort(
      (a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0),
    );
  }

  // Cargar promociones desde nuestra API
  async function loadProducts() {
    setIsLoading(true);
    setError("");

    try {
      const data = await getPromotions();

      setProducts(sortPromotions(data.promotions || []));
      setVisibleProducts(3);
    } catch (err) {
      console.error("Error al obtener promociones:", err);
      setError("No fue posible cargar las promociones.");
    } finally {
      setIsLoading(false);
    }
  }

  // Cargar favoritos del usuario autenticado
  async function loadFavorites() {
    if (!isAuthenticated || !token) {
      setFavoriteIds([]);
      return;
    }

    try {
      const data = await getFavorites(token);

      setFavoriteIds((data.favorites || []).map((promotion) => promotion._id));
    } catch (err) {
      console.error("Error al cargar favoritos:", err);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [token, isAuthenticated]);

  // Comprobar si una promoción está guardada
  function isFavorite(promotionId) {
    return favoriteIds.includes(promotionId);
  }

  // Agregar o eliminar favoritos
  async function handleToggleFavorite(promotion) {
    if (!isAuthenticated || !token) {
      navigate("/signin");
      return;
    }

    const promotionId = promotion._id;

    if (loadingFavorite === promotionId) return;

    setLoadingFavorite(promotionId);
    setFavoriteMessage("");

    const wasFavorite = isFavorite(promotionId);

    try {
      if (wasFavorite) {
        await removeFavorite(promotionId, token);

        setFavoriteIds((previous) =>
          previous.filter((id) => id !== promotionId),
        );

        setFavoriteMessage("Promoción eliminada de favoritos.");
      } else {
        await addFavorite(promotionId, token);

        setFavoriteIds((previous) =>
          previous.includes(promotionId)
            ? previous
            : [...previous, promotionId],
        );

        setFavoriteMessage("¡Promoción guardada en favoritos!");
      }
    } catch (err) {
      console.error("Error al actualizar favoritos:", err);

      setFavoriteMessage(
        err.message || "No fue posible actualizar tus favoritos.",
      );
    } finally {
      setLoadingFavorite(null);
    }
  }

  // Buscar promociones
  async function handleSearch(event) {
    event.preventDefault();

    const query = searchTerm.trim();

    if (!query) {
      loadProducts();
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await searchPromotions(query);

      setProducts(sortPromotions(data.promotions || []));
      setVisibleProducts(3);
    } catch (err) {
      console.error("Error al buscar promociones:", err);
      setError("No fue posible realizar la búsqueda.");
    } finally {
      setIsLoading(false);
    }
  }

  // Limpiar búsqueda
  function handleClearSearch() {
    setSearchTerm("");
    loadProducts();
  }

  // Mostrar más promociones
  function handleShowMore() {
    setVisibleProducts((previousValue) => previousValue + 3);
  }

  // Registrar clic y visitar la tienda oficial
  async function handleVisitPromotion(promotion) {
    setLoadingPromotion(promotion._id);
    setError("");

    try {
      const data = await recordPromotionClick(promotion._id);

      if (data.productUrl) {
        window.location.assign(data.productUrl);
      } else {
        setError("Esta promoción no tiene un enlace disponible.");
        setLoadingPromotion(null);
      }
    } catch (err) {
      console.error("Error al registrar el clic:", err);
      setError("No fue posible abrir esta promoción. Intenta nuevamente.");
      setLoadingPromotion(null);
    }
  }

  return (
    <section className="top-discounts" id="top-discounts">
      <div className="top-discounts__container">
        <div className="top-discounts__header">
          <div>
            <span className="top-discounts__eyebrow">
              OPORTUNIDADES PARA TI
            </span>

            <h2 className="top-discounts__title">
              TOP <span>DESCUENTOS</span>
            </h2>

            <p className="top-discounts__description">
              Descubre promociones increíbles de diferentes marcas y comercios.
            </p>
          </div>
        </div>

        {/* BUSCADOR */}
        <form className="top-discounts__search" onSubmit={handleSearch}>
          <input
            type="search"
            className="top-discounts__search-input"
            placeholder="¿Qué producto estás buscando?"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Buscar promociones"
          />

          <button type="submit" className="top-discounts__search-button">
            Buscar
          </button>

          <button
            type="button"
            className="top-discounts__clear-button"
            onClick={handleClearSearch}
          >
            Limpiar
          </button>
        </form>

        {/* MENSAJES DE FAVORITOS */}
        {favoriteMessage && (
          <p className="top-discounts__description" role="status">
            {favoriteMessage}
          </p>
        )}

        {/* CARGANDO */}
        {isLoading && (
          <p className="top-discounts__description">Cargando promociones...</p>
        )}

        {/* ERROR */}
        {error && (
          <div className="top-discounts__message">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadProducts}
              className="product-card__button"
            >
              Intentar nuevamente
            </button>
          </div>
        )}

        {/* SIN PROMOCIONES */}
        {!isLoading && !error && products.length === 0 && (
          <p className="top-discounts__description">
            No encontramos promociones disponibles. Intenta con otra búsqueda.
          </p>
        )}

        {/* PROMOCIONES */}
        {!isLoading && !error && products.length > 0 && (
          <>
            <div className="top-discounts__grid">
              {products.slice(0, visibleProducts).map((product) => {
                const discount = product.discountPercentage || 0;
                const favorite = isFavorite(product._id);

                const merchantName =
                  product.merchant?.businessName ||
                  product.merchant?.name ||
                  "Comercio PROMORA";

                return (
                  <article className="product-card" key={product._id}>
                    <div className="product-card__image-container">
                      <img
                        className="product-card__image"
                        src={product.imageUrl}
                        alt={product.title}
                        loading="lazy"
                      />

                      <span className="product-card__discount">
                        -{discount}%
                      </span>

                      <button
                        className={`product-card__favorite ${
                          favorite ? "product-card__favorite--active" : ""
                        }`}
                        type="button"
                        onClick={() => handleToggleFavorite(product)}
                        disabled={loadingFavorite === product._id}
                        aria-label={
                          favorite
                            ? `Eliminar ${product.title} de favoritos`
                            : `Agregar ${product.title} a favoritos`
                        }
                        aria-pressed={favorite}
                        title={
                          favorite
                            ? "Eliminar de favoritos"
                            : "Agregar a favoritos"
                        }
                      >
                        {loadingFavorite === product._id
                          ? "..."
                          : favorite
                            ? "♥"
                            : "♡"}
                      </button>
                    </div>

                    <div className="product-card__content">
                      <span className="product-card__brand">
                        {merchantName}
                      </span>

                      <h3 className="product-card__name">{product.title}</h3>

                      <div className="product-card__prices">
                        <span className="product-card__original-price">
                          {formatPrice(product.originalPrice)}
                        </span>

                        <strong className="product-card__discount-price">
                          {formatPrice(product.discountPrice)}
                        </strong>
                      </div>

                      <span className="product-card__category">
                        {product.category}
                      </span>

                      <button
                        className="product-card__button"
                        type="button"
                        onClick={() => handleVisitPromotion(product)}
                        disabled={loadingPromotion === product._id}
                      >
                        {loadingPromotion === product._id
                          ? "Abriendo..."
                          : "Ver oferta →"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* MOSTRAR MÁS */}
            {visibleProducts < products.length && (
              <div className="top-discounts__load-more">
                <button
                  type="button"
                  className="top-discounts__search-button"
                  onClick={handleShowMore}
                >
                  Mostrar más promociones
                </button>
              </div>
            )}
          </>
        )}

        <p className="top-discounts__notice">
          Las promociones son publicadas por los comercios participantes.
          PROMORA facilita el descubrimiento de ofertas y redirige a los
          usuarios a las tiendas oficiales.
        </p>
      </div>
    </section>
  );
}

export default TopDiscounts;
