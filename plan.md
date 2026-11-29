# 🗺️ BitLyt Print — 10-Part Master Execution Plan

> **Product:** BitLyt Print (by BitLyt Technologies)  
> **Architecture:** Desktop Electron Master Server (Fastify + SQLite) + Mobile Web Client (React + Tailwind)  
> **Development Strategy:** Incremental 10-Chunk Modular Build (Har part mukammal test ho kar aglay part se connect hoga).

---

## 🧭 Executive Breakdown of 10 Chunks

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       BITLYT PRINT — 10-PART ROADMAP                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Part 1: Foundation & Project Workspace Setup (Electron + Fastify + React)   │
│  Part 2: Embedded Database & Storage Engine (SQLite WAL + File Directory)   │
│  Part 3: Local Network Auto-Discovery & Dual-QR Generator                   │
│  Part 4: Customer Mobile Web Portal — File Dropzone & Validation            │
│  Part 5: Smart Document Editor — CNIC / Image Crop & PDF Page Selector      │
│  Part 6: Dynamic Pricing Engine & Real-Time Bill Calculation                │
│  Part 7: Real-Time WebSocket Queue & Audio Alert System                     │
│  Part 8: Windows Print Spooler & Silent Hardware Execution                  │
│  Part 9: Shopkeeper POS Cash Register & Daily Closing Reports               │
│  Part 10: Production Hardening, Auto-Purge & 1-Click Windows Installer      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Part 1: Foundation & Project Workspace Setup [COMPLETED ✅]

### 🎯 Goal
Electron.js desktop wrapper aur embedded Fastify local backend server ka monorepo structure setup karna, jo Windows PC par 1-click se start ho jaye.

### 📁 Files & Folders
```
d:/Printer Project/
├── package.json
├── tsconfig.json
├── electron/
│   ├── main.ts               # Electron lifecycle & window management
│   └── preload.ts            # Secure IPC bridge
├── server/
│   ├── app.ts                # Fastify HTTP & WebSocket server instance
│   └── routes/               # API endpoint definitions
└── src/                      # Shared types & utilities
```

### 🔨 Tasks & Implementation
1. Initialize Node.js + TypeScript environment with `electron`, `fastify`, and `electron-builder`.
2. Configure Fastify to bind to `0.0.0.0:8787` (listening on all local network adapters).
3. Connect Electron lifecycle: Desktop app launch hote hi Fastify server automatically start ho aur health check verify kare.
4. Establish clean development scripts (`npm run dev:desktop`, `npm run dev:server`).

### ✅ Acceptance Test (Part 1 Done When:)
- Terminal me `npm run dev` chalane par Electron desktop window khul jaye aur browser me `http://localhost:8787/api/health` open karne par `{ status: "ok", service: "BitLyt Print" }` return ho.

---

## 📦 Part 2: Embedded Database & Storage Engine (No MongoDB) [COMPLETED ✅]

### 🎯 Goal
Zero-configuration embedded SQLite database (`better-sqlite3`) configure karna aur local hard drive par structured file storage directory banana.

### 📁 Files & Folders
```
server/
├── database/
│   ├── connection.ts         # SQLite instance in WAL mode
│   ├── schema.sql            # Table definitions (DDL)
│   └── repositories/         # Typed data access layer (settings, jobs, files)
└── storage/
    ├── jobs/                 # Temporary uploaded documents
    └── backups/              # Automated daily SQLite snapshots
```

### 🔨 Tasks & Implementation
1. Install `better-sqlite3` and create database instance at `storage/database/bitlyt.sqlite`.
2. Enable WAL mode (`PRAGMA journal_mode = WAL;`) for maximum concurrent read/write throughput.
3. Execute SQL DDL migrations:
   - `shop_settings` (Rates, shop name, auto-print toggles)
   - `printers` (Saved Windows printer hardware)
   - `print_jobs` (Queue tokens, status, pricing, payment mode)
   - `job_files` (Stored paths, page count, file sizes)
   - `daily_closing` (POS daily registers)
