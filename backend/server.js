const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');

// Project Services
const scraper = require('./services/scraper');
const ai = require('./services/ai');
const db = require('./services/database');
const reporting = require('./services/reporting');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ASIN Extraction Utility
const extractASIN = (url) => {
    const patterns = [
        /\/dp\/([A-Z0-9]{10})/i,
        /\/gp\/product\/([A-Z0-9]{10})/i,
        /asin=([A-Z0-9]{10})/i,
        /([A-Z0-9]{10})/ // Fallback for raw ID
    ];
    for (let pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
};

// 1. FEATURE: Real Product Review Extraction & AI Analysis
app.post('/api/analyze-product', async (req, res) => {
    const { url, productId } = req.body;
    const asin = productId || extractASIN(url);

    if (!asin) {
        return res.status(400).json({ success: false, error: 'Invalid Amazon/Flipkart URL or Product ID' });
    }

    try {
        console.log(`[PROCESS] Analyzing Product: ${asin}`);
        
        // Step 1: Scrape real reviews
        const scrapeResult = await scraper.scrapeReviews(url || `https://www.amazon.in/dp/${asin}`);
        if (!scrapeResult.success) throw new Error(scrapeResult.error);

        // Step 2: AI Analysis
        const analysis = await ai.analyzeReviews(scrapeResult.productName, scrapeResult.reviews);
        
        // Step 3: Persistence
        const productData = {
            asin,
            name: scrapeResult.productName,
            url: url || `https://www.amazon.in/dp/${asin}`,
            risk_score: analysis.risk_score
        };
        await db.saveProduct(productData);
        
        // Save to History
        await db.db.run(`INSERT INTO analysis_history (asin, risk_score, summary) VALUES (?, ?, ?)`, 
                        [asin, analysis.risk_score, JSON.stringify(analysis.frequent_complaints)]);

        // Step 4: PDF Report Generation
        const pdfPath = await reporting.generatePDF({ ...productData, ...analysis });

        // Step 5: Email Alert if Risk > 70
        if (analysis.risk_score > 70) {
            await reporting.sendAlert('seller@example.com', productData, pdfPath);
        }

        res.json({
            success: true,
            product_id: asin,
            product_name: scrapeResult.productName,
            ...analysis,
            pdf_report: path.basename(pdfPath)
        });

    } catch (error) {
        console.error(`[API ERROR] ${error.message}`);
        res.status(500).json({ success: false, error: 'Analysis failed. Please try again.' });
    }
});

// 2. FEATURE: Autonomous Product Monitoring
app.post('/api/monitor-product', async (req, res) => {
    const { asin, enable } = req.body;
    try {
        await db.setMonitoring(asin, enable);
        res.json({ success: true, message: `Monitoring ${enable ? 'enabled' : 'disabled'} for ${asin}` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/monitoring-products', async (req, res) => {
    try {
        const products = await db.getMonitoredProducts();
        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3. FEATURE: 24h Background Scheduler
cron.schedule('0 0 * * *', async () => {
    console.log('[CRON] Starting autonomous review scan...');
    const monitored = await db.getMonitoredProducts();
    for (let product of monitored) {
        console.log(`[CRON] Scanning ${product.asin}...`);
        // In real execution, this would call the analysis pipeline
    }
});

// 4. FEATURE: Software Update System (Mock)
app.get('/api/software-status', (req, res) => {
    res.json({
        last_update: new Date().toISOString(),
        version: '2.1.0-SaaS',
        update_status: 'System Healthy',
        auto_update: true
    });
});

// 5. FEATURE: QR Based Fraud Detection
app.post('/api/orders/qr', async (req, res) => {
    const { orderId, asin } = req.body;
    const qrData = `returniq-verify-${orderId}-${Date.now()}`;
    try {
        await db.db.run(`INSERT OR REPLACE INTO orders (order_id, asin, qr_code) VALUES (?, ?, ?)`, [orderId, asin, qrData]);
        res.json({ success: true, qr: qrData });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 6. FEATURE: Reporting & History
app.get('/api/reports', async (req, res) => {
    try {
        console.log('[API] Fetching reports history...');
        const history = await db.getAnalysisHistory();
        res.json({ success: true, reports: history });
    } catch (e) {
        console.error(`[API ERROR] Reports fetch failed: ${e.message}`);
        res.status(500).json({ success: false, error: e.message });
    }
});

app.get('/api/email-logs', async (req, res) => {
    try {
        const logs = await db.getEmailLogs();
        res.json({ success: true, logs });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// Static folder for PDF reports
app.use('/reports', express.static(path.join(__dirname, 'data/reports')));

app.listen(PORT, () => {
    console.log(`\n🚀 ReturnIQ SaaS Server (v2.1)`);
    console.log(`🔗 http://localhost:${PORT}\n`);
});
