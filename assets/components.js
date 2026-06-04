/* ─────────────────────────────────────────────────────────────────────────────
 * components.js — runtime mount for reusable Lumana prototype components.
 *
 * On DOMContentLoaded, finds every [data-mount="..."] placeholder and injects
 * the corresponding HTML. One source of truth per component — change the
 * template once, every page picks it up.
 *
 * Currently mounts:
 *   <div data-mount="sidebar" data-active="cameras"></div>
 *   <div data-mount="fab"></div>   (reviewer commenting bubble)
 *
 * Plain JS, no framework, no shadow DOM — devs can `view-source` each page
 * and immediately understand what's being rendered.
 * ──────────────────────────────────────────────────────────────────────────── */

(function () {
  'use strict';

  // ── Sidebar template ─────────────────────────────────────────────────────
  // Mirrors the real lumix-cloud sidebar layout. Icons come from icons.css
  // (CSS-mask classes), so they tint with currentColor via .sb-icon hover/active.
  //
  // To change active item: data-active="<name>" on the mount node.
  // Supported names match the icon set: organization, cameras, search,
  // alerts, monitoring, dashboards, walls, archive, reports, folder.
  //
  // The "organization" slot is special — the icon's been replaced with the
  // app switcher button. See renderSidebar() where this row is intercepted
  // and rendered as <button class="sb-app-switcher"> instead of an .sb-icon.
  const SIDEBAR_NAV_TOP = [
    { name: 'organization', title: 'Switch apps', icon: 'lic-apps-grid',     separator: 'after', appSwitcher: true },
    { name: 'cameras',      title: 'Cameras',      icon: 'lic-camera',       href: '/camera/bulk-edit.html' },
    { name: 'search',       title: 'Search',       icon: 'lic-search' },
    { name: 'alerts',       title: 'Alerts',       icon: 'lic-alerts',       alertsMenu: true },
    { name: 'monitoring',   title: 'Monitoring',   icon: 'lic-monitoring',   href: '/alerts/monitoring.html' },
    { name: 'dashboards',   title: 'Dashboards',   icon: 'lic-dashboards' },
    { name: 'walls',        title: 'Walls',        icon: 'lic-walls' },
    { name: 'archive',      title: 'Archive',      icon: 'lic-archive' },
    { name: 'reports',      title: 'Reports',      icon: 'lic-reports' },
    { name: 'folder',       title: 'Management Portal', icon: 'lic-folder' },
  ];

  const SIDEBAR_NAV_BOTTOM = [
    { name: 'help', title: 'Help', icon: 'lic-help' },
    { name: 'user', title: 'User', icon: 'lic-user' },
  ];

  // Flyout submenu that opens when the Alerts icon is clicked.
  const ALERTS_MENU = [
    { label: 'Alerts Monitoring',   href: '/alerts/alerts.html' },
    { label: 'Create Alert',        href: '/alerts/configure-alerts.html' },
    { label: 'Alerts Configuration', href: '/alerts/configure-alerts.html' },
    { label: 'Alerts Groups',       href: '#' },
  ];
  function alertsFlyout() {
    return `<div class="sb-flyout" id="sbAlertsFlyout" role="menu" aria-label="Alerts" hidden>
      ${ALERTS_MENU.map((m) => `<a class="sb-flyout-item" role="menuitem" href="${m.href}">${m.label}</a>`).join('')}
    </div>`;
  }

  function sidebarItem(item, activeName) {
    const isActive = item.name === activeName;
    const tag = item.href ? 'a' : 'div';
    const href = item.href ? ` href="${item.href}"` : '';
    const style = item.href ? ' style="text-decoration:none;"' : '';
    const cls = isActive ? 'sb-icon active' : 'sb-icon';
    return `<${tag} class="${cls}" title="${item.title}"${href}${style}><i class="lic ${item.icon}"></i></${tag}>`;
  }

  // ── App switcher (top-of-sidebar grid icon) ──────────────────────────────
  // Three-tile popover that opens on click. VMS+ is the current app (we're
  // looking at it), Operation Center stays internal, and Partner portal
  // opens in a new tab — it's a separate prototype that lives in this same
  // repo under /lumana-portal/ (relative path works on localhost and the
  // workers.dev deploy alike).
  const APP_SWITCHER = [
    { key: 'vms',    label: 'VMS+',             icon: 'lic-camera',      href: '/camera/bulk-edit.html', target: '_self',  active: true },
    { key: 'opcen',  label: 'Operation Center', icon: 'lic-shield',      href: '#operation-center',      target: '_self' },
    { key: 'partner',label: 'Partner portal',   icon: 'lic-shield-star', href: '/lumana-portal/',  target: '_blank' },
  ];

  function appSwitcherTile(app) {
    const cls = 'app-switcher-tile' + (app.active ? ' active' : '');
    const targetAttr = app.target === '_blank' ? ' target="_blank" rel="noopener"' : '';
    return `<a class="${cls}" href="${app.href}"${targetAttr}>
      <span class="app-switcher-tile-icon"><i class="lic ${app.icon}"></i></span>
      <span class="app-switcher-tile-label">${app.label}</span>
    </a>`;
  }

  function appSwitcherPopover() {
    return `<div class="app-switcher-popover" id="appSwitcherPopover" role="menu" aria-label="Switch apps" hidden>
      ${APP_SWITCHER.map(appSwitcherTile).join('')}
    </div>`;
  }

  function renderSidebar(activeName) {
    const top = SIDEBAR_NAV_TOP.map((item) => {
      // The app-switcher and Alerts slots are buttons (they open popovers
      // instead of navigating directly).
      let html;
      if (item.appSwitcher) {
        html = `<button type="button" class="sb-icon sb-app-switcher" id="sbAppSwitcher" aria-haspopup="menu" aria-expanded="false" title="${item.title}"><i class="lic ${item.icon}"></i></button>`;
      } else if (item.alertsMenu) {
        const cls = item.name === activeName ? 'sb-icon active' : 'sb-icon';
        html = `<button type="button" class="${cls}" id="sbAlertsBtn" aria-haspopup="menu" aria-expanded="false" title="${item.title}"><i class="lic ${item.icon}"></i></button>`;
      } else {
        html = sidebarItem(item, activeName);
      }
      return item.separator === 'after'
        ? `${html}<div class="sb-separator"><div class="sb-separator-line"></div></div>`
        : html;
    }).join('');

    const bottom = SIDEBAR_NAV_BOTTOM.map((item) => sidebarItem(item, activeName)).join('');

    return `<nav class="sidebar">
      <div class="sb-top">
        <div class="sb-logo">
          <img src="/assets/icons/logo.svg" width="28" height="28" alt="Lumana">
        </div>
        ${top}
      </div>
      <div class="sb-bottom">
        ${bottom}
        <div class="sb-separator"><div class="sb-separator-line"></div></div>
        <div class="sb-avatar">OR</div>
      </div>
      ${appSwitcherPopover()}
      ${alertsFlyout()}
    </nav>`;
  }

  // Toggle the Alerts flyout submenu; position it next to the bell icon.
  function wireAlertsMenu() {
    const btn = document.getElementById('sbAlertsBtn');
    const pop = document.getElementById('sbAlertsFlyout');
    if (!btn || !pop) return;
    function position() {
      const r = btn.getBoundingClientRect();
      pop.style.top = Math.max(8, r.top - 6) + 'px';
      pop.style.left = (r.right + 12) + 'px';
    }
    function open(yes) {
      if (yes) position();
      pop.hidden = !yes;
      btn.setAttribute('aria-expanded', yes ? 'true' : 'false');
      btn.classList.toggle('menu-open', yes);
    }
    btn.addEventListener('click', (e) => { e.stopPropagation(); open(pop.hidden); });
    document.addEventListener('click', (e) => {
      if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) open(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) open(false); });
    window.addEventListener('resize', () => { if (!pop.hidden) position(); });
  }

  // Toggle the app-switcher popover; close on outside click / Escape.
  function wireAppSwitcher() {
    const btn = document.getElementById('sbAppSwitcher');
    const pop = document.getElementById('appSwitcherPopover');
    if (!btn || !pop) return;
    function open(yes) {
      pop.hidden = !yes;
      btn.setAttribute('aria-expanded', yes ? 'true' : 'false');
      btn.classList.toggle('open', yes);
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      open(pop.hidden);
    });
    document.addEventListener('click', (e) => {
      if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) open(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !pop.hidden) open(false);
    });
  }

  // ── Reviewer-comment FAB ─────────────────────────────────────────────────
  // The chat-bubble floating action button that toggles the prototype's
  // comment layer (assets/comment-layer.*). All it needs is the right id +
  // onclick — comment-layer.js wires the rest.
  function renderFAB() {
    return `<button type="button" class="pcl-fab" id="reviewModeBtn" title="Comments mode" onclick="toggleReviewMode(this)">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <span id="reviewCountBadge" class="pcl-fab-badge" style="display:none;">0</span>
    </button>`;
  }

  // ── Mount runner ─────────────────────────────────────────────────────────
  // For each placeholder, swap its outer HTML for the rendered component.
  // We replace the node entirely so the placeholder doesn't linger in the DOM
  // as an empty wrapper around the real markup.
  function mountAll() {
    document.querySelectorAll('[data-mount]').forEach((node) => {
      const kind = node.getAttribute('data-mount');
      let html = '';
      if (kind === 'sidebar') {
        const active = node.getAttribute('data-active') || '';
        html = renderSidebar(active);
      } else if (kind === 'fab') {
        html = renderFAB();
      } else {
        console.warn(`[components.js] Unknown data-mount value: ${kind}`);
        return;
      }
      const wrap = document.createElement('div');
      wrap.innerHTML = html.trim();
      const replacement = wrap.firstChild;
      node.parentNode.replaceChild(replacement, node);
    });
    // Sidebar-specific wiring runs after the markup is in the DOM.
    wireAppSwitcher();
    wireAlertsMenu();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }
})();
