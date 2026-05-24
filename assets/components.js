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
  const SIDEBAR_NAV_TOP = [
    { name: 'organization', title: 'Organization', icon: 'lic-organization', separator: 'after' },
    { name: 'cameras',      title: 'Cameras',      icon: 'lic-camera',       href: '/camera/bulk-edit.html' },
    { name: 'search',       title: 'Search',       icon: 'lic-search' },
    { name: 'alerts',       title: 'Alerts',       icon: 'lic-alerts' },
    { name: 'monitoring',   title: 'Monitoring',   icon: 'lic-monitoring' },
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

  function sidebarItem(item, activeName) {
    const isActive = item.name === activeName;
    const tag = item.href ? 'a' : 'div';
    const href = item.href ? ` href="${item.href}"` : '';
    const style = item.href ? ' style="text-decoration:none;"' : '';
    const cls = isActive ? 'sb-icon active' : 'sb-icon';
    return `<${tag} class="${cls}" title="${item.title}"${href}${style}><i class="lic ${item.icon}"></i></${tag}>`;
  }

  function renderSidebar(activeName) {
    const top = SIDEBAR_NAV_TOP.map((item) => {
      const html = sidebarItem(item, activeName);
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
    </nav>`;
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }
})();
