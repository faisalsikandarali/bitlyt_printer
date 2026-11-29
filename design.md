# 🎨 BitLyt Print — Design System & UI/UX Specification

> **Brand Identity:** **BitLyt Print** (A product by BitLyt Technologies)  
> **Aesthetic Theme:** Minimalist Neo-Modernist — Crisp Pure White, Soft Atmospheric Grays, and Warm Tactile Beige accents.  
> **Philosophy:** High-speed physical utility disguised as an elegant, clean, and welcoming digital interface.

---

## 1. Brand Identity & Visual Language

**BitLyt Print** represents speed, light-speed offline local data transfer, and pristine physical print output. The visual style avoids chaotic multi-color gradients. Instead, it mirrors high-grade artisanal paper, clean studio desks, and calm architectural spaces.

* **Personality:** Reliable, Whisper-Quiet, Tactile, Modern, Efficient.
* **Core Metaphor:** The tactile beauty of premium print paper meets ultra-fast local Wi-Fi technology.

---

## 2. Color Palette System

The palette relies on high contrast between pure whites, soft neutral grays, and comforting warm beige undertones.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             PRIMARY SURFACES                                │
│                                                                             │
│   #FFFFFF             #FBF9F5             #F4EFEA             #EAE3D9       │
│   Crisp White         Warm Beige Canvas   Soft Beige Tint     Card Border   │
│   (Primary Surface)   (Mobile BG)         (Card Fill)         (Subtle Line) │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│                             NEUTRAL GRAYS                                   │
│                                                                             │
│   #F9FAFB             #F3F4F6             #E5E7EB             #9CA3AF       │
│   Light Gray Canvas   Subtle Gray Pill    Border Gray         Muted Text    │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│                          TEXT & ACCENT COLORS                               │
│                                                                             │
│   #18181B             #3F3F46             #8C704F             #B38E5D       │
│   Dark Slate Zinc     Subtle Body Text    Warm Beige Accent   Gold Sand Tint│
│   (Headings)          (Descriptions)      (Active Buttons)    (Pill Badges) │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Detailed Token Palette

| Token Name | Hex Code | Usage |
| :--- | :--- | :--- |
| `surface-white` | `#FFFFFF` | Primary cards, desktop sidebar, mobile modals, input fields |
| `canvas-beige` | `#FBF9F5` | Customer mobile app body background (warm, calming feel) |
| `surface-beige-soft` | `#F4EFEA` | Card backgrounds, upload dropzones, preview panels |
| `border-beige` | `#EAE3D9` | Delicate border lines, dividers, card outlines |
| `accent-beige` | `#8C704F` | Primary interactive buttons, submit triggers, selected tabs |
| `accent-beige-hover` | `#785E40` | Hover states for primary buttons |
| `accent-beige-light` | `#F5EFEB` | Selected pill backgrounds, active state fills |
| `text-primary` | `#18181B` | High-contrast headings, prices, token numbers |
| `text-secondary` | `#52525B` | Labels, page counts, instructions |
| `text-muted` | `#A1A1AA` | Inactive placeholders, timestamps |
| `status-pending` | `#F59E0B` | New order amber badge (Soft warm gold) |
| `status-printing` | `#3B82F6` | Spooling / Printing in progress |
| `status-completed`| `#10B981` | Completed / Paid emerald badge |
| `status-error` | `#EF4444` | Paper jam, failed print, or cancelled |

---

## 3. Modern Typography System

To ensure a cutting-edge 2026 modern aesthetic, we utilize **Plus Jakarta Sans** (or **Geist**) as the primary display & interface typeface, paired with **Geist Mono** (or **JetBrains Mono**) for numerical precision, pricing, and token identifiers.

### Font Pairing
1. **Primary UI & Headings:** `Plus Jakarta Sans`, sans-serif  
   *Why:* Sharp geometric ink-traps, clean modern European aesthetic, exceptional legibility on small mobile screens.
2. **Numbers, Tokens & Rates:** `Geist Mono`, monospace  
   *Why:* Tabular alignment prevents layout shifting when counters and totals update dynamically.

