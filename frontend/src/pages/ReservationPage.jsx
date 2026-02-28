import { useState } from 'react';
import { FiCalendar, FiClock, FiUsers, FiCheck, FiStar, FiMapPin } from 'react-icons/fi';
import { createReservation } from '../services/api';

const SEATING_OPTIONS = [
    { value: 'indoor', icon: '🏠', label: 'Indoor', desc: 'Climate-controlled dining' },
    { value: 'outdoor', icon: '🌿', label: 'Outdoor', desc: 'Garden patio seating' },
    { value: 'rooftop', icon: '🌅', label: 'Rooftop', desc: 'Sky-high city views' },
    { value: 'private', icon: '🔒', label: 'Private Room', desc: 'Exclusive dining space' },
    { value: 'bar', icon: '🍸', label: 'Bar Area', desc: 'Casual bar seating' },
];

export default function ReservationPage() {
    const [formData, setFormData] = useState({
        guest_name: '', guest_email: '', guest_phone: '',
        party_size: 2, date: '', time: '', special_requests: '',
        occasion: '', seating_preference: '',
    });
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await createReservation(formData);
            setSuccess(res.data);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create reservation. Please try again.');
        }
        setLoading(false);
    };

    const getTomorrowDate = () => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    };

    if (success) {
        const seatInfo = SEATING_OPTIONS.find(s => s.value === success.reservation.seating_preference);
        return (
            <>
                <div className="page-header">
                    <h1>Reservation <span style={{ color: 'var(--accent)' }}>Confirmed</span>!</h1>
                </div>
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <div style={{
                            maxWidth: 600, margin: '0 auto', textAlign: 'center',
                            background: 'var(--bg-card)', border: '1px solid var(--border)',
                            borderRadius: 24, padding: 48,
                        }}>
                            <div style={{ fontSize: '4rem', marginBottom: 24 }}>🎉</div>
                            <h2 style={{ fontSize: '1.5rem', marginBottom: 16, color: 'var(--text-white)' }}>
                                {success.message}
                            </h2>
                            {success.ai_suggestion && (
                                <div style={{
                                    padding: '12px 20px', background: 'rgba(212,165,116,0.08)',
                                    borderRadius: 12, border: '1px solid rgba(212,165,116,0.15)',
                                    marginBottom: 24, fontSize: '0.9rem', color: 'var(--accent-light)',
                                }}>
                                    🤖 AI Suggestion: {success.ai_suggestion}
                                </div>
                            )}
                            <div style={{
                                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
                                textAlign: 'left', marginTop: 24,
                            }}>
                                {[
                                    { icon: <FiUsers />, label: 'Party Size', value: `${success.reservation.party_size} Guests` },
                                    { icon: <FiCalendar />, label: 'Date', value: success.reservation.date },
                                    { icon: <FiClock />, label: 'Time', value: success.reservation.time },
                                    { icon: <FiCheck />, label: 'Status', value: success.reservation.status_display },
                                    ...(seatInfo ? [{ icon: <FiMapPin />, label: 'Seating', value: `${seatInfo.icon} ${seatInfo.label}` }] : []),
                                ].map((item, i) => (
                                    <div key={i} style={{
                                        padding: 16, background: 'rgba(255,255,255,0.03)',
                                        borderRadius: 12, border: '1px solid var(--border)',
                                    }}>
                                        <div style={{ color: 'var(--accent)', marginBottom: 4, fontSize: '1.2rem' }}>{item.icon}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
                                        <div style={{ fontWeight: 600, color: 'var(--text-white)' }}>{item.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1>Reserve a <span style={{ color: 'var(--accent)' }}>Table</span></h1>
                <p>AI-powered table selection for the perfect dining experience</p>
            </div>

            <section className="section reservation-section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="reservation-form-container">
                        <div style={{ textAlign: 'center', marginBottom: 32 }}>
                            <div className="ai-badge" style={{ marginBottom: 12 }}>
                                🤖 AI-Powered Table Assignment
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Choose your preferred seating and our AI will find the best table for you
                            </p>
                        </div>

                        {error && (
                            <div style={{
                                padding: '12px 16px', background: 'rgba(248,113,113,0.1)',
                                border: '1px solid rgba(248,113,113,0.2)',
                                borderRadius: 10, color: 'var(--danger)', marginBottom: 20, fontSize: '0.9rem',
                            }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {/* ===== Seating Preference Selector ===== */}
                            <div style={{ marginBottom: 28 }}>
                                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-white)', marginBottom: 12 }}>
                                    <FiMapPin style={{ marginRight: 6, verticalAlign: 'middle' }} />
                                    Choose Your Seating Area
                                </label>
                                <div style={{
                                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                                    gap: 10,
                                }}>
                                    {SEATING_OPTIONS.map(opt => {
                                        const isSelected = formData.seating_preference === opt.value;
                                        return (
                                            <button key={opt.value} type="button"
                                                onClick={() => setFormData(prev => ({
                                                    ...prev,
                                                    seating_preference: prev.seating_preference === opt.value ? '' : opt.value,
                                                }))}
                                                style={{
                                                    padding: '16px 10px', textAlign: 'center',
                                                    background: isSelected ? 'var(--accent-gradient-subtle)' : 'rgba(255,255,255,0.02)',
                                                    borderRadius: 14,
                                                    border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.25s ease',
                                                    transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                                                    boxShadow: isSelected ? '0 0 20px rgba(240,160,80,0.15)' : 'none',
                                                }}
                                            >
                                                <div style={{ fontSize: '1.6rem', marginBottom: 6 }}>{opt.icon}</div>
                                                <div style={{
                                                    fontWeight: 600, fontSize: '0.85rem',
                                                    color: isSelected ? 'var(--accent)' : 'var(--text-white)',
                                                }}>
                                                    {opt.label}
                                                </div>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                                    {opt.desc}
                                                </div>
                                                {isSelected && (
                                                    <div style={{
                                                        marginTop: 6, width: 20, height: 20, borderRadius: '50%',
                                                        background: 'var(--accent-gradient)', display: 'inline-flex',
                                                        alignItems: 'center', justifyContent: 'center',
                                                    }}>
                                                        <FiCheck style={{ color: '#0a0a0a', fontSize: '0.7rem' }} />
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                                {!formData.seating_preference && (
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6, textAlign: 'center' }}>
                                        Optional — our AI will assign the best available area if none selected
                                    </p>
                                )}
                            </div>

                            <div className="form-grid">
                                <div className="input-group">
                                    <label>Full Name *</label>
                                    <input
                                        className="input-field" name="guest_name" required
                                        placeholder="John Doe" value={formData.guest_name}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Phone *</label>
                                    <input
                                        className="input-field" name="guest_phone" required type="tel"
                                        placeholder="+1 (555) 000-0000" value={formData.guest_phone}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group full-width">
                                    <label>Email *</label>
                                    <input
                                        className="input-field" name="guest_email" required type="email"
                                        placeholder="john@example.com" value={formData.guest_email}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Date *</label>
                                    <input
                                        className="input-field" name="date" required type="date"
                                        min={getTomorrowDate()} value={formData.date}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Time *</label>
                                    <input
                                        className="input-field" name="time" required type="time"
                                        value={formData.time} onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Party Size *</label>
                                    <select
                                        className="input-field" name="party_size"
                                        value={formData.party_size} onChange={handleChange}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => (
                                            <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Occasion</label>
                                    <select
                                        className="input-field" name="occasion"
                                        value={formData.occasion} onChange={handleChange}
                                    >
                                        <option value="">None</option>
                                        <option value="birthday">🎂 Birthday</option>
                                        <option value="anniversary">💕 Anniversary</option>
                                        <option value="business">💼 Business Dinner</option>
                                        <option value="date">❤️ Date Night</option>
                                        <option value="family">👨‍👩‍👧‍👦 Family Gathering</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div className="input-group full-width">
                                    <label>Special Requests</label>
                                    <textarea
                                        className="input-field" name="special_requests" rows={3}
                                        placeholder="Any dietary requirements or special arrangements..."
                                        value={formData.special_requests} onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit" className="btn btn-primary btn-lg"
                                style={{ width: '100%', justifyContent: 'center', marginTop: 24 }}
                                disabled={loading}
                            >
                                {loading ? 'Reserving...' : '🪑 Reserve Table with AI'}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </>
    );
}
