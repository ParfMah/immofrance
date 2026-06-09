/* ============================================================
   SEARCH.JS — ImmoFrance Premium
   Advanced Property Search, Filters, Sort, Results
   ============================================================ */

'use strict';

const Search = (() => {

  let currentPage  = 1;
  let totalPages   = 1;
  let currentType  = 'logement'; // 'logement' | 'colocation'
  let currentView  = 'grid';     // 'grid' | 'list'
  let isLoading    = false;
  let debounceTimer = null;

  const DEFAULT_PARAMS = {
    page: 1,
    limit: 12,
    sort: 'recent'
  };

  /* ── INIT ───────────────────────────────────────────────── */

  function init() {
    // Determine page type
    if (window.location.pathname.includes('colocation')) {
      currentType = 'colocation';
    }

    // Load from URL params
    const urlParams = getQueryParams();
    restoreFiltersFromURL(urlParams);

    // Fetch results
    fetchResults();

    // Bind events
    bindSearchEvents();
    bindFilterEvents();
    bindSortEvents();
    bindViewToggle();
    bindPagination();

    // Search bar on homepage
    initHomeSearchBar();
  }

  /* ── BIND EVENTS ────────────────────────────────────────── */

  function bindSearchEvents() {
    // Search form submission
    const searchForms = document.querySelectorAll('[data-search-form]');
    searchForms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        currentPage = 1;
        fetchResults();
      });
    });

    // Live location search
    const locationInput = document.querySelector('[data-search-location]');
    if (locationInput) {
      locationInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          currentPage = 1;
          fetchResults();
        }, 500);
      });

      // Autocomplete (cities)
      initLocationAutocomplete(locationInput);
    }

    // Filter reset
    const resetBtn = document.querySelector('.filter-sidebar__reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }
  }

  function bindFilterEvents() {
    // Type selector
    document.querySelectorAll('[data-filter-type]').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('[data-filter-type]').forEach(e => e.classList.remove('active'));
        el.classList.add('active');
        currentType = el.dataset.filterType;
        currentPage = 1;
        fetchResults();
      });
    });

    // Budget inputs
    ['[data-min-price]', '[data-max-price]'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) {
        el.addEventListener('change', debounce(() => {
          currentPage = 1;
          fetchResults();
        }, 600));
      }
    });

    // Surface inputs
    ['[data-min-surface]', '[data-max-surface]'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) {
        el.addEventListener('change', debounce(() => {
          currentPage = 1;
          fetchResults();
        }, 600));
      }
    });

    // Piece counts
    document.querySelectorAll('[data-filter-pieces]').forEach(el => {
      el.addEventListener('click', () => {
        const group = el.closest('.filter-chips');
        group?.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        el.classList.toggle('active');
        currentPage = 1;
        fetchResults();
      });
    });

    // Amenities (multi-select)
    document.querySelectorAll('[data-filter-amenity]').forEach(el => {
      el.addEventListener('click', () => {
        el.classList.toggle('active');
        currentPage = 1;
        fetchResults();
      });
    });

    // Availability
    document.querySelectorAll('[data-filter-availability]').forEach(el => {
      el.addEventListener('change', () => {
        currentPage = 1;
        fetchResults();
      });
    });

    // Status filter
    document.querySelectorAll('[data-filter-status]').forEach(el => {
      el.addEventListener('click', () => {
        const group = el.closest('.filter-chips');
        group?.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        el.classList.toggle('active');
        currentPage = 1;
        fetchResults();
      });
    });
  }

  function bindSortEvents() {
    const sortSelect = document.querySelector('[data-sort-select]');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        currentPage = 1;
        fetchResults();
      });
    }
  }

  function bindViewToggle() {
    document.querySelectorAll('.catalog-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.catalog-view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view || 'grid';
        updateViewMode();
      });
    });
  }

  function bindPagination() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn) return;

      const page = parseInt(btn.dataset.page);
      if (page && page !== currentPage && page >= 1 && page <= totalPages) {
        currentPage = page;
        fetchResults();
        scrollToResults();
      }
    });
  }

  /* ── COLLECT PARAMS ─────────────────────────────────────── */

  function collectParams() {
    const params = {
      ...DEFAULT_PARAMS,
      page: currentPage,
      type: currentType
    };

    // Location
    const location = document.querySelector('[data-search-location]')?.value.trim();
    if (location) params.localisation = location;

    const region  = document.querySelector('[data-filter-region]')?.value;
    const dept    = document.querySelector('[data-filter-departement]')?.value;
    const ville   = document.querySelector('[data-filter-ville]')?.value;
    const cp      = document.querySelector('[data-filter-cp]')?.value;

    if (region) params.region = region;
    if (dept)   params.departement = dept;
    if (ville)  params.ville = ville;
    if (cp)     params.codePostal = cp;

    // Budget
    const minPrice = document.querySelector('[data-min-price]')?.value;
    const maxPrice = document.querySelector('[data-max-price]')?.value;
    if (minPrice) params.prixMin = minPrice;
    if (maxPrice) params.prixMax = maxPrice;

    // Surface
    const minSurf = document.querySelector('[data-min-surface]')?.value;
    const maxSurf = document.querySelector('[data-max-surface]')?.value;
    if (minSurf) params.surfaceMin = minSurf;
    if (maxSurf) params.surfaceMax = maxSurf;

    // Type bien
    const activeType = document.querySelector('[data-filter-bien].active');
    if (activeType) params.typeBien = activeType.dataset.filterBien;

    // Pièces
    const activePieces = document.querySelector('[data-filter-pieces].active');
    if (activePieces) params.pieces = activePieces.dataset.filterPieces;

    // Amenities
    const activeAmenities = [...document.querySelectorAll('[data-filter-amenity].active')]
      .map(el => el.dataset.filterAmenity);
    if (activeAmenities.length) params.equipements = activeAmenities.join(',');

    // Disponibilité
    const dispo = document.querySelector('[data-filter-availability]:checked')?.value;
    if (dispo) params.disponibilite = dispo;

    const dateDispoFrom = document.querySelector('[data-filter-dispo-date]')?.value;
    if (dateDispoFrom) params.dateDisponibilite = dateDispoFrom;

    // Status
    const activeStatus = document.querySelector('[data-filter-status].active');
    if (activeStatus) params.status = activeStatus.dataset.filterStatus;

    // Sort
    const sort = document.querySelector('[data-sort-select]')?.value;
    if (sort) params.sort = sort;

    return params;
  }

  /* ── FETCH RESULTS ──────────────────────────────────────── */

  async function fetchResults() {
    if (isLoading) return;
    isLoading = true;

    const params = collectParams();
    updateURL(params);
    showLoadingState();

    try {
      const result = currentType === 'colocation'
        ? await API.Colocations.getAll(params)
        : await API.Logements.getAll(params);

      if (result.success) {
        renderResults(result.data.items || result.data || []);
        updateResultsCount(result.data.total || 0);
        if (result.pagination) {
          totalPages = result.pagination.totalPages;
          renderPagination(result.pagination);
        }
      } else {
        showErrorState(result.message);
      }
    } catch (err) {
      showErrorState('Erreur lors du chargement des résultats.');
    } finally {
      isLoading = false;
    }
  }

  /* ── RENDER RESULTS ─────────────────────────────────────── */

  function renderResults(items) {
    const container = document.querySelector('[data-results-container]');
    if (!container) return;

    container.innerHTML = '';

    if (!items.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🏠</div>
          <div class="empty-state__title">Aucun résultat trouvé</div>
          <p class="empty-state__text">
            Essayez de modifier vos critères de recherche ou explorez d'autres villes.
          </p>
          <button class="btn btn--primary" onclick="Search.resetFilters()">
            Réinitialiser les filtres
          </button>
        </div>
      `;
      return;
    }

    const listClass = currentView === 'list' ? 'flex flex-col gap-4' : 'grid grid--properties';
    container.className = `${listClass}`;

    items.forEach((item, i) => {
      const card = currentType === 'colocation'
        ? renderColocationCard(item)
        : renderPropertyCard(item);

      const wrapper = document.createElement('div');
      wrapper.className = 'animate-on-scroll';
      wrapper.style.transitionDelay = `${i * 50}ms`;
      wrapper.innerHTML = card;
      container.appendChild(wrapper);

      // Trigger animation
      setTimeout(() => wrapper.classList.add('in-view'), 50);
    });

    // Bind favorite buttons
    bindFavoriteButtons();
  }

  function renderPropertyCard(p) {
    const statusBadge = getStatusBadge(p.status, p.dateDisponibilite);
    const featuredBadge = p.featured ? `<span class="badge badge--gold">⭐ Coup de cœur</span>` : '';

    return `
      <article class="card property-card">
        <div class="card__image">
          <a href="/logement-detail.html?id=${p._id}">
            <img
              src="${p.photos?.[0]?.url || '/assets/images/placeholder.jpg'}"
              alt="${escapeHtml(p.titre)}"
              loading="lazy"
            >
          </a>
          <div class="property-card__badge">
            ${statusBadge}
            ${featuredBadge}
          </div>
          <div class="property-card__actions">
            <button
              class="property-card__action-btn"
              data-favorite="${p._id}"
              data-tooltip="Ajouter aux favoris"
              aria-label="Ajouter aux favoris"
            >❤️</button>
            ${p.visitVirtuelleUrl ? `
              <a
                href="${escapeHtml(p.visitVirtuelleUrl)}"
                target="_blank"
                class="property-card__action-btn"
                data-tooltip="Visite virtuelle"
                aria-label="Visite virtuelle"
              >🥽</a>
            ` : ''}
          </div>
        </div>
        <div class="card__body">
          <p class="property-card__type">${escapeHtml(p.typeBien)} · ${p.surface} m²</p>
          <h3 class="property-card__title">
            <a href="/logement-detail.html?id=${p._id}">${escapeHtml(p.titre)}</a>
          </h3>
          <p class="property-card__location">
            <span>📍</span>
            ${escapeHtml(p.ville)}${p.departement ? `, ${p.departement}` : ''}
          </p>
          <div class="property-card__features">
            <span class="property-card__feature">
              <span>🛏</span> ${p.chambres || 0} ch.
            </span>
            <span class="property-card__feature">
              <span>🚿</span> ${p.sallesBain || 1} sdb
            </span>
            <span class="property-card__feature">
              <span>📐</span> ${p.surface} m²
            </span>
            ${p.meuble ? `<span class="property-card__feature"><span>🛋</span> Meublé</span>` : ''}
          </div>
          <div class="property-card__price">
            <div>
              <span class="property-card__price-amount">${formatPrice(p.loyer)}</span>
              <span class="property-card__price-period">/mois</span>
              <span class="property-card__price-charges">
                ${p.charges ? `+ ${formatPrice(p.charges)} charges` : 'charges non comprises'}
              </span>
            </div>
          </div>
        </div>
        <div class="card__footer">
          <a href="/logement-detail.html?id=${p._id}" class="btn btn--outline btn--sm">
            Voir le bien
          </a>
          ${p.status === 'disponible' ? `
            <a href="/reserver.html?id=${p._id}" class="btn btn--gold btn--sm">
              Réserver
            </a>
          ` : `
            <button class="btn btn--ghost btn--sm" disabled>
              ${p.status === 'reserve' ? '🔒 Réservé' : '🔑 Loué'}
            </button>
          `}
        </div>
      </article>
    `;
  }

  function renderColocationCard(c) {
    const availableRooms = (c.chambres || []).filter(ch => ch.status === 'disponible').length;
    const totalRooms     = (c.chambres || []).length;
    const minPrice       = c.chambres?.length
      ? Math.min(...c.chambres.map(ch => ch.loyer))
      : 0;

    return `
      <article class="card property-card">
        <div class="card__image">
          <a href="/colocation-detail.html?id=${c._id}">
            <img
              src="${c.photos?.[0]?.url || '/assets/images/placeholder.jpg'}"
              alt="${escapeHtml(c.titre)}"
              loading="lazy"
            >
          </a>
          <div class="property-card__badge">
            <span class="badge badge--colocation">🏠 Colocation</span>
            ${availableRooms > 0
              ? `<span class="badge badge--available">${availableRooms} chambre(s) dispo</span>`
              : `<span class="badge badge--rented">Complet</span>`
            }
          </div>
          <div class="property-card__actions">
            <button class="property-card__action-btn" data-favorite="${c._id}" aria-label="Favoris">❤️</button>
            ${c.visitVirtuelleUrl ? `
              <a href="${escapeHtml(c.visitVirtuelleUrl)}" target="_blank" class="property-card__action-btn" aria-label="Visite virtuelle">🥽</a>
            ` : ''}
          </div>
        </div>
        <div class="card__body">
          <p class="property-card__type">Colocation · ${c.surface || '?'} m² · ${totalRooms} chambres</p>
          <h3 class="property-card__title">
            <a href="/colocation-detail.html?id=${c._id}">${escapeHtml(c.titre)}</a>
          </h3>
          <p class="property-card__location">
            <span>📍</span> ${escapeHtml(c.ville)}${c.departement ? `, ${c.departement}` : ''}
          </p>
          <div class="property-card__features">
            <span class="property-card__feature"><span>🚪</span> ${totalRooms} chambres</span>
            <span class="property-card__feature"><span>✅</span> ${availableRooms} disponible(s)</span>
            ${c.meuble ? `<span class="property-card__feature"><span>🛋</span> Meublée</span>` : ''}
          </div>
          <div class="property-card__price">
            <div>
              <span class="property-card__price-amount">dès ${formatPrice(minPrice)}</span>
              <span class="property-card__price-period">/mois</span>
            </div>
          </div>
        </div>
        <div class="card__footer">
          <a href="/colocation-detail.html?id=${c._id}" class="btn btn--outline btn--sm">
            Voir les chambres
          </a>
          ${availableRooms > 0 ? `
            <a href="/colocation-detail.html?id=${c._id}#chambres" class="btn btn--gold btn--sm">
              Réserver
            </a>
          ` : `
            <button class="btn btn--ghost btn--sm" disabled>Complet</button>
          `}
        </div>
      </article>
    `;
  }

  function getStatusBadge(status, dateDisponibilite) {
    switch (status) {
      case 'disponible':
        return '<span class="badge badge--available">✅ Disponible</span>';
      case 'bientot':
        const dateStr = dateDisponibilite ? ` dès le ${formatDateShort(dateDisponibilite)}` : '';
        return `<span class="badge badge--soon">🕐 Bientôt disponible${dateStr}</span>`;
      case 'reserve':
        return '<span class="badge badge--reserved">🔒 Réservé</span>';
      case 'loue':
        return '<span class="badge badge--rented">🔑 Loué</span>';
      default:
        return '';
    }
  }

  /* ── PAGINATION ─────────────────────────────────────────── */

  function renderPagination(pag) {
    const container = document.querySelector('[data-pagination]');
    if (!container) return;

    if (pag.totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    let html = '';

    // Previous
    html += `
      <button class="pagination__btn" data-page="${pag.page - 1}" ${pag.page <= 1 ? 'disabled' : ''}>
        ‹
      </button>
    `;

    // Page numbers
    const range = getPageRange(pag.page, pag.totalPages);
    range.forEach(p => {
      if (p === '...') {
        html += '<span class="pagination__btn" style="pointer-events:none">…</span>';
      } else {
        html += `
          <button class="pagination__btn ${p === pag.page ? 'active' : ''}" data-page="${p}">
            ${p}
          </button>
        `;
      }
    });

    // Next
    html += `
      <button class="pagination__btn" data-page="${pag.page + 1}" ${pag.page >= pag.totalPages ? 'disabled' : ''}>
        ›
      </button>
    `;

    container.innerHTML = html;
  }

  function getPageRange(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const range = [];
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) range.push(i);
      range.push('...', total);
    } else if (current >= total - 3) {
      range.push(1, '...');
      for (let i = total - 4; i <= total; i++) range.push(i);
    } else {
      range.push(1, '...', current - 1, current, current + 1, '...', total);
    }
    return range;
  }

  /* ── STATE DISPLAYS ─────────────────────────────────────── */

  function showLoadingState() {
    const container = document.querySelector('[data-results-container]');
    if (!container) return;

    const skeletons = Array.from({ length: 6 }, () => `
      <div class="card">
        <div class="skeleton" style="height:220px;border-radius:12px 12px 0 0"></div>
        <div style="padding:20px">
          <div class="skeleton" style="height:12px;width:60%;margin-bottom:8px;border-radius:4px"></div>
          <div class="skeleton" style="height:20px;width:80%;margin-bottom:16px;border-radius:4px"></div>
          <div class="skeleton" style="height:12px;width:40%;margin-bottom:8px;border-radius:4px"></div>
          <div class="skeleton" style="height:32px;margin-top:16px;border-radius:6px"></div>
        </div>
      </div>
    `).join('');

    container.className = 'grid grid--properties';
    container.innerHTML = skeletons;
  }

  function showErrorState(message) {
    const container = document.querySelector('[data-results-container]');
    if (!container) return;
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <div class="empty-state__title">Une erreur est survenue</div>
        <p class="empty-state__text">${escapeHtml(message)}</p>
        <button class="btn btn--primary" onclick="Search.fetchResults()">Réessayer</button>
      </div>
    `;
  }

  function updateResultsCount(total) {
    const el = document.querySelector('[data-results-count]');
    if (el) {
      el.innerHTML = `
        <strong>${total.toLocaleString('fr-FR')}</strong>
        ${total > 1 ? 'biens trouvés' : 'bien trouvé'}
      `;
    }
  }

  /* ── VIEW MODE ──────────────────────────────────────────── */

  function updateViewMode() {
    const container = document.querySelector('[data-results-container]');
    if (!container) return;
    if (currentView === 'list') {
      container.className = 'flex flex-col gap-4';
    } else {
      container.className = 'grid grid--properties';
    }
  }

  /* ── RESET FILTERS ──────────────────────────────────────── */

  function resetFilters() {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('[data-search-location]').forEach(el => el.value = '');
    document.querySelectorAll('[data-min-price],[data-max-price],[data-min-surface],[data-max-surface]')
      .forEach(el => el.value = '');
    document.querySelectorAll('[data-filter-availability]').forEach(el => el.checked = false);
    document.querySelectorAll('[data-sort-select]').forEach(el => el.value = 'recent');

    currentPage = 1;
    window.history.pushState({}, '', window.location.pathname);
    fetchResults();
  }

  /* ── URL MANAGEMENT ─────────────────────────────────────── */

  function updateURL(params) {
    const url  = new URL(window.location.href);
    const keep = ['type','localisation','region','ville','prixMin','prixMax','sort','page','status'];
    url.search = '';
    keep.forEach(k => {
      if (params[k]) url.searchParams.set(k, params[k]);
    });
    window.history.pushState({}, '', url.toString());
  }

  function restoreFiltersFromURL(params) {
    if (params.localisation) {
      const loc = document.querySelector('[data-search-location]');
      if (loc) loc.value = params.localisation;
    }
    if (params.sort) {
      const sortEl = document.querySelector('[data-sort-select]');
      if (sortEl) sortEl.value = params.sort;
    }
    if (params.type) currentType = params.type;
    if (params.page) currentPage = parseInt(params.page) || 1;
  }

  /* ── LOCATION AUTOCOMPLETE ──────────────────────────────── */

  function initLocationAutocomplete(input) {
    let suggestionList = null;
    const CITIES_ENDPOINT = '/assets/data/cities.json'; // static JSON

    input.addEventListener('input', async () => {
      const val = input.value.trim();
      if (val.length < 2) {
        removeSuggestions();
        return;
      }

      try {
        // Use geo.api.gouv.fr for French cities
        const res = await fetch(
          `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(val)}&fields=nom,codePostaux,codeDepartement&limit=8&boost=population`
        );
        if (!res.ok) return;
        const cities = await res.json();

        showSuggestions(input, cities.map(c => ({
          label: `${c.nom} (${c.codePostaux?.[0] || c.codeDepartement})`,
          value: c.nom
        })));
      } catch {
        // API unavailable — ignore
      }
    });

    function showSuggestions(input, suggestions) {
      removeSuggestions();
      if (!suggestions.length) return;

      suggestionList = document.createElement('ul');
      suggestionList.style.cssText = `
        position:absolute;z-index:9999;background:white;border:1px solid #E5E7EB;
        border-radius:8px;box-shadow:0 10px 25px rgba(0,0,0,0.1);
        list-style:none;padding:4px 0;min-width:100%;max-height:240px;overflow-y:auto;
        font-size:14px;top:calc(100% + 4px);left:0;
      `;

      const wrapper = input.parentElement;
      wrapper.style.position = 'relative';

      suggestions.forEach(s => {
        const li = document.createElement('li');
        li.style.cssText = `padding:10px 14px;cursor:pointer;color:#475569;`;
        li.textContent = s.label;
        li.addEventListener('mousedown', (e) => {
          e.preventDefault();
          input.value = s.value;
          removeSuggestions();
          currentPage = 1;
          fetchResults();
        });
        li.addEventListener('mouseover', () => li.style.background = '#F8FAFC');
        li.addEventListener('mouseout',  () => li.style.background = '');
        suggestionList.appendChild(li);
      });

      wrapper.appendChild(suggestionList);
    }

    function removeSuggestions() {
      if (suggestionList) {
        suggestionList.remove();
        suggestionList = null;
      }
    }

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target)) removeSuggestions();
    });
  }

  /* ── HOME SEARCH BAR ────────────────────────────────────── */

  function initHomeSearchBar() {
    const form = document.querySelector('[data-home-search]');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const type = form.querySelector('.search-bar__tab.active')?.dataset.target || 'logement';
      const loc  = form.querySelector('[data-search-location]')?.value.trim() || '';
      const type2 = form.querySelector('[data-filter-bien]')?.value || '';
      const budget = form.querySelector('[data-max-price]')?.value || '';

      const params = new URLSearchParams();
      if (loc)     params.set('localisation', loc);
      if (type2)   params.set('typeBien', type2);
      if (budget)  params.set('prixMax', budget);

      const target = type === 'colocation' ? '/colocations.html' : '/logements.html';
      window.location.href = `${target}?${params.toString()}`;
    });
  }

  /* ── FAVORITES ──────────────────────────────────────────── */

  function bindFavoriteButtons() {
    document.querySelectorAll('[data-favorite]').forEach(btn => {
      const id = btn.dataset.favorite;
      const favorites = getFavorites();
      if (favorites.includes(id)) btn.style.color = '#DC2626';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleFavorite(id, btn);
      });
    });
  }

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem('immo_favorites') || '[]');
    } catch {
      return [];
    }
  }

  function toggleFavorite(id, btn) {
    let favs = getFavorites();
    if (favs.includes(id)) {
      favs = favs.filter(f => f !== id);
      btn.style.color = '';
      Toast.info('Retiré des favoris');
    } else {
      favs.push(id);
      btn.style.color = '#DC2626';
      Toast.success('Ajouté aux favoris !');
    }
    localStorage.setItem('immo_favorites', JSON.stringify(favs));
  }

  /* ── UTILITIES ──────────────────────────────────────────── */

  function scrollToResults() {
    const container = document.querySelector('[data-results-container]');
    if (container) {
      window.scrollTo({
        top: container.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  }

  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  /* ── PUBLIC API ─────────────────────────────────────────── */

  return {
    init,
    fetchResults,
    resetFilters,
    renderPropertyCard,
    renderColocationCard,
    getStatusBadge
  };

})();

// Auto-init on pages with search results
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('[data-results-container]')) {
    Search.init();
  }
});

window.Search = Search;
