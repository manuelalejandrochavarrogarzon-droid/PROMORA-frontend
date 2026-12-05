import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./SignIn.css";

function SignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

    if (!formData.email.trim() || !formData.password) {
      setError("Por favor, completa todos los campos.");
      return;
    }

    setLoading(true);

    try {
      const user = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (user.role === "merchant") {
        navigate("/merchant/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch {
      setError(
        "No pudimos iniciar sesión. Verifica tu correo y contraseña e inténtalo nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="signin">
      <div className="signin__container">
        <div className="signin__information">
          <span className="signin__eyebrow">BIENVENIDO A PROMORA</span>

          <h1 className="signin__title">
            Las mejores oportunidades están
            <span> a un clic de distancia.</span>
          </h1>

          <p className="signin__description">
            Ingresa a tu cuenta y descubre promociones, descuentos y
            oportunidades de tus marcas favoritas.
          </p>

          <div className="signin__benefit">
            <span>✦</span>
            <p>Descubre promociones en un solo lugar.</p>
          </div>

          <div className="signin__benefit">
            <span>✦</span>
            <p>Encuentra oportunidades para ahorrar.</p>
          </div>

          <div className="signin__benefit">
            <span>✦</span>
            <p>Conecta con tus marcas favoritas.</p>
          </div>
        </div>

        <div className="signin__card">
          <div className="signin__logo">
            PROM<span>ORA</span>
          </div>

          <div className="signin__header">
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus datos para continuar.</p>
          </div>

          <form className="signin__form" onSubmit={handleSubmit}>
            <div className="signin__field">
              <label htmlFor="signin-email">Correo electrónico</label>

              <input
                id="signin-email"
                type="email"
                name="email"
                placeholder="ejemplo@correo.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="signin__field">
              <label htmlFor="signin-password">Contraseña</label>

              <input
                id="signin-password"
                type="password"
                name="password"
                placeholder="Ingresa tu contraseña"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="signin__error" role="alert">
                {error}
              </p>
            )}

            <button className="signin__button" type="submit" disabled={loading}>
              {loading ? "Ingresando..." : "Ingresar a PROMORA"}
            </button>
          </form>

          <div className="signin__footer">
            <p>
              ¿Todavía no tienes una cuenta?{" "}
              <Link to="/signup">Regístrate aquí</Link>
            </p>
          </div>

          <Link to="/" className="signin__back">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SignIn;
