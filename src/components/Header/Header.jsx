import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Header.css";

function Header() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="header">
      <div className="header__top">
        {/* LOGOTIPO */}
        <Link to="/" className="header__logo">
          <div className="header__logo-icon">P</div>

          <div className="header__logo-text">
            PROMORA<span>.</span>
          </div>
        </Link>

        {/* ACCIONES */}
        <div className="header__actions">
          <Link to="/favorites" className="header__action">
            <span>♡</span>
            <small>Favoritos</small>
          </Link>

          {!isAuthenticated ? (
            <>
              <Link to="/signin" className="header__login">
                Iniciar sesión
              </Link>

              <Link to="/signup" className="header__register">
                Registrarse
              </Link>
            </>
          ) : (
            <>
              <div className="header__action">
                <span>♙</span>
                <small>Hola, {user?.name?.split(" ")[0] || "Usuario"}</small>
              </div>

              <Link to="/account" className="header__action">
                <span>♙</span>
                <small>Mi cuenta</small>
              </Link>

              {user?.role === "merchant" && (
                <Link
                  to="/merchant/dashboard"
                  className="header__action header__merchant-link"
                >
                  <span>▣</span>
                  <small>Mi comercio</small>
                </Link>
              )}

              <button type="button" className="header__logout" onClick={logout}>
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>

      {/* NAVEGACIÓN */}
      <nav className="header__nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `header__nav-link ${isActive ? "header__nav-link--active" : ""}`
          }
        >
          Inicio
        </NavLink>

        <NavLink
          to="/categories/technology"
          className={({ isActive }) =>
            `header__nav-link ${isActive ? "header__nav-link--active" : ""}`
          }
        >
          Tecnología
        </NavLink>

        <NavLink
          to="/categories/fashion"
          className={({ isActive }) =>
            `header__nav-link ${isActive ? "header__nav-link--active" : ""}`
          }
        >
          Moda
        </NavLink>

        <NavLink
          to="/categories/home"
          className={({ isActive }) =>
            `header__nav-link ${isActive ? "header__nav-link--active" : ""}`
          }
        >
          Hogar
        </NavLink>

        <NavLink
          to="/categories/beauty"
          className={({ isActive }) =>
            `header__nav-link ${isActive ? "header__nav-link--active" : ""}`
          }
        >
          Belleza
        </NavLink>
      </nav>
    </header>
  );
}

export default Header;
