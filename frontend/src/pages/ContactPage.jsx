import { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend, FiMessageCircle } from 'react-icons/fi';

export default function ContactPage() {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e) => { e.preventDefault(); setSubmitted(true); };

    return (
        <>
            <div className="page-header">
                <h1>Contact Us</h1>
                <p>We'd love to hear from you</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48,
                        maxWidth: 1000, margin: '0 auto',
                    }}>
                        {/* Contact Info */}
                        <div>
                            <h2 style={{
                                fontFamily: 'var(--font-display)', fontSize: '1.8rem',
                                marginBottom: 24,
                                background: 'linear-gradient(135deg, var(--text-white), var(--accent-light))',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                            }}>
                                Get in Touch
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 32 }}>
                                Have a question, feedback, or a special request? Our team is here to help.
                                You can also chat with our AI assistant anytime for instant answers.
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                {[
                                    { icon: <FiMapPin />, title: 'Address', info: '123 Culinary Avenue, Food District, City 10001' },
                                    { icon: <FiPhone />, title: 'Phone', info: '+1 (555) 123-4567' },
                                    { icon: <FiMail />, title: 'Email', info: 'hello@smartdine-ai.com' },
                                    { icon: <FiClock />, title: 'Hours', info: 'Mon-Fri: 11AM-10PM | Sat-Sun: 10AM-11PM' },
                                    { icon: <FiMessageCircle />, title: 'AI Chat', info: 'Available 24/7 — Click the chat icon ↗' },
                                ].map((item, i) => (
                                    <div key={i} style={{
                                        display: 'flex', gap: 16, alignItems: 'flex-start',
                                        padding: 20,
                                        background: 'var(--bg-card)', backdropFilter: 'blur(12px)',
                                        border: '1px solid var(--border-glass)', borderRadius: 16,
                                        transition: 'all 0.3s ease',
                                    }}>
                                        <div style={{
                                            width: 46, height: 46, borderRadius: 14,
                                            background: 'var(--accent-gradient-subtle)',
                                            border: '1px solid rgba(240,160,80,0.1)',
                                            color: 'var(--accent)', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center',
                                            flexShrink: 0, fontSize: '1.1rem',
                                        }}>
                                            {item.icon}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-white)', marginBottom: 4, fontSize: '0.92rem' }}>
                                                {item.title}
                                            </div>
                                            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                                {item.info}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div>
                            {submitted ? (
                                <div style={{
                                    textAlign: 'center', padding: 60,
                                    background: 'var(--bg-card)', backdropFilter: 'blur(16px)',
                                    border: '1px solid var(--border-glass)', borderRadius: 28,
                                }}>
                                    <div style={{ fontSize: '3.5rem', marginBottom: 20 }}>✅</div>
                                    <h3 style={{ color: 'var(--text-white)', marginBottom: 8, fontSize: '1.3rem' }}>Message Sent!</h3>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                                        We'll get back to you within 24 hours
                                    </p>
                                    <button onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                                        className="btn btn-secondary" style={{ marginTop: 8 }}>
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <div className="reservation-form-container" style={{ maxWidth: '100%' }}>
                                    <form onSubmit={handleSubmit}>
                                        <div className="form-grid">
                                            <div className="input-group">
                                                <label>Your Name *</label>
                                                <input className="input-field" name="name" required placeholder="John Doe"
                                                    value={formData.name} onChange={handleChange} />
                                            </div>
                                            <div className="input-group">
                                                <label>Email *</label>
                                                <input className="input-field" name="email" type="email" required
                                                    placeholder="email@example.com"
                                                    value={formData.email} onChange={handleChange} />
                                            </div>
                                            <div className="input-group full-width">
                                                <label>Subject *</label>
                                                <input className="input-field" name="subject" required
                                                    placeholder="How can we help?"
                                                    value={formData.subject} onChange={handleChange} />
                                            </div>
                                            <div className="input-group full-width">
                                                <label>Message *</label>
                                                <textarea className="input-field" name="message" rows={6} required
                                                    placeholder="Tell us more about your inquiry..."
                                                    value={formData.message} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <button type="submit" className="btn btn-primary btn-lg"
                                            style={{ width: '100%', justifyContent: 'center', marginTop: 24 }}>
                                            <FiSend /> Send Message
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
