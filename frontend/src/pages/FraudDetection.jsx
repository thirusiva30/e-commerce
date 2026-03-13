import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ShieldCheck, Download, Search, X, Scan, AlertOctagon, Activity, Printer } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';

const FraudDetection = () => {
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState('');
  const [generatedQRs, setGeneratedQRs] = useState([
    { id: 'ORD-8821-XP', code: 'returniq-verify-ORD-8821-XP', date: '21 mins ago', status: 'Healthy', items: 3 },
    { id: 'ORD-7742-LK', code: 'returniq-verify-ORD-7742-LK', date: '1 hour ago', status: 'Healthy', items: 1 }
  ]);
  const [showScanner, setShowScanner] = useState(false);
  const [activeQR, setActiveQR] = useState(null);

  useEffect(() => {
    let scanner;
    if (showScanner) {
      // Small delay to ensure modal DOM is mounted
      const timer = setTimeout(() => {
          try {
              scanner = new Html5QrcodeScanner("reader", { 
                fps: 10, 
                qrbox: { width: 250, height: 250 }
              });
              scanner.render((result) => {
                scanner.clear();
                setShowScanner(false);
                const scannedId = result.replace('returniq-verify-', '') || 'Unknown';
                navigate(`/capture?orderId=${scannedId}`);
              }, (err) => { /* quiet failed scans */ });
          } catch (e) { console.error("Scanner init error:", e); }
      }, 300);

      return () => { 
          clearTimeout(timer);
          if (scanner) scanner.clear().catch(() => {}); 
      };
    }
  }, [showScanner, navigate]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!orderId) return;
    
    try {
        const response = await fetch('http://localhost:5000/api/orders/qr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, asin: 'SAMPLE-ASIN' })
        });
        const result = await response.json();
        if (result.success) {
            const newQR = {
                id: orderId,
                code: result.qr,
                date: 'Just now',
                status: 'Healthy',
                items: Math.floor(Math.random() * 5) + 1
            };
            setGeneratedQRs([newQR, ...generatedQRs]);
            setActiveQR(newQR);
            setOrderId('');
        }
    } catch (e) {
        console.error("QR Generation failed, using local fallback:", e);
        const localQR = {
            id: orderId,
            code: `returniq-verify-${orderId}-DEMONODE`,
            date: 'Just now (Proxy Node)',
            status: 'Healthy',
            items: Math.floor(Math.random() * 3) + 1
        };
        setGeneratedQRs([localQR, ...generatedQRs]);
        setActiveQR(localQR);
        setOrderId('');
    }
  };

  const downloadQR = () => {
    const qrContainer = document.querySelector('.qr-container');
    const svg = qrContainer ? qrContainer.querySelector('svg') : null;
    if (!svg) {
        alert('QR code not ready for download. Please wait.');
        return;
    }
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `QR_Manifest_${activeQR.id}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fraud-page">
      <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
            <h1 className="text-gradient">Verification & Fraud Shield</h1>
            <p className="text-secondary">Enterprise-grade return integrity verification using QR biometric and video evidence.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowScanner(true)}>
            <Camera size={18} /> Open Warehouse Cam
        </button>
      </header>

      {/* Stats Dashboard */}
      <div className="dashboard-grid" style={{ marginTop: '2.5rem' }}>
        <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Verified Today</span>
                <ShieldCheck size={20} className="text-neon" />
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '1rem' }}>42</div>
            <div className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>↑ 12% from yesterday</div>
        </div>
        <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Suspicious Flags</span>
                <AlertOctagon size={20} className="text-danger" />
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '1rem' }}>3</div>
            <div className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Manual review required</div>
        </div>
        <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>System Health</span>
                <Activity size={20} className="text-neon" />
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '1rem', color: 'var(--neon-success)' }}>ACTIVE & SECURE</div>
            <div className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Encryption layer: v4.2</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginTop: '2rem' }}>
        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>Verification History</h3>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                    <input type="text" placeholder="Search orders..." className="input-field" style={{ width: '200px', paddingLeft: '2.2rem', fontSize: '0.85rem', height: '36px' }} />
                </div>
            </div>
            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Status</th>
                            <th>Items</th>
                            <th>Timestamp</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {generatedQRs.map((qr, i) => (
                            <tr key={i}>
                                <td style={{ fontWeight: 600 }}>{qr.id}</td>
                                <td><span className="badge badge-outline" style={{ color: 'var(--neon-success)' }}>{qr.status}</span></td>
                                <td>{qr.items} units</td>
                                <td className="text-secondary">{qr.date}</td>
                                <td>
                                    <button 
                                        className="btn-secondary" 
                                        style={{ padding: '0.3rem' }}
                                        onClick={() => setActiveQR(qr)}
                                        title="Print/Download QR"
                                    >
                                        <Printer size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="glass-card" style={{ gridColumn: 'span 1' }}>
            <h3>Provision New Seal</h3>
            {activeQR ? (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ textAlign: 'center', padding: '1rem' }}>
                    <div className="qr-container" style={{ background: 'white', padding: '1rem', borderRadius: '12px', display: 'inline-block', marginBottom: '1rem' }}>
                        <QRCodeSVG value={activeQR.code} size={150} />
                    </div>
                    <h4 style={{ color: 'var(--text-neon)' }}>{activeQR.id}</h4>
                    <p className="text-secondary" style={{ fontSize: '0.75rem' }}>Scan this to verify return</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                        <button className="btn-primary" style={{ flex: 1 }} onClick={downloadQR}><Download size={16} /> Download</button>
                        <button className="btn-secondary" onClick={() => setActiveQR(null)}>New</button>
                    </div>
                </motion.div>
            ) : (
                <form onSubmit={handleGenerate}>
                    <div className="input-group">
                        <label className="input-label">Order Manifest ID</label>
                        <input 
                            type="text" 
                            className="input-field" 
                            placeholder="e.g. ORD-1234-ZA"
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                            style={{ background: 'var(--bg-main)' }}
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>
                        <Scan size={18} /> Generate Manifest
                    </button>
                </form>
            )}

            <div style={{ marginTop: '2rem', padding: '1rem', border: '1px dashed var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>LIVE AUTHENTICATION NODE</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: '0.2rem' }}>0x882...99AF - ACTIVE</div>
            </div>
        </div>
      </div>

      <AnimatePresence>
        {showScanner && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-card modal-content" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <h3>Authenticity Scanner</h3>
                <button className="btn-secondary" onClick={() => setShowScanner(false)} style={{ padding: '0.4rem' }}><X size={18} /></button>
              </div>
              <div id="reader" style={{ borderRadius: '12px', overflow: 'hidden', border: 'none' }}></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FraudDetection;
