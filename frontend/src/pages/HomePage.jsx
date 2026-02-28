import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiZap, FiClock, FiStar, FiShield, FiSmartphone, FiTruck, FiCpu, FiSearch, FiHeart } from 'react-icons/fi';
import MenuCard from '../components/MenuCard';
import { getFeaturedItems, getRecommendations } from '../services/api';

export default function HomePage() {
    const [featuredItems, setFeaturedItems] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [featuredRes, recsRes] = await Promise.all([
                getFeaturedItems().catch(() => ({ data: [] })),
                getRecommendations().catch(() => ({ data: { recommendations: [] } })),
            ]);
            setFeaturedItems(featuredRes.data?.results || featuredRes.data || []);
            setRecommendations(recsRes.data?.recommendations || []);
        } catch (err) { console.log('Loading data'); }
    };

    const particles = Array.from({ length: 30 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        duration: `${10 + Math.random() * 18}s`,
        delay: `${Math.random() * 12}s`,
        size: `${2 + Math.random() * 5}px`,
        type: ['amber', 'pink', 'blue'][Math.floor(Math.random() * 3)],
    }));

    return (
        <>
            {/* ===== Hero Section ===== */}
            <section className="hero" id="hero-section">
                <div className="hero-bg">
                    <div className="hero-particles">
                        {particles.map((p, i) => (
                            <div key={i} className={`particle ${p.type}`}
                                style={{
                                    left: p.left, width: p.size, height: p.size,
                                    animationDuration: p.duration, animationDelay: p.delay
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="container">
                    <div className="hero-content">
                        <div className="hero-badge">
                            <FiZap /> AI-Powered Dining Experience
                        </div>
                        <h1 className="hero-title">
                            <span className="white-text">Where </span>
                            <span className="accent">Culinary Art</span>
                            <br />
                            <span className="white-text">Meets </span>
                            <span className="accent">Artificial Intelligence</span>
                        </h1>
                        <p className="hero-description">
                            Experience the future of dining with personalized AI recommendations,
                            real-time order tracking, smart reservations, and a menu crafted
                            for your unique taste preferences.
                        </p>
                        <div className="hero-actions">
                            <Link to="/menu" className="btn btn-primary btn-lg">
                                Explore Menu <FiArrowRight />
                            </Link>
                            <Link to="/reservations" className="btn btn-secondary btn-lg">
                                Reserve a Table
                            </Link>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <div className="hero-stat-number">24+</div>
                                <div className="hero-stat-label">Gourmet Dishes</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-number">4.8⭐</div>
                                <div className="hero-stat-label">Average Rating</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-number">15K+</div>
                                <div className="hero-stat-label">Happy Customers</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-number">AI</div>
                                <div className="hero-stat-label">Powered Service</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== AI Features Section ===== */}
            <section className="section" id="features-section">
                <div className="container">
                    <div className="section-header">
                        <div className="section-label">🤖 Powered by AI</div>
                        <h2 className="section-title">Intelligent Dining Features</h2>
                        <p className="section-subtitle">
                            Cutting-edge AI technology enhances every aspect of your dining experience
                        </p>
                    </div>

                    <div className="features-grid">
                        {[
                            { icon: '🧠', title: 'AI Menu Recommendations', desc: 'Our AI analyzes your preferences, dietary needs, time of day, and past orders to suggest dishes you\'ll absolutely love.' },
                            { icon: '💬', title: 'Smart AI Chatbot', desc: 'Chat with our AI concierge 24/7 — ask about allergens, get pairing suggestions, make reservations, or track orders.' },
                            { icon: '🔍', title: 'Natural Language Search', desc: 'Search our menu naturally — try "spicy vegan under $15" or "high protein dinner" and our AI understands instantly.' },
                            { icon: '📊', title: 'Sentiment Analysis', desc: 'AI analyzes customer reviews in real-time, helping us continuously improve dishes based on your feedback.' },
                            { icon: '🪑', title: 'AI Table Assignment', desc: 'Smart table allocation considers party size, occasion, and seating preference to find your perfect spot.' },
                            { icon: '⚡', title: 'Smart Order Tracking', desc: 'Real-time order updates from kitchen to table with AI-powered estimated delivery times.' },
                            { icon: <FiTruck />, title: 'Fast Delivery', desc: 'Choose dine-in, takeaway, or delivery. Our smart routing ensures your food arrives fresh and hot.' },
                            { icon: <FiShield />, title: 'Secure & Private', desc: 'Bank-grade security with JWT authentication. Your data and payment info are always protected.' },
                            { icon: <FiSmartphone />, title: 'Mobile Responsive', desc: 'Perfect experience on any device — phone, tablet, laptop, or desktop. Fully adaptive design.' },
                        ].map((feature, i) => (
                            <div className="feature-card" key={i} style={{ animationDelay: `${i * 0.05}s` }}>
                                <div className="feature-icon">
                                    {typeof feature.icon === 'string' ? feature.icon : feature.icon}
                                </div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-desc">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== AI Recommendations Section ===== */}
            {recommendations.length > 0 && (
                <section className="section ai-recommendations" id="ai-recommendations">
                    <div className="container">
                        <div className="section-header">
                            <div className="section-label">
                                <FiCpu /> AI-Curated For You
                            </div>
                            <h2 className="section-title">Smart Recommendations</h2>
                            <p className="section-subtitle">
                                Our AI analyzes ratings, popularity, dietary preferences, and time of day to
                                suggest dishes perfectly suited for you
                            </p>
                        </div>
                        <div className="menu-grid">
                            {recommendations.slice(0, 6).map(item => (
                                <MenuCard key={item.id} item={item} aiReasons={item.ai_reasons} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ===== Featured Menu Section ===== */}
            {featuredItems.length > 0 && (
                <section className="section" id="featured-menu">
                    <div className="container">
                        <div className="section-header">
                            <div className="section-label">👨‍🍳 Chef's Selection</div>
                            <h2 className="section-title">Featured Dishes</h2>
                            <p className="section-subtitle">
                                Hand-picked by our head chef — the finest creations on our menu
                            </p>
                        </div>
                        <div className="menu-grid">
                            {featuredItems.slice(0, 6).map(item => (
                                <MenuCard key={item.id} item={item} />
                            ))}
                        </div>
                        <div style={{ textAlign: 'center', marginTop: 48 }}>
                            <Link to="/menu" className="btn btn-secondary btn-lg">
                                View Full Menu <FiArrowRight />
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* ===== CTA Section ===== */}
            <section className="section" style={{ textAlign: 'center' }}>
                <div className="container">
                    <div style={{
                        background: 'var(--bg-card)', backdropFilter: 'blur(16px)',
                        border: '1px solid var(--border-glass)', borderRadius: '28px',
                        padding: 'clamp(40px, 6vw, 80px)',
                        position: 'relative', overflow: 'hidden',
                    }}>
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'radial-gradient(ellipse at center, rgba(240,160,80,0.06), rgba(255,126,179,0.03) 50%, transparent 70%)',
                            pointerEvents: 'none',
                        }} />
                        <div style={{ position: 'relative' }}>
                            <div className="ai-badge" style={{ marginBottom: 20, display: 'inline-flex' }}>
                                <FiHeart /> Loved by 15,000+ guests
                            </div>
                            <h2 className="section-title" style={{ marginBottom: 16 }}>
                                Ready for an Extraordinary Meal?
                            </h2>
                            <p className="section-subtitle" style={{ marginBottom: 36 }}>
                                Create your free account and let our AI craft the perfect dining experience for you
                            </p>
                            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <Link to="/reservations" className="btn btn-primary btn-lg">
                                    Reserve Now <FiArrowRight />
                                </Link>
                                <Link to="/login" className="btn btn-secondary btn-lg">
                                    Create Account
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
