import { useEffect, useState } from "react";
import { getPromotions, recordPromotionClick } from "../../services/api";
import "./PromoraFlash.css";

function formatPrice(price) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price);
}

function getPromotionStatus(endDate) {
  const remainingTime = new Date(endDate) - new Date();
  const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));

  if (remainingDays <= 1) return "Termina pronto";
  if (remainingDays <= 3) return "Últimas oportunidades";

  return "Descuento especial";
}

function PromoraFlash() {
  const [flashPromotions, setFlashPromotions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingPromotion, setLoadingPromotion] = useState(null);

  useEffect(() => {
    async function loadFlashPromotions() {
      try {
        const data = await getPromotions();

        const promotions = (data.promotions || [])
          .filter((promotion) => new Date(promotion.endDate) > new Date())
          .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
          .slice(0, 3);

        setFlashPromotions(promotions);
      } catch (err) {
        console.error("Error al cargar PROMORA FLASH:", err);
        setError("No fue posible cargar las promociones.");
      } finally {
        setIsLoading(false);
      }
    }

    loadFlashPromotions();
  }, []);

  async function handleVisitPromotion(promotion) {
    setLoadingPromotion(promotion._id);

    try {
      const data = await recordPromotionClick(promotion._id);

      if (data.productUrl) {
        window.location.assign(data.productUrl);
      }
    } catch (err) {
      console.error("Error al registrar el clic:", err);
      setError("No fue posible abrir esta promoción.");
      setLoadingPromotion(null);
    }
  }

  return (
    <section className="promora-flash">
      <div className="promora-flash__container">
        <div className="promora-flash__header">
          <div className="promora-flash__heading">
            <span className="promora-flash__eyebrow">
              OPORTUNIDADES POR TIEMPO LIMITADO
            </span>

            <h2 className="promora-flash__title">
              PROMORA <span>FLASH ⚡</span>
            </h2>

            <p className="promora-flash__description">
              Las oportunidades especiales no esperan. Descubre promociones
              antes de que terminen.
            </p>
          </div>

          <a href="/#top-discounts" className="promora-flash__view-all">
            Ver todas las ofertas →
          </a>
        </div>

        {isLoading && (
          <p className="promora-flash__notice">Cargando promociones...</p>
        )}

        {error && <p className="promora-flash__notice">{error}</p>}

        {!isLoading && !error && flashPromotions.length === 0 && (
          <p className="promora-flash__notice">
            Pronto encontrarás nuevas oportunidades en PROMORA FLASH.
          </p>
        )}

        {!isLoading && !error && flashPromotions.length > 0 && (
          <div className="promora-flash__grid">
            {flashPromotions.map((promotion) => {
              const merchantName =
                promotion.merchant?.businessName ||
                promotion.merchant?.name ||
                "Comercio PROMORA";

              return (
                <article className="flash-card" key={promotion._id}>
                  <div className="flash-card__image-container">
                    <img
                      src={promotion.imageUrl}
                      alt={promotion.title}
                      className="flash-card__image"
                      loading="lazy"
                    />

                    <span className="flash-card__discount">
                      -{promotion.discountPercentage || 0}%
                    </span>

                    <span className="flash-card__status">
                      ⚡ {getPromotionStatus(promotion.endDate)}
                    </span>
                  </div>

                  <div className="flash-card__content">
                    <span className="flash-card__brand">{merchantName}</span>

                    <h3 className="flash-card__name">{promotion.title}</h3>

                    <div className="flash-card__prices">
                      <span className="flash-card__original">
                        {formatPrice(promotion.originalPrice)}
                      </span>

                      <strong className="flash-card__current">
                        {formatPrice(promotion.discountPrice)}
                      </strong>
                    </div>

                    <div className="flash-card__footer">
                      <span className="flash-card__limited">
                        Oferta limitada
                      </span>

                      <button
                        type="button"
                        className="flash-card__button"
                        onClick={() => handleVisitPromotion(promotion)}
                        disabled={loadingPromotion === promotion._id}
                      >
                        {loadingPromotion === promotion._id
                          ? "Abriendo..."
                          : "Ver oferta →"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="promora-flash__banner">
          <div className="promora-flash__banner-icon">⚡</div>

          <div className="promora-flash__banner-text">
            <h3>¡Las mejores oportunidades están en PROMORA!</h3>

            <p>
              Explora, compara y encuentra descuentos de grandes marcas y
              pequeños comercios.
            </p>
          </div>

          <a href="/#top-discounts">Explorar ofertas</a>
        </div>

        <p className="promora-flash__notice">
          Las promociones se muestran según su fecha de vencimiento y
          disponibilidad.
        </p>
      </div>
    </section>
  );
}

export default PromoraFlash;
