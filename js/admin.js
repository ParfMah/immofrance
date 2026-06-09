/* ============================================================
   ADMIN.JS — ImmoFrance Premium
   Admin Panel Logic, CRUD, Charts, Data Management
   ============================================================ */

'use strict';

/* ── ADMIN GUARD ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.admin-layout')) {
    Auth.requireAdmin();
    initAdminLayout();
    initAdminNav();
    initAdminTopbar();
  }
});

/* ── ADMIN LAYOUT ──────────────────────────────────────────── */
function initAdminLayout() {
  // Mobile sidebar toggle
  const toggleBtn = document.getElementById('admin-sidebar-toggle');
  const sidebar   = document.querySelector('.admin-sidebar');

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('admin-sidebar--open');
    });
  }

  // Active nav link
  const path = window.location.pathname;
  document.querySelectorAll('.admin-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && path.endsWith(href)) {
      link.classList.add('active');
    }
  });
}

function initAdminNav() {
  // Logout
  const logoutBtn = document.querySelector('[data-admin-logout]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => Auth.logout());
  }

  // Notification badges
  loadNotificationBadges();
}

function initAdminTopbar() {
  const user = Auth.getCurrentUser();
  if (!user) return;

  const nameEl = document.querySelector('.admin-sidebar__user-name');
  const initEl = document.querySelector('.admin-sidebar__avatar');

  if (nameEl) nameEl.textContent = `${user.prenom} ${user.nom}`;
  if (initEl) initEl.textContent = (user.prenom?.[0] || '') + (user.nom?.[0] || '');
}

/* ── NOTIFICATION BADGES ───────────────────────────────────── */
async function loadNotificationBadges() {
  try {
    const res = await API.Notifications.getAll();
    if (!res.success) return;

    const unread = (res.data || []).filter(n => !n.lue).length;

    const badge = document.querySelector('[data-notif-badge]');
    if (badge && unread > 0) {
      badge.textContent = unread > 99 ? '99+' : unread;
      badge.style.display = 'flex';
    }
  } catch {}
}