4. Build seeding utility to populate default Pakistani photocopy rates (A4 B&W: Rs. 5, A4 Color: Rs. 20).

### ✅ Acceptance Test (Part 2 Done When:)
- Test script run karne par `bitlyt.sqlite` create ho jaye, default rates query ho sakein, aur `storage/jobs/` directory automatically create ho jaye.

---

## 📦 Part 3: Local Network Auto-Discovery & Dual-QR Generator [COMPLETED ✅]

### 🎯 Goal
PC ka actual Wi-Fi IPv4 address auto-detect karna aur counter ke liye **Dual-QR Standee** generate karna (Wi-Fi QR + Web Portal QR).

### 📁 Files & Folders
```
server/
├── services/
│   ├── network.ts            # Local IPv4 detection via os.networkInterfaces()
│   └── qrcode.ts             # SVG / DataURL QR code generation
└── templates/
    └── standee.html          # Printable high-res counter standee (A5 / A4)
```

### 🔨 Tasks & Implementation
1. Scan active network interfaces, prioritize Wi-Fi adapters (`Wi-Fi`, `WLAN`, `Ethernet`), and extract current LAN IP (e.g. `192.168.1.50`).
2. Generate QR Code 1: Wi-Fi Auto-connect (`WIFI:S:Shop_SSID;T:WPA;P:Shop_Password;;`).
3. Generate QR Code 2: Web Portal URL (`http://192.168.1.50:8787`).
4. Build a printable HTML/CSS Standee template matching BitLyt design aesthetic (Warm beige & crisp white) ready to print on counter.

### ✅ Acceptance Test (Part 3 Done When:)
- Desktop screen par shopkeeper ko apna active IP aur 2 saaf QR codes nazar aayein, aur kisi bhi mobile phone se QR scan karne par portal URL open ho sake.

---

## 📦 Part 4: Customer Mobile Web Portal — Ingestion & Dropzone [COMPLETED ✅]

### 🎯 Goal
Customer ke mobile browser ke liye ultra-fast, clean web interface banana (Warm beige theme + Plus Jakarta Sans font) jo files ko drag/drop ya camera/gallery se select kar sake.

### 📁 Files & Folders
```
client-mobile/
├── index.html
├── src/
│   ├── App.tsx               # Main mobile layout
│   ├── components/
│   │   ├── Header.tsx        # Minimal sticky header + Wi-Fi status indicator
│   │   ├── Dropzone.tsx      # Touch-friendly file selector (PDF/Images)
│   │   └── FileList.tsx      # Uploaded items with page badge & delete button
│   └── styles/
│       └── theme.css         # Beige/White Tailwind tokens
```

### 🔨 Tasks & Implementation
1. Build responsive mobile layout adhering strictly to `design.md` (Canvas: `#FBF9F5`, Dropzone: `#F4EFEA`).
2. Support PDF, JPG, PNG, and WebP uploads.
3. Integrate `@fastify/multipart` streaming upload on backend with file validation (prevent malicious script uploads).
4. Extract client-side PDF page count instantly via `pdfjs-dist` to avoid server roundtrip delays.

### ✅ Acceptance Test (Part 4 Done When:)
- Mobile phone se `http://<local-ip>:8787` khol kar 5MB ki PDF ya image upload karne par server ke `storage/jobs/` folder me file successfully save ho jaye aur screen par file name + page count nazar aaye.

---

## 📦 Part 5: Smart Document Editor — Crop, Rotate & Page Ranges [COMPLETED ✅]

### 🎯 Goal
Mobile aur Desktop dono par document customize karne ka tool banana: CNIC/Card crop, 90° rotation, aur specific page selection (e.g. `1-3, 5, 8`).

### 📁 Files & Folders
```
client-mobile/src/components/
├── editor/
│   ├── ImageCropper.tsx      # Cropper.js touch modal for CNIC / receipts
│   ├── PageSelector.tsx      # Custom page range chips & visual checkboxes
│   └── RotateControl.tsx     # 90-degree step orientation toggle
server/services/
└── pdfProcessor.ts           # pdf-lib + Sharp pipeline for backend processing
```

