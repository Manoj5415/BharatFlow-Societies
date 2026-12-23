# BharatFlow — Brand & UI Colour Specification

**Version 3.0 "Imperial" · 23 Dec 2026 · Status: FINAL (locked by Manoj) — supersedes v2.0**
Foundation: warm ivory, cool platinum sophistication, restrained champagne gold for prestige. Gold must never dominate — it appears like a precious metal inlaid into architecture.

## Definitive palette (v3.0)
### A. Imperial whites
| Token | Hex | Role |
|---|---|---|
| Royal Porcelain | `#FFFEFC` | Cards, modals, raised surfaces |
| Imperial Ivory | `#F5F1E9` | Page foundation/background (42%) |
| Silk White | `#EBE8E1` | Hover/pressed surfaces, subtle fills |

### B. Platinum family
| Token | Hex | Role |
|---|---|---|
| Platinum | `#D8D9D6` | Borders, dividers, hairlines (12% surface/border family) |
| Silver Mist | `#E8E9E7` | Soft fills, tracks, disabled surfaces |
| Palladium | `#AEB2B1` | Icons/decor only — **never text** (2.13:1 on porcelain) |

### C. Champagne gold family (10% — precious inlay, never paint)
| Token | Hex | Role |
|---|---|---|
| Pale Champagne | `#E5D7B9` | Button hover, large display text on obsidian (12.51:1), soft gold fills |
| Royal Champagne | `#C7AC7B` | Primary gold: buttons (obsidian text 8.15:1), hairlines, on-dark accents (8.15:1) |
| Antique Gold | `#9E8051` | Darker gold; large/label use on light only (3.29:1 — never small body text) |

### D. Royal contrast
| Token | Hex | Role |
|---|---|---|
| Obsidian | `#171817` | Dark sections, footer, hero-dark feature blocks (13% + text) |
| Royal Graphite | `#30312F` | Body/heading text on light (11.61:1 on ivory, 12.97:1 on porcelain) |
| Warm Stone | `#77736A` | Muted text on porcelain (4.69:1); on ivory use derivative below |

### Functional derivatives (minimal, measured — luxury stays muted)
| Token | Hex | Role |
|---|---|---|
| Warm Muted Text | `#5C584F` | Small secondary text on ivory (6.29:1) |
| Warning Bronze | `#7A6238` | Warning labels on ivory (5.13:1) |
| Deep Emerald | `#14453D` | Success/verified only, sparingly (9.57:1 on ivory) |
| Burgundy | `#8B2432` | Danger/errors only |

## Colour allocation (locked)
**42% Imperial Ivory · 23% Royal Porcelain · 12% Platinum family · 10% Champagne gold · 13% Obsidian/Graphite**
Gold is inlay: thin lines, button surfaces, wordmark accent, section rules. If gold exceeds ~10%, it stops being precious.

## Typography — the imperial signature
| Element | Font | Size | Notes |
|---|---|---|---|
| Hero heading | **Bodoni Moda** | 76–100px desktop (clamp down on mobile) | Normal/medium weight — never excessive bold. Editorial, established-luxury-house feel. |
| Section heading | **Bodoni Moda** | 48–64px | Same restraint. |
| Subheading / quotes | **Cormorant Garamond** | 30–38px | Elegant subtitles and special statements; italic for quotes. |
| Body text | **Manrope** | 15–17px | Interface, paragraphs. |
| Navigation | Manrope | 12–13px | |
| Eyebrow labels | Manrope | 10–11px, uppercase, **letter-spacing 0.16em** | |

Fallbacks until Google Fonts load (₹0, offline-safe): Bodoni Moda → Georgia, serif · Cormorant Garamond → Georgia italic · Manrope → "Segoe UI", system sans. Load Bodoni Moda + Cormorant Garamond + Manrope via Google Fonts when the Societies app is built; headings must still look correct in Georgia fallback.

## Website/UI component styling (locked blueprint)
| Component | Imperial treatment |
|---|---|
| Navbar | Ivory, thin platinum bottom border |
| Primary button | Champagne metallic background (Royal → Pale gradient), obsidian text |
| Secondary button | Transparent, gold outline |
| Cards | Royal Porcelain, subtle platinum border |
| Hero | Editorial Bodoni serif on light imperial surface; dark obsidian reserved for a dramatic feature section |
| Section dividers | Thin champagne line |
| Icons | Minimal platinum / antique gold |
| Footer | Obsidian black with champagne details |
| Forms | Ivory surface, fine platinum outlines |
| Modals | Porcelain surface, subtle shadow |

Homepage composition: light imperial surface overall with one dark dramatic feature section (obsidian) carrying champagne details — copy must stay concrete and service-clear in English-first (luxury tone, no empty prestige slogans in product UI; ceremonial phrases like "Est. MMXXVI" only as a restrained footer/brand detail if used at all).

## Contrast guardrails (measured)
- Graphite on Ivory 11.61:1 · on Porcelain 12.97:1 — body text ✓ AAA
- Pale Champagne on Obsidian 12.51:1 · Royal Champagne on Obsidian 8.15:1 — display/accent text on dark ✓
- Obsidian on Royal Champagne button 8.15:1 · on Pale hover 12.51:1 ✓
- Warm Muted Text on Ivory 6.29:1 ✓ AA · Warning Bronze 5.13:1 ✓ AA
- Antique Gold on Ivory 3.29:1 — large/display only · Royal Champagne on Ivory 1.94:1 — decor/lines only, never text · Palladium never text (2.13:1)
- Warm Stone on Ivory 4.19:1 — use on porcelain (4.69:1) or derivative above for small text

## Wordmark (LOCKED)
Serif "Bharat" in ivory + italic serif gold "Flow" on obsidian — now set in **Bodoni Moda** (fallback Georgia). Master logo PNGs in `../Logo/` (old teal/orange) remain retired; re-export in v3 colours is a v1.1 task with small-size legibility checks.

## Naming architecture (locked)
Master **BharatFlow** + descriptor: `BharatFlow Retail` · `BharatFlow Societies`. Pending before public launch: trademark search (India IP), domains/handles, conflict search. Segment: premium-only societies first. Language: English-first.

## Implementation
CSS tokens in each app's `src/index.css :root`: `--royal-porcelain`, `--imperial-ivory`, `--silk-white`, `--platinum`, `--silver-mist`, `--palladium`, `--pale-champagne`, `--royal-champagne`, `--antique-gold`, `--obsidian`, `--royal-graphite`, `--warm-stone` (+ functional `--deep-emerald`, `--warm-muted-text`, `--burgundy`, `--warning-bronze`). Legacy aliases (`--ivory`, `--champagne-gold`, `--light-champagne`, `--navy`, `--teal`, `--trust-blue`, `--growth-green`, `--line`, `--bg`, `--card`, `--ink`, `--muted`, `--danger`, `--warn`) map to v3. Font stacks: `--font-display: "Bodoni Moda", Georgia, serif` · `--font-serif: "Cormorant Garamond", Georgia, serif` · `--font-ui: Manrope, "Segoe UI", system-ui, sans-serif`.

## History
- **v2.0 (retired):** Noir & Gold — Obsidian `#0E0E11`, Champagne `#C9A227`, Ivory `#F7F3EC`, Emerald `#14453D`. Superseded because v3's imperial whites + platinum + muted Royal Champagne `#C7AC7B` read quieter and richer (less yellow), with Bodoni/Manrope typography giving the established-luxury-house signature.
- **v1.0 (retired):** Trust Blue `#0066FF` / Growth Green `#00D4A3` fintech palette.
