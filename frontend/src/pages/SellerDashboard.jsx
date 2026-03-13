import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Clock, Mail, Bell, Shield, Calendar, CheckCircle, ExternalLink } from 'lucide-react';

const RECENT_PRODUCTS = [
  { name: 'Wireless Noise-Canceling Headphones', asin: 'B081JRT3X1', reviews: 2450, negativePercent: 35, riskScore: 68 },
  { name: '4K Ultra HD Action Camera', asin: 'B07M68B1GN', reviews: 890, negativePercent: 82, riskScore: 89 },
  { name: 'Smart Home Security System', asin: 'B08N5N1W2N', reviews: 1200, negativePercent: 12, riskScore: 24 },
  { name: 'Ergonomic Office Chair', asin: 'B08F2MXX1R', reviews: 540, negativePercent: 44, riskScore: 52 },
  { name: 'Portable Power Bank 20000mAh', asin: 'B07H6K9NGY', reviews: 3100, negativePercent: 8, riskScore: 15 }
];

const SELLER_STATS = {
  productsAnalyzed: 142,
  averageRiskScore: 48,
  totalReviewsAnalyzed: '14,250',
  complaintsDetected: 4320
};

const getRiskColor = (score) => {
  if (score > 70) return 'var(--neon-danger)';
  if (score > 40) return 'var(--neon-warning)';
  return 'var(--neon-success)';
};

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [email, setEmail] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [isAutomated, setIsAutomated] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleSaveAutomation = (e) => {
    e.preventDefault();
    setIsAutomated(true);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="text-gradient">Seller Control Center</h2>
        <p className="text-secondary">Manage return insights and automation settings.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('overview')}
          className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem 1rem' }}
        >
          Overview
        </button>
        <button 
          onClick={() => setActiveTab('automation')}
          className={`nav-link ${activeTab === 'automation' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem 1rem' }}
        >
          Automation & Reporting
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="dashboard-grid" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          {/* Top Stats Cards */}
          <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="stat-value text-neon">{SELLER_STATS.productsAnalyzed}</div>
            <div className="stat-label">Products Analyzed</div>
          </div>
          
          <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="stat-value" style={{ color: getRiskColor(SELLER_STATS.averageRiskScore) }}>
              {SELLER_STATS.averageRiskScore}
            </div>
            <div className="stat-label">Average Risk Score</div>
          </div>

          <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="stat-value text-success">{SELLER_STATS.totalReviewsAnalyzed}</div>
            <div className="stat-label">Total Reviews Processed</div>
          </div>

          <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="stat-value text-warning">{SELLER_STATS.complaintsDetected}</div>
            <div className="stat-label">Complaints Detected</div>
          </div>


          {/* Recently Analyzed Products Table */}
          <div className="glass-card" style={{ gridColumn: 'span 4', padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Recently Analyzed Products</h3>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>ASIN/ID</th>
                    <th>Total Reviews</th>
                    <th>Negative %</th>
                    <th>Risk Score</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {RECENT_PRODUCTS.map((prod, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500, maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {prod.name}
                      </td>
                      <td className="text-secondary">{prod.asin}</td>
                      <td>{prod.reviews}</td>
                      <td>{prod.negativePercent}%</td>
                      <td>
                        <span className="badge" style={{ backgroundColor: getRiskColor(prod.riskScore) }}>
                          {prod.riskScore}
                        </span>
                      </td>
                      <td>
                        <Link to={`/dashboard?productId=${prod.asin}`} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                          View Report
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-grid" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <h3>Scheduled Scanning</h3>
            <p className="text-secondary" style={{ marginBottom: '1.5rem', marginTop: '0.5rem' }}>
              Automatically scan reviews for all listed products and update risk scores.
            </p>
            
            <form onSubmit={handleSaveAutomation}>
              <div className="input-group">
                <label className="input-label">Scanning Frequency</label>
                <select 
                  className="input-field" 
                  style={{ appearance: 'none' }}
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <option value="hourly">Every Hour</option>
                  <option value="daily">Every 24 Hours</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
              
              <div className="input-group">
                <label className="input-label">Report Destination (Gmail/Email)</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input 
                    type="email" 
                    className="input-field" 
                    placeholder="your-email@gmail.com"
                    style={{ paddingLeft: '3rem' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button type="submit" className="btn-primary">
                  {isAutomated ? <CheckCircle size={18} /> : null}
                  {isAutomated ? 'Automation Enabled' : 'Enable Automation'}
                </button>
                {isAutomated && (
                    <span className="text-success" style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={16} /> Next scan in 4 hours
                    </span>
                )}
              </div>
            </form>
          </div>

          <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <h3>Reporting Features</h3>
            <div className="reviews-list">
                <div className="review-item" style={{ borderLeftColor: 'var(--neon-accent)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ marginBottom: '0.2rem' }}>Smart PDF Reports</h4>
                            <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Generate and email comprehensive return risk PDF reports.</p>
                        </div>
                        <Settings className="text-secondary" size={20} />
                    </div>
                </div>
                <div className="review-item" style={{ borderLeftColor: 'var(--neon-success)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ marginBottom: '0.2rem' }}>Condition Change Alerts</h4>
                            <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Get notified instantly if return risk for any product spikes.</p>
                        </div>
                        <Bell className="text-secondary" size={20} />
                    </div>
                </div>
                <div className="review-item" style={{ borderLeftColor: 'var(--neon-warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ marginBottom: '0.2rem' }}>Catalog Sync</h4>
                            <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Sync your Amazon Seller Central catalog automatically.</p>
                        </div>
                        <CheckCircle className="text-secondary" size={20} />
                    </div>
                </div>
            </div>
          </div>

          <div className="glass-card" style={{ gridColumn: 'span 4' }}>
              <h3>Integration Status</h3>
              <div className="data-table-container">
                  <table className="data-table">
                      <thead>
                          <tr>
                              <th>Feature</th>
                              <th>Service</th>
                              <th>Status</th>
                              <th>Log</th>
                          </tr>
                      </thead>
                      <tbody>
                          <tr>
                              <td>Periodic Scan</td>
                              <td>ReturnIQ Engine</td>
                              <td><span className="badge" style={{ background: isAutomated ? 'var(--neon-success)' : 'rgba(255,255,255,0.1)' }}>{isAutomated ? 'Active' : 'Inactive'}</span></td>
                              <td><span className="text-secondary">{isAutomated ? 'Last run: 2 hours ago' : '-'}</span></td>
                          </tr>
                          <tr>
                              <td>Email Alerts</td>
                              <td>Gmail API</td>
                              <td><span className="badge" style={{ background: email ? 'var(--neon-success)' : 'rgba(255,255,255,0.1)' }}>{email ? 'Linked' : 'Not Linked'}</span></td>
                              <td><span className="text-secondary">{email ? `Sending to ${email}` : '-'}</span></td>
                          </tr>
                      </tbody>
                  </table>
              </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
          <div style={{
              position: 'fixed',
              bottom: '2rem',
              right: '2rem',
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(10px)',
              padding: '1rem 2rem',
              borderRadius: '12px',
              border: '1px solid var(--neon-success)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)',
              animation: 'slideInRight 0.3s ease-out',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              gap: '1rem'
          }}>
              <CheckCircle className="text-success" />
              <span>Automation settings saved and Gmail alerts enabled!</span>
          </div>
      )}
    </div>
  );
};

export default SellerDashboard;
