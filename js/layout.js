/* ============================================================
   LAYOUT.JS — ImmoFrance Premium
   Shared Header & Footer — injected on all pages
   ============================================================ */

'use strict';

(function injectLayout() {

  /* ── HEADER HTML ────────────────────────────────────────── */
  const HEADER_HTML = `
    <header class="header" role="banner">
      <nav class="nav container" aria-label="Navigation principale">

        <!-- Logo -->
        <a href="/index.html" class="nav__logo" aria-label="ImmoFrance - Accueil">
          <div class="nav__logo-icon">IF</div>
          <div class="nav__logo-text">
            <span class="nav__logo-primary">ImmoFrance</span>
            <span class="nav__logo-secondary">Location Immobilière</span>
          </div>
        </a>

        <!-- Desktop nav links -->
        <div class="nav__links" role="menubar">

          <a href="/logements.html" class="nav__link" role="menuitem">
            🏠 Logements
          </a>

          <a href="/colocations.html" class="nav__link" role="menuitem">
            🤝 Colocations
          </a>

          <div class="nav__dropdown" role="menuitem">
            <button class="nav__link" aria-haspopup="true" aria-expanded="false">
              📋 Louer <span style="font-size:10px;margin-left:2px">▾</span>
            </button>
            <div class="nav__dropdown-menu" role="menu">
              <a href="/reserver.html" class="nav__dropdown-item" role="menuitem">
                <span class="icon">📅</span>
                <div>
                  <div style="font-weight:600;color:#0F172A">Réserver une visite</div>
                  <div style="font-size:11px;color:#94A3B8;margin-top:1px">Planifiez une visite</div>
                </div>
              </a>
              <a href="/louer.html" class="nav__dropdown-item" role="menuitem">
                <span class="icon">📝</span>
                <div>
                  <div style="font-weight:600;color:#0F172A">Louer en ligne</div>
                  <div style="font-size:11px;color:#94A3B8;margin-top:1px">Candidature directe</div>
                </div>
              </a>
            </div>
          </div>

          <a href="/a-propos.html" class="nav__link" role="menuitem">À propos</a>
          <a href="/faq.html" class="nav__link" role="menuitem">FAQ</a>
          <a href="/contact.html" class="nav__link nav__link--accent" role="menuitem">Contact</a>
        </div>

        <!-- Auth actions -->
        <div class="nav__actions">
          <div class="nav__auth">
            <a href="/connexion.html" class="btn btn--outline btn--sm">Connexion</a>
            <a href="/inscription.html" class="btn btn--gold btn--sm">S'inscrire</a>
          </div>
          <button class="nav__toggle" aria-label="Menu mobile" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

      </nav>

      <!-- Mobile nav -->
      <nav class="nav__mobile" aria-label="Navigation mobile">
        <div class="nav__mobile-links">
          <a href="/logements.html" class="nav__mobile-link">🏠 Logements</a>
          <a href="/colocations.html" class="nav__mobile-link">🤝 Colocations</a>
          <a href="/reserver.html" class="nav__mobile-link">📅 Réserver une visite</a>
          <a href="/louer.html" class="nav__mobile-link">📝 Louer en ligne</a>
          <a href="/a-propos.html" class="nav__mobile-link">ℹ️ À propos</a>
          <a href="/faq.html" class="nav__mobile-link">❓ FAQ</a>
          <a href="/contact.html" class="nav__mobile-link">✉️ Contact</a>
        </div>
        <div class="flex flex-col gap-3">
          <a href="/connexion.html" class="btn btn--outline btn--full">Connexion</a>
          <a href="/inscription.html" class="btn btn--gold btn--full">Créer un compte gratuit</a>
        </div>
      </nav>
    </header>
  `;

  /* ── FOOTER HTML ────────────────────────────────────────── */
  const FOOTER_HTML = `
    <footer class="footer" role="contentinfo">
      <div class="container">
        <div class="footer__grid">

          <!-- Brand -->
          <div class="footer__brand">
            <a href="/index.html" class="nav__logo" style="margin-bottom:16px">
              <div class="nav__logo-icon">IF</div>
              <div class="nav__logo-text">
                <span class="nav__logo-primary">ImmoFrance</span>
                <span class="nav__logo-secondary">Location Immobilière</span>
              </div>
            </a>
            <p class="footer__tagline">
              La plateforme immobilière de référence pour trouver votre logement ou votre chambre en colocation partout en France.
            </p>
            <div class="footer__social" aria-label="Réseaux sociaux">
              <a href="#" class="footer__social-link" aria-label="Facebook">𝐟</a>
              <a href="#" class="footer__social-link" aria-label="Instagram">📷</a>
              <a href="#" class="footer__social-link" aria-label="LinkedIn">in</a>
              <a href="#" class="footer__social-link" aria-label="Twitter/X">𝕏</a>
            </div>
          </div>

          <!-- Logements -->
          <div>
            <p class="footer__col-title">Logements</p>
            <ul class="footer__links">
              <li><a href="/logements.html" class="footer__link">→ Tous les logements</a></li>
              <li><a href="/colocations.html" class="footer__link">→ Colocations</a></li>
              <li><a href="/logements.html?typeBien=studio" class="footer__link">→ Studios</a></li>
              <li><a href="/logements.html?typeBien=T1" class="footer__link">→ T1 / T1 Bis</a></li>
              <li><a href="/logements.html?typeBien=T2" class="footer__link">→ T2</a></li>
              <li><a href="/logements.html?typeBien=T3" class="footer__link">→ T3 / T4</a></li>
              <li><a href="/logements.html?disponibilite=immediat" class="footer__link">→ Disponibles immédiatement</a></li>
            </ul>
          </div>

          <!-- Services -->
          <div>
            <p class="footer__col-title">Nos Services</p>
            <ul class="footer__links">
              <li><a href="/reserver.html" class="footer__link">→ Réserver une visite</a></li>
              <li><a href="/louer.html" class="footer__link">→ Dossier locataire</a></li>
              <li><a href="/visite-virtuelle.html" class="footer__link">→ Visites virtuelles</a></li>
              <li><a href="/inscription.html" class="footer__link">→ Créer un compte</a></li>
              <li><a href="/locataire/dashboard.html" class="footer__link">→ Espace locataire</a></li>
              <li><a href="/faq.html" class="footer__link">→ FAQ</a></li>
              <li><a href="/contact.html" class="footer__link">→ Contact</a></li>
            </ul>
          </div>

          <!-- Infos légales -->
          <div>
            <p class="footer__col-title">Informations</p>
            <ul class="footer__links">
              <li><a href="/a-propos.html" class="footer__link">→ À propos</a></li>
              <li><a href="/mentions-legales.html" class="footer__link">→ Mentions légales</a></li>
              <li><a href="/politique-confidentialite.html" class="footer__link">→ Politique de confidentialité</a></li>
              <li><a href="/conditions-generales.html" class="footer__link">→ CGU</a></li>
            </ul>

            <div class="footer__certifs" style="margin-top:24px;flex-direction:column">
              <div class="footer__certif">🔒 RGPD Conforme</div>
              <div class="footer__certif" style="margin-top:6px">🛡 Paiements sécurisés Stripe</div>
              <div class="footer__certif" style="margin-top:6px">📜 Carte Pro Immobilier</div>
            </div>
          </div>

        </div>

        <div class="footer__bottom">
          <p class="footer__copy">
            © ${new Date().getFullYear()} ImmoFrance — Tous droits réservés. Agence Immobilière Professionnelle.
          </p>
          <div class="footer__legal">
            <a href="/mentions-legales.html" class="footer__legal-link">Mentions légales</a>
            <a href="/politique-confidentialite.html" class="footer__legal-link">Confidentialité</a>
            <a href="/conditions-generales.html" class="footer__legal-link">CGU</a>
          </div>
        </div>
      </div>
    </footer>

    <!-- Cookie Banner -->
    <div class="cookie-banner" role="dialog" aria-label="Cookies">
      <p class="cookie-banner__text">
        🍪 ImmoFrance utilise des cookies pour améliorer votre expérience et sécuriser vos transactions.
        <a href="/politique-confidentialite.html" style="color:var(--accent)">En savoir plus</a>
      </p>
      <div class="cookie-banner__actions">
        <button class="btn btn--ghost btn--sm" style="color:rgba(255,255,255,0.6)" data-reject-cookies>
          Refuser
        </button>
        <button class="btn btn--gold btn--sm" data-accept-cookies>
          Accepter
        </button>
      </div>
    </div>

    <!-- Back to top -->
    <button class="back-to-top" aria-label="Retour en haut">↑</button>
  `;

  /* ── INJECT INTO DOM ────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {

    // Inject header
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
      headerPlaceholder.outerHTML = HEADER_HTML;
    } else if (!document.querySelector('.header')) {
      // Insert before first body child
      document.body.insertAdjacentHTML('afterbegin', HEADER_HTML);
    }

    // Inject footer
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
      footerPlaceholder.outerHTML = FOOTER_HTML;
    } else if (!document.querySelector('.footer')) {
      document.body.insertAdjacentHTML('beforeend', FOOTER_HTML);
    }

    // Update auth state in injected header
    updateAuthUI();
  });

})();