### Type Scale & Hierarchy

| Style | Font Family | Size | Weight | Tracking | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Token Number** | `Geist Mono` | 36px / 2.25rem | 700 Bold | -0.04em | 1.1 |
| **Headline 1** | `Plus Jakarta Sans` | 24px / 1.5rem | 700 Bold | -0.02em | 1.25 |
| **Headline 2** | `Plus Jakarta Sans` | 18px / 1.125rem | 600 SemiBold | -0.01em | 1.3 |
| **Body Large** | `Plus Jakarta Sans` | 15px / 0.9375rem| 500 Medium | 0 | 1.5 |
| **Body Regular** | `Plus Jakarta Sans` | 13px / 0.8125rem| 400 Regular | 0 | 1.5 |
| **Monospace Price** | `Geist Mono` | 16px / 1.0rem | 600 SemiBold | -0.02em | 1.2 |
| **Micro Caption** | `Plus Jakarta Sans` | 11px / 0.6875rem| 500 Medium | +0.03em | 1.4 |

---

## 4. Customer Mobile Web Portal Layout (`mobile-portal`)

The customer view is an ultra-fast, single-column, touch-optimized web experience loaded directly from `http://<local-ip>:8787`.

```
┌──────────────────────────────────────────────┐
│  [BitLyt Logo]  BitLyt Print   ● Local LAN   │  <- Sticky Minimal Header
├──────────────────────────────────────────────┤
│  ✨ Dukan ke Local Wi-Fi se Connected Hain   │  <- Warm Beige Banner
├──────────────────────────────────────────────┤
│                                              │
│   ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│   │                                       │  │
│   │   📄 [ Upload Document ]              │  │  <- Drag & Dropzone Card
│   │   PDF, Images, CNIC Cards             │  │     Surface: #F4EFEA
│   │   Tap to browse files                 │  │     Border: #EAE3D9 Dashed
│   │                                       │  │
│   └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
│                                              │
│   Uploaded Files (1)                         │
│   ┌──────────────────────────────────────┐   │
│   │ 📄 Assignment_Final.pdf              │   │
│   │ 14 Pages · 2.4 MB                    │   │
│   │ [ ✂️ Crop / Edit ]  [ 🗑️ Delete ]    │   │  <- Attached File Pill
│   └──────────────────────────────────────┘   │
│                                              │
│   Print Preferences                          │
│   ┌──────────────────────────────────────┐   │
│   │ Mode:    (●) Black & White   ( ) Color│  │  <- Segmented Toggle Pill
│   │ Paper:   [ A4 Normal ] [ Legal ]     │  │
│   │ Duplex:  (●) Single-Side     ( ) Both│  │
│   │ Pages:   [ All (1-14) ] [ Custom... ]│  │
│   │ Copies:   [ - ]   1   [ + ]          │  │
│   └──────────────────────────────────────┘   │
│                                              │
├──────────────────────────────────────────────┤
│  Total Bill: Rs. 70.00 (14 Pages @ Rs. 5)   │  <- Sticky Bottom Bar
│  [ 🚀 Send to Print Queue ]                  │     Background: #FFFFFF
└──────────────────────────────────────────────┘
```

### Key Mobile UI Components:
1. **Interactive Crop & Rotate Modal:**
   - Dark translucent backdrop (`rgba(24, 24, 27, 0.75)`).
   - Centered crop viewport with touch corner drag handles for framing CNICs, B-Forms, and ID cards.
   - 90° Rotate quick-button (`↺ 90°`).
2. **Live Dynamic Bill Banner:**
   - Sticks to the bottom of the viewport with a subtle drop shadow (`0 -4px 20px rgba(0,0,0,0.04)`).
   - Instant calculation feedback with no noticeable rendering lag.
3. **Success / Token Card:**
   - Massive token badge (e.g., `#A-15`) framed in warm beige `#F4EFEA`.
   - Live pulse dot showing status (`● Queue me hai...`).

