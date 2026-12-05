import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../services/api";
import "./SignUp.css";

function SignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
    businessName: "",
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

    if (formData.password.length < 8) {
      setError("La contraseña debe tener mínimo 8 caracteres.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (formData.role === "merchant" && !formData.businessName.trim()) {
      setError("Debes ingresar el nombre de tu negocio.");
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        businessName:
          formData.role === "merchant" ? formData.businessName.trim() : "",
      });

      navigate("/signin", {
        state: {
          message:
            "¡Tu cuenta fue creada correctamente! Ahora puedes iniciar sesión.",
        },
      });
    } catch {
      setError(
        "No fue posible crear tu cuenta. Verifica tus datos e inténtalo nuevamente. Si el correo ya está registrado, utiliza otro.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="signup">
      <div className="signup__container">
        <div className="signup__information">
          <span className="signup__eyebrow">ÚNETE A PROMORA</span>

          <h1 className="signup__title">
            Las oportunidades comienzan
            <span> con una cuenta.</span>
          </h1>

          <p className="signup__description">
            Crea tu cuenta y forma parte de una plataforma donde las marcas y
            los compradores se conectan a través de las mejores promociones.
          </p>

          <div className="signup__benefits">
            <div className="signup__benefit">
              <span>✦</span>
              <div>
                <h3>Para compradores</h3>
                <p>Descubre descuentos y encuentra nuevas oportunidades.</p>
              </div>
            </div>

            <div className="signup__benefit">
              <span>✦</span>
              <div>
                <h3>Para comercios</h3>
                <p>Publica promociones y conecta con nuevos clientes.</p>
              </div>
            </div>

            <div className="signup__benefit">
              <span>✦</span>
              <div>
                <h3>Todo en un solo lugar</h3>
                <p>Encuentra marcas, productos y promociones fácilmente.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="signup__card">
          <div className="signup__logo">
            PROM<span>ORA</span>
          </div>

          <div className="signup__header">
            <h2>Crear una cuenta</h2>
            <p>Completa tus datos para comenzar.</p>
          </div>

          <form className="signup__form" onSubmit={handleSubmit}>
            <div className="signup__field">
              <label htmlFor="signup-role">Tipo de cuenta</label>

              <select
                id="signup-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="customer">Soy comprador</option>
                <option value="merchant">Soy un comercio o marca</option>
              </select>
            </div>

            <div className="signup__field">
              <label htmlFor="signup-name">Nombre completo</label>

              <input
                id="signup-name"
                type="text"
                name="name"
                placeholder="Ingresa tu nombre"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                minLength={2}
                maxLength={60}
                required
              />
            </div>

            {formData.role === "merchant" && (
              <div className="signup__field">
                <label htmlFor="signup-business">
                  Nombre del negocio o marca
                </label>

                <input
                  id="signup-business"
                  type="text"
                  name="businessName"
                  placeholder="Ej. Mi Marca"
                  value={formData.businessName}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>
            )}

            <div className="signup__field">
              <label htmlFor="signup-email">Correo electrónico</label>

              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="ejemplo@correo.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="signup__field">
              <label htmlFor="signup-password">Contraseña</label>

              <input
                id="signup-password"
                type="password"
                name="password"
                placeholder="Mínimo 8 caracteres"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div className="signup__field">
              <label htmlFor="signup-confirm-password">
                Confirmar contraseña
              </label>

              <input
                id="signup-confirm-password"
                type="password"
                name="confirmPassword"
                placeholder="Repite tu contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <p className="signup__error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="signup__button" disabled={loading}>
              {loading ? "Creando cuenta..." : "Crear mi cuenta"}
            </button>
          </form>

          <div className="signup__footer">
            <p>
              ¿Ya tienes una cuenta? <Link to="/signin">Inicia sesión</Link>
            </p>
          </div>

          <Link to="/" className="signup__back">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SignUp;