### 🔨 Tasks & Implementation
1. Add touch-enabled crop modal on mobile using `cropperjs` (aspect ratios: Free, 16:9, ID Card 85.6mm x 53.98mm).
2. Add page range selector: Toggle between `All Pages` or custom range string parsing (`1-5, 8, 12`).
3. Build backend processing pipeline using `pdf-lib`: Slice selected pages and compile cropped images into a clean standardized A4/Legal PDF.

### ✅ Acceptance Test (Part 5 Done When:)
- Customer 10-page document me se page `2` aur `4` select kare aur CNIC photo crop kare, aur backend sirf wohi 2 pages aur cropped image lekar finalized print-ready PDF generate kare.

---

## 📦 Part 6: Dynamic Pricing Engine & Live Bill Calculation [COMPLETED ✅]

### 🎯 Goal
Real-time transparent pricing engine banana jo customer ko screen par live bill dikhaye (B&W vs Color, Duplex discount, Copies) aur submit karne par Token Number issue kare.

### 📁 Files & Folders
```
shared/
├── pricingEngine.ts          # Pure pricing calculation formula
└── types/job.ts              # Data contracts for print jobs & options
client-mobile/src/components/
├── PricingSummary.tsx        # Sticky bottom bar with real-time bill breakdown
└── TokenBadgeModal.tsx       # Large `#A-15` success screen with pulse state
```

### 🔨 Tasks & Implementation
1. Implement pricing formula:
   $$\text{Total} = (\text{Selected Pages} \times \text{Copies} \times \text{Rate}) - \text{Duplex Discount}$$
2. Render responsive live calculation bar in mobile UI: e.g. `14 Pages × 2 Copies = 28 Prints @ Rs. 5 = Rs. 140.00`.
3. Generate daily sequential token (e.g., `#A-01` to `#A-99`) upon pressing `[ Send to Print Queue ]`.
4. Render confirmation screen with large token badge and live order status tracker.

### ✅ Acceptance Test (Part 6 Done When:)
- Customer settings change kare (e.g. B&W se Color toggle kare) aur bill foran update ho jaye. Submit button dabane par mobile screen par Token `#A-01` show ho jaye.

---

## 📦 Part 7: Real-Time WebSocket Queue & Audio Alert System [COMPLETED ✅]

### 🎯 Goal
Desktop app par zero-latency (<50ms) live queue banana jo naye order par audio chime bajaye aur desktop notification deliver kare.

### 📁 Files & Folders
```
server/services/
└── websocket.ts              # Fastify WebSocket broadcaster
client-desktop/src/
├── components/
│   ├── QueueTabs.tsx         # New (Amber), Printing (Blue), Completed (Green)
│   ├── JobCard.tsx           # Token card with quick action buttons
│   └── SoundManager.ts       # HTML5 Audio player for pleasant warm chime
└── hooks/
    └── useWebSocketQueue.ts  # Real-time state synchronizer
```

### 🔨 Tasks & Implementation
1. Configure WebSocket channel on Fastify (`/ws/queue`).
2. Jab mobile se order submit ho, desktop par instant WebSocket broadcast trigger ho.
3. Desktop dashboard par warm audio chime (`dingdong.mp3`) play ho aur Windows OS Toast notification pop up ho.
4. Render interactive queue cards with quick actions: `[ Quick Preview ]`, `[ Edit / Crop ]`, `[ Print Now ]`, `[ Reject ]`.

### ✅ Acceptance Test (Part 7 Done When:)
- Mobile phone se submit button dabate hi bina page refresh kiye 1 second ke andar desktop par "Ding-Dong" sound baje aur naya job card top par pop-up ho jaye.

---

## 📦 Part 8: Windows Print Spooler & Silent Hardware Execution [COMPLETED ✅]

### 🎯 Goal
Windows ke installed physical printers (USB & Network) ko auto-detect karna aur silent background printing trigger karna with paper jam/error recovery.

