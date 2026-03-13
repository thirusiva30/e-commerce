import { Link, useLocation } from 'react-router-dom';
import { Home, BarChart2, Activity, ShieldAlert, FileText, Settings, Zap, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = ({ darkMode, setDarkMode }) => {
    const location = useLocation();

    const menuItems = [
        { icon: Home, label: 'Home', path: '/' },
        { icon: Zap, label: 'Analyze', path: '/analyze' },
        { icon: BarChart2, label: 'Dashboard', path: '/dashboard' },
        { icon: Activity, label: 'Monitoring', path: '/monitoring' },
        { icon: ShieldAlert, label: 'Fraud Detection', path: '/fraud' },
        { icon: FileText, label: 'Reports', path: '/reports' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-icon">IQ</div>
                <span className="logo-text">ReturnIQ<span className="text-neon">.pro</span></span>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) => (
                    <Link 
                        key={item.path} 
                        to={item.path} 
                        className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                        {location.pathname === item.path && (
                            <motion.div 
                                layoutId="sidebar-active"
                                className="nav-active-indicator"
                            />
                        )}
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button 
                    className="theme-toggle" 
                    onClick={() => setDarkMode(!darkMode)}
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    <span>{darkMode ? 'Light' : 'Dark'} Mode</span>
                </button>
                <div className="user-profile">
                    <div className="avatar">AS</div>
                    <div className="user-info">
                        <p className="user-name">Thiru Dev</p>
                        <p className="user-plan">Pro License</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
