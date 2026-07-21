/* ================================================================
   Utility Module — utils.js
   Toast, Loader, Pagination, Formatters, Confirm Dialog
   ================================================================ */

/* ── Ensure toast container exists ── */
(function initToastContainer() {
  if (!document.getElementById('toast-container')) {
    const el = document.createElement('div');
    el.id = 'toast-container';
    document.body.appendChild(el);
  }
})();

/* ──────────────────────────────────────────
   TOAST
   Usage: Toast.show('Message', 'success'|'error'|'warning'|'info')
   ────────────────────────────────────────── */
const Toast = {
  icons: {
    success: 'fa-circle-check',
    error:   'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info:    'fa-circle-info',
  },

  show(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${this.icons[type]} toast-icon"></i>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-hide');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  },

  success: (msg) => Toast.show(msg, 'success'),
  error:   (msg) => Toast.show(msg, 'error'),
  warning: (msg) => Toast.show(msg, 'warning'),
  info:    (msg) => Toast.show(msg, 'info'),
};

/* ──────────────────────────────────────────
   CONFIRM DIALOG (SweetAlert2-style, vanilla)
   Usage: await Confirm.show({ title, text, confirmText })
   ────────────────────────────────────────── */
const Confirm = {
  show({ title = 'Are you sure?', text = '', confirmText = 'Yes', cancelText = 'Cancel', type = 'danger' } = {}) {
    return new Promise((resolve) => {
      // Remove existing
      const old = document.getElementById('__confirm_overlay');
      if (old) old.remove();

      const overlay = document.createElement('div');
      overlay.id = '__confirm_overlay';
      overlay.className = 'modal-overlay active';
      overlay.innerHTML = `
        <div class="modal-box" style="max-width:420px;text-align:center;">
          <div style="font-size:2.5rem;margin-bottom:0.75rem;color:var(--${type === 'danger' ? 'rose' : 'blue'})">
            <i class="fa-solid ${type === 'danger' ? 'fa-circle-exclamation' : 'fa-circle-question'}"></i>
          </div>
          <h3 style="margin-bottom:0.5rem;">${title}</h3>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:1.5rem;">${text}</p>
          <div style="display:flex;gap:0.75rem;justify-content:center;">
            <button id="__confirm_cancel" class="btn btn-outline">${cancelText}</button>
            <button id="__confirm_ok" class="btn btn-${type === 'danger' ? 'danger' : 'primary'}">${confirmText}</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      document.getElementById('__confirm_ok').onclick = () => { overlay.remove(); resolve(true); };
      document.getElementById('__confirm_cancel').onclick = () => { overlay.remove(); resolve(false); };
    });
  }
};

/* ──────────────────────────────────────────
   PAGE LOADER
   ────────────────────────────────────────── */
const Loader = {
  show() {
    let el = document.getElementById('__page_loader');
    if (!el) {
      el = document.createElement('div');
      el.id = '__page_loader';
      el.className = 'page-loader';
      el.innerHTML = `<div class="spinner"></div>`;
      document.body.appendChild(el);
    }
    el.classList.remove('hide');
  },
  hide() {
    const el = document.getElementById('__page_loader');
    if (el) {
      el.classList.add('hide');
      setTimeout(() => el.remove(), 400);
    }
  }
};

/* ──────────────────────────────────────────
   BUTTON LOADING STATE
   ────────────────────────────────────────── */
function setButtonLoading(btn, loading, originalText) {
  if (loading) {
    btn.disabled = true;
    btn._origText = btn.innerHTML;
    btn.innerHTML = `<span class="inline-spinner"></span> Loading...`;
  } else {
    btn.disabled = false;
    btn.innerHTML = originalText || btn._origText || 'Submit';
  }
}

/* ──────────────────────────────────────────
   FORMATTERS
   ────────────────────────────────────────── */
const Fmt = {
  /* Format currency in INR */
  currency(n) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
  },

  /* Format date to readable string */
  date(dateStr) {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return dateStr; }
  },

  /* Format time from HH:MM:SS */
  time(timeStr) {
    if (!timeStr) return '—';
    try {
      const [h, m] = timeStr.split(':');
      const date = new Date();
      date.setHours(+h, +m);
      return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch { return timeStr; }
  },

  /* Status badge HTML */
  badge(status) {
    const map = {
      'present':  'badge-success',
      'late':     'badge-warning',
      'absent':   'badge-danger',
      'leave':    'badge-purple',
      'holiday':  'badge-cyan',
      'half_day': 'badge-warning',
      'pending':  'badge-warning',
      'approved': 'badge-success',
      'rejected': 'badge-danger',
      'active':   'badge-success',
      'inactive': 'badge-muted',
    };
    const cls = map[(status || '').toLowerCase()] || 'badge-muted';
    return `<span class="badge ${cls}">${status || '—'}</span>`;
  },

  /* Boolean to Yes/No badge */
  bool(val) {
    return val
      ? '<span class="badge badge-success">Yes</span>'
      : '<span class="badge badge-muted">No</span>';
  },

  /* Truncate long text */
  truncate(str, n = 30) {
    if (!str) return '—';
    return str.length > n ? str.substring(0, n) + '…' : str;
  },

  /* Format working hours */
  hours(h) {
    if (h == null) return '—';
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return `${hrs}h ${mins}m`;
  }
};

/* ──────────────────────────────────────────
   PAGINATION
   Usage: Paginator.init({ data, container, renderFn, pageSize })
   ────────────────────────────────────────── */
class Paginator {
  constructor({ data = [], container, renderFn, pageSize = 10 }) {
    this.data = data;
    this.container = container;
    this.renderFn = renderFn;
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.totalPages = Math.ceil(data.length / pageSize);
  }

  render() {
    const start = (this.currentPage - 1) * this.pageSize;
    const pageData = this.data.slice(start, start + this.pageSize);
    this.renderFn(pageData);
    this._renderControls();
  }

  _renderControls() {
    let ctrl = this.container.querySelector('.pagination');
    if (!ctrl) {
      ctrl = document.createElement('div');
      ctrl.className = 'pagination';
      this.container.appendChild(ctrl);
    }
    if (this.totalPages <= 1) { ctrl.innerHTML = ''; return; }

    let html = `<button class="page-btn" id="pg-prev" ${this.currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>`;
    for (let i = 1; i <= this.totalPages; i++) {
      if (i === 1 || i === this.totalPages || Math.abs(i - this.currentPage) <= 2) {
        html += `<button class="page-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
      } else if (Math.abs(i - this.currentPage) === 3) {
        html += `<span style="color:var(--text-muted);padding:0 4px;">…</span>`;
      }
    }
    html += `<button class="page-btn" id="pg-next" ${this.currentPage === this.totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>`;

    ctrl.innerHTML = html;
    ctrl.querySelectorAll('[data-page]').forEach(btn => {
      btn.onclick = () => { this.currentPage = +btn.dataset.page; this.render(); };
    });
    const prev = ctrl.querySelector('#pg-prev');
    const next = ctrl.querySelector('#pg-next');
    if (prev) prev.onclick = () => { if (this.currentPage > 1) { this.currentPage--; this.render(); } };
    if (next) next.onclick = () => { if (this.currentPage < this.totalPages) { this.currentPage++; this.render(); } };
  }
}

/* ──────────────────────────────────────────
   SEARCH FILTER
   Usage: filterTable(data, query, fields)
   ────────────────────────────────────────── */
function filterTable(data, query, fields) {
  if (!query) return data;
  const q = query.toLowerCase();
  return data.filter(item =>
    fields.some(f => String(item[f] || '').toLowerCase().includes(q))
  );
}

/* ──────────────────────────────────────────
   MONTH NAMES
   ────────────────────────────────────────── */
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
