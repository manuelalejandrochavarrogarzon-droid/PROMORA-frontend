import { Link } from "react-router-dom";
import "./Categories.css";

const categories = [
  {
    id: 1,
    name: "Tecnología",
    icon: "💻",
    color: "technology",
  },
  {
    id: 2,
    name: "Moda",
    icon: "👕",
    color: "fashion",
  },
  {
    id: 3,
    name: "Hogar",
    icon: "🏠",
    color: "home",
  },
  {
    id: 4,
    name: "Deportes",
    icon: "⚽",
    color: "sports",
  },
  {
    id: 5,
    name: "Belleza",
    icon: "💄",
    color: "beauty",
  },
  {
    id: 6,
    name: "Electrodomésticos",
    icon: "📺",
    color: "appliances",
  },
  {
    id: 7,
    name: "Juguetería",
    icon: "🧸",
    color: "toys",
  },
  {
    id: 8,
    name: "Alimentos",
    icon: "🛒",
    color: "food",
  },
];

function Categories() {
  return (
    <section className="categories" id="categories">
      <div className="categories__container">
        <div className="categories__header">
          <div>
            <span className="categories__eyebrow">EXPLORA PROMORA</span>

            <h2 className="categories__title">Encuentra lo que buscas</h2>

            <p className="categories__description">
              Descubre oportunidades en tus categorías favoritas.
            </p>
          </div>

          <Link to="/#categories" className="categories__view-all">
            Ver todas las categorías →
          </Link>
        </div>

        <div className="categories__grid">
          {categories.map((category) => (
            <Link
              to={`/categories/${category.color}`}
              className={`categories__card categories__card--${category.color}`}
              key={category.id}
            >
              <div className="categories__icon">{category.icon}</div>

              <h3 className="categories__name">{category.name}</h3>

              <span className="categories__arrow">→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Categories;
