import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login, register, googleLogin } from '../services/api';
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff, FiAlertCircle } from 'react-icons/fi';

// Google Client ID from env
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const GoogleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0124 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 01-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
);

export default function LoginPage() {
    const [isRegister, setIsRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: '', email: '', password: '', password2: '',
        first_name: '', last_name: '', phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const { loginUser } = useAuth();
    const navigate = useNavigate();
    const googleBtnRef = useRef(null);

    // ===== Handle Google credential callback =====
    const handleGoogleCallback = useCallback(async (response) => {
        setGoogleLoading(true);
        setError('');
        try {
            const res = await googleLogin(response.credential);
            loginUser(res.data);
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (data?.error) {
                setError(data.error);
            } else {
                setError('Google sign-in failed. Please try email/password instead.');
            }
        }
        setGoogleLoading(false);
    }, [loginUser, navigate]);

    // ===== Load Google Identity Services =====
    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return;

        const loadGoogleScript = () => {
            // Check if script already exists
            if (document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
                initializeGoogle();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.defer = true;
            script.onload = initializeGoogle;
            document.head.appendChild(script);
        };

        const initializeGoogle = () => {
            if (!window.google?.accounts?.id) return;

            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleGoogleCallback,
                auto_select: false,
                cancel_on_tap_outside: true,
            });

            // Render the official Google button
            if (googleBtnRef.current) {
                googleBtnRef.current.innerHTML = '';
                window.google.accounts.id.renderButton(googleBtnRef.current, {
                    type: 'standard',
                    theme: 'filled_black',
                    size: 'large',
                    text: isRegister ? 'signup_with' : 'signin_with',
                    shape: 'pill',
                    width: googleBtnRef.current.offsetWidth || 400,
                    logo_alignment: 'center',
                });
            }
        };

        loadGoogleScript();
    }, [GOOGLE_CLIENT_ID, handleGoogleCallback, isRegister]);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (isRegister && formData.password !== formData.password2) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            if (isRegister) {
                await register(formData);
                const res = await login({ username: formData.username, password: formData.password });
                loginUser(res.data);
            } else {
                const res = await login({ username: formData.username, password: formData.password });
                loginUser(res.data);
            }
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (typeof data === 'string') { setError(data); }
            else if (data?.detail) { setError(data.detail); }
            else if (data) {
                const messages = Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
                setError(messages.join(' | '));
            } else { setError('Something went wrong. Please try again.'); }
        }
        setLoading(false);
    };

    return (
        <>
            <div className="page-header">
                <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
                <p>{isRegister ? 'Join SmartDine AI and start your culinary journey' : 'Sign in to continue your dining experience'}</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="reservation-form-container" style={{ maxWidth: 480 }}>
                        {/* Google Login — renders Google's official button */}
                        {GOOGLE_CLIENT_ID ? (
                            <>
                                <div
                                    ref={googleBtnRef}
                                    id="google-signin-container"
                                    style={{
                                        display: 'flex', justifyContent: 'center',
                                        minHeight: 44, marginBottom: 4,
                                    }}
                                />
                                {googleLoading && (
                                    <div style={{
                                        textAlign: 'center', padding: '8px 0', fontSize: '0.85rem',
                                        color: 'var(--accent-light)',
                                    }}>
                                        Signing in with Google...
                                    </div>
                                )}
                            </>
                        ) : (
                            <button
                                className="btn btn-google btn-lg"
                                style={{ width: '100%', justifyContent: 'center', marginBottom: 4, opacity: 0.6 }}
                                disabled
                                title="Google Client ID not configured"
                            >
                                <GoogleIcon /> Continue with Google (Not configured)
                            </button>
                        )}

                        {/* Divider */}
                        <div className="divider-text">
                            <span>or {isRegister ? 'register' : 'sign in'} with email</span>
                        </div>

                        {/* Error message */}
                        {error && (
                            <div style={{
                                padding: '14px 18px', background: 'var(--danger-bg)',
                                border: '1px solid rgba(248,113,113,0.2)', borderRadius: 12,
                                color: 'var(--danger)', marginBottom: 20, fontSize: '0.85rem',
                                lineHeight: 1.6, whiteSpace: 'pre-line',
                            }}>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                                    <FiAlertCircle style={{ flexShrink: 0, marginTop: 2 }} />
                                    <span>{error}</span>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                {isRegister && (
                                    <>
                                        <div className="input-group">
                                            <label><FiUser style={{ marginRight: 4 }} /> First Name</label>
                                            <input className="input-field" name="first_name" placeholder="John"
                                                value={formData.first_name} onChange={handleChange} />
                                        </div>
                                        <div className="input-group">
                                            <label><FiUser style={{ marginRight: 4 }} /> Last Name</label>
                                            <input className="input-field" name="last_name" placeholder="Doe"
                                                value={formData.last_name} onChange={handleChange} />
                                        </div>
                                        <div className="input-group full-width">
                                            <label><FiMail style={{ marginRight: 4 }} /> Email *</label>
                                            <input className="input-field" name="email" type="email" required
                                                placeholder="john@example.com"
                                                value={formData.email} onChange={handleChange} />
                                        </div>
                                        <div className="input-group full-width">
                                            <label><FiPhone style={{ marginRight: 4 }} /> Phone</label>
                                            <input className="input-field" name="phone" type="tel"
                                                placeholder="+1 (555) 000-0000"
                                                value={formData.phone} onChange={handleChange} />
                                        </div>
                                    </>
                                )}
                                <div className="input-group full-width">
                                    <label><FiUser style={{ marginRight: 4 }} /> Username *</label>
                                    <input className="input-field" name="username" required
                                        placeholder="Enter your username"
                                        value={formData.username} onChange={handleChange}
                                        autoComplete="username" id="login-username"
                                    />
                                </div>
                                <div className={`input-group ${isRegister ? '' : 'full-width'}`}>
                                    <label><FiLock style={{ marginRight: 4 }} /> Password *</label>
                                    <div style={{ position: 'relative' }}>
                                        <input className="input-field" name="password"
                                            type={showPassword ? 'text' : 'password'} required
                                            minLength={isRegister ? 8 : undefined}
                                            placeholder="••••••••"
                                            value={formData.password} onChange={handleChange}
                                            style={{ width: '100%', paddingRight: 44 }}
                                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                                            id="login-password"
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                                background: 'none', border: 'none', color: 'var(--text-muted)',
                                                cursor: 'pointer', fontSize: '1rem',
                                            }}>
                                            {showPassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
                                </div>
                                {isRegister && (
                                    <div className="input-group">
                                        <label><FiLock style={{ marginRight: 4 }} /> Confirm Password *</label>
                                        <input className="input-field" name="password2" type="password" required
                                            placeholder="••••••••"
                                            value={formData.password2} onChange={handleChange}
                                            autoComplete="new-password" />
                                    </div>
                                )}
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg"
                                style={{ width: '100%', justifyContent: 'center', marginTop: 24 }}
                                disabled={loading} id="login-submit-btn"
                            >
                                {loading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className="spinner" style={{ width: 18, height: 18, margin: 0, borderWidth: 2 }} />
                                        Please wait...
                                    </span>
                                ) : (
                                    isRegister ? '🚀 Create Account' : '🔐 Sign In'
                                )}
                            </button>
                        </form>

                        {/* Toggle */}
                        <div style={{ textAlign: 'center', marginTop: 24 }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                                <button onClick={() => { setIsRegister(!isRegister); setError(''); }}
                                    style={{
                                        background: 'var(--accent-gradient)',
                                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                        border: 'none', fontWeight: 700, cursor: 'pointer',
                                    }}>
                                    {isRegister ? 'Sign In' : 'Create Account'}
                                </button>
                            </p>
                        </div>

                        {/* Demo note */}
                        <div style={{
                            marginTop: 24, padding: 16,
                            background: 'var(--accent-gradient-subtle)',
                            borderRadius: 12, border: '1px solid rgba(240,160,80,0.1)',
                            textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)',
                        }}>
                            <p style={{ fontWeight: 600, color: 'var(--accent-light)', marginBottom: 4 }}>🔑 Demo Credentials</p>
                            <p><strong>Admin:</strong> admin / admin123 &nbsp;|&nbsp; <strong>Customer:</strong> customer / customer123</p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
