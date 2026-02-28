import { FiAward, FiHeart, FiUsers, FiCoffee, FiZap } from 'react-icons/fi';

export default function AboutPage() {
    return (
        <>
            <div className="page-header">
                <h1>About SmartDine AI</h1>
                <p>Where technology meets culinary perfection</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    {/* Story */}
                    <div style={{ maxWidth: 800, margin: '0 auto 80px', textAlign: 'center' }}>
                        <div className="section-label">✨ Our Story</div>
                        <h2 className="section-title" style={{ marginBottom: 24 }}>Redefining the Dining Experience</h2>
                        <p style={{ fontSize: '1.08rem', lineHeight: 1.85, color: 'var(--text-secondary)' }}>
                            SmartDine AI was born from a simple vision: what if technology could make dining
                            not just convenient, but truly magical? We combined world-class culinary expertise
                            with cutting-edge artificial intelligence to create an experience that anticipates
                            your desires, respects your dietary needs, and surprises you with flavors you never
                            knew you'd love.
                        </p>
                        <p style={{ fontSize: '1.08rem', lineHeight: 1.85, color: 'var(--text-secondary)', marginTop: 16 }}>
                            Our AI-powered platform learns from millions of dining preferences to offer
                            personalized recommendations, optimize service timing, and ensure every meal
                            is an extraordinary event. From our kitchen to your table, every detail is enhanced
                            by intelligent technology.
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="dashboard-grid" style={{ marginBottom: 80 }}>
                        {[
                            { icon: <FiCoffee />, value: '24+', label: 'Gourmet Dishes', color: 'var(--accent)' },
                            { icon: <FiUsers />, value: '15K+', label: 'Happy Customers', color: 'var(--info)' },
                            { icon: <FiAward />, value: '4.8⭐', label: 'Average Rating', color: 'var(--warning)' },
                            { icon: <FiHeart />, value: '98%', label: 'Satisfaction Rate', color: 'var(--success)' },
                        ].map((stat, i) => (
                            <div className="stat-card" key={i} style={{ textAlign: 'center' }}>
                                <div className="stat-card-icon" style={{
                                    margin: '0 auto 16px', background: `${stat.color}15`, color: stat.color,
                                }}>
                                    {stat.icon}
                                </div>
                                <div className="stat-card-value" style={{ color: stat.color }}>{stat.value}</div>
                                <div className="stat-card-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* AI Technology */}
                    <div style={{ marginBottom: 80 }}>
                        <div className="section-header">
                            <div className="section-label"><FiZap /> Our AI Technology</div>
                            <h2 className="section-title">How AI Enhances Your Experience</h2>
                        </div>
                        <div className="features-grid">
                            {[
                                { icon: '🧠', title: 'Machine Learning', desc: 'Our models learn from thousands of food preferences, ratings, and dietary patterns to create accurate taste profiles.' },
                                { icon: '🗣️', title: 'Natural Language Processing', desc: 'Our AI chatbot and smart search understand complex queries like "spicy vegan appetizer under $15" in natural language.' },
                                { icon: '📈', title: 'Predictive Analytics', desc: 'We forecast demand, optimize inventory, and predict peak hours to ensure the freshest ingredients and shortest wait times.' },
                                { icon: '💬', title: 'Sentiment Analysis', desc: 'Every review is analyzed by AI to extract sentiment, identify trends, and continuously improve our dishes.' },
                                { icon: '🎯', title: 'Personalization Engine', desc: 'Our recommendation engine considers your dietary restrictions, past orders, time of day, and seasonal availability.' },
                                { icon: '🔄', title: 'Continuous Learning', desc: 'The more you interact, the smarter our AI gets — constantly refining suggestions based on your evolving preferences.' },
                            ].map((v, i) => (
                                <div className="feature-card" key={i}>
                                    <div className="feature-icon">{v.icon}</div>
                                    <h3 className="feature-title">{v.title}</h3>
                                    <p className="feature-desc">{v.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Team */}
                    <div className="section-header">
                        <div className="section-label">👨‍🍳 Our Team</div>
                        <h2 className="section-title">Meet the Visionaries</h2>
                    </div>

                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: 24, maxWidth: 900, margin: '0 auto 80px',
                    }}>
                        {[
                            { name: 'Chef Marcus Rivera', role: 'Executive Chef', emoji: '👨‍🍳', desc: '20+ years of Michelin-star experience' },
                            { name: 'Dr. Sarah Chen', role: 'AI Lead', emoji: '🤖', desc: 'PhD in Machine Learning from MIT' },
                            { name: 'James O\'Brien', role: 'Head Sommelier', emoji: '🍷', desc: 'Master Sommelier with global expertise' },
                            { name: 'Aisha Patel', role: 'Pastry Chef', emoji: '🍰', desc: 'Award-winning dessert artisan' },
                        ].map((member, i) => (
                            <div key={i} className="card" style={{ padding: 32, textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 16 }}>{member.emoji}</div>
                                <h3 style={{ fontSize: '1.08rem', color: 'var(--text-white)', marginBottom: 4 }}>
                                    {member.name}
                                </h3>
                                <div style={{
                                    fontSize: '0.82rem', fontWeight: 700, marginBottom: 8,
                                    background: 'var(--accent-gradient)',
                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                }}>
                                    {member.role}
                                </div>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{member.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Values */}
                    <div>
                        <div className="section-header">
                            <div className="section-label">💎 Our Values</div>
                            <h2 className="section-title">What We Stand For</h2>
                        </div>
                        <div className="features-grid">
                            {[
                                { icon: '🌿', title: 'Sustainability', desc: 'We source ingredients locally and sustainably, minimizing our environmental footprint while maximizing quality.' },
                                { icon: '🔬', title: 'Innovation', desc: 'Constantly pushing the boundaries of what\'s possible at the intersection of food and technology.' },
                                { icon: '❤️', title: 'Passion', desc: 'Every dish is crafted with love, care, and an unwavering commitment to culinary excellence.' },
                            ].map((v, i) => (
                                <div className="feature-card" key={i}>
                                    <div className="feature-icon">{v.icon}</div>
                                    <h3 className="feature-title">{v.title}</h3>
                                    <p className="feature-desc">{v.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
