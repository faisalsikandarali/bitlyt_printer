# 📄 BitLyt Print — Complete Product Requirements Document (PRD)

> **Product Name:** BitLyt Print (by BitLyt Technologies)  
> **Type:** Offline QR-Based Smart Printing & Shop Management System  
> **Platform:** Windows Desktop Application (Master Server) + Mobile Web Client (Cross-Platform Browser)  
> **Target Environment:** 100% Offline Local Wi-Fi / LAN Network (Zero Internet Dependency)

---

## 1. Executive Summary & Objective

**BitLyt Print** is designed to eliminate the daily operational bottlenecks in photocopy, print, and stationery shops. It replaces virus-prone USB drives and messy WhatsApp transfers with a high-speed, local Wi-Fi QR-code upload system. Customers scan a counter QR code from any smartphone browser without installing any mobile app, upload their files, crop/adjust their documents, view real-time billing, and submit the print job directly to the shopkeeper's desktop queue.

---

## 2. Core Stakeholders & Personas

### 2.1 The Shopkeeper / Operator (Desktop User)
- **Pain Points:** 
  - WhatsApp clutter and hanging phone.
  - Constant Windows corruptions and virus cleaning costs (PKR 500–1,000/visit) due to infected customer USBs.
  - Manual page counting in rush hours leading to cash leakage.
  - Privacy liabilities when storing customers' personal identity documents.
- **Goals:** 
  - 1-Click application launch.
  - Audio alert when a new job arrives.
  - Immediate view of pages, copies, color mode, and pre-calculated cash to collect.
  - One-click print trigger to local printer.
  - Daily closing cash report.

### 2.2 The Customer (Mobile Browser User)
- **Pain Points:**
  - Hesitant to share personal mobile numbers or personal pictures over WhatsApp with shop staff.
  - Waiting in long lines while the shopkeeper manually searches for files.
  - No clear upfront price visibility.
- **Goals:**
  - Scan and upload within 15 seconds without installing any mobile app.
  - Ability to crop ID cards (CNIC, student cards) or select specific page ranges.
  - Upfront total bill calculation before submission.
  - Digital token number for easy order collection.

---

## 3. High-Level System Architecture Requirements

1. **Host PC (Master Server):**
   - Packaged as a standalone Windows executable (`.exe`).
   - Houses an embedded local HTTP API + WebSocket server (Fastify / Node.js runtime inside Electron).
   - Manages an embedded relational database (SQLite in WAL mode).
   - Direct interface to local Windows Print Spooler.
2. **Customer Mobile Device:**
   - Pure HTML5 / CSS3 / JavaScript single-page application served directly from the local Master PC over local Wi-Fi.
   - Zero external cloud CDN dependencies (all font files, icons, scripts, and stylesheets bundled locally).
3. **Local Wi-Fi Router:**
   - Operates without an active WAN (Internet) uplink.
   - Issues local DHCP IP addresses.
   - Wi-Fi Client/AP Isolation disabled to permit peer-to-peer mobile-to-desktop communication.

---

## 4. Functional Requirements by Module

### Module 1: Network & Dynamic QR Pairing
- **REQ-NET-01:** System must detect the host PC's primary active local IPv4 address (e.g. `192.168.1.50`) on startup.
- **REQ-NET-02:** System must render a dynamic QR code on the desktop screen encoding the local portal URL (`http://<local-ip>:<port>`).
- **REQ-NET-03:** System must provide a printable "Counter Standee" template containing:
  - Wi-Fi QR Code (SSID & Password auto-join).
  - Print Portal URL QR Code.
- **REQ-NET-04:** Provide mDNS local hostname resolution (e.g., `http://bitlyt.local:8787`) as a fallback if the local IP shifts.

### Module 2: Mobile Document Ingestion & Preparation
- **REQ-MOB-01:** Accept file types: `.pdf`, `.jpg`, `.jpeg`, `.png`, and `.webp`.
- **REQ-MOB-02:** Enforce maximum file size limit (default: 50MB per file, configurable in shop settings).
- **REQ-MOB-03:** Support multiple file uploads within a single order token.
- **REQ-MOB-04:** Client-side PDF page calculation using embedded `pdf-lib` / `pdfjs-dist` to avoid heavy server-side processing.
- **REQ-MOB-05:** Provide client-side image cropping and 90-degree step rotation (ideal for CNIC, cards, and receipts).
- **REQ-MOB-06:** Provide visual page range selection input (e.g., `All`, or custom ranges such as `1-4, 7, 10`).

