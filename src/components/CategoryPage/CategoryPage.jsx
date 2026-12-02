import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getPromotionsByCategory,
  searchPromotions,
  recordPromotionClick,
} from "../../services/api";
import "./CategoryPage.css";

const categoryNames = {
  technology: "Tecnología",
  fashion: "Moda",
  home: "Hogar",
  sports: "Deportes",
  beauty: "Belleza",
  appliances: "Electrodomésticos",
  toys: "Juguetería",
  food: "Alimentos",
};

function formatPrice(price) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price);
}

function CategoryPage() {
  const { category } = useParams();

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleProducts, setVisibleProducts] = useState(3);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingPromotion, setLoadingPromotion] = useState(null);

  const categoryName = categoryNames[category];

  async function loadProducts() {
    setIsLoading(true);
    setError("");

    try {
      const data = await getPromotionsByCategory(category);
      setProducts(data.promotions || []);
      setVisibleProducts(3);
    } catch (err) {
      console.error("Error al cargar la categoría:", err);
      setError("No fue posible cargar las promociones.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setProducts([]);
    setSearchTerm("");
    setVisibleProducts(3);

    if (!categoryNames[category]) {
      setError("Esta categoría no está disponible.");
      setIsLoading(false);
      return;
    }

    loadProducts();
  }, [category]);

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

      const categoryPromotions = (data.promotions || []).filter(
        (promotion) => promotion.category === category,
      );

      setProducts(categoryPromotions);
      setVisibleProducts(3);
    } catch (err) {
      console.error("Error al buscar promociones:", err);
      setError("No fue posible realizar la búsqueda.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleClearSearch() {
    setSearchTerm("");
    loadProducts();
  }

  function handleShowMore() {
    setVisibleProducts((previousValue) => previousValue + 3);
  }

  async function handleVisitPromotion(promotion) {
    setLoadingPromotion(promotion._id);

    try {
      const data = await recordPromotionClick(promotion._id);

      if (data.productUrl) {
        window.location.assign(data.productUrl);
      }
    } catch (err) {
      console.error("Error al registrar el clic:", err);
      setError("No fue posible abrir esta promoción. Intenta nuevamente.");
      setLoadingPromotion(null);
    }
  }

  return (
    <section className="category-page">
      <div className="category-page__container">
        <Link to="/" className="category-page__back">
          ← Volver a PROMORA
        </Link>

        <div className="category-page__header">
          <span className="category-page__eyebrow">EXPLORA PROMORA</span>

          <h1 className="category-page__title">
            {categoryName || "Categoría"}
          </h1>

          <p className="category-page__description">
            Descubre productos y oportunidades en esta categoría.
          </p>
        </div>

        <form className="category-page__search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Buscar productos en esta categoría..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Buscar promociones de esta categoría"
          />

          <button type="submit">Buscar</button>

          <button
            type="button"
            className="category-page__clear"
            onClick={handleClearSearch}
          >
            Limpiar
          </button>
        </form>

        {isLoading && (
          <p className="category-page__message">Cargando promociones...</p>
        )}

        {error && <p className="category-page__message">{error}</p>}

        {!isLoading && !error && products.length === 0 && (
          <p className="category-page__message">
            No encontramos promociones. Intenta con otra búsqueda.
          </p>
        )}

        {!isLoading && !error && products.length > 0 && (
          <>
            <div className="category-page__grid">
              {products.slice(0, visibleProducts).map((product) => {
                const discount = Math.round(product.discountPercentage || 0);

                const merchantName =
                  product.merchant?.businessName ||
                  product.merchant?.name ||
                  "Comercio PROMORA";

                return (
                  <article className="category-product" key={product._id}>
                    <div className="category-product__image-container">
                      <img
                        className="category-product__image"
                        src={product.imageUrl}
                        alt={product.title}
                        loading="lazy"
                      />

                      {discount > 0 && (
                        <span className="category-product__discount">
                          -{discount}%
                        </span>
                      )}
                    </div>

                    <div className="category-product__content">
                      <span className="category-product__brand">
                        {merchantName}
                      </span>

                      <h2 className="category-product__name">
                        {product.title}
                      </h2>

                      <span className="category-product__price">
                        {formatPrice(product.discountPrice)}
                      </span>

                      <span className="category-product__category">
                        {categoryName}
                      </span>

                      <button
                        type="button"
                        className="category-product__button"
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

            {visibleProducts < products.length && (
              <div className="category-page__load-more">
                <button type="button" onClick={handleShowMore}>
                  Mostrar más promociones
                </button>
              </div>
            )}
          </>
        )}

        <p className="category-page__notice">
          Las promociones son publicadas por los comercios participantes.
          PROMORA facilita el descubrimiento de ofertas y redirige a los
          usuarios a las tiendas oficiales.
        </p>
      </div>
    </section>
  );
}

export default CategoryPage;
