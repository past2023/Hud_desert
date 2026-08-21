# Desert Run & Gun — HUD

A self-contained, canvas-only pixel-art HUD for a 2D run-and-gun, plus a test
harness (`index.html`) for driving every state without running the game.

```
open index.html          # or: python3 -m http.server 8080
```

Everything renders into a single `960 × 540` canvas with
`imageSmoothingEnabled = false`; no DOM elements, no images except the two
optional keycap PNGs in `assets/ui/`.

---

## Layout

```
 ┌ VITALS ───────────┐        ┌ SURVIVAL CLUSTER ┐        ┌ SCORE / BANK ─┐
 │ hearts · coin pips│        │ wave · score     │        │ odometer      │
 └───────────────────┘        └──────────────────┘        └───────────────┘
   chat bubble                                              combo chip
                                                            status chips

 ┌ PICKUP CALLOUT ───┐
 ┌ ARMORY DOCK ──────┐        ┌ THREAT (boss) ───┐        ┌ SUPPORT ──────┐
 │ gun · ammo · chips│        │ skull · hp bar   │        │ companion     │
 └───────────────────┘        └──────────────────┘        └───────────────┘
```

* **Vitals (top-left)** — animated hearts, breaking-heart ghosts, lives numeral,
  coin→life pips with a spinning coin.
* **Score / Bank (top-right)** — rolling odometer with per-digit scroll. In
  survival it turns into a coin bank + wave/streak readout, because the centred
  cluster owns the score.
* **Armory dock (bottom-left)** — outlined weapon icon on a plate, ammo count,
  segmented ammo bar with a lagging damage ghost, and three secondary chips
  (grenades / homing / jetpack).
* **Support (bottom-right)** — companion portrait, timer bar, online pulse.
* **Threat (bottom-centre)** — boss name, skull, phase pips, hazard-striped
  panel and ghosted HP bar.
* **Survival cluster (top-centre)** — wave, big score, coin bar, streak tiers,
  wave-clear shockwave, danger edges.

## Systems

| System | Where | Notes |
| --- | --- | --- |
| Pixel sprites | `spr()` / `blit()` / `blitEx()` | String pixel-maps + palette; rows are auto-padded so a short row can never corrupt a map, and every sprite is rasterised once per scale/variant into a cached offscreen canvas. `validateSprites()` reports any ragged map on boot. 15 icons: heart, coin, skull, star, star5, cat, shield, jetpack, grenade, round, lock, chev, target, bolt, core. |
| Palette swaps | `variant:'R:#fff,H:#fff'` | Per-character colour overrides — used for dead hearts, coin edge-shading, tinted chevrons. |
| Weapon icons | `gun()` / `bakeGun()` | Eight sci-fi weapons hand-mapped on a 32x16 grid (`energy sidearm, plasma repeater, scatter blaster, missile launcher, plasma projector, seeker launcher, grenade drum launcher, vehicle cannon`). The palette carries a per-weapon accent injected at bake time — `a` accent, `g` = accent+42% white, `c` = accent+80% — so one map serves every colour. A 1px outline is baked from the silhouette (8-way offset composite) and an accent-only copy is kept for the additive energy pulse. Everything is cached per `type+accent`. |
| Chrome | `panel()`, `bar()`, `chip()`, `keyCap()` | Notched corners, gradient body, scanline pattern, accent spine, corner brackets, optional animated hazard stripes and title tab. |
| Numbers | `odometer()` | True odometer: each digit column is clipped and scrolls when the digits below it wrap. |

## Animations

rolling score · lagging damage ghosts (ammo + boss) · coin spin · heart beat ·
breaking-heart ghosts · weapon-switch flash + bounce · low-ammo blink ·
panel slide-ins on boot (staggered `intro()` delays) · combo pop ·
typewriter chat with caret · boss hazard stripes and glitch title card ·
wave-banner slam with shock ring · streak pop + tiers · last-life pulse ·
hit-stop screen shake · muzzle flash on the weapon icon · pulsing weapon
energy cells · desert parallax, blowing sand, heat haze.

## State

`window.G` is the mock game state (identical field names to the real game) and
is safe to poke from the console:

```js
G.lives = 1; G.score += 5000; G.boss.hp -= 200; G.combo = {t:2.2, n:6};
```

Presentation-only values live in a separate `A` object so resetting `G` never
leaves the HUD in a half-animated state.

## Harness

Every button has a keyboard shortcut (shown on the button). Mode and language
selectors are wired: the HUD ships with `en / es / fr / zh-Hans / ja / ko`
string tables and falls back to English for missing keys.
