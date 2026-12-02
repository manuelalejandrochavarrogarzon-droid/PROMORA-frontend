import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  getAdminStatistics,
  getAllUsers,
  getAllPromotionsAdmin,
  updatePromotionStatusAdmin,
  deletePromotionAdmin,
} from "../../services/api";
import "./AdminDashboard.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (date) => {
  if (!date) return "Sin fecha";

  return new Date(date).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function AdminDashboard() {
  const { user, token } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [statistics, setStatistics] = useState(null);
  const [users, setUsers] = useState([]);
  const [promotions, setPromotions] = useState([]);

  const [userSearch, setUserSearch] = useState("");
  const [userRole, setUserRole] = useState("");

  const [promotionSearch, setPromotionSearch] = useState("");
  const [promotionStatus, setPromotionStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStatistics = useCallback(async () => {
    const data = await getAdminStatistics(token);
    setStatistics(data.statistics || data);
  }, [token]);

  const loadUsers = useCallback(async () => {
    const data = await getAllUsers(token, {
      search: userSearch,
      role: userRole,
    });

    setUsers(data.users || []);
  }, [token, userSearch, userRole]);

  const loadPromotions = useCallback(async () => {
    const data = await getAllPromotionsAdmin(token, {
      search: promotionSearch,
      status: promotionStatus,
    });

    setPromotions(data.promotions || []);
  }, [token, promotionSearch, promotionStatus]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([loadStatistics(), loadUsers(), loadPromotions()]);
    } catch (err) {
      setError(err.message || "No fue posible cargar el panel.");
    } finally {
      setLoading(false);
    }
  }, [loadStatistics, loadUsers, loadPromotions]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const refreshDashboard = async () => {
    try {
      await loadDashboard();
    } catch {
      setError("No fue posible actualizar la información.");
    }
  };

  const handlePromotionStatus = async (promotion) => {
    const newStatus = promotion.status === "active" ? "paused" : "active";

    if (newStatus === "active" && new Date(promotion.endDate) <= new Date()) {
      setError("No puedes activar una promoción que ya terminó.");
      return;
    }

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      await updatePromotionStatusAdmin(promotion._id, newStatus, token);

      setSuccess(
        newStatus === "active"
          ? "Promoción activada correctamente."
          : "Promoción pausada correctamente.",
      );

      await Promise.all([loadPromotions(), loadStatistics()]);
    } catch (err) {
      setError(err.message || "No fue posible cambiar el estado.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeletePromotion = async (promotion) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar la promoción "${promotion.title}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      await deletePromotionAdmin(promotion._id, token);

      setSuccess("Promoción eliminada correctamente.");

      await Promise.all([loadPromotions(), loadStatistics()]);
    } catch (err) {
      setError(err.message || "No fue posible eliminar la promoción.");
    } finally {
      setActionLoading(false);
    }
  };

  const getPromotionStatus = (promotion) => {
    if (
      promotion.status !== "paused" &&
      new Date(promotion.endDate) <= new Date()
    ) {
      return "expired";
    }

    return promotion.status;
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: "Administrador",
      merchant: "Comerciante",
      customer: "Cliente",
    };

    return roles[role] || role;
  };

  if (loading) {
    return (
      <section className="admin-dashboard admin-loading">
        <div className="admin-loader"></div>
        <p>Cargando panel de administración...</p>
      </section>
    );
  }

  return (
    <section className="admin-dashboard">
      <div className="admin-header">
        <div>
          <span className="admin-eyebrow">CENTRO DE CONTROL</span>
          <h1>Panel de administración</h1>
          <p>
            Bienvenido, {user?.name}. Gestiona usuarios y promociones de PROMORA
            desde un solo lugar.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={refreshDashboard}
          disabled={actionLoading}
        >
          ↻ Actualizar información
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="admin-alert admin-alert-success">
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      <nav className="admin-tabs">
        <button
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => setActiveTab("overview")}
        >
          Resumen general
        </button>

        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Usuarios
        </button>

        <button
          className={activeTab === "promotions" ? "active" : ""}
          onClick={() => setActiveTab("promotions")}
        >
          Promociones
        </button>
      </nav>

      {activeTab === "overview" && (
        <div className="admin-overview">
          <div className="admin-section-heading">
            <div>
              <h2>Resumen de la plataforma</h2>
              <p>Indicadores generales de actividad.</p>
            </div>
          </div>

          <div className="admin-stats-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon">👥</span>
              <p>Total de usuarios</p>
              <h3>{statistics?.totalUsers ?? 0}</h3>
              <small>Personas registradas</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">🏪</span>
              <p>Comercios</p>
              <h3>{statistics?.totalMerchants ?? 0}</h3>
              <small>Comerciantes registrados</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">🎟️</span>
              <p>Total de promociones</p>
              <h3>{statistics?.totalPromotions ?? 0}</h3>
              <small>Publicaciones registradas</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">🔥</span>
              <p>Promociones activas</p>
              <h3>{statistics?.activePromotions ?? 0}</h3>
              <small>Ofertas disponibles</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">👁️</span>
              <p>Visualizaciones</p>
              <h3>{statistics?.totalViews ?? 0}</h3>
              <small>Vistas acumuladas</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">🖱️</span>
              <p>Clics</p>
              <h3>{statistics?.totalClicks ?? 0}</h3>
              <small>Interacciones con ofertas</small>
            </article>
          </div>

          <div className="admin-overview-grid">
            <article className="admin-summary-card">
              <h3>Usuarios registrados</h3>

              <div className="admin-summary-row">
                <span>Clientes</span>
                <strong>{statistics?.totalCustomers ?? 0}</strong>
              </div>

              <div className="admin-summary-row">
                <span>Comerciantes</span>
                <strong>{statistics?.totalMerchants ?? 0}</strong>
              </div>

              <div className="admin-summary-row">
                <span>Administradores</span>
                <strong>{statistics?.totalAdmins ?? 0}</strong>
              </div>
            </article>

            <article className="admin-summary-card">
              <h3>Estado de las promociones</h3>

              <div className="admin-summary-row">
                <span>Activas</span>
                <strong>{statistics?.activePromotions ?? 0}</strong>
              </div>

              <div className="admin-summary-row">
                <span>Pausadas</span>
                <strong>{statistics?.pausedPromotions ?? 0}</strong>
              </div>

              <div className="admin-summary-row">
                <span>Vencidas</span>
                <strong>{statistics?.expiredPromotions ?? 0}</strong>
              </div>
            </article>
          </div>

          <article className="admin-summary-card admin-conversion-card">
            <h3>Rendimiento de PROMORA</h3>
            <p>Tasa de clics sobre visualizaciones de promociones.</p>
            <strong>{Number(statistics?.clickRate || 0).toFixed(2)}%</strong>
          </article>
        </div>
      )}

      {activeTab === "users" && (
        <div className="admin-users-section">
          <div className="admin-section-heading">
            <div>
              <h2>Gestión de usuarios</h2>
              <p>Consulta las cuentas registradas en PROMORA.</p>
            </div>

            <span className="admin-count">{users.length} usuarios</span>
          </div>

          <div className="admin-filters">
            <input
              type="search"
              placeholder="Buscar por nombre o correo..."
              value={userSearch}
              onChange={(event) => setUserSearch(event.target.value)}
            />

            <select
              value={userRole}
              onChange={(event) => setUserRole(event.target.value)}
            >
              <option value="">Todos los roles</option>
              <option value="customer">Clientes</option>
              <option value="merchant">Comerciantes</option>
              <option value="admin">Administradores</option>
            </select>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Correo electrónico</th>
                  <th>Comercio</th>
                  <th>Rol</th>
                  <th>Registro</th>
                </tr>
              </thead>

              <tbody>
                {users.length > 0 ? (
                  users.map((item) => (
                    <tr key={item._id}>
                      <td className="admin-user-name">{item.name}</td>
                      <td>{item.email}</td>
                      <td>{item.businessName || "—"}</td>
                      <td>
                        <span
                          className={`admin-role-badge admin-role-${item.role}`}
                        >
                          {getRoleLabel(item.role)}
                        </span>
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="admin-empty">
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "promotions" && (
        <div className="admin-promotions-section">
          <div className="admin-section-heading">
            <div>
              <h2>Gestión de promociones</h2>
              <p>Supervisa las ofertas publicadas por los comercios.</p>
            </div>

            <span className="admin-count">{promotions.length} promociones</span>
          </div>

          <div className="admin-filters">
            <input
              type="search"
              placeholder="Buscar promoción..."
              value={promotionSearch}
              onChange={(event) => setPromotionSearch(event.target.value)}
            />

            <select
              value={promotionStatus}
              onChange={(event) => setPromotionStatus(event.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="active">Activas</option>
              <option value="paused">Pausadas</option>
              <option value="expired">Vencidas</option>
            </select>
          </div>

          <div className="admin-promotion-list">
            {promotions.length > 0 ? (
              promotions.map((promotion) => {
                const status = getPromotionStatus(promotion);

                return (
                  <article className="admin-promotion-card" key={promotion._id}>
                    <div className="admin-promotion-image">
                      {promotion.imageUrl ? (
                        <img src={promotion.imageUrl} alt={promotion.title} />
                      ) : (
                        <span> PROMORA </span>
                      )}
                    </div>

                    <div className="admin-promotion-info">
                      <div className="admin-promotion-title-row">
                        <h3>{promotion.title}</h3>

                        <span
                          className={`admin-status-badge admin-status-${status}`}
                        >
                          {status === "active"
                            ? "Activa"
                            : status === "paused"
                              ? "Pausada"
                              : "Vencida"}
                        </span>
                      </div>

                      <p className="admin-promotion-merchant">
                        Comercio:{" "}
                        {promotion.merchant?.businessName ||
                          promotion.merchant?.name ||
                          "Comercio sin identificar"}
                      </p>

                      <p className="admin-promotion-category">
                        Categoría: {promotion.category}
                      </p>

                      <div className="admin-promotion-prices">
                        <strong>
                          {formatCurrency(promotion.discountPrice)}
                        </strong>

                        <del>{formatCurrency(promotion.originalPrice)}</del>

                        <span>-{promotion.discountPercentage || 0}%</span>
                      </div>

                      <div className="admin-promotion-meta">
                        <span>👁️ {promotion.viewCount || 0} vistas</span>
                        <span>🖱️ {promotion.clickCount || 0} clics</span>
                        <span>Vence: {formatDate(promotion.endDate)}</span>
                      </div>
                    </div>

                    <div className="admin-promotion-actions">
                      {status !== "expired" && (
                        <button
                          className="admin-action-button"
                          onClick={() => handlePromotionStatus(promotion)}
                          disabled={actionLoading}
                        >
                          {promotion.status === "active" ? "Pausar" : "Activar"}
                        </button>
                      )}

                      <button
                        className="admin-delete-button"
                        onClick={() => handleDeletePromotion(promotion)}
                        disabled={actionLoading}
                      >
                        Eliminar
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="admin-empty-state">
                <span>🎟️</span>
                <h3>No hay promociones para mostrar</h3>
                <p>
                  Cuando los comercios publiquen ofertas, aparecerán aquí para
                  su administración.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;
