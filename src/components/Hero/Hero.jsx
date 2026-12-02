import "./Hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero__container">
        {/* CONTENIDO PRINCIPAL */}

        <div className="hero__content">
          <span className="hero__label">DESCUBRE, COMPARA Y AHORRA</span>

          <h1 className="hero__title">
            Las mejores
            <span> oportunidades </span>
            están aquí
          </h1>

          <p className="hero__description">
            Encuentra promociones y descuentos de tus marcas favoritas en un
            solo lugar.
          </p>

          <a href="/promotions" className="hero__button">
            Explorar promociones
            <span>→</span>
          </a>

          <div className="hero__indicators">
            <span className="hero__indicator hero__indicator--active"></span>
            <span className="hero__indicator"></span>
            <span className="hero__indicator"></span>
          </div>
        </div>

        {/* ELEMENTOS VISUALES */}

        <div className="hero__visual">
          <div className="hero__decoration hero__decoration--one"></div>
          <div className="hero__decoration hero__decoration--two"></div>

          <div className="hero__phone">
            <div className="hero__phone-camera"></div>

            <div className="hero__phone-screen">
              <div className="hero__phone-logo">
                <span>P</span>
              </div>

              <strong>PROMORA</strong>

              <p>Grandes oportunidades</p>

              <div className="hero__phone-discount">-50%</div>

              <span className="hero__phone-message">
                ¡Aprovecha las ofertas!
              </span>
            </div>
          </div>

          <div className="hero__discount-tag">
            <span>HASTA</span>
            <strong>60%</strong>
            <span>DE DESCUENTO</span>
          </div>

          <div className="hero__spark hero__spark--one">✦</div>
          <div className="hero__spark hero__spark--two">✦</div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
