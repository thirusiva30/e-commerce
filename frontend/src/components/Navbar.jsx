import { Link, useLocation } from 'react-router-dom';
import { Activity } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/seller-dashboard', label: 'Seller Dashboard' },
    { path: '/analyze', label: 'Analyze' },
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/fraud', label: 'Fraud Detection' },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Activity size={28} className="text-neon" />
        <span>ReturnIQ</span>
      </Link>
      
      <div className="navbar-nav">
        {navLinks.map((link) => (
          <Link 
            key={link.path} 
            to={link.path} 
            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
