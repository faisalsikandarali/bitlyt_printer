-- BitLyt Print Embedded SQLite Schema (WAL Mode)

-- 1. Shop Configuration & Global Rates
CREATE TABLE IF NOT EXISTS shop_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    shop_name TEXT NOT NULL DEFAULT 'BitLyt Print Shop',
    phone TEXT DEFAULT '',
    rate_a4_bw REAL NOT NULL DEFAULT 5.0,
    rate_a4_color REAL NOT NULL DEFAULT 20.0,
    rate_legal_bw REAL NOT NULL DEFAULT 7.0,
    rate_legal_color REAL NOT NULL DEFAULT 25.0,
    rate_a3_bw REAL NOT NULL DEFAULT 15.0,
    rate_a3_color REAL NOT NULL DEFAULT 40.0,
    duplex_discount_percent REAL DEFAULT 10.0,
    auto_print_enabled INTEGER DEFAULT 0,
    auto_purge_hours INTEGER DEFAULT 24,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Printers Management
CREATE TABLE IF NOT EXISTS printers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    printer_name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    paper_types TEXT DEFAULT 'A4,Legal',
    is_color INTEGER DEFAULT 0,
    is_duplex INTEGER DEFAULT 0,
    is_default INTEGER DEFAULT 0,
    status TEXT DEFAULT 'idle', -- idle, printing, offline, error
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Print Jobs (Master Queue)
CREATE TABLE IF NOT EXISTS print_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_token TEXT UNIQUE NOT NULL, -- e.g. '#A-01'
    customer_phone TEXT,
    total_files INTEGER NOT NULL DEFAULT 1,
    total_pages INTEGER NOT NULL DEFAULT 1,
    total_amount REAL NOT NULL DEFAULT 0.0,
    payment_status TEXT DEFAULT 'unpaid', -- unpaid, paid, refunded
    payment_method TEXT DEFAULT 'cash',   -- cash, easypaisa, jazzcash
    job_status TEXT DEFAULT 'new',        -- new, pending_approval, approved, printing, printed, completed, rejected
    operator_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
);

-- 4. Uploaded Files per Job
CREATE TABLE IF NOT EXISTS job_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL REFERENCES print_jobs(id) ON DELETE CASCADE,
    original_filename TEXT NOT NULL,
    stored_path TEXT NOT NULL,
    processed_path TEXT,
    file_type TEXT NOT NULL, -- pdf, image, docx
    page_count INTEGER NOT NULL DEFAULT 1,
    file_size_bytes INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Page-level Editing & Print Specifications
CREATE TABLE IF NOT EXISTS job_page_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_file_id INTEGER NOT NULL REFERENCES job_files(id) ON DELETE CASCADE,
    selected_pages TEXT DEFAULT 'all',  -- '1-5, 8, 10'
    copies INTEGER DEFAULT 1,
    color_mode TEXT DEFAULT 'bw',       -- bw, color
    paper_size TEXT DEFAULT 'A4',       -- A4, Legal, A3
    duplex_mode TEXT DEFAULT 'simplex', -- simplex, duplex_long, duplex_short
    crop_coordinates TEXT,              -- JSON: {x, y, width, height, rotate}
    calculated_price REAL NOT NULL DEFAULT 0.0
);

-- 6. POS Daily Register & Cash History
CREATE TABLE IF NOT EXISTS daily_closing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    closing_date DATE UNIQUE NOT NULL,
    total_jobs INTEGER DEFAULT 0,
    total_bw_pages INTEGER DEFAULT 0,
    total_color_pages INTEGER DEFAULT 0,
    cash_collected REAL DEFAULT 0.0,
    digital_collected REAL DEFAULT 0.0,
    discounts_given REAL DEFAULT 0.0,
    net_revenue REAL DEFAULT 0.0,
    closed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
