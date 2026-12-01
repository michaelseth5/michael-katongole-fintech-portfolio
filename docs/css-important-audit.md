# CSS important audit

The base commit was `beba610` on `production`. The crawl covered eight
channels and four writing pages at 14 widths. Home was also captured at
560px and 700px tall. Interaction captures included the role tab,
transcript, mobile menu and second Networking photo.

## Removed rules

| File and baseline line | Media | Selector | Property | Important | Class | Action |
| --- | --- | --- | --- | --- | --- | --- |
| index.html:2460–2500 | Base, 600px, 900px and 901px | `.mk-globe-column`, `.mk-globe-vision`, `.mk-vision-dot` and related selectors | All | no | DEAD | Removed 22 rules. No markup or JavaScript referenced those classes. |
| globe.css:5–7, 16–22, 228–242 | Base, 650px and 1050px | `.gf-hero-layout` and legacy globe labels | All | one | DEAD | Removed nine rules. The legacy classes were absent from markup and scripts. |
| home-globe-polish.css:325–348 | Minimum 768px | Home globe wrapper, stage and mount | Surface and dimensions | yes | DUPLICATE | Removed three rules with matching later declarations in `home-only-palette.css`. |
| tv-channels.css:84–87 | TV mode | Home globe wrapper | Width, height and offsets | yes | WINNER | Moved the TV dimensions to the Home globe block in `globe.css` and removed six priority flags. |

The scoped Home globe block keeps the existing TV width, height and offsets.
Fullscreen, reduced motion, the cutoff classes, and JavaScript lifecycle
stay in their existing locations. The mobile script removes the whole globe
column. The production baseline already had no mobile globe image selector
to remove. The asset remains in the repository.

`globe.js` inserts and removes the wrapper's column and sizes the rendered
canvas through the globe library. The reviewed `tv-channels.js` and
`mobile-classic.js` code does not set wrapper dimensions inline.

## Verification

The final comparison passed 206 cases. Measurements used a 1px layout
tolerance and a 3-level per-channel raster tolerance. Local server ports
were normalized in asset URLs. Timing-sensitive cases were recaptured on
the unchanged backup and on the candidate with animations frozen.
Computed styles and screenshots passed without an intentional visual
difference.

Navigation, the five-width globe geometry check, globe dragging, zoom,
fullscreen, theme-independent palette checks, and the first-visit
intro controls passed in local Chromium. This crawl sampled the
interactive states at 375px, 900px, and 1440px. The cascade table is a
record of the observed author declarations and cannot establish parity in
an untested state.

The larger priority reduction remains open. The globe's fullscreen and
reduced-motion declarations remain in place because they take precedence
over ordinary layout and motion rules. Other rules remain when the audit
does not establish that removal preserves the cascade.

## Matched author declarations

CDP lines refer to the baseline stylesheet. Each classification compares declarations of the same named property. Shorthands, inheritance and untested states require a browser comparison before removal.

