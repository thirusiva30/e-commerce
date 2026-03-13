import { useState, useEffect } from 'react';
import { FileText, Download, Trash2, Search, ExternalLink, AlertCircle, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/reports');
                const result = await response.json();
                if (result.success) setReports(result.reports);
            } catch (e) {
                console.error("Reports fetch error:", e);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    const exportCSV = () => {
        if (reports.length === 0) return;
        const headers = ['ASIN', 'Product Name', 'Risk Score', 'Timestamp'];
        const csvContent = [
            headers.join(','),
            ...reports.map(r => `${r.asin},"${r.name}",${r.risk_score},${new Date(r.timestamp).toISOString()}`)
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ReturnIQ_Archive_${new Date().toLocaleDateString()}.csv`;
        a.click();
    };

    const handleDownload = (asin, timestamp) => {
        // Find filename based on ASIN and timestamp (approximate for demo or better yet, store filename in DB)
        // Since we don't store exact filename in DB yet, we'll use a generic link or refine backend
        // For now, let's just open the reports directory or a placeholder
        window.open(`http://localhost:5000/reports/`, '_blank');
        alert('Opening Enterprise Report Vault...');
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="reports-page">
            <header className="dashboard-header">
                <h1 className="text-gradient">Intelligence Archive</h1>
                <p className="text-secondary">Explore historical return risk analysis and downloaded strategic reports.</p>
            </header>

            {/* Quick Stats Overlay */}
            <div className="dashboard-grid" style={{ marginTop: '2.5rem' }}>
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                        <FileText size={18} />
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>TOTAL REPORTS</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.75rem' }}>{reports.length}</div>
                </div>
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--neon-danger)' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>HIGH RISK ITEMS</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.75rem' }}>{reports.filter(r => r.risk_score > 70).length}</div>
                </div>
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-color)' }}>
                        <Zap size={18} />
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>AVG RISK INDEX</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.75rem' }}>
                        {reports.length > 0 ? (reports.reduce((acc, r) => acc + r.risk_score, 0) / reports.length).toFixed(1) : 0}%
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ position: 'relative', width: '350px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                        <input type="text" className="input-field" placeholder="Filter by product name or ASIN..." style={{ paddingLeft: '3rem', height: '45px' }} />
                    </div>
                    <button className="btn-secondary" onClick={exportCSV} style={{ fontSize: '0.9rem' }}>
                        <Download size={16} /> Export CSV
                    </button>
                </div>

                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ASIN</th>
                                <th>Product Details</th>
                                <th>Risk Level</th>
                                <th>Timestamp</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>Loading archive...</td></tr>
                            ) : reports.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No reports found. Analyze a product to generate one.</td></tr>
                            ) : reports.map((report) => (
                                <tr key={report.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-neon)' }}>{report.asin}</td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{report.name}</div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', width: '60px' }}>
                                                <div style={{ height: '100%', borderRadius: '3px', width: `${report.risk_score}%`, background: report.risk_score > 70 ? 'var(--neon-danger)' : report.risk_score > 30 ? 'var(--neon-warning)' : 'var(--neon-success)' }}></div>
                                            </div>
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{report.risk_score}%</span>
                                        </div>
                                    </td>
                                    <td className="text-secondary">{new Date(report.timestamp).toLocaleString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn-secondary" onClick={() => window.open(`http://localhost:5000/reports/`, '_blank')} style={{ padding: '0.5rem' }} title="Download PDF"><Download size={14} /></button>
                                            <button className="btn-secondary" style={{ padding: '0.5rem' }}><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
};

export default Reports;
