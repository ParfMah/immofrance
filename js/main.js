/* ============================================================
   MAIN.JS — ImmoFrance Premium
   Core utilities, navigation, scroll effects, global init
   ============================================================ */

'use strict';

/* ── CONSTANTS ─────────────────────────────────────────────── */
const APP_NAME = 'ImmoFrance';
const API_URL  = window.APP_CONFIG?.API_URL || 'http://localhost:5000/api';

/* ── DOM READY ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollEffects();
  initAnimations();
  initBackToTop();
  initCookieBanner();
  initFAQ();
  initTooltips();
  updateAuthUI();
});

/* ── NAVIGATION ────────────────────────────────────────────── */
function initNavigation() {
  const header     = document.querySelector('.header');
  const toggle     = document.querySelector('.nav__toggle');
  const mobileNav  = document.querySelector('.nav__mobile');

  // Scroll-based header styling
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // Mobile toggle
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      const open = toggle.classList.toggle('open');
      mobileNav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Close on link click
    mobileNav.querySelectorAll('.nav__mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Active link highlight
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav__link, .nav__dropdown-item').forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPath.endsWith(href)) {
      link.classList.add('active');
    }
  });

  // Close mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (toggle && mobileNav && mobileNav.classList.contains('open')) {
      if (!header.contains(e.target)) {
        toggle.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      }
    }
  });
}

/* ── SCROLL EFFECTS ────────────────────────────────────────── */
function initScrollEffects() {
  // Intersection Observer for .animate-on-scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });
}

/* ── BACK TO TOP ───────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── ANIMATIONS ────────────────────────────────────────────── */
function initAnimations() {
  // Hero counter animation
  document.querySelectorAll('[data-count]').forEach(el => {
    const target  = parseInt(el.dataset.count);
    const suffix  = el.dataset.suffix || '';
    const duration = 1500;
    let start = null;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          observer.disconnect();
          const step = (timestamp) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target).toLocaleString('fr-FR') + suffix;
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(el);
  });
}

/* ── COOKIE BANNER ─────────────────────────────────────────── */
function initCookieBanner() {
  const banner = document.querySelector('.cookie-banner');
  if (!banner) return;

  if (!localStorage.getItem('cookie_consent')) {
    setTimeout(() => banner.classList.add('visible'), 1000);
  }

  const acceptBtn = banner.querySelector('[data-accept-cookies]');
  const rejectBtn = banner.querySelector('[data-reject-cookies]');

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      localStorage.setItem('cookie_consent', 'accepted');
      banner.classList.remove('visible');
    });
  }

  if (rejectBtn) {
    rejectBtn.addEventListener('click', () => {
      localStorage.setItem('cookie_consent', 'rejected');
      banner.classList.remove('visible');
    });
  }
}

/* ── FAQ ACCORDION ─────────────────────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-item__trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all others
      document.querySelectorAll('.faq-item.open').forEach(openItem => {
        if (openItem !== item) openItem.classList.remove('open');
      });

      item.classList.toggle('open', !isOpen);
    });
  });
}

/* ── TOOLTIPS ──────────────────────────────────────────────── */
function initTooltips() {
  document.querySelectorAll('[data-tooltip]').forEach(el => {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = el.dataset.tooltip;
    tooltip.style.cssText = `
      position:absolute;background:var(--text-primary);color:white;
      font-size:12px;padding:4px 10px;border-radius:6px;white-space:nowrap;
      pointer-events:none;z-index:9999;opacity:0;transition:opacity 0.2s;
    `;
    document.body.appendChild(tooltip);

    el.addEventListener('mouseenter', (e) => {
      const rect = el.getBoundingClientRect();
      tooltip.style.top  = `${rect.top + window.scrollY - 36}px`;
      tooltip.style.left = `${rect.left + rect.width/2 - tooltip.offsetWidth/2}px`;
      tooltip.style.opacity = '1';
    });

    el.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });
  });
}

/* ── MODAL SYSTEM ──────────────────────────────────────────── */
const Modal = {
  open(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Focus trap
    const focusable = overlay.querySelectorAll('button, input, select, textarea, [tabindex]');
    if (focusable.length) focusable[0].focus();
  },

  close(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  },

  closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }
};

// Close on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    Modal.closeAll();
  }
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') Modal.closeAll();
});

// Close buttons
document.querySelectorAll('[data-modal-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.modalClose;
    if (id) Modal.close(id);
    else Modal.closeAll();
  });
});

// Open buttons
document.querySelectorAll('[data-modal-open]').forEach(btn => {
  btn.addEventListener('click', () => {
    Modal.open(btn.dataset.modalOpen);
  });
});

