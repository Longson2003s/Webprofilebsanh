# Design System Master — Bác Sĩ Bùi Ánh (Phòng Khám Nội Tổng Hợp & Nội Tim Mạch)

> Generated & refined with `ui-ux-pro-max` and `design-system` token architecture for clinical trust, senior-patient readability, and WCAG 2.2 AA accessibility.

## 1. Visual Direction & Brand Personality
- **Domain**: Outpatient Internal Medicine & Cardiology Clinic (Phòng khám Nội tổng hợp & Nội tim mạch — Công ty TNHH Muống Biển).
- **Aesthetic**: **Clean Clinical Trust** — calm, luminous porcelain canvas, high-contrast medical teal & health emerald accents, warm natural photography integration, zero agency gimmicks (no blocking preloader, no trailing custom cursor, no moving magnetic buttons, no spinning sci-fi orbits, no scrolling ticker marquee).
- **Target Audience**: Adults & older adults managing hypertension, cardiovascular conditions, diabetes, metabolic disorders, pre-op internal medicine evaluations, plus working adults visiting after hours (17:00–21:00) and Sundays (07:00–21:00).

## 2. Three-Layer Token Architecture

### Layer 1 — Primitives
| Token | Value | Usage |
|-------|-------|-------|
| `--teal-50` | `#F0FAFB` | Subtle surface tint |
| `--teal-100` | `#DDF2F5` | Active tab/badge soft fill |
| `--teal-200` | `#B8E3E9` | Clinical hairline border |
| `--teal-600` | `#0891B2` | Interactive highlights, icons |
| `--teal-700` | `#0E7490` | Primary interactive background (5.36:1 with white) |
| `--teal-800` | `#155E75` | Primary hover / pressed (7.34:1 with white) |
| `--teal-950` | `#0B2B36` | Deep clinical footer / authority surface |
| `--emerald-50` | `#ECFDF5` | Verified / Open status pill background |
| `--emerald-700` | `#047857` | Verified / Open status text & icon (5.48:1) |
| `--slate-900` | `#0F2933` | Primary heading & body ink (14.9:1 on white) |
| `--slate-700` | `#334E58` | Secondary body text (8.4:1 on white) |
| `--slate-600` | `#4B6570` | Muted metadata & captions (6.1:1 on white) |
| `--red-600` | `#B91C1C` | Validation errors & alerts (5.91:1 on `#FEF2F2`) |

### Layer 2 — Semantic Tokens
- `--color-bg`: `#F6FAFA` (Light) / `#07161C` (Dark)
- `--color-surface`: `#FFFFFF` (Light) / `#0D2027` (Dark)
- `--color-surface-subtle`: `#EDF6F7` (Light) / `#0A1A20` (Dark)
- `--color-primary`: `#0E7490` (Light) / `#22B8CF` (Dark)
- `--color-on-primary`: `#FFFFFF` (Light) / `#061A22` (Dark)
- `--color-health`: `#047857` (Light) / `#34D399` (Dark)
- `--color-text`: `#0F2933` (Light) / `#EEF6F7` (Dark)
- `--color-text-secondary`: `#334E58` (Light) / `#B4CAD1` (Dark)
- `--color-text-muted`: `#4B6570` (Light) / `#89A7B2` (Dark)
- `--color-border`: `#D5E5E8` (Light) / `rgba(238, 246, 247, 0.12)` (Dark)
- `--color-danger`: `#B91C1C` (Light) / `#F87171` (Dark)
- `--color-ring`: `#0891B2` (Light) / `#38BDF8` (Dark)

### Layer 3 — Typography & Spacing
- **Heading Font**: `Lexend` (specifically engineered for reading speed & accessibility, full Vietnamese support)
- **Body Font**: `Be Vietnam Pro` (Vietnamese-native sans-serif, `16px` base, `1.65` line-height)
- **Monospace Font**: `JetBrains Mono` (tabular numerals for GPHĐ, CCHN, MSDN, appointment hours)
- **Spacing Scale**: `--space-xs: 4px`, `--space-sm: 8px`, `--space-md: 16px`, `--space-lg: 24px`, `--space-xl: 32px`, `--space-2xl: 48px`, `--space-3xl: 64px`
- **Radii**: `--radius-sm: 10px`, `--radius-md: 16px`, `--radius-lg: 22px`, `--radius-pill: 999px`

## 3. Healthcare UX & WCAG 2.2 AA Rules
1. **Immediate First Impression**: No preloader; real-time clinic Open/Closed indicator + instant Call / Zalo / Booking actions.
2. **Touch Targets**: Minimum `44×44px` on all interactive buttons, tabs, accordion triggers, modal controls, and mobile bottom action bar.
3. **Keyboard & Focus**: Skip link, visible `:focus-visible` outline (`2px solid var(--color-ring)`), `scroll-padding-top` preventing sticky header overlap, modal & drawer focus trapping and focus restoration.
4. **Accessible Forms**: Focusable error summary (`role="alert" tabindex="-1"`), inline field errors with `aria-describedby` + `aria-invalid`, blur validation, and preserved inputs on failure.
5. **Accessible Testimonials Carousel**: Previous/Next + explicit Pause/Play toggle, automatic pause on hover/focus/reduced-motion, live slide counter (`1 / 3`), keyboard arrow navigation.
6. **Calm Motion**: Context-aware `180–300ms` transitions only; full `prefers-reduced-motion: reduce` support.