---

## 5. Shopkeeper Desktop App Layout (`desktop-dashboard`)

Built in Electron, rendered on 1080p / 1440p displays with a calm, uncluttered layout.

```
┌───────────┬──────────────────────────────────────────────────────────────────┐
│  BitLyt   │ 🔍 Search Token...               [ 📶 192.168.1.50 ] [ 🖨️ Ready ]│
│  Print    ├──────────────────────────────────────────────────────────────────┤
│  v1.0     │  TODAY'S OVERVIEW                                                │
│           │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  📊 Queue │  │ 142          │  │ 1,280        │  │ Rs. 8,450    │            │
│  🖨️ Print │  │ Total Orders │  │ Pages Printed│  │ Cash Drawer  │            │
│  💰 POS   │  └──────────────┘  └──────────────┘  └──────────────┘            │
│  ⚙️ Rates │                                                                  │
│  📦 Purge │  LIVE PRINT QUEUE                                                │
│           │  [ New Jobs (3) ]  [ Printing (1) ]  [ Completed (138) ]         │
│           │ ┌──────────────────────────────────────────────────────────────┐ │
│           │ │ 🔔 TOKEN #A-42                                Just Now       │ │
│           │ │ 📄 CNIC_Front_Back.jpg · 2 Pages · B&W · 1 Copy · Legal      │ │
│           │ │ Bill: Rs. 14.00 · Cash [ Unpaid ]                            │ │
│           │ │ [ 👁️ Quick Preview ]  [ ✂️ Edit ]  [ 🖨️ Print Now ] [ ✕ Reject ]│
│           │ └──────────────────────────────────────────────────────────────┘ │
│           │ ┌──────────────────────────────────────────────────────────────┐ │
│           │ │ TOKEN #A-41                                2 min ago         │ │
│           │ │ 📄 Master_Thesis.pdf · 48 Pages · Color Duplex · 2 Copies    │ │
│           │ │ Bill: Rs. 960.00 · Cash [ Paid ]                             │ │
│           │ │ [ 👁️ Quick Preview ]  [ 🖨️ Print Now ]                      │ │
│           │ └──────────────────────────────────────────────────────────────┘ │
└───────────┴──────────────────────────────────────────────────────────────────┘
```

### Key Desktop UI Components:
1. **Audio-Visual Notification Pulse:**
   - When a job arrives, the token card header pulses in warm amber `#F59E0B`.
   - An elegant non-jarring chime plays (`chime.mp3`, 440Hz warm frequency).
2. **Document Inspection Drawer:**
   - Slides smoothly from the right side of the screen (`transform: translateX(0)`).
   - High-fidelity PDF viewer displaying exact margins, page orientations, and cut lines.
3. **Daily Cash Register Modal:**
   - One-click end-of-day reconciliation.
   - Displays B&W pages, Color pages, Cash collected, and digital payments with a single `[ Print Closing Receipt ]` button.

---

## 6. Micro-Interactions & Animation Guidelines

- **Transitions:** Fast, crisp ease-out transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), 150ms to 200ms.
- **Button Active States:** Tactile scale depression (`transform: scale(0.98)` on tap/click).
- **Haptic & Sound Feedback:**
  - Mobile: Subtle haptic vibration on successful upload dispatch (`navigator.vibrate(50)`).
  - Desktop: Dual tone warm chime for new incoming orders; soft low-pitch buzz for paper jam or printer offline.

---

## 7. Component Styling Reference (Tailwind CSS Tokens)

```javascript
// tailwind.config.js snippet for BitLyt Print
module.exports = {
  theme: {
    extend: {
      colors: {
        bitlyt: {
          white: '#FFFFFF',
          beige: {
            50: '#FBF9F5',
            100: '#F4EFEA',
            200: '#EAE3D9',
            500: '#8C704F',
            600: '#785E40',
          },
          zinc: {
            800: '#27272A',
            900: '#18181B',
          }
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', '"JetBrains Mono"', 'monospace'],
      }
    }
  }
}
```