### 📁 Files & Folders
```
server/services/
├── printerSpooler.ts         # Win32 spooler integration via pdf-to-printer / SumatraPDF
└── printerDiscovery.ts       # Node-printer / PowerShell printer query
client-desktop/src/components/
└── PrinterSettingsModal.tsx  # Select default B&W printer and Color printer
```

### 🔨 Tasks & Implementation
1. Query installed Windows printers via Win32 API / PowerShell (`Get-Printer | Select-Object Name, PortName, DriverName`).
2. Allow shopkeeper to map default hardware (e.g. Printer 1: HP LaserJet 1020 for A4 B&W; Printer 2: Epson L805 for Color).
3. Execute silent printing command using bundled SumatraPDF CLI:
   `SumatraPDF.exe -print-to "Printer_Name" -print-settings "fit,color=bin" "storage/jobs/101/processed.pdf"`
4. Provide shopkeeper with `[ Retry Print ]` and `[ Re-route to Alternate Printer ]` buttons in case of paper jam or out-of-paper errors.

### ✅ Acceptance Test (Part 8 Done When:)
- Desktop dashboard me `[ Print Now ]` click karne par physical printer bina kisi print dialogue box khule silent print nikal de.

---

## 📦 Part 9: Shopkeeper POS Cash Register & Daily Closing Reports [COMPLETED ✅]

### 🎯 Goal
Complete billing management banana taake dukandar ka hisaab-kitab mehfooz rahe aur sham ko 1-click se daily sales report generate ho jaye.

### 📁 Files & Folders
```
client-desktop/src/components/
├── pos/
│   ├── PaymentModal.tsx      # Cash, JazzCash, Easypaisa selector & change calculator
│   ├── DailyClosingModal.tsx # End-of-day revenue breakdown & reconciliation
│   └── ReceiptSlip.tsx       # 58mm / 80mm thermal receipt generator
server/routes/
└── posRoutes.ts              # POS registers & export endpoints
```

### 🔨 Tasks & Implementation
1. Mark orders as `Paid (Cash)`, `Paid (JazzCash)`, `Paid (Easypaisa)`, or `Credit / Unpaid`.
2. Generate optional thermal receipt slip or token collection slip.
3. Daily Closing Screen:
   - Total Jobs Completed Today
   - Total B&W Pages vs Color Pages
   - Total Cash Collected vs Digital Payments
   - One-Click `[ Print Daily Summary ]` or export to CSV.

### ✅ Acceptance Test (Part 9 Done When:)
- Orders complete hone ke baad daily closing screen kholne par exact page count aur cash collection show ho, aur summary slip print ho sake.

---

## 📦 Part 10: Production Hardening, Auto-Purge & 1-Click Windows Installer [COMPLETED ✅]

### 🎯 Goal
Automated file auto-purge policy, hardware-locked licensing protection, aur single-click `.exe` installer build karna for distribution.

### 📁 Files & Folders
```
server/services/
├── autoPurge.ts              # Cron job: Purge files older than 12/24 hours
└── licensing.ts              # Machine UUID + Motherboard hash verification
build/
└── electron-builder.yml      # Windows NSIS installer configuration
```

### 🔨 Tasks & Implementation
1. Background cron worker: Har 1 ghante baad `storage/jobs/*` check kare aur 12 ghante se purani binary files permanently delete kar de (zero privacy risk for customer).
2. Machine-locked licensing system: Generate hardware fingerprint (MAC + CPU ID) taake application un-authorized PCs par copy na ho sake.
3. Package application using `electron-builder` into a single standalone installer: `BitLyt-Print-Setup-v1.0.exe`.
4. Include bundled SumatraPDF binary and pre-configured assets.

### ✅ Acceptance Test (Part 10 Done When:)
- Clean Windows machine par `BitLyt-Print-Setup-v1.0.exe` run karne par bina kisi Node/Python requirement ke software install ho jaye aur desktop shortcut ban jaye.

---

## 🚀 Execution Strategy: How We Will Build This

Hum is project ko **Part 1 se shuru kar ke Part 10 tak tarteeb-waar (step-by-step)** develop karenge. Har part banne ke baad hum uska **Acceptance Test** verify karenge, aur phir aglay part par move karenge!
