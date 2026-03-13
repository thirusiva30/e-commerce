import { useState, useEffect } from 'react';
import { Save, RefreshCw, Database as Db, Key, Bell, ShieldCheck, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
    const [apiKey, setApiKey] = useState('');
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [autoUpdate, setAutoUpdate] = useState(true);
    const [softwareStatus, setSoftwareStatus] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [emailLogs, setEmailLogs] = useState([]);

    useEffect(() => {
        fetch('http://localhost:5000/api/software-status')
            .then(res => res.json())
            .then(data => setSoftwareStatus(data));
        
        // Fetch Email Logs
        fetch('http://localhost:5000/api/email-logs')
            .then(res => res.json())
            .then(data => { if(data.success) setEmailLogs(data.logs); });
    }, []);

    const handleUpdate = () => {
        setUpdating(true);
        setTimeout(() => {
            setUpdating(false);
            window.location.reload();
        }, 3000);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="settings-page">
            <header className="dashboard-header">
                <h1 className="text-gradient">Control Center</h1>
                <p className="text-secondary">Global application configuration, AI infrastructure keys, and automated update management.</p>
            </header>

            <div className="dashboard-grid" style={{ marginTop: '2.5rem' }}>
                {/* System Health Summary */}
                <div className="glass-card" style={{ gridColumn: 'span 3', borderLeft: '4px solid var(--neon-success)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div className="pulse-success" style={{ width: '12px', height: '12px', background: 'var(--neon-success)', borderRadius: '50%' }}></div>
                            <div>
                                <h4 style={{ margin: 0 }}>System Node: HK-4451 (Online)</h4>
                                <p className="text-secondary" style={{ fontSize: '0.8rem' }}>All autonomous agents reporting normal operation.</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', textAlign: 'right' }}>
                            <div>
                                <div className="text-secondary" style={{ fontSize: '0.65rem' }}>UPTIME</div>
                                <div style={{ fontWeight: 700 }}>99.98%</div>
                            </div>
                            <div>
                                <div className="text-secondary" style={{ fontSize: '0.65rem' }}>VERSION</div>
                                <div style={{ fontWeight: 700 }}>v2.1.2-PRO</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* API & Alerts Section */}
                <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                        <div style={{ padding: '0.5rem', background: 'var(--accent-glow)', borderRadius: '8px' }}>
                             <Key size={20} className="text-neon" />
                        </div>
                        <h3 style={{ margin: 0 }}>Infrastructure Integration</h3>
                    </div>

                    <div className="input-group" style={{ marginBottom: '2rem' }}>
                        <label className="input-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Google Gemini Cloud Key</label>
                        <div style={{ position: 'relative' }}>
                            <input 
                                type="password" className="input-field" placeholder="sk-gemini-..."
                                value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                                style={{ background: 'var(--bg-main)', height: '50px' }}
                            />
                            <ShieldCheck size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--neon-success)' }} />
                        </div>
                        <p className="text-secondary" style={{ fontSize: '0.75rem', marginTop: '0.75rem' }}>
                            Required for sentiment clustering and autonomous return risk scoring.
                        </p>
                    </div>

                    <div className="input-group">
                        <label className="input-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Global Alert Destination</label>
                        <input 
                            type="email" className="input-field" value="admin@returniq.tech" 
                            style={{ background: 'var(--bg-main)', height: '50px' }} readOnly
                        />
                        <p className="text-secondary" style={{ fontSize: '0.75rem', marginTop: '0.75rem' }}>
                            Emergency notifications will be dispatched to this address for risk scores {">"} 70.
                        </p>
                    </div>

                    <button className="btn-primary" style={{ marginTop: '2rem', height: '50px' }}>
                        <Save size={18} /> Update Configuration
                    </button>
                </div>

                {/* Preferences & Update */}
                <div className="glass-card" style={{ gridColumn: 'span 1' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                         <div style={{ padding: '0.5rem', background: 'var(--accent-glow)', borderRadius: '8px' }}>
                             <Bell size={20} className="text-neon" />
                        </div>
                        <h3 style={{ margin: 0 }}>System Preferences</h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Email Notifications</div>
                                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Weekly intelligence digests</div>
                            </div>
                            <input type="checkbox" checked={emailAlerts} onChange={() => setEmailAlerts(!emailAlerts)} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Autonomous Updates</div>
                                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Auto-patch security definitions</div>
                            </div>
                            <input type="checkbox" checked={autoUpdate} onChange={() => setAutoUpdate(!autoUpdate)} />
                        </div>
                    </div>

                    <div style={{ marginTop: '3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                            <RefreshCw className={updating ? 'spin text-neon' : 'text-neon'} size={18} />
                            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Build definitions</span>
                        </div>
                        <p className="text-secondary" style={{ fontSize: '0.75rem', marginBottom: '1.5rem' }}>Current: {softwareStatus?.version || 'v2.1.2'} (stable)</p>
                        <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleUpdate} disabled={updating}>
                            {updating ? 'Redeploying Node...' : 'Redeploy System Agent'}
                        </button>
                    </div>
                </div>

                {/* Email Alert Log */}
                <div className="glass-card" style={{ gridColumn: 'span 3', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                         <div style={{ padding: '0.5rem', background: 'var(--accent-glow)', borderRadius: '8px' }}>
                             <Mail size={20} className="text-neon" />
                        </div>
                        <h3 style={{ margin: 0 }}>Email Dispatch History</h3>
                    </div>
                    <div className="data-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Recipient</th>
                                    <th>ASIN</th>
                                    <th>Subject</th>
                                    <th>Status</th>
                                    <th>Timestamp</th>
                                </tr>
                            </thead>
                            <tbody>
                                {emailLogs.length === 0 ? (
                                    <tr><td colSpan="5" className="text-secondary" style={{ textAlign: 'center', padding: '2rem' }}>No alerts dispatched yet.</td></tr>
                                ) : emailLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td style={{ fontWeight: 600 }}>{log.recipient}</td>
                                        <td className="text-neon">{log.asin}</td>
                                        <td>{log.subject}</td>
                                        <td><span className="badge badge-outline" style={{ color: 'var(--neon-success)' }}>Delivered</span></td>
                                        <td className="text-secondary">{new Date(log.timestamp).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Settings;
