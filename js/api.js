/* ============================================================
   API.JS — ImmoFrance Premium
   REST API Client — All backend communication
   ============================================================ */

'use strict';

const API = (() => {

  const BASE_URL = window.APP_CONFIG?.API_URL || 'http://localhost:5000/api';

  /* ── CORE FETCH WRAPPER ─────────────────────────────────── */

  async function request(method, endpoint, body = null, auth = false, isFormData = false) {
    const headers = {};

    if (!isFormData) headers['Content-Type'] = 'application/json';

    if (auth) {
      const token = await Auth.getValidToken();
      if (!token) {
        return { success: false, status: 401, message: 'Non authentifié' };
      }
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body) {
      options.body = isFormData ? body : JSON.stringify(body);
    }

    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, options);
      const data = await res.json().catch(() => ({}));

      return {
        success: res.ok,
        status:  res.status,
        data:    res.ok ? data : null,
        message: !res.ok ? (data.message || `Erreur ${res.status}`) : null,
        pagination: data.pagination || null
      };
    } catch (err) {
      return {
        success: false,
        status:  0,
        message: 'Erreur réseau. Vérifiez votre connexion.',
        data:    null
      };
    }
  }

  const get    = (ep, auth)       => request('GET',    ep, null, auth);
  const post   = (ep, body, auth) => request('POST',   ep, body, auth);
  const put    = (ep, body, auth) => request('PUT',    ep, body, auth);
  const patch  = (ep, body, auth) => request('PATCH',  ep, body, auth);
  const del    = (ep, auth)       => request('DELETE', ep, null, auth);
  const upload = (ep, form, auth) => request('POST',   ep, form, auth, true);

  /* ── LOGEMENTS ──────────────────────────────────────────── */

  const Logements = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/logements${qs ? '?' + qs : ''}`);
    },

    getById(id) {
      return get(`/logements/${id}`);
    },

    create(formData) {
      return upload('/logements', formData, true);
    },

    update(id, formData) {
      return request('PUT', `/logements/${id}`, formData, true, true);
    },

    delete(id) {
      return del(`/logements/${id}`, true);
    },

    updateStatus(id, status, dateDisponibilite) {
      return patch(`/logements/${id}/status`, { status, dateDisponibilite }, true);
    },

    updatePhotos(id, formData) {
      return request('PUT', `/logements/${id}/photos`, formData, true, true);
    },

    deletePhoto(id, photoId) {
      return del(`/logements/${id}/photos/${photoId}`, true);
    },

    getByRegion(region, params = {}) {
      const qs = new URLSearchParams({ ...params, region }).toString();
      return get(`/logements?${qs}`);
    },

    search(query) {
      const qs = new URLSearchParams(query).toString();
      return get(`/logements/search?${qs}`);
    },

    getFeatured() {
      return get('/logements?featured=true&limit=6');
    },

    getStats() {
      return get('/logements/stats', true);
    }
  };

  /* ── COLOCATIONS ────────────────────────────────────────── */

  const Colocations = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/colocations${qs ? '?' + qs : ''}`);
    },

    getById(id) {
      return get(`/colocations/${id}`);
    },

    create(formData) {
      return upload('/colocations', formData, true);
    },

    update(id, formData) {
      return request('PUT', `/colocations/${id}`, formData, true, true);
    },

    delete(id) {
      return del(`/colocations/${id}`, true);
    },

    getChambresByColocation(id) {
      return get(`/colocations/${id}/chambres`);
    },

    addChambre(colocationId, data) {
      return post(`/colocations/${colocationId}/chambres`, data, true);
    },

    updateChambre(colocationId, chambreId, data) {
      return put(`/colocations/${colocationId}/chambres/${chambreId}`, data, true);
    },

    deleteChambre(colocationId, chambreId) {
      return del(`/colocations/${colocationId}/chambres/${chambreId}`, true);
    },

    updateChambreStatus(colocationId, chambreId, status, dateDisponibilite) {
      return patch(`/colocations/${colocationId}/chambres/${chambreId}/status`, { status, dateDisponibilite }, true);
    }
  };

  /* ── RESERVATIONS ───────────────────────────────────────── */

  const Reservations = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/reservations${qs ? '?' + qs : ''}`, true);
    },

    getById(id) {
      return get(`/reservations/${id}`, true);
    },

    getMyReservations() {
      return get('/reservations/mine', true);
    },

    create(data) {
      return post('/reservations', data, true);
    },

    cancel(id) {
      return patch(`/reservations/${id}/cancel`, {}, true);
    },

    confirm(id) {
      return patch(`/reservations/${id}/confirm`, {}, true);
    },

    updateStatus(id, status, message) {
      return patch(`/reservations/${id}/status`, { status, message }, true);
    },

    getCreneaux(logementId, date) {
      return get(`/reservations/creneaux/${logementId}?date=${date}`);
    },

    addCreneau(logementId, data) {
      return post(`/reservations/creneaux/${logementId}`, data, true);
    }
  };

  /* ── DOSSIERS LOCATAIRE ─────────────────────────────────── */

  const Dossiers = {
    getMyDossier() {
      return get('/dossiers/mine', true);
    },

    getById(id) {
      return get(`/dossiers/${id}`, true);
    },

    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/dossiers${qs ? '?' + qs : ''}`, true);
    },

    create(data) {
      return post('/dossiers', data, true);
    },

    update(id, data) {
      return put(`/dossiers/${id}`, data, true);
    },

    uploadDocument(id, formData) {
      return upload(`/dossiers/${id}/documents`, formData, true);
    },

    deleteDocument(id, documentId) {
      return del(`/dossiers/${id}/documents/${documentId}`, true);
    },

    updateStatus(id, status, message) {
      return patch(`/dossiers/${id}/status`, { status, message }, true);
    },

    requestDocuments(id, message) {
      return post(`/dossiers/${id}/request-documents`, { message }, true);
    },

    download(id) {
      return get(`/dossiers/${id}/download`, true);
    }
  };

  /* ── PAIEMENTS ──────────────────────────────────────────── */

  const Paiements = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/paiements${qs ? '?' + qs : ''}`, true);
    },

    getMyPaiements() {
      return get('/paiements/mine', true);
    },

    getById(id) {
      return get(`/paiements/${id}`, true);
    },

    createPaymentIntent(data) {
      return post('/paiements/intent', data, true);
    },

    confirmPayment(paymentIntentId) {
      return post('/paiements/confirm', { paymentIntentId }, true);
    },

    recordVirement(data) {
      return post('/paiements/virement', data, true);
    },

    confirmVirement(id) {
      return patch(`/paiements/${id}/confirm-virement`, {}, true);
    },

    getReceipt(id) {
      return get(`/paiements/${id}/recu`, true);
    },

    refund(id, reason) {
      return post(`/paiements/${id}/refund`, { reason }, true);
    }
  };

  /* ── CONTRATS ───────────────────────────────────────────── */

  const Contrats = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/contrats${qs ? '?' + qs : ''}`, true);
    },

    getMyContrats() {
      return get('/contrats/mine', true);
    },

    getById(id) {
      return get(`/contrats/${id}`, true);
    },

    create(data) {
      return post('/contrats', data, true);
    },

    sign(id, signatureData) {
      return post(`/contrats/${id}/sign`, { signatureData }, true);
    },

    download(id) {
      return get(`/contrats/${id}/download`, true);
    },

    send(id) {
      return post(`/contrats/${id}/send`, {}, true);
    }
  };

  /* ── UTILISATEURS (Admin) ───────────────────────────────── */

  const Utilisateurs = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/utilisateurs${qs ? '?' + qs : ''}`, true);
    },

    getById(id) {
      return get(`/utilisateurs/${id}`, true);
    },

    update(id, data) {
      return put(`/utilisateurs/${id}`, data, true);
    },

    delete(id) {
      return del(`/utilisateurs/${id}`, true);
    },

    toggleStatus(id) {
      return patch(`/utilisateurs/${id}/toggle-status`, {}, true);
    },

    getStats() {
      return get('/utilisateurs/stats', true);
    }
  };

  /* ── VISITES ────────────────────────────────────────────── */

  const Visites = {
    getAll(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return get(`/visites${qs ? '?' + qs : ''}`, true);
    },

    getMyVisites() {
      return get('/visites/mine', true);
    },

    getById(id) {
      return get(`/visites/${id}`, true);
    },

    schedule(data) {
      return post('/visites', data, true);
    },

    confirm(id) {
      return patch(`/visites/${id}/confirm`, {}, true);
    },

    cancel(id, reason) {
      return patch(`/visites/${id}/cancel`, { reason }, true);
    },

    reschedule(id, newDate, newHeure) {
      return patch(`/visites/${id}/reschedule`, { date: newDate, heure: newHeure }, true);
    }
  };

  /* ── CONTACT ────────────────────────────────────────────── */

  const Contact = {
    send(data) {
      return post('/contact', data);
    }
  };

  /* ── STATS TABLEAU DE BORD ──────────────────────────────── */

  const Stats = {
    getAdminDashboard() {
      return get('/stats/admin', true);
    },

    getLocataireDashboard() {
      return get('/stats/locataire', true);
    },

    getRevenueChart(period = 'month') {
      return get(`/stats/revenue?period=${period}`, true);
    },

    getOccupancyRate() {
      return get('/stats/occupancy', true);
    }
  };

  /* ── NOTIFICATIONS ──────────────────────────────────────── */

  const Notifications = {
    getAll() {
      return get('/notifications', true);
    },

    markRead(id) {
      return patch(`/notifications/${id}/read`, {}, true);
    },

    markAllRead() {
      return patch('/notifications/read-all', {}, true);
    }
  };

  /* ── PUBLIC API ─────────────────────────────────────────── */

  return {
    Logements,
    Colocations,
    Reservations,
    Dossiers,
    Paiements,
    Contrats,
    Utilisateurs,
    Visites,
    Contact,
    Stats,
    Notifications,
    // Raw helpers
    get,
    post,
    put,
    patch,
    del,
    upload,
    request
  };

})();

window.API = API;
