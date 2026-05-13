// Iframe element-targeting bridge.
//
// Lifted from breton-studio/craft-collab IdeaCarousel iframe shim, with one
// extension: when a clicked element (or its closest ancestor) carries a
// [data-schema] attribute, the schema field name is included in the
// element-click payload. This lets the LLM target the schema field by name
// during in-place regeneration, and opens the door to a future fast-path
// where bounded mutations skip regen entirely and call applyBinding().
//
// Wire-format (host ↔ iframe):
//   Host → iframe : { type: 'code-canvas:edit-mode', active: boolean }
//   Iframe → host : { type: 'code-canvas:element-click',
//                     tagName, textContent, className,
//                     rect: {top, left, width, height},
//                     selector, label, schemaField? }

export const ELEMENT_INTERACTION_MSG = {
  EDIT_MODE: 'code-canvas:edit-mode',
  ELEMENT_CLICK: 'code-canvas:element-click',
  SECTION_HEIGHT: 'code-canvas:section-height',
  // Posted on every mousedown inside the iframe, regardless of edit
  // mode or target. The host uses this to dismiss the comment modal
  // when the user taps anywhere inside the generated section. More
  // reliable than attaching a listener to iframe.contentDocument from
  // the host, which can race with srcDoc reloads / contentDocument
  // identity changes across browsers.
  IFRAME_MOUSEDOWN: 'code-canvas:iframe-mousedown',
  // Host → iframe. Selector of an element to outline persistently (the
  // 2px blue ring that appears on hover, kept visible while a comment
  // modal is anchored to that element). Pass `selector: null` to clear.
  // Independent of edit-mode hover, so the highlight stays even though
  // edit-mode is disabled while the modal is open.
  HIGHLIGHT: 'code-canvas:highlight',
  // Iframe → host. Posted once at the end of the IIFE, after all
  // listeners are attached. The host listens for this and replies with
  // the current edit-mode + highlight state. Eliminates the activation-
  // timing race where host postMessages were arriving before the iframe
  // script's listener was wired up.
  IFRAME_READY: 'code-canvas:iframe-ready',
} as const

export interface ElementClickPayload {
  type: typeof ELEMENT_INTERACTION_MSG.ELEMENT_CLICK
  tagName: string
  textContent: string
  className: string
  rect: { top: number; left: number; width: number; height: number }
  selector: string
  label: string
  schemaField: string | null
  // Click coordinates in iframe-internal viewport space. Used by the
  // host to position the comment modal near the cursor instead of
  // uniformly below the element's bounding rect.
  clickX: number
  clickY: number
}

