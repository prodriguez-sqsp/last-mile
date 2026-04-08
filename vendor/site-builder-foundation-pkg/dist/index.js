import { jsxs as g, jsx as r, Fragment as ie } from "react/jsx-runtime";
import sr, { useState as k, useRef as F, useEffect as H, useCallback as C, useMemo as _, memo as A, useLayoutEffect as bn, createContext as vn, Children as lr, useContext as yn } from "react";
import { createPortal as Je } from "react-dom";
function cr({
  expanded: e = !1,
  size: t = 16,
  color: n = "var(--rosetta-fg-muted)"
}) {
  const o = "0.28s cubic-bezier(0.22, 1, 0.36, 1)";
  return /* @__PURE__ */ g(
    "svg",
    {
      width: t,
      height: t,
      viewBox: "0 0 24 24",
      fill: n,
      xmlns: "http://www.w3.org/2000/svg",
      children: [
        /* @__PURE__ */ r(
          "rect",
          {
            x: 3,
            y: 4,
            width: e ? 0 : 5,
            height: 2,
            style: { transition: `width ${o}` }
          }
        ),
        /* @__PURE__ */ r(
          "rect",
          {
            x: 3,
            y: 11,
            width: e ? 0 : 5,
            height: 2,
            style: { transition: `width ${o}` }
          }
        ),
        /* @__PURE__ */ r(
          "rect",
          {
            x: 3,
            y: 18,
            width: e ? 0 : 18,
            height: 2,
            style: { transition: `width ${o}` }
          }
        ),
        /* @__PURE__ */ r(
          "g",
          {
            style: {
              transformOrigin: "15.5px 8.5px",
              transform: e ? "translate(-4px, 2.5px) scale(1.4)" : "translate(0, 0) scale(1)",
              transition: `transform ${o}`
            },
            children: /* @__PURE__ */ r(
              "path",
              {
                d: "M15.5 5C13.567 5 12 6.567 12 8.5C12 10.433 13.567 12 15.5 12C17.433 12 19 10.433 19 8.5C19 6.567 17.433 5 15.5 5ZM10 8.5C10 5.46243 12.4624 3 15.5 3C18.5376 3 21 5.46243 21 8.5C21 9.6575 20.6424 10.7315 20.0317 11.6175L22.7071 14.2929L21.2929 15.7071L18.6175 13.0317C17.7315 13.6424 16.6575 14 15.5 14C12.4624 14 10 11.5376 10 8.5Z",
                fillRule: "evenodd",
                clipRule: "evenodd",
                style: {
                  // Counter-scale the stroke to keep it constant when scaled up
                  // Since we use fill (not stroke), the path weight is baked in —
                  // the 1.65× scale will thicken it. To compensate, we set
                  // vector-effect on the fill boundary. For filled paths this is
                  // inherent, so we accept the slight thickening at this small size.
                }
              }
            )
          }
        )
      ]
    }
  );
}
function dr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 22 18",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ g("g", { id: "Icon", children: [
        /* @__PURE__ */ r("path", { d: "M14.55 0L9.55001 18H7.45001L12.45 0H14.55Z", fill: "currentColor" }),
        /* @__PURE__ */ r(
          "path",
          {
            fillRule: "evenodd",
            clipRule: "evenodd",
            d: "M6 4.16795V6.57165L2.35748 9L6 11.4283V13.832L0 9.83205V8.16795L6 4.16795Z",
            fill: "currentColor"
          }
        ),
        /* @__PURE__ */ r(
          "path",
          {
            fillRule: "evenodd",
            clipRule: "evenodd",
            d: "M16 4.16795V6.57165L19.6425 9L16 11.4283V13.832L22 9.83205V8.16795L16 4.16795Z",
            fill: "currentColor"
          }
        )
      ] })
    }
  );
}
function xn(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18.5 18.5",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M18.5 5L5 18.5H0V13.5L13.5 0L18.5 5ZM10.677 5.6514L2 14.3284V16.5H4.17157L12.8486 7.82297L10.677 5.6514ZM14.2628 6.40876L15.6716 5L13.5 2.82843L12.0912 4.23718L14.2628 6.40876Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function ur(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 17.6777 17.6777",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M10.6066 0L9.19239 1.41421L9.8995 2.12132L3.53553 7.07107L2.12132 5.65685L0.707107 7.07107L4.94975 11.3137L0 16.2635V17.6777H1.41421L6.36396 12.7279L10.6066 16.9706L12.0208 15.5563L10.6066 14.1421L15.5563 7.77817L16.2635 8.48528L17.6777 7.07107L10.6066 0ZM14.1421 6.36396L11.3137 3.53553L11.2257 3.62358L4.96075 8.49629L9.18138 12.7169L14.0541 6.45201L14.1421 6.36396Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function pr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18 14",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ g("g", { id: "Icon", children: [
        /* @__PURE__ */ r("path", { d: "M18 0H0V2H18V0Z", fill: "currentColor" }),
        /* @__PURE__ */ r(
          "path",
          {
            d: "M8 14V7.32838L5 10.3284V7.49995L8.99995 3.5L13 7.50004V10.3285L10 7.32847V14H8Z",
            fill: "currentColor"
          }
        )
      ] })
    }
  );
}
function hr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18 18",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M0 14V0H14V4H18V18H4V14H0ZM2 2H12V12H2V2ZM6 14V16H16V6H14V14H6Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function mr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18.4102 15",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          d: "M3.82838 4L7.82838 0H4.99995L0 4.99995L5.00005 10H7.82847L3.82847 6H12.9102C14.8432 6 16.4102 7.567 16.4102 9.5C16.4102 11.433 14.8432 13 12.9102 13H9.41016V15H12.9102C15.9477 15 18.4102 12.5376 18.4102 9.5C18.4102 6.46243 15.9477 4 12.9102 4H3.82838Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function fr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18.4102 15",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          d: "M14.5818 4L10.5818 0H13.4102L18.4102 4.99995L13.4101 10H10.5817L14.5817 6H5.5C3.567 6 2 7.567 2 9.5C2 11.433 3.567 13 5.5 13H9V15H5.5C2.46243 15 0 12.5376 0 9.5C0 6.46243 2.46243 4 5.5 4H14.5818Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function gr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 18 17",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M0 0H18V13H10V15H13V17H5V15H8V13H0V0ZM2 2V11H16V2H2Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function br(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 12 20",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ g("g", { id: "Icon", children: [
        /* @__PURE__ */ r("path", { d: "M9 15H3V17H9V15Z", fill: "currentColor" }),
        /* @__PURE__ */ r(
          "path",
          {
            fillRule: "evenodd",
            clipRule: "evenodd",
            d: "M9 0H3C1.34315 0 0 1.34315 0 3V17C0 18.6569 1.34315 20 3 20H9C10.6569 20 12 18.6569 12 17V3C12 1.34315 10.6569 0 9 0ZM2 3C2 2.44772 2.44772 2 3 2H9C9.55228 2 10 2.44772 10 3V17C10 17.5523 9.55228 18 9 18H3C2.44772 18 2 17.5523 2 17V3Z",
            fill: "currentColor"
          }
        )
      ] })
    }
  );
}
function vr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 20.682 20.682",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M19.8713 0.810659C18.7904 -0.270222 17.038 -0.270218 15.9571 0.810661L12.4142 4.35355L9.91421 1.85355L0 11.7678L8.91421 20.682L18.8284 10.7678L16.3284 8.26777L19.8713 4.72487C20.9522 3.64399 20.9522 1.89154 19.8713 0.810659ZM17.3713 2.22487C17.6712 1.92504 18.1573 1.92504 18.4571 2.22487C18.7569 2.52471 18.7569 3.01083 18.4571 3.31066L13.5 8.26777L16 10.7678L14.9142 11.8536L8.82842 5.76777L9.91421 4.68198L12.4142 7.18198L17.3713 2.22487ZM7.41421 7.18198L2.82843 11.7678L3.91422 12.8536L7.2071 9.56067L8.62132 10.9749L5.32843 14.2678L6.41422 15.3536L9.70711 12.0607L11.1213 13.4749L7.82843 16.7678L8.91421 17.8536L13.5 13.2678L7.41421 7.18198Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function Pc(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 10 7.5",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          d: "M1.09278e-07 0L0 2.5L5 7.5L10 2.5V4.37114e-07L5 5L1.09278e-07 0Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function yr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 14 14",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          d: "M10 10.5V11.5L7.5 14H6.5L4 11.5V10.5L6.5 8H7.5L10 10.5ZM6 6.5V7.5L3.5 10H2.5L0 7.5V6.5L2.5 4H3.5L6 6.5ZM14 6.5V7.5L11.5 10H10.5L8 7.5V6.5L10.5 4H11.5L14 6.5ZM10 2.5V3.5L7.5 6H6.5L4 3.5V2.5L6.5 0H7.5L10 2.5Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function St(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 16 16",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          d: "M9 0H7V7H0V9H7V16H9V9H16V7H9V0Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function zc(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 12.0293 12.0293",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          id: "Icon",
          fillRule: "evenodd",
          clipRule: "evenodd",
          d: "M5 0C7.76142 0 10 2.23858 10 5C10 6.11012 9.63748 7.13519 9.02539 7.96484L12.0293 10.9688L10.9688 12.0293L7.96484 9.02539C7.13519 9.63748 6.11012 10 5 10C2.23858 10 0 7.76142 0 5C0 2.23858 2.23858 0 5 0ZM5 1.5C3.067 1.5 1.5 3.067 1.5 5C1.5 6.933 3.067 8.5 5 8.5C6.933 8.5 8.5 6.933 8.5 5C8.5 3.067 6.933 1.5 5 1.5Z",
          fill: "currentColor"
        }
      )
    }
  );
}
const ze = 11, xr = {
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: 14,
  fontWeight: 500,
  lineHeight: "22px"
}, Tt = {
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: 14,
  fontWeight: 400,
  lineHeight: "22px"
}, wr = {
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: 12,
  fontWeight: 400,
  lineHeight: "16px"
}, kr = {
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: 12,
  fontWeight: 500,
  lineHeight: "22px",
  letterSpacing: 0.5
}, _r = "/assets/block-icons", Bt = [
  {
    label: "Essentials",
    blocks: [
      { name: "Text", icon: "text" },
      { name: "Image", icon: "image" },
      { name: "Button", icon: "button" },
      { name: "Gallery", icon: "gallery" },
      { name: "Video", icon: "video" },
      { name: "Form", icon: "form" },
      { name: "Accordion", icon: "accordion" },
      { name: "Shape", icon: "shape" },
      { name: "Scrolling", icon: "scrolling" },
      { name: "Line", icon: "line" }
    ]
  },
  {
    label: "Sell",
    blocks: [
      { name: "Product", icon: "product" },
      { name: "Pricing Plan", icon: "pricing" },
      { name: "Donation", icon: "donation" },
      { name: "Scheduling", icon: "scheduling" }
    ]
  },
  {
    label: "Display",
    blocks: [
      { name: "Summary", icon: "summary" },
      { name: "Newsletter", icon: "newsletter" },
      { name: "Quote", icon: "quote" },
      { name: "Audio", icon: "audio" },
      { name: "Calendar", icon: "calendar" },
      { name: "Map", icon: "map" },
      { name: "Menu", icon: "menu" },
      { name: "Chart", icon: "chart" }
    ]
  },
  {
    label: "Code",
    blocks: [
      { name: "Code", icon: "code" },
      { name: "Markdown", icon: "markdown" },
      { name: "Embed", icon: "embed" }
    ]
  },
  {
    label: "Links",
    blocks: [
      { name: "Social Links", icon: "social-links" },
      { name: "Search Field", icon: "search" },
      { name: "Page Link", icon: "link" },
      { name: "Tag Cloud", icon: "tag-cloud" },
      { name: "RSS", icon: "rss" },
      { name: "Archive", icon: "archive" },
      { name: "Instagram", icon: "instagram" },
      { name: "Tock", icon: "tock" },
      { name: "SoundCloud", icon: "soundcloud" },
      { name: "Flickr", icon: "flickr" },
      { name: "OpenTable", icon: "opentable" },
      { name: "Zola", icon: "zola" },
      { name: "Bandsintown", icon: "bandsintown" }
    ]
  }
];
function Fr({ onSelect: e, onClose: t, blockIconBasePath: n = _r }) {
  const [o, a] = k(""), i = F(null), c = F(null);
  H(() => {
    const l = setTimeout(() => {
      var p;
      return (p = i.current) == null ? void 0 : p.focus();
    }, 50);
    return () => clearTimeout(l);
  }, []), H(() => {
    function l(p) {
      c.current && !c.current.contains(p.target) && t();
    }
    return document.addEventListener("mousedown", l), () => document.removeEventListener("mousedown", l);
  }, [t]);
  const s = o ? Bt.map((l) => ({
    ...l,
    blocks: l.blocks.filter((p) => p.name.toLowerCase().includes(o.toLowerCase()))
  })).filter((l) => l.blocks.length > 0) : Bt;
  return /* @__PURE__ */ g(
    "div",
    {
      ref: c,
      className: "block-picker-enter",
      style: {
        width: 320,
        background: "var(--rosetta-bg-base)",
        borderRadius: ze,
        boxShadow: "var(--shadows-200)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column"
      },
      onClick: (l) => l.stopPropagation(),
      children: [
        /* @__PURE__ */ g("div", { style: {
          height: 50,
          display: "flex",
          alignItems: "center",
          gap: ze,
          padding: "0 12px",
          borderBottom: "1px solid var(--rosetta-border-default)",
          flexShrink: 0
        }, children: [
          /* @__PURE__ */ r("div", { style: { width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }, children: /* @__PURE__ */ r(cr, { expanded: !0, size: 16, color: "var(--rosetta-fg-muted)" }) }),
          /* @__PURE__ */ r(
            "input",
            {
              ref: i,
              type: "text",
              placeholder: "Search blocks",
              value: o,
              onChange: (l) => a(l.target.value),
              onKeyDown: (l) => {
                l.key === "Escape" && t();
              },
              style: {
                ...Tt,
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                padding: 0,
                color: o ? "var(--rosetta-fg-default)" : "#6E6E6E",
                minWidth: 0
              }
            }
          )
        ] }),
        /* @__PURE__ */ g("div", { style: {
          overflow: "auto",
          maxHeight: "min(480px, calc(100vh - 200px))",
          padding: `${ze}px`
        }, children: [
          s.length === 0 && /* @__PURE__ */ g("p", { style: {
            ...Tt,
            color: "var(--rosetta-fg-muted)",
            padding: `${ze}px 0`,
            textAlign: "center"
          }, children: [
            'No blocks matching "',
            o,
            '"'
          ] }),
          s.map((l, p) => /* @__PURE__ */ g("div", { style: { marginTop: p > 0 ? 16 : 0 }, children: [
            /* @__PURE__ */ r("p", { style: {
              ...xr,
              color: "var(--rosetta-fg-default)",
              marginBottom: 6
            }, children: l.label }),
            /* @__PURE__ */ r("div", { style: {
              display: "flex",
              flexWrap: "wrap",
              gap: 6
            }, children: l.blocks.map((d) => /* @__PURE__ */ r(Cr, { block: d, onSelect: e, blockIconBasePath: n }, d.name)) })
          ] }, l.label))
        ] })
      ]
    }
  );
}
function Cr({ block: e, onSelect: t, blockIconBasePath: n }) {
  return /* @__PURE__ */ g(
    "button",
    {
      onClick: () => t(e.name),
      style: {
        // Spec: 146px wide, 44px tall, #F9F9F9 bg, 6px radius
        width: "calc(50% - 3px)",
        height: 44,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        padding: "0 11px",
        gap: ze,
        background: "var(--rosetta-bg-inset)",
        border: "none",
        borderRadius: 6,
        cursor: "pointer",
        overflow: "hidden",
        textAlign: "left"
      },
      onMouseEnter: (o) => o.currentTarget.style.background = "var(--rosetta-bg-default)",
      onMouseLeave: (o) => o.currentTarget.style.background = "var(--rosetta-bg-inset)",
      children: [
        /* @__PURE__ */ r("div", { style: {
          width: 16,
          height: 16,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "visible"
        }, children: /* @__PURE__ */ r(
          "img",
          {
            src: `${n}/${e.icon}.svg`,
            alt: "",
            style: {
              maxWidth: 16,
              maxHeight: 16,
              display: "block"
            }
          }
        ) }),
        /* @__PURE__ */ r("span", { style: {
          ...wr,
          color: "var(--rosetta-fg-default)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap"
        }, children: e.name })
      ]
    }
  );
}
function Sr({ onAddBlock: e }) {
  const [t, n] = k(!1), [o, a] = k(0), i = F(null), c = C((s) => {
    const l = i.current;
    if (!l) return;
    const p = l.getBoundingClientRect(), d = ((s.clientX - p.left) / p.width - 0.5) * 2;
    a(d * 3);
  }, []);
  return /* @__PURE__ */ r(
    "div",
    {
      ref: i,
      onMouseMove: c,
      onMouseLeave: () => {
        n(!1), a(0);
      },
      style: {
        display: "flex",
        alignItems: "center"
      },
      children: /* @__PURE__ */ g(
        "button",
        {
          onClick: e,
          onMouseEnter: () => n(!0),
          onMouseLeave: () => n(!1),
          style: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 40,
            padding: "0 20px",
            background: "#FAFAFA",
            border: "1px solid #E7E7E7",
            borderRadius: 11,
            boxShadow: "0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)",
            cursor: "pointer",
            overflow: "hidden",
            transform: `translateX(${o}px)`,
            transition: "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)"
          },
          children: [
            /* @__PURE__ */ r("div", { style: {
              position: "absolute",
              inset: 3,
              borderRadius: 8,
              background: "rgba(0,0,0,0.05)",
              opacity: t ? 1 : 0,
              transition: "opacity 0.15s ease",
              pointerEvents: "none"
            } }),
            /* @__PURE__ */ r("div", { style: { position: "relative", width: 14, height: 14, marginRight: 10, color: "#0E0E0E" }, children: /* @__PURE__ */ r(St, {}) }),
            /* @__PURE__ */ r("span", { style: {
              position: "relative",
              fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
              fontWeight: 600,
              fontSize: 12,
              lineHeight: "22px",
              letterSpacing: 0.5,
              textTransform: "uppercase",
              color: "#0E0E0E",
              whiteSpace: "nowrap"
            }, children: "Add Block" })
          ]
        }
      )
    }
  );
}
function Rr({ onClick: e }) {
  const [t, n] = k(!1);
  return /* @__PURE__ */ g(
    "button",
    {
      onClick: e,
      onMouseEnter: () => n(!0),
      onMouseLeave: () => n(!1),
      style: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: ze,
        padding: "11px 22px 11px 16px",
        background: "var(--rosetta-bg-base)",
        border: "none",
        borderRadius: 8,
        boxShadow: "var(--shadows-100)",
        cursor: "pointer"
      },
      children: [
        t && /* @__PURE__ */ r("div", { style: {
          position: "absolute",
          inset: 4,
          background: "var(--rosetta-bg-default)",
          borderRadius: 6
        } }),
        /* @__PURE__ */ r("div", { style: {
          width: 22,
          height: 22,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 1
        }, children: /* @__PURE__ */ r(xn, { style: { width: 16, height: 16, display: "block" } }) }),
        /* @__PURE__ */ r("span", { style: {
          ...kr,
          textTransform: "uppercase",
          color: "var(--rosetta-fg-default)",
          whiteSpace: "nowrap",
          position: "relative",
          top: 1,
          zIndex: 1
        }, children: "Edit Site Header" })
      ]
    }
  );
}
const Lr = "#0072f0", vt = 3, Ht = 11;
function jc({
  sectionId: e,
  sectionLabel: t,
  children: n,
  onBlockPicked: o,
  disabled: a = !1,
  style: i
}) {
  const [c, s] = k(!1), [l, p] = k(!1), [d, h] = k(!1), b = F(null), f = C(() => {
    a || (s(!0), h(!1));
  }, [a]), u = C(() => {
    l || (s(!1), h(!1));
  }, [l]), m = C(() => {
    p(!0), h(!1);
  }, []), w = C(() => {
    if (p(!1), h(!0), b.current) {
      const L = b.current.getBoundingClientRect(), T = x.current;
      T && (T.x < L.left || T.x > L.right || T.y < L.top || T.y > L.bottom) && s(!1);
    }
  }, []), S = C((L) => {
    p(!1), s(!1), o(e, L);
  }, [e, o]), x = F(null), v = C((L) => {
    x.current = { x: L.clientX, y: L.clientY };
  }, []), E = (c || l) && !a, M = F(null);
  return H(() => {
    if (!E) return;
    const L = b.current, T = M.current;
    if (!L || !T) return;
    let $ = L.parentElement;
    for (; $; ) {
      const { overflow: I, overflowY: W } = getComputedStyle($);
      if (I === "auto" || I === "scroll" || W === "auto" || W === "scroll") break;
      $ = $.parentElement;
    }
    const O = $ || window, N = () => {
      const I = L.getBoundingClientRect(), Y = I.height * 0.1, V = I.bottom - 16 - 40;
      V < Y ? T.style.opacity = `${Math.max(0, V / Y)}` : T.style.opacity = "1";
    };
    return O.addEventListener("scroll", N, { passive: !0 }), N(), () => O.removeEventListener("scroll", N);
  }, [E]), /* @__PURE__ */ g(
    "div",
    {
      ref: b,
      onMouseEnter: f,
      onMouseLeave: u,
      onMouseMove: v,
      style: {
        position: "relative",
        ...i
      },
      children: [
        n,
        /* @__PURE__ */ r(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              border: `${vt}px solid ${E ? Lr : "transparent"}`,
              zIndex: 101,
              pointerEvents: "none",
              transition: "border-color 0.15s ease"
            }
          }
        ),
        E && /* @__PURE__ */ r(
          "div",
          {
            style: {
              position: "absolute",
              top: 0,
              left: vt + Ht,
              bottom: 0,
              zIndex: 102,
              pointerEvents: "none",
              paddingTop: vt + Ht
            },
            children: /* @__PURE__ */ g(
              "div",
              {
                ref: M,
                style: {
                  position: "sticky",
                  top: 16,
                  pointerEvents: "auto",
                  transition: "opacity 0.15s ease"
                },
                children: [
                  /* @__PURE__ */ r(
                    "div",
                    {
                      className: d ? "add-block-return" : l ? "" : "add-block-enter",
                      style: {
                        opacity: l ? 0 : 1,
                        pointerEvents: l ? "none" : "auto",
                        transition: "opacity 200ms ease",
                        position: l ? "absolute" : "relative"
                      },
                      children: /* @__PURE__ */ r(
                        Sr,
                        {
                          onAddBlock: m
                        }
                      )
                    }
                  ),
                  l && /* @__PURE__ */ r(
                    Fr,
                    {
                      onSelect: S,
                      onClose: w
                    }
                  )
                ]
              }
            )
          }
        )
      ]
    }
  );
}
function Wc({
  children: e,
  disabled: t = !1,
  style: n
}) {
  const [o, a] = k(!1), i = C(() => {
    t || a(!0);
  }, [t]), c = C(() => {
    a(!1);
  }, []), s = o && !t;
  return /* @__PURE__ */ g(
    "div",
    {
      onMouseEnter: i,
      onMouseLeave: c,
      style: {
        position: "relative",
        ...n
      },
      children: [
        e,
        s && /* @__PURE__ */ r(
          "div",
          {
            className: "header-scrim-enter",
            style: {
              position: "absolute",
              inset: 0,
              background: "rgba(0, 0, 0, 0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 101
            },
            children: /* @__PURE__ */ r("div", { className: "header-btn-enter", children: /* @__PURE__ */ r(Rr, { onClick: (l) => {
              const p = l.clientX, d = l.clientY;
              for (let h = 0; h < 14; h++) {
                const b = document.createElement("div");
                b.style.cssText = `position:fixed;width:6px;height:6px;pointer-events:none;z-index:99999;background:#0E0E0E;left:${p}px;top:${d}px;`;
                const f = Math.random() * Math.PI * 2, u = 60 + Math.random() * 100;
                b.animate([
                  { transform: "translate(0,0) scale(1)", opacity: 1 },
                  { transform: `translate(${Math.cos(f) * u}px,${Math.sin(f) * u}px) scale(0)`, opacity: 0 }
                ], { duration: 500 + Math.random() * 300, easing: "cubic-bezier(0,0.5,0.5,1)", fill: "forwards" }), document.body.appendChild(b), setTimeout(() => b.remove(), 900);
              }
            } }) })
          }
        )
      ]
    }
  );
}
const We = 8;
function wn({
  text: e,
  anchorRef: t,
  visible: n
}) {
  const o = F(null), [a, i] = k(null);
  return H(() => {
    if (!n || !t.current) {
      i(null);
      return;
    }
    i({ top: -9999, left: -9999 });
    const c = requestAnimationFrame(() => {
      if (!t.current || !o.current) return;
      const s = t.current.getBoundingClientRect(), l = o.current.getBoundingClientRect(), p = window.innerWidth;
      let d = s.left + s.width / 2 - l.width / 2;
      const h = window.innerHeight;
      let b = s.bottom + 6;
      b + l.height > h - We && (b = s.top - l.height - 6), d < We && (d = We), d + l.width > p - We && (d = p - We - l.width), i({ top: b, left: d });
    });
    return () => cancelAnimationFrame(c);
  }, [n, t]), n ? Je(
    /* @__PURE__ */ r(
      "div",
      {
        ref: o,
        style: {
          position: "fixed",
          top: (a == null ? void 0 : a.top) ?? -9999,
          left: (a == null ? void 0 : a.left) ?? -9999,
          background: "#0E0E0E",
          color: "#fff",
          fontSize: 14,
          fontWeight: 400,
          fontFamily: "Clarkson, Helvetica, sans-serif",
          lineHeight: "22px",
          padding: "6px 11px",
          borderRadius: 0,
          whiteSpace: "nowrap",
          boxShadow: "0px 0px 1px 0px rgba(0,0,0,0.08), 0px 8px 32px 0px rgba(0,0,0,0.12)",
          zIndex: 1e4,
          pointerEvents: "none"
        },
        children: e
      }
    ),
    document.body
  ) : null;
}
function kn(e = 600) {
  const t = F(null), [n, o] = k(!1), [a, i] = k(!1), c = F(null), s = C(() => {
    o(!0), c.current = setTimeout(() => i(!0), e);
  }, [e]), l = C(() => {
    o(!1), i(!1), c.current && (clearTimeout(c.current), c.current = null);
  }, []);
  return H(() => () => {
    c.current && clearTimeout(c.current);
  }, []), { ref: t, hovered: n, showTooltip: a, onMouseEnter: s, onMouseLeave: l };
}
const $t = {
  background: "var(--rosetta-bg-base)",
  borderRadius: 11,
  height: 44,
  display: "flex",
  alignItems: "center",
  padding: "0 4px",
  boxShadow: "var(--shadows-200)"
};
function Uc({
  onOpenIDE: e,
  onOpenDesignPanel: t,
  onDelete: n,
  isExiting: o
}) {
  return /* @__PURE__ */ g("div", { className: o ? "annotation-exit" : "annotation-enter", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
    /* @__PURE__ */ r("div", { style: $t, children: /* @__PURE__ */ r(Re, { onClick: e, title: "Open code editor", children: /* @__PURE__ */ r(dr, { style: { width: 22, height: 18 } }) }) }),
    /* @__PURE__ */ g("div", { style: { ...$t, gap: 4 }, children: [
      /* @__PURE__ */ r(Re, { onClick: t, title: "Edit", children: /* @__PURE__ */ r(xn, { style: { width: 18.5, height: 18.5 } }) }),
      /* @__PURE__ */ r(Ot, {}),
      /* @__PURE__ */ r(Re, { title: "Pin", children: /* @__PURE__ */ r(ur, { style: { width: 17.7, height: 17.7 } }) }),
      /* @__PURE__ */ r(Re, { title: "Align top", children: /* @__PURE__ */ r(pr, { style: { width: 18, height: 14 } }) }),
      /* @__PURE__ */ r(Re, { title: "Move forward", children: /* @__PURE__ */ r(Er, {}) }),
      /* @__PURE__ */ r(Re, { title: "Move backward", children: /* @__PURE__ */ r(Mr, {}) }),
      /* @__PURE__ */ r(Ot, {}),
      /* @__PURE__ */ r(Re, { title: "Duplicate", children: /* @__PURE__ */ r(hr, { style: { width: 18, height: 18 } }) }),
      /* @__PURE__ */ r(Re, { onClick: n, title: "Delete", danger: !0, children: /* @__PURE__ */ r(Ir, {}) })
    ] })
  ] });
}
function Re({
  children: e,
  onClick: t,
  title: n,
  danger: o
}) {
  const { ref: a, hovered: i, showTooltip: c, onMouseEnter: s, onMouseLeave: l } = kn();
  return /* @__PURE__ */ g(
    "button",
    {
      ref: a,
      onClick: t,
      onMouseEnter: s,
      onMouseLeave: l,
      style: {
        position: "relative",
        width: 36,
        height: 44,
        background: "transparent",
        border: "none",
        cursor: t ? "pointer" : "default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        color: o ? "var(--rosetta-fg-danger)" : "var(--rosetta-fg-default)"
      },
      children: [
        i && /* @__PURE__ */ r("div", { style: {
          position: "absolute",
          top: 4,
          left: 0,
          width: 36,
          height: 36,
          background: o ? "var(--rosetta-bg-danger-default)" : "var(--rosetta-bg-default)",
          borderRadius: 6
        } }),
        /* @__PURE__ */ r("div", { style: { position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center" }, children: e }),
        n && /* @__PURE__ */ r(wn, { text: n, anchorRef: a, visible: c })
      ]
    }
  );
}
function Ot() {
  return /* @__PURE__ */ r("div", { style: { width: 1, height: 20, background: "var(--rosetta-border-default)", flexShrink: 0 } });
}
function Er() {
  return /* @__PURE__ */ g("svg", { width: "22", height: "22", viewBox: "0 0 22 22", fill: "none", children: [
    /* @__PURE__ */ r("rect", { x: "7", y: "7", width: "13", height: "13", stroke: "currentColor", strokeWidth: "1.5", strokeDasharray: "3 2" }),
    /* @__PURE__ */ r("rect", { x: "2", y: "2", width: "13", height: "13", fill: "var(--rosetta-bg-base, white)", stroke: "currentColor", strokeWidth: "1.5" })
  ] });
}
function Mr() {
  return /* @__PURE__ */ g("svg", { width: "22", height: "22", viewBox: "0 0 22 22", fill: "none", children: [
    /* @__PURE__ */ r("rect", { x: "7", y: "7", width: "13", height: "13", fill: "var(--rosetta-bg-base, white)", stroke: "currentColor", strokeWidth: "1.5" }),
    /* @__PURE__ */ r("rect", { x: "2", y: "2", width: "13", height: "13", fill: "var(--rosetta-bg-base, white)", stroke: "currentColor", strokeWidth: "1.5", strokeDasharray: "3 2" })
  ] });
}
function Ir() {
  return /* @__PURE__ */ g("svg", { width: "22", height: "22", viewBox: "0 0 18 18", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ r("path", { d: "M3 5h12" }),
    /* @__PURE__ */ r("path", { d: "M7 5V3.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V5" }),
    /* @__PURE__ */ r("path", { d: "M4.5 5l.5 9.5a1 1 0 0 0 1 .5h6a1 1 0 0 0 1-.5L14 5" }),
    /* @__PURE__ */ r("path", { d: "M7.5 8v4.5" }),
    /* @__PURE__ */ r("path", { d: "M10.5 8v4.5" })
  ] });
}
const dt = 12, Mt = 33, $e = 16, ut = 33, Nr = 3;
function It(e) {
  return (e - ut * 2 - Mt * (dt - 1)) / dt;
}
function ht(e) {
  return It(e) / 2;
}
function Ar(e, t) {
  const n = ht(t);
  return e * n + (e - 1) * $e;
}
function Vc(e, t) {
  const o = ht(t) + $e, a = Math.ceil((e + $e) / o);
  return Ar(a, t);
}
function Tr(e, t) {
  const o = ht(t) + $e;
  return Math.round(e / o) * o;
}
function Br(e, t) {
  const o = It(t) + Mt;
  return ut + Math.round((e - ut) / o) * o;
}
function qc({ fadeIn: e = !1 }) {
  const t = F(null), [n, o] = k({ width: 0, height: 0 });
  H(() => {
    const p = t.current;
    if (!p) return;
    const d = new ResizeObserver(([h]) => {
      const { width: b, height: f } = h.contentRect;
      o({ width: b, height: f });
    });
    return d.observe(p), () => d.disconnect();
  }, []);
  const a = n.width > 0 ? It(n.width) : 0, i = a / 2, c = i > 0 ? Math.round((n.height + $e) / (i + $e)) : 0, s = dt * c, l = _(() => s <= 0 ? null : Array.from({ length: s }, (p, d) => /* @__PURE__ */ r(
    "div",
    {
      style: {
        borderRadius: Nr,
        background: "rgba(242, 242, 242, 0.3)",
        border: "1px solid var(--rosetta-border-default)"
      }
    },
    d
  )), [s]);
  return /* @__PURE__ */ r(
    "div",
    {
      ref: t,
      style: {
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 1,
        overflow: "hidden",
        opacity: e ? 1 : void 0,
        transition: e ? "opacity 0.15s ease" : void 0
      },
      children: a > 0 && /* @__PURE__ */ r(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: `repeat(${dt}, 1fr)`,
            gridTemplateRows: `repeat(${c}, 1fr)`,
            columnGap: Mt,
            rowGap: $e,
            padding: `0 ${ut}px`,
            width: "100%",
            height: "100%",
            boxSizing: "border-box"
          },
          children: l
        }
      )
    }
  );
}
function Hr({ style: e }) {
  return /* @__PURE__ */ r("svg", { style: e, width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ r("path", { d: "M8.64445 2.55279C8.39746 2.05881 7.79679 1.85859 7.30281 2.10558C6.80883 2.35257 6.60861 2.95324 6.8556 3.44722L9.68128 9.09859L5.06655 5.92596C4.61145 5.61308 3.98887 5.72837 3.67598 6.18348C3.3631 6.63858 3.47839 7.26116 3.9335 7.57405L9.40503 11.3357L3.05258 11.0014C2.50106 10.9724 2.03043 11.3959 2.00141 11.9474C1.97238 12.499 2.39594 12.9696 2.94747 12.9986L8.74187 13.3036L4.44532 16.168C3.9858 16.4743 3.86162 17.0952 4.16797 17.5547C4.47433 18.0142 5.0952 18.1384 5.55473 17.8321L9.19687 15.404L6.68629 18.9188C6.36528 19.3682 6.46937 19.9927 6.91879 20.3137C7.3682 20.6347 7.99275 20.5307 8.31376 20.0812L11.3471 15.8345L10.5136 20.8356C10.4228 21.3804 10.7909 21.8956 11.3356 21.9864C11.8804 22.0772 12.3956 21.7092 12.4864 21.1644L13.2883 16.3532L15.6588 20.0408C15.9575 20.5053 16.5762 20.6398 17.0408 20.3412C17.5054 20.0425 17.6399 19.4238 17.3412 18.9592L15.5553 16.1812L18.3217 18.7348C18.7276 19.1094 19.3602 19.0841 19.7348 18.6783C20.1094 18.2725 20.0841 17.6398 19.6783 17.2652L16.6427 14.4631L20.876 14.9923C21.424 15.0608 21.9238 14.6721 21.9923 14.124C22.0608 13.576 21.6721 13.0762 21.1241 13.0077L16.9342 12.484L21.2291 11.4734C21.7667 11.3469 22.0999 10.8086 21.9734 10.271C21.8469 9.73336 21.3086 9.40009 20.771 9.52659L15.1819 10.8417L19.2863 5.61783C19.6276 5.18356 19.5521 4.5549 19.1178 4.21369C18.6836 3.87247 18.0549 3.94791 17.7137 4.38218L13.8574 9.29015L14.738 3.65438C14.8233 3.10872 14.4501 2.59725 13.9044 2.51199C13.3587 2.42673 12.8473 2.79996 12.762 3.34563L11.876 9.01594L8.64445 2.55279Z" }) });
}
function Zc({
  onSave: e,
  onExit: t,
  onUndo: n,
  onRedo: o,
  activeBreakpoint: a = "desktop",
  onBreakpointChange: i,
  onRun: c,
  onStyles: s,
  isSiteStylesOpen: l,
  apiKey: p,
  onApiKeySave: d,
  componentName: h
}) {
  const [b, f] = k(!1), u = F(null);
  return /* @__PURE__ */ g("header", { "data-theme": "light", style: {
    position: "relative",
    height: 56,
    background: "var(--rosetta-bg-base)",
    borderBottom: "1px solid var(--rosetta-bg-default)",
    flexShrink: 0,
    transition: "background 0.3s ease, border-color 0.3s ease"
  }, children: [
    /* @__PURE__ */ g("div", { style: {
      position: "absolute",
      left: 11,
      top: "50%",
      transform: "translateY(-50%)",
      display: "flex",
      alignItems: "center",
      gap: 12
    }, children: [
      /* @__PURE__ */ r("button", { onClick: e, style: $r, children: "Save" }),
      /* @__PURE__ */ r(Or, { onClick: t, label: "Exit" }),
      /* @__PURE__ */ g("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ r(ot, { onClick: n, title: "Undo", children: /* @__PURE__ */ r(mr, { style: { width: 18, height: 15 } }) }),
        /* @__PURE__ */ r(ot, { onClick: void 0, title: "Redo", disabled: !0, children: /* @__PURE__ */ r(fr, { style: { width: 18, height: 15, opacity: 0.28 } }) })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { style: {
      position: "absolute",
      left: "50%",
      top: 0,
      transform: "translateX(-50%)",
      textAlign: "center",
      overflow: "hidden",
      height: 56
    }, children: /* @__PURE__ */ g("div", { style: {
      transform: h ? "translateY(-56px)" : "translateY(0)",
      transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
    }, children: [
      /* @__PURE__ */ r(Dr, { title: "Adrienne", subtitle: "Page · Published" }),
      /* @__PURE__ */ g("div", { style: {
        height: 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center"
      }, children: [
        /* @__PURE__ */ r("div", { style: {
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.25,
          color: "var(--rosetta-fg-default)",
          lineHeight: "18px",
          transition: "color 0.3s ease"
        }, children: h ?? "Component" }),
        /* @__PURE__ */ r("div", { style: {
          fontSize: 12,
          fontWeight: 400,
          color: "var(--rosetta-fg-muted)",
          lineHeight: "16px",
          transition: "color 0.3s ease"
        }, children: "Editing global component" })
      ] })
    ] }) }),
    /* @__PURE__ */ g("div", { style: {
      position: "absolute",
      right: 11,
      top: "50%",
      transform: "translateY(-50%)",
      display: "flex",
      alignItems: "center",
      gap: 11
    }, children: [
      /* @__PURE__ */ r("div", { style: {
        width: 96,
        height: 36,
        background: "var(--rosetta-bg-default)",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        padding: 2,
        transition: "background 0.3s ease, opacity 0.3s ease",
        opacity: h ? 0.35 : 1,
        pointerEvents: h ? "none" : void 0
      }, children: ["desktop", "mobile"].map((m) => /* @__PURE__ */ r(
        "button",
        {
          onClick: () => i == null ? void 0 : i(m),
          title: m,
          disabled: !!h,
          style: {
            flex: 1,
            height: 32,
            background: a === m ? "var(--rosetta-bg-base)" : "transparent",
            border: "none",
            borderRadius: 4,
            cursor: h ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.3s ease"
          },
          children: m === "desktop" ? /* @__PURE__ */ r(gr, { style: { width: 18, height: 17 } }) : /* @__PURE__ */ r(br, { style: { width: 12, height: 20 } })
        },
        m
      )) }),
      d && /* @__PURE__ */ g(ie, { children: [
        /* @__PURE__ */ g("div", { ref: u, style: { position: "relative" }, children: [
          /* @__PURE__ */ r(ot, { onClick: () => f((m) => !m), title: "AI", active: b, children: /* @__PURE__ */ r(Hr, { style: { width: 20, height: 20 } }) }),
          !!p && /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            top: 2,
            right: 2,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#22c55e",
            pointerEvents: "none"
          } })
        ] }),
        /* @__PURE__ */ r(
          Pr,
          {
            open: b,
            anchorRef: u,
            apiKey: p,
            onSave: (m) => {
              d == null || d(m), f(!1);
            },
            onClose: () => f(!1)
          }
        )
      ] }),
      /* @__PURE__ */ r(ot, { onClick: s, title: "Site Styles", active: l, children: /* @__PURE__ */ r(vr, { style: { width: 20, height: 20 } }) })
    ] })
  ] });
}
function ot({
  children: e,
  onClick: t,
  title: n,
  disabled: o,
  active: a
}) {
  const { ref: i, hovered: c, showTooltip: s, onMouseEnter: l, onMouseLeave: p } = kn();
  return /* @__PURE__ */ g(
    "button",
    {
      ref: i,
      onClick: t,
      onMouseEnter: l,
      onMouseLeave: p,
      disabled: o,
      style: {
        position: "relative",
        width: 36,
        height: 36,
        background: a ? "var(--rosetta-bg-default)" : "var(--rosetta-bg-base)",
        color: void 0,
        border: "none",
        borderRadius: 6,
        cursor: o ? "default" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        pointerEvents: o ? "none" : void 0,
        transition: "background 0.2s ease, color 0.2s ease"
      },
      children: [
        c && !o && !a && /* @__PURE__ */ r("div", { style: {
          position: "absolute",
          inset: 0,
          background: "var(--rosetta-bg-default)",
          borderRadius: 4
        } }),
        /* @__PURE__ */ r("div", { style: { position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center" }, children: e }),
        n && /* @__PURE__ */ r(wn, { text: n, anchorRef: i, visible: s })
      ]
    }
  );
}
const $r = {
  height: 36,
  background: "var(--rosetta-bg-strong)",
  color: "var(--rosetta-fg-onStrong)",
  border: "none",
  padding: "0 11px",
  borderRadius: 4,
  fontSize: 12,
  fontWeight: 500,
  letterSpacing: "0.5px",
  textTransform: "uppercase",
  cursor: "pointer",
  flexShrink: 0
};
function Or({ onClick: e, label: t }) {
  const [n, o] = k(!1);
  return /* @__PURE__ */ g(
    "button",
    {
      onClick: e,
      onMouseEnter: () => o(!0),
      onMouseLeave: () => o(!1),
      style: {
        position: "relative",
        height: 36,
        background: "var(--rosetta-bg-base)",
        color: "var(--rosetta-fg-default)",
        border: "none",
        padding: "0 11px",
        borderRadius: 4,
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        cursor: "pointer",
        flexShrink: 0
      },
      children: [
        n && /* @__PURE__ */ r("div", { style: {
          position: "absolute",
          inset: 0,
          background: "var(--rosetta-bg-default)",
          borderRadius: 4
        } }),
        /* @__PURE__ */ r("span", { style: { position: "relative", zIndex: 1 }, children: t })
      ]
    }
  );
}
function Dr({ title: e, subtitle: t }) {
  const [n, o] = k(!1);
  return /* @__PURE__ */ g(
    "button",
    {
      onMouseEnter: () => o(!0),
      onMouseLeave: () => o(!1),
      style: {
        position: "relative",
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: "0 11px",
        borderRadius: 4,
        textAlign: "center",
        height: 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center"
      },
      children: [
        n && /* @__PURE__ */ r("div", { style: {
          position: "absolute",
          top: 8,
          bottom: 8,
          left: 0,
          right: 0,
          background: "var(--rosetta-bg-default)",
          borderRadius: 4
        } }),
        /* @__PURE__ */ r("div", { style: {
          position: "relative",
          zIndex: 1,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.25,
          color: "var(--rosetta-fg-default)",
          lineHeight: "18px"
        }, children: e }),
        /* @__PURE__ */ r("div", { style: {
          position: "relative",
          zIndex: 1,
          fontSize: 12,
          fontWeight: 400,
          color: "var(--rosetta-fg-muted)",
          lineHeight: "16px"
        }, children: t })
      ]
    }
  );
}
function Pr({
  open: e,
  anchorRef: t,
  apiKey: n,
  onSave: o,
  onClose: a
}) {
  const [i, c] = k(n ?? ""), [s, l] = k(null), p = F(null), d = F(null);
  if (H(() => {
    e && c(n ?? "");
  }, [e, n]), H(() => {
    if (!e || !t.current) {
      l(null);
      return;
    }
    const f = t.current.getBoundingClientRect();
    l({ top: f.bottom + 6, right: window.innerWidth - f.right });
    const u = setTimeout(() => {
      var m;
      return (m = d.current) == null ? void 0 : m.focus();
    }, 60);
    return () => clearTimeout(u);
  }, [e, t]), H(() => {
    if (!e) return;
    function f(m) {
      p.current && !p.current.contains(m.target) && t.current && !t.current.contains(m.target) && a();
    }
    function u(m) {
      m.key === "Escape" && a();
    }
    return document.addEventListener("mousedown", f), document.addEventListener("keydown", u), () => {
      document.removeEventListener("mousedown", f), document.removeEventListener("keydown", u);
    };
  }, [e, a, t]), !e || !s) return null;
  const h = n ? n.slice(0, 7) + "..." + n.slice(-4) : "", b = i.trim().startsWith("sk-");
  return Je(
    /* @__PURE__ */ g(
      "div",
      {
        ref: p,
        style: {
          position: "fixed",
          top: s.top,
          right: s.right,
          width: 280,
          background: "var(--rosetta-bg-base, #fff)",
          border: "1px solid var(--rosetta-border-default, rgba(0,0,0,0.08))",
          borderRadius: 8,
          boxShadow: "0px 16px 64px rgba(0,0,0,0.12), 0px 0px 1px rgba(0,0,0,0.08)",
          zIndex: 1e4,
          fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
          animation: "siteToolbarDropdownIn 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards"
        },
        children: [
          /* @__PURE__ */ r("style", { children: `
        @keyframes siteToolbarDropdownIn {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      ` }),
          /* @__PURE__ */ g("div", { style: { padding: "14px 14px 0" }, children: [
            /* @__PURE__ */ r("div", { style: { fontSize: 12, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", color: "var(--rosetta-fg-muted, #666)", marginBottom: 10 }, children: "Anthropic API Key" }),
            n && /* @__PURE__ */ g("div", { style: {
              fontSize: 12,
              color: "#22c55e",
              marginBottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 5
            }, children: [
              /* @__PURE__ */ r("div", { style: { width: 6, height: 6, borderRadius: "50%", background: "#22c55e", flexShrink: 0 } }),
              "Connected · ",
              h
            ] }),
            /* @__PURE__ */ r(
              "input",
              {
                ref: d,
                type: "password",
                value: i,
                onChange: (f) => c(f.target.value),
                onKeyDown: (f) => {
                  f.key === "Enter" && b && o(i.trim());
                },
                placeholder: "sk-ant-...",
                style: {
                  width: "100%",
                  height: 36,
                  border: "1px solid var(--rosetta-border-default, rgba(0,0,0,0.12))",
                  borderRadius: 4,
                  background: "var(--rosetta-bg-default, #f5f5f5)",
                  padding: "0 10px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  color: "var(--rosetta-fg-default, #0e0e0e)",
                  outline: "none",
                  boxSizing: "border-box"
                }
              }
            )
          ] }),
          /* @__PURE__ */ r("div", { style: { padding: "12px 14px 14px", display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ r(
            "button",
            {
              onClick: () => b && o(i.trim()),
              disabled: !b,
              style: {
                height: 32,
                padding: "0 14px",
                background: b ? "#0E0E0E" : "rgba(14,14,14,0.08)",
                color: b ? "#fff" : "rgba(14,14,14,0.32)",
                border: "none",
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: 0.4,
                textTransform: "uppercase",
                cursor: b ? "pointer" : "default",
                fontFamily: "inherit"
              },
              children: n ? "Update" : "Save"
            }
          ) })
        ]
      }
    ),
    document.body
  );
}
function Gc({ cssString: e, children: t }) {
  return /* @__PURE__ */ r(
    "div",
    {
      style: {
        width: "100%",
        height: "100%"
      },
      ref: (n) => {
        n && e.split(";").forEach((o) => {
          const [a, i] = o.split(":").map((c) => c.trim());
          a && i && a.startsWith("--") && n.style.setProperty(a, i);
        });
      },
      children: t
    }
  );
}
function zr({
  initialLeft: e,
  initialTop: t,
  width: n,
  height: o,
  containerWidth: a,
  sectionHeight: i,
  enabled: c = !0,
  onDrop: s
}) {
  const [l, p] = k(!1), [d, h] = k(!1), [b, f] = k({ x: 0, y: 0 }), [u, m] = k({ left: e, top: t }), w = F({ x: 0, y: 0 }), S = F({ left: e, top: t }), x = F({ x: 0, y: 0 }), v = F({ left: e, top: t });
  H(() => {
    !l && !d && m({ left: e, top: t });
  }, [e, t, l, d]);
  const E = C((M) => {
    if (!c || M.button !== 0) return;
    M.preventDefault(), w.current = { x: M.clientX, y: M.clientY }, S.current = { left: e, top: t }, x.current = { x: 0, y: 0 }, v.current = { left: e, top: t };
    let L = !1;
    const T = 4, $ = (N) => {
      const I = N.clientX - w.current.x, W = N.clientY - w.current.y;
      if (!L) {
        if (Math.abs(I) < T && Math.abs(W) < T) return;
        L = !0, p(!0), h(!1), f({ x: 0, y: 0 }), m({ left: e, top: t });
      }
      let Y = W;
      if (i != null && a > 0) {
        const oe = ht(a), D = 0, te = i - oe, K = S.current.top + W;
        K < D && (Y = D - S.current.top), K > te && (Y = te - S.current.top);
      }
      x.current = { x: I, y: Y }, f({ x: I, y: Y });
      const V = S.current.left + I, q = S.current.top + Y, X = Br(V, a), J = Tr(q, a);
      v.current = { left: X, top: J }, m({ left: X, top: J });
    }, O = () => {
      if (document.removeEventListener("mousemove", $), document.removeEventListener("mouseup", O), !L) return;
      const N = v.current;
      s == null || s(N.left, N.top), p(!1), h(!0), f({ x: 0, y: 0 }), setTimeout(() => {
        h(!1);
      }, 300);
    };
    document.addEventListener("mousemove", $), document.addEventListener("mouseup", O);
  }, [c, e, t, n, o, a, i, s]);
  return {
    isDragging: l,
    naturalOffset: b,
    snappedPosition: u,
    isSettling: d,
    dragHandleProps: { onMouseDown: E }
  };
}
function Yc({
  label: e,
  disabled: t = !1,
  children: n,
  style: o,
  canvasWidth: a,
  sectionHeight: i,
  blockId: c,
  draggedPosition: s,
  onBlockDrop: l,
  onDragStateChange: p
}) {
  const [d, h] = k(!1), b = F(null), f = F(!1), [u, m] = k(null);
  H(() => {
    const V = b.current;
    if (!V || !V.offsetParent) return;
    const q = () => {
      V.offsetParent && m({
        left: V.offsetLeft,
        top: V.offsetTop,
        width: V.offsetWidth,
        height: V.offsetHeight
      });
    };
    q();
    const X = new ResizeObserver(q);
    return X.observe(V), () => X.disconnect();
  }, [o, a, s]);
  const w = a ?? 0, S = !t && w > 0 && u !== null, x = C((V, q) => {
    c && l && l(c, V, q);
  }, [c, l]), {
    isDragging: v,
    naturalOffset: E,
    snappedPosition: M,
    isSettling: L,
    dragHandleProps: T
  } = zr({
    initialLeft: (u == null ? void 0 : u.left) ?? 0,
    initialTop: (u == null ? void 0 : u.top) ?? 0,
    width: (u == null ? void 0 : u.width) ?? 0,
    height: (u == null ? void 0 : u.height) ?? 0,
    containerWidth: w,
    sectionHeight: i,
    enabled: S,
    onDrop: x
  });
  H(() => {
    v !== f.current && (f.current = v, p == null || p(v));
  }, [v, p]);
  const $ = (d || v) && !t, O = $ && !v, N = s ? { ...o, left: s.left, top: s.top } : { ...o }, I = v ? {
    ...N,
    position: "absolute",
    left: M.left,
    top: M.top,
    width: u == null ? void 0 : u.width,
    height: (o == null ? void 0 : o.height) ?? (u == null ? void 0 : u.height),
    zIndex: 1e3,
    cursor: "grabbing",
    right: void 0,
    bottom: void 0
  } : { position: "relative", cursor: S ? "grab" : "default", zIndex: 2, ...N }, W = v ? `translate(${E.x - (M.left - ((u == null ? void 0 : u.left) ?? 0))}px, ${E.y - (M.top - ((u == null ? void 0 : u.top) ?? 0))}px)` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      ref: b,
      onMouseEnter: () => {
        t || h(!0);
      },
      onMouseLeave: () => {
        v || h(!1);
      },
      ...S ? T : {},
      style: I,
      children: [
        /* @__PURE__ */ r("div", { style: {
          transform: W,
          transition: L ? "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)" : v ? "none" : void 0,
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          overflow: o == null ? void 0 : o.overflow,
          display: o == null ? void 0 : o.display,
          flexDirection: o == null ? void 0 : o.flexDirection,
          alignItems: o == null ? void 0 : o.alignItems,
          justifyContent: o == null ? void 0 : o.justifyContent
        }, children: n }),
        $ && /* @__PURE__ */ g(ie, { children: [
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            inset: 0,
            border: "2px solid #0072f0",
            zIndex: 2,
            pointerEvents: "none"
          } }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            inset: -1,
            border: "1px solid #6ca4f4",
            zIndex: 2,
            pointerEvents: "none"
          } }),
          O && /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            left: 0,
            top: -22,
            zIndex: 100,
            pointerEvents: "none"
          }, children: /* @__PURE__ */ g("div", { style: {
            background: "#0072f0",
            borderRadius: 9999,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 3,
            height: 16,
            padding: "0.25px 6px 0.75px"
          }, children: [
            e !== "Text" && /* @__PURE__ */ r(yr, { style: { width: 10, height: 10 } }),
            /* @__PURE__ */ r("span", { style: {
              fontSize: 9.75,
              fontWeight: 500,
              fontFamily: "Clarkson, Helvetica, sans-serif",
              textTransform: "uppercase",
              letterSpacing: 0.75,
              lineHeight: "16px",
              color: "#fff",
              whiteSpace: "nowrap"
            }, children: e })
          ] }) })
        ] })
      ]
    }
  );
}
function Xc({
  blockRef: e,
  children: t
}) {
  const [n, o] = k(null);
  return H(() => {
    const a = e.current;
    if (!a) return;
    const i = () => {
      const c = a.getBoundingClientRect();
      o({ top: c.top - 12, left: c.left });
    };
    return i(), window.addEventListener("scroll", i, !0), window.addEventListener("resize", i), () => {
      window.removeEventListener("scroll", i, !0), window.removeEventListener("resize", i);
    };
  }, [e]), n ? Je(
    /* @__PURE__ */ r("div", { style: {
      position: "fixed",
      top: n.top,
      left: n.left,
      transform: "translateY(-100%)",
      zIndex: 1e4,
      pointerEvents: "auto"
    }, children: t }),
    document.body
  ) : null;
}
function jr(e) {
  return /* @__PURE__ */ r(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 10 12.634",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      preserveAspectRatio: "none",
      style: { display: "block" },
      ...e,
      children: /* @__PURE__ */ r(
        "path",
        {
          d: "M5.75 2.86303L10 7.09719V4.97982L5.00155 0L0 4.98063V7.09752L4.25 2.8653L4.25 12.6339H5.75L5.75 2.86303Z",
          fill: "currentColor"
        }
      )
    }
  );
}
function Dt(e) {
  return /* @__PURE__ */ g(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: "0 0 49.2049 49.2049",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      overflow: "visible",
      style: { display: "block" },
      ...e,
      children: [
        /* @__PURE__ */ g("g", { children: [
          /* @__PURE__ */ r("path", { d: "M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z", fill: "#081939" }),
          /* @__PURE__ */ r("path", { d: "M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z", fill: "url(#beacon-grad-0)", fillOpacity: "0.9" }),
          /* @__PURE__ */ r("path", { d: "M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z", fill: "url(#beacon-grad-1)", fillOpacity: "0.85" }),
          /* @__PURE__ */ r("path", { d: "M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z", fill: "url(#beacon-grad-2)", fillOpacity: "0.8" }),
          /* @__PURE__ */ r("path", { d: "M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z", fill: "url(#beacon-grad-3)", fillOpacity: "0.88" })
        ] }),
        /* @__PURE__ */ g("defs", { children: [
          /* @__PURE__ */ g("radialGradient", { id: "beacon-grad-0", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "translate(16.5958 8.07961) rotate(63.1327) scale(18.5222 21.9723)", children: [
            /* @__PURE__ */ r("stop", { stopColor: "#7D7194" }),
            /* @__PURE__ */ r("stop", { offset: "1", stopColor: "#7D7194", stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ g("radialGradient", { id: "beacon-grad-1", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "translate(47.8949 16.6687) rotate(161.19) scale(24.6066)", children: [
            /* @__PURE__ */ r("stop", { stopColor: "#4A8F9F" }),
            /* @__PURE__ */ r("stop", { offset: "1", stopColor: "#4A8F9F", stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ g("radialGradient", { id: "beacon-grad-2", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "translate(32.7549 47.895) rotate(-108.939) scale(15.6987)", children: [
            /* @__PURE__ */ r("stop", { stopColor: "#5C4763" }),
            /* @__PURE__ */ r("stop", { offset: "1", stopColor: "#5C4763", stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ g("radialGradient", { id: "beacon-grad-3", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "translate(-2.18364 33.4828) rotate(-18.3418) scale(28.2198 39.2263)", children: [
            /* @__PURE__ */ r("stop", { stopColor: "#3D3041" }),
            /* @__PURE__ */ r("stop", { offset: "1", stopColor: "#3D3041", stopOpacity: "0" })
          ] })
        ] })
      ]
    }
  );
}
function Wr(e, t, n, o) {
  return function(a) {
    let i = a;
    for (let c = 0; c < 8; c++) {
      const s = 3 * e * (1 - i) * (1 - i) * i + 3 * n * (1 - i) * i * i + i * i * i - a, l = 3 * e * (1 - 2 * i + i * i) + 6 * (n - e) * i * (1 - i) + 3 * (1 - n) * i * i;
      if (Math.abs(l) < 1e-6) break;
      i -= s / (l || 1e-6);
    }
    return i = Math.max(0, Math.min(1, i)), 3 * t * (1 - i) * (1 - i) * i + 3 * o * (1 - i) * i * i + i * i * i;
  };
}
const Ur = Wr(0.25, 0.1, 0.25, 1), Pt = "0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)";
function Jc({ onClick: e, onPromptSubmit: t, aiStatesPath: n = "/assets/ai-states", expandEffect: o, keepExpandedAfterSubmit: a, generationContent: i, generationHeight: c }) {
  const [s, l] = k(!1), [p, d] = k(!1), [h, b] = k(!1), [f, u] = k(!1), [m, w] = k(!1), S = F(null), [x, v] = k(!1), [E, M] = k(!1), [L, T] = k(!1), [$, O] = k(""), [N, I] = k(54), [W, Y] = k(!1), V = F(null), q = F(null), X = F(null), J = m || x;
  H(() => {
    if (x) {
      const z = setTimeout(() => {
        var U;
        return (U = V.current) == null ? void 0 : U.focus();
      }, 80);
      return () => clearTimeout(z);
    }
  }, [x]);
  const oe = F(0);
  H(() => {
    if (!X.current) return;
    let U = X.current.parentElement;
    for (; U; ) {
      const { overflow: Se, overflowY: ge } = getComputedStyle(U);
      if (Se === "auto" || Se === "scroll" || ge === "auto" || ge === "scroll") break;
      U = U.parentElement;
    }
    if (!U) return;
    const Q = (x ? W && c ? c : N + 184 : 0) / 2, me = Q - oe.current;
    oe.current = Q;
    const fe = 400, ce = U.scrollTop, De = performance.now();
    function Ce(Se) {
      const ge = Math.min((Se - De) / fe, 1);
      U.scrollTop = ce + me * Ur(ge), ge < 1 && requestAnimationFrame(Ce);
    }
    requestAnimationFrame(Ce);
  }, [x, N, W, c]);
  const D = C(() => {
    W || (M(!0), setTimeout(() => {
      M(!1), T(!0), v(!1), w(!1), O(""), I(54), requestAnimationFrame(() => T(!1));
    }, 200));
  }, [W]), te = C((z) => {
    z.stopPropagation(), M(!1), v(!0);
  }, []);
  H(() => {
    if (!x) return;
    function z(ne) {
      q.current && !q.current.contains(ne.target) && D();
    }
    function U(ne) {
      ne.key === "Escape" && D();
    }
    return document.addEventListener("mousedown", z), document.addEventListener("keydown", U), () => {
      document.removeEventListener("mousedown", z), document.removeEventListener("keydown", U);
    };
  }, [x, D]), H(() => {
    !i && W && (Y(!1), v(!1));
  }, [i, W]), H(() => {
    if (!J) {
      const U = q.current;
      U && (U.style.transform = "");
      return;
    }
    const z = (U) => {
      const ne = q.current;
      if (!ne) return;
      const Q = (U.clientX / window.innerWidth - 0.5) * 2;
      ne.style.transform = `translateX(${Q * (t ? 6 : 3)}px)`;
    };
    return document.addEventListener("mousemove", z), () => document.removeEventListener("mousemove", z);
  }, [J]);
  const K = C((z) => {
    z.stopPropagation(), t ? t($) : e == null || e(z), a ? Y(!0) : v(!1), O(""), I(54);
  }, [e, t, $, a]), P = C((z) => {
    z.key === "Enter" && !z.shiftKey && $.trim() && (z.preventDefault(), t && t($), a ? Y(!0) : v(!1), O(""), I(54));
  }, [t, $, a]);
  return /* @__PURE__ */ g(ie, { children: [
    /* @__PURE__ */ g("div", { style: {
      position: "relative",
      height: 0,
      zIndex: 9,
      overflow: "visible",
      pointerEvents: "none"
    }, children: [
      /* @__PURE__ */ r("div", { style: {
        position: "absolute",
        top: -1,
        left: 0,
        right: 0,
        height: 3,
        background: "linear-gradient(to right, #0072f0 0%, #0072f0 40%, #182224 50%, #0072f0 60%, #0072f0 100%)",
        opacity: J && !x ? 1 : 0,
        transition: "opacity 0.15s ease"
      } }),
      /* @__PURE__ */ r("div", { style: {
        position: "absolute",
        top: -1,
        left: 0,
        right: 0,
        height: 1,
        background: "rgba(255,255,255,0.18)",
        opacity: x ? 1 : 0,
        transition: "opacity 0.4s ease"
      } })
    ] }),
    /* @__PURE__ */ g(
      "div",
      {
        onMouseEnter: () => w(!0),
        onMouseLeave: () => {
          w(!1);
        },
        ref: X,
        style: {
          position: "relative",
          height: x ? W && c ? c : N + 184 : 0,
          zIndex: 10,
          background: x ? "#E7E7E7" : "transparent",
          transition: "height 0.4s cubic-bezier(0.25, 0.1, 0.25, 1), background 0.3s ease"
        },
        children: [
          x && o && /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 0
          }, children: o }),
          W && i && /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            inset: 0,
            zIndex: 2
          }, children: i }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            bottom: -1,
            left: 0,
            right: 0,
            height: 1,
            background: "rgba(255,255,255,0.11)",
            pointerEvents: "none",
            opacity: x ? 1 : 0,
            transition: "opacity 0.4s ease"
          } }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 60,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.06) 30%, transparent 100%)",
            pointerEvents: "none",
            opacity: x ? 1 : 0,
            transition: "opacity 0.4s ease"
          } }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            background: "linear-gradient(to top, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.04) 30%, transparent 100%)",
            pointerEvents: "none",
            opacity: x ? 1 : 0,
            transition: "opacity 0.4s ease"
          } }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: -24,
            bottom: -24
          } }),
          /* @__PURE__ */ r("div", { style: {
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, calc(-50% - 5px))"
          }, children: /* @__PURE__ */ g(
            "div",
            {
              ref: q,
              style: {
                opacity: J && !L ? 1 : 0,
                pointerEvents: J && !L ? "auto" : "none",
                transition: L ? "none" : "opacity 0.15s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
              },
              children: [
                !x && /* @__PURE__ */ g(ie, { children: [
                  /* @__PURE__ */ r("style", { children: `
              @keyframes aiIconEntrance {
                from { transform: scale(0.92); opacity: 0; }
                to   { transform: scale(1); opacity: 1; }
              }
            ` }),
                  /* @__PURE__ */ g(
                    "div",
                    {
                      ref: S,
                      className: J ? "section-divider-enter" : void 0,
                      style: {
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        transition: "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)"
                      },
                      children: [
                        /* @__PURE__ */ g(
                          "button",
                          {
                            onClick: (z) => {
                              z.stopPropagation(), e == null || e(z);
                            },
                            onMouseEnter: () => d(!0),
                            onMouseLeave: () => d(!1),
                            style: {
                              position: "relative",
                              height: 40,
                              borderRadius: 11,
                              background: "#FAFAFA",
                              border: "1px solid #E7E7E7",
                              boxShadow: Pt,
                              cursor: "pointer",
                              padding: "0 20px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              overflow: "hidden"
                            },
                            children: [
                              /* @__PURE__ */ r("div", { style: {
                                position: "absolute",
                                inset: 3,
                                borderRadius: 8,
                                background: "rgba(0,0,0,0.05)",
                                opacity: p ? 1 : 0,
                                transition: "opacity 0.15s ease",
                                pointerEvents: "none"
                              } }),
                              /* @__PURE__ */ r("div", { style: { position: "relative", width: 14, height: 14, marginRight: 10, color: "#0E0E0E" }, children: /* @__PURE__ */ r(St, {}) }),
                              /* @__PURE__ */ r("span", { style: {
                                position: "relative",
                                fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
                                fontWeight: 600,
                                fontSize: 12,
                                lineHeight: "22px",
                                letterSpacing: 0.5,
                                textTransform: "uppercase",
                                color: "#0E0E0E",
                                whiteSpace: "nowrap"
                              }, children: "Add Section" })
                            ]
                          }
                        ),
                        t && /* @__PURE__ */ r("div", { style: {
                          flexShrink: 0,
                          transform: J ? "scale(1) rotate(0deg)" : "scale(0.92) rotate(-45deg)",
                          opacity: J ? 1 : 0,
                          transition: J ? "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.15s, opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.15s" : "transform 0.15s ease, opacity 0.15s ease"
                        }, children: /* @__PURE__ */ g(
                          "div",
                          {
                            onClick: te,
                            onMouseEnter: () => l(!0),
                            onMouseLeave: () => l(!1),
                            style: {
                              width: 42,
                              height: 42,
                              borderRadius: 30,
                              background: "#0E0E0E",
                              border: "1px solid #000",
                              boxShadow: Pt,
                              position: "relative",
                              cursor: "pointer",
                              overflow: "hidden",
                              transform: s ? "scale(1.048)" : "scale(1)",
                              transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)"
                            },
                            children: [
                              /* @__PURE__ */ r("div", { style: {
                                position: "absolute",
                                width: 49,
                                height: 49,
                                left: "50%",
                                top: "50%",
                                transform: "translate(-50%, -50%)",
                                pointerEvents: "none"
                              }, children: /* @__PURE__ */ r(Dt, {}) }),
                              /* @__PURE__ */ r("div", { style: {
                                position: "absolute",
                                inset: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                mixBlendMode: "difference"
                              }, children: /* @__PURE__ */ g("div", { style: {
                                width: 27,
                                height: 27,
                                borderRadius: 34,
                                overflow: "hidden",
                                transform: "rotate(45deg)",
                                position: "relative"
                              }, children: [
                                /* @__PURE__ */ r(
                                  "video",
                                  {
                                    autoPlay: !0,
                                    loop: !0,
                                    muted: !0,
                                    playsInline: !0,
                                    src: `${n}/${s ? "big_error" : "big_awake"}.mp4`,
                                    style: {
                                      position: "absolute",
                                      inset: 0,
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "cover"
                                    }
                                  },
                                  s ? "error" : "awake"
                                ),
                                /* @__PURE__ */ r("div", { style: {
                                  position: "absolute",
                                  inset: 0,
                                  background: "#fff",
                                  mixBlendMode: "difference",
                                  pointerEvents: "none"
                                } })
                              ] }) })
                            ]
                          }
                        ) })
                      ]
                    }
                  )
                ] }),
                x && /* @__PURE__ */ g("div", { className: "chat-glow-wrap", style: {
                  position: "relative",
                  width: 560,
                  minHeight: 54,
                  animation: E ? "promptCollapse 200ms cubic-bezier(0.55, 0, 1, 0.45) forwards" : "promptUnfurl 500ms cubic-bezier(0.22, 1.15, 0.36, 1) forwards",
                  opacity: W ? 0 : 1,
                  transform: W ? "scale(1.05)" : "scale(1)",
                  transition: "opacity 250ms ease-out, transform 250ms ease-out",
                  pointerEvents: W ? "none" : "auto"
                }, children: [
                  /* @__PURE__ */ r("style", { children: `
                @property --glow-hue {
                  syntax: "<number>";
                  inherits: true;
                  initial-value: 0;
                }
                @property --glow-rotate {
                  syntax: "<number>";
                  inherits: true;
                  initial-value: 0;
                }
                @property --glow-bg-x {
                  syntax: "<number>";
                  inherits: true;
                  initial-value: 0;
                }
                @property --glow-bg-y {
                  syntax: "<number>";
                  inherits: true;
                  initial-value: 0;
                }

                @keyframes chat-hue { 0% { --glow-hue: 0; } 100% { --glow-hue: 360; } }
                @keyframes chat-rotate-bg {
                  0%   { --glow-bg-x: 0;   --glow-bg-y: 0; }
                  25%  { --glow-bg-x: 100; --glow-bg-y: 0; }
                  50%  { --glow-bg-x: 100; --glow-bg-y: 100; }
                  75%  { --glow-bg-x: 0;   --glow-bg-y: 100; }
                  100% { --glow-bg-x: 0;   --glow-bg-y: 0; }
                }
                @keyframes chat-glow-orbit {
                  from { --glow-rotate: -70; }
                  to   { --glow-rotate: 290; }
                }

                .chat-glow-border {
                  animation: chat-rotate-bg 4s linear infinite;
                  background: conic-gradient(
                    from 0deg,
                    hsl(0deg 0% 92%) 0deg,
                    hsl(0deg 0% 100%) 30deg,
                    hsl(0deg 0% 92%) 60deg,
                    hsl(0deg 0% 72%) 120deg,
                    hsl(0deg 0% 92%) 150deg,
                    hsl(0deg 0% 100%) 210deg,
                    hsl(0deg 0% 92%) 240deg,
                    hsl(0deg 0% 72%) 300deg,
                    hsl(0deg 0% 92%) 360deg
                  );
                }
                .chat-glow-border::before {
                  content: '';
                  display: block;
                  position: absolute;
                  inset: 0;
                  border-radius: inherit;
                  background: inherit;
                  filter: blur(6px);
                  opacity: 0.5;
                }

                .chat-glow-orb, .chat-glow-orb-2 {
                  position: absolute;
                  width: 100px;
                  height: 100px;
                  border-radius: 50%;
                  transform-origin: center;
                }
                .chat-glow-orb {
                  left: calc(50% - 50px);
                  top: calc(50% - 50px);
                  animation: chat-glow-orbit 4s linear infinite;
                  transform: rotateZ(calc(var(--glow-rotate) * 1deg));
                }
                .chat-glow-orb::after {
                  content: '';
                  display: block;
                  position: relative;
                  width: 180%;
                  height: 180%;
                  left: -40%;
                  top: -40%;
                  filter: blur(20px);
                  border-radius: 50%;
                  background: white;
                  transform: scaleX(1.6) scaleY(1) translateY(-55%);
                  opacity: 0.8;
                }
                .chat-glow-orb-2 {
                  left: calc(50% - 50px);
                  top: calc(50% - 50px);
                  animation: chat-glow-orbit 4s linear infinite;
                  transform: rotateZ(calc(calc(var(--glow-rotate) + 180) * 1deg));
                }
                .chat-glow-orb-2::after {
                  content: '';
                  display: block;
                  position: relative;
                  width: 180%;
                  height: 180%;
                  left: -40%;
                  top: -40%;
                  filter: blur(20px);
                  border-radius: 50%;
                  background: white;
                  transform: scaleX(1.6) scaleY(1) translateY(-55%);
                  opacity: 0.8;
                }
              ` }),
                  /* @__PURE__ */ g("div", { className: "chat-glow-border", style: {
                    position: "absolute",
                    inset: -1,
                    borderRadius: N > 54 ? 25 : 34,
                    zIndex: 0,
                    overflow: "hidden"
                  }, children: [
                    /* @__PURE__ */ r("span", { className: "chat-glow-orb" }),
                    /* @__PURE__ */ r("span", { className: "chat-glow-orb-2" })
                  ] }),
                  /* @__PURE__ */ g("div", { style: {
                    position: "relative",
                    zIndex: 1,
                    width: "100%",
                    minHeight: 54,
                    height: N,
                    borderRadius: N > 54 ? 24 : 33,
                    background: "#FAFAFA",
                    border: "none",
                    boxShadow: "0px 227px 64px 0px rgba(0,0,0,0), 0px 145px 58px 0px rgba(0,0,0,0.01), 0px 82px 49px 0px rgba(0,0,0,0.02), 0px 36px 36px 0px rgba(0,0,0,0.04), 0px 9px 20px 0px rgba(0,0,0,0.05)",
                    transition: "border-radius 0.25s ease, height 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
                    overflow: "hidden"
                  }, children: [
                    /* @__PURE__ */ r("style", { children: `
                @keyframes promptUnfurl {
                  from { width: 54px; opacity: 0; }
                  15%  { opacity: 1; }
                  to   { width: 560px; opacity: 1; }
                }
                @keyframes promptCollapse {
                  from { width: 560px; opacity: 1; }
                  85%  { opacity: 0; }
                  to   { width: 54px; opacity: 0; }
                }
              ` }),
                    /* @__PURE__ */ r(
                      "textarea",
                      {
                        ref: V,
                        value: $,
                        onChange: (z) => {
                          O(z.target.value);
                          const U = z.target;
                          U.style.height = "auto";
                          const ne = U.scrollHeight, Q = getComputedStyle(U), me = parseFloat(Q.paddingTop) + parseFloat(Q.paddingBottom), fe = ne - me;
                          U.style.height = "";
                          const ce = fe > 22;
                          I(ce ? fe + 17 + 54 : 54);
                        },
                        onKeyDown: P,
                        placeholder: "Make it real",
                        rows: 1,
                        style: {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          outline: "none",
                          resize: "none",
                          fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
                          fontWeight: 400,
                          fontSize: 15,
                          lineHeight: "20px",
                          color: "#0E0E0E",
                          overflow: "hidden",
                          // left/right 54 always keeps text clear of the 42px buttons (42+6+6)
                          // top 17 gives breathing room; bottom 54 reserves button row when multi-line
                          padding: N > 54 ? "17px 54px 54px 54px" : "17px 54px",
                          margin: 0,
                          boxSizing: "border-box"
                        }
                      }
                    ),
                    /* @__PURE__ */ r(
                      "button",
                      {
                        onClick: (z) => {
                          z.stopPropagation(), e == null || e(z);
                        },
                        onMouseEnter: () => u(!0),
                        onMouseLeave: () => u(!1),
                        style: {
                          position: "absolute",
                          left: 6,
                          bottom: 6,
                          width: 42,
                          height: 42,
                          borderRadius: "50%",
                          border: "none",
                          background: f ? "rgba(0,0,0,0.06)" : "rgba(0,0,0,0)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          padding: 0,
                          color: "#666",
                          transform: f ? "scale(1.048)" : "scale(0.9)",
                          transition: "background 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                          zIndex: 2
                        },
                        children: /* @__PURE__ */ r("div", { style: { width: 12, height: 12 }, children: /* @__PURE__ */ r(St, {}) })
                      }
                    ),
                    /* @__PURE__ */ g(
                      "button",
                      {
                        onClick: K,
                        onMouseEnter: () => b(!0),
                        onMouseLeave: () => b(!1),
                        style: {
                          position: "absolute",
                          right: 6,
                          bottom: 6,
                          width: 42,
                          height: 42,
                          borderRadius: "50%",
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          overflow: "hidden",
                          transform: h ? "scale(1.048)" : "scale(1)",
                          transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                          zIndex: 2
                        },
                        children: [
                          /* @__PURE__ */ r("div", { style: {
                            position: "absolute",
                            width: 48,
                            height: 48,
                            left: "50%",
                            top: "50%",
                            transform: "translate(-50%, -50%)",
                            pointerEvents: "none"
                          }, children: /* @__PURE__ */ r(Dt, {}) }),
                          /* @__PURE__ */ r("div", { style: { position: "relative", zIndex: 1, color: "var(--rosetta-fg-onStrong, #fff)", width: 10, height: 13 }, children: /* @__PURE__ */ r(jr, {}) })
                        ]
                      }
                    )
                  ] })
                ] })
              ]
            }
          ) })
        ]
      }
    )
  ] });
}
function Kc() {
  return /* @__PURE__ */ r("div", { style: {
    position: "fixed",
    inset: 0,
    pointerEvents: "none",
    zIndex: 9999,
    padding: "0 33px",
    display: "flex",
    gap: 33
  }, children: Array.from({ length: 12 }).map((e, t) => /* @__PURE__ */ r("div", { style: {
    flex: 1,
    background: "rgba(255, 0, 0, 0.05)",
    borderLeft: "1px solid rgba(255, 0, 0, 0.15)",
    borderRight: "1px solid rgba(255, 0, 0, 0.15)"
  } }, t)) });
}
const zt = 2, yt = 0.15, ke = 575, it = 11, Vr = 0.07;
function Qc({
  panelRef: e,
  containerSize: t,
  panelState: n,
  basePosition: o,
  onSnap: a,
  onUnsnap: i,
  enabled: c = !0
}) {
  const [s, l] = k(!1), [p, d] = k(!1), [h, b] = k({ x: 0, y: 0 }), [f, u] = k(null), [m, w] = k(!1), [S, x] = k(0), v = F(null), E = F({ x: 0, y: 0 }), M = F(!1), L = F(!1), T = F(!1), $ = F(a);
  $.current = a;
  const O = F(i);
  O.current = i;
  const N = F(n);
  N.current = n;
  const I = F(t);
  I.current = t;
  const W = F(o);
  W.current = o;
  const Y = F(() => {
  }), V = F(() => {
  });
  Y.current = (P) => {
    var At;
    if (!v.current) return;
    const z = P.clientX - v.current.x, U = P.clientY - v.current.y;
    if (!M.current) {
      if (Math.abs(z) < zt && Math.abs(U) < zt) return;
      if (M.current = !0, l(!0), u(null), T.current) {
        const ir = N.current, ar = I.current.w;
        let nt, rt;
        ir === "snapped-left" ? (nt = it, rt = it) : (nt = ar - ke - it, rt = it), E.current = { x: nt, y: rt }, W.current.current = { x: nt, y: rt }, d(!0), O.current(), setTimeout(() => d(!1), 450);
      }
    }
    const ne = E.current.x + z, Q = E.current.y + U, me = I.current.w, fe = I.current.h, ce = Math.max(0, Math.min(me - ke, ne)), De = Math.max(0, Math.min(fe - 100, Q));
    b({ x: ce, y: De });
    const Ce = (At = e.current) == null ? void 0 : At.parentElement, Se = (Ce == null ? void 0 : Ce.getBoundingClientRect().left) ?? 0, ge = P.clientX - Se;
    ge < me * yt ? u("left") : ge > me * (1 - yt) ? u("right") : u(null);
    const bt = ce + ke / 2, tt = Math.max(-1, Math.min(1, (ge - bt) / (ke / 2)));
    x(tt);
  }, V.current = (P) => {
    var z, U, ne;
    if (L.current = !1, document.removeEventListener("mousemove", q), document.removeEventListener("mouseup", X), M.current) {
      const Q = (z = e.current) == null ? void 0 : z.parentElement, me = (Q == null ? void 0 : Q.getBoundingClientRect().left) ?? 0, fe = P.clientX - me, ce = I.current.w, De = ce * yt;
      if (fe < De)
        $.current("left");
      else if (fe > ce - De)
        $.current("right");
      else {
        const Ce = P.clientX - (((U = v.current) == null ? void 0 : U.x) ?? P.clientX), Se = P.clientY - (((ne = v.current) == null ? void 0 : ne.y) ?? P.clientY), ge = E.current.x + Ce, bt = E.current.y + Se, tt = {
          x: Math.max(0, Math.min(ce - ke, ge)),
          y: Math.max(0, Math.min(I.current.h - 100, bt))
        };
        W.current.current = tt, b(tt);
      }
    }
    l(!1), u(null), v.current = null, M.current = !1, T.current = !1;
  };
  const q = F((P) => Y.current(P)).current, X = F((P) => V.current(P)).current, J = C((P) => {
    !c || !e.current || (P.preventDefault(), P.stopPropagation(), L.current = !0, v.current = { x: P.clientX, y: P.clientY }, E.current = { ...W.current.current }, M.current = !1, T.current = N.current !== "floating", document.addEventListener("mousemove", q), document.addEventListener("mouseup", X));
  }, [c, e, q, X]), oe = F(null), D = C(() => {
    oe.current && (clearTimeout(oe.current), oe.current = null), c && w(!0);
  }, [c]), te = C(() => {
    L.current || (oe.current = setTimeout(() => {
      w(!1), u(null), x(0), oe.current = null;
    }, 50));
  }, []), K = C((P) => {
    if (!c || s) return;
    const z = e.current;
    if (!z) return;
    const U = P.currentTarget.getBoundingClientRect();
    if (P.clientY > U.bottom) return;
    const ne = z.getBoundingClientRect(), Q = P.clientX - ne.left, me = ke * Vr, fe = Math.max(-1, Math.min(1, (Q - ke / 2) / (ke / 2)));
    x(fe);
    const ce = N.current;
    Q < me && ce !== "snapped-left" ? u("left") : Q > ke - me && ce !== "snapped-right" ? u("right") : u(null);
  }, [c, s, e]);
  return H(() => {
    s || b(o.current);
  }, [o.current.x, o.current.y, s]), H(() => () => {
    document.removeEventListener("mousemove", q), document.removeEventListener("mouseup", X);
  }, [q, X]), H(() => {
    c || (l(!1), u(null), w(!1), x(0));
  }, [c]), {
    position: h,
    isDragging: s,
    isUnsnapping: p,
    snapHint: f,
    isExpanded: m,
    snapBarPosition: S,
    dragRegionProps: { onMouseDown: J },
    hoverZoneProps: {
      onMouseEnter: D,
      onMouseLeave: te,
      onMouseMove: K
    }
  };
}
const _n = {
  fg: {
    default: "#0E0E0E",
    muted: "#666666",
    disabled: "#B7B7B7",
    accent: "#0862D1",
    success: "#1B754F",
    warning: "#925B20",
    danger: "#C32D38",
    onStrong: "#FFFFFF"
  },
  bg: {
    base: "#FFFFFF",
    default: "#F2F2F2",
    inset: "#F9F9F9",
    muted: "#E7E7E7",
    strong: "#0E0E0E",
    accentDefault: "#F4F5FD",
    accentStrong: "#0072F0",
    successDefault: "#EDF8F2",
    successStrong: "#15865B",
    warningDefault: "#FEF5D3",
    warningStrong: "#AB6500",
    dangerDefault: "#FEF3F2",
    dangerStrong: "#DB3642"
  }
}, qr = {
  fg: {
    default: "#FFFFFF",
    muted: "#9B9B9B",
    disabled: "#4A4A4A",
    accent: "#4389EC",
    success: "#439A71",
    warning: "#B97F1F",
    danger: "#DD6363",
    onStrong: "#0E0E0E"
  },
  bg: {
    base: "#0E0E0E",
    default: "#202020",
    inset: "#171717",
    muted: "#3A3A3A",
    strong: "#FFFFFF",
    accentDefault: "#131B30",
    accentStrong: "#287AE7",
    successDefault: "#041E11",
    successStrong: "#208C60",
    warningDefault: "#281803",
    warningStrong: "#A87012",
    dangerDefault: "#321112",
    dangerStrong: "#D8484D"
  }
};
function ed() {
  return typeof window < "u" && window.matchMedia("(prefers-color-scheme: dark)").matches ? qr : _n;
}
const td = _n;
function nd(e) {
  return e.replace("#", "");
}
const rd = [
  { key: "tl", style: { top: -4, left: -4 } },
  { key: "tc", style: { top: -5, left: "calc(50% - 5px)" } },
  { key: "tr", style: { top: -4, right: -4 } },
  { key: "ml", style: { top: "calc(50% - 5px)", left: -5 } },
  { key: "mr", style: { top: "calc(50% - 5px)", right: -5 } },
  { key: "bl", style: { bottom: -4, left: -4 } },
  { key: "bc", style: { bottom: -5, left: "calc(50% - 5px)" } },
  { key: "br", style: { bottom: -4, right: -4 } }
], Zr = "_field_2uzym_34", Gr = "_padding_2uzym_45", Yr = "_stack_2uzym_49", Xr = "_label_2uzym_53", Jr = "_options_2uzym_17", Kr = "_labelPrimary_2uzym_78", Qr = "_indent_2uzym_82", eo = "_mini_2uzym_87", to = "_object_2uzym_117", no = "_objectFlex_2uzym_129", ro = "_collapsibleWrapper_2uzym_136", oo = "_open_2uzym_147", io = "_collapsible_2uzym_136", he = {
  field: Zr,
  padding: Gr,
  stack: Yr,
  label: Xr,
  options: Jr,
  labelPrimary: Kr,
  indent: Qr,
  mini: eo,
  object: to,
  objectFlex: no,
  collapsibleWrapper: ro,
  open: oo,
  collapsible: io
};
function mt(...e) {
  return e.filter(Boolean).join(" ");
}
function ao({
  children: e,
  className: t,
  padding: n = !0,
  stack: o = !1
}) {
  const a = _(
    () => mt(he.field, t, n && he.padding, o && he.stack),
    [t, n, o]
  );
  return /* @__PURE__ */ r("div", { className: a, children: e });
}
function so({
  children: e,
  primary: t = !1,
  indent: n = !1,
  mini: o = !1,
  options: a = null,
  ...i
}) {
  const c = _(
    () => mt(
      he.label,
      t && he.labelPrimary,
      n && he.indent,
      o && he.mini
    ),
    [t, n, o]
  );
  return /* @__PURE__ */ g("div", { className: c, children: [
    /* @__PURE__ */ r("label", { ...i, onClick: (s) => s.stopPropagation(), children: e }),
    /* @__PURE__ */ r("div", { className: he.options, children: a })
  ] });
}
function lo({
  children: e,
  flexColumn: t = !1,
  column: n = "auto / span 2"
}) {
  const o = _(
    () => mt(he.object, t && he.objectFlex),
    [t]
  ), a = _(
    () => ({ gridColumn: n }),
    [n]
  );
  return /* @__PURE__ */ r("div", { className: o, style: a, children: e });
}
const jt = 350;
function co({ children: e, collapsed: t = !1 }) {
  const n = !t, o = F(null), a = F(null), i = F(n ? "auto" : 0), c = _(
    () => mt(he.collapsibleWrapper, n && he.open),
    [n]
  ), s = _(
    () => ({
      // Cast via Record to satisfy CSSProperties typing for custom properties.
      ...n ? {} : {},
      "--height": n ? "auto" : 0,
      "--duration": `${jt}ms`
    }),
    [n]
  );
  return H(() => {
    const l = o.current, p = a.current;
    if (!(!l || !p))
      if (n) {
        const d = p.scrollHeight;
        i.current = d, l.style.setProperty("--height", `${d}px`);
        const h = setTimeout(() => {
          i.current = "auto", l.style.setProperty("--height", "auto");
        }, jt);
        return () => clearTimeout(h);
      } else {
        if (i.current === "auto") {
          const d = p.scrollHeight;
          l.style.setProperty("--height", `${d}px`), p.offsetHeight;
        }
        l.style.setProperty("--height", "0"), i.current = 0;
        return;
      }
  }, [n]), /* @__PURE__ */ r("div", { ref: o, className: c, style: s, children: /* @__PURE__ */ r("div", { ref: a, className: he.collapsible, children: e }) });
}
const uo = A(so), po = A(lo), ho = A(co), B = A(ao);
B.Label = uo;
B.Object = po;
B.Collapsible = ho;
const mo = "_container_e5lu1_8", fo = "_focused_e5lu1_27", go = "_scrubbing_e5lu1_32", bo = "_scrubArea_e5lu1_38", vo = "_horizontalScrub_e5lu1_49", yo = "_iconSlot_e5lu1_53", xo = "_inputEl_e5lu1_72", wo = "_stepper_e5lu1_101", ko = "_stepperBtn_e5lu1_124", _o = "_top_e5lu1_149", Fo = "_bottom_e5lu1_154", Co = "_stepperLeft_e5lu1_170", de = {
  container: mo,
  focused: fo,
  scrubbing: go,
  scrubArea: bo,
  horizontalScrub: vo,
  iconSlot: yo,
  inputEl: xo,
  stepper: wo,
  stepperBtn: ko,
  top: _o,
  bottom: Fo,
  stepperLeft: Co
}, So = 2, Ro = () => {
};
function Lo({
  onStep: e,
  onBlur: t = Ro,
  value: n,
  min: o,
  max: a,
  isHorizontalScrub: i = !1
}) {
  const [c, s] = k(!1), [l, p] = k(!1), [d, h] = k(!1), [b, f] = k(!1), [u, m] = k(null), w = F(null), S = F(null), x = F(null), v = F(e), E = F(t);
  return H(() => {
    v.current = e, E.current = t;
  }, [e, t]), H(() => {
    if (typeof n != "number") return;
    const M = typeof a == "number" && n >= a, L = typeof o == "number" && n <= o;
    if (h(M), f(L), !l) {
      document.documentElement.dataset.handleResize = "";
      return;
    }
    const T = i ? "wResize" : "sResize", $ = i ? "eResize" : "nResize", O = i ? "ewResize" : "nsResize";
    M ? document.documentElement.dataset.handleResize = T : L ? document.documentElement.dataset.handleResize = $ : document.documentElement.dataset.handleResize = O;
  }, [l, n, o, a, i]), H(() => {
    let M = !1, L = null, T = null;
    const $ = S.current, O = x.current, N = w.current, I = {
      lastSteps: 0,
      trackedSteps: 0,
      hasDragged: !1,
      isFirst: !1,
      startCoord: 0
    }, W = () => {
      document.removeEventListener("mouseup", W), document.removeEventListener("mousemove", Y), I.hasDragged = !1, M = !1, L && clearTimeout(L), T && clearInterval(T), E.current(), N == null || N.blur(), $ == null || $.blur(), O == null || O.blur(), s(!1), p(!1), m(null);
    }, Y = (D) => {
      let K = (i ? D.clientX : D.clientY) - I.startCoord;
      if (i && (K *= -1), !I.hasDragged && Math.abs(K) < So)
        return;
      I.hasDragged || (p(!0), K = K ? 1 : -1, I.hasDragged = !0, L && clearTimeout(L), T && clearInterval(T));
      const P = K - I.lastSteps;
      if (I.lastSteps = K, !P) return;
      const z = i ? P < 0 ? "left" : "right" : P < 0 ? "up" : "down";
      m(z), I.trackedSteps += P, v.current(-I.trackedSteps, I.isFirst, !0), I.isFirst = !1;
    }, V = (D, te, K) => {
      M || (M = !0, I.trackedSteps = 0, I.lastSteps = 0, I.startCoord = i ? D.clientX : D.clientY, I.isFirst = !0, s(!0), K && typeof te == "number" && v.current(te, !0, !1), L = setTimeout(() => {
        T = setInterval(() => {
          typeof te == "number" && v.current(te, !0, !1);
        }, 50);
      }, 500), document.addEventListener("mouseup", W), document.addEventListener("mousemove", Y));
    }, q = (D, te, K) => (P) => {
      P.button === 0 && (m(D), V(P, te, K));
    }, X = q("up", 1, !0), J = q("down", -1, !0), oe = q(null, null, !1);
    return $ == null || $.addEventListener("mousedown", X), O == null || O.addEventListener("mousedown", J), N == null || N.addEventListener("mousedown", oe), () => {
      T && clearInterval(T), L && clearTimeout(L), document.removeEventListener("mouseup", W), document.removeEventListener("mousemove", Y), $ == null || $.removeEventListener("mousedown", X), O == null || O.removeEventListener("mousedown", J), N == null || N.removeEventListener("mousedown", oe);
    };
  }, [i]), _(
    () => ({
      scrubRef: w,
      upRef: S,
      downRef: x,
      isActive: c,
      isDragging: l,
      isMax: d,
      isMin: b,
      activeDirection: u
    }),
    [c, l, d, b, u]
  );
}
function Eo(e) {
  const t = e.match(/^(-?\d*\.?\d*)\s*([\u00C0-\u00FFa-zA-Z%°]*)$/);
  if (!t) return { numStr: e, unit: "" };
  const [, n, o] = t;
  return { numStr: n, unit: o };
}
function Fn(e, t, n = {}) {
  if (!t.length)
    return {
      unit: "",
      min: n.min ?? -1 / 0,
      max: n.max ?? 1 / 0,
      step: n.step ?? 1,
      shiftStep: n.shiftStep ?? 10,
      precision: n.precision ?? 0,
      defaultValue: n.defaultValue ?? 0
    };
  const o = t.map((i) => typeof i == "string" ? { unit: i } : i), a = o.find((i) => i.unit === e) ?? o[0];
  return {
    unit: a.unit,
    min: a.min ?? n.min ?? -1 / 0,
    max: a.max ?? n.max ?? 1 / 0,
    step: a.step ?? n.step ?? 1,
    shiftStep: a.shiftStep ?? n.shiftStep ?? (a.step ?? 1) * 10,
    precision: a.precision ?? n.precision ?? 0,
    defaultValue: a.defaultValue ?? n.defaultValue ?? 0
  };
}
function Cn(e, t, n) {
  return Math.max(t, Math.min(n, e));
}
function Sn(e, t) {
  if (!Number.isFinite(t) || t < 0) return e;
  const n = Math.pow(10, t);
  return Math.round(e * n) / n;
}
function Ye(e, t) {
  return Number.isFinite(e) ? t <= 0 ? String(Math.round(e)) : e.toFixed(t).replace(/\.?0+$/, "") : "0";
}
function Mo(e, t, n, o) {
  const a = n.step;
  let i = e + t * a;
  return i = Cn(i, n.min, n.max), i = Sn(i, n.precision), i;
}
function Io(e, t, n = {}, { clamp: o = !0 } = {}) {
  const { numStr: a, unit: i } = Eo(e), c = Fn(i, t, n);
  let s = parseFloat(a);
  return Number.isNaN(s) && (s = c.defaultValue), o && (s = Cn(s, c.min, c.max)), s = Sn(s, c.precision), {
    value: s,
    unit: c.unit,
    formatted: Ye(s, c.precision) + c.unit
  };
}
function No({
  id: e,
  value: t,
  onChange: n,
  units: o = ["px"],
  min: a,
  max: i,
  step: c,
  precision: s,
  icon: l,
  stepperSide: p = "right",
  scrubDirection: d = "vertical",
  stepper: h = !0,
  onInteractionStart: b,
  onInteractionEnd: f
}) {
  const u = d === "horizontal", m = _(
    () => {
      var D;
      return Fn(
        typeof o[0] == "string" ? o[0] : (D = o[0]) == null ? void 0 : D.unit,
        o,
        {
          min: a,
          max: i,
          step: c,
          precision: s,
          defaultValue: t
        }
      );
    },
    [o, a, i, c, s, t]
  ), [w, S] = k(
    () => Ye(t, m.precision) + m.unit
  ), [x, v] = k(!1);
  H(() => {
    x || S(Ye(t, m.precision) + m.unit);
  }, [t, m.precision, m.unit, x]);
  const E = F(t);
  E.current = t;
  const M = C(
    (D, te, K) => {
      te && !K && (b == null || b());
      const P = Mo(
        E.current,
        D,
        m
      );
      P !== E.current && (E.current = P, n({
        value: P,
        unit: m.unit,
        formatted: Ye(P, m.precision) + m.unit
      }));
    },
    [m, n, b]
  ), L = C(() => {
    f == null || f();
  }, [f]), {
    scrubRef: T,
    upRef: $,
    downRef: O,
    isActive: N,
    isDragging: I,
    isMax: W,
    isMin: Y
  } = Lo({
    onStep: M,
    onBlur: L,
    value: t,
    min: m.min,
    max: m.max,
    isHorizontalScrub: u
  }), V = C(() => v(!0), []), q = C(() => {
    v(!1);
    const D = Io(w, o, {
      min: m.min,
      max: m.max,
      step: m.step,
      precision: m.precision,
      defaultValue: m.defaultValue
    });
    D.value !== t ? n(D) : S(D.formatted);
  }, [w, o, m, t, n]), X = C(
    (D) => {
      S(D.target.value);
    },
    []
  ), J = C(
    (D) => {
      D.key === "Enter" ? D.target.blur() : D.key === "Escape" ? (S(Ye(t, m.precision) + m.unit), D.target.blur()) : D.key === "ArrowUp" ? (D.preventDefault(), M(D.shiftKey ? 10 : 1, !0, !1)) : D.key === "ArrowDown" && (D.preventDefault(), M(D.shiftKey ? -10 : -1, !0, !1));
    },
    [t, m.precision, m.unit, M]
  ), oe = [
    de.container,
    x && de.focused,
    (N || I) && de.scrubbing,
    u && de.horizontalScrub,
    p === "left" && de.stepperLeft
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g("div", { className: oe, children: [
    /* @__PURE__ */ r(
      "button",
      {
        ref: T,
        className: de.scrubArea,
        tabIndex: -1,
        "aria-label": "Scrub to change value",
        type: "button"
      }
    ),
    l && /* @__PURE__ */ r("div", { className: de.iconSlot, children: l }),
    /* @__PURE__ */ r(
      "input",
      {
        id: e,
        className: de.inputEl,
        type: "text",
        inputMode: "decimal",
        value: w,
        onChange: X,
        onFocus: V,
        onBlur: q,
        onKeyDown: J
      }
    ),
    h && /* @__PURE__ */ g("div", { className: de.stepper, children: [
      /* @__PURE__ */ r(
        "button",
        {
          ref: $,
          type: "button",
          className: `${de.stepperBtn} ${de.top}`,
          tabIndex: -1,
          disabled: W,
          "aria-label": "Step up",
          children: /* @__PURE__ */ r(Wt, {})
        }
      ),
      /* @__PURE__ */ r(
        "button",
        {
          ref: O,
          type: "button",
          className: `${de.stepperBtn} ${de.bottom}`,
          tabIndex: -1,
          disabled: Y,
          "aria-label": "Step down",
          children: /* @__PURE__ */ r(Wt, {})
        }
      )
    ] })
  ] });
}
function Wt() {
  return /* @__PURE__ */ r("svg", { viewBox: "0 0 10 10", fill: "none", children: /* @__PURE__ */ r("path", { d: "M2 7L5 4L8 7", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
const pe = A(No), Ao = "_container_b23ne_9", To = "_dot_b23ne_28", Bo = "_active_b23ne_57", xt = {
  container: Ao,
  dot: To,
  active: Bo
}, Ho = [
  [0, 0],
  [50, 0],
  [100, 0],
  [0, 50],
  [50, 50],
  [100, 50],
  [0, 100],
  [50, 100],
  [100, 100]
];
function $o({
  value: e,
  onChange: t,
  "aria-label": n = "Transform origin"
}) {
  const o = C(
    (a, i) => () => t({ x: a, y: i }),
    [t]
  );
  return /* @__PURE__ */ r("div", { className: xt.container, role: "group", "aria-label": n, children: Ho.map(([a, i]) => {
    const c = e.x === a && e.y === i;
    return /* @__PURE__ */ r(
      "button",
      {
        type: "button",
        className: `${xt.dot}${c ? " " + xt.active : ""}`,
        onClick: o(a, i),
        "aria-label": `Anchor ${a}% ${i}%`,
        "aria-pressed": c
      },
      `${a}-${i}`
    );
  }) });
}
const Oo = A($o);
function Do({ children: e, expanded: t = !0 }) {
  return t ? /* @__PURE__ */ r("div", { style: { display: "contents" }, children: e }) : null;
}
const Po = A(Do);
function zo({
  children: e,
  className: t,
  defaultVisibleCount: n,
  labelExpand: o = "More",
  labelCollapse: a = "Less"
}) {
  const [i, c] = k(!1), s = C(() => c((h) => !h), []), l = _(
    () => sr.Children.toArray(e).filter(Boolean),
    [e]
  ), p = typeof n == "number" && l.length > n, d = p && !i ? l.slice(0, n) : l;
  return /* @__PURE__ */ g(
    "div",
    {
      className: t,
      style: { display: "flex", flexDirection: "column", gap: "var(--proui-field-gap, 8px)" },
      children: [
        d,
        p && /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            onClick: s,
            style: {
              alignSelf: "flex-end",
              background: "transparent",
              border: "none",
              color: "var(--rosetta-fg-muted, #666666)",
              font: "inherit",
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              cursor: "pointer",
              padding: "4px 0"
            },
            children: i ? a : o
          }
        )
      ]
    }
  );
}
const jo = A(zo);
jo.Item = Po;
const re = {
  width: 22,
  height: 22,
  viewBox: "0 0 22 22",
  xmlns: "http://www.w3.org/2000/svg"
};
function Rn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,16H6V6h10v10ZM8,14h6v-6h-6v6Z" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "2", y: "18", width: "18", height: "2" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "2", y: "2", width: "18", height: "2" })
  ] });
}
function Ln(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "2", y: "3", width: "2", height: "16" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "18", y: "3", width: "2", height: "16" }),
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,16H6V6h10v10ZM8,14h6v-6h-6v6Z" })
  ] });
}
function En(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,16H6V6h10v10ZM8,14h6v-6h-6v6Z" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "2", y: "2", width: "18", height: "2" })
  ] });
}
function Mn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,16H6V6h10v10ZM8,14h6v-6h-6v6Z" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "2", y: "18", width: "18", height: "2" })
  ] });
}
function In(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,6v10H6V6h10ZM14,14v-6h-6v6h6Z" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "-6", y: "10", width: "18", height: "2", transform: "translate(-8 14) rotate(-90)" })
  ] });
}
function Nn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("path", { fill: "currentColor", d: "M16,6v10H6V6h10ZM14,14v-6h-6v6h6Z" }),
    /* @__PURE__ */ r("rect", { fill: "currentColor", x: "10", y: "10", width: "18", height: "2", transform: "translate(8 30) rotate(-90)" })
  ] });
}
function An(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, children: /* @__PURE__ */ r(
    "path",
    {
      fill: "currentColor",
      d: "M11 3l5 7a6 6 0 1 1-10 0l5-7Zm0 3L7.5 11A4.5 4.5 0 1 0 14.5 11L11 6Z"
    }
  ) });
}
function Tn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("circle", { cx: "11", cy: "11", r: "7", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
    /* @__PURE__ */ r("line", { x1: "11", y1: "11", x2: "11", y2: "5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }),
    /* @__PURE__ */ r("circle", { cx: "11", cy: "11", r: "1.3", fill: "currentColor" })
  ] });
}
function Bn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, children: [
    /* @__PURE__ */ r("rect", { x: "5", y: "5", width: "12", height: "12", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
    /* @__PURE__ */ r("path", { d: "M8 8h6v6", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function Hn(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, children: /* @__PURE__ */ r("path", { d: "M7 5h10l-2 12H5l2-12Z", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinejoin: "round" }) });
}
function $n(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, children: /* @__PURE__ */ r("path", { d: "M6 4v14l10-3V7L6 4Z", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinejoin: "round" }) });
}
function On(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, children: /* @__PURE__ */ r(
    "path",
    {
      d: "M6 11h10m-3-3 3 3-3 3",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function Dn(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, children: /* @__PURE__ */ r(
    "path",
    {
      d: "M11 6v10m-3-3 3 3 3-3",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function Wo(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, fill: "none", children: [
    /* @__PURE__ */ r("circle", { cx: "5", cy: "11", r: "1.3", fill: "currentColor" }),
    /* @__PURE__ */ r("circle", { cx: "11", cy: "11", r: "1.3", fill: "currentColor" }),
    /* @__PURE__ */ r("circle", { cx: "17", cy: "11", r: "1.3", fill: "currentColor" })
  ] });
}
function Uo(e) {
  return /* @__PURE__ */ g("svg", { width: 8, height: 8, viewBox: "0 0 8 8", fill: "none", xmlns: "http://www.w3.org/2000/svg", ...e, children: [
    /* @__PURE__ */ r("path", { d: "M1 1L7 7", stroke: "currentColor", strokeWidth: 2 }),
    /* @__PURE__ */ r("path", { d: "M7 1L1 7", stroke: "currentColor", strokeWidth: 2 })
  ] });
}
function Pn(e) {
  return /* @__PURE__ */ r("svg", { ...re, ...e, fill: "none", children: /* @__PURE__ */ r(
    "path",
    {
      d: "M10 7h-3a4 4 0 0 0 0 8h3m2-8h3a4 4 0 0 1 0 8h-3m-3-4h6",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round"
    }
  ) });
}
function zn(e) {
  return /* @__PURE__ */ g("svg", { ...re, ...e, fill: "none", children: [
    /* @__PURE__ */ r(
      "path",
      {
        d: "M10 7h-3a4 4 0 0 0 0 8h3m2-8h3a4 4 0 0 1 0 8h-3",
        stroke: "currentColor",
        strokeWidth: "1.5",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ r("path", { d: "M8 4 L14 18", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
  ] });
}
function Vo(e) {
  return /* @__PURE__ */ r("svg", { width: 10, height: 10, viewBox: "0 0 10 10", fill: "none", xmlns: "http://www.w3.org/2000/svg", ...e, children: /* @__PURE__ */ r("path", { d: "M2 3L5 6L8 3", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
const od = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ChevronDownIcon: Vo,
  LinkIcon: Pn,
  MoreIcon: Wo,
  OffsetXIcon: On,
  OffsetYIcon: Dn,
  OpacityIcon: An,
  PaddingBottomIcon: Mn,
  PaddingHorizontalIcon: Ln,
  PaddingLeftIcon: In,
  PaddingRightIcon: Nn,
  PaddingTopIcon: En,
  PaddingVerticalIcon: Rn,
  ResetIcon: Uo,
  RotateIcon: Tn,
  ScaleIcon: Bn,
  SkewXIcon: Hn,
  SkewYIcon: $n,
  UnlinkIcon: zn
}, Symbol.toStringTag, { value: "Module" }));
function qo({ linked: e, onToggle: t, className: n }) {
  const o = F(null), a = C(() => {
    var s, l;
    (l = (s = o.current) == null ? void 0 : s.blur) == null || l.call(s), t();
  }, [t]), i = e ? "Unlink" : "Link";
  return /* @__PURE__ */ r(
    "button",
    {
      ref: o,
      type: "button",
      className: n,
      onClick: a,
      title: i,
      "aria-label": i,
      "aria-pressed": !e,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 22,
        height: 22,
        padding: 0,
        background: "transparent",
        border: "none",
        color: "var(--rosetta-fg-muted, #666666)",
        cursor: "pointer",
        borderRadius: 4,
        transition: "color 0.15s ease, background 0.15s ease"
      },
      onMouseEnter: (s) => {
        s.currentTarget.style.color = "var(--rosetta-fg-default, #0E0E0E)", s.currentTarget.style.background = "var(--rosetta-bg-default, #F2F2F2)";
      },
      onMouseLeave: (s) => {
        s.currentTarget.style.color = "var(--rosetta-fg-muted, #666666)", s.currentTarget.style.background = "transparent";
      },
      children: /* @__PURE__ */ r(e ? Pn : zn, { width: 14, height: 14 })
    }
  );
}
const Zo = A(qo), Go = "_container_11vv2_9", Yo = "_option_11vv2_21", Xo = "_selected_11vv2_44", wt = {
  container: Go,
  option: Yo,
  selected: Xo
};
function Jo({
  value: e,
  options: t,
  onChange: n,
  labels: o,
  "aria-label": a,
  className: i
}) {
  const c = C(
    (s) => () => {
      s !== e && n(s);
    },
    [e, n]
  );
  return /* @__PURE__ */ r(
    "div",
    {
      role: "radiogroup",
      "aria-label": a,
      className: `${wt.container}${i ? " " + i : ""}`,
      children: t.map((s) => {
        const l = s === e, p = (o == null ? void 0 : o[s]) ?? Ko(s);
        return /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": l,
            onClick: c(s),
            className: `${wt.option}${l ? " " + wt.selected : ""}`,
            children: p
          },
          s
        );
      })
    }
  );
}
function Ko(e) {
  return e && e.charAt(0).toUpperCase() + e.slice(1);
}
const id = A(Jo), Qo = "_trigger_mpriv_7", ei = "_open_mpriv_30", ti = "_label_mpriv_35", ni = "_chevron_mpriv_43", ri = "_popover_mpriv_55", oi = "_option_mpriv_69", ii = "_selected_mpriv_86", Ie = {
  trigger: Qo,
  open: ei,
  label: ti,
  chevron: ni,
  popover: ri,
  option: oi,
  selected: ii
};
function ai({
  value: e,
  options: t,
  onChange: n,
  labels: o,
  "aria-label": a,
  className: i
}) {
  const [c, s] = k(!1), [l, p] = k(null), d = F(null), h = F(null);
  bn(() => {
    if (!c) return;
    const u = () => {
      d.current && p(d.current.getBoundingClientRect());
    };
    return u(), window.addEventListener("scroll", u, !0), window.addEventListener("resize", u), () => {
      window.removeEventListener("scroll", u, !0), window.removeEventListener("resize", u);
    };
  }, [c]), H(() => {
    if (!c) return;
    const u = (m) => {
      var S, x;
      const w = m.target;
      (S = h.current) != null && S.contains(w) || (x = d.current) != null && x.contains(w) || s(!1);
    };
    return document.addEventListener("pointerdown", u), () => document.removeEventListener("pointerdown", u);
  }, [c]);
  const b = C(
    (u) => () => {
      n(u), s(!1);
    },
    [n]
  ), f = (o == null ? void 0 : o[e]) ?? Ut(e);
  return /* @__PURE__ */ g(ie, { children: [
    /* @__PURE__ */ g(
      "button",
      {
        ref: d,
        type: "button",
        "aria-label": a,
        "aria-haspopup": "listbox",
        "aria-expanded": c,
        onClick: () => s((u) => !u),
        className: `${Ie.trigger}${c ? " " + Ie.open : ""}${i ? " " + i : ""}`,
        children: [
          /* @__PURE__ */ r("span", { className: Ie.label, children: f }),
          /* @__PURE__ */ r("svg", { className: Ie.chevron, width: "12", height: "12", viewBox: "0 0 12 12", fill: "none", children: /* @__PURE__ */ r("path", { d: "M3 5L6 8L9 5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) })
        ]
      }
    ),
    c && l && Je(
      /* @__PURE__ */ r(
        "div",
        {
          ref: h,
          role: "listbox",
          "aria-label": a,
          className: Ie.popover,
          style: {
            top: l.bottom + 6,
            left: l.left,
            width: l.width
          },
          children: t.map((u) => {
            const m = u === e, w = (o == null ? void 0 : o[u]) ?? Ut(u);
            return /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                role: "option",
                "aria-selected": m,
                onClick: b(u),
                className: `${Ie.option}${m ? " " + Ie.selected : ""}`,
                children: w
              },
              u
            );
          })
        }
      ),
      document.body
    )
  ] });
}
function Ut(e) {
  return e && e.charAt(0).toUpperCase() + e.slice(1);
}
const ad = A(ai);
function si({
  value: e,
  onChange: t,
  linked: n,
  onLinkChange: o,
  min: a = 0,
  max: i = 200,
  step: c = 1
}) {
  const s = _(
    () => e.top === e.bottom && e.left === e.right,
    // Intentionally only read on mount — subsequent value changes from
    // stepping shouldn't re-flip the link state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  ), [l, p] = k(s), d = n ?? l, h = F(null), b = F(null), f = _(() => [{ unit: "px", min: a, max: i, step: c, precision: 0 }], [a, i, c]), u = C(() => {
    var x, v;
    d ? h.current && t({
      top: e.top,
      bottom: h.current.bottom,
      left: ((x = b.current) == null ? void 0 : x.left) ?? e.left,
      right: ((v = b.current) == null ? void 0 : v.right) ?? e.right
    }) : (h.current = { top: e.top, bottom: e.bottom }, b.current = { left: e.left, right: e.right }, t({
      top: e.top,
      bottom: e.top,
      left: e.left,
      right: e.left
    })), o ? o(!d) : p((E) => !E);
  }, [d, e, t, o]), m = C(
    ({ value: x }) => {
      t({ ...e, top: x, bottom: x });
    },
    [e, t]
  ), w = C(
    ({ value: x }) => {
      t({ ...e, left: x, right: x });
    },
    [e, t]
  ), S = C(
    (x) => ({ value: v }) => {
      t({ ...e, [x]: v });
    },
    [e, t]
  );
  return /* @__PURE__ */ g(ie, { children: [
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(
        B.Label,
        {
          htmlFor: "padding-top",
          options: /* @__PURE__ */ r(Zo, { linked: d, onToggle: u }),
          children: "Padding"
        }
      ) }),
      d ? /* @__PURE__ */ g(ie, { children: [
        /* @__PURE__ */ r(B.Object, { column: "3 / span 2", children: /* @__PURE__ */ r(
          pe,
          {
            id: "padding-top",
            value: e.top,
            units: f,
            icon: /* @__PURE__ */ r(Rn, {}),
            onChange: m
          }
        ) }),
        /* @__PURE__ */ r(B.Object, { column: "5 / span 2", children: /* @__PURE__ */ r(
          pe,
          {
            id: "padding-left",
            value: e.left,
            units: f,
            icon: /* @__PURE__ */ r(Ln, {}),
            onChange: w
          }
        ) })
      ] }) : /* @__PURE__ */ g(ie, { children: [
        /* @__PURE__ */ r(B.Object, { column: "3 / span 2", children: /* @__PURE__ */ r(
          pe,
          {
            id: "padding-top",
            value: e.top,
            units: f,
            icon: /* @__PURE__ */ r(En, {}),
            onChange: S("top")
          }
        ) }),
        /* @__PURE__ */ r(B.Object, { column: "5 / span 2", children: /* @__PURE__ */ r(
          pe,
          {
            id: "padding-right",
            value: e.right,
            units: f,
            icon: /* @__PURE__ */ r(Nn, {}),
            onChange: S("right")
          }
        ) })
      ] })
    ] }),
    !d && /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "3 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "padding-bottom",
          value: e.bottom,
          units: f,
          icon: /* @__PURE__ */ r(Mn, {}),
          onChange: S("bottom")
        }
      ) }),
      /* @__PURE__ */ r(B.Object, { column: "5 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "padding-left",
          value: e.left,
          units: f,
          icon: /* @__PURE__ */ r(In, {}),
          onChange: S("left")
        }
      ) })
    ] })
  ] });
}
const sd = A(si);
function li({ value: e, onChange: t }) {
  const n = _(() => [{ unit: "%", min: 0, max: 100, step: 1, precision: 0 }], []), o = _(() => [{ unit: "°", min: -360, max: 360, step: 1, precision: 0 }], []), a = _(() => [{ unit: "%", min: 0, max: 500, step: 1, precision: 0 }], []), i = _(() => [{ unit: "°", min: -180, max: 180, step: 1, precision: 0 }], []), c = _(() => [{ unit: "px", min: -500, max: 500, step: 1, precision: 0 }], []), s = C(
    (p) => ({ value: d }) => t({ [p]: d }),
    [t]
  ), l = C(
    (p) => t({ anchor: p }),
    [t]
  );
  return /* @__PURE__ */ g(ie, { children: [
    /* @__PURE__ */ r(B, { children: /* @__PURE__ */ r(B.Object, { column: "1 / span 6", children: /* @__PURE__ */ r(B.Label, { primary: !0, children: "Transforms" }) }) }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { htmlFor: "opacity", children: "Opacity" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / -1", children: /* @__PURE__ */ r(
        pe,
        {
          id: "opacity",
          value: e.opacity,
          units: n,
          icon: /* @__PURE__ */ r(An, {}),
          onChange: s("opacity")
        }
      ) })
    ] }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { htmlFor: "rotate", children: "Rotate" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / -1", children: /* @__PURE__ */ r(
        pe,
        {
          id: "rotate",
          value: e.rotate,
          units: o,
          icon: /* @__PURE__ */ r(Tn, {}),
          onChange: s("rotate")
        }
      ) })
    ] }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { htmlFor: "scale", children: "Scale" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / -1", children: /* @__PURE__ */ r(
        pe,
        {
          id: "scale",
          value: e.scale,
          units: a,
          icon: /* @__PURE__ */ r(Bn, {}),
          onChange: s("scale")
        }
      ) })
    ] }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { htmlFor: "skew-x", children: "Skew" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "skew-x",
          value: e.skewX,
          units: i,
          icon: /* @__PURE__ */ r(Hn, {}),
          onChange: s("skewX")
        }
      ) }),
      /* @__PURE__ */ r(B.Object, { column: "5 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "skew-y",
          value: e.skewY,
          units: i,
          icon: /* @__PURE__ */ r($n, {}),
          onChange: s("skewY")
        }
      ) })
    ] }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { htmlFor: "offset-x", children: "Offset" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "offset-x",
          value: e.offsetX,
          units: c,
          icon: /* @__PURE__ */ r(On, {}),
          onChange: s("offsetX")
        }
      ) }),
      /* @__PURE__ */ r(B.Object, { column: "5 / span 2", children: /* @__PURE__ */ r(
        pe,
        {
          id: "offset-y",
          value: e.offsetY,
          units: c,
          icon: /* @__PURE__ */ r(Dn, {}),
          onChange: s("offsetY")
        }
      ) })
    ] }),
    /* @__PURE__ */ g(B, { children: [
      /* @__PURE__ */ r(B.Object, { column: "1 / span 2", children: /* @__PURE__ */ r(B.Label, { children: "Anchor" }) }),
      /* @__PURE__ */ r(B.Object, { column: "3 / -1", children: /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ r(Oo, { value: e.anchor, onChange: l }) }) })
    ] })
  ] });
}
const ld = A(li);
function ft(e, t = 0, n = 0) {
  const [o, a] = k(e);
  return H(() => {
    const i = e ? t : n;
    if (i <= 0) {
      a(e);
      return;
    }
    const c = setTimeout(() => a(e), i * 1e3);
    return () => clearTimeout(c);
  }, [e, t, n]), o;
}
function ci(e, t) {
  const [n, o] = k(["site-styles"]), [a, i] = k(0);
  H(() => {
    const s = e.current;
    if (!s) return;
    const l = (p) => {
      const d = p.target;
      if (d.tagName === "A" && d.getAttribute("href")) {
        const h = d.getAttribute("href");
        if (h.startsWith("/")) {
          const b = h.replace("/config/", "").split("/");
          o((f) => {
            const u = [...f];
            return b.forEach((m, w) => {
              u[w] = m;
            }), u;
          }), i(b.length - 1), p.preventDefault();
        }
      }
    };
    return s.addEventListener("click", l), () => s.removeEventListener("click", l);
  }, [e]);
  const c = C(() => {
    i((s) => Math.max(0, s - 1));
  }, []);
  return H(() => {
    t && (o(["site-styles"]), i(0));
  }, [t]), _(() => ({ route: n, depth: a, onBack: c }), [n, a, c]);
}
const di = "_container_191aw_1", ui = "_active_191aw_25", pi = "_current_191aw_29", hi = "_header_191aw_33", at = {
  container: di,
  active: ui,
  current: pi,
  header: hi
}, mi = (...e) => e.filter(Boolean).join(" ");
function fi({ children: e, title: t, description: n, depth: o = 0, isActive: a = !1 }) {
  const i = _(
    () => mi(at.container, a && at.active, a && at.current),
    [a]
  );
  return /* @__PURE__ */ r("div", { className: i, style: { "--depth": o }, children: a && /* @__PURE__ */ g(ie, { children: [
    (t || n) && /* @__PURE__ */ g("div", { className: at.header, children: [
      t && /* @__PURE__ */ r("h1", { children: t }),
      n && /* @__PURE__ */ r("h2", { children: n })
    ] }),
    e
  ] }) });
}
const Nt = A(fi), gi = "_container_thqg8_1", bi = "_wrap_thqg8_7", vi = "_content_thqg8_7", yi = "_fadeup_thqg8_13", xi = "_fadeoutdown_thqg8_19", wi = "_label_thqg8_46", ki = "_buttonBox_thqg8_66", _i = "_active_thqg8_109", Fi = "_disclosure_thqg8_119", Ci = "_disclosureWrapper_thqg8_133", ve = {
  container: gi,
  wrap: bi,
  content: vi,
  fadeup: yi,
  fadeoutdown: xi,
  label: wi,
  buttonBox: ki,
  active: _i,
  disclosure: Fi,
  disclosureWrapper: Ci
}, Rt = (...e) => e.filter(Boolean).join(" ");
function Vt({
  active: e = !1,
  children: t,
  className: n,
  onClick: o,
  tag: a = "button",
  ...i
}) {
  const [c, s] = k(!1), l = _(
    () => Rt(n, ve.buttonBox, c && "hover", e && ve.active),
    [n, c, e]
  ), p = C(() => s(!0), []), d = C(() => s(!1), []);
  return /* @__PURE__ */ r(
    a,
    {
      className: l,
      onMouseEnter: p,
      onMouseLeave: d,
      onClick: (b) => {
        s(!1), o == null || o(b);
      },
      tabIndex: 0,
      ...i,
      children: t
    }
  );
}
function Si() {
  return /* @__PURE__ */ r("svg", { viewBox: "0 0 8 14", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ r("path", { d: "M1 1l6 6-6 6", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function Ri({
  active: e = !1,
  onClick: t,
  children: n,
  disclosure: o,
  wrap: a = !1,
  label: i,
  delayShow: c = 0,
  animateReveal: s = !1,
  isShown: l = !0
}) {
  const p = _(
    () => Rt(
      ve.container,
      a && ve.wrap,
      s && l && ve.fadeup,
      s && !l && ve.fadeoutdown
    ),
    [a, l, s]
  );
  return /* @__PURE__ */ g(
    "div",
    {
      className: p,
      style: { "--animation-delay": `${c}s` },
      children: [
        /* @__PURE__ */ g(Vt, { active: e, onClick: t, children: [
          /* @__PURE__ */ r("div", { className: ve.label, children: i }),
          /* @__PURE__ */ r("div", { className: ve.content, children: n })
        ] }),
        o && /* @__PURE__ */ r("div", { className: ve.disclosureWrapper, children: /* @__PURE__ */ r(
          Vt,
          {
            tag: "a",
            className: Rt(ve.buttonBox, ve.disclosure),
            href: o,
            children: /* @__PURE__ */ r(Si, {})
          }
        ) })
      ]
    }
  );
}
const Ue = A(Ri), Li = "_container_1bxjx_1", Ei = "_label_1bxjx_20", Mi = "_suffix_1bxjx_25", Ii = "_chevron_1bxjx_30", st = {
  container: Li,
  label: Ei,
  suffix: Mi,
  chevron: Ii
};
function Ni() {
  return /* @__PURE__ */ r("svg", { viewBox: "0 0 8 14", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ r(
    "path",
    {
      d: "M1 1l6 6-6 6",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function Ai({ label: e, suffix: t, href: n, ...o }) {
  return /* @__PURE__ */ g("a", { className: st.container, href: n, ...o, children: [
    /* @__PURE__ */ r("div", { className: st.label, children: e }),
    t && /* @__PURE__ */ r("div", { className: st.suffix, children: t }),
    /* @__PURE__ */ r("div", { className: st.chevron, children: /* @__PURE__ */ r(Ni, {}) })
  ] });
}
const Lt = A(Ai), Ti = "_container_19xa4_3", Bi = "_item_19xa4_17", Hi = "_directionInUp_19xa4_31", $i = "_directionInDown_19xa4_35", Oi = "_directionInLeft_19xa4_39", Di = "_directionInRight_19xa4_43", Pi = "_directionOutUp_19xa4_49", zi = "_directionOutDown_19xa4_53", ji = "_directionOutLeft_19xa4_57", Wi = "_directionOutRight_19xa4_61", Ui = "_visible_19xa4_67", Vi = "_animateIn_19xa4_76", qi = "_hidden_19xa4_85", Zi = "_useOpacity_19xa4_99", le = {
  container: Ti,
  item: Bi,
  directionInUp: Hi,
  directionInDown: $i,
  directionInLeft: Oi,
  directionInRight: Di,
  directionOutUp: Pi,
  directionOutDown: zi,
  directionOutLeft: ji,
  directionOutRight: Wi,
  visible: Ui,
  animateIn: Vi,
  hidden: qi,
  useOpacity: Zi
};
function jn(...e) {
  return e.filter(Boolean).join(" ");
}
const Gi = {
  up: le.directionInUp,
  down: le.directionInDown,
  left: le.directionInLeft,
  right: le.directionInRight
}, Yi = {
  up: le.directionOutUp,
  down: le.directionOutDown,
  left: le.directionOutLeft,
  right: le.directionOutRight
}, Wn = vn({
  isHidden: !1
}), Xi = () => yn(Wn), Ji = A(function(t) {
  const {
    child: n,
    className: o,
    delayHide: a = 0,
    delayShow: i = 0,
    duration: c = 0.25,
    distance: s = 0.25,
    animateIn: l = !0,
    directionIn: p = "up",
    directionOut: d = "up",
    useOpacity: h = !0,
    isShown: b,
    onRemoved: f
  } = t, [u, m] = k(!1), [w, S] = k(!1), x = F(null), v = F(), E = F(), M = F(!1), L = F(!1), T = C(() => {
    if (clearTimeout(v.current), clearTimeout(E.current), !l) {
      m(!0);
      return;
    }
    E.current = setTimeout(() => {
      S(!1), m(!0);
    }, 30 + (a + i) * 1e3);
  }, [l, a, i]), $ = C(() => {
    clearTimeout(v.current), clearTimeout(E.current), S(!0), v.current = setTimeout(() => {
      f();
    }, (a + c) * 1e3);
  }, [f, a, c]);
  H(() => {
    if (b) {
      if (M.current)
        return;
      L.current = !1, M.current = !0, T();
      return;
    }
    L.current || (M.current = !1, L.current = !0, $());
  }, [b, T, $]);
  const O = _(
    () => jn(
      o,
      le.item,
      u && le.visible,
      w && le.hidden,
      h && le.useOpacity,
      l && le.animateIn,
      Gi[p],
      Yi[d]
    ),
    [o, u, w, p, d, l, h]
  ), N = _(
    () => ({
      "--swap-duration": `${c}s`,
      "--swap-distance": `${s}rem`
    }),
    [c, s]
  ), I = _(
    () => ({
      isHidden: !u || w
    }),
    [u, w]
  );
  return /* @__PURE__ */ r(Wn.Provider, { value: I, children: /* @__PURE__ */ r("div", { ref: x, style: N, className: O, children: n }) });
});
function Ki(e) {
  const {
    Tag: t = "div",
    animateFirst: n = !1,
    children: o,
    className: a,
    classNameContent: i,
    delayHide: c = 0,
    duration: s = 0.35,
    delayShow: l = 0.2,
    distance: p = 0.25,
    directionIn: d = "up",
    directionOut: h = "up",
    useOpacity: b = !0,
    ...f
  } = e, u = F(!0), [m, w] = k([]), S = C((x) => {
    w((v) => v.filter((E) => E.child !== x));
  }, []);
  return H(() => {
    u.current = !0;
  }, []), H(() => {
    if (!o) {
      w(
        (v) => v.map((E) => ({
          ...E,
          isShown: !1,
          animateIn: !1
        }))
      );
      return;
    }
    const x = n ? !0 : !u.current;
    w((v) => {
      const E = lr.map(o, (L, T) => ({
        child: L,
        key: L.key || T.toString(),
        animateIn: x,
        isShown: !0,
        delayShow: l,
        directionIn: d,
        directionOut: h
      }));
      return [...v.filter((L) => E.every((T) => T.key !== L.key)).map((L) => ({
        ...L,
        isShown: !1,
        delayShow: l,
        animateIn: !1
      })), ...E];
    }), u.current = !1;
  }, [n, o, d, h, l]), /* @__PURE__ */ r(t, { className: jn(a, le.container), ...f, children: m.map(({ animateIn: x, child: v, isShown: E, delayShow: M }) => /* @__PURE__ */ r(
    Ji,
    {
      className: i,
      child: v,
      animateIn: x,
      isShown: E,
      directionIn: d,
      directionOut: h,
      duration: s,
      distance: p,
      onRemoved: () => S(v),
      delayShow: M,
      delayHide: c,
      useOpacity: b
    },
    v.key || "defaultKey"
  )) });
}
const we = A(Ki), He = [
  "white-hsl",
  "lightaccent-hsl",
  "accent-hsl",
  "darkaccent-hsl",
  "black-hsl"
], cd = {
  white: 0,
  lightAccent: 1,
  accent: 2,
  darkAccent: 3,
  black: 4
}, Ee = [
  {
    id: "lightest-1",
    name: "Lightest 1",
    group: "lightest",
    roles: {
      background: 0,
      // white
      text: 4,
      // black
      heading: 4,
      // black
      accent: 2,
      // accent
      buttonBg: 4,
      // black
      buttonText: 0,
      // white
      border: 3,
      // darkAccent
      muted: 3
      // darkAccent
    }
  },
  {
    id: "lightest-2",
    name: "Lightest 2",
    group: "lightest",
    roles: {
      background: 0,
      // white
      text: 3,
      // darkAccent
      heading: 3,
      // darkAccent
      accent: 2,
      // accent
      buttonBg: 2,
      // accent
      buttonText: 0,
      // white
      border: 1,
      // lightAccent
      muted: 2
      // accent
    }
  },
  {
    id: "light-1",
    name: "Light 1",
    group: "light",
    roles: {
      background: 1,
      // lightAccent
      text: 4,
      // black
      heading: 4,
      // black
      accent: 2,
      // accent
      buttonBg: 4,
      // black
      buttonText: 1,
      // lightAccent
      border: 3,
      // darkAccent
      muted: 3
      // darkAccent
    }
  },
  {
    id: "light-2",
    name: "Light 2",
    group: "light",
    roles: {
      background: 1,
      // lightAccent
      text: 3,
      // darkAccent
      heading: 3,
      // darkAccent
      accent: 2,
      // accent
      buttonBg: 2,
      // accent
      buttonText: 0,
      // white
      border: 3,
      // darkAccent
      muted: 3
      // darkAccent
    }
  },
  {
    id: "bright-1",
    name: "Bright 1",
    group: "bright",
    roles: {
      background: 4,
      // black
      text: 2,
      // accent
      heading: 2,
      // accent
      accent: 2,
      // accent
      buttonBg: 2,
      // accent
      buttonText: 4,
      // black
      border: 2,
      // accent
      muted: 2
      // accent
    }
  },
  {
    id: "bright-2",
    name: "Bright 2",
    group: "bright",
    roles: {
      background: 2,
      // accent
      text: 4,
      // black
      heading: 4,
      // black
      accent: 0,
      // white
      buttonBg: 4,
      // black
      buttonText: 2,
      // accent
      border: 4,
      // black
      muted: 3
      // darkAccent
    }
  },
  {
    id: "dark-1",
    name: "Dark 1",
    group: "dark",
    roles: {
      background: 3,
      // darkAccent
      text: 1,
      // lightAccent
      heading: 1,
      // lightAccent
      accent: 2,
      // accent
      buttonBg: 0,
      // white
      buttonText: 3,
      // darkAccent
      border: 1,
      // lightAccent
      muted: 1
      // lightAccent
    }
  },
  {
    id: "dark-2",
    name: "Dark 2",
    group: "dark",
    roles: {
      background: 3,
      // darkAccent
      text: 1,
      // lightAccent
      heading: 1,
      // lightAccent
      accent: 2,
      // accent
      buttonBg: 2,
      // accent
      buttonText: 3,
      // darkAccent
      border: 2,
      // accent
      muted: 2
      // accent
    }
  },
  {
    id: "darkest-1",
    name: "Darkest 1",
    group: "darkest",
    roles: {
      background: 4,
      // black
      text: 0,
      // white
      heading: 0,
      // white
      accent: 2,
      // accent
      buttonBg: 0,
      // white
      buttonText: 4,
      // black
      border: 3,
      // darkAccent
      muted: 1
      // lightAccent
    }
  },
  {
    id: "darkest-2",
    name: "Darkest 2",
    group: "darkest",
    roles: {
      background: 4,
      // black
      text: 2,
      // accent
      heading: 2,
      // accent
      accent: 0,
      // white
      buttonBg: 2,
      // accent
      buttonText: 4,
      // black
      border: 2,
      // accent
      muted: 1
      // lightAccent
    }
  }
], Qi = "lightest-1", dd = [
  "lightest-1",
  "darkest-1",
  "light-1",
  "dark-1",
  "bright-2"
], ea = new Set(Ee.map((e) => e.id));
function ud(e) {
  return !!e && ea.has(e);
}
function pt(e) {
  "@babel/helpers - typeof";
  return pt = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, pt(e);
}
var ta = /^\s+/, na = /\s+$/;
function R(e, t) {
  if (e = e || "", t = t || {}, e instanceof R)
    return e;
  if (!(this instanceof R))
    return new R(e, t);
  var n = ra(e);
  this._originalInput = e, this._r = n.r, this._g = n.g, this._b = n.b, this._a = n.a, this._roundA = Math.round(100 * this._a) / 100, this._format = t.format || n.format, this._gradientType = t.gradientType, this._r < 1 && (this._r = Math.round(this._r)), this._g < 1 && (this._g = Math.round(this._g)), this._b < 1 && (this._b = Math.round(this._b)), this._ok = n.ok;
}
R.prototype = {
  isDark: function() {
    return this.getBrightness() < 128;
  },
  isLight: function() {
    return !this.isDark();
  },
  isValid: function() {
    return this._ok;
  },
  getOriginalInput: function() {
    return this._originalInput;
  },
  getFormat: function() {
    return this._format;
  },
  getAlpha: function() {
    return this._a;
  },
  getBrightness: function() {
    var t = this.toRgb();
    return (t.r * 299 + t.g * 587 + t.b * 114) / 1e3;
  },
  getLuminance: function() {
    var t = this.toRgb(), n, o, a, i, c, s;
    return n = t.r / 255, o = t.g / 255, a = t.b / 255, n <= 0.03928 ? i = n / 12.92 : i = Math.pow((n + 0.055) / 1.055, 2.4), o <= 0.03928 ? c = o / 12.92 : c = Math.pow((o + 0.055) / 1.055, 2.4), a <= 0.03928 ? s = a / 12.92 : s = Math.pow((a + 0.055) / 1.055, 2.4), 0.2126 * i + 0.7152 * c + 0.0722 * s;
  },
  setAlpha: function(t) {
    return this._a = Un(t), this._roundA = Math.round(100 * this._a) / 100, this;
  },
  toHsv: function() {
    var t = Zt(this._r, this._g, this._b);
    return {
      h: t.h * 360,
      s: t.s,
      v: t.v,
      a: this._a
    };
  },
  toHsvString: function() {
    var t = Zt(this._r, this._g, this._b), n = Math.round(t.h * 360), o = Math.round(t.s * 100), a = Math.round(t.v * 100);
    return this._a == 1 ? "hsv(" + n + ", " + o + "%, " + a + "%)" : "hsva(" + n + ", " + o + "%, " + a + "%, " + this._roundA + ")";
  },
  toHsl: function() {
    var t = qt(this._r, this._g, this._b);
    return {
      h: t.h * 360,
      s: t.s,
      l: t.l,
      a: this._a
    };
  },
  toHslString: function() {
    var t = qt(this._r, this._g, this._b), n = Math.round(t.h * 360), o = Math.round(t.s * 100), a = Math.round(t.l * 100);
    return this._a == 1 ? "hsl(" + n + ", " + o + "%, " + a + "%)" : "hsla(" + n + ", " + o + "%, " + a + "%, " + this._roundA + ")";
  },
  toHex: function(t) {
    return Gt(this._r, this._g, this._b, t);
  },
  toHexString: function(t) {
    return "#" + this.toHex(t);
  },
  toHex8: function(t) {
    return sa(this._r, this._g, this._b, this._a, t);
  },
  toHex8String: function(t) {
    return "#" + this.toHex8(t);
  },
  toRgb: function() {
    return {
      r: Math.round(this._r),
      g: Math.round(this._g),
      b: Math.round(this._b),
      a: this._a
    };
  },
  toRgbString: function() {
    return this._a == 1 ? "rgb(" + Math.round(this._r) + ", " + Math.round(this._g) + ", " + Math.round(this._b) + ")" : "rgba(" + Math.round(this._r) + ", " + Math.round(this._g) + ", " + Math.round(this._b) + ", " + this._roundA + ")";
  },
  toPercentageRgb: function() {
    return {
      r: Math.round(Z(this._r, 255) * 100) + "%",
      g: Math.round(Z(this._g, 255) * 100) + "%",
      b: Math.round(Z(this._b, 255) * 100) + "%",
      a: this._a
    };
  },
  toPercentageRgbString: function() {
    return this._a == 1 ? "rgb(" + Math.round(Z(this._r, 255) * 100) + "%, " + Math.round(Z(this._g, 255) * 100) + "%, " + Math.round(Z(this._b, 255) * 100) + "%)" : "rgba(" + Math.round(Z(this._r, 255) * 100) + "%, " + Math.round(Z(this._g, 255) * 100) + "%, " + Math.round(Z(this._b, 255) * 100) + "%, " + this._roundA + ")";
  },
  toName: function() {
    return this._a === 0 ? "transparent" : this._a < 1 ? !1 : ya[Gt(this._r, this._g, this._b, !0)] || !1;
  },
  toFilter: function(t) {
    var n = "#" + Yt(this._r, this._g, this._b, this._a), o = n, a = this._gradientType ? "GradientType = 1, " : "";
    if (t) {
      var i = R(t);
      o = "#" + Yt(i._r, i._g, i._b, i._a);
    }
    return "progid:DXImageTransform.Microsoft.gradient(" + a + "startColorstr=" + n + ",endColorstr=" + o + ")";
  },
  toString: function(t) {
    var n = !!t;
    t = t || this._format;
    var o = !1, a = this._a < 1 && this._a >= 0, i = !n && a && (t === "hex" || t === "hex6" || t === "hex3" || t === "hex4" || t === "hex8" || t === "name");
    return i ? t === "name" && this._a === 0 ? this.toName() : this.toRgbString() : (t === "rgb" && (o = this.toRgbString()), t === "prgb" && (o = this.toPercentageRgbString()), (t === "hex" || t === "hex6") && (o = this.toHexString()), t === "hex3" && (o = this.toHexString(!0)), t === "hex4" && (o = this.toHex8String(!0)), t === "hex8" && (o = this.toHex8String()), t === "name" && (o = this.toName()), t === "hsl" && (o = this.toHslString()), t === "hsv" && (o = this.toHsvString()), o || this.toHexString());
  },
  clone: function() {
    return R(this.toString());
  },
  _applyModification: function(t, n) {
    var o = t.apply(null, [this].concat([].slice.call(n)));
    return this._r = o._r, this._g = o._g, this._b = o._b, this.setAlpha(o._a), this;
  },
  lighten: function() {
    return this._applyModification(ua, arguments);
  },
  brighten: function() {
    return this._applyModification(pa, arguments);
  },
  darken: function() {
    return this._applyModification(ha, arguments);
  },
  desaturate: function() {
    return this._applyModification(la, arguments);
  },
  saturate: function() {
    return this._applyModification(ca, arguments);
  },
  greyscale: function() {
    return this._applyModification(da, arguments);
  },
  spin: function() {
    return this._applyModification(ma, arguments);
  },
  _applyCombination: function(t, n) {
    return t.apply(null, [this].concat([].slice.call(n)));
  },
  analogous: function() {
    return this._applyCombination(ba, arguments);
  },
  complement: function() {
    return this._applyCombination(fa, arguments);
  },
  monochromatic: function() {
    return this._applyCombination(va, arguments);
  },
  splitcomplement: function() {
    return this._applyCombination(ga, arguments);
  },
  // Disabled until https://github.com/bgrins/TinyColor/issues/254
  // polyad: function (number) {
  //   return this._applyCombination(polyad, [number]);
  // },
  triad: function() {
    return this._applyCombination(Xt, [3]);
  },
  tetrad: function() {
    return this._applyCombination(Xt, [4]);
  }
};
R.fromRatio = function(e, t) {
  if (pt(e) == "object") {
    var n = {};
    for (var o in e)
      e.hasOwnProperty(o) && (o === "a" ? n[o] = e[o] : n[o] = Xe(e[o]));
    e = n;
  }
  return R(e, t);
};
function ra(e) {
  var t = {
    r: 0,
    g: 0,
    b: 0
  }, n = 1, o = null, a = null, i = null, c = !1, s = !1;
  return typeof e == "string" && (e = _a(e)), pt(e) == "object" && (_e(e.r) && _e(e.g) && _e(e.b) ? (t = oa(e.r, e.g, e.b), c = !0, s = String(e.r).substr(-1) === "%" ? "prgb" : "rgb") : _e(e.h) && _e(e.s) && _e(e.v) ? (o = Xe(e.s), a = Xe(e.v), t = aa(e.h, o, a), c = !0, s = "hsv") : _e(e.h) && _e(e.s) && _e(e.l) && (o = Xe(e.s), i = Xe(e.l), t = ia(e.h, o, i), c = !0, s = "hsl"), e.hasOwnProperty("a") && (n = e.a)), n = Un(n), {
    ok: c,
    format: e.format || s,
    r: Math.min(255, Math.max(t.r, 0)),
    g: Math.min(255, Math.max(t.g, 0)),
    b: Math.min(255, Math.max(t.b, 0)),
    a: n
  };
}
function oa(e, t, n) {
  return {
    r: Z(e, 255) * 255,
    g: Z(t, 255) * 255,
    b: Z(n, 255) * 255
  };
}
function qt(e, t, n) {
  e = Z(e, 255), t = Z(t, 255), n = Z(n, 255);
  var o = Math.max(e, t, n), a = Math.min(e, t, n), i, c, s = (o + a) / 2;
  if (o == a)
    i = c = 0;
  else {
    var l = o - a;
    switch (c = s > 0.5 ? l / (2 - o - a) : l / (o + a), o) {
      case e:
        i = (t - n) / l + (t < n ? 6 : 0);
        break;
      case t:
        i = (n - e) / l + 2;
        break;
      case n:
        i = (e - t) / l + 4;
        break;
    }
    i /= 6;
  }
  return {
    h: i,
    s: c,
    l: s
  };
}
function ia(e, t, n) {
  var o, a, i;
  e = Z(e, 360), t = Z(t, 100), n = Z(n, 100);
  function c(p, d, h) {
    return h < 0 && (h += 1), h > 1 && (h -= 1), h < 1 / 6 ? p + (d - p) * 6 * h : h < 1 / 2 ? d : h < 2 / 3 ? p + (d - p) * (2 / 3 - h) * 6 : p;
  }
  if (t === 0)
    o = a = i = n;
  else {
    var s = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - s;
    o = c(l, s, e + 1 / 3), a = c(l, s, e), i = c(l, s, e - 1 / 3);
  }
  return {
    r: o * 255,
    g: a * 255,
    b: i * 255
  };
}
function Zt(e, t, n) {
  e = Z(e, 255), t = Z(t, 255), n = Z(n, 255);
  var o = Math.max(e, t, n), a = Math.min(e, t, n), i, c, s = o, l = o - a;
  if (c = o === 0 ? 0 : l / o, o == a)
    i = 0;
  else {
    switch (o) {
      case e:
        i = (t - n) / l + (t < n ? 6 : 0);
        break;
      case t:
        i = (n - e) / l + 2;
        break;
      case n:
        i = (e - t) / l + 4;
        break;
    }
    i /= 6;
  }
  return {
    h: i,
    s: c,
    v: s
  };
}
function aa(e, t, n) {
  e = Z(e, 360) * 6, t = Z(t, 100), n = Z(n, 100);
  var o = Math.floor(e), a = e - o, i = n * (1 - t), c = n * (1 - a * t), s = n * (1 - (1 - a) * t), l = o % 6, p = [n, c, i, i, s, n][l], d = [s, n, n, c, i, i][l], h = [i, i, s, n, n, c][l];
  return {
    r: p * 255,
    g: d * 255,
    b: h * 255
  };
}
function Gt(e, t, n, o) {
  var a = [ye(Math.round(e).toString(16)), ye(Math.round(t).toString(16)), ye(Math.round(n).toString(16))];
  return o && a[0].charAt(0) == a[0].charAt(1) && a[1].charAt(0) == a[1].charAt(1) && a[2].charAt(0) == a[2].charAt(1) ? a[0].charAt(0) + a[1].charAt(0) + a[2].charAt(0) : a.join("");
}
function sa(e, t, n, o, a) {
  var i = [ye(Math.round(e).toString(16)), ye(Math.round(t).toString(16)), ye(Math.round(n).toString(16)), ye(Vn(o))];
  return a && i[0].charAt(0) == i[0].charAt(1) && i[1].charAt(0) == i[1].charAt(1) && i[2].charAt(0) == i[2].charAt(1) && i[3].charAt(0) == i[3].charAt(1) ? i[0].charAt(0) + i[1].charAt(0) + i[2].charAt(0) + i[3].charAt(0) : i.join("");
}
function Yt(e, t, n, o) {
  var a = [ye(Vn(o)), ye(Math.round(e).toString(16)), ye(Math.round(t).toString(16)), ye(Math.round(n).toString(16))];
  return a.join("");
}
R.equals = function(e, t) {
  return !e || !t ? !1 : R(e).toRgbString() == R(t).toRgbString();
};
R.random = function() {
  return R.fromRatio({
    r: Math.random(),
    g: Math.random(),
    b: Math.random()
  });
};
function la(e, t) {
  t = t === 0 ? 0 : t || 10;
  var n = R(e).toHsl();
  return n.s -= t / 100, n.s = gt(n.s), R(n);
}
function ca(e, t) {
  t = t === 0 ? 0 : t || 10;
  var n = R(e).toHsl();
  return n.s += t / 100, n.s = gt(n.s), R(n);
}
function da(e) {
  return R(e).desaturate(100);
}
function ua(e, t) {
  t = t === 0 ? 0 : t || 10;
  var n = R(e).toHsl();
  return n.l += t / 100, n.l = gt(n.l), R(n);
}
function pa(e, t) {
  t = t === 0 ? 0 : t || 10;
  var n = R(e).toRgb();
  return n.r = Math.max(0, Math.min(255, n.r - Math.round(255 * -(t / 100)))), n.g = Math.max(0, Math.min(255, n.g - Math.round(255 * -(t / 100)))), n.b = Math.max(0, Math.min(255, n.b - Math.round(255 * -(t / 100)))), R(n);
}
function ha(e, t) {
  t = t === 0 ? 0 : t || 10;
  var n = R(e).toHsl();
  return n.l -= t / 100, n.l = gt(n.l), R(n);
}
function ma(e, t) {
  var n = R(e).toHsl(), o = (n.h + t) % 360;
  return n.h = o < 0 ? 360 + o : o, R(n);
}
function fa(e) {
  var t = R(e).toHsl();
  return t.h = (t.h + 180) % 360, R(t);
}
function Xt(e, t) {
  if (isNaN(t) || t <= 0)
    throw new Error("Argument to polyad must be a positive number");
  for (var n = R(e).toHsl(), o = [R(e)], a = 360 / t, i = 1; i < t; i++)
    o.push(R({
      h: (n.h + i * a) % 360,
      s: n.s,
      l: n.l
    }));
  return o;
}
function ga(e) {
  var t = R(e).toHsl(), n = t.h;
  return [R(e), R({
    h: (n + 72) % 360,
    s: t.s,
    l: t.l
  }), R({
    h: (n + 216) % 360,
    s: t.s,
    l: t.l
  })];
}
function ba(e, t, n) {
  t = t || 6, n = n || 30;
  var o = R(e).toHsl(), a = 360 / n, i = [R(e)];
  for (o.h = (o.h - (a * t >> 1) + 720) % 360; --t; )
    o.h = (o.h + a) % 360, i.push(R(o));
  return i;
}
function va(e, t) {
  t = t || 6;
  for (var n = R(e).toHsv(), o = n.h, a = n.s, i = n.v, c = [], s = 1 / t; t--; )
    c.push(R({
      h: o,
      s: a,
      v: i
    })), i = (i + s) % 1;
  return c;
}
R.mix = function(e, t, n) {
  n = n === 0 ? 0 : n || 50;
  var o = R(e).toRgb(), a = R(t).toRgb(), i = n / 100, c = {
    r: (a.r - o.r) * i + o.r,
    g: (a.g - o.g) * i + o.g,
    b: (a.b - o.b) * i + o.b,
    a: (a.a - o.a) * i + o.a
  };
  return R(c);
};
R.readability = function(e, t) {
  var n = R(e), o = R(t);
  return (Math.max(n.getLuminance(), o.getLuminance()) + 0.05) / (Math.min(n.getLuminance(), o.getLuminance()) + 0.05);
};
R.isReadable = function(e, t, n) {
  var o = R.readability(e, t), a, i;
  switch (i = !1, a = Fa(n), a.level + a.size) {
    case "AAsmall":
    case "AAAlarge":
      i = o >= 4.5;
      break;
    case "AAlarge":
      i = o >= 3;
      break;
    case "AAAsmall":
      i = o >= 7;
      break;
  }
  return i;
};
R.mostReadable = function(e, t, n) {
  var o = null, a = 0, i, c, s, l;
  n = n || {}, c = n.includeFallbackColors, s = n.level, l = n.size;
  for (var p = 0; p < t.length; p++)
    i = R.readability(e, t[p]), i > a && (a = i, o = R(t[p]));
  return R.isReadable(e, o, {
    level: s,
    size: l
  }) || !c ? o : (n.includeFallbackColors = !1, R.mostReadable(e, ["#fff", "#000"], n));
};
var Et = R.names = {
  aliceblue: "f0f8ff",
  antiquewhite: "faebd7",
  aqua: "0ff",
  aquamarine: "7fffd4",
  azure: "f0ffff",
  beige: "f5f5dc",
  bisque: "ffe4c4",
  black: "000",
  blanchedalmond: "ffebcd",
  blue: "00f",
  blueviolet: "8a2be2",
  brown: "a52a2a",
  burlywood: "deb887",
  burntsienna: "ea7e5d",
  cadetblue: "5f9ea0",
  chartreuse: "7fff00",
  chocolate: "d2691e",
  coral: "ff7f50",
  cornflowerblue: "6495ed",
  cornsilk: "fff8dc",
  crimson: "dc143c",
  cyan: "0ff",
  darkblue: "00008b",
  darkcyan: "008b8b",
  darkgoldenrod: "b8860b",
  darkgray: "a9a9a9",
  darkgreen: "006400",
  darkgrey: "a9a9a9",
  darkkhaki: "bdb76b",
  darkmagenta: "8b008b",
  darkolivegreen: "556b2f",
  darkorange: "ff8c00",
  darkorchid: "9932cc",
  darkred: "8b0000",
  darksalmon: "e9967a",
  darkseagreen: "8fbc8f",
  darkslateblue: "483d8b",
  darkslategray: "2f4f4f",
  darkslategrey: "2f4f4f",
  darkturquoise: "00ced1",
  darkviolet: "9400d3",
  deeppink: "ff1493",
  deepskyblue: "00bfff",
  dimgray: "696969",
  dimgrey: "696969",
  dodgerblue: "1e90ff",
  firebrick: "b22222",
  floralwhite: "fffaf0",
  forestgreen: "228b22",
  fuchsia: "f0f",
  gainsboro: "dcdcdc",
  ghostwhite: "f8f8ff",
  gold: "ffd700",
  goldenrod: "daa520",
  gray: "808080",
  green: "008000",
  greenyellow: "adff2f",
  grey: "808080",
  honeydew: "f0fff0",
  hotpink: "ff69b4",
  indianred: "cd5c5c",
  indigo: "4b0082",
  ivory: "fffff0",
  khaki: "f0e68c",
  lavender: "e6e6fa",
  lavenderblush: "fff0f5",
  lawngreen: "7cfc00",
  lemonchiffon: "fffacd",
  lightblue: "add8e6",
  lightcoral: "f08080",
  lightcyan: "e0ffff",
  lightgoldenrodyellow: "fafad2",
  lightgray: "d3d3d3",
  lightgreen: "90ee90",
  lightgrey: "d3d3d3",
  lightpink: "ffb6c1",
  lightsalmon: "ffa07a",
  lightseagreen: "20b2aa",
  lightskyblue: "87cefa",
  lightslategray: "789",
  lightslategrey: "789",
  lightsteelblue: "b0c4de",
  lightyellow: "ffffe0",
  lime: "0f0",
  limegreen: "32cd32",
  linen: "faf0e6",
  magenta: "f0f",
  maroon: "800000",
  mediumaquamarine: "66cdaa",
  mediumblue: "0000cd",
  mediumorchid: "ba55d3",
  mediumpurple: "9370db",
  mediumseagreen: "3cb371",
  mediumslateblue: "7b68ee",
  mediumspringgreen: "00fa9a",
  mediumturquoise: "48d1cc",
  mediumvioletred: "c71585",
  midnightblue: "191970",
  mintcream: "f5fffa",
  mistyrose: "ffe4e1",
  moccasin: "ffe4b5",
  navajowhite: "ffdead",
  navy: "000080",
  oldlace: "fdf5e6",
  olive: "808000",
  olivedrab: "6b8e23",
  orange: "ffa500",
  orangered: "ff4500",
  orchid: "da70d6",
  palegoldenrod: "eee8aa",
  palegreen: "98fb98",
  paleturquoise: "afeeee",
  palevioletred: "db7093",
  papayawhip: "ffefd5",
  peachpuff: "ffdab9",
  peru: "cd853f",
  pink: "ffc0cb",
  plum: "dda0dd",
  powderblue: "b0e0e6",
  purple: "800080",
  rebeccapurple: "663399",
  red: "f00",
  rosybrown: "bc8f8f",
  royalblue: "4169e1",
  saddlebrown: "8b4513",
  salmon: "fa8072",
  sandybrown: "f4a460",
  seagreen: "2e8b57",
  seashell: "fff5ee",
  sienna: "a0522d",
  silver: "c0c0c0",
  skyblue: "87ceeb",
  slateblue: "6a5acd",
  slategray: "708090",
  slategrey: "708090",
  snow: "fffafa",
  springgreen: "00ff7f",
  steelblue: "4682b4",
  tan: "d2b48c",
  teal: "008080",
  thistle: "d8bfd8",
  tomato: "ff6347",
  turquoise: "40e0d0",
  violet: "ee82ee",
  wheat: "f5deb3",
  white: "fff",
  whitesmoke: "f5f5f5",
  yellow: "ff0",
  yellowgreen: "9acd32"
}, ya = R.hexNames = xa(Et);
function xa(e) {
  var t = {};
  for (var n in e)
    e.hasOwnProperty(n) && (t[e[n]] = n);
  return t;
}
function Un(e) {
  return e = parseFloat(e), (isNaN(e) || e < 0 || e > 1) && (e = 1), e;
}
function Z(e, t) {
  wa(e) && (e = "100%");
  var n = ka(e);
  return e = Math.min(t, Math.max(0, parseFloat(e))), n && (e = parseInt(e * t, 10) / 100), Math.abs(e - t) < 1e-6 ? 1 : e % t / parseFloat(t);
}
function gt(e) {
  return Math.min(1, Math.max(0, e));
}
function ue(e) {
  return parseInt(e, 16);
}
function wa(e) {
  return typeof e == "string" && e.indexOf(".") != -1 && parseFloat(e) === 1;
}
function ka(e) {
  return typeof e == "string" && e.indexOf("%") != -1;
}
function ye(e) {
  return e.length == 1 ? "0" + e : "" + e;
}
function Xe(e) {
  return e <= 1 && (e = e * 100 + "%"), e;
}
function Vn(e) {
  return Math.round(parseFloat(e) * 255).toString(16);
}
function Jt(e) {
  return ue(e) / 255;
}
var be = (function() {
  var e = "[-\\+]?\\d+%?", t = "[-\\+]?\\d*\\.\\d+%?", n = "(?:" + t + ")|(?:" + e + ")", o = "[\\s|\\(]+(" + n + ")[,|\\s]+(" + n + ")[,|\\s]+(" + n + ")\\s*\\)?", a = "[\\s|\\(]+(" + n + ")[,|\\s]+(" + n + ")[,|\\s]+(" + n + ")[,|\\s]+(" + n + ")\\s*\\)?";
  return {
    CSS_UNIT: new RegExp(n),
    rgb: new RegExp("rgb" + o),
    rgba: new RegExp("rgba" + a),
    hsl: new RegExp("hsl" + o),
    hsla: new RegExp("hsla" + a),
    hsv: new RegExp("hsv" + o),
    hsva: new RegExp("hsva" + a),
    hex3: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
    hex6: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/,
    hex4: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
    hex8: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/
  };
})();
function _e(e) {
  return !!be.CSS_UNIT.exec(e);
}
function _a(e) {
  e = e.replace(ta, "").replace(na, "").toLowerCase();
  var t = !1;
  if (Et[e])
    e = Et[e], t = !0;
  else if (e == "transparent")
    return {
      r: 0,
      g: 0,
      b: 0,
      a: 0,
      format: "name"
    };
  var n;
  return (n = be.rgb.exec(e)) ? {
    r: n[1],
    g: n[2],
    b: n[3]
  } : (n = be.rgba.exec(e)) ? {
    r: n[1],
    g: n[2],
    b: n[3],
    a: n[4]
  } : (n = be.hsl.exec(e)) ? {
    h: n[1],
    s: n[2],
    l: n[3]
  } : (n = be.hsla.exec(e)) ? {
    h: n[1],
    s: n[2],
    l: n[3],
    a: n[4]
  } : (n = be.hsv.exec(e)) ? {
    h: n[1],
    s: n[2],
    v: n[3]
  } : (n = be.hsva.exec(e)) ? {
    h: n[1],
    s: n[2],
    v: n[3],
    a: n[4]
  } : (n = be.hex8.exec(e)) ? {
    r: ue(n[1]),
    g: ue(n[2]),
    b: ue(n[3]),
    a: Jt(n[4]),
    format: t ? "name" : "hex8"
  } : (n = be.hex6.exec(e)) ? {
    r: ue(n[1]),
    g: ue(n[2]),
    b: ue(n[3]),
    format: t ? "name" : "hex"
  } : (n = be.hex4.exec(e)) ? {
    r: ue(n[1] + "" + n[1]),
    g: ue(n[2] + "" + n[2]),
    b: ue(n[3] + "" + n[3]),
    a: Jt(n[4] + "" + n[4]),
    format: t ? "name" : "hex8"
  } : (n = be.hex3.exec(e)) ? {
    r: ue(n[1] + "" + n[1]),
    g: ue(n[2] + "" + n[2]),
    b: ue(n[3] + "" + n[3]),
    format: t ? "name" : "hex"
  } : !1;
}
function Fa(e) {
  var t, n;
  return e = e || {
    level: "AA",
    size: "small"
  }, t = (e.level || "AA").toUpperCase(), n = (e.size || "small").toLowerCase(), t !== "AA" && t !== "AAA" && (t = "AA"), n !== "small" && n !== "large" && (n = "small"), {
    level: t,
    size: n
  };
}
function Ke(e) {
  return e.reduce((t, n, o) => {
    const a = R(n).toHsl(), i = `${a.h}deg, ${Math.round(a.s * 100)}%, ${Math.round(a.l * 100)}%`;
    return t[`--${He[o] || "default"}`] = i, t;
  }, {});
}
function je(e, t = 1) {
  const [n, o] = k(!1);
  return H(() => {
    if (e) {
      o(!0);
      const a = setTimeout(() => o(!1), t * 1e3);
      return () => clearTimeout(a);
    }
  }, [e, t]), n;
}
const Ca = "_container_62cx0_1", Sa = "_measure_62cx0_6", Ra = "_wrapper_62cx0_13", La = "_virtual_62cx0_19", Ea = "_scale_62cx0_25", Ve = {
  container: Ca,
  measure: Sa,
  wrapper: Ra,
  virtual: La,
  scale: Ea
};
function Ma(...e) {
  return e.filter(Boolean).join(" ");
}
function Ia(e) {
  const {
    className: t,
    Tag: n = "div",
    input: o,
    children: a,
    upscale: i = !1,
    contain: c = !1,
    style: s = {},
    ...l
  } = e, p = _(() => Ma(t, Ve.container), [t]), d = F(null), h = F(null), b = F(null), f = F(null), [u, m] = k(1), [w, S] = k(1), x = C(() => {
    if (!h.current || !f.current || !b.current)
      return;
    const v = h.current.clientWidth / f.current.clientWidth, E = Number(
      (b.current.clientHeight / f.current.clientHeight).toFixed(3)
    ), M = c ? Math.min(v, E) : v;
    m(c ? 1 + Math.max(0, v - M) : v), !i && M >= 1 ? S(1) : S(Math.max(0.1, M));
  }, [c, i]);
  return bn(() => {
    if (!b.current || !h.current || !f.current)
      return;
    const v = new ResizeObserver(x);
    return v.observe(b.current), v.observe(h.current), v.observe(f.current), window.addEventListener("resize", x), x(), () => {
      v.disconnect(), window.removeEventListener("resize", x);
    };
  }, [x]), H(() => {
    var v;
    (v = d.current) != null && v.parentNode && d.current.parentNode.style.setProperty("--max-scale", String(u));
  }, [u]), /* @__PURE__ */ r(
    n,
    {
      ref: d,
      className: p,
      style: {
        "--scale": w,
        "--max-scale": u,
        ...s
      },
      ...l,
      children: /* @__PURE__ */ g("div", { ref: h, className: Ve.measure, children: [
        /* @__PURE__ */ r("div", { ref: b, className: Ve.wrapper, children: /* @__PURE__ */ r("div", { ref: f, className: Ve.virtual, children: o || a }) }),
        /* @__PURE__ */ r("div", { className: Ve.scale, children: a })
      ] })
    }
  );
}
const Oe = A(Ia), Na = "_container_1fggo_3", Aa = "_active_1fggo_18", Ta = "_contracted_1fggo_18", Ba = "_compact_1fggo_53", Ne = {
  container: Na,
  active: Aa,
  contracted: Ta,
  compact: Ba
}, Ha = 0.2;
function $a(e) {
  const { colors: t = [], isInteractive: n = !1, variant: o = "equal" } = e, a = F(null), i = _(
    () => /* @__PURE__ */ r(ie, { children: t.map((s, l) => /* @__PURE__ */ r(
      "div",
      {
        style: { "--color": s, zIndex: -l }
      },
      l
    )) }),
    [t]
  );
  H(() => {
    const s = a.current ? Array.from(a.current.children) : [];
    let l = null;
    const p = () => {
      s.forEach((d) => {
        d.classList.remove(Ne.active), d.classList.remove(Ne.contracted);
      });
    };
    if (p(), n) {
      let d = 1;
      const h = () => {
        s.forEach((b, f) => {
          b.classList.toggle(Ne.active, f === d), b.classList.toggle(Ne.contracted, f < d);
        }), d >= s.length ? (l && clearInterval(l), p()) : d += 1;
      };
      h(), l = setInterval(h, Ha * 1e3);
    }
    return () => {
      l && clearInterval(l);
    };
  }, [n, t.length]);
  const c = o === "compact" ? `${Ne.container} ${Ne.compact}` : Ne.container;
  return /* @__PURE__ */ r("div", { ref: a, className: c, children: i });
}
const qn = A($a), Oa = "_container_1mm99_3", Da = "_shapePill_1mm99_26", Pa = "_shapeOval_1mm99_30", za = "_shapeSquare_1mm99_34", ja = "_shapeUnderline_1mm99_38", Wa = "_fill_1mm99_47", Ua = "_cardBackgroundMatch_1mm99_64", Va = "_hover_1mm99_73", qa = "_outer_1mm99_83", Za = "_inner_1mm99_87", xe = {
  container: Oa,
  shapePill: Da,
  shapeOval: Pa,
  shapeSquare: za,
  shapeUnderline: ja,
  fill: Wa,
  cardBackgroundMatch: Ua,
  hover: Va,
  outer: qa,
  inner: Za
};
function Ga(...e) {
  return e.filter(Boolean).join(" ");
}
const Ya = {
  pill: xe.shapePill,
  oval: xe.shapeOval,
  square: xe.shapeSquare,
  underline: xe.shapeUnderline
};
function Xa(e) {
  const {
    children: t,
    className: n,
    fill: o,
    invert: a,
    outline: i,
    shape: c,
    primaryColor: s,
    primaryColorNoFill: l,
    borderRadius: p = ["0", "0", "0", "0"],
    fontWeight: d = 500,
    secondaryColor: h,
    secondaryColorNoFill: b,
    textTransform: f = "none",
    isHover: u = !1,
    ...m
  } = e, w = _(
    () => Ga(
      xe.container,
      o && xe.fill,
      c ? Ya[c] : void 0,
      u && xe.hover
    ),
    [o, c, u]
  ), S = _(
    () => ({
      "--color-primary-hsl": o ? a ? h : s : l,
      "--color-secondary-hsl": o ? a ? s : h : b,
      "--border-width": i,
      "--border-radius": p.join(" ")
    }),
    [
      p,
      o,
      a,
      i,
      s,
      l,
      h,
      b
    ]
  ), x = _(
    () => `${n}_${f}_${d}`,
    [n, f, d]
  );
  return /* @__PURE__ */ g(
    "div",
    {
      className: w,
      style: S,
      tabIndex: -1,
      ...m,
      children: [
        /* @__PURE__ */ r("div", { className: xe.cardBackgroundMatch }),
        /* @__PURE__ */ r(we, { className: xe.outer, classNameContent: xe.inner, children: /* @__PURE__ */ r(
          "span",
          {
            className: n,
            style: {
              textTransform: f,
              fontWeight: d
            },
            children: t
          },
          x
        ) })
      ]
    }
  );
}
const ct = A(Xa), Ja = "_container_bx5fz_3", Ka = "_heading_bx5fz_18", Qa = "_text_bx5fz_33", es = "_swatch_bx5fz_38", ts = "_button_bx5fz_43", ns = "_swap_bx5fz_55", Ae = {
  container: Ja,
  heading: Ka,
  text: Qa,
  swatch: es,
  button: ts,
  swap: ns
}, rs = 1.15, os = 1.2, Kt = 0.04;
function is(e) {
  const { color: t, fonts: n, buttons: o } = e, [a, i] = k(!1), c = ft(a, rs), s = je(c, os), l = _(() => {
    const b = (f, u) => `var(--${He[(f || t.buttons)[u]]})`;
    return {
      primaryColor: b(t.buttons, 0),
      secondaryColor: b(t.buttons, 1),
      ...t.buttonsNoFill ? {
        primaryColorNoFill: b(t.buttonsNoFill, 0),
        secondaryColorNoFill: b(t.buttonsNoFill, 1)
      } : {
        primaryColorNoFill: b(t.buttons, 1),
        secondaryColorNoFill: b(t.buttons, 0)
      }
    };
  }, [t]), p = _(
    () => ({
      "--color-background": t.palette[t.background],
      "--color-heading": t.palette[t.headings]
    }),
    [t]
  ), d = _(
    () => Ke(t.palette),
    [t]
  ), h = _(
    () => ({
      heading: n.headingFont.className,
      swatch: JSON.stringify(t.palette),
      button: JSON.stringify({ ...o.primary, fonts: n })
    }),
    [t.palette, o.primary, n]
  );
  return /* @__PURE__ */ g(
    "div",
    {
      className: Ae.container,
      style: p,
      onMouseEnter: () => i(!0),
      onMouseLeave: () => i(!1),
      children: [
        /* @__PURE__ */ r("div", { className: Ae.heading, children: /* @__PURE__ */ r(Oe, { children: /* @__PURE__ */ r(we, { classNameContent: Ae.text, children: /* @__PURE__ */ r("div", { className: n.headingFont.className, children: "Aa" }, h.heading) }) }) }),
        /* @__PURE__ */ r("div", { className: Ae.swatch, children: /* @__PURE__ */ r(we, { className: Ae.swap, delayHide: Kt, children: /* @__PURE__ */ r(
          qn,
          {
            colors: t.palette,
            isInteractive: a,
            variant: "compact"
          },
          h.swatch
        ) }) }),
        /* @__PURE__ */ r("div", { className: Ae.button, style: d, children: /* @__PURE__ */ r(
          we,
          {
            className: Ae.swap,
            delayHide: Kt * 2,
            children: /* @__PURE__ */ r(Oe, { children: /* @__PURE__ */ r(
              ct,
              {
                className: n.paragraphFont.className,
                ...o.primary,
                ...l,
                isHover: s,
                children: "Button"
              }
            ) }, h.button)
          }
        ) })
      ]
    }
  );
}
const Zn = A(is), as = "_container_1brv3_3", ss = "_hoverHeading_1brv3_16", ls = "_heading_1brv3_16", cs = "_paragraph_1brv3_21", ds = "_hoverParagraph_1brv3_26", us = "_swap_1brv3_36", ps = "_text_1brv3_69", Le = {
  container: as,
  hoverHeading: ss,
  heading: ls,
  paragraph: cs,
  hoverParagraph: ds,
  swap: us,
  text: ps
}, hs = 0.2, ms = 0.75, kt = hs + ms;
function _t(...e) {
  return e.filter(Boolean).join(" ");
}
function fs(e) {
  const { color: t, fonts: n } = e, [o, a] = k(!1), i = ft(o, kt), c = je(o, kt), s = je(i, kt), l = _(
    () => _t(
      Le.container,
      c && Le.hoverHeading,
      s && Le.hoverParagraph
    ),
    [c, s]
  ), p = _(
    () => ({
      "--color": t.palette[4]
    }),
    [t.palette]
  ), [d, h] = _(
    () => [
      _t(n.headingFont.className, Le.text),
      _t(n.paragraphFont.className, Le.text)
    ],
    [n.headingFont.className, n.paragraphFont.className]
  ), b = _(
    () => `${d}_${h}`,
    [d, h]
  );
  return /* @__PURE__ */ r(
    we,
    {
      className: l,
      style: p,
      onMouseEnter: () => a(!0),
      onMouseLeave: () => a(!1),
      children: /* @__PURE__ */ g("div", { className: Le.swap, children: [
        /* @__PURE__ */ r("div", { className: Le.heading, children: /* @__PURE__ */ r(Oe, { upscale: !0, contain: !0, children: /* @__PURE__ */ r("div", { className: d, children: "Heading" }) }) }),
        /* @__PURE__ */ r("div", { className: Le.paragraph, children: /* @__PURE__ */ r(Oe, { children: /* @__PURE__ */ r("div", { className: h, children: "This is your paragraph." }) }) })
      ] }, b)
    }
  );
}
const Gn = A(fs), gs = "_container_1pxtn_3", bs = {
  container: gs
};
function vs(e) {
  const { color: t } = e, { palette: n } = t, [o, a] = k(!1), i = _(() => JSON.stringify(n), [n]);
  return /* @__PURE__ */ r(
    "div",
    {
      className: bs.container,
      onMouseEnter: () => a(!0),
      onMouseLeave: () => a(!1),
      children: /* @__PURE__ */ r(we, { children: /* @__PURE__ */ r(qn, { colors: n, isInteractive: o }, i) })
    }
  );
}
const Yn = A(vs), ys = "_container_1j81e_3", xs = "_interactive_1j81e_19", ws = "_button_1j81e_19", ks = "_primary_1j81e_23", _s = "_secondary_1j81e_27", Fs = "_tertiary_1j81e_32", Cs = "_buttons_1j81e_39", Fe = {
  container: ys,
  interactive: xs,
  button: ws,
  primary: ks,
  secondary: _s,
  tertiary: Fs,
  buttons: Cs
}, Ss = 0.2, Rs = 1.5;
function lt(...e) {
  return e.filter(Boolean).join(" ");
}
function Ls(e) {
  const { buttons: t, color: n, fonts: o } = e, [a, i] = k(!1), c = je(
    a,
    Ss + Rs
  ), s = _(
    () => JSON.stringify({ ...t, fonts: o }),
    [t, o]
  ), l = _(
    () => lt(Fe.container, c && Fe.interactive),
    [c]
  ), p = _(
    () => Ke(n.palette),
    [n.palette]
  ), d = _(() => {
    const h = c ? "Primary" : "Button", b = (u, m) => `var(--${He[(u || n.buttons)[m]]})`, f = {
      primaryColor: b(n.buttonsPreview, 0),
      secondaryColor: b(n.buttonsPreview, 1),
      primaryColorNoFill: b(n.buttonsNoFillPreview, 0),
      secondaryColorNoFill: b(n.buttonsNoFillPreview, 1)
    };
    return /* @__PURE__ */ g(ie, { children: [
      /* @__PURE__ */ r(Oe, { className: lt(Fe.button, Fe.tertiary), children: /* @__PURE__ */ r(
        ct,
        {
          className: o.paragraphFont.className,
          ...t.tertiary,
          ...f,
          children: "Tertiary"
        }
      ) }),
      /* @__PURE__ */ r(Oe, { className: lt(Fe.button, Fe.secondary), children: /* @__PURE__ */ r(
        ct,
        {
          className: o.paragraphFont.className,
          ...t.secondary,
          ...f,
          children: "Secondary"
        }
      ) }),
      /* @__PURE__ */ r(Oe, { className: lt(Fe.button, Fe.primary), children: /* @__PURE__ */ r(
        ct,
        {
          className: o.paragraphFont.className,
          ...t.primary,
          ...f,
          children: h
        }
      ) })
    ] });
  }, [t, n, o.paragraphFont.className, c]);
  return /* @__PURE__ */ r(
    "div",
    {
      className: l,
      style: p,
      onMouseEnter: () => i(!0),
      onMouseLeave: () => i(!1),
      children: /* @__PURE__ */ r(we, { children: /* @__PURE__ */ r("div", { className: Fe.buttons, children: d }, s) })
    }
  );
}
const Xn = A(Ls), Es = "_container_1i7v7_3", Ms = "_sizeSmall_1i7v7_20", Is = "_inputFill_1i7v7_27", Ns = "_input_1i7v7_27", As = "_optionFill_1i7v7_40", Ts = "_option_1i7v7_40", Bs = "_inputShapePill_1i7v7_51", Hs = "_inputShapeSquare_1i7v7_55", $s = "_inputShapeUnderline_1i7v7_59", Os = "_optionShapePill_1i7v7_67", Ds = "_optionShapeSquare_1i7v7_71", Ps = "_optionShapeCircle_1i7v7_75", zs = "_optionButton_1i7v7_81", js = "_optionInvert_1i7v7_82", Ws = "_hoverInput_1i7v7_88", Us = "_hoverOption_1i7v7_93", Vs = "_label_1i7v7_152", ee = {
  container: Es,
  sizeSmall: Ms,
  inputFill: Is,
  input: Ns,
  optionFill: As,
  option: Ts,
  inputShapePill: Bs,
  inputShapeSquare: Hs,
  inputShapeUnderline: $s,
  optionShapePill: Os,
  optionShapeSquare: Ds,
  optionShapeCircle: Ps,
  optionButton: zs,
  optionInvert: js,
  hoverInput: Ws,
  hoverOption: Us,
  label: Vs
}, Qt = "Field";
function qs(e) {
  const { isInteractive: t, inputRate: n = 100 } = e, [o, a] = k(""), [i, c] = k(!1);
  return H(() => {
    if (t) {
      const s = Qt;
      let l = 0;
      const p = setInterval(() => {
        l <= s.length ? (a(s.substring(0, l)), c(!0), l++) : (c(!1), clearInterval(p));
      }, n);
      return () => clearInterval(p);
    } else
      a(Qt), c(!1);
  }, [t, n]), /* @__PURE__ */ g("span", { children: [
    o,
    i && "|"
  ] });
}
const Zs = A(qs), Ft = 1;
function en(...e) {
  return e.filter(Boolean).join(" ");
}
const Gs = {
  pill: ee.inputShapePill,
  square: ee.inputShapeSquare,
  underline: ee.inputShapeUnderline
}, Ys = {
  pill: ee.optionShapePill,
  square: ee.optionShapeSquare,
  circle: ee.optionShapeCircle
};
function Xs() {
  return /* @__PURE__ */ r("svg", { viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ r("path", { d: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" }) });
}
function Js(e) {
  const {
    className: t,
    input: n,
    option: o,
    isInteractive: a = !1,
    size: i = "standard",
    primaryColor: c,
    secondaryColor: s,
    buttonPrimaryColor: l,
    buttonSecondaryColor: p
  } = e, d = ft(a, Ft), h = je(a, Ft), b = je(d, Ft), f = _(
    () => en(
      t,
      ee.container,
      n.fill && ee.inputFill,
      h && ee.hoverInput,
      b && ee.hoverOption,
      o.button && ee.optionButton,
      o.fill && ee.optionFill,
      o.inverted && ee.optionInvert,
      Gs[n.shape],
      Ys[o.shape],
      i === "small" && ee.sizeSmall
    ),
    [t, n, o, i, h, b]
  ), u = _(
    () => en(ee.option, o.button && ee.label),
    [o.button]
  ), m = _(
    () => ({
      "--input-border-width": n.outline,
      "--input-border-radius": n.borderRadius.join(" "),
      "--option-border-width": o.outline,
      "--option-border-radius": o.borderRadius.join(" ")
    }),
    [n.borderRadius, n.outline, o.borderRadius, o.outline]
  ), w = _(
    () => ({
      "--color-primary-hsl": c,
      "--color-secondary-hsl": s
    }),
    [c, s]
  ), S = _(
    () => ({
      "--color-primary-hsl": l,
      "--color-secondary-hsl": p
    }),
    [l, p]
  );
  return /* @__PURE__ */ g("div", { className: f, style: m, children: [
    /* @__PURE__ */ r("div", { className: ee.input, style: w, children: /* @__PURE__ */ r(Zs, { isInteractive: a }) }),
    /* @__PURE__ */ r("div", { className: u, style: S, children: o.button ? "Option" : /* @__PURE__ */ r(Xs, {}) })
  ] });
}
const Ks = A(Js), Qs = "_container_8tn8q_3", el = "_swap_8tn8q_12", tl = "_form_8tn8q_16", Ct = {
  container: Qs,
  swap: el,
  form: tl
};
function nl(e) {
  const { form: t, color: n, fonts: o, previewSize: a = "standard" } = e, [i, c] = k(!1), s = _(
    () => JSON.stringify({ ...t, fonts: o }),
    [t, o]
  ), l = _(
    () => Ke(n.palette),
    [n.palette]
  ), p = _(
    () => /* @__PURE__ */ r(
      Ks,
      {
        className: o.paragraphFont.className,
        ...t,
        size: a,
        primaryColor: `var(--${He[n.form[0]]})`,
        secondaryColor: `var(--${He[n.form[1]]})`,
        buttonPrimaryColor: `var(--${He[n.form[2]]})`,
        buttonSecondaryColor: `var(--${He[n.form[3]]})`,
        isInteractive: i
      }
    ),
    [i, n.form, o.paragraphFont.className, t, a]
  );
  return /* @__PURE__ */ r(
    "div",
    {
      className: Ct.container,
      style: l,
      onMouseEnter: () => c(!0),
      onMouseLeave: () => c(!1),
      children: /* @__PURE__ */ r(we, { className: Ct.swap, children: /* @__PURE__ */ r("div", { className: Ct.form, children: p }, s) })
    }
  );
}
const Jn = A(nl), rl = "_container_1vsqd_3", ol = "_undocked_1vsqd_17", il = "_hidden_1vsqd_21", al = "_wrapper_1vsqd_21", sl = "_background_1vsqd_42", ll = "_backgroundBox_1vsqd_54", cl = "_box_1vsqd_62", dl = "_panel_1vsqd_78", ul = "_header_1vsqd_90", pl = "_body_1vsqd_108", hl = "_padding_1vsqd_123", ml = "_padBottom_1vsqd_128", fl = "_padTop_1vsqd_132", se = {
  container: rl,
  undocked: ol,
  hidden: il,
  wrapper: al,
  background: sl,
  backgroundBox: ll,
  box: cl,
  panel: dl,
  header: ul,
  body: pl,
  padding: hl,
  padBottom: ml,
  padTop: fl
}, Kn = (...e) => e.filter(Boolean).join(" ");
function gl({ children: e }) {
  return /* @__PURE__ */ r("div", { className: se.panel, children: e });
}
function bl({ children: e }) {
  return /* @__PURE__ */ r("div", { className: se.header, children: e });
}
function vl({
  children: e,
  padding: t = !1,
  padTop: n = !1,
  padBottom: o = !0
}) {
  const a = _(
    () => Kn(
      se.body,
      t && se.padding,
      n && se.padTop,
      o && se.padBottom
    ),
    [t, n, o]
  );
  return /* @__PURE__ */ r("div", { className: a, children: e });
}
function yl({
  children: e,
  attachment: t,
  undocked: n = !1,
  isHidden: o = !1,
  mode: a = "light"
}) {
  const i = F(null), { isHidden: c } = Xi(), s = o || c;
  H(() => {
    if (!(t != null && t.current) || !i.current) return;
    const d = 8, h = () => {
      const f = t.current, u = i.current;
      if (!f || !u) return;
      const m = f.getBoundingClientRect(), w = u.getBoundingClientRect(), S = window.innerWidth, x = window.innerHeight, v = w.width > 0 ? w.width : 320, E = w.height > 0 ? w.height : 0, M = m.right + d, L = m.left - v - d, T = M + v <= S - d, $ = L >= d;
      let O;
      if (T)
        O = M;
      else if ($)
        O = L;
      else {
        const I = S - m.right, W = m.left;
        O = I >= W ? M : L;
      }
      O + v > S - d && (O = S - v - d), O < d && (O = d);
      let N = m.top;
      E > 0 && (N + E > x - d && (N = Math.max(d, x - E - d)), N < d && (N = d)), u.style.transform = `translate3d(${Math.round(O)}px, ${Math.round(N)}px, 0)`;
    };
    h();
    const b = requestAnimationFrame(h);
    return window.addEventListener("resize", h), window.addEventListener("scroll", h, !0), () => {
      cancelAnimationFrame(b), window.removeEventListener("resize", h), window.removeEventListener("scroll", h, !0);
    };
  }, [t]);
  const l = _(
    () => Kn(
      se.container,
      n && se.undocked,
      s && se.hidden,
      se[`mode-${a}`]
    ),
    [n, s, a]
  ), p = /* @__PURE__ */ r("dialog", { ref: i, className: l, open: !0, children: /* @__PURE__ */ g("div", { className: se.wrapper, children: [
    /* @__PURE__ */ r("div", { className: se.background, children: /* @__PURE__ */ r("div", { className: se.backgroundBox }) }),
    /* @__PURE__ */ r("div", { className: se.box, children: e })
  ] }) });
  return Je(p, document.body);
}
const G = A(yl);
G.Panel = A(gl);
G.Header = A(bl);
G.Body = A(vl);
const xl = "_container_17wzg_1", wl = "_shimmer_17wzg_44", kl = "_hover_17wzg_49", _l = "_active_17wzg_53", Fl = "_fadeup_17wzg_62", Cl = "_content_17wzg_129", Sl = "_wrap_17wzg_138", Te = {
  container: xl,
  shimmer: wl,
  hover: kl,
  active: _l,
  fadeup: Fl,
  content: Cl,
  wrap: Sl
}, Rl = (...e) => e.filter(Boolean).join(" ");
function Ll({
  className: e,
  children: t,
  active: n = !1,
  shimmer: o = !0,
  wrap: a = !1,
  onClick: i,
  delayShow: c = 0,
  animateReveal: s = !1,
  ...l
}) {
  const [p, d] = k(!1), h = _(
    () => Rl(
      e,
      Te.container,
      p && Te.hover,
      n && Te.active,
      s && Te.fadeup
    ),
    [e, p, n, s]
  ), b = C(() => {
    d(!0);
  }, []), f = C(() => {
    d(!1);
  }, []);
  return /* @__PURE__ */ g(
    "button",
    {
      className: h,
      onMouseEnter: b,
      onMouseLeave: f,
      onClick: (m) => {
        d(!1), i == null || i(m);
      },
      style: { "--animation-delay": `${c}s` },
      ...l,
      children: [
        /* @__PURE__ */ r("div", { className: Te.content, children: a ? /* @__PURE__ */ r("div", { className: Te.wrap, children: t }) : t }),
        o && /* @__PURE__ */ r("div", { className: Te.shimmer, "aria-hidden": "true" })
      ]
    }
  );
}
const Qe = A(Ll), El = {
  display: "grid",
  gap: "11px"
}, Ml = {
  display: "flex",
  width: "100%",
  height: "55px",
  alignItems: "center",
  alignSelf: "stretch",
  justifyContent: "center",
  padding: "16.5px 22px",
  border: "solid 1px var(--c-border)",
  borderRadius: "4px",
  background: "var(--c-bg)",
  cursor: "pointer",
  fontSize: "var(--s-font-sm)",
  fontWeight: 500,
  letterSpacing: "0.5px",
  lineHeight: "22px",
  textTransform: "uppercase"
};
function Il({
  items: e,
  getItem: t,
  columns: n = 1,
  max: o = 8
}) {
  const [a, i] = k(!1), c = _(
    () => e.slice(0, o).map((h, b) => t(h, b)),
    [e, t, o]
  ), s = _(
    () => e.slice(o).map((h, b) => t(h, b + o)),
    [e, t, o]
  ), l = s.length > 0, p = C(
    (h) => {
      h.stopPropagation(), i((b) => !b);
    },
    []
  ), d = _(
    () => ({
      display: "grid",
      gap: "inherit",
      gridTemplateColumns: `repeat(${n}, 1fr)`
    }),
    [n]
  );
  return /* @__PURE__ */ g("div", { style: El, children: [
    /* @__PURE__ */ g("div", { style: d, children: [
      c,
      a && s
    ] }),
    l && /* @__PURE__ */ r("button", { style: Ml, onClick: p, children: a ? "Show Less" : "Show All" })
  ] });
}
const et = A(Il), tn = 1, Nl = 0.04;
function Al({ attachment: e, undocked: t, onClose: n }) {
  const { userTheme: o, themePacks: a, setPack: i } = Me(), c = _(() => o.name, [o]), s = C(
    (l, p) => {
      const d = l.name, h = Math.floor(p / tn);
      return /* @__PURE__ */ r(
        Qe,
        {
          active: c === d,
          onClick: () => i(l),
          wrap: !0,
          delayShow: (h + 1) * Nl,
          animateReveal: !0,
          children: /* @__PURE__ */ r(
            Zn,
            {
              color: l.color,
              fonts: l.fonts,
              buttons: l.buttons
            }
          )
        },
        `${d}_${p}`
      );
    },
    [c, i]
  );
  return /* @__PURE__ */ r(G, { attachment: e, undocked: t, children: /* @__PURE__ */ g(G.Panel, { children: [
    /* @__PURE__ */ r(G.Header, { children: "Themes" }),
    /* @__PURE__ */ r(G.Body, { padding: !0, children: /* @__PURE__ */ r(
      et,
      {
        items: a,
        getItem: s,
        columns: tn,
        max: 8
      }
    ) })
  ] }) });
}
const Tl = A(Al), nn = 2, Bl = 0.04;
function Hl({ attachment: e, undocked: t, onClose: n }) {
  const { userTheme: o, fontPacks: a, setPack: i } = Me(), c = _(
    () => `${o.fonts.headingFont.name}_${o.fonts.paragraphFont.name}`,
    [o]
  ), s = C(
    (l, p) => {
      const d = `${l.headingFont.name}_${l.paragraphFont.name}`, h = {
        ...o,
        fonts: { ...l }
      }, b = Math.floor(p / nn);
      return /* @__PURE__ */ r(
        Qe,
        {
          active: c === d,
          onClick: () => i(h),
          delayShow: (b + 1) * Bl,
          animateReveal: !0,
          children: /* @__PURE__ */ r(Gn, { color: h.color, fonts: l })
        },
        `${d}_${p}`
      );
    },
    [c, o, i]
  );
  return /* @__PURE__ */ r(G, { attachment: e, undocked: t, children: /* @__PURE__ */ g(G.Panel, { children: [
    /* @__PURE__ */ r(G.Header, { children: "Recommended Font Packs" }),
    /* @__PURE__ */ r(G.Body, { padding: !0, children: /* @__PURE__ */ r(
      et,
      {
        items: a,
        getItem: s,
        columns: nn,
        max: 8
      }
    ) })
  ] }) });
}
const $l = A(Hl), rn = 2, Ol = 0.04;
function Dl({ attachment: e, undocked: t, onClose: n }) {
  const { userTheme: o, colorPacks: a, setPack: i } = Me(), c = _(
    () => JSON.stringify(o.color),
    [o]
  ), s = C(
    (l, p) => {
      const d = JSON.stringify(l), h = {
        ...o,
        color: { ...l }
      }, b = Math.floor(p / rn);
      return /* @__PURE__ */ r(
        Qe,
        {
          active: c === d,
          onClick: () => i(h),
          delayShow: (b + 1) * Ol,
          animateReveal: !0,
          children: /* @__PURE__ */ r(Yn, { color: l })
        },
        `${d}_${p}`
      );
    },
    [c, o, i]
  );
  return /* @__PURE__ */ r(G, { attachment: e, undocked: t, children: /* @__PURE__ */ g(G.Panel, { children: [
    /* @__PURE__ */ r(G.Header, { children: "Recommended Color Packs" }),
    /* @__PURE__ */ r(G.Body, { padding: !0, children: /* @__PURE__ */ r(
      et,
      {
        items: a,
        getItem: s,
        columns: rn,
        max: 8
      }
    ) })
  ] }) });
}
const Pl = A(Dl), on = 2, zl = 0.04;
function jl({ attachment: e, undocked: t, onClose: n }) {
  const { userTheme: o, buttonPacks: a, setPack: i } = Me(), c = _(
    () => JSON.stringify(o.buttons),
    [o]
  ), s = C(
    (l, p) => {
      const d = JSON.stringify(l), h = {
        ...o,
        buttons: { ...l }
      }, b = Math.floor(p / on);
      return /* @__PURE__ */ r(
        Qe,
        {
          active: c === d,
          onClick: () => i(h),
          delayShow: (b + 1) * zl,
          animateReveal: !0,
          children: /* @__PURE__ */ r(
            Xn,
            {
              buttons: l,
              color: h.color,
              fonts: h.fonts
            }
          )
        },
        `${d}_${p}`
      );
    },
    [c, o, i]
  );
  return /* @__PURE__ */ r(G, { attachment: e, undocked: t, children: /* @__PURE__ */ g(G.Panel, { children: [
    /* @__PURE__ */ r(G.Header, { children: "Recommended Button Packs" }),
    /* @__PURE__ */ r(G.Body, { padding: !0, children: /* @__PURE__ */ r(
      et,
      {
        items: a,
        getItem: s,
        columns: on,
        max: 8
      }
    ) })
  ] }) });
}
const Wl = A(jl), an = 2, Ul = 0.04;
function Vl({ attachment: e, undocked: t, onClose: n }) {
  const { userTheme: o, formPacks: a, setPack: i } = Me(), c = _(
    () => JSON.stringify(o.form),
    [o]
  ), s = C(
    (l, p) => {
      const d = JSON.stringify(l), h = {
        ...o,
        form: { ...l }
      }, b = Math.floor(p / an);
      return /* @__PURE__ */ r(
        Qe,
        {
          active: c === d,
          onClick: () => i(h),
          delayShow: (b + 1) * Ul,
          animateReveal: !0,
          children: /* @__PURE__ */ r(
            Jn,
            {
              form: l,
              color: h.color,
              fonts: h.fonts,
              previewSize: "small"
            }
          )
        },
        `${d}_${p}`
      );
    },
    [c, o, i]
  );
  return /* @__PURE__ */ r(G, { attachment: e, undocked: t, children: /* @__PURE__ */ g(G.Panel, { children: [
    /* @__PURE__ */ r(G.Header, { children: "Recommended Form Packs" }),
    /* @__PURE__ */ r(G.Body, { padding: !0, children: /* @__PURE__ */ r(
      et,
      {
        items: a,
        getItem: s,
        columns: an,
        max: 8
      }
    ) })
  ] }) });
}
const ql = A(Vl), Zl = "_fadeup_1my1f_31", Gl = "_fadeoutdown_1my1f_36", sn = {
  fadeup: Zl,
  fadeoutdown: Gl
}, qe = !0, Yl = 0.15, Xl = 0;
function Jl({ depth: e = 0, isActive: t = !1 }) {
  const { userTheme: n } = Me(), [o, a] = k(null), [i, c] = k(null), s = F(null), l = C(() => {
    s.current = null, c(null), a(null);
  }, []), p = C(
    (f, u) => {
      f.preventDefault(), f.stopPropagation();
      const w = { current: f.currentTarget };
      a(w), c((S) => {
        const x = S === u ? null : u;
        return s.current = x, x;
      });
    },
    []
  );
  H(() => {
    t || l();
  }, [t, l]), H(() => {
    if (!i) return;
    const f = (u) => {
      const m = u.target;
      if (!m) return;
      const w = document.querySelector("dialog[open]");
      if (w && w.contains(m)) return;
      const S = o == null ? void 0 : o.current;
      S && S.contains(m) || l();
    };
    return document.addEventListener("pointerdown", f, !0), () => {
      document.removeEventListener("pointerdown", f, !0);
    };
  }, [i, o, l]);
  const d = C(
    (f, u) => t ? f * 0.04 : (u - f) * 0.04,
    [t]
  ), h = C((f) => {
    l();
  }, [l]), b = _(() => o ? i === "themes" ? /* @__PURE__ */ r(
    Tl,
    {
      attachment: o,
      undocked: !0,
      onClose: () => h("themes")
    },
    "themes"
  ) : i === "fonts" ? /* @__PURE__ */ r(
    $l,
    {
      attachment: o,
      undocked: !0,
      onClose: () => h("fonts")
    },
    "fonts"
  ) : i === "colors" ? /* @__PURE__ */ r(
    Pl,
    {
      attachment: o,
      undocked: !0,
      onClose: () => h("colors")
    },
    "colors"
  ) : i === "buttons" ? /* @__PURE__ */ r(
    Wl,
    {
      attachment: o,
      undocked: !0,
      onClose: () => h("buttons")
    },
    "buttons"
  ) : i === "forms" ? /* @__PURE__ */ r(
    ql,
    {
      attachment: o,
      undocked: !0,
      onClose: () => h("forms")
    },
    "forms"
  ) : null : null, [i, o, h]);
  return /* @__PURE__ */ g(Nt, { title: "Styles", depth: e, isActive: t, children: [
    /* @__PURE__ */ r(
      Ue,
      {
        label: "Themes",
        isShown: t,
        onClick: (f) => p(f, "themes"),
        active: i === "themes",
        wrap: !0,
        delayShow: d(0, 5),
        animateReveal: qe,
        children: /* @__PURE__ */ r(
          Zn,
          {
            color: n.color,
            fonts: n.fonts,
            buttons: n.buttons
          }
        )
      }
    ),
    /* @__PURE__ */ r(
      Ue,
      {
        disclosure: "/config/site-styles/fonts",
        label: "Fonts",
        isShown: t,
        onClick: (f) => p(f, "fonts"),
        active: i === "fonts",
        delayShow: d(1, 5),
        animateReveal: qe,
        children: /* @__PURE__ */ r(Gn, { color: n.color, fonts: n.fonts })
      }
    ),
    /* @__PURE__ */ r(
      Ue,
      {
        disclosure: "/config/site-styles/colors",
        label: "Colors",
        isShown: t,
        onClick: (f) => p(f, "colors"),
        active: i === "colors",
        delayShow: d(2, 5),
        animateReveal: qe,
        children: /* @__PURE__ */ r(Yn, { color: n.color })
      }
    ),
    /* @__PURE__ */ r(
      Ue,
      {
        disclosure: "/config/site-styles/buttons",
        label: "Buttons",
        isShown: t,
        onClick: (f) => p(f, "buttons"),
        active: i === "buttons",
        delayShow: d(3, 5),
        animateReveal: qe,
        children: /* @__PURE__ */ r(
          Xn,
          {
            buttons: n.buttons,
            color: n.color,
            fonts: n.fonts
          }
        )
      }
    ),
    /* @__PURE__ */ r(
      Ue,
      {
        disclosure: "/config/site-styles/forms",
        label: "Forms",
        isShown: t,
        onClick: (f) => p(f, "forms"),
        active: i === "forms",
        delayShow: d(4, 5),
        animateReveal: qe,
        children: /* @__PURE__ */ r(
          Jn,
          {
            form: n.form,
            color: n.color,
            fonts: n.fonts
          }
        )
      }
    ),
    /* @__PURE__ */ g(
      "div",
      {
        className: t ? sn.fadeup : sn.fadeoutdown,
        style: { "--animation-delay": `${d(4, 5)}s` },
        children: [
          /* @__PURE__ */ r(Lt, { label: "Animations", href: "/config/site-styles/animations" }),
          /* @__PURE__ */ r(Lt, { label: "Spacing", href: "/config/site-styles/spacing" })
        ]
      }
    ),
    /* @__PURE__ */ r(
      we,
      {
        animateFirst: !0,
        directionIn: "up",
        directionOut: "down",
        delayShow: Xl,
        distance: 0.5,
        duration: Yl,
        useOpacity: !0,
        children: b
      }
    )
  ] });
}
const Kl = A(Jl), Ql = "_container_qt49e_1", ec = "_active_qt49e_25", tc = "_heading_qt49e_29", nc = "_label_qt49e_37", rc = "_spacer_qt49e_46", Ze = {
  container: Ql,
  active: ec,
  heading: tc,
  label: nc,
  spacer: rc
}, oc = (...e) => e.filter(Boolean).join(" ");
function ic({ theme: e, color: t, active: n = !1, onClick: o }) {
  const a = _(
    () => ({
      "--stc-bg": t.palette[e.roles.background],
      "--stc-text": t.palette[e.roles.text],
      "--stc-heading": t.palette[e.roles.heading]
    }),
    [t, e]
  );
  return /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      className: oc(Ze.container, n && Ze.active),
      style: a,
      onClick: () => o == null ? void 0 : o(e),
      children: [
        /* @__PURE__ */ r("span", { className: Ze.heading, children: "Aa" }),
        /* @__PURE__ */ r("span", { className: Ze.label, children: e.name }),
        /* @__PURE__ */ r("span", { className: Ze.spacer })
      ]
    }
  );
}
const ln = A(ic), ac = "_paletteCard_3ijke_1", sc = "_paletteStrip_3ijke_12", lc = "_sectionHeader_3ijke_25", cc = "_label_3ijke_40", dc = "_themeList_3ijke_51", Be = {
  paletteCard: ac,
  paletteStrip: sc,
  sectionHeader: lc,
  label: cc,
  themeList: dc
};
function uc() {
  return /* @__PURE__ */ g("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: [
    /* @__PURE__ */ r("circle", { cx: "7", cy: "7", r: "6", stroke: "currentColor", strokeWidth: "1.2" }),
    /* @__PURE__ */ r("path", { d: "M7 6V10M7 4V4.01", stroke: "currentColor", strokeWidth: "1.2", strokeLinecap: "round" })
  ] });
}
function pc({ depth: e = 0, isActive: t = !1 }) {
  const { userTheme: n, sectionThemes: o, getThemesInUse: a } = Me(), i = _(() => typeof a != "function" ? [] : a(), [a]), c = _(() => new Set(i), [i]), { onPage: s, other: l } = _(() => {
    const p = [], d = [];
    for (const h of o)
      c.has(h.id) ? p.push(h) : d.push(h);
    return { onPage: p, other: d };
  }, [o, c]);
  return /* @__PURE__ */ g(Nt, { title: "Colors", depth: e, isActive: t, children: [
    /* @__PURE__ */ r("a", { href: "/config/site-styles", className: Be.paletteCard, children: /* @__PURE__ */ r("div", { className: Be.paletteStrip, children: n.color.palette.slice(0, 5).map((p, d) => /* @__PURE__ */ r("div", { style: { background: p } }, d)) }) }),
    /* @__PURE__ */ r(Lt, { label: "Edit Palette", href: "/config/site-styles/colors/edit" }),
    /* @__PURE__ */ g("div", { className: Be.sectionHeader, children: [
      "Section color themes",
      /* @__PURE__ */ r(uc, {})
    ] }),
    s.length > 0 && /* @__PURE__ */ g(ie, { children: [
      /* @__PURE__ */ r("div", { className: Be.label, children: "Color themes on this page" }),
      /* @__PURE__ */ r("div", { className: Be.themeList, children: s.map((p) => /* @__PURE__ */ r(ln, { theme: p, color: n.color }, p.id)) })
    ] }),
    l.length > 0 && /* @__PURE__ */ g(ie, { children: [
      /* @__PURE__ */ r("div", { className: Be.label, children: s.length > 0 ? "Other color themes" : "All color themes" }),
      /* @__PURE__ */ r("div", { className: Be.themeList, children: l.map((p) => /* @__PURE__ */ r(ln, { theme: p, color: n.color }, p.id)) })
    ] })
  ] });
}
const hc = A(pc);
function mc({ title: e, depth: t = 0, isActive: n = !1 }) {
  return /* @__PURE__ */ r(Nt, { title: e, depth: t, isActive: n, children: /* @__PURE__ */ r(
    "div",
    {
      style: {
        padding: "48px 24px",
        textAlign: "center",
        color: "var(--rosetta-fg-muted, #888)",
        fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
        fontSize: 13,
        lineHeight: 1.6
      },
      children: "Coming soon."
    }
  ) });
}
const fc = A(mc), gc = "_container_goi2l_3", bc = "_backButton_goi2l_7", cn = {
  container: gc,
  backButton: bc
};
function vc() {
  return /* @__PURE__ */ r("svg", { viewBox: "0 0 8 14", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ r(
    "path",
    {
      d: "M1 1l6 6-6 6",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function yc(e) {
  return e.split("-").map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" ");
}
function xc() {
  const { route: e, depth: t, onBack: n } = Me(), o = _(() => {
    if (t === 0) return null;
    const a = yc(e[t] ?? "Back");
    return /* @__PURE__ */ g("button", { className: cn.backButton, onClick: n, children: [
      /* @__PURE__ */ r(vc, {}),
      a
    ] }, "back");
  }, [e, t, n]);
  return /* @__PURE__ */ r("div", { className: cn.container, children: /* @__PURE__ */ r(we, { directionIn: "left", directionOut: "left", children: o }) });
}
const wc = A(xc), kc = "_container_1anux_3", _c = "_open_1anux_14", Fc = "_header_1anux_18", Cc = "_bar_1anux_31", Sc = "_body_1anux_38", Rc = "_panels_1anux_48", Pe = {
  container: kc,
  open: _c,
  header: Fc,
  bar: Cc,
  body: Sc,
  panels: Rc
};
function Lc(e) {
  return e.split("-").map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(" ");
}
const Ec = (...e) => e.filter(Boolean).join(" "), Qn = vn(
  {}
), Me = () => yn(Qn);
function Mc({ isOpen: e, themeState: t, className: n, onClose: o }) {
  const a = F(null), i = ft(e, 0.01, 0.5), { route: c, depth: s, onBack: l } = ci(a, e), p = _(
    () => Ec(n, Pe.container, e && Pe.open),
    [n, e]
  ), d = _(
    () => ({
      ...t,
      route: c,
      depth: s,
      onBack: l
    }),
    [t, c, s, l]
  ), h = _(() => c.map((b, f) => {
    const u = s === f && e;
    return f === 0 ? /* @__PURE__ */ r(Kl, { depth: f, isActive: u }, f) : b === "colors" ? /* @__PURE__ */ r(hc, { depth: f, isActive: u }, f) : /* @__PURE__ */ r(
      fc,
      {
        title: Lc(b ?? ""),
        depth: f,
        isActive: u
      },
      f
    );
  }), [c, s, e]);
  return /* @__PURE__ */ r(Qn.Provider, { value: d, children: /* @__PURE__ */ r("div", { ref: a, className: p, children: i && /* @__PURE__ */ g(ie, { children: [
    /* @__PURE__ */ r("div", { className: Pe.header, children: /* @__PURE__ */ g("div", { className: Pe.bar, style: { justifyContent: "flex-start" }, children: [
      o ? /* @__PURE__ */ r(
        "button",
        {
          onClick: o,
          style: {
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
            fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
            fontWeight: 500,
            fontSize: 12,
            lineHeight: "22px",
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            color: "var(--rosetta-fg-muted)"
          },
          children: "Close"
        }
      ) : /* @__PURE__ */ r("span", {}),
      /* @__PURE__ */ r(wc, {})
    ] }) }),
    /* @__PURE__ */ r("div", { className: Pe.body, children: /* @__PURE__ */ r(
      "div",
      {
        className: Pe.panels,
        style: { "--depth": s },
        children: h
      }
    ) })
  ] }) }) });
}
const pd = A(Mc), er = {
  vibrant: [
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "square",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "square",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["1em", "0em", "1em", "0em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["1em", "0em", "1em", "0em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["1em", "1em", "0em", "0em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["1em", "1em", "0em", "0em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["vibrant"],
      primary: {
        fill: !0,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.25em", y: "0.75em" },
        outline: "2px",
        fontWeight: 500
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "0.75em" },
        outline: "2px",
        fontWeight: 500
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "2px"
      }
    }
  ],
  neutral: [
    {
      packs: ["neutral"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !0,
        shape: "pill",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["neutral"],
      primary: {
        fill: !0,
        invert: !0,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      }
    }
  ],
  modern: [
    {
      packs: ["modern"],
      primary: {
        fill: !0,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        fontWeight: 600,
        textTransform: "uppercase"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        fontWeight: 600,
        textTransform: "uppercase"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        fontWeight: 600,
        textTransform: "uppercase"
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !0,
        shape: "underline",
        borderRadius: ["1em", "1em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        fontWeight: 600,
        textTransform: "uppercase"
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        fontWeight: 600,
        textTransform: "uppercase"
      },
      tertiary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        fontWeight: 600,
        textTransform: "uppercase"
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.2em", "0.2em", "0.2em", "0.2em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    },
    {
      packs: ["modern"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.75em", "0.75em", "0.75em", "0.75em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px",
        textTransform: "uppercase",
        fontWeight: 600
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px",
        textTransform: "uppercase",
        fontWeight: 600
      }
    }
  ],
  minimal: [
    {
      packs: ["minimal"],
      primary: {
        fill: !1,
        shape: "square",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !0,
        invert: !0,
        shape: "square",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !0,
        shape: "custom",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "custom",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !0,
        shape: "square",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "square",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    },
    {
      packs: ["minimal"],
      primary: {
        fill: !0,
        invert: !0,
        shape: "pill",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "pill",
        borderRadius: ["0.25em", "0.25em", "0.25em", "0.25em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.5em", y: "1em" },
        outline: "1px"
      }
    }
  ],
  adventurous: [
    {
      packs: ["adventurous"],
      primary: {
        fill: !0,
        shape: "oval",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "0px"
      },
      secondary: {
        fill: !1,
        shape: "oval",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "0px"
      }
    },
    {
      packs: ["adventurous"],
      primary: {
        fill: !1,
        shape: "oval",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      secondary: {
        fill: !1,
        shape: "oval",
        borderRadius: ["1em", "1em", "1em", "1em"],
        padding: { x: "1em", y: "0.75em" },
        outline: "1px"
      },
      tertiary: {
        fill: !1,
        shape: "underline",
        borderRadius: ["0em", "0em", "0em", "0em"],
        padding: { x: "1.25em", y: "1em" },
        outline: "1px"
      }
    }
  ]
}, dn = Object.values(er).flatMap((e) => e), Ic = (e, t) => er[e][t], tr = {
  minimal: [
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#F5F5F5", "#D9D9D9", "#797979", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#EAEAEE", "#96B6D9", "#3270AA", "#303136"]
    },
    {
      packs: ["minimal"],
      background: 3,
      headings: 0,
      buttons: [0, 4],
      buttonsPreview: [4, 0],
      buttonsNoFill: [4, 0],
      buttonsNoFillPreview: [0, 4],
      form: [0, 2, 0, 2],
      palette: ["#FFFFFF", "#E1DFD9", "#209D50", "#1D231C", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 3,
      headings: 0,
      buttons: [0, 4],
      buttonsNoFill: [0, 2],
      form: [0, 2, 0, 2],
      palette: ["#FFFFFF", "#F8DFDB", "#FC221C", "#40140F", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#EBEAEB", "#BDB2C3", "#5C5751", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#F5F5F5", "#8DD9BF", "#28211E", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#E0E0DB", "#253551", "#2A2829", "#000000"]
    },
    {
      packs: ["minimal"],
      background: 1,
      headings: 4,
      buttons: [0, 4],
      buttonsNoFill: [0, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#DAD9D9", "#FF5E1A", "#282828", "#000000"]
    }
  ],
  vibrant: [
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FCF0F0", "#D1C8F4", "#AE9DEF", "#9B2929", "#531A4A"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#EAE6DD", "#EDD286", "#7BB5B2", "#34659B", "#2D2D2A"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#E5E9FD", "#BEE7E7", "#7FE8FF", "#149B9B", "#4C2929"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#B3C3CF", "#EAEC78", "#8D4E2F", "#000000"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      buttonsNoFill: [4, 1],
      form: [0, 4, 0, 4],
      palette: ["#EAE6DD", "#F0CD5F", "#DA5B37", "#4277B0", "#2D2D2A"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      buttonsNoFill: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#E5E9FD", "#F598FF", "#94ABF9", "#171D3A"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#E1DFD9", "#209D50", "#1D231C", "#000000"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#EBEAEB", "#BDB2C3", "#5C5751", "#000000"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [0, 2],
      buttonsNoFill: [0, 2],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#FFDD03", "#FA4238", "#F4F1E0", "#000000"]
    },
    {
      packs: ["vibrant"],
      background: 3,
      headings: 2,
      buttons: [0, 2],
      buttonsNoFill: [0, 2],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#F6E08B", "#1E5BD3", "#FBF5F1", "#000000"]
    },
    {
      packs: ["vibrant"],
      background: 4,
      headings: 1,
      body: 0,
      buttons: [1, 3],
      buttonsNoFill: [0, 2],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#00FFFF", "#FF00FF", "#1a1a24", "#050508"]
    }
  ],
  neutral: [
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [3, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#F6F3EC", "#ECE4DA", "#BBA893", "#574C3F", "#36302A"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#DCD9D0", "#D4967D", "#495A58", "#3F4A49"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 4],
      buttonsNoFillPreview: [3, 4],
      form: [0, 4, 0, 4],
      palette: ["#FEFFE9", "#FFFDC1", "#DFE777", "#B8BC7F", "#2E3105"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#F3EDE5", "#E5DCCE", "#D9B783", "#9A5151", "#714B4B"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FBFBFB", "#E8E8E8", "#D0CDC8", "#817A7A", "#5E5858"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#EAE6E1", "#E5E0DA", "#C2BFCB", "#7E7B46", "#583B1F"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 0],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#E7D9CB", "#C2C8CC", "#3D4435", "#000000"]
    },
    {
      packs: ["neutral"],
      background: 1,
      headings: 4,
      buttons: [2, 3],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#E7E4D6", "#E7A6D4", "#ECF250", "#665E30", "#2B2C29"]
    }
  ],
  modern: [
    {
      packs: ["modern"],
      background: 1,
      headings: 4,
      buttons: [2, 4],
      buttonsNoFill: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#F4F3E8", "#F5F374", "#7F9FEB", "#404D67"]
    },
    {
      packs: ["modern"],
      background: 3,
      headings: 4,
      buttons: [2, 4],
      buttonsNoFill: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#F4F3E8", "#E6DCC8", "#EBFC72", "#AEC0AB", "#212E21"]
    }
  ],
  adventurous: [
    {
      packs: ["adventurous"],
      background: 1,
      headings: 4,
      buttons: [3, 0],
      buttonsNoFill: [2, 3],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#F4F2EA", "#EFF483", "#DFEFFF", "#E24A39", "#184027"]
    },
    {
      packs: ["adventurous"],
      background: 1,
      headings: 4,
      buttons: [3, 0],
      buttonsNoFill: [2, 3],
      buttonsNoFillPreview: [2, 3],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#B3C3CF", "#EAEC78", "#8D4E30", "#000000"]
    },
    {
      packs: ["adventurous"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#F4F4F3", "#7877E6", "#4F4F4F", "#000000"]
    },
    {
      packs: ["adventurous"],
      background: 2,
      headings: 4,
      buttons: [1, 4],
      buttonsNoFill: [1, 4],
      buttonsNoFillPreview: [1, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#FFCF5A", "#F2B8B4", "#B564F7", "#000000"]
    },
    {
      packs: ["adventurous"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#EBEAEB", "#BDB2C3", "#5C5751", "#000000"]
    },
    {
      packs: ["adventurous"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#E1DFD9", "#CFFF81", "#081F34", "#000000"]
    },
    {
      packs: ["adventurous"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#FFFFFF", "#D291F1", "#AEDF1A", "#DD733F", "#121211"]
    },
    {
      packs: ["adventurous"],
      background: 3,
      headings: 2,
      buttons: [2, 4],
      form: [0, 4, 0, 4],
      palette: ["#F7F6F3", "#FFE974", "#E55937", "#BD005B", "#121211"]
    }
  ]
}, un = Object.values(tr).flatMap((e) => e), Nc = (e, t) => tr[e][t];
function j(e, t, n = 400, o) {
  return {
    name: e,
    style: {
      fontFamily: `'${t}', sans-serif`,
      fontWeight: n,
      fontStyle: "normal"
    },
    className: e.toLowerCase().replace(/\s+/g, "-"),
    googleFontsQuery: o
  };
}
function ae(e, t, n = 400, o) {
  return {
    name: e,
    style: {
      fontFamily: `'${t}', serif`,
      fontWeight: n,
      fontStyle: "normal"
    },
    className: e.toLowerCase().replace(/\s+/g, "-"),
    googleFontsQuery: o
  };
}
const y = {
  // Vibrant heading fonts
  shrikhand: j("Shrikhand", "Shrikhand", 400, "Shrikhand:wght@400"),
  concertone: j("Concert One", "Concert One", 400, "Concert+One:wght@400"),
  youngserif: ae("Young Serif", "Young Serif", 400, "Young+Serif:wght@400"),
  capriola: j("Capriola", "Capriola", 400, "Capriola:wght@400"),
  lilitaone: j("Lilita One", "Lilita One", 400, "Lilita+One:wght@400"),
  trocchi: ae("Trocchi", "Trocchi", 400, "Trocchi:wght@400"),
  averiaseriflibre: ae("Averia Serif Libre", "Averia Serif Libre", 400, "Averia+Serif+Libre:wght@400"),
  agbalumo: j("Agbalumo", "Agbalumo", 400, "Agbalumo:wght@400"),
  bungee: j("Bungee", "Bungee", 400, "Bungee:wght@400"),
  bebasneue: j("Bebas Neue", "Bebas Neue", 400, "Bebas+Neue:wght@400"),
  // Vibrant body fonts
  bitter: ae("Bitter", "Bitter", 400, "Bitter:wght@400"),
  syne: j("Syne", "Syne", 400, "Syne:wght@400;800"),
  ibmplexmono: j("IBM Plex Mono", "IBM Plex Mono", 400, "IBM+Plex+Mono:wght@400"),
  spacegrotesk: j("Space Grotesk", "Space Grotesk", 400, "Space+Grotesk:wght@400"),
  spacemono: j("Space Mono", "Space Mono", 400, "Space+Mono:wght@400"),
  silkscreen: j("Silkscreen", "Silkscreen", 400, "Silkscreen:wght@400"),
  // Neutral heading fonts
  librebaskerville: ae("Libre Baskerville", "Libre Baskerville", 400, "Libre+Baskerville:wght@400"),
  tenorsans: j("Tenor Sans", "Tenor Sans", 400, "Tenor+Sans:wght@400"),
  marcellus: ae("Marcellus", "Marcellus", 400, "Marcellus:wght@400"),
  alice: ae("Alice", "Alice", 400, "Alice:wght@400"),
  neuton: ae("Neuton", "Neuton", 400, "Neuton:wght@400"),
  newsreader: ae("Newsreader", "Newsreader", 400, "Newsreader:wght@400"),
  ovo: ae("Ovo", "Ovo", 400, "Ovo:wght@400"),
  // Neutral body fonts
  almarai: j("Almarai", "Almarai", 400, "Almarai:wght@400"),
  pontanosans: j("Pontano Sans", "Pontano Sans", 400, "Pontano+Sans:wght@400"),
  ptserif: ae("PT Serif", "PT Serif", 400, "PT+Serif:wght@400"),
  // Modern fonts
  asap: j("Asap", "Asap", 400, "Asap:wght@400;600"),
  sansita: j("Sansita", "Sansita", 400, "Sansita:wght@400"),
  nunitosans: j("Nunito Sans", "Nunito Sans", 400, "Nunito+Sans:wght@400;600"),
  comfortaa: j("Comfortaa", "Comfortaa", 400, "Comfortaa:wght@400"),
  worksans: j("Work Sans", "Work Sans", 400, "Work+Sans:wght@400"),
  rubik: j("Rubik", "Rubik", 400, "Rubik:wght@400"),
  // Minimal fonts
  manrope: j("Manrope", "Manrope", 400, "Manrope:wght@400;700"),
  poppins: j("Poppins", "Poppins", 400, "Poppins:wght@400;600"),
  urbanist: j("Urbanist", "Urbanist", 400, "Urbanist:wght@400;700"),
  instrumentserif: ae("Instrument Serif", "Instrument Serif", 400, "Instrument+Serif:wght@400"),
  familjengrotesk: j("Familjen Grotesk", "Familjen Grotesk", 400, "Familjen+Grotesk:wght@400"),
  arimo: j("Arimo", "Arimo", 400, "Arimo:wght@400"),
  archivo: j("Archivo", "Archivo", 400, "Archivo:wght@400;700"),
  gildadisplay: ae("Gilda Display", "Gilda Display", 400, "Gilda+Display:wght@400"),
  oswald: j("Oswald", "Oswald", 400, "Oswald:wght@400;700"),
  epilogue: j("Epilogue", "Epilogue", 400, "Epilogue:wght@400;700"),
  // Adventurous fonts
  climatecrisis: j("Climate Crisis", "Climate Crisis", 400, "Climate+Crisis:wght@400"),
  ultra: ae("Ultra", "Ultra", 400, "Ultra:wght@400"),
  modak: j("Modak", "Modak", 400, "Modak:wght@400"),
  goblinone: j("Goblin One", "Goblin One", 400, "Goblin+One:wght@400"),
  delagothicone: j("Dela Gothic One", "Dela Gothic One", 400, "Dela+Gothic+One:wght@400"),
  archivoblack: j("Archivo Black", "Archivo Black", 400, "Archivo+Black:wght@400"),
  coiny: j("Coiny", "Coiny", 400, "Coiny:wght@400")
}, nr = {
  minimal: [
    {
      packs: ["minimal"],
      headingFont: y.manrope,
      paragraphFont: y.poppins
    },
    {
      packs: ["minimal"],
      headingFont: y.urbanist,
      paragraphFont: y.poppins
    },
    {
      packs: ["minimal"],
      headingFont: y.instrumentserif,
      paragraphFont: y.newsreader
    },
    {
      packs: ["minimal"],
      headingFont: y.familjengrotesk,
      paragraphFont: y.arimo
    },
    {
      packs: ["minimal"],
      headingFont: y.archivo,
      paragraphFont: y.ptserif
    },
    {
      packs: ["minimal"],
      headingFont: y.gildadisplay,
      paragraphFont: y.ptserif
    },
    {
      packs: ["minimal"],
      headingFont: y.oswald,
      paragraphFont: y.arimo
    },
    {
      packs: ["minimal"],
      headingFont: y.epilogue,
      paragraphFont: y.poppins
    }
  ],
  vibrant: [
    {
      packs: ["vibrant"],
      headingFont: y.shrikhand,
      paragraphFont: y.bitter
    },
    {
      packs: ["vibrant"],
      headingFont: y.concertone,
      paragraphFont: y.syne
    },
    {
      packs: ["vibrant"],
      headingFont: y.youngserif,
      paragraphFont: y.bitter
    },
    {
      packs: ["vibrant"],
      headingFont: y.capriola,
      paragraphFont: y.syne
    },
    {
      packs: ["vibrant"],
      headingFont: y.lilitaone,
      paragraphFont: y.ibmplexmono
    },
    {
      packs: ["vibrant"],
      headingFont: y.trocchi,
      paragraphFont: y.syne
    },
    {
      packs: ["vibrant"],
      headingFont: y.averiaseriflibre,
      paragraphFont: y.bitter
    },
    {
      packs: ["vibrant"],
      headingFont: y.agbalumo,
      paragraphFont: y.ptserif
    },
    {
      packs: ["vibrant"],
      headingFont: y.bungee,
      paragraphFont: y.spacegrotesk
    },
    {
      packs: ["vibrant"],
      headingFont: y.bebasneue,
      paragraphFont: y.familjengrotesk
    },
    {
      packs: ["vibrant"],
      headingFont: {
        name: "neue-haas-grotesk-display",
        style: {
          fontFamily: "'neue-haas-grotesk-display'",
          fontWeight: 700,
          fontStyle: "normal"
        },
        className: "neue-haas-grotesk-display"
      },
      paragraphFont: {
        name: "neue-haas-grotesk-text",
        style: {
          fontFamily: "'neue-haas-grotesk-text'",
          fontWeight: 700,
          fontStyle: "normal"
        },
        className: "neue-haas-grotesk-text"
      }
    },
    {
      packs: ["vibrant"],
      headingFont: {
        name: "AlkalineCaps",
        style: {
          fontFamily: "'AlkalineCaps'",
          fontWeight: 700,
          fontStyle: "normal"
        },
        className: "AlkalineCaps"
      },
      paragraphFont: y.poppins
    },
    {
      packs: ["vibrant"],
      headingFont: {
        ...y.syne,
        style: {
          ...y.syne.style,
          fontWeight: 800
        }
      },
      paragraphFont: y.spacemono,
      headerFont: y.silkscreen
    }
  ],
  neutral: [
    {
      packs: ["neutral"],
      headingFont: y.librebaskerville,
      paragraphFont: y.almarai
    },
    {
      packs: ["neutral"],
      headingFont: y.tenorsans,
      paragraphFont: y.pontanosans
    },
    {
      packs: ["neutral"],
      headingFont: y.marcellus,
      paragraphFont: y.ptserif
    },
    {
      packs: ["neutral"],
      headingFont: y.alice,
      paragraphFont: y.almarai
    },
    {
      packs: ["neutral"],
      headingFont: y.neuton,
      paragraphFont: y.ptserif
    },
    {
      packs: ["neutral"],
      headingFont: y.newsreader,
      paragraphFont: y.ptserif
    },
    {
      packs: ["neutral"],
      headingFont: y.ovo,
      paragraphFont: y.almarai
    },
    {
      packs: ["neutral"],
      headingFont: y.epilogue,
      paragraphFont: y.pontanosans
    }
  ],
  modern: [
    {
      packs: ["modern"],
      headingFont: y.asap,
      paragraphFont: y.nunitosans
    },
    {
      packs: ["modern"],
      headingFont: y.comfortaa,
      paragraphFont: y.worksans
    },
    {
      packs: ["modern"],
      headingFont: y.sansita,
      paragraphFont: y.nunitosans
    },
    {
      packs: ["modern"],
      headingFont: y.rubik,
      paragraphFont: y.nunitosans
    }
  ],
  adventurous: [
    {
      packs: ["adventurous"],
      headingFont: y.climatecrisis,
      paragraphFont: y.archivo
    },
    {
      packs: ["adventurous"],
      headingFont: y.ultra,
      paragraphFont: y.worksans
    },
    {
      packs: ["adventurous"],
      headingFont: y.modak,
      paragraphFont: y.archivo
    },
    {
      packs: ["adventurous"],
      headingFont: y.modak,
      paragraphFont: y.familjengrotesk
    },
    {
      packs: ["adventurous"],
      headingFont: y.goblinone,
      paragraphFont: y.archivo
    },
    {
      packs: ["adventurous"],
      headingFont: y.delagothicone,
      paragraphFont: y.worksans
    },
    {
      packs: ["adventurous"],
      headingFont: y.archivoblack,
      paragraphFont: y.archivo
    },
    {
      packs: ["adventurous"],
      headingFont: y.coiny,
      paragraphFont: y.familjengrotesk
    }
  ]
}, pn = Object.values(nr).flatMap((e) => e), Ac = (e, t) => nr[e][t], rr = {
  vibrant: [
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !0,
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "square",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !0,
        fill: !0,
        shape: "square",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "circle",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["1em", "0em", "1em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "underline",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["vibrant"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    }
  ],
  neutral: [
    {
      packs: ["neutral"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["neutral"],
      input: {
        fill: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !1,
        inverted: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["neutral"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !1,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["neutral"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["neutral"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["neutral"],
      input: {
        fill: !0,
        shape: "underline",
        outline: "0px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    }
  ],
  modern: [
    {
      packs: ["modern"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "0px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["modern"],
      input: {
        fill: !1,
        shape: "pill",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !1,
        inverted: !1,
        shape: "circle",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["modern"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["modern"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["modern"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "pill",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["modern"],
      input: {
        fill: !0,
        shape: "underline",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    }
  ],
  minimal: [
    {
      packs: ["minimal"],
      input: {
        fill: !1,
        shape: "underline",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "square",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["minimal"],
      input: {
        fill: !0,
        shape: "square",
        outline: "0px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["minimal"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["minimal"],
      input: {
        fill: !1,
        shape: "square",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !1,
        inverted: !1,
        shape: "square",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["minimal"],
      input: {
        fill: !0,
        shape: "underline",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "square",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["minimal"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "0px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !0,
        fill: !0,
        inverted: !1,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    }
  ],
  adventurous: [
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !0,
        fill: !0,
        shape: "pill",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "square",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      },
      option: {
        button: !0,
        fill: !0,
        shape: "square",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "circle",
        outline: "1px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    },
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["1em", "0em", "1em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        shape: "custom",
        outline: "1px",
        borderRadius: ["0.5em", "0.5em", "0.5em", "0.5em"]
      }
    },
    {
      packs: ["adventurous"],
      input: {
        fill: !0,
        shape: "underline",
        outline: "1px",
        borderRadius: ["0em", "0em", "0em", "0em"]
      },
      option: {
        button: !1,
        fill: !0,
        inverted: !0,
        shape: "circle",
        outline: "0px",
        borderRadius: ["1em", "1em", "1em", "1em"]
      }
    }
  ]
}, hn = Object.values(rr).flatMap((e) => e), Tc = (e, t) => rr[e][t];
function Ge(e, t) {
  return Array.from({ length: t.colors }, (n, o) => ({
    pack: e,
    name: `${e}_${String(o + 1).padStart(2, "0")}`,
    color: Nc(e, o),
    buttons: Ic(e, o % t.buttons),
    form: Tc(e, o % t.forms),
    fonts: Ac(e, o % t.fonts)
  }));
}
const mn = [
  // Default: matches the current Clarkson/pink site design.
  // Updated to match the prod vendor output: filled square primary buttons,
  // uppercase text transform, preview indices for filled/unfilled state swaps.
  {
    pack: "custom",
    name: "clarkson_pink",
    color: {
      packs: ["custom"],
      palette: ["#FFFFFF", "#e8b4b3", "#c48988", "#8b5e5d", "#000000"],
      background: 2,
      headings: 0,
      buttons: [0, 2],
      buttonsNoFill: [0, 3],
      buttonsPreview: [2, 0],
      buttonsNoFillPreview: [0, 3],
      form: [0, 4, 0, 4]
    },
    fonts: {
      packs: ["custom"],
      headingFont: {
        name: "Clarkson",
        style: { fontFamily: "'Clarkson', Helvetica, sans-serif", fontWeight: 500, fontStyle: "normal" },
        className: "clarkson"
      },
      paragraphFont: {
        name: "Clarkson",
        style: { fontFamily: "'Clarkson', Helvetica, sans-serif", fontWeight: 400, fontStyle: "normal" },
        className: "clarkson"
      }
    },
    buttons: {
      packs: ["custom"],
      primary: { fill: !0, shape: "square", borderRadius: ["0em", "0em", "0em", "0em"], padding: { x: "1.5em", y: "1em" }, outline: "0px", textTransform: "uppercase", fontWeight: 400 },
      secondary: { fill: !1, shape: "square", borderRadius: ["0em", "0em", "0em", "0em"], padding: { x: "1.5em", y: "1em" }, outline: "1px", textTransform: "uppercase", fontWeight: 400 },
      tertiary: { fill: !1, shape: "underline", borderRadius: ["0em", "0em", "0em", "0em"], padding: { x: "1.5em", y: "1em" }, outline: "0px", textTransform: "uppercase", fontWeight: 400 }
    },
    form: {
      packs: ["custom"],
      input: { fill: !1, shape: "underline", outline: "1px", borderRadius: ["0em", "0em", "0em", "0em"] },
      option: { button: !1, fill: !1, shape: "square", outline: "1px", borderRadius: ["0em", "0em", "0em", "0em"] }
    }
  },
  // Recommended color packs — one ThemePack per palette in each group of
  // Adam Hartwig's Site Themes library. The DialogThemes popover renders
  // every entry in this array, so expanding the groups here is how we expose
  // the full palette library to users.
  ...Ge("minimal", { colors: 8, buttons: 8, fonts: 8, forms: 6 }),
  ...Ge("vibrant", { colors: 11, buttons: 9, fonts: 13, forms: 7 }),
  ...Ge("neutral", { colors: 8, buttons: 8, fonts: 8, forms: 6 }),
  ...Ge("modern", { colors: 2, buttons: 8, fonts: 4, forms: 6 }),
  ...Ge("adventurous", { colors: 8, buttons: 2, fonts: 8, forms: 6 })
];
function or(e, t = Ee) {
  if (e.length < 5)
    throw new Error(
      `emitSectionThemeCSS expects a palette with at least 5 colors, got ${e.length}`
    );
  const [n, o, a, i, c] = e, s = t.find((f) => f.id === Qi) ?? t[0], l = Ke(e), p = Object.entries(l).map(([f, u]) => `  ${f}: ${u};`).join(`
`), d = `
:root {
  /* 5 palette role tokens — the source of truth for section themes */
  --palette-white:        ${n};
  --palette-light-accent: ${o};
  --palette-accent:       ${a};
  --palette-dark-accent:  ${i};
  --palette-black:        ${c};

  /* HSL aliases — derived from the palette so consumers that use
     hsl(var(--accent-hsl)) etc. stay in sync with the live colors. */
${p}

  /* Default section theme (${s.name}) applied to the document root */
  --theme-bg:          ${e[s.roles.background]};
  --theme-text:        ${e[s.roles.text]};
  --theme-heading:     ${e[s.roles.heading]};
  --theme-accent:      ${e[s.roles.accent]};
  --theme-button-bg:   ${e[s.roles.buttonBg]};
  --theme-button-text: ${e[s.roles.buttonText]};
  --theme-border:      ${e[s.roles.border]};
  --theme-muted:       ${e[s.roles.muted]};
}`.trim(), h = t.map((f) => {
    const u = f.roles;
    return `[data-section-theme="${f.id}"] {
  --theme-bg:          ${e[u.background]};
  --theme-text:        ${e[u.text]};
  --theme-heading:     ${e[u.heading]};
  --theme-accent:      ${e[u.accent]};
  --theme-button-bg:   ${e[u.buttonBg]};
  --theme-button-text: ${e[u.buttonText]};
  --theme-border:      ${e[u.border]};
  --theme-muted:       ${e[u.muted]};
}`;
  }).join(`
`), b = `
[data-section-theme] {
  background: var(--theme-bg);
  color: var(--theme-text);
}
[data-section-theme] h1,
[data-section-theme] h2,
[data-section-theme] h3,
[data-section-theme] h4,
[data-section-theme] h5,
[data-section-theme] h6 {
  color: var(--theme-heading);
}
[data-section-theme] a {
  color: var(--theme-accent);
}`.trim();
  return `${d}

${h}

${b}
`;
}
function hd(e, t = Ee) {
  return `<style id="section-themes-css">
${or(e, t)}
</style>`;
}
const fn = /* @__PURE__ */ new Set();
function Bc(e) {
  if (!e || fn.has(e)) return;
  fn.add(e);
  const t = document.createElement("link");
  t.rel = "stylesheet", t.href = `https://fonts.googleapis.com/css2?family=${e}&display=swap`, document.head.appendChild(t);
}
function Hc(e) {
  e.forEach((t) => {
    t.googleFontsQuery && Bc(t.googleFontsQuery);
  });
}
const gn = "section-themes-css";
function md() {
  const [e, t] = k({ ...mn[0] }), [n, o] = k({}), { themePacks: a, fontPacks: i, colorPacks: c, buttonPacks: s, formPacks: l } = _(() => {
    const u = e.pack, m = pn.filter((v) => v.packs.includes(u)), w = un.filter((v) => v.packs.includes(u)), S = dn.filter((v) => v.packs.includes(u)), x = hn.filter((v) => v.packs.includes(u));
    return {
      themePacks: mn,
      fontPacks: m.length > 0 ? m : pn,
      colorPacks: w.length > 0 ? w : un,
      buttonPacks: S.length > 0 ? S : dn,
      formPacks: x.length > 0 ? x : hn
    };
  }, [e]), p = C((u) => {
    t({ ...u });
  }, []), d = C((u, m) => {
    o((w) => w[u] === m ? w : { ...w, [u]: m });
  }, []), h = C((u) => {
    o((m) => {
      if (!(u in m)) return m;
      const w = { ...m };
      return delete w[u], w;
    });
  }, []), b = C(
    (u) => Ee.find((m) => m.id === u) ?? Ee[0],
    []
  ), f = C(() => {
    const u = new Set(Object.values(n));
    return Ee.filter((m) => u.has(m.id)).map((m) => m.id);
  }, [n]);
  return H(() => {
    const { color: u, fonts: m } = e, w = document.body;
    w.style.setProperty("--background-color", u.palette[u.background]), w.style.setProperty("--color-heading", u.palette[u.headings]), w.style.setProperty(
      "--color-paragraph",
      u.palette[u.body !== void 0 ? u.body : u.headings]
    ), w.style.setProperty("--font-family-heading", m.headingFont.style.fontFamily), w.style.setProperty("--font-family-body", m.paragraphFont.style.fontFamily), w.style.setProperty(
      "--font-family-header",
      m.headerFont ? m.headerFont.style.fontFamily : m.paragraphFont.style.fontFamily
    );
    const S = Ke(u.palette);
    Object.entries(S).forEach(([v, E]) => {
      w.style.setProperty(v, E);
    });
    const x = [m.headingFont, m.paragraphFont];
    m.headerFont && x.push(m.headerFont), Hc(x);
  }, [e]), H(() => {
    const u = or(e.color.palette, Ee);
    let m = document.getElementById(gn);
    m || (m = document.createElement("style"), m.id = gn, document.head.appendChild(m)), m.textContent !== u && (m.textContent = u);
  }, [e.color.palette]), _(
    () => ({
      userTheme: e,
      setPack: p,
      themePacks: a,
      fontPacks: i,
      colorPacks: c,
      buttonPacks: s,
      formPacks: l,
      sectionThemes: Ee,
      sectionAssignments: n,
      setSectionTheme: d,
      removeSectionAssignment: h,
      getThemesInUse: f,
      getSectionTheme: b
    }),
    [
      e,
      p,
      a,
      i,
      c,
      s,
      l,
      n,
      d,
      h,
      f,
      b
    ]
  );
}
export {
  Sr as AddBlockToolbar,
  Jc as AddSectionDivider,
  pr as AlignTopIcon,
  cr as AnimatedSearchIcon,
  Uc as BlockAnnotationBar,
  Yc as BlockHover,
  Fr as BlockPicker,
  He as COLOR_KEYS,
  Pc as ChevronDownIcon,
  dr as CodeIcon,
  Qi as DEFAULT_SECTION_THEME,
  dd as DEFAULT_SECTION_THEME_SEQUENCE,
  gr as DesktopIcon,
  hr as DuplicateIcon,
  Rr as EditHeaderButton,
  xn as EditIcon,
  dt as FE_COLUMNS,
  Mt as FE_COL_GAP,
  ut as FE_MARGIN,
  $e as FE_ROW_GAP,
  B as Field,
  po as FieldObject,
  qc as FluidEngineGrid,
  jo as FoldableList,
  Po as FoldableListItem,
  yr as GlobalContentGlyphIcon,
  Kc as GridOverlay,
  rd as HANDLE_POSITIONS,
  Wc as HeaderSectionWrapper,
  br as MobileIcon,
  cd as PALETTE_INDEX,
  sd as PaddingField,
  ur as PinIcon,
  vr as PlayIcon,
  St as PlusIcon,
  Xc as PortaledAnnotationBar,
  ho as ProUICollapsible,
  od as ProUIIcons,
  pe as ProUIInput,
  uo as ProUILabel,
  fr as RedoIcon,
  Ee as SECTION_THEMES,
  zc as SearchGlyphIcon,
  jc as SectionWrapper,
  id as SegmentedControl,
  ad as SelectDropdown,
  pd as SiteThemes,
  Qn as SiteThemesContext,
  Zc as SiteToolbar,
  Gc as ThemeProvider,
  wn as Tooltip,
  Oo as TransformOriginInput,
  ld as TransformsLayout2,
  mr as UndoIcon,
  Zo as UnlinkToggle,
  or as emitSectionThemeCSS,
  hd as emitSectionThemeStyleTag,
  ht as feBrickHeight,
  It as feBrickWidth,
  Ar as feRowsHeight,
  Vc as feSnapHeight,
  Br as feSnapLeft,
  Tr as feSnapTop,
  Ic as getButtonPack,
  Nc as getColorPack,
  Ac as getFontPack,
  Tc as getFormPack,
  ed as getRosettaTheme,
  y as googleFonts,
  nd as hex,
  ud as isSectionThemeId,
  Hc as loadFontsForTheme,
  Bc as loadGoogleFont,
  Ke as makeColorVariables,
  td as rosetta,
  qr as rosettaDark,
  _n as rosettaLight,
  dn as themeButtons,
  un as themeColors,
  pn as themeFonts,
  hn as themeForms,
  mn as themePacks,
  zr as useBlockDrag,
  ft as useDelayedActiveState,
  Qc as usePanelDrag,
  Lo as useProUIStepper,
  md as useSiteThemes,
  Me as useSiteThemesContext,
  je as useTemporaryActiveState,
  kn as useTooltip
};
//# sourceMappingURL=index.js.map
