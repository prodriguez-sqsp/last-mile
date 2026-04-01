# Outstanding Items

## Foundation Spinoff
Spin off `vendor/site-builder-foundation-pkg/` into its own repo with TypeScript source. Currently 12 patches live in the minified dist file — they're lost if the package is rebuilt. A dedicated repo means fixes survive builds.

Patches to port (full details in Claude memory `project_vendor_patches.md`):
- [ ] `useTemporaryActiveState` — hover animation reset (`else { setState(false) }`)
- [ ] `AutoScale` — zero-division guard in ResizeObserver callback
- [ ] `Dialog` positioning — open left of cards, not right
- [ ] `Styles panel coordinator` — click-outside dismiss, exit animation, isHidden threading
- [ ] `usePanelDrag` — dynamic panelWidth, wider snap zones, dep array fix
- [ ] `Disclosure chevron` — filled angular SVG
- [ ] Default button config — filled square, uppercase, fontWeight 400
- [ ] Default color config — buttons/buttonsNoFill + preview variants
- [ ] Form option shape — square, not circle
- [ ] Form field label — "Input field"
- [ ] Move App.tsx CSS overrides (dialog max-height, hover colors, Themes card grid, exit animation) into foundation CSS modules
- [ ] Port turley "no italic headlines" rule to source

## Unimplemented Plans
- [ ] **Fluid Chat-to-Carousel** — chat dissolves in-place, carousel grows into same gap (`docs/superpowers/plans/2026-03-28-fluid-chat-to-carousel.md`)
- [ ] **Thumbnail FLIP Transition** — selected card scales up and flies into final section position (`docs/superpowers/plans/2026-03-28-thumbnail-flip-transition.md`)
- [ ] **Thumbnail Capture** — replace sandboxed iframe thumbnails with html2canvas for true pixel capture

## Known Bugs
- [ ] Fonts/Buttons card hover animations (`De()` helper) — pre-existing foundation issue where `De()` didn't reset. Patched in dist but needs source fix.

## Post-Merge Ritual
After any merge/pull that touches `vendor/` files:
```
pkill -f vite 2>/dev/null
rm -rf node_modules/.vite
npm run dev
```
