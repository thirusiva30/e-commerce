const sqlite3 = require('sqlite3').verbose();
const path = require('path');

/**
 * DatabaseService for persistent storage of analysis and monitoring
 */
class DatabaseService {
    constructor() {
        const dbPath = path.resolve(__dirname, '../data/returniq.db');
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) console.error('[DB ERROR] Could not connect to database', err);
            else console.log('[DB] Connected to SQLite database');
        });
        this.init();
    }

    init() {
        this.db.serialize(() => {
            // Products Table
            this.db.run(`CREATE TABLE IF NOT EXISTS products (
                asin TEXT PRIMARY KEY,
                name TEXT,
                url TEXT,
                last_scan DATETIME,
                risk_score INTEGER,
                is_monitored BOOLEAN DEFAULT 0
            )`);

            // Analysis History
            this.db.run(`CREATE TABLE IF NOT EXISTS analysis_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asin TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                risk_score INTEGER,
                summary TEXT
            )`);

            // Seed sample data if empty
            this.db.get("SELECT COUNT(*) as count FROM analysis_history", (err, row) => {
                if (row && row.count === 0) {
                    this.db.run(`INSERT OR IGNORE INTO products (asin, name, risk_score) VALUES ('B09XS7X61X', 'Sony WH-1000XM5 Headphones', 18)`);
                    this.db.run(`INSERT OR IGNORE INTO analysis_history (asin, risk_score, summary) VALUES ('B09XS7X61X', 18, '["Noise Floor","Touch Sensors"]')`);
                }
            });

            // QR Orders
            this.db.run(`CREATE TABLE IF NOT EXISTS orders (
                order_id TEXT PRIMARY KEY,
                asin TEXT,
                qr_code TEXT,
                status TEXT DEFAULT 'Pending'
            )`);

            // Email Logs
            this.db.run(`CREATE TABLE IF NOT EXISTS email_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                recipient TEXT,
                subject TEXT,
                asin TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);
        });
    }

    logEmail(log) {
        return new Promise((resolve, reject) => {
            const { recipient, subject, asin } = log;
            this.db.run(`INSERT INTO email_logs (recipient, subject, asin) VALUES (?, ?, ?)`, 
                         [recipient, subject, asin], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    getEmailLogs() {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT * FROM email_logs ORDER BY timestamp DESC`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getAnalysisHistory() {
        return new Promise((resolve, reject) => {
            this.db.all(`
                SELECT h.*, p.name 
                FROM analysis_history h 
                LEFT JOIN products p ON h.asin = p.asin 
                ORDER BY h.timestamp DESC
            `, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    saveProduct(product) {
        return new Promise((resolve, reject) => {
            const { asin, name, url, risk_score } = product;
            this.db.run(`INSERT OR REPLACE INTO products (asin, name, url, risk_score, last_scan) 
                         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`, 
                         [asin, name, url, risk_score], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    getMonitoredProducts() {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT * FROM products WHERE is_monitored = 1`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    setMonitoring(asin, status) {
        return new Promise((resolve, reject) => {
            this.db.run(`UPDATE products SET is_monitored = ? WHERE asin = ?`, [status ? 1 : 0, asin], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }
}

module.exports = new DatabaseService();
