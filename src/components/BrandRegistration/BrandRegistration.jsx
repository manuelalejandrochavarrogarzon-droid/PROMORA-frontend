import { useState } from "react";
import { registerUser } from "../../services/api";
import "./BrandRegistration.css";

const merchantBenefits = [
  {
    icon: "📢",
    title: "Mayor visibilidad",
    description: "Presenta tu negocio y tus productos ante nuevos compradores.",
  },
  {
    icon: "🏷️",
    title: "Publica promociones",
    description:
      "Destaca tus descuentos y atrae personas interesadas en tus ofertas.",
  },
  {
    icon: "📊",
    title: "Conoce tus resultados",
    description:
      "Consulta estadísticas sobre las visitas y los clics de tus promociones.",
  },
];

function BrandRegistration() {
  const [formData, setFormData] = useState({
    businessName: "",
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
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

    setMessage("");
    setError("");
    setLoading(true);

    try {
      await registerUser({
        name: formData.name,
        businessName: formData.businessName,
        email: formData.email,
        password: formData.password,
        role: "merchant",
      });

      setMessage(
        "¡Tu registro fue exitoso! Ya haces parte de la comunidad PROMORA.",
      );

      setFormData({
        businessName: "",
        name: "",
        email: "",
        password: "",
      });
    } catch (err) {
      setError(err.message || "No fue posible completar el registro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="brand-registration" id="brand-registration">
      <div className="brand-registration__container">
        <div className="brand-registration__content">
          <span className="brand-registration__eyebrow">CRECE CON PROMORA</span>

          <h2 className="brand-registration__title">
            Tu negocio merece estar
            <span> donde están las oportunidades.</span>
          </h2>

          <p className="brand-registration__description">
            Conecta tus productos y promociones con miles de oportunidades. En
            PROMORA hay espacio para grandes empresas, comercios locales y
            emprendimientos.
          </p>

          <div className="brand-registration__benefits">
            {merchantBenefits.map((benefit) => (
              <article className="merchant-benefit" key={benefit.title}>
                <div className="merchant-benefit__icon">{benefit.icon}</div>

                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="merchant-form">
          <div className="merchant-form__header">
            <span>ÚNETE A NUESTRA COMUNIDAD</span>

            <h3>Registra tu negocio</h3>

            <p>Crea tu cuenta de comercio y comienza tu camino en PROMORA.</p>
          </div>

          <form className="merchant-form__fields" onSubmit={handleSubmit}>
            <div className="merchant-form__group">
              <label htmlFor="businessName">Nombre del negocio</label>

              <input
                type="text"
                id="businessName"
                name="businessName"
                placeholder="Ej. Mi tienda"
                value={formData.businessName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="merchant-form__group">
              <label htmlFor="name">Nombre del contacto</label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Nombre de la persona responsable"
                value={formData.name}
                onChange={handleChange}
                minLength={2}
                maxLength={60}
                required
              />
            </div>

            <div className="merchant-form__group">
              <label htmlFor="email">Correo electrónico</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="correo@empresa.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="merchant-form__group">
              <label htmlFor="password">Contraseña</label>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Mínimo 8 caracteres"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              className="merchant-form__button"
              disabled={loading}
            >
              {loading ? "Registrando..." : "Quiero formar parte de PROMORA →"}
            </button>

            {message && (
              <p role="status" style={{ color: "green" }}>
                {message}
              </p>
            )}

            {error && (
              <p role="alert" style={{ color: "red" }}>
                {error}
              </p>
            )}

            <p className="merchant-form__notice">
              Tu negocio podrá participar bajo las condiciones de publicación de
              PROMORA.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

export default BrandRegistration;
