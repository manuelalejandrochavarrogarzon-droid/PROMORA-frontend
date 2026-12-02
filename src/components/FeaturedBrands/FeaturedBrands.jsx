import { useEffect, useState } from "react";
import { getPromotions } from "../../services/api";
import "./FeaturedBrands.css";

const categoryNames = {
  technology: "Tecnología",
  fashion: "Moda",
  home: "Hogar",
  sports: "Deportes",
  beauty: "Belleza",
  appliances: "Electrodomésticos",
  toys: "Juguetería",
  food: "Alimentos",
  other: "Otros",
};

const categoryColors = [
  "technology",
  "fashion",
  "home",
  "sports",
  "beauty",
  "appliances",
];

function FeaturedBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBrands = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPromotions();

        const promotions = Array.isArray(response)
          ? response
          : response.promotions || [];

        const uniqueBrands = new Map();

        promotions.forEach((promotion) => {
          const merchant = promotion.merchant;

          if (!merchant) return;

          const brandId = merchant._id || merchant.id;

          if (!brandId || uniqueBrands.has(brandId)) return;

          const name =
            merchant.businessName?.trim() ||
            merchant.name?.trim() ||
            "Comercio PROMORA";

          const initials = name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("");

          uniqueBrands.set(brandId, {
            id: brandId,
            name,
            category: categoryNames[promotion.category] || "Otros",
            type: "Comercio PROMORA",
            initials: initials || "PR",
            color: categoryColors.includes(promotion.category)
              ? promotion.category
              : "technology",
          });
        });

        setBrands(Array.from(uniqueBrands.values()).slice(0, 6));
      } catch (err) {
        console.error("Error al cargar los comercios:", err);
        setError("No fue posible cargar los comercios.");
      } finally {
        setLoading(false);
      }
    };

    loadBrands();
  }, []);

  return (
    <section className="featured-brands" id="featured-brands">
      <div className="featured-brands__container">
        <div className="featured-brands__header">
          <div>
            <span className="featured-brands__eyebrow">NUESTROS COMERCIOS</span>

            <h2 className="featured-brands__title">
              Marcas que tienen algo <span>para ti</span>
            </h2>

            <p className="featured-brands__description">
              Grandes marcas, negocios locales y emprendimientos encuentran su
              espacio en PROMORA.
            </p>
          </div>

          <a href="/#featured-brands" className="featured-brands__view-all">
            Explorar marcas →
          </a>
        </div>

        <div className="featured-brands__grid">
          {loading && <p>Cargando comercios...</p>}

          {!loading && error && <p>{error}</p>}

          {!loading && !error && brands.length === 0 && (
            <p>
              Próximamente encontrarás aquí los comercios que hacen parte de
              PROMORA.
            </p>
          )}

          {!loading &&
            !error &&
            brands.map((brand) => (
              <article className="brand-card" key={brand.id}>
                <div
                  className={`brand-card__logo brand-card__logo--${brand.color}`}
                >
                  {brand.initials}
                </div>

                <div className="brand-card__info">
                  <span className="brand-card__type">{brand.type}</span>

                  <h3 className="brand-card__name">{brand.name}</h3>

                  <span className="brand-card__category">{brand.category}</span>
                </div>

                <a
                  href="/#top-discounts"
                  className="brand-card__link"
                  aria-label={`Ver promociones de ${brand.name}`}
                >
                  →
                </a>
              </article>
            ))}
        </div>

        <div className="featured-brands__message">
          <div className="featured-brands__message-icon">🏪</div>

          <div>
            <h3>Tu negocio también puede estar aquí.</h3>

            <p>
              En PROMORA hay espacio para todos: desde grandes compañías hasta
              pequeños emprendimientos.
            </p>
          </div>

          <a href="#brand-registration">Quiero registrar mi negocio →</a>
        </div>
      </div>
    </section>
  );
}

export default FeaturedBrands;
