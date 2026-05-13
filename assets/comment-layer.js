// Review / comments layer — shared across edit.html and index.html (camera page).
// Based on the prototype-comment-layer skill (~/.claude/skills/prototype-comment-layer/)
// with the storage layer rewired to a Cloudflare Worker + D1 backend at
// /api/comments, so comments are shared across every browser hitting the URL.
// The skill ships local-only by default; only the storage layer and the per-action
// mutators (postComment / handleCommentItemAction) differ from the skill's source.
// ═══════════════════════════════════════════════════════
(function () {
  if (typeof window === "undefined") return;
  if (window.__pclInitialized) return;
  window.__pclInitialized = true;

  const API_URL = "/api/comments";
  const REVIEWER_KEY = "cs_review_name"; // kept stable so existing names persist

  const SKIP_SELECTOR =
    "#reviewModeBtn, #commentPopover, #pcl-hover-overlay, #pcl-pins-layer, #pcl-active-outline";

  // ── Storage: API-backed cache ─────────────────────────────────────────
  // The skill calls getAllComments / saveAllComments synchronously. We keep
  // the latest server snapshot in `_cache`. saveAllComments only updates the
  // local cache; the actual mutations are sent to the server via per-action
  // endpoints (POST/PATCH/DELETE in postComment / handleCommentItemAction)
  // so concurrent writes don't clobber each other the way a whole-state PUT
  // would. Initial fetch + periodic refresh pull in changes from other
  // reviewers' browsers.
  let _cache = {};
  let _apiAvailable = true;

  function getAllComments() { return _cache; }
  function saveAllComments(c) { _cache = c; } // local only — actions sync explicitly

  async function _api(method, body) {
    const opts = { method };
    if (body) {
      opts.headers = { "content-type": "application/json" };
      opts.body = JSON.stringify(body);
    }
    const r = await fetch(API_URL, opts);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  }

  async function _refreshFromServer() {
    try {
      _cache = await _api("GET");
      _apiAvailable = true;
      refreshCommentBadges();
    } catch (err) {
      _apiAvailable = false;
      console.warn("Comments API unavailable — local-only mode:", err.message);
    }
  }

  // ── Reviewer name ─────────────────────────────────────────────────────
  function getReviewer() {
    let name = localStorage.getItem(REVIEWER_KEY);
    if (!name) {
      name = (prompt("Your name (so others can see who left this comment):") || "").trim();
      if (name) localStorage.setItem(REVIEWER_KEY, name);
    }
    return name || "Anonymous";
  }

  // ── Text extraction ───────────────────────────────────────────────────
  // Returns a short human label for an element. Form fields use the
  // associated label / placeholder / name in preference to their VALUE,
  // because values change as the reviewer types — and we don't want a
  // single field's thread to split every time someone edits it.
  function _fieldLabel(el) {
    // 1. <label for="…">
    if (el.id) {
      const lbl = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
      if (lbl) {
        const t = ((lbl.innerText || lbl.textContent) || "").replace(/\s+/g, " ").trim();
        if (t) return t;
      }
    }
    // 2. Ancestor <label>
    const ancestor = el.closest && el.closest("label");
    if (ancestor && ancestor !== el) {
      const t = ((ancestor.innerText || ancestor.textContent) || "").replace(/\s+/g, " ").trim();
      if (t) return t;
    }
    // 3. Label inside a `.field` / form-row wrapper
    const wrap = el.closest && el.closest(".field, .form-field, .input-group, .toggle-row");
    if (wrap) {
      const lbl = wrap.querySelector(".field-label, label, .toggle-row-label .lbl, .toggle-row-label");
      if (lbl && lbl !== el) {
        const t = ((lbl.innerText || lbl.textContent) || "").replace(/\s+/g, " ").trim();
        if (t) return t;
      }
    }
    // 4. aria-label / placeholder / name
    const aria = (el.getAttribute && el.getAttribute("aria-label")) || "";
    if (aria.trim()) return aria.trim();
    if (el.placeholder && el.placeholder.trim()) return el.placeholder.trim();
    if (el.name) return "[" + el.name + "]";
    return "";
  }

  function labelText(el) {
    if (!el) return "";
    const tag = el.tagName;
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") {
      const lbl = _fieldLabel(el);
      if (lbl) return lbl;
      // Last-resort fallback to value/option text so element still has some text
      if (tag === "SELECT") {
        const opt = el.options && el.options[el.selectedIndex];
        return opt ? ((opt.textContent || opt.label || "").trim()) : "";
      }
      return (el.value || "").trim();
    }
    if (tag === "IMG") {
      return (el.alt || el.getAttribute("aria-label") || "").trim();
    }
    return ((el.innerText || el.textContent) || "")
      .replace(/\s+/g, " ").trim();
  }

  function fallbackSignature(el) {
    const tag = el.tagName.toLowerCase();
    if (el.id) return "#" + el.id;
    const role = el.getAttribute && el.getAttribute("role");
    if (role) return "<" + tag + ' role="' + role + '">';
    const aria = el.getAttribute && el.getAttribute("aria-label");
    if (aria) return "<" + tag + ' "' + aria.slice(0, 40) + '">';
    const cls = typeof el.className === "string"
      ? el.className.split(/\s+/).filter((c) => c && !c.startsWith("hover:") && !c.startsWith("group")).slice(0, 2).join(".")
      : "";
    return cls ? "<" + tag + "." + cls + ">" : "<" + tag + ">";
  }

  // ── Pick a stable comment target ──────────────────────────────────────
  const SEMANTIC_TAGS = new Set([
    "button","a","h1","h2","h3","h4","h5","h6","li","tr","td","th",
    "section","article","header","footer","nav","aside","form","table",
    "figure","blockquote","details","summary","label",
    // Form fields are commonly the thing reviewers want to comment on
    "input","select","textarea","img",
  ]);

  // True for elements where the only descendants are inline (spans, icons,
  // text). Lets the walker treat a text-bearing span/div as a leaf target
  // instead of walking past it to a much larger card-like ancestor.
  function isTextLeaf(el) {
    const text = (el.textContent || "").trim();
    if (!text || text.length > 200) return false;
    for (const child of el.children) {
      const cs = getComputedStyle(child);
      // Block / flex / grid children mean this isn't a leaf paragraph
      if (cs.display && !cs.display.startsWith("inline") && cs.display !== "contents") {
        return false;
      }
    }
    return true;
  }

  function isCommentableContainer(el) {
    const tag = el.tagName.toLowerCase();
    if (SEMANTIC_TAGS.has(tag)) return true;
    if (el.hasAttribute && el.hasAttribute("data-comment-target")) return true;
    // Text-leaf elements (small labels, descriptions) the walker should
    // stop at so they can be commented on individually.
    if (tag === "span" || tag === "p" || tag === "strong" || tag === "em" || tag === "code") {
      if (isTextLeaf(el)) return true;
    }
    if (tag === "div" || tag === "section") {
      if (isTextLeaf(el) && el.children.length === 0) return true;
      const cs = getComputedStyle(el);
      const pT = parseFloat(cs.paddingTop) || 0;
      const pB = parseFloat(cs.paddingBottom) || 0;
      const r = parseFloat(cs.borderTopLeftRadius) || 0;
      if (
        (pT + pB >= 8 || r >= 4 || cs.boxShadow !== "none" || cs.borderWidth !== "0px")
        && !cs.display.includes("inline")
      ) return true;
    }
    return false;
  }

  function findCommentTarget(raw) {
    // Walk up to the first commentable ancestor. Children inside a
    // commented container remain selectable as their own threads — only
    // the exact same element reuses an existing thread (handled by
    // commentTargetId returning the same key).
    let cur = raw;
    let attempts = 0;
    while (cur && cur !== document.body && attempts < 12) {
      if (isCommentableContainer(cur)) return cur;
      cur = cur.parentElement;
      attempts++;
    }
    return raw;
  }

  function findSectionHeading(el) {
    let cur = el;
    while (cur && cur !== document.body) {
      let sib = cur.previousElementSibling;
      while (sib) {
        if (sib.matches && sib.matches("h2, h3")) return sib;
        const inner = sib.querySelector && sib.querySelector("h2, h3");
        if (inner) return inner;
        sib = sib.previousElementSibling;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function commentTargetId(el) {
    const area = el.closest("[data-comment-area]");
    let prefix;
    if (area) {
      prefix = area.dataset.commentArea || "Page";
    } else {
      const h1 = document.querySelector("h1");
      prefix = h1 && h1 !== el ? labelText(h1).slice(0, 60) : "Page";
    }
    const ownText = labelText(el).slice(0, 80);
    const leaf = ownText || fallbackSignature(el);

    if (el.tagName === "H1" && !area) return leaf;
    if (el.tagName === "H1") return prefix + " › " + leaf;
    if (el.tagName === "H2" || el.tagName === "H3") return prefix + " › " + leaf;

    const section = findSectionHeading(el);
    if (section) {
      const sectionText = labelText(section).slice(0, 60);
      if (sectionText && sectionText !== leaf) {
        return prefix + " › " + sectionText + " › " + leaf;
      }
    }
    return prefix + " › " + leaf;
  }

  // ── Hover overlay ─────────────────────────────────────────────────────
  function ensureHoverOverlay() {
    let overlay = document.getElementById("pcl-hover-overlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "pcl-hover-overlay";
    const badge = document.createElement("div");
    badge.id = "pcl-hover-badge";
    badge.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    overlay.appendChild(badge);
    document.body.appendChild(overlay);
    return overlay;
  }

  function positionOverlay(el) {
    const overlay = ensureHoverOverlay();
    const rect = el.getBoundingClientRect();
    overlay.style.display = "block";
    overlay.style.left = (rect.left - 2) + "px";
    overlay.style.top = (rect.top - 2) + "px";
    overlay.style.width = rect.width + "px";
    overlay.style.height = rect.height + "px";
    const id = commentTargetId(el);
    const open = (getAllComments()[id] || []).filter((c) => !c.done).length;
    const badge = document.getElementById("pcl-hover-badge");
    if (badge) {
      if (open > 0) {
        badge.textContent = String(open);
      } else {
        badge.innerHTML =
          '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      }
      // Edge-aware badge: default is top-right *outside* the overlay (-10,-10).
      // If the overlay is hugging the viewport top/right, flip the badge
      // *inside* the corner so it doesn't get clipped by the screen edge.
      const flipTop = rect.top < 14;
      const flipRight = rect.right > window.innerWidth - 14;
      badge.style.top = (flipTop ? 4 : -10) + "px";
      badge.style.right = (flipRight ? 4 : -10) + "px";
    }
  }

  function hideOverlay() {
    const overlay = document.getElementById("pcl-hover-overlay");
    if (overlay) overlay.style.display = "none";
  }

  // ── Persistent pin layer ──────────────────────────────────────────────
  function ensurePinsLayer() {
    let layer = document.getElementById("pcl-pins-layer");
    if (layer) return layer;
    layer = document.createElement("div");
    layer.id = "pcl-pins-layer";
    document.body.appendChild(layer);
    return layer;
  }

  function findElementByTargetId(targetId) {
    const parts = targetId.split("›").map((s) => s.trim());
    const leaf = parts[parts.length - 1];
    if (!leaf) return null;
    if (parts.length === 1) {
      const h1 = document.querySelector("h1");
      if (h1 && labelText(h1).slice(0, 60) === leaf) return h1;
    }
    const SELECTOR =
      "h1, h2, h3, h4, h5, h6, button, a, li, tr, td, th, section, article, header, footer, nav, aside, form, table, figure, blockquote, details, summary, label, [data-comment-target], div, span";
    const all = document.querySelectorAll(SELECTOR);
    for (const el of all) {
      const text = labelText(el).slice(0, 80);
      const sig = text || fallbackSignature(el);
      if (sig !== leaf) continue;
      if (!isCommentableContainer(el)) continue;
      if (commentTargetId(el) === targetId) return el;
    }
    return null;
  }

  let pinsRafScheduled = false;
  function refreshPinsLayer() {
    if (pinsRafScheduled) return;
    pinsRafScheduled = true;
    requestAnimationFrame(() => {
      pinsRafScheduled = false;
      actuallyRefreshPinsLayer();
    });
  }

  function actuallyRefreshPinsLayer() {
    const layer = ensurePinsLayer();
    layer.innerHTML = "";
    const comments = getAllComments();
    for (const [threadId, list] of Object.entries(comments)) {
      if (!list.length) continue;
      const openN = list.reduce((n, c) => n + (c.done ? 0 : 1), 0);
      const doneN = list.length - openN;
      const target = findElementByTargetId(threadId);
      if (!target) continue;
      const isOpen = openN > 0;

      const outline = document.createElement("div");
      outline.className = "pcl-pin-outline" + (isOpen ? "" : " all-done");
      outline._pclTarget = target;
      outline._pclKind = "outline";
      layer.appendChild(outline);

      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "pcl-pin" + (isOpen ? "" : " all-done");
      pin.textContent = String(isOpen ? openN : doneN);
      pin.title = list.length + " comment" + (list.length > 1 ? "s" : "") + " on “" + threadId + "”";
      pin._pclTarget = target;
      pin._pclThreadId = threadId;
      pin._pclKind = "pin";
      pin.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCommentPopover(target, pin);
      }, true);
      pin.addEventListener("mouseenter", () => {
        outline.style.boxShadow = "0 0 0 3px " + (isOpen ? "var(--pcl-accent-tint)" : "var(--pcl-done-tint)");
      });
      pin.addEventListener("mouseleave", () => {
        outline.style.boxShadow = "";
      });
      layer.appendChild(pin);
    }
    positionAllPins();
  }

  function positionAllPins() {
    const layer = document.getElementById("pcl-pins-layer");
    if (!layer) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    for (const el of Array.from(layer.children)) {
      const target = el._pclTarget;
      if (!target) continue;
      const rect = target.getBoundingClientRect();
      const visible =
        rect.top < vh &&
        rect.bottom > 0 &&
        rect.width > 0;
      if (!visible) { el.style.display = "none"; continue; }
      if (el._pclKind === "outline") {
        el.style.display = "block";
        el.style.left = rect.left + "px";
        el.style.top = rect.top + "px";
        el.style.width = rect.width + "px";
        el.style.height = rect.height + "px";
      } else {
        // Pin sits at the target's top-right corner. Flip inside the corner
        // if the default position would clip against the viewport edge.
        el.style.display = "flex";
        const pinSize = 22;
        let pinLeft = rect.right - 11;
        let pinTop = rect.top - 11;
        if (pinTop < 0) pinTop = Math.min(rect.top + 4, vh - pinSize - 4);
        if (pinLeft + pinSize > vw) pinLeft = Math.max(rect.right - pinSize - 4, 4);
        el.style.left = pinLeft + "px";
        el.style.top = pinTop + "px";
      }
    }
  }

  // ── Orphans: threads whose original element can't be located ─────────
  // Renames / removals make some thread IDs unfindable. We bundle their
  // comments into a single "Orphaned comments" view openable from the FAB
  // badge so reviewers don't lose track of them.
  function collectOrphans() {
    const orphans = [];
    for (const [tid, list] of Object.entries(getAllComments())) {
      if (!list.length) continue;
      if (findElementByTargetId(tid)) continue;
      for (const c of list) orphans.push({ ...c, threadId: tid });
    }
    orphans.sort((a, b) => a.ts - b.ts);
    return orphans;
  }

  function openOrphansPopover(anchorEl) {
    const orphans = collectOrphans();
    if (!orphans.length) return;
    const pop = ensurePopover();
    currentPopoverTarget = "__orphans__";
    document.getElementById("cpTarget").textContent =
      "Orphaned comments · " + orphans.length + " comment" + (orphans.length === 1 ? "" : "s") +
      " whose section was renamed or removed";
    renderCommentList("__orphans__");
    // Hide the post UI — can't reply to an orphan thread
    const footer = pop.querySelector(".cp-footer");
    if (footer) footer.style.display = "none";

    pop.style.display = "flex";
    const popWidth = pop.offsetWidth || 320;
    const popHeight = pop.offsetHeight || 360;
    const vw = window.innerWidth, vh = window.innerHeight;
    const margin = 8;
    const rect = anchorEl.getBoundingClientRect();
    let left = rect.right - popWidth;
    if (left < margin) left = margin;
    if (left + popWidth > vw - margin) left = vw - popWidth - margin;
    let top = rect.top - popHeight - 6;
    if (top < margin) top = margin;
    pop.style.left = (left + window.scrollX) + "px";
    pop.style.top = (top + window.scrollY) + "px";
    hideActiveOutline();
  }

  // ── FAB count badge ───────────────────────────────────────────────────
  function refreshCommentBadges() {
    const comments = getAllComments();
    let totalOpen = 0;
    for (const list of Object.values(comments)) {
      totalOpen += list.reduce((n, c) => n + (c.done ? 0 : 1), 0);
    }
    const badge = document.getElementById("reviewCountBadge");
    if (badge) {
      if (totalOpen > 0) { badge.style.display = ""; badge.textContent = String(totalOpen); }
      else { badge.style.display = "none"; }
      // Wire badge click → open orphans view (stop propagation so the FAB
      // doesn't toggle review mode). Idempotent; only adds once.
      if (!badge._pclWired) {
        badge._pclWired = true;
        badge.style.cursor = "pointer";
        badge.title = "View orphaned comments";
        badge.addEventListener("click", (e) => {
          const orphans = collectOrphans();
          if (!orphans.length) return; // let FAB handle the click normally
          e.preventDefault();
          e.stopPropagation();
          const fab = document.getElementById("reviewModeBtn");
          openOrphansPopover(fab);
        });
      }
    }
    refreshPinsLayer();
  }

  // ── Popover ───────────────────────────────────────────────────────────
  function ensurePopover() {
    let pop = document.getElementById("commentPopover");
    if (pop) return pop;
    pop = document.createElement("div");
    pop.id = "commentPopover";
    pop.className = "comment-popover";
    pop.style.display = "none";
    pop.innerHTML =
      '<div class="cp-header">' +
        '<span class="cp-target" id="cpTarget"></span>' +
        '<button class="cp-close" type="button" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="cp-list" id="cpList"></div>' +
      '<div class="cp-footer">' +
        '<textarea class="cp-textarea" id="cpInput" placeholder="Leave a comment for this section…"></textarea>' +
        '<div class="cp-actions">' +
          '<span class="cp-hint">⌘+Enter to post</span>' +
          '<button class="cp-post" type="button" id="cpPost">Post comment</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(pop);

    pop.querySelector(".cp-close").addEventListener("click", closeCommentPopover);
    pop.querySelector("#cpPost").addEventListener("click", postComment);
    pop.querySelector("#cpList").addEventListener("click", handleCommentItemAction);
    pop.querySelector("#cpInput").addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        postComment();
      }
    });

    document.addEventListener("click", (e) => {
      const popEl = document.getElementById("commentPopover");
      if (!popEl || popEl.style.display === "none") return;
      if (popEl.contains(e.target)) return;
      if (e.target.closest && e.target.closest(SKIP_SELECTOR)) return;
      if (e.target.closest && e.target.closest(".pcl-pin")) return;
      closeCommentPopover();
    });
    return pop;
  }

  let currentPopoverTarget = null;
  let activeOutlineTarget = null;

  function ensureActiveOutline() {
    let el = document.getElementById("pcl-active-outline");
    if (el) return el;
    el = document.createElement("div");
    el.id = "pcl-active-outline";
    document.body.appendChild(el);
    return el;
  }
  function showActiveOutline(target) {
    activeOutlineTarget = target;
    positionActiveOutline();
  }
  function positionActiveOutline() {
    const el = ensureActiveOutline();
    if (!activeOutlineTarget) { el.style.display = "none"; return; }
    const r = activeOutlineTarget.getBoundingClientRect();
    el.style.display = "block";
    el.style.left = (r.left - 2) + "px";
    el.style.top = (r.top - 2) + "px";
    el.style.width = r.width + "px";
    el.style.height = r.height + "px";
  }
  function hideActiveOutline() {
    activeOutlineTarget = null;
    const el = document.getElementById("pcl-active-outline");
    if (el) el.style.display = "none";
  }

  function openCommentPopover(titleEl, anchorBtn) {
    const pop = ensurePopover();
    const id = commentTargetId(titleEl);
    currentPopoverTarget = id;
    document.getElementById("cpTarget").textContent = id;
    // Always restore the post UI — it gets hidden by the orphans view and
    // would otherwise stay hidden if the user switched to a regular thread
    // without closing the popover first.
    const footer = pop.querySelector(".cp-footer");
    if (footer) footer.style.display = "";
    renderCommentList(id);

    // Pin the outline on the chosen target so it stays visible while the
    // reviewer is writing — the popover otherwise covers what they picked.
    showActiveOutline(titleEl);
    hideOverlay();

    pop.style.display = "flex";
    // Measure the popover after it's laid out so we can flip above/below
    // and clamp inside the viewport regardless of where the target sits.
    const rect = (anchorBtn || titleEl).getBoundingClientRect();
    const popWidth = pop.offsetWidth || 320;
    const popHeight = pop.offsetHeight || 360;
    const vw = window.innerWidth, vh = window.innerHeight;
    const margin = 8;

    // Horizontal clamp
    let left = rect.left + window.scrollX;
    if (left + popWidth > window.scrollX + vw - margin) left = window.scrollX + vw - popWidth - margin;
    if (left < window.scrollX + margin) left = window.scrollX + margin;

    // Vertical: prefer below the target, flip above if it overflows
    let top = rect.bottom + window.scrollY + 6;
    const spaceBelow = vh - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < popHeight + margin && spaceAbove > spaceBelow) {
      top = rect.top + window.scrollY - popHeight - 6;
    }
    if (top < window.scrollY + margin) top = window.scrollY + margin;
    if (top + popHeight > window.scrollY + vh - margin) top = window.scrollY + vh - popHeight - margin;

    pop.style.top = top + "px";
    pop.style.left = left + "px";
    setTimeout(() => { document.getElementById("cpInput")?.focus(); }, 0);

    // Refresh from server so what other reviewers wrote shows up.
    _refreshFromServer().then(() => {
      if (currentPopoverTarget === id) renderCommentList(id);
    });
  }

  function closeCommentPopover() {
    const pop = document.getElementById("commentPopover");
    if (pop) {
      pop.style.display = "none";
      // Restore the post UI in case it was hidden by the orphans view.
      const footer = pop.querySelector(".cp-footer");
      if (footer) footer.style.display = "";
    }
    currentPopoverTarget = null;
    hideActiveOutline();
  }

  function renderCommentList(id) {
    const el = document.getElementById("cpList");
    // Special "__orphans__" view bundles comments whose section was renamed
    // or removed. Each item shows its original section path in the meta line.
    if (id === "__orphans__") {
      const orphans = collectOrphans();
      if (!orphans.length) {
        el.innerHTML = '<div class="cp-empty">No orphaned comments.</div>';
        return;
      }
      el.innerHTML = orphans.map((c) => {
        const safe = c.text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const when = new Date(c.ts).toLocaleString();
        const where = (c.threadId || "").replace(/&/g,'&amp;').replace(/</g,'&lt;');
        const safeId = (c.id || '').replace(/"/g, '');
        const safeTid = (c.threadId || '').replace(/"/g, '');
        return (
          '<div class="cp-item' + (c.done ? ' done' : '') + '" data-id="' + safeId + '" data-thread-id="' + safeTid + '">' +
            '<div class="cp-item-actions">' +
              '<button type="button" class="cp-item-btn cp-delete" data-action="delete" title="Delete comment" aria-label="Delete comment">×</button>' +
            '</div>' +
            '<div class="cp-meta">' + c.author + ' · ' + when + '<br><span style="opacity:0.7;">' + where + '</span></div>' +
            '<div class="cp-text">' + safe + '</div>' +
          '</div>'
        );
      }).join("");
      return;
    }
    const list = getAllComments()[id] || [];
    if (!list.length) {
      const msg = _apiAvailable
        ? "No comments yet. Be the first to leave feedback on this section."
        : "Comments are stored on the deployed prototype — open the public link to read or post.";
      el.innerHTML = '<div class="cp-empty">' + msg + '</div>';
      return;
    }
    el.innerHTML = list.map((c, i) => {
      const safe = c.text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      const when = new Date(c.ts).toLocaleString();
      const doneTitle = c.done ? "Mark as open" : "Mark as done";
      const safeId = (c.id || '').replace(/"/g, '');
      return (
        '<div class="cp-item' + (c.done ? ' done' : '') + '" data-idx="' + i + '" data-id="' + safeId + '">' +
          '<div class="cp-item-actions">' +
            '<button type="button" class="cp-item-btn cp-done" data-action="done" title="' + doneTitle + '" aria-label="' + doneTitle + '">✓</button>' +
            '<button type="button" class="cp-item-btn cp-delete" data-action="delete" title="Delete comment" aria-label="Delete comment">×</button>' +
          '</div>' +
          '<div class="cp-meta">' + c.author + ' · ' + when + '</div>' +
          '<div class="cp-text">' + safe + '</div>' +
        '</div>'
      );
    }).join("");
  }

  // Per-action API calls return only the affected comment (not the full
  // state), and we merge into _cache locally. The full state is too
  // expensive to send on every write and would still hit eventual-consistency
  // stale reads — local merge keeps the UI snappy and accurate.
  function _mergeIntoCache(comment, op) {
    if (!comment || !comment.threadId) return;
    const tid = comment.threadId;
    const list = _cache[tid] || (_cache[tid] = []);
    const i = list.findIndex((c) => c.id === comment.id);
    if (op === "delete") {
      if (i >= 0) list.splice(i, 1);
      if (!list.length) delete _cache[tid];
      return;
    }
    const { threadId, ...rest } = comment;
    if (i >= 0) list[i] = rest;
    else list.push(rest);
    list.sort((a, b) => a.ts - b.ts);
  }

  async function handleCommentItemAction(e) {
    const btn = e.target.closest && e.target.closest(".cp-item-btn");
    if (!btn || !currentPopoverTarget) return;
    e.stopPropagation();
    const item = btn.closest(".cp-item");
    const id = item && item.dataset.id;
    if (!id) return;
    const targetId = currentPopoverTarget;
    // In the orphans view each item carries its real threadId so deletes
    // splice from the correct thread (not the synthetic __orphans__ key).
    const realThreadId = (item.dataset.threadId) || targetId;
    const action = btn.dataset.action;
    const method = action === "delete" ? "DELETE" : "PATCH";
    btn.disabled = true;
    try {
      const resp = await _api(method, { id });
      _mergeIntoCache(action === "delete" ? { threadId: realThreadId, id } : resp, action);
    } catch (err) {
      console.warn("Comment update failed:", err.message);
      btn.disabled = false;
      return;
    }
    if (currentPopoverTarget === targetId) renderCommentList(targetId);
    refreshCommentBadges();
  }

  async function postComment() {
    if (!currentPopoverTarget) return;
    const input = document.getElementById("cpInput");
    const postBtn = document.getElementById("cpPost");
    const text = (input.value || "").trim();
    if (!text) return;
    const targetId = currentPopoverTarget;
    const author = getReviewer();
    postBtn.disabled = true;
    try {
      const resp = await _api("POST", { targetId, author, text });
      _mergeIntoCache(resp, "post");
      input.value = "";
    } catch (err) {
      console.warn("Comment post failed:", err.message);
      postBtn.disabled = false;
      return;
    }
    postBtn.disabled = false;
    if (currentPopoverTarget === targetId) renderCommentList(targetId);
    refreshCommentBadges();
    const list = document.getElementById("cpList");
    if (list) list.scrollTop = list.scrollHeight;
    input.focus();
  }

  // ── Review mode (hover + click intercept) ────────────────────────────
  function isReviewMode() {
    return document.body.classList.contains("review-mode");
  }
  function isOurOwnUI(el) {
    return !!(el && el.closest && el.closest(SKIP_SELECTOR));
  }

  let hoveredEl = null;

  function onMouseOver(e) {
    if (!isReviewMode()) return;
    const raw = e.target;
    if (!raw || isOurOwnUI(raw)) { hideOverlay(); hoveredEl = null; return; }
    const t = findCommentTarget(raw);
    if (t === hoveredEl) return;
    hoveredEl = t;
    // If this element already has a thread, the pin layer already outlines
    // it — suppress the hover overlay so the user sees one indicator, not
    // two stacked on the same element.
    const list = getAllComments()[commentTargetId(t)];
    if (list && list.length) { hideOverlay(); return; }
    positionOverlay(t);
  }

  let scrollRaf = null;
  function onScroll() {
    if (hoveredEl && isReviewMode()) positionOverlay(hoveredEl);
    if (activeOutlineTarget) positionActiveOutline();
    if (scrollRaf !== null) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      positionAllPins();
    });
  }

  function onClickCapture(e) {
    if (!isReviewMode()) return;
    const raw = e.target;
    if (!raw || isOurOwnUI(raw)) return;
    const t = findCommentTarget(raw);
    e.preventDefault();
    e.stopPropagation();
    openCommentPopover(t, t);
  }

  document.addEventListener("mouseover", onMouseOver, true);
  document.addEventListener("click", onClickCapture, true);
  window.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", () => {
    if (hoveredEl && isReviewMode()) positionOverlay(hoveredEl);
    if (activeOutlineTarget) positionActiveOutline();
    positionAllPins();
  });

  function toggleReviewMode(btn) {
    const on = document.body.classList.toggle("review-mode");
    if (btn) {
      btn.classList.toggle("active", on);
      btn.title = on
        ? "Comments mode: on — click any element to comment"
        : "Comments mode";
    }
    if (!on) { hideOverlay(); closeCommentPopover(); hoveredEl = null; }
    else {
      // Auto-surface orphaned threads so they don't get lost behind renames.
      if (collectOrphans().length) {
        setTimeout(() => openOrphansPopover(btn || document.getElementById("reviewModeBtn")), 60);
      }
    }
  }
  window.toggleReviewMode = toggleReviewMode;

  const bodyClassObserver = new MutationObserver(() => {
    if (!isReviewMode()) { hideOverlay(); closeCommentPopover(); hoveredEl = null; }
    if (isReviewMode()) positionAllPins();
  });
  bodyClassObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });

  let domDebounce = null;
  const domObserver = new MutationObserver((records) => {
    const meaningful = records.some((r) => {
      const t = r.target;
      if (!t) return false;
      if (t.closest && t.closest(SKIP_SELECTOR)) return false;
      if (r.type === "attributes" && t === document.body) return false;
      return true;
    });
    if (!meaningful) return;
    if (domDebounce !== null) clearTimeout(domDebounce);
    domDebounce = setTimeout(() => {
      domDebounce = null;
      refreshPinsLayer();
    }, 120);
  });
  domObserver.observe(document.body, { childList: true, subtree: true });

  // Initial fetch + periodic refresh so comments other reviewers leave
  // appear without requiring a manual page reload.
  function initialPaint() {
    _refreshFromServer().then(() => refreshCommentBadges());
    setInterval(_refreshFromServer, 30000);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialPaint);
  } else {
    initialPaint();
  }
})();