/* ── TOAST NOTIFICATIONS ───────────────────────────────────── */
const Toast = {
  container: null,

  getContainer() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
    return this.container;
  },

  show(message, type = 'info', duration = 4000) {
    const icons = {
      success: '✅',
      error:   '❌',
      warning: '⚠️',
      info:    'ℹ️'
    };

    const colors = {
      success: '#059669',
      error:   '#DC2626',
      warning: '#D97706',
      info:    '#0284C7'
    };

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeft = `3px solid ${colors[type]}`;
    toast.innerHTML = `
      <span style="font-size:18px;flex-shrink:0">${icons[type]}</span>
      <span style="flex:1">${escapeHtml(message)}</span>
      <button onclick="this.parentElement.remove()" style="color:rgba(255,255,255,0.6);font-size:16px;cursor:pointer;margin-left:8px">✕</button>
    `;

    this.getContainer().appendChild(toast);

    if (duration > 0) {
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(24px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }

    return toast;
  },

  success(msg, dur) { return this.show(msg, 'success', dur); },
  error(msg, dur)   { return this.show(msg, 'error', dur); },
  warning(msg, dur) { return this.show(msg, 'warning', dur); },
  info(msg, dur)    { return this.show(msg, 'info', dur); }
};

/* ── LIGHTBOX ──────────────────────────────────────────────── */
const Lightbox = {
  images: [],
  current: 0,

  init() {
    const lb = document.querySelector('.lightbox');
    if (!lb) return;

    const img   = lb.querySelector('.lightbox__img');
    const prev  = lb.querySelector('.lightbox__prev');
    const next  = lb.querySelector('.lightbox__next');
    const close = lb.querySelector('.lightbox__close');
    const counter = lb.querySelector('.lightbox__counter');

    // Collect gallery images
    document.querySelectorAll('.photo-grid__item[data-lightbox]').forEach((el, i) => {
      const src   = el.dataset.src || el.querySelector('img')?.src;
      const thumb = el.querySelector('img')?.src;
      this.images.push({ src, thumb });

      el.addEventListener('click', () => this.open(i));
    });

    // Controls
    if (prev)  prev.addEventListener('click',  () => this.navigate(-1));
    if (next)  next.addEventListener('click',  () => this.navigate(1));
    if (close) close.addEventListener('click', () => this.close());

    lb.addEventListener('click', (e) => {
      if (e.target === lb) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowLeft')  this.navigate(-1);
      if (e.key === 'ArrowRight') this.navigate(1);
      if (e.key === 'Escape')     this.close();
    });

    // Build thumbnails
    const thumbs = lb.querySelector('.lightbox__thumbs');
    if (thumbs) {
      this.images.forEach((im, i) => {
        const t = document.createElement('div');
        t.className = 'lightbox__thumb';
        t.innerHTML = `<img src="${im.thumb}" alt="">`;
        t.addEventListener('click', () => this.open(i));
        thumbs.appendChild(t);
      });
    }
  },

  open(index) {
    const lb = document.querySelector('.lightbox');
    if (!lb || !this.images.length) return;
    this.current = index;
    this.update();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  close() {
    const lb = document.querySelector('.lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
  },

  navigate(dir) {
    this.current = (this.current + dir + this.images.length) % this.images.length;
    this.update();
  },

  update() {
    const lb      = document.querySelector('.lightbox');
    const img     = lb.querySelector('.lightbox__img');
    const counter = lb.querySelector('.lightbox__counter');
    const thumbs  = lb.querySelectorAll('.lightbox__thumb');

    if (img)     img.src = this.images[this.current].src;
    if (counter) counter.textContent = `${this.current + 1} / ${this.images.length}`;

    thumbs.forEach((t, i) => {
      t.classList.toggle('active', i === this.current);
    });
  }
};

/* ── TABS ──────────────────────────────────────────────────── */
function initTabs(containerSelector) {
  document.querySelectorAll(containerSelector || '[data-tabs]').forEach(container => {
    const tabs    = container.querySelectorAll('[data-tab]');
    const panels  = container.querySelectorAll('[data-panel]');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.toggle('hidden', p.dataset.panel !== target));
        tab.classList.add('active');
      });
    });
  });
}

