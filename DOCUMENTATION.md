# 🖨️ BitLyt Print Master — Complete Production Documentation & User Manual
**Version 1.0.0 (Release Edition)**  
**Platform:** Windows 10 / 11 (Offline Server & POS)  
**Support & Activation Helpline:** `+92 329 8938213` (WhatsApp / Call)  

---

## 📌 1. Overview (Software Ka Ta'aruf)
BitLyt Print Master dukanon aur print centers ke liye tayar kiya gaya Pakistan ka pehla **100% Offline QR-Based Smart Printing System** hai.

Is software ke hotay hue:
- ❌ Customer ko WhatsApp par file send karne ki zaroorat nahi.
- ❌ USB drive lagane ki zaroorat nahi (Virus ka khatra khatam).
- ❌ Customer ka number save karne ya internet data package ki zaroorat nahi.

Customer counter par laga QR code scan karega, apna document/CNIC upload karega, aur dukan ke computer par real-time zero lag ke sath print receive ho jayega.

---

## 🚀 2. Quick Setup & Daily Shop Flow

```mermaid
flowchart TD
    A["Customer Arrives at Counter"] --> B["Step 1: Scans Wi-Fi QR (Auto-Connects)"]
    B --> C["Step 2: Scans Portal QR (Uploads PDF/Image/CNIC)"]
    C --> D{"Instant Print or Edit?"}
    D -- Instant Print --> E["Printer spools directly without approval"]
    D -- Normal Order --> F["Desktop Operator previews, slices pages, crops CNIC"]
    F --> G["Operator approves & prints"]
    E --> H["Token called & cash collected"]
    G --> H
```

### Step 1: Dukan Ka Wi-Fi Setup
1. Computer ko dukan ke Wi-Fi router se connect karein.
2. Software Windows ke through connected Wi-Fi ka **SSID** aur **Password** khud detect kar leta hai.
3. Top header par **"🖨️ View Counter Standee"** par click karein aur A4 ya A5 size ka print nikal kar counter par laga dein.

### Step 2: Customer Printing Flow
1. **Wi-Fi Connect:** Customer camera se Step 1 QR scan karega aur bina password likhay dukan ke Wi-Fi se connect ho jayega.
2. **File Upload:** Customer Step 2 QR scan karega:
   - Phone par Clean Web Portal khulega (No App Install needed).
   - PDF, Photos ya CNIC dono sides upload karega.
   - Pages, B&W / Color, Single ya Back-to-Back select karega.
   - **⚡ Instant Direct Print:** Agar customer fast print chahta hai tou is button par tap karega aur document foran printer se nikal aayega.
3. **Token Number:** Customer ko screen par `#A-01` jesa token mil jayega.

---

## ✂️ 3. Built-in Editor & Document Tools

| Feature | Kahan Kaam Karta Hai? | Description |
|---|---|---|
| **Custom Touch Cropper** | Customer Phone Portal & Desktop | Finger se drag karke kisi bhi hissay ko crop karein. 4 Corner Handles + 3x3 Grid. |
| **🪪 CNIC Card Preset** | Phone & Desktop | Exact Pakistani CNIC (1.58:1 aspect ratio) par 1-tap snap crop. |
| **📄 PDF Page Slicer** | Shopkeeper Preview Modal | Customer ke kehnay par specific pages print karein (e.g. `1-3, 5`). Total bill aur page count auto recalculate hoga. |
| **↺ 90° Rotation** | Phone & Desktop | Terhi tasveer ya CNIC ko foran seedha karein. |
| **📋 Ctrl + V Document Paste** | Shopkeeper Modal | Computer mein edit ki gayi file ya screenshot direct modal mein paste karein; order update ho jayega! |

---

## ⏳ 4. Licensing & 3-Day Trial System

### Trial Period:
- Har naye computer par installation ke baad **3 din ka muft trial** milta hai.
- Tamam features bina kisi rukawat ke chalte hain.
- Screen ke upar din ka live countdown banner chalta hai.

### Lock Screen & Permanent Activation:
- 3 din khatam hone par software screen ko blur kar ke lock overlay dikhata hai.
- Customer ka **Machine Code** screen par show hota hai (e.g. `BL-XXXX-XXXX-XXXX`).
- Customer WhatsApp button par click kar ke official helpline **`+92 329 8938213`** par Machine Code send karega.
- Admin `storage/key_pool.json` se 24-character ki key provide karega (Format: `BLTX-XXXX-XXXX-XXXX-XXXX`).
- **Hardware-Lock Security:** Ek key sirf us computer par chalegi. Kisi doosray computer par lagane par software *"Already Activated on another PC"* ka error dega.

---

## 🛡️ 5. Privacy Policy & Security Guarantee

1. **100% Local & Offline:** Koi bhi document cloud, server ya internet par transfer nahi hota.
2. **Auto-Purge (Auto File Delete):**
   - 12 se 24 ghante purane documents automatically disk se delete ho jate hain.
   - Shopkeeper **"🧹 Purge Expired Files"** button daba kar manually bhi purani files saaf kar sakta hai.
3. **🗑️ 1-Click Database Reset:**
   - Testing ya fresh start ke liye header par **"Reset Database"** button mojud hai.
   - Double safety guard: Customer ko confirmation ke liye `RESET` type karna hota hai.
   - Rates aur license safe rehte hain, baqi tamam queue aur files saaf ho jati hain.

---

## 📦 6. Building the Windows Installer (`.exe`)

BitLyt Print Master production-ready Windows NSIS installer ke sath aata hai:

```bash
# 1. Compile server & electron
npm run build

# 2. Package standalone Windows Setup.exe
npm run dist
```

Setup file `release/` directory mein banegi:
`BitLyt Print Master-Setup-1.0.0.exe`

Is installer ko run karne par:
- Desktop aur Start Menu icons create honge.
- Windows Control Panel (`Apps & Features`) mein register hoga jahan se asani se uninstall bhi kiya ja sakta hai.

---

## 📞 7. Official Support & License Contacts
- **Helpline / WhatsApp:** `+92 329 8938213`
- **Emergency WhatsApp Chat:** [https://wa.me/923298938213](https://wa.me/923298938213)
- **Email / Web:** BitLyt Technologies Official System
- **Copyright:** &copy; 2026 BitLyt Technologies. All rights reserved.
