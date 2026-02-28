import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FiShoppingBag, FiMenu, FiX, FiUser, FiLogOut, FiGrid } from 'react-icons/fi';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { cartCount, setIsCartOpen } = useCart();
    const { user, logoutUser } = useAuth();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => { setMobileOpen(false); }, [location]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/menu', label: 'Menu' },
        { path: '/reservations', label: 'Reservations' },
        { path: '/order-tracking', label: 'Track Order' },
        { path: '/about', label: 'About' },
        { path: '/contact', label: 'Contact' },
    ];

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="main-navbar">
            <div className="container">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon">🍽️</span>
                    <span>Smart<span className="logo-accent">Dine</span></span>
                </Link>

                <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
                    {mobileOpen && (
                        <button className="mobile-menu-btn" onClick={() => setMobileOpen(false)}
                            style={{ position: 'absolute', top: 24, right: 24, fontSize: '1.8rem' }}
                            aria-label="Close menu">
                            <FiX />
                        </button>
                    )}
                    {navLinks.map(link => (
                        <Link key={link.path} to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}>
                            {link.label}
                        </Link>
                    ))}
                    {user && user.role !== 'customer' && (
                        <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                            Dashboard
                        </Link>
                    )}
                </div>

                <div className="nav-actions">
                    <button className="cart-btn" onClick={() => setIsCartOpen(true)} id="cart-toggle-btn"
                        aria-label="Open Cart">
                        <FiShoppingBag />
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </button>

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Link to="/dashboard" className="btn btn-ghost btn-sm" title="Profile">
                                <FiUser /> <span style={{ maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user.first_name || user.username}
                                </span>
                            </Link>
                            <button onClick={logoutUser} className="btn btn-ghost btn-sm"
                                style={{ color: 'var(--text-muted)', padding: '10px 12px' }} title="Logout">
                                <FiLogOut />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
                    )}

                    <button className="mobile-menu-btn" onClick={() => setMobileOpen(true)}
                        id="mobile-menu-toggle" aria-label="Open menu">
                        <FiMenu />
                    </button>
                </div>
            </div>
        </nav>
    );
}
