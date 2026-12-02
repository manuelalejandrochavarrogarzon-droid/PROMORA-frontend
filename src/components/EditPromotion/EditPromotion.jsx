import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getMyPromotions, updatePromotion } from "../../services/api";

import "./EditPromotion.css";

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

const emptyForm = {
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

function dateForInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function EditPromotion() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPromotion = async () => {
      try {
        const data = await getMyPromotions(token);
        const promotion = data.promotions?.find((item) => item._id === id);

        if (!promotion) {
          setError("No encontramos esta promoción en tu cuenta.");
          return;
        }

        setFormData({
          title: promotion.title || "",
          description: promotion.description || "",
          category: promotion.category || "technology",
          originalPrice: promotion.originalPrice ?? "",
          discountPrice: promotion.discountPrice ?? "",
          imageUrl: promotion.imageUrl || "",
          productUrl: promotion.productUrl || "",
          startDate: dateForInput(promotion.startDate),
          endDate: dateForInput(promotion.endDate),
        });
      } catch (err) {
        setError(err.message || "No fue posible cargar la promoción.");
      } finally {
        setLoading(false);
      }
    };

    loadPromotion();
  }, [id, token]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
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
      setError("El precio de oferta debe ser menor que el original.");
      return;
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      setError("La fecha final debe ser posterior a la fecha inicial.");
      return;
    }

    try {
      setSaving(true);

      await updatePromotion(
        id,
        {
          ...formData,
          originalPrice,
          discountPrice,
          startDate: new Date(`${formData.startDate}T00:00:00`).toISOString(),
          endDate: new Date(`${formData.endDate}T23:59:59`).toISOString(),
        },
        token,
      );

      navigate("/merchant/dashboard", {
        state: {
          message: "La promoción fue actualizada correctamente.",
        },
      });
    } catch (err) {
      setError(err.message || "No fue posible actualizar la promoción.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="edit-promotion">
        <p>Cargando información de la promoción...</p>
      </section>
    );
  }

  return (
    <section className="edit-promotion">
      <Link to="/merchant/dashboard" className="edit-promotion__back">
        ← Volver al panel
      </Link>

      <div className="edit-promotion__heading">
        <span>ADMINISTRACIÓN DE PROMOCIONES</span>
        <h1>Editar promoción</h1>
        <p>Actualiza la información de tu oferta en PROMORA.</p>
      </div>

      {error && <div className="edit-promotion__error">{error}</div>}

      <form className="edit-promotion__form" onSubmit={handleSubmit}>
        <div className="edit-promotion__field">
          <label htmlFor="title">Nombre de la promoción</label>
          <input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={100}
            required
          />
        </div>

        <div className="edit-promotion__field">
          <label htmlFor="description">Descripción</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
            required
          />
        </div>

        <div className="edit-promotion__field">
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

        <div className="edit-promotion__grid">
          <div className="edit-promotion__field">
            <label htmlFor="originalPrice">Precio original (COP)</label>
            <input
              id="originalPrice"
              name="originalPrice"
              type="number"
              min="1"
              value={formData.originalPrice}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-promotion__field">
            <label htmlFor="discountPrice">Precio de oferta (COP)</label>
            <input
              id="discountPrice"
              name="discountPrice"
              type="number"
              min="0"
              value={formData.discountPrice}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="edit-promotion__field">
          <label htmlFor="imageUrl">URL de la imagen</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={formData.imageUrl}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-promotion__field">
          <label htmlFor="productUrl">Enlace oficial de compra</label>
          <input
            id="productUrl"
            name="productUrl"
            type="url"
            value={formData.productUrl}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-promotion__grid">
          <div className="edit-promotion__field">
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

          <div className="edit-promotion__field">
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

        <div className="edit-promotion__actions">
          <Link to="/merchant/dashboard" className="edit-promotion__cancel">
            Cancelar
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="edit-promotion__submit"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditPromotion;
