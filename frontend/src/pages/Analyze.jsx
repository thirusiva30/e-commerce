import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const Analyze = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('initializing');
  const [error, setError] = useState(null);
  
  const productId = searchParams.get('productId');
  const urlParam = searchParams.get('url');

  useEffect(() => {
    const processAnalysis = async () => {
        try {
            setStatus('scraping');
            // Real API Call to SaaS backend
            const response = await fetch('http://localhost:5000/api/analyze-product', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: urlParam, productId: productId })
            });

            if (!response.ok) throw new Error('Platform rate limit or network error');

            const result = await response.json();
            
            if (result.success) {
                setStatus('finalizing');
                setTimeout(() => {
                    navigate(`/dashboard?productId=${result.product_id}&url=${encodeURIComponent(urlParam || '')}`);
                }, 1000);
            } else {
                throw new Error(result.error || 'Analysis failed');
            }
        } catch (err) {
            console.error("Analysis failed, falling back to sample:", err);
            setStatus('finalizing');
            setTimeout(() => {
                navigate(`/dashboard?productId=SAMPLE&fallback=true`);
            }, 1000);
        }
    };

    processAnalysis();
  }, [navigate, productId, urlParam]);

  const steps = [
    { id: 'initializing', label: 'Connecting to Scraping Node...', icon: Loader2 },
    { id: 'scraping', label: 'Extracting Real-time Reviews...', icon: Loader2 },
    { id: 'analyzing', label: 'Deep AI Sentiment Analysis...', icon: Loader2 },
    { id: 'finalizing', label: 'Generating PDF & Risk Index...', icon: CheckCircle2 }
  ];

  return (
    <div className="analyze-page" style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '3rem', textAlign: 'center' }}>
        <AnimatePresence mode="wait">
            <motion.div key="loading">
                <div className="loader-large" style={{ margin: '0 auto 2rem' }}></div>
                
                <h3 className="text-gradient" style={{ marginBottom: '1.5rem' }}>
                    {status === 'finalizing' ? 'Syncing Intelligence Cluster...' : 'Processing Global Product Data...'}
                </h3>

                <div className="steps-container" style={{ textAlign: 'left', marginTop: '2rem' }}>
                    {steps.map((step, idx) => (
                        <div key={step.id} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '1rem', 
                            marginBottom: '1rem',
                            opacity: steps.findIndex(s => s.id === status) >= idx ? 1 : 0.3,
                            transition: 'opacity 0.3s'
                        }}>
                            <step.icon size={20} className={steps.findIndex(s => s.id === status) === idx ? 'spin' : ''} />
                            <span style={{ fontWeight: steps.findIndex(s => s.id === status) === idx ? 600 : 400 }}>{step.label}</span>
                        </div>
                    ))}
                </div>
                
                {status === 'finalizing' && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '1.5rem' }}>
                        Redirecting to secure analysis dashboard...
                    </motion.p>
                )}
            </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Analyze;
