import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__container">
        {/* IDENTIDAD DE MARCA */}

        <div className="footer__brand">
          <a href="/" className="footer__logo">
            PRO<span>MORA</span>
            <div className="footer__logo-icon">✦</div>
          </a>

          <p className="footer__description">
            Un solo lugar. Todas las marcas. Mejores oportunidades.
          </p>

          <p className="footer__brand-text">
            Conectamos compradores con grandes oportunidades y ayudamos a
            empresas, comercios y emprendimientos a dar visibilidad a sus
            promociones.
          </p>
        </div>

        {/* NAVEGACIÓN */}

        <div className="footer__column">
          <h3>Explorar</h3>

          <a href="/">Inicio</a>
          <a href="/#categories">Categorías</a>
          <a href="/#top-discounts">Promociones</a>
          <a href="/#featured-brands">Marcas</a>
        </div>

        {/* COMPRADORES */}

        <div className="footer__column">
          <h3>Compradores</h3>

          <a href="/#top-discounts">Descubrir ofertas</a>
          <a href="/#categories">Explorar categorías</a>
          <a href="/#top-discounts">Mis favoritos</a>
          <a href="mailto:contacto@promora.com">Centro de ayuda</a>
        </div>

        {/* COMERCIOS */}

        <div className="footer__column">
          <h3>Comercios</h3>

          <a href="/#brand-registration">Registrar mi negocio</a>

          <a href="/#brand-registration">Acceso para comercios</a>

          <a href="/#brand-registration">Publicar promociones</a>

          <a href="/#brand-registration">Información comercial</a>
        </div>

        {/* CONTACTO */}

        <div className="footer__column footer__contact">
          <h3>Conecta con PROMORA</h3>

          <p>¿Tienes preguntas o quieres formar parte de nuestra comunidad?</p>

          <a href="/#brand-registration">Hablemos de tu negocio →</a>

          <div className="footer__social">
            <a href="#" aria-label="Instagram">
              IG
            </a>

            <a href="#" aria-label="Facebook">
              FB
            </a>

            <a href="#" aria-label="LinkedIn">
              IN
            </a>
          </div>
        </div>
      </div>

      {/* PARTE INFERIOR */}

      <div className="footer__bottom">
        <p>
          © {new Date().getFullYear()} PROMORA. Todos los derechos reservados.
        </p>

        <div className="footer__legal">
          <a href="/privacy">Política de privacidad</a>

          <a href="/terms">Términos y condiciones</a>
        </div>

        <span className="footer__country">Colombia 🇨🇴</span>
      </div>
    </footer>
  );
}

export default Footer;
