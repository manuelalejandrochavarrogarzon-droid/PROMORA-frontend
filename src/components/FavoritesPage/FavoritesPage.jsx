import { useEffect, useState } from "react";

import {
  getFavorites,
  removeFavorite,
  recordPromotionClick,
} from "../../services/api";

import { useAuth } from "../../contexts/AuthContext";

import "./FavoritesPage.css";

function formatPrice(price) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price || 0);
}

function FavoritesPage() {
  const { token } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingPromotion, setLoadingPromotion] = useState(null);

  async function loadFavorites() {
    setIsLoading(true);
    setError("");

    try {
      const data = await getFavorites(token);
      setFavorites(data.favorites || []);
    } catch (err) {
      console.error("Error al cargar favoritos:", err);
      setError("No fue posible cargar tus promociones favoritas.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadFavorites();
    }
  }, [token]);

  async function handleRemoveFavorite(promotionId) {
    try {
      await removeFavorite(promotionId, token);

      setFavorites((previous) =>
        previous.filter((promotion) => promotion._id !== promotionId),
      );
    } catch (err) {
      console.error("Error al eliminar favorito:", err);
      setError("No fue posible eliminar esta promoción.");
    }
  }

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
      console.error("Error al visitar promoción:", err);
      setError("No fue posible abrir esta promoción.");
      setLoadingPromotion(null);
    }
  }

  return (
    <section className="favorites-page">
      <div className="favorites-page__container">
        <span className="favorites-page__eyebrow">TU ESPACIO PERSONAL</span>

        <h1 className="favorites-page__title">
          MIS <span>FAVORITOS</span>
        </h1>

        <p className="favorites-page__description">
          Aquí encontrarás todas las promociones que has guardado en PROMORA.
        </p>

        {isLoading && (
          <p className="favorites-page__message">Cargando tus favoritos...</p>
        )}

        {error && (
          <p className="favorites-page__message favorites-page__message--error">
            {error}
          </p>
        )}

        {!isLoading && !error && favorites.length === 0 && (
          <div className="favorites-page__empty">
            <span className="favorites-page__empty-icon">♡</span>

            <h2>Aún no tienes favoritos</h2>

            <p>
              Explora nuestras promociones y guarda las ofertas que más te
              interesen.
            </p>

            <a href="/#top-discounts" className="favorites-page__button">
              Explorar promociones
            </a>
          </div>
        )}

        {!isLoading && favorites.length > 0 && (
          <div className="favorites-page__grid">
            {favorites.map((promotion) => {
              const merchantName =
                promotion.merchant?.businessName ||
                promotion.merchant?.name ||
                "Comercio PROMORA";

              return (
                <article className="favorites-card" key={promotion._id}>
                  <div className="favorites-card__image-container">
                    <img
                      src={promotion.imageUrl}
                      alt={promotion.title}
                      className="favorites-card__image"
                    />

                    <span className="favorites-card__discount">
                      -{promotion.discountPercentage || 0}%
                    </span>

                    <button
                      type="button"
                      className="favorites-card__remove"
                      onClick={() => handleRemoveFavorite(promotion._id)}
                      aria-label={`Eliminar ${promotion.title} de favoritos`}
                      title="Eliminar de favoritos"
                    >
                      ♥
                    </button>
                  </div>

                  <div className="favorites-card__content">
                    <span className="favorites-card__brand">
                      {merchantName}
                    </span>

                    <h2 className="favorites-card__name">{promotion.title}</h2>

                    <div className="favorites-card__prices">
                      <span className="favorites-card__original-price">
                        {formatPrice(promotion.originalPrice)}
                      </span>

                      <strong className="favorites-card__discount-price">
                        {formatPrice(promotion.discountPrice)}
                      </strong>
                    </div>

                    <span className="favorites-card__category">
                      {promotion.category}
                    </span>

                    <button
                      type="button"
                      className="favorites-card__button"
                      onClick={() => handleVisitPromotion(promotion)}
                      disabled={loadingPromotion === promotion._id}
                    >
                      {loadingPromotion === promotion._id
                        ? "Abriendo..."
                        : "Ver oferta →"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default FavoritesPage;