/* ── FORM VALIDATION ───────────────────────────────────────── */
const Validate = {
  email(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  },
  phone(val) {
    return /^(\+33|0)[1-9](\d{8})$/.test(val.replace(/\s/g, ''));
  },
  required(val) {
    return val.trim().length > 0;
  },
  minLength(val, min) {
    return val.length >= min;
  },
  postalCode(val) {
    return /^\d{5}$/.test(val);
  },
  iban(val) {
    return /^FR\d{2}\d{10}[A-Z0-9]{11}\d{2}$/.test(val.replace(/\s/g, ''));
  },

  field(input, rules) {
    const errorEl = input.parentElement.querySelector('.form-error');
    let valid = true;
    let msg = '';

    for (const [rule, param] of Object.entries(rules)) {
      const val = input.value;
      if (rule === 'required' && !this.required(val)) {
        valid = false; msg = 'Ce champ est obligatoire.'; break;
      }
      if (rule === 'email' && val && !this.email(val)) {
        valid = false; msg = 'Adresse email invalide.'; break;
      }
      if (rule === 'phone' && val && !this.phone(val)) {
        valid = false; msg = 'Numéro de téléphone invalide.'; break;
      }
      if (rule === 'minLength' && !this.minLength(val, param)) {
        valid = false; msg = `Minimum ${param} caractères.`; break;
      }
      if (rule === 'postalCode' && val && !this.postalCode(val)) {
        valid = false; msg = 'Code postal invalide (5 chiffres).'; break;
      }
    }

    input.classList.toggle('error', !valid);
    input.classList.toggle('success', valid && input.value);

    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.style.display = msg ? 'flex' : 'none';
    }

    return valid;
  },

  form(formEl, fieldRules) {
    let valid = true;
    for (const [selector, rules] of Object.entries(fieldRules)) {
      const input = formEl.querySelector(selector);
      if (input && !this.field(input, rules)) valid = false;
    }
    return valid;
  }
};

/* ── AUTH UI UPDATE ────────────────────────────────────────── */
function updateAuthUI() {
  const user    = Auth.getCurrentUser();
  const navAuth = document.querySelector('.nav__auth');

  if (!navAuth) return;

  if (user) {
    navAuth.innerHTML = `
      <a href="${user.role === 'admin' ? '/admin/dashboard.html' : '/locataire/dashboard.html'}" class="btn btn--outline btn--sm">
        👤 ${escapeHtml(user.prenom || 'Mon espace')}
      </a>
      <button onclick="Auth.logout()" class="btn btn--ghost btn--sm">Déconnexion</button>
    `;
  } else {
    navAuth.innerHTML = `
      <a href="/connexion.html" class="btn btn--outline btn--sm">Connexion</a>
      <a href="/inscription.html" class="btn btn--gold btn--sm">S'inscrire</a>
    `;
  }
}

/* ── FILE UPLOAD ZONE ──────────────────────────────────────── */
function initUploadZones() {
  document.querySelectorAll('.upload-zone').forEach(zone => {
    const input = zone.querySelector('input[type="file"]');

    zone.addEventListener('click', () => input?.click());

    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const files = e.dataTransfer?.files;
      if (files && input) {
        const dt = new DataTransfer();
        Array.from(files).forEach(f => dt.items.add(f));
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });
}

/* ── COPY TO CLIPBOARD ─────────────────────────────────────── */
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(() => Toast.success('Copié dans le presse-papiers !'))
      .catch(() => Toast.error('Impossible de copier.'));
  } else {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    Toast.success('Copié !');
  }
}

document.querySelectorAll('[data-copy]').forEach(el => {
  el.addEventListener('click', () => copyToClipboard(el.dataset.copy));
});

/* ── FORMAT HELPERS ────────────────────────────────────────── */
function formatPrice(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0
  }).format(amount);
}

function formatDate(dateStr) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date(dateStr));
}

function formatDateShort(dateStr) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(dateStr));
}