export const IFRAME_ELEMENT_INTERACTION = `<script>
(function() {
  var editModeActive = false;
  var lastHovered = null;
  var OUTLINE_COLOR = '#0072f0';
  var SKIP_TAGS = {SCRIPT:1, STYLE:1, META:1, LINK:1, HEAD:1, HTML:1, BR:1, HR:1};

  function deriveLabel(el) {
    var tag = el.tagName.toLowerCase();
    if (el.getAttribute('aria-label')) return truncate(el.getAttribute('aria-label'));
    if (tag === 'img') {
      var alt = el.getAttribute('alt');
      if (alt) return truncate(alt);
      var src = el.getAttribute('src') || '';
      var filename = src.split('/').pop().split('?')[0];
      return truncate(filename || 'Image');
    }
    if (tag === 'button' || tag === 'a') return truncate(el.textContent.trim() || tag);
    if (/^h[1-6]$/.test(tag)) return truncate(el.textContent.trim() || 'Heading');
    var text = el.textContent ? el.textContent.trim() : '';
    return truncate(text || tag);
  }

  function truncate(s) {
    if (!s) return '';
    s = s.replace(/\\s+/g, ' ').trim();
    return s.length > 20 ? s.substring(0, 18) + '...' : s;
  }

  function computeSelector(el) {
    // Body and documentElement get short-circuit selectors so the host can
    // resolve them. Without these, the loop produces an empty string and
    // querySelector throws / returns null. Body is the section-level
    // selection target — clicking the section background lets the user
    // annotate the entire generative section.
    if (el === document.body) return 'body';
    if (el === document.documentElement) return 'html';
    var parts = [];
    while (el && el !== document.body && el !== document.documentElement) {
      var tag = el.tagName.toLowerCase();
      if (el.id) { parts.unshift('#' + el.id); break; }
      var parent = el.parentElement;
      if (parent) {
        var siblings = Array.prototype.filter.call(parent.children, function(c) { return c.tagName === el.tagName; });
        if (siblings.length > 1) {
          var idx = siblings.indexOf(el) + 1;
          tag += ':nth-of-type(' + idx + ')';
        }
      }
      parts.unshift(tag);
      el = parent;
    }
    return parts.join(' > ');
  }

  function findInteractiveTarget(target) {
    var el = target;
    if (!el || !el.tagName) el = el.parentElement;
    // Walk up past any SKIP tags (script, style, meta, etc.) but
    // otherwise accept the click target directly. The previous "must
    // be ≥20px wide or tall" gate caused fine-grained targets like
    // images to be skipped when the image failed to load (rendered
    // 0×0 from CORS/404), bubbling the click up to the grid or
    // section wrapper. Removing the size gate means broken images,
    // empty cells, and tight inline elements are all valid
    // annotation targets — matches user intent ("annotate what I
    // clicked").
    while (el && SKIP_TAGS[el.tagName]) {
      el = el.parentElement;
    }
    if (!el) return null;
    if (el === document.documentElement) return document.body;
    return el;
  }

  function deriveSchemaField(el) {
    if (!el || !el.closest) return null;
    var anchor = el.closest('[data-schema]');
    return anchor ? anchor.getAttribute('data-schema') : null;
  }

  function onHover(e) {
    if (!editModeActive) return;
    var el = findInteractiveTarget(e.target);
    if (lastHovered && lastHovered !== el) {
      lastHovered.style.outline = '';
      lastHovered.style.outlineOffset = '';
      lastHovered.style.cursor = '';
    }
    if (el) {
      // Inset outline — drawn INSIDE the element edge so it remains
      // visible when the parent has overflow:hidden (typical for
      // image-grid cells, which would otherwise clip the outset
      // 2px ring).
      el.style.outline = '2px solid ' + OUTLINE_COLOR;
      el.style.outlineOffset = '-2px';
      el.style.cursor = 'pointer';
      lastHovered = el;
    } else {
      lastHovered = null;
    }
  }

  function onLeave(e) {
    if (!editModeActive) return;
    var el = findInteractiveTarget(e.target);
    if (el) {
      el.style.outline = '';
      el.style.outlineOffset = '';
      el.style.cursor = '';
    }
    if (lastHovered === el) lastHovered = null;
  }

  // Element-targeting fires on MOUSEDOWN (capture phase) so it runs
  // before any inner script can preventDefault/stopPropagation. Some
  // LLM-generated sections use THREE.js OrbitControls / canvas-level
  // handlers that swallow click, but capture-phase mousedown on the
  // document fires before any element-level listener regardless.
  function onMouseDownAnnotate(e) {
    if (!editModeActive) return;
    var el = findInteractiveTarget(e.target);
    if (!el) {
      try { console.log('[code-canvas] no interactive target for', e.target); } catch (_) {}
      return;
    }
    var rect = el.getBoundingClientRect();
    var selector = computeSelector(el);
    try { console.log('[code-canvas] element-click posted', el.tagName, selector); } catch (_) {}
    parent.postMessage({
      type: 'code-canvas:element-click',
      tagName: el.tagName.toLowerCase(),
      textContent: (el.textContent || '').trim().substring(0, 60),
      className: typeof el.className === 'string' ? el.className : '',
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
      selector: selector,
      label: deriveLabel(el),
      schemaField: deriveSchemaField(el),
      clickX: e.clientX,
      clickY: e.clientY,
    }, '*');
  }

  // Eat the subsequent click so the section's own behavior (link
  // navigation, form submit, button-bound side effects) doesn't
  // execute on top of annotation. Doesn't post anything itself —
  // mousedown handler already did.
  //
  // Anchor / form clicks are ALWAYS swallowed regardless of editMode,
  // because the preview iframe is non-interactive surface — letting an
  // <a href> navigate the iframe to a blank page is never desired
  // (this would also fire while a comment modal is open with editMode
  // off, where the original guard wouldn't catch it).
  function onClick(e) {
    var target = e.target;
    var navAnchor = target && target.closest && target.closest('a[href], form, button[type="submit"]');
    if (navAnchor) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (!editModeActive) return;
    var el = findInteractiveTarget(target);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function activate() {
    editModeActive = true;
    try { console.log('[code-canvas] activate (editMode=true)'); } catch (_) {}
    if (document.body) document.body.style.cursor = 'crosshair';
  }

  function deactivate() {
    editModeActive = false;
    try { console.log('[code-canvas] deactivate (editMode=false)'); } catch (_) {}
    if (document.body) document.body.style.cursor = '';
    if (lastHovered) {
      lastHovered.style.outline = '';
      lastHovered.style.outlineOffset = '';
      lastHovered.style.cursor = '';
      lastHovered = null;
    }
  }

  document.addEventListener('mouseover', onHover, true);
  document.addEventListener('mouseout', onLeave, true);
  document.addEventListener('click', onClick, true);

  // Single capture-phase mousedown listener does double duty:
  //   1. Always notifies the host of the mousedown (modal-dismiss path).
  //   2. If edit mode is active, also posts the element-click payload
  //      so the comment modal can open. Mousedown beats click to the
  //      event chain, so this works even if iframe content scripts
  //      preventDefault/stopPropagation on click.
  document.addEventListener('mousedown', function(e) {
    try { console.log('[code-canvas] mousedown', e.target && e.target.tagName, 'editMode=', editModeActive); } catch (_) {}
    parent.postMessage({ type: 'code-canvas:iframe-mousedown' }, '*');
    onMouseDownAnnotate(e);
  }, true);

  // Persistent highlight — outlines the specified selector even while
  // edit-mode is off (i.e. while the comment modal is open and hover
  // outlines are suppressed). Set to null to clear.
  var highlightedEl = null;
  function applyHighlight(selector) {
    if (highlightedEl) {
      highlightedEl.style.outline = '';
      highlightedEl.style.outlineOffset = '';
      highlightedEl = null;
    }
    if (!selector) return;
    try {
      var el = document.querySelector(selector);
      if (el) {
        el.style.outline = '2px solid ' + OUTLINE_COLOR;
        el.style.outlineOffset = '-2px';
        highlightedEl = el;
      }
    } catch (e) { /* invalid selector */ }
  }

  window.addEventListener('message', function(e) {
    if (!e.data || !e.data.type) return;
    if (e.data.type === 'code-canvas:edit-mode') {
      if (e.data.active) activate(); else deactivate();
    } else if (e.data.type === 'code-canvas:highlight') {
      applyHighlight(e.data.selector || null);
    }
  });

  // Section-height reporter. Sections frequently use min-height:100vh,
  // which means measuring section.getBoundingClientRect() from the host
  // returns max(intrinsic, iframe-viewport-height) — gets clamped to the
  // current iframe size and prevents the gap from sizing to a section's
  // true natural height. Workaround: temporarily zero the section's
  // min-height, read scrollHeight (intrinsic), restore. Post the result
  // back to the parent so it can size the gap div precisely.
  function reportHeight() {
    var sections = document.querySelectorAll('section');
    var maxHeight = 0;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      // Resolve the section's designed min-height in px BEFORE zeroing.
      // When the LLM uses min-height:100vh as a layout primitive — e.g.,
      // a hero with bottom-pinned decorations via flex space-between or
      // absolute bottom:0 — collapsing the section to its intrinsic flow
      // height strips those decorations off-screen. Taking the max of
      // (intrinsic, computed min-height) respects designed-for-viewport
      // sections while still catching overflow content (intrinsic > min).
      var computedMinH = parseFloat(window.getComputedStyle(s).minHeight) || 0;
      var origMinHeight = s.style.minHeight;
      s.style.minHeight = '0';
      var intrinsicH = Math.max(s.scrollHeight, s.getBoundingClientRect().height);
      s.style.minHeight = origMinHeight;
      var h = Math.max(intrinsicH, computedMinH);
      if (h > maxHeight) maxHeight = h;
    }
    if (maxHeight === 0) {
      maxHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
    }
    if (maxHeight > 10 && maxHeight < 20000) {
      parent.postMessage({ type: 'code-canvas:section-height', height: Math.ceil(maxHeight) }, '*');
    }
  }

  // Fire on load + a few delayed re-measures to catch images/fonts
  // settling after first paint.
  if (document.readyState === 'complete') {
    reportHeight();
  } else {
    window.addEventListener('load', reportHeight);
  }
  setTimeout(reportHeight, 80);
  setTimeout(reportHeight, 240);
  setTimeout(reportHeight, 600);
  setTimeout(reportHeight, 1500);

  // Ready handshake — fires AFTER all listeners are attached. The host
  // listens for this and replies with current edit-mode + highlight
  // state, so activation can never lose the race against IIFE startup.
  try {
    console.log('[code-canvas] iframe-ready');
    parent.postMessage({ type: 'code-canvas:iframe-ready' }, '*');
  } catch (_) {}
})();
<\/script>`
