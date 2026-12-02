import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { createPromotion } from "../../services/api";

import "./CreatePromotion.css";

const initialForm = {
  title: "",
  description: "",
  category: "technology",
  originalPrice: "",
  discountPrice: "",
  imageUrl: "",
  productUrl: "",
  startDate: "",
  endDate: "",
};

const categories = [
  { value: "technology", label: "Tecnología" },
  { value: "fashion", label: "Moda" },
  { value: "home", label: "Hogar" },
  { value: "sports", label: "Deportes" },
  { value: "beauty", label: "Belleza" },
  { value: "appliances", label: "Electrodomésticos" },
  { value: "toys", label: "Juguetes" },
  { value: "food", label: "Alimentos" },
  { value: "other", label: "Otros" },
];

function CreatePromotion() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const discountPercentage =
    Number(formData.originalPrice) > 0 && Number(formData.discountPrice) >= 0
      ? Math.round(
          ((Number(formData.originalPrice) - Number(formData.discountPrice)) /
            Number(formData.originalPrice)) *
            100,
        )
      : 0;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const originalPrice = Number(formData.originalPrice);
    const discountPrice = Number(formData.discountPrice);

    if (originalPrice <= 0 || discountPrice < 0) {
      setError("Ingresa precios válidos.");
      return;
    }

    if (discountPrice >= originalPrice) {
      setError("El precio de oferta debe ser menor que el precio original.");
      return;
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      setError(
        "La fecha de finalización debe ser posterior a la fecha de inicio.",
      );
      return;
    }

    try {
      setLoading(true);

      const promotionData = {
        ...formData,
        originalPrice,
        discountPrice,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
      };

      await createPromotion(promotionData, token);

      navigate("/merchant/dashboard", {
        state: {
          message: "¡Tu promoción fue publicada correctamente!",
        },
      });
    } catch (err) {
      setError(err.message || "No fue posible publicar la promoción.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="create-promotion">
      <div className="create-promotion__heading">
        <Link to="/merchant/dashboard" className="create-promotion__back">
          ← Volver al panel
        </Link>

        <span className="create-promotion__eyebrow">CENTRO DE COMERCIOS</span>

        <h1>Publica una promoción</h1>

        <p>
          Presenta tus productos, destaca tus descuentos y llega a nuevos
          compradores.
        </p>
      </div>

      <form className="create-promotion__form" onSubmit={handleSubmit}>
        <div className="create-promotion__section">
          <h2>Información del producto</h2>

          <div className="create-promotion__field">
            <label htmlFor="title">Nombre del producto o promoción</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="Ej. Audífonos inalámbricos"
              value={formData.title}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="create-promotion__field">
            <label htmlFor="description">Descripción</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe brevemente las características y beneficios de tu oferta..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              maxLength={1000}
              required
            />
          </div>

          <div className="create-promotion__field">
            <label htmlFor="category">Categoría</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="create-promotion__section">
          <h2>Precios y descuento</h2>

          <div className="create-promotion__price-grid">
            <div className="create-promotion__field">
              <label htmlFor="originalPrice">Precio original (COP)</label>
              <input
                id="originalPrice"
                name="originalPrice"
                type="number"
                min="1"
                step="1"
                placeholder="Ej. 250000"
                value={formData.originalPrice}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-promotion__field">
              <label htmlFor="discountPrice">Precio de oferta (COP)</label>
              <input
                id="discountPrice"
                name="discountPrice"
                type="number"
                min="0"
                step="1"
                placeholder="Ej. 179900"
                value={formData.discountPrice}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="create-promotion__discount">
            <span>Descuento calculado</span>
            <strong>{discountPercentage}% OFF</strong>
          </div>
        </div>

        <div className="create-promotion__section">
          <h2>Imagen y enlace de compra</h2>

          <div className="create-promotion__field">
            <label htmlFor="imageUrl">URL de la imagen del producto</label>
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={formData.imageUrl}
              onChange={handleChange}
              required
            />
            <small>Utiliza un enlace público de una imagen del producto.</small>
          </div>

          {formData.imageUrl && (
            <div className="create-promotion__preview">
              <span>Vista previa</span>
              <img
                src={formData.imageUrl}
                alt="Vista previa del producto"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
                onLoad={(event) => {
                  event.currentTarget.style.display = "block";
                }}
              />
            </div>
          )}

          <div className="create-promotion__field">
            <label htmlFor="productUrl">Enlace oficial de compra</label>
            <input
              id="productUrl"
              name="productUrl"
              type="url"
              placeholder="https://www.tienda.com/producto"
              value={formData.productUrl}
              onChange={handleChange}
              required
            />
            <small>
              Los compradores serán dirigidos a este enlace para adquirir el
              producto.
            </small>
          </div>
        </div>

        <div className="create-promotion__section">
          <h2>Vigencia de la promoción</h2>

          <div className="create-promotion__price-grid">
            <div className="create-promotion__field">
              <label htmlFor="startDate">Fecha de inicio</label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-promotion__field">
              <label htmlFor="endDate">Fecha de finalización</label>
              <input
                id="endDate"
                name="endDate"
                type="date"
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {error && <div className="create-promotion__error">{error}</div>}

        <div className="create-promotion__actions">
          <Link to="/merchant/dashboard" className="create-promotion__cancel">
            Cancelar
          </Link>

          <button
            type="submit"
            className="create-promotion__submit"
            disabled={loading}
          >
            {loading ? "Publicando..." : "Publicar promoción"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePromotion;
