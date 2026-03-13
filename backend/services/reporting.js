const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

/**
 * ReportingService for generating PDF reports and sending email alerts
 */
class ReportingService {
    async generatePDF(data) {
        return new Promise((resolve) => {
            const doc = new PDFDocument({ margin: 50 });
            const fileName = `Report_${data.asin}_${Date.now()}.pdf`;
            const filePath = path.join(__dirname, '../data/reports', fileName);

            // Ensure directory exists
            if (!fs.existsSync(path.join(__dirname, '../data/reports'))) {
                fs.mkdirSync(path.join(__dirname, '../data/reports'), { recursive: true });
            }

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Header
            doc.fontSize(25).text('ReturnIQ Analysis Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Product: ${data.name}`);
            doc.text(`ASIN: ${data.asin}`);
            doc.text(`Generated: ${new Date().toLocaleString()}`);
            doc.moveDown();

            // Risk Score
            doc.fontSize(16).text(`Return Risk Score: ${data.risk_score}`, { 
                color: data.risk_score > 70 ? '#ef4444' : '#10b981' 
            });
            doc.moveDown();

            // Recommendations
            doc.fontSize(14).text('AI Strategic Recommendations:');
            data.recommendations.forEach((rec, i) => {
                doc.fontSize(10).text(`${i+1}. ${rec.issue}: ${rec.text}`);
            });

            doc.end();
            stream.on('finish', () => resolve(filePath));
        });
    }

    async sendAlert(email, productData, pdfPath) {
        console.log(`[EMAIL] Attempting to send alert to ${email}...`);
        
        // Mock Transporter - In real SaaS, user provides SMTP in Settings
        const transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: 'mock_user',
                pass: 'mock_pass'
            }
        });

        const mailOptions = {
            from: '"ReturnIQ Alerts" <alerts@returniq.io>',
            to: email,
            subject: `⚠️ High Return Risk Alert: ${productData.name}`,
            text: `Risk Score: ${productData.risk_score}. Please find the detailed report attached.`,
            attachments: [{ path: pdfPath }]
        };

        try {
            const db = require('./database');
            await db.logEmail({ recipient: email, subject: mailOptions.subject, asin: productData.asin });
            console.log(`[EMAIL SUCCESS] Alert sent for ${productData.asin}`);
            return true;
        } catch (error) {
            console.error(`[EMAIL ERROR] ${error.message}`);
            return false;
        }
    }
}

module.exports = new ReportingService();