/* ── ADMIN DASHBOARD ───────────────────────────────────────── */
const AdminDashboard = {
  async init() {
    await this.loadStats();
    await this.loadRecentActivity();
    await this.loadRevenueChart();
    await this.loadPendingDossiers();
    await this.loadTodayVisites();
  },

  async loadStats() {
    const res = await API.Stats.getAdminDashboard();
    if (!res.success) return;

    const stats = res.data;
    const map = {
      '[data-stat-logements]':    stats.totalLogements,
      '[data-stat-colocations]':  stats.totalColocations,
      '[data-stat-locataires]':   stats.totalLocataires,
      '[data-stat-reservations]': stats.reservationsEnCours,
      '[data-stat-revenue]':      stats.revenueTotal ? formatPrice(stats.revenueTotal) : '—',
      '[data-stat-dossiers]':     stats.dossiersPendants,
      '[data-stat-visites]':      stats.visitesAujourdhui,
      '[data-stat-taux]':         stats.tauxOccupation ? `${stats.tauxOccupation}%` : '—'
    };

    Object.entries(map).forEach(([sel, val]) => {
      const el = document.querySelector(sel);
      if (el && val !== undefined) el.textContent = val;
    });
  },

  async loadRecentActivity() {
    const res = await API.get('/activites?limit=10', true);
    if (!res.success) return;

    const feed = document.querySelector('[data-activity-feed]');
    if (!feed) return;

    feed.innerHTML = (res.data || []).map(a => `
      <div class="activity-item">
        <div class="activity-item__icon activity-item__icon--${a.color || 'gold'}">
          ${a.icon || '🔔'}
        </div>
        <div class="activity-item__text">
          ${escapeHtml(a.message)}
        </div>
        <div class="activity-item__time">${formatRelative(a.createdAt)}</div>
      </div>
    `).join('') || '<p class="text-muted p-4">Aucune activité récente</p>';
  },

  async loadRevenueChart() {
    const res = await API.Stats.getRevenueChart('month');
    if (!res.success) return;

    const chart = document.querySelector('[data-revenue-chart]');
    if (!chart) return;

    const data    = res.data?.values || [];
    const labels  = res.data?.labels || [];
    const maxVal  = Math.max(...data, 1);
    const height  = 240;

    const bars = data.map((val, i) => {
      const barHeight = Math.max(20, (val / maxVal) * height);
      return `
        <div class="chart-bar" style="height:${barHeight}px">
          <div class="chart-bar__tooltip">${formatPrice(val)}</div>
        </div>
      `;
    }).join('');

    const lbls = labels.map(l =>
      `<div class="chart-label">${l}</div>`
    ).join('');

    chart.innerHTML = `
      <div style="display:flex;align-items:flex-end;gap:6px;height:${height}px;width:100%">
        ${bars}
      </div>
      <div class="chart-labels" style="display:flex;gap:6px;margin-top:8px">${lbls}</div>
    `;
  },

  async loadPendingDossiers() {
    const res = await API.Dossiers.getAll({ status: 'en_attente', limit: 5 });
    if (!res.success) return;

    const container = document.querySelector('[data-pending-dossiers]');
    if (!container) return;

    container.innerHTML = (res.data?.items || []).map(d => `
      <div class="activity-item">
        <div class="activity-item__icon activity-item__icon--gold">📋</div>
        <div class="activity-item__text">
          <strong>${escapeHtml(d.locataire?.prenom || '')} ${escapeHtml(d.locataire?.nom || '')}</strong>
          — Dossier en attente d'analyse
        </div>
        <a href="/admin/dossiers.html?id=${d._id}" class="btn btn--sm btn--outline">Voir</a>
      </div>
    `).join('') || '<p class="text-muted p-4">Aucun dossier en attente</p>';
  },

  async loadTodayVisites() {
    const today = new Date().toISOString().split('T')[0];
    const res   = await API.Visites.getAll({ date: today, limit: 5 });
    if (!res.success) return;

    const container = document.querySelector('[data-today-visites]');
    if (!container) return;

    container.innerHTML = (res.data?.items || []).map(v => `
      <div class="activity-item">
        <div class="activity-item__icon activity-item__icon--blue">🏠</div>
        <div class="activity-item__text">
          <strong>${v.heure}</strong> — ${escapeHtml(v.logement?.titre || 'Bien')}
          <br>
          <small>${escapeHtml(v.locataire?.prenom || '')} ${escapeHtml(v.locataire?.nom || '')}</small>
        </div>
        <span class="badge badge--${v.status === 'confirme' ? 'available' : 'soon'}">${v.status}</span>
      </div>
    `).join('') || '<p class="text-muted p-4">Aucune visite aujourd\'hui</p>';
  }
};