function formatRelative(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);

  if (mins < 1)   return 'À l\'instant';
  if (mins < 60)  return `Il y a ${mins} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7)   return `Il y a ${days}j`;
  return formatDateShort(dateStr);
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getStatusLabel(status) {
  const labels = {
    'disponible':  'Disponible',
    'bientot':     'Disponible prochainement',
    'reserve':     'Réservé',
    'loue':        'Loué',
    'archive':     'Archivé'
  };
  return labels[status] || status;
}

function getStatusClass(status) {
  const classes = {
    'disponible': 'badge--available',
    'bientot':    'badge--soon',
    'reserve':    'badge--reserved',
    'loue':       'badge--rented',
    'archive':    'badge--primary'
  };
  return classes[status] || '';
}

/* ── URL / QUERY PARAMS ────────────────────────────────────── */
function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function setQueryParam(key, value) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else        url.searchParams.delete(key);
  window.history.pushState({}, '', url.toString());
}

function getQueryParams() {
  const params = {};
  new URLSearchParams(window.location.search).forEach((v, k) => {
    params[k] = v;
  });
  return params;
}

/* ── STEPPER ───────────────────────────────────────────────── */
class StepperController {
  constructor(containerEl) {
    this.el      = containerEl;
    this.steps   = containerEl.querySelectorAll('.stepper__step');
    this.panels  = document.querySelectorAll('[data-step-panel]');
    this.current = 0;
  }

  goTo(index) {
    if (index < 0 || index >= this.steps.length) return;
    this.current = index;

    this.steps.forEach((s, i) => {
      s.classList.toggle('active',    i === index);
      s.classList.toggle('completed', i < index);
    });

    this.panels.forEach((p, i) => {
      p.classList.toggle('hidden', i !== index);
    });
  }

  next() { this.goTo(this.current + 1); }
  prev() { this.goTo(this.current - 1); }
}

/* ── READ-MORE TOGGLE ──────────────────────────────────────── */
document.querySelectorAll('.read-more-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.previousElementSibling;
    if (!target) return;
    const collapsed = target.classList.toggle('collapsed');
    btn.textContent = collapsed ? '▼ Lire la suite' : '▲ Réduire';
  });
});

/* ── FILTER CHIPS ──────────────────────────────────────────── */
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const group = chip.closest('.filter-chips');
    const multi = chip.closest('[data-multi-select]');

    if (!multi) {
      group?.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    }

    chip.classList.toggle('active');
  });
});

/* ── SEARCH BAR TABS ───────────────────────────────────────── */
document.querySelectorAll('.search-bar__tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const parent = tab.closest('.search-bar__tabs');
    parent?.querySelectorAll('.search-bar__tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const target = tab.dataset.target;
    if (target) {
      document.querySelectorAll('[data-search-panel]').forEach(p => {
        p.classList.toggle('hidden', p.dataset.searchPanel !== target);
      });
    }
  });
});

/* ── RANGE INPUTS ──────────────────────────────────────────── */
function initRangeInputs() {
  document.querySelectorAll('.range-slider input[type="range"]').forEach(input => {
    const updateDisplay = () => {
      const display = document.querySelector(`[data-range-display="${input.id}"]`);
      if (display) display.textContent = formatPrice(input.value);
    };
    input.addEventListener('input', updateDisplay);
    updateDisplay();
  });
}

/* ── PHOTO UPLOAD PREVIEW ──────────────────────────────────── */
function initPhotoPreview() {
  document.querySelectorAll('.photo-upload-grid input[type="file"]').forEach(input => {
    input.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      const grid  = input.closest('.photo-upload-grid');
      if (!grid) return;

      files.forEach(file => {
        if (!file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
          const item = document.createElement('div');
          item.className = 'photo-upload-item';
          item.innerHTML = `
            <img src="${ev.target.result}" alt="">
            <button type="button" class="photo-upload-item__remove" onclick="this.parentElement.remove()">✕</button>
          `;
          const addBtn = grid.querySelector('.photo-upload-add');
          if (addBtn) grid.insertBefore(item, addBtn);
          else grid.appendChild(item);
        };
        reader.readAsDataURL(file);
      });
    });
  });
}

/* ── SMOOTH ANCHOR SCROLL ──────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 88;
    window.scrollTo({
      top: target.offsetTop - offset,
      behavior: 'smooth'
    });
  });
});

/* ── DOCUMENT DOSSIER PROGRESS ─────────────────────────────── */
function updateDossierProgress() {
  const uploaded = document.querySelectorAll('.doc-item.uploaded').length;
  const required = document.querySelectorAll('.doc-item').length;
  const pct = required > 0 ? Math.round((uploaded / required) * 100) : 0;

  const bar = document.querySelector('.dossier-progress__fill');
  const lbl = document.querySelector('.dossier-progress__label');

  if (bar) bar.style.width = `${pct}%`;
  if (lbl) lbl.textContent = `${uploaded} / ${required} documents fournis (${pct}%)`;
}

/* ── EXPORT GLOBALS ────────────────────────────────────────── */
window.Modal             = Modal;
window.Toast             = Toast;
window.Lightbox          = Lightbox;
window.Validate          = Validate;
window.StepperController = StepperController;
window.formatPrice       = formatPrice;
window.formatDate        = formatDate;
window.formatDateShort   = formatDateShort;
window.formatRelative    = formatRelative;
window.escapeHtml        = escapeHtml;
window.getStatusLabel    = getStatusLabel;
window.getStatusClass    = getStatusClass;
window.getQueryParam     = getQueryParam;
window.setQueryParam     = setQueryParam;
window.getQueryParams    = getQueryParams;
window.copyToClipboard   = copyToClipboard;
window.initTabs          = initTabs;
window.initUploadZones   = initUploadZones;
window.initPhotoPreview  = initPhotoPreview;
window.updateDossierProgress = updateDossierProgress;
