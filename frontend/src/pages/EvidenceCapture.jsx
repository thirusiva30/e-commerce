import { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Camera, Video, Circle, Square, CheckCircle, RefreshCw, ArrowLeft, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EvidenceCapture = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const orderId = searchParams.get('orderId');
    
    const [recording, setRecording] = useState(false);
    const [videoBlob, setVideoBlob] = useState(null);
    const [stream, setStream] = useState(null);
    const [cameraReady, setCameraReady] = useState(false);
    const videoRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    useEffect(() => {
        const startCamera = async () => {
            try {
                const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setStream(s);
                if (videoRef.current) videoRef.current.srcObject = s;
                setCameraReady(true);
            } catch (err) {
                console.error("Camera error:", err);
            }
        };
        startCamera();

        return () => {
            if (stream) stream.getTracks().forEach(track => track.stop());
        };
    }, []);

    const startRecording = () => {
        chunksRef.current = [];
        const options = { mimeType: 'video/webm;codecs=vp9,opus' };
        mediaRecorderRef.current = new MediaRecorder(stream, options);
        
        mediaRecorderRef.current.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        
        mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setVideoBlob(blob);
        };

        mediaRecorderRef.current.start();
        setRecording(true);
    };

    const stopRecording = () => {
        mediaRecorderRef.current.stop();
        setRecording(false);
    };

    const handleSave = () => {
        // In a real app, this would upload to server
        alert(`Evidence captured successfully for ${orderId}`);
        navigate('/fraud');
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="capture-page">
            <header className="dashboard-header" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <button className="btn-secondary" onClick={() => navigate('/fraud')} style={{ padding: '0.6rem' }}>
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-gradient">Evidence Capture</h1>
                    <p className="text-secondary">Capture a one-time unboxing video for Order: <span className="text-neon">{orderId || 'Unknown'}</span></p>
                </div>
            </header>

            <div className="capture-container glass-card" style={{ marginTop: '2rem', padding: '2rem', textAlign: 'center' }}>
                <div style={{ position: 'relative', background: '#000', borderRadius: '16px', overflow: 'hidden', aspectRatio: '16/9', maxWidth: '800px', margin: '0 auto' }}>
                    <video ref={videoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    
                    {recording && (
                        <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--neon-danger)' }}>
                            <div className="pulse-red" style={{ width: '10px', height: '10px', background: 'var(--neon-danger)', borderRadius: '50%' }}></div>
                            <span style={{ color: 'var(--neon-danger)', fontWeight: 700, fontSize: '0.8rem' }}>REC</span>
                        </div>
                    )}

                    {!cameraReady && (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)' }}>
                            <RefreshCw className="spin text-neon" size={48} />
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
                    {!videoBlob ? (
                        !recording ? (
                            <button className="btn-primary" onClick={startRecording} disabled={!cameraReady} style={{ background: 'var(--neon-danger)', height: '60px', borderRadius: '30px', padding: '0 2.5rem' }}>
                                <Video size={24} /> Start Recording
                            </button>
                        ) : (
                            <button className="btn-primary" onClick={stopRecording} style={{ background: '#fff', color: '#000', height: '60px', borderRadius: '30px', padding: '0 2.5rem' }}>
                                <Square size={24} /> Stop & Review
                            </button>
                        )
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn-secondary" onClick={() => setVideoBlob(null)} style={{ height: '50px' }}>
                                <RefreshCw size={18} /> Retake Video
                            </button>
                            <button className="btn-primary" onClick={handleSave} style={{ background: 'var(--neon-success)', height: '50px' }}>
                                <Shield size={18} /> Secure Evidence
                            </button>
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--accent-glow)', borderRadius: '12px', border: '1px dashed var(--accent-color)', maxWidth: '500px', margin: '2rem auto 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center' }}>
                        <Shield size={18} className="text-neon" />
                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Secure Timestamp Encryption Active</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default EvidenceCapture;
