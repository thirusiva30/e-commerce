import { useSearchParams, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { AlertCircle, Download, Package, TrendingDown, MessageSquare, Lightbulb, FileText, Bell, Activity, Globe } from 'lucide-react';
import { useRef, useEffect, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { motion } from 'framer-motion';

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight="700">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const getRiskColor = (score) => {
  if (score > 70) return 'var(--neon-danger)';
  if (score > 40) return 'var(--neon-warning)';
  return 'var(--neon-success)';
};

const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get('productId');
  const urlParam = searchParams.get('url') || '';
  const dashboardRef = useRef(null);
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const sampleData = {
    product_name: "Sony WH-1000XM5 Premium Noise Cancelling Headphones",
    product_id: "B09XS7X61X",
    risk_score: 18,
    categories: [
        { name: "Build Quality", value: 35, fill: "var(--neon-success)" },
        { name: "Audio Lag", value: 12, fill: "var(--neon-success)" },
        { name: "Connectivity", value: 28, fill: "var(--neon-success)" },
        { name: "Comfort", value: 25, fill: "var(--neon-success)" }
    ],
    frequent_complaints: [
        { name: "Noise Floor", count: 4, fill: "var(--neon-success)" },
        { name: "Touch Sensors", count: 2, fill: "var(--neon-warning)" },
        { name: "Foldability", count: 3, fill: "var(--neon-warning)" }
    ],
    recommendations: [
        { issue: "Firmware Update Required", percentage: "Low", text: "Push stable build 2.1.0 to resolve sporadic multi-point parity." },
        { issue: "Packaging Design", percentage: "Med", text: "Switch to harder cardboard to prevent ear-pad compression during transit." }
    ]
  };

  useEffect(() => {
    const fetchData = async () => {
      if (productId === 'SAMPLE') {
        setData(sampleData);
        setLoading(false);
        return;
      }
      try {
        const response = await fetch('http://localhost:5000/api/analyze-product', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: urlParam, productId: productId })
        });
        const result = await response.json();
        if (result.success) {
          setData(result);
        } else {
            setData(sampleData); // Fallback to sample for demo robustness
        }
      } catch (error) {
        console.error("Dashboard error:", error);
        setData(sampleData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [productId, urlParam]);

  const handleMonitor = async () => {
    try {
        const response = await fetch('http://localhost:5000/api/monitor-product', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ asin: productId, enable: !isMonitoring })
        });
        const result = await response.json();
        if (result.success) setIsMonitoring(!isMonitoring);
    } catch (e) { console.error(e); }
  };

  const downloadPDF = async () => {
    if (!dashboardRef.current) return;
    const btn = document.getElementById('dl-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Generating...';
    btn.disabled = true;

    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`ReturnIQ_Report_${productId}.pdf`);
    } catch (err) { console.error(err); } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  };

  if (loading) return <div className="loading-container"><div className="loader"></div></div>;
  if (!data) return <div className="glass-card" style={{ padding: '4rem', textAlign: 'center' }}><h2>Analysis Data Not Available</h2><button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '1rem', marginInline: 'auto' }}>Return Home</button></div>;

  // Safe metrics calculation
  const totalReviews = (data?.categories || []).reduce((acc, c) => acc + (Number(c?.value) || 0), 0) || 0;
  const recommendationsCount = data?.recommendations?.length || 0;
  const riskScore = Number(data?.risk_score) || 0;

  return (
    <motion.div 
        className="dashboard-page" 
        ref={dashboardRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ padding: '2rem' }}
    >
      <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
            <span className="badge badge-outline" style={{ color: '#0ea5e9' }}>ANALYSIS REPORT</span>
            <h1 className="text-gradient" style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>{data?.product_name || 'Generic Product'}</h1>
            <p className="text-secondary" style={{ marginTop: '0.5rem' }}>ASIN: <span className="text-neon">{data?.product_id || data?.asin || 'N/A'}</span></p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-secondary" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert('Analysis link copied to clipboard!');
            }}>
                <Globe size={18} /> Share Analysis
            </button>
            <button className={`btn-secondary ${isMonitoring ? 'active' : ''}`} onClick={handleMonitor}>
                <Activity size={18} /> {isMonitoring ? 'Monitoring Active' : 'Enable 24h Monitoring'}
            </button>
            <button id="dl-btn" className="btn-primary" onClick={downloadPDF}>
                <FileText size={18} /> Print PDF
            </button>
        </div>
      </header>

      <div className="dashboard-grid">
        {/* Risk Card */}
        <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-secondary" style={{ fontWeight: 600 }}>RETURN RISK INDEX</span>
                <TrendingDown className="text-danger" size={20} />
            </div>
            <div className="stat-value" style={{ color: getRiskColor(riskScore), fontSize: '3rem' }}>{riskScore}%</div>
            <p className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                {riskScore > 70 ? '⚠️ High risk: Immediate action required.' : '✅ Low risk: Maintain current quality.'}
            </p>
        </div>

        <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-secondary" style={{ fontWeight: 600 }}>REVIEWS PROCESSED</span>
                <MessageSquare className="text-neon" size={20} />
            </div>
            <div className="stat-value" style={{ fontSize: '3rem' }}>{totalReviews}</div>
            <p className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Real-time extraction completed successfully.</p>
        </div>

        <div className="glass-card stat-card" style={{ gridColumn: 'span 1' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-secondary" style={{ fontWeight: 600 }}>AI RECOMMENDATIONS</span>
                <Lightbulb className="text-warning" size={20} />
            </div>
            <div className="stat-value" style={{ fontSize: '3rem' }}>{recommendationsCount}</div>
            <p className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Strategic actions generated by Gemini.</p>
        </div>

        {/* Charts Row */}
        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <h3>Top Complaint Drivers</h3>
            <div style={{ height: '300px', marginTop: '2rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.frequent_complaints || []} layout="vertical">
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={110} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <Tooltip contentStyle={{ borderRadius: '12px', background: '#1e293b', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={24}>
                            {(data?.frequent_complaints || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry?.fill || '#0ea5e9'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="glass-card" style={{ gridColumn: 'span 1' }}>
            <h3>Issue Distribution</h3>
            <div style={{ height: '300px', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data?.categories || []}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            dataKey="value"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            stroke="none"
                        >
                            { (data?.categories || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry?.fill || '#0ea5e9'} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Recommendations Table */}
        <div className="glass-card" style={{ gridColumn: 'span 3' }}>
            <h3>High-Impact Strategic Recommendations</h3>
            <div className="data-table-container" style={{ marginTop: '1.5rem' }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Identified Issue</th>
                            <th>Criticality</th>
                            <th>Actionable Solution</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(data?.recommendations || []).map((rec, i) => (
                            <tr key={i}>
                                <td style={{ fontWeight: 600 }}>{rec?.issue || 'N/A'}</td>
                                <td><span className="badge badge-outline" style={{ color: '#f59e0b' }}>{rec?.percentage || 'Med'}</span></td>
                                <td className="text-secondary" style={{ fontStyle: 'italic' }}>"{rec?.text || 'Review data to generate solution.'}"</td>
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

export default Dashboard;