### Module 3: Real-Time Dynamic Pricing Engine
- **REQ-PRC-01:** Configurable rate cards for:
  - A4 Black & White (Single-side vs Duplex)
  - A4 Color (Single-side vs Duplex)
  - Legal Black & White / Color
  - A3 Black & White / Color
- **REQ-PRC-02:** Live total calculation updating dynamically upon changing:
  - Number of selected pages
  - Number of copies
  - Color mode toggle (B&W vs Color)
  - Paper type & Duplex mode
- **REQ-PRC-03:** Mandatory upfront price display to customer before order submission.

### Module 4: Job Submission & Token Dispatch
- **REQ-SUB-01:** Generate an alphanumeric daily sequential token number (e.g., `#A-01` to `#A-99`, resetting daily).
- **REQ-SUB-02:** Real-time upload progress bar indicating bytes uploaded.
- **REQ-SUB-03:** Instant mobile order status screen displaying:
  - Token Number
  - Total Bill
  - Live Status badge: `Received` ➔ `In Queue` ➔ `Printing` ➔ `Ready for Pickup`.

### Module 5: Desktop Queue Management & Audio Alerts
- **REQ-QUE-01:** Instant notification delivery via local WebSocket upon job upload (< 50ms latency).
- **REQ-QUE-02:** Distinctive audio alert sound ("Ding-Dong") and Windows OS desktop notification toast.
- **REQ-QUE-03:** Tabbed queue statuses:
  - `New Orders` (Flashing badges)
  - `Processing / Ready`
  - `Printed`
  - `Completed & Paid`
  - `Cancelled / Rejected`
- **REQ-QUE-04:** Dual operating modes:
  - **Semi-Automatic (Default):** Operator inspects document thumbnail, collects cash, clicks `[ Print Now ]`.
  - **Full-Automatic (Kiosk mode):** Auto-dispatches directly to the default printer upon upload.

### Module 6: Document Inspection & Print Spooler Integration
- **REQ-PRN-01:** Auto-discovery of all installed Windows printers (USB and Network).
- **REQ-PRN-02:** Assign default printer profiles (e.g., Printer 1 for A4 B&W, Printer 2 for Color).
- **REQ-PRN-03:** Silent printing execution via background spooler (`pdf-to-printer` / SumatraPDF CLI).
- **REQ-PRN-04:** Physical print recovery handling: Distinguish between "Sent to Spooler" and "Physical Job Completed". Provide operator with `[ Retry Print ]` and `[ Paper Jam Re-route ]` options.

### Module 7: Billing, POS & End-of-Day Register
- **REQ-POS-01:** Track payment methods: Cash, JazzCash, Easypaisa, or Unpaid/Credit.
- **REQ-POS-02:** Printable thermal receipt support (58mm / 80mm ESC/POS) or standard token slip.
- **REQ-POS-03:** Daily closing register calculation:
  - Total B&W pages printed today
  - Total Color pages printed today
  - Gross revenue, discounts given, and net cash in drawer.
- **REQ-POS-04:** Export daily closing summary to CSV / PDF.

### Module 8: Privacy, Storage & Security
- **REQ-SEC-01:** Embedded SQLite storage in WAL mode (`better-sqlite3`). No cloud or external database connections.
- **REQ-SEC-02:** Auto-Purge Policy: Document binary files stored in `storage/jobs/{id}/` automatically deleted after configurable period (default: 12 hours) or on application shutdown.
- **REQ-SEC-03:** Sandboxed file upload validation preventing executable script execution on the host machine.
- **REQ-SEC-04:** Hardware-bound licensing mechanism (CPU / Motherboard UUID lock) for commercial distribution.

---

## 5. Non-Functional Requirements

| Metric | Target Specification |
| :--- | :--- |
| **Offline Reliability** | 100% operation with physical WAN/Internet disconnected. |
| **Mobile Page Load Time** | < 800ms over local 2.4GHz Wi-Fi (assets gzip compressed & cached). |
| **Desktop Startup Time** | < 2.5 seconds to open Electron dashboard and start local API. |
| **Upload Speed** | > 10 MB/sec over standard local 802.11n/ac Wi-Fi. |
| **Concurrency** | Minimum 15 simultaneous mobile upload sessions without server stutter. |
| **RAM Usage** | Desktop app idle footprint < 160MB RAM. |

---

## 6. Out of Scope for Version 1.0
- Online cloud payment gateway integration (Cards/Stripe) — cash and manual QR wallet transfers only.
- Multi-branch cloud sync (Phase 4 roadmap).
- Complex vector graphics design tools.
