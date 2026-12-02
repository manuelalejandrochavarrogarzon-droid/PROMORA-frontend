import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  getMyPromotions,
  getMerchantStatistics,
  deletePromotion,
  updatePromotion,
} from "../../services/api";

import "./MerchantDashboard.css";

function formatPrice(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatDate(value) {
  if (!value) return "Sin fecha";

  return new Date(value).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MerchantDashboard() {
  const { user, token } = useAuth();
  const location = useLocation();

  const [promotions, setPromotions] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [updatingId, setUpdatingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [promotionsData, statisticsData] = await Promise.all([
        getMyPromotions(token),
        getMerchantStatistics(token),
      ]);

      setPromotions(promotionsData.promotions || []);
      setStatistics(statisticsData.statistics || null);
    } catch (err) {
      setError(err.message || "No fue posible cargar el panel de comercio.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDelete = async (promotionId) => {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar esta promoción?",
    );

    if (!confirmed) return;

    try {
      setError("");
      await deletePromotion(promotionId, token);
      setMessage("La promoción fue eliminada correctamente.");
      await loadDashboard();
    } catch (err) {
      setError(err.message || "No fue posible eliminar la promoción.");
    }
  };

  const handleToggleStatus = async (promotion) => {
    const isActive = promotion.status === "active";
    const newStatus = isActive ? "paused" : "active";

    if (!isActive && new Date(promotion.endDate) <= new Date()) {
      setError(
        "Esta promoción ya venció. Edita su vigencia antes de reactivarla.",
      );
      return;
    }

    const confirmed = window.confirm(
      isActive
        ? "¿Deseas pausar esta promoción?"
        : "¿Deseas reactivar esta promoción?",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(promotion._id);
      setError("");

      await updatePromotion(promotion._id, { status: newStatus }, token);

      setMessage(
        isActive
          ? "La promoción fue pausada correctamente."
          : "La promoción fue reactivada correctamente.",
      );

      await loadDashboard();
    } catch (err) {
      setError(err.message || "No fue posible cambiar el estado.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <section className="merchant-dashboard">
        <p className="merchant-dashboard__loading">
          Cargando tu panel de comercio...
        </p>
      </section>
    );
  }

  return (
    <section className="merchant-dashboard">
      <div className="merchant-dashboard__header">
        <div>
          <span className="merchant-dashboard__eyebrow">CENTRO DE CONTROL</span>

          <h1>¡Hola, {user?.businessName || user?.name}!</h1>

          <p>
            Administra tus promociones y consulta el rendimiento de tu marca en
            PROMORA.
          </p>
        </div>

        <button
          type="button"
          className="merchant-dashboard__refresh"
          onClick={loadDashboard}
        >
          Actualizar datos
        </button>
      </div>

      {message && <div className="merchant-dashboard__success">{message}</div>}

      {error && <div className="merchant-dashboard__error">{error}</div>}

      <div className="merchant-dashboard__stats">
        <article className="merchant-dashboard__stat">
          <span>Total de promociones</span>
          <strong>{statistics?.totalPromotions ?? 0}</strong>
          <small>Promociones registradas</small>
        </article>

        <article className="merchant-dashboard__stat">
          <span>Promociones activas</span>
          <strong>{statistics?.activePromotions ?? 0}</strong>
          <small>Visibles en PROMORA</small>
        </article>

        <article className="merchant-dashboard__stat">
          <span>Visualizaciones</span>
          <strong>{statistics?.totalViews ?? 0}</strong>
          <small>Visitas a tus promociones</small>
        </article>

        <article className="merchant-dashboard__stat">
          <span>Clics en tus promociones</span>
          <strong>{statistics?.totalClicks ?? 0}</strong>
          <small>Interacciones con tus ofertas</small>
        </article>
      </div>

      <div className="merchant-dashboard__performance">
        <div>
          <h2>Rendimiento de tu marca</h2>
          <p>Porcentaje de clics frente a visualizaciones.</p>
        </div>

        <strong>{statistics?.clickRate ?? 0}%</strong>
      </div>

      <div className="merchant-dashboard__section-header">
        <div>
          <h2>Mis promociones</h2>
          <p>Administra las ofertas que has publicado.</p>
        </div>

        <Link
          to="/merchant/promotions/new"
          className="merchant-dashboard__create"
        >
          + Crear promoción
        </Link>
      </div>

      {promotions.length === 0 ? (
        <div className="merchant-dashboard__empty">
          <div className="merchant-dashboard__empty-icon">%</div>
          <h3>Aún no tienes promociones publicadas</h3>
          <p>
            Publica tu primera oferta y comienza a llegar a nuevos compradores.
          </p>

          <Link
            to="/merchant/promotions/new"
            className="merchant-dashboard__empty-link"
          >
            Publicar mi primera promoción
          </Link>
        </div>
      ) : (
        <div className="merchant-dashboard__promotions">
          {promotions.map((promotion) => {
            const expired =
              promotion.status === "expired" ||
              new Date(promotion.endDate) <= new Date();

            return (
              <article
                className="merchant-dashboard__promotion"
                key={promotion._id}
              >
                <img
                  src={promotion.imageUrl}
                  alt={promotion.title}
                  className="merchant-dashboard__promotion-image"
                />

                <div className="merchant-dashboard__promotion-info">
                  <span
                    className={`merchant-dashboard__status merchant-dashboard__status--${
                      expired ? "expired" : promotion.status
                    }`}
                  >
                    {expired
                      ? "Vencida"
                      : promotion.status === "active"
                        ? "Activa"
                        : "Pausada"}
                  </span>

                  <h3>{promotion.title}</h3>
                  <p>{promotion.category}</p>

                  <div className="merchant-dashboard__prices">
                    <strong>{formatPrice(promotion.discountPrice)}</strong>
                    <del>{formatPrice(promotion.originalPrice)}</del>
                  </div>

                  <small>Vence: {formatDate(promotion.endDate)}</small>
                </div>

                <div className="merchant-dashboard__promotion-metrics">
                  <span>
                    <strong>{promotion.viewCount || 0}</strong>
                    Visualizaciones
                  </span>

                  <span>
                    <strong>{promotion.clickCount || 0}</strong>
                    Clics
                  </span>
                </div>

                <div className="merchant-dashboard__promotion-actions">
                  <Link
                    to={`/merchant/promotions/${promotion._id}/edit`}
                    className="merchant-dashboard__edit"
                  >
                    Editar
                  </Link>

                  {!expired && (
                    <button
                      type="button"
                      className="merchant-dashboard__toggle"
                      disabled={updatingId === promotion._id}
                      onClick={() => handleToggleStatus(promotion)}
                    >
                      {updatingId === promotion._id
                        ? "Actualizando..."
                        : promotion.status === "active"
                          ? "Pausar"
                          : "Reactivar"}
                    </button>
                  )}

                  <button
                    type="button"
                    className="merchant-dashboard__delete"
                    onClick={() => handleDelete(promotion._id)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Link to="/" className="merchant-dashboard__back">
        ← Volver a PROMORA
      </Link>
    </section>
  );
}

export default MerchantDashboard;
