import "./Benefits.css";

const benefits = [
  {
    id: 1,
    icon: "🏪",
    title: "Todas las marcas",
    description:
      "Descubre grandes empresas, pequeños comercios y emprendimientos en un mismo lugar.",
  },
  {
    id: 2,
    icon: "💜",
    title: "Mejores oportunidades",
    description:
      "Encuentra descuentos y promociones en productos de diferentes categorías.",
  },
  {
    id: 3,
    icon: "🛡️",
    title: "Compra en tiendas oficiales",
    description:
      "Conecta directamente con los comercios y realiza tus compras en sus canales oficiales.",
  },
  {
    id: 4,
    icon: "⚡",
    title: "Nuevas promociones",
    description:
      "Descubre oportunidades y promociones disponibles durante todo el año.",
  },
];

function Benefits() {
  return (
    <section className="benefits">
      <div className="benefits__container">
        <div className="benefits__header">
          <span className="benefits__eyebrow">¿POR QUÉ ELEGIRNOS?</span>

          <h2 className="benefits__title">Comprar mejor nunca fue tan fácil</h2>

          <p className="benefits__subtitle">
            En PROMORA conectamos oportunidades, comercios y personas.
          </p>
        </div>

        <div className="benefits__grid">
          {benefits.map((benefit) => (
            <article className="benefits__card" key={benefit.id}>
              <div className="benefits__icon">{benefit.icon}</div>

              <h3 className="benefits__card-title">{benefit.title}</h3>

              <p className="benefits__card-description">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Benefits;