/* ── ADMIN LOGEMENTS ───────────────────────────────────────── */
const AdminLogements = {
  items:       [],
  currentPage: 1,
  totalPages:  1,
  searchQuery: '',
  statusFilter:'',

  async init() {
    await this.load();
    this.bindEvents();
  },

  async load() {
    const params = {
      page:  this.currentPage,
      limit: 15,
      search: this.searchQuery || undefined,
      status: this.statusFilter || undefined
    };

    const res = await API.Logements.getAll(params);
    if (!res.success) {
      Toast.error('Erreur lors du chargement des logements.');
      return;
    }

    this.items      = res.data?.items || res.data || [];
    this.totalPages = res.data?.pagination?.totalPages || 1;

    this.render();
    this.renderPagination();
  },

  render() {
    const tbody = document.querySelector('[data-logements-tbody]');
    if (!tbody) return;

    if (!this.items.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="padding:40px">
            <div class="empty-state__icon">🏠</div>
            <p class="text-muted">Aucun logement trouvé</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.items.map(item => `
      <tr>
        <td>
          <div class="table-property">
            <div class="table-property__thumb">
              <img src="${item.photos?.[0]?.url || '/assets/images/placeholder.jpg'}" alt="">
            </div>
            <div>
              <div class="table-property__name">${escapeHtml(item.titre)}</div>
              <div class="table-property__type">${item.typeBien}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(item.ville)}</td>
        <td>${item.surface} m²</td>
        <td><strong>${formatPrice(item.loyer)}/mois</strong></td>
        <td>
          <span class="badge ${getStatusClass(item.status)}">${getStatusLabel(item.status)}</span>
        </td>
        <td>${formatDateShort(item.createdAt || new Date())}</td>
        <td class="actions">
          <div class="flex gap-2">
            <a href="/logement-detail.html?id=${item._id}" target="_blank" class="action-btn" data-tooltip="Voir">👁</a>
            <button class="action-btn" onclick="AdminLogements.openEdit('${item._id}')" data-tooltip="Modifier">✏️</button>
            <button class="action-btn" onclick="AdminLogements.openStatus('${item._id}', '${item.status}')" data-tooltip="Statut">🔄</button>
            <button class="action-btn action-btn--danger" onclick="AdminLogements.confirmDelete('${item._id}')" data-tooltip="Supprimer">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  renderPagination() {
    // Reuse generic admin pagination
    const container = document.querySelector('[data-logements-pagination]');
    if (!container) return;
    renderAdminPagination(container, this.currentPage, this.totalPages, (p) => {
      this.currentPage = p;
      this.load();
    });
  },

  bindEvents() {
    const search = document.querySelector('[data-logements-search]');
    if (search) {
      search.addEventListener('input', debounceAdmin(() => {
        this.searchQuery = search.value;
        this.currentPage = 1;
        this.load();
      }, 400));
    }

    const statusSel = document.querySelector('[data-logements-status-filter]');
    if (statusSel) {
      statusSel.addEventListener('change', () => {
        this.statusFilter = statusSel.value;
        this.currentPage  = 1;
        this.load();
      });
    }

    const addBtn = document.querySelector('[data-add-logement]');
    if (addBtn) addBtn.addEventListener('click', () => this.openCreate());
  },

  openCreate() {
    // Reset form
    const form = document.getElementById('logement-form');
    if (form) form.reset();
    document.querySelector('[data-logement-form-title]').textContent = 'Ajouter un logement';
    document.querySelector('[data-logement-id]').value = '';
    Modal.open('modal-logement');
    initPhotoPreview();
    initUploadZones();
  },

  async openEdit(id) {
    const res = await API.Logements.getById(id);
    if (!res.success) { Toast.error('Impossible de charger le logement.'); return; }

    const item = res.data;
    const form = document.getElementById('logement-form');
    if (!form) return;

    document.querySelector('[data-logement-form-title]').textContent = 'Modifier le logement';
    document.querySelector('[data-logement-id]').value = id;

    // Populate form fields
    const fields = ['titre','description','typeBien','surface','pieces','chambres',
                    'sallesBain','loyer','charges','depotGarantie','fraisAgence',
                    'adresse','ville','codePostal','departement','region',
                    'visitVirtuelleUrl'];
    fields.forEach(f => {
      const el = form.querySelector(`[name="${f}"]`);
      if (el) el.value = item[f] || '';
    });

    const meuble = form.querySelector('[name="meuble"]');
    if (meuble) meuble.checked = item.meuble;

    Modal.open('modal-logement');
  },

  async save() {
    const form = document.getElementById('logement-form');
    if (!form) return;

    const id      = document.querySelector('[data-logement-id]')?.value;
    const formData = new FormData(form);
    const btn      = document.querySelector('[data-logement-save]');

    if (btn) { btn.classList.add('btn--loading'); btn.disabled = true; }

    const res = id
      ? await API.Logements.update(id, formData)
      : await API.Logements.create(formData);

    if (btn) { btn.classList.remove('btn--loading'); btn.disabled = false; }

    if (res.success) {
      Toast.success(id ? 'Logement modifié !' : 'Logement créé !');
      Modal.close('modal-logement');
      this.load();
    } else {
      Toast.error(res.message || 'Erreur lors de la sauvegarde.');
    }
  },

  openStatus(id, current) {
    document.querySelector('[data-status-id]').value = id;
    document.querySelector('[data-status-current]').value = current;

    // Mark current status
    document.querySelectorAll('[data-status-option]').forEach(opt => {
      opt.classList.toggle('active', opt.dataset.statusOption === current);
    });

    Modal.open('modal-status');
  },

  async updateStatus() {
    const id     = document.querySelector('[data-status-id]')?.value;
    const status = document.querySelector('[data-status-option].active')?.dataset.statusOption;
    const date   = document.querySelector('[data-status-date]')?.value;

    if (!id || !status) return;

    const res = await API.Logements.updateStatus(id, status, date);

    if (res.success) {
      Toast.success('Statut mis à jour !');
      Modal.close('modal-status');
      this.load();
    } else {
      Toast.error(res.message || 'Erreur.');
    }
  },

  confirmDelete(id) {
    if (!confirm('Supprimer ce logement ? Cette action est irréversible.')) return;
    this.delete(id);
  },

  async delete(id) {
    const res = await API.Logements.delete(id);
    if (res.success) {
      Toast.success('Logement supprimé.');
      this.load();
    } else {
      Toast.error(res.message || 'Erreur lors de la suppression.');
    }
  }
};

/* ── ADMIN DOSSIERS ────────────────────────────────────────── */
const AdminDossiers = {
  currentId:   null,
  currentPage: 1,
  statusFilter:'',

  async init() {
    await this.load();
    this.bindEvents();

    // Open from URL param
    const id = getQueryParam('id');
    if (id) this.openDossier(id);
  },

  async load() {
    const res = await API.Dossiers.getAll({
      page:   this.currentPage,
      limit:  15,
      status: this.statusFilter || undefined
    });

    if (!res.success) return;

    const tbody = document.querySelector('[data-dossiers-tbody]');
    if (!tbody) return;

    const items = res.data?.items || [];

    tbody.innerHTML = items.map(d => `
      <tr>
        <td>
          <div>
            <strong>${escapeHtml(d.locataire?.prenom || '')} ${escapeHtml(d.locataire?.nom || '')}</strong>
            <br><small class="text-muted">${escapeHtml(d.locataire?.email || '')}</small>
          </div>
        </td>
        <td>${d.logement ? escapeHtml(d.logement.titre) : 'Non lié'}</td>
        <td><span class="badge ${getDossierStatusClass(d.status)}">${getDossierStatusLabel(d.status)}</span></td>
        <td>${d.documents?.length || 0} / 5</td>
        <td>${formatDateShort(d.createdAt)}</td>
        <td class="actions">
          <div class="flex gap-2">
            <button class="action-btn" onclick="AdminDossiers.openDossier('${d._id}')">👁</button>
            <button class="action-btn action-btn--success" onclick="AdminDossiers.validate('${d._id}')">✅</button>
            <button class="action-btn action-btn--danger" onclick="AdminDossiers.refuse('${d._id}')">❌</button>
          </div>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="6" class="text-center text-muted p-4">Aucun dossier</td></tr>';
  },

  async openDossier(id) {
    this.currentId = id;
    const res = await API.Dossiers.getById(id);
    if (!res.success) { Toast.error('Impossible de charger le dossier.'); return; }

    const d = res.data;

    const detail = document.querySelector('[data-dossier-detail]');
    if (!detail) { Modal.open('modal-dossier'); return; }

    detail.innerHTML = `
      <div class="form-section">
        <div class="form-section__title">📋 Informations locataire</div>
        <div class="form-row--2">
          <div><strong>Nom :</strong> ${escapeHtml(d.locataire?.prenom || '')} ${escapeHtml(d.locataire?.nom || '')}</div>
          <div><strong>Email :</strong> ${escapeHtml(d.locataire?.email || '')}</div>
          <div><strong>Téléphone :</strong> ${escapeHtml(d.locataire?.telephone || '—')}</div>
          <div><strong>Date naissance :</strong> ${d.locataire?.dateNaissance ? formatDateShort(d.locataire.dateNaissance) : '—'}</div>
        </div>
      </div>
      <div class="form-section">
        <div class="form-section__title">💰 Situation financière</div>
        <div class="form-row--2">
          <div><strong>Revenus mensuels :</strong> ${d.revenusNets ? formatPrice(d.revenusNets) : '—'}</div>
          <div><strong>Situation :</strong> ${escapeHtml(d.situationProfessionnelle || '—')}</div>
        </div>
      </div>
      <div class="form-section">
        <div class="form-section__title">📁 Documents</div>
        <div class="doc-list">
          ${(d.documents || []).map(doc => `
            <div class="doc-item uploaded">
              <div class="doc-item__icon">📄</div>
              <div class="doc-item__info">
                <div class="doc-item__name">${escapeHtml(doc.type)}</div>
                <div class="doc-item__desc">Déposé le ${formatDateShort(doc.uploadedAt)}</div>
              </div>
              <a href="${escapeHtml(doc.url)}" target="_blank" class="btn btn--sm btn--outline">
                Télécharger
              </a>
            </div>
          `).join('') || '<p class="text-muted">Aucun document déposé</p>'}
        </div>
      </div>
    `;

    Modal.open('modal-dossier');
  },

  async validate(id) {
    if (!confirm('Valider ce dossier locataire ?')) return;
    const res = await API.Dossiers.updateStatus(id, 'valide', '');
    if (res.success) { Toast.success('Dossier validé !'); this.load(); }
    else Toast.error(res.message);
  },

  async refuse(id) {
    const raison = prompt('Raison du refus (obligatoire) :');
    if (!raison) return;
    const res = await API.Dossiers.updateStatus(id, 'refuse', raison);
    if (res.success) { Toast.success('Dossier refusé.'); this.load(); }
    else Toast.error(res.message);
  },

  async requestDocs(id) {
    const msg = prompt('Quels documents manquent ? Décrivez la demande :');
    if (!msg) return;
    const res = await API.Dossiers.requestDocuments(id || this.currentId, msg);
    if (res.success) { Toast.success('Demande envoyée au locataire.'); }
    else Toast.error(res.message);
  },

  bindEvents() {
    const filter = document.querySelector('[data-dossiers-status-filter]');
    if (filter) {
      filter.addEventListener('change', () => {
        this.statusFilter = filter.value;
        this.currentPage  = 1;
        this.load();
      });
    }
  }
};

/* ── ADMIN PAIEMENTS ───────────────────────────────────────── */
const AdminPaiements = {
  async init() {
    await this.load();
  },

  async load() {
    const res = await API.Paiements.getAll({ limit: 20 });
    if (!res.success) return;

    const tbody = document.querySelector('[data-paiements-tbody]');
    if (!tbody) return;

    tbody.innerHTML = (res.data?.items || []).map(p => `
      <tr>
        <td><code>${p._id?.substring(0, 8)}...</code></td>
        <td>${escapeHtml(p.locataire?.prenom || '')} ${escapeHtml(p.locataire?.nom || '')}</td>
        <td>${escapeHtml(p.logement?.titre || '—')}</td>
        <td><strong>${formatPrice(p.montant)}</strong></td>
        <td><span class="badge badge--${p.type === 'carte' ? 'available' : 'soon'}">${p.type}</span></td>
        <td><span class="badge ${p.status === 'confirme' ? 'badge--available' : p.status === 'en_attente' ? 'badge--soon' : 'badge--rented'}">${p.status}</span></td>
        <td>${formatDateShort(p.createdAt)}</td>
        <td class="actions">
          <div class="flex gap-2">
            ${p.type === 'virement' && p.status === 'en_attente' ? `
              <button class="action-btn action-btn--success" onclick="AdminPaiements.confirmVirement('${p._id}')">✅ Confirmer</button>
            ` : ''}
            <a href="${p.recu ? escapeHtml(p.recu) : '#'}" target="_blank" class="action-btn" ${!p.recu ? 'style="opacity:0.4;pointer-events:none"' : ''}>🧾</a>
          </div>
        </td>
      </tr>
    `).join('');
  },

  async confirmVirement(id) {
    if (!confirm('Confirmer la réception du virement ?')) return;
    const res = await API.Paiements.confirmVirement(id);
    if (res.success) { Toast.success('Virement confirmé !'); this.load(); }
    else Toast.error(res.message);
  }
};

/* ── ADMIN UTILISATEURS ────────────────────────────────────── */
const AdminUtilisateurs = {
  async init() {
    await this.load();
  },

  async load() {
    const res = await API.Utilisateurs.getAll({ limit: 20 });
    if (!res.success) return;

    const tbody = document.querySelector('[data-users-tbody]');
    if (!tbody) return;

    tbody.innerHTML = (res.data?.items || []).map(u => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <div class="admin-sidebar__avatar" style="width:32px;height:32px;font-size:13px">
              ${(u.prenom?.[0] || '') + (u.nom?.[0] || '')}
            </div>
            <div>
              <div><strong>${escapeHtml(u.prenom)} ${escapeHtml(u.nom)}</strong></div>
              <div class="text-muted" style="font-size:12px">${escapeHtml(u.email)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(u.telephone || '—')}</td>
        <td><span class="badge badge--${u.role === 'admin' ? 'gold' : 'available'}">${u.role}</span></td>
        <td><span class="badge badge--${u.actif ? 'available' : 'rented'}">${u.actif ? 'Actif' : 'Suspendu'}</span></td>
        <td>${formatDateShort(u.createdAt)}</td>
        <td class="actions">
          <div class="flex gap-2">
            <button class="action-btn" onclick="AdminUtilisateurs.toggleStatus('${u._id}', ${u.actif})">
              ${u.actif ? '🔒' : '🔓'}
            </button>
            <button class="action-btn action-btn--danger" onclick="AdminUtilisateurs.confirmDelete('${u._id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  async toggleStatus(id, currentStatus) {
    const action = currentStatus ? 'suspendre' : 'réactiver';
    if (!confirm(`Voulez-vous ${action} cet utilisateur ?`)) return;
    const res = await API.Utilisateurs.toggleStatus(id);
    if (res.success) { Toast.success(`Utilisateur ${currentStatus ? 'suspendu' : 'réactivé'} !`); this.load(); }
    else Toast.error(res.message);
  },

  confirmDelete(id) {
    if (!confirm('Supprimer définitivement cet utilisateur ? Toutes ses données seront perdues.')) return;
    this.delete(id);
  },

  async delete(id) {
    const res = await API.Utilisateurs.delete(id);
    if (res.success) { Toast.success('Utilisateur supprimé.'); this.load(); }
    else Toast.error(res.message);
  }
};

/* ── HELPERS ───────────────────────────────────────────────── */

function renderAdminPagination(container, current, total, onPageChange) {
  if (total <= 1) { container.innerHTML = ''; return; }

  let html = '';

  html += `<button class="admin-pagination__btn" ${current <= 1 ? 'disabled' : ''} onclick="(${onPageChange})(${current - 1})">‹</button>`;

  for (let i = 1; i <= total; i++) {
    html += `<button class="admin-pagination__btn ${i === current ? 'active' : ''}" onclick="(${onPageChange})(${i})">${i}</button>`;
  }

  html += `<button class="admin-pagination__btn" ${current >= total ? 'disabled' : ''} onclick="(${onPageChange})(${current + 1})">›</button>`;

  container.innerHTML = html;
}

function getDossierStatusLabel(status) {
  const labels = {
    'incomplet':       'Incomplet',
    'en_attente':      'En attente',
    'en_analyse':      'En analyse',
    'valide':          'Validé',
    'refuse':          'Refusé',
    'docs_demandes':   'Docs manquants'
  };
  return labels[status] || status;
}

function getDossierStatusClass(status) {
  const classes = {
    'incomplet':     'badge--rented',
    'en_attente':    'badge--soon',
    'en_analyse':    'badge--gold',
    'valide':        'badge--available',
    'refuse':        'badge--rented',
    'docs_demandes': 'badge--reserved'
  };
  return classes[status] || '';
}

function debounceAdmin(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/* ── STATUS OPTION CLICK ───────────────────────────────────── */
document.querySelectorAll('[data-status-option]').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('[data-status-option]').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    // Show/hide date picker
    const dateWrapper = document.querySelector('[data-status-date-wrapper]');
    if (dateWrapper) {
      dateWrapper.classList.toggle('hidden', opt.dataset.statusOption !== 'bientot');
    }
  });
});

/* ── EXPORT ────────────────────────────────────────────────── */
window.AdminDashboard   = AdminDashboard;
window.AdminLogements   = AdminLogements;
window.AdminDossiers    = AdminDossiers;
window.AdminPaiements   = AdminPaiements;
window.AdminUtilisateurs= AdminUtilisateurs;
window.getDossierStatusLabel = getDossierStatusLabel;
window.getDossierStatusClass = getDossierStatusClass;
