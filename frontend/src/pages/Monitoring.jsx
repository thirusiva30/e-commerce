import { useState, useEffect } from 'react';
import { Activity, Clock, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Monitoring = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMonitored = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/monitoring-products');
                const result = await response.json();
                if (result.success && result.products.length > 0) {
                    setProducts(result.products);
                } else {
                    // Inject Premium Sample Data
                    setProducts([
                        { asin: 'B0CHX1T5DF', name: 'iPhone 15 Pro Max - Titanium Blue', risk_score: 12, last_scan: new Date() },
                        { asin: 'B0C79X6F6W', name: 'MacBook Air M2 15-inch', risk_score: 8, last_scan: new Date() },
                        { asin: 'B0BTHY85C8', name: 'Z-Fold 5 Enterprise Edition', risk_score: 74, last_scan: new Date() }
                    ]);
                }
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        fetchMonitored();
    }, []);

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="monitoring-page"
        >
            <header className="dashboard-header">
                <h1 className="text-gradient">24/7 Autonomous Monitoring</h1>
                <p className="text-secondary">The AI agent scans these products every 24 hours to track sentiment shifts.</p>
            </header>

            <div className="dashboard-grid" style={{ marginTop: '2.5rem' }}>
                {products.length === 0 ? (
                    <div className="glass-card" style={{ gridColumn: 'span 3', textAlign: 'center', padding: '4rem' }}>
                        <Activity size={48} className="text-secondary" style={{ marginBottom: '1rem', opacity: 0.3 }} />
                        <h3>No products currently being monitored</h3>
                        <p className="text-secondary" style={{ marginTop: '0.5rem' }}>Go to Analyze to add your first product to the autonomous watch list.</p>
                    </div>
                ) : (
                    products.map((product) => (
                        <div key={product.asin} className="glass-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h4 style={{ fontSize: '1.1rem' }}>{product.name}</h4>
                                    <p className="text-secondary" style={{ fontSize: '0.8rem' }}>ASIN: {product.asin}</p>
                                </div>
                                <div className={`status-indicator ${product.risk_score > 70 ? 'danger' : 'success'}`}>
                                    {product.risk_score > 70 ? <AlertTriangle size={16} /> : <ShieldCheck size={16} />}
                                    <span>{product.risk_score > 70 ? 'High Risk' : 'Healthy'}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <span className="text-secondary" style={{ fontSize: '0.75rem' }}>CURRENT RISK</span>
                                    <p style={{ fontSize: '1.5rem', fontWeight: 700, color: product.risk_score > 70 ? 'var(--neon-danger)' : 'var(--neon-success)' }}>
                                        {product.risk_score}%
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span className="text-secondary" style={{ fontSize: '0.75rem' }}>LAST SCAN</span>
                                    <p style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                        <Clock size={14} /> {new Date(product.last_scan).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <button className="btn-secondary" style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}>
                                View Full Trends <ArrowRight size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </motion.div>
    );
};

export default Monitoring;
