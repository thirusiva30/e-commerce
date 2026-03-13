import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Zap, Shield, TrendingUp, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const [url, setUrl] = useState('');
  const navigate = useNavigate();

  const handleAnalyze = (e) => {
    e.preventDefault();
    const input = url.trim();
    if (input) {
      if (input.startsWith('http')) {
        navigate(`/analyze?url=${encodeURIComponent(input)}`);
      } else {
        // Assume it's a Product ID
        navigate(`/analyze?productId=${encodeURIComponent(input)}`);
      }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1 } }
  };

  return (
    <motion.div 
        className="home-container"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
    >
      <header className="home-hero">
        <motion.div variants={containerVariants}>
            <span className="badge badge-outline" style={{ color: 'var(--accent-color)' }}>v2.1 Autonomous Engine</span>
        </motion.div>
        
        <motion.h1 className="text-gradient" variants={containerVariants} style={{ fontSize: '3.5rem', marginTop: '1.5rem', fontWeight: 800 }}>
          Analyze Reviews. <br /> Predict Returns.
        </motion.h1>
        
        <motion.p className="text-secondary" variants={containerVariants} style={{ fontSize: '1.25rem', marginTop: '1.5rem', maxWidth: '600px' }}>
          Real-time AI analysis of ecommerce product sentiment to identify quality issues and reduce return rates automatically.
        </motion.p>
      </header>

      <motion.div className="analysis-box glass-card" variants={containerVariants} style={{ marginTop: '3rem', padding: '2rem' }}>
        <form onSubmit={handleAnalyze} style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
                <Search size={24} style={{ position: 'absolute', top: '50%', left: '1.2rem', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Paste Amazon or Flipkart product URL..." 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    style={{ paddingLeft: '3.5rem', fontSize: '1.1rem', height: '60px' }}
                />
            </div>
          <button type="submit" className="btn-primary" style={{ height: '60px', padding: '0 2rem', fontSize: '1.1rem' }}>
            <Zap size={20} /> Analyze Now
          </button>
        </form>
        <p className="text-secondary" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
            <Globe size={14} style={{ verticalAlign: 'middle', marginRight: '0.4rem' }} /> Supports Amazon.in, Amazon.com, and Flipkart.
        </p>
        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
            <span className="text-secondary" style={{ fontSize: '0.9rem' }}>Want a quick demo? </span>
            <button 
                onClick={() => navigate('/dashboard?productId=SAMPLE')}
                style={{ background: 'none', border: 'none', color: 'var(--text-neon)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
            >
                Try Sample Analysis →
            </button>
        </div>
      </motion.div>

      <div className="home-features dashboard-grid" style={{ marginTop: '4rem' }}>
        <div className="glass-card">
            <Shield className="text-neon" size={28} />
            <h3 style={{ marginTop: '1rem' }}>Fraud Prevention</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Automated QR verification and unboxing evidence tracking.</p>
        </div>
        <div className="glass-card">
            <TrendingUp className="text-neon" size={28} />
            <h3 style={{ marginTop: '1rem' }}>Monitoring Agent</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Autonomous 24h background scans to track sentiment trends.</p>
        </div>
        <div className="glass-card">
            <Zap className="text-neon" size={28} />
            <h3 style={{ marginTop: '1rem' }}>AI Insights</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Deep sentiment analysis using Gemini 1.5 Pro infrastructure.</p>
        </div>
      </div>
    </motion.div>
  );
};

export default Home;
