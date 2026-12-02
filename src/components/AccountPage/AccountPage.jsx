import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { changePassword } from "../../services/api";
import "./AccountPage.css";

function AccountPage() {
  const { user, updateUser, token } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setBusinessName(user?.businessName || "");
  }, [user]);

  function handleEdit() {
    setMessage("");
    setError("");
    setName(user?.name || "");
    setBusinessName(user?.businessName || "");
    setIsEditing(true);
  }

  function handleCancel() {
    setName(user?.name || "");
    setBusinessName(user?.businessName || "");
    setMessage("");
    setError("");
    setIsEditing(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isEditing || isSaving) return;

    setMessage("");
    setError("");

    if (name.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    if (user?.role === "merchant" && !businessName.trim()) {
      setError("El nombre del negocio es obligatorio.");
      return;
    }

    setIsSaving(true);

    try {
      const userData = {
        name: name.trim(),
      };

      if (user?.role === "merchant") {
        userData.businessName = businessName.trim();
      }

      await updateUser(userData);

      setMessage("¡Tu información se actualizó correctamente!");
      setIsEditing(false);
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      setError(err.message || "No fue posible actualizar tu información.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (isChangingPassword) return;

    setMessage("");
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Debes completar todos los campos de contraseña.");
      return;
    }

    if (newPassword.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("La nueva contraseña debe ser diferente a la actual.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }

    setIsChangingPassword(true);

    try {
      await changePassword(
        {
          currentPassword,
          newPassword,
        },
        token,
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("¡Tu contraseña se actualizó correctamente!");
    } catch (err) {
      console.error("Error al cambiar la contraseña:", err);
      setError(err.message || "No fue posible cambiar tu contraseña.");
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <section className="account-page">
      <div className="account-page__container">
        <div className="account-page__heading">
          <span className="account-page__eyebrow">ESPACIO PERSONAL</span>

          <h1 className="account-page__title">
            MI <span>CUENTA</span>
          </h1>

          <p className="account-page__description">
            Administra tu información personal y los datos de tu cuenta PROMORA.
          </p>
        </div>

        <div className="account-card">
          <div className="account-card__header">
            <div className="account-card__avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <h2>{user?.name}</h2>

              <span className="account-card__role">
                {user?.role === "merchant"
                  ? "Cuenta de comercio"
                  : user?.role === "admin"
                    ? "Administrador"
                    : "Cuenta de comprador"}
              </span>
            </div>
          </div>

          {message && <div className="account-page__success">{message}</div>}

          {error && <div className="account-page__error">{error}</div>}

          {!isEditing ? (
            <div className="account-card__section">
              <h3>Información personal</h3>

              <div className="account-form__field">
                <label>Nombre completo</label>
                <input type="text" value={user?.name || ""} disabled readOnly />
              </div>

              <div className="account-form__field">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  readOnly
                />

                <small>
                  El correo electrónico no se puede modificar desde esta
                  sección.
                </small>
              </div>

              {user?.role === "merchant" && (
                <div className="account-card__section">
                  <h3>Información del comercio</h3>

                  <div className="account-form__field">
                    <label>Nombre del negocio</label>
                    <input
                      type="text"
                      value={user?.businessName || ""}
                      disabled
                      readOnly
                    />
                  </div>
                </div>
              )}

              <div className="account-card__actions">
                <button
                  type="button"
                  className="account-page__button"
                  onClick={handleEdit}
                >
                  Editar información
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="account-card__section">
                <h3>Información personal</h3>

                <div className="account-form__field">
                  <label htmlFor="account-name">Nombre completo</label>

                  <input
                    id="account-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={isSaving}
                    required
                    minLength={2}
                    maxLength={60}
                    autoFocus
                  />
                </div>

                <div className="account-form__field">
                  <label>Correo electrónico</label>

                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    readOnly
                  />

                  <small>
                    El correo electrónico no se puede modificar desde esta
                    sección.
                  </small>
                </div>
              </div>

              {user?.role === "merchant" && (
                <div className="account-card__section">
                  <h3>Información del comercio</h3>

                  <div className="account-form__field">
                    <label htmlFor="account-business">Nombre del negocio</label>

                    <input
                      id="account-business"
                      type="text"
                      value={businessName}
                      onChange={(event) => setBusinessName(event.target.value)}
                      disabled={isSaving}
                      required
                      maxLength={100}
                    />
                  </div>
                </div>
              )}

              <div className="account-card__actions">
                <button
                  type="submit"
                  className="account-page__button"
                  disabled={isSaving}
                >
                  {isSaving ? "Guardando..." : "Guardar cambios"}
                </button>

                <button
                  type="button"
                  className="account-page__cancel"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {/* SEGURIDAD DE LA CUENTA */}
          <div className="account-card__section account-security">
            <h3>Seguridad de la cuenta</h3>

            <p className="account-security__description">
              Mantén tu cuenta protegida actualizando tu contraseña
              periódicamente.
            </p>

            <form onSubmit={handlePasswordSubmit}>
              <div className="account-form__field">
                <label htmlFor="current-password">Contraseña actual</label>

                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Ingresa tu contraseña actual"
                  autoComplete="current-password"
                  disabled={isChangingPassword}
                  required
                />
              </div>

              <div className="account-form__field">
                <label htmlFor="new-password">Nueva contraseña</label>

                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  minLength={8}
                  disabled={isChangingPassword}
                  required
                />
              </div>

              <div className="account-form__field">
                <label htmlFor="confirm-password">
                  Confirmar nueva contraseña
                </label>

                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repite tu nueva contraseña"
                  autoComplete="new-password"
                  minLength={8}
                  disabled={isChangingPassword}
                  required
                />
              </div>

              <div className="account-card__actions">
                <button
                  type="submit"
                  className="account-page__button"
                  disabled={isChangingPassword}
                >
                  {isChangingPassword
                    ? "Actualizando..."
                    : "Actualizar contraseña"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AccountPage;