| File and line | Media | Selector | Property | Important | Class | Action |
| --- | --- | --- | --- | --- | --- | --- |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .globe-wrap | background: transparent !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .globe-wrap | border: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .globe-wrap | border-radius: 0 !important | yes | WINNER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .globe-wrap | box-shadow: none !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-shell | background: transparent !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-shell | border: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-shell | border-radius: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-shell | box-shadow: none !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-stage | background: transparent !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-stage | border: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-stage | border-radius: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout .gf-stage | box-shadow: none !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout #financial-globe | background: transparent !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout #financial-globe | border: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout #financial-globe | border-radius: 0 !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:18 |  | #home.gf-hero-safe-layout #financial-globe | box-shadow: none !important | yes | LOSER | Check parity before editing |
| globe-teaser.css:24 |  | #home.gf-hero-safe-layout .gf-stage | overflow: visible | no | LOSER | Check parity before editing |
| globe.css:2 |  | .globe-wrap | isolation: isolate | no | WINNER | Check parity before editing |
| globe.css:9 |  | .gf-shell | width: 100% | no | LOSER | Check parity before editing |
| globe.css:9 |  | .gf-shell | height: 100% | no | LOSER | Check parity before editing |
| globe.css:9 |  | .gf-shell | display: block | no | WINNER | Check parity before editing |
| globe.css:9 |  | .gf-shell | min-width: 0 | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | height: 100% | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | position: relative | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | background: radial-gradient(circle at 50% 42%, #1c1732 0%, #0d0e1c 58%, #090a15 100%) | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | border: 1px solid rgba(164, 148, 210, .14) | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | border-radius: 12px | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | min-width: 0 | no | LOSER | Check parity before editing |
| globe.css:23 |  | .gf-stage | overflow: hidden | no | LOSER | Check parity before editing |
| globe.css:32 |  | #financial-globe | width: 100% | no | LOSER | Check parity before editing |
| globe.css:32 |  | #financial-globe | height: 100% | no | LOSER | Check parity before editing |
| globe.css:32 |  | #financial-globe | min-height: 0 | no | LOSER | Check parity before editing |
| globe.css:32 |  | #financial-globe | position: relative | no | LOSER | Check parity before editing |
| globe.css:319 |  | #home .mk-home-right | display: flex | no | LOSER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | position: relative | no | WINNER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | width: min(100%, 680px) | no | LOSER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | aspect-ratio: 5 / 4 | no | WINNER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | max-height: clamp(220px, 47dvh, 480px) | no | WINNER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | padding-inline: clamp(36px, 4vw, 48px) | no | WINNER | Check parity before editing |
| globe.css:321 |  | #home .mk-home-right > .globe-wrap:not(:fullscreen) | margin-inline: auto | no | WINNER | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | position: relative!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | flex-direction: column!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | align-items: center!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | justify-content: center!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | min-width: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | gap: clamp(8px,1.1dvh,15px) | no | LOSER | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | align-self: start!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | display: flex!important | yes | WINNER | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | height: auto!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | justify-self: stretch!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | padding: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | margin: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:299 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | z-index: 2!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | box-sizing: border-box!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | animation: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | display: block!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | z-index: 1!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | opacity: 1!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | overflow: visible!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | -webkit-mask-image: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:326 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | mask-image: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | height: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | border-radius: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | min-width: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | height: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | border-radius: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | min-width: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | height: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | border-radius: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:341 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | min-width: 0!important | yes | DUPLICATE | Check parity before editing |
| home-globe-polish.css:348 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | overflow: visible!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | position: relative!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | flex-direction: column!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | align-items: center!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | justify-content: center!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | width: 100%!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | min-width: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | gap: clamp(8px,1.1dvh,15px) | no | LOSER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | align-self: start!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | height: auto!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | min-height: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | justify-self: stretch!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | padding: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | margin: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:287 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right | z-index: 2!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | box-sizing: border-box!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | animation: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | background: transparent!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | border: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | box-shadow: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | display: block!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | z-index: 1!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | opacity: 1!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | overflow: visible!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | -webkit-mask-image: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:313 | (min-width: 768px) | body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero .mk-home-right > .mk-unified-globe.globe-wrap:not(:fullscreen) | mask-image: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | height: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | border-radius: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-shell | min-width: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | height: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | background: transparent!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | border: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | border-radius: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | box-shadow: none!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | min-width: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | width: 100%!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | height: 100%!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | min-height: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | background: transparent!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | border: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | border-radius: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | box-shadow: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:328 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right #financial-globe | min-width: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:335 | (min-width: 768px) | #home.hero.mk-unified-hero .mk-home-right .gf-stage | overflow: visible!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:822 |  | :root body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero > .mk-home-right | min-width: 0 | no | LOSER | Check parity before editing |
| home-only-palette.css:822 |  | :root body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero > .mk-home-right | grid-area: 1 / 2 | no | WINNER | Check parity before editing |
| home-only-palette.css:822 |  | :root body.tv-mode .tv-hardware #main-content.tv-stage #home.hero.mk-unified-hero > .mk-home-right | align-self: start | no | LOSER | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | position: relative!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | inset: auto!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | flex-direction: column!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | align-items: center!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | justify-content: center!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | width: 100%!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | min-width: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | gap: 12px!important | yes | LOSER | Check parity before editing |
| home-only-palette.css:855 |  | :root body #home .mk-home-right | transform: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | width: 100%!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | height: 100%!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | min-height: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | max-height: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | position: relative!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | inset: auto!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | background: transparent!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | border: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | border-radius: 0!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | transform: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:857 |  | :root body #home :is(.gf-shell,.gf-stage,#financial-globe) | box-shadow: none!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:1062 |  | :root body #home.hero.mk-unified-hero .mk-home-right | justify-content: center!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:1062 |  | :root body #home.hero.mk-unified-hero .mk-home-right | gap: 10px!important | yes | WINNER | Check parity before editing |
| home-only-palette.css:1062 |  | :root body #home.hero.mk-unified-hero .mk-home-right | height: auto!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:1062 |  | :root body #home.hero.mk-unified-hero .mk-home-right | min-height: 0!important | yes | DUPLICATE | Check parity before editing |
| home-only-palette.css:1062 |  | :root body #home.hero.mk-unified-hero .mk-home-right | max-height: none!important | yes | WINNER | Check parity before editing |
| homepage-fixes.css:57 |  | #home.hero.gf-hero-safe-layout .globe-wrap | height: 570px | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-ink: 124,97,185 | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-shift: -4.8px | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-scale: 1.0144 | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-rotation: 0deg | no | WINNER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-ring: rgba(var(--mk-hfx-ink),.25) | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | --mk-hfx-bloom: rgba(var(--mk-hfx-ink),.11) | no | LOSER | Check parity before editing |
| hover-personalities.css:4 |  | .mk-hfx | transition: transform var(--mk-hfx-speed) var(--mk-hfx-ease),box-shadow var(--mk-hfx-speed) ease,border-color var(--mk-hfx-speed) ease,background-color var(--mk-hfx-speed) ease,filter var(--mk-hfx-speed) ease!important | yes | LOSER | Check parity before editing |
| hover-personalities.css:11 |  | .mk-hfx--still | --mk-hfx-shift: 0px | no | WINNER | Check parity before editing |
| hover-personalities.css:11 |  | .mk-hfx--still | --mk-hfx-scale: 1 | no | WINNER | Check parity before editing |
| hover-personalities.css:82 |  | #home .globe-wrap.mk-hfx | --mk-hfx-ink: 112,102,192 | no | WINNER | Check parity before editing |
| hover-personalities.css:82 |  | #home .globe-wrap.mk-hfx | --mk-hfx-ring: rgba(112,102,192,.32) | no | WINNER | Check parity before editing |
| hover-personalities.css:82 |  | #home .globe-wrap.mk-hfx | --mk-hfx-bloom: rgba(112,102,192,0.192) | no | WINNER | Check parity before editing |
| hover-personalities.css:105 | (prefers-reduced-motion: reduce) | .mk-hfx | transition: none!important | yes | WINNER | Check parity before editing |
| hover-personalities.css:105 | (prefers-reduced-motion: reduce) | .mk-hfx | animation: none!important | yes | DUPLICATE | Check parity before editing |
| hover-personalities.css:105 | (prefers-reduced-motion: reduce) | .mk-hfx | scroll-behavior: auto!important | yes | WINNER | Check parity before editing |
| index.html:2 |  | * | box-sizing: border-box | no | CONFLICT | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | width: 97%!important | yes | WINNER | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | height: 128%!important | yes | WINNER | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | top: -13%!important | yes | WINNER | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | right: -14%!important | yes | WINNER | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | bottom: auto!important | yes | WINNER | Check parity before editing |
| tv-channels.css:84 |  | body.tv-mode #main-content.tv-stage #home.hero.mk-unified-hero .mk-unified-globe.globe-wrap:not(:fullscreen) | left: auto!important | yes | WINNER | Check parity before editing |

## Per-file priority budget

| File | Before | After |
| --- | ---: | ---: |
| `centered-ui-mindset.css` | 39 | 39 |
| `connect-chatbot.css` | 40 | 40 |
| `desktop-theatre.css` | 6 | 6 |
| `editorial-titles.css` | 27 | 27 |
| `globe-teaser.css` | 12 | 12 |
| `globe.css` | 4 | 3 |
| `hero-legibility.css` | 18 | 18 |
| `hobbies-caption.css` | 3 | 3 |
| `home-globe-polish.css` | 432 | 412 |
| `home-only-palette.css` | 1362 | 1362 |
| `home-scroll-cue.css` | 14 | 14 |
| `homepage-consolidated.css` | 193 | 193 |
| `homepage-fixes.css` | 1 | 1 |
| `hover-personalities.css` | 90 | 90 |
| `index.html` | 3559 | 3559 |
| `listening-reading.css` | 12 | 12 |
| `michael-tv.css` | 40 | 40 |
| `mobile-audit.css` | 153 | 153 |
| `mobile-classic.css` | 350 | 350 |
| `mobile-router.css` | 19 | 19 |
| `networking-presentation.css` | 106 | 106 |
| `polish.css` | 5 | 5 |
| `scroll-flow.css` | 10 | 10 |
| `shared-gallery.css` | 407 | 407 |
| `site-footer.css` | 1 | 1 |
| `sports-emoji.css` | 7 | 7 |
| `tv-bezel.css` | 609 | 609 |
| `tv-channels.css` | 101 | 95 |
| `tv-remote-cursor.css` | 8 | 8 |
| `unified-gallery.css` | 348 | 348 |
| `ux.css` | 3 | 3 |
| Total | 7979 | 7952 |
