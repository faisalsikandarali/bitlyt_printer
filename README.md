# BitLyt Print 🖨️
> **100% Offline QR-Based Smart Printing & Shop Management System**  
> Developed by **BitLyt Technologies**

BitLyt Print is an offline-first desktop application and local Wi-Fi customer upload portal for print shops, photocopy centers, and cybercafes. Customers scan a counter QR code using their smartphone camera, upload documents (PDF/Images), crop/rotate, select page ranges, and send directly to the shopkeeper's desktop print queue without requiring any app or internet connection.

---

## 🌟 Key Features

- **📶 100% Offline Wi-Fi LAN Portal:** Customers connect to the local shop Wi-Fi and upload documents without WhatsApp, Bluetooth, or USB drives.
- **⚡ Real-time WebSocket Feed (Zero Lag):** Incoming print jobs immediately appear on the shopkeeper's desktop dashboard with an audio chime.
- **📄 Interactive PDF Slicer & Custom Page Selection:** Print specific pages (`1`, `1-10`, `2,4,6`) with automatic recalculation of billing and page counts.
- **✂️ Document Cropping & Rotation:** Both the mobile portal and desktop control center support custom touch/mouse drag-and-drop crop (including standard CNIC Card ratio) and 90° rotations.
- **📋 Direct Ctrl + V File Replacement:** Shopkeepers can edit a document in external software (Photoshop/Word) and paste (`Ctrl + V`) directly into the ticket to update it.
- **⚙️ Dynamic Rate Card & Pricing Settings:** Configure per-page rates for A4, Legal, A3 (Black & White and Color), Duplex discounts, and auto-purge retention times.
- **💰 Daily POS Register & Closing Slip:** Track cash in drawer, total jobs, total prints, and generate thermal closing receipts.
- **🔒 Machine-Locked Licensing:** Offline hardware-bound license activation.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v20 or v22 recommended)
- Windows 10/11 (with local printers installed)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/faisalsikandarali/bitlyt_printer.git
cd bitlyt_printer

# Install dependencies
npm install
```

### 3. Run in Development Mode
```bash
npm run dev
```

### 4. Build for Production
```bash
# Compile TypeScript
npm run build

# Package Electron Desktop Application (.exe)
npm run dist
```

---

## 🛠️ Tech Stack
- **Desktop Runtime:** Electron 34
- **Backend Server:** Fastify v5 (Port 8787)
- **Database:** SQLite (better-sqlite3 in WAL Mode)
- **Document Processing:** PDF-Lib, Sharp, Node Canvas
- **Real-time Engine:** WebSocket (ws)
- **Styling:** Vanilla CSS (BitLyt Warm Minimalist Theme)

---

## 📜 License
MIT License &copy; 2026 BitLyt Technologies.
