import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/api';
import { FiLock, FiArrowLeft } from 'react-icons/fi';

export default function CheckoutPage() {
    const { cartItems, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orderType, setOrderType] = useState('delivery');
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [formData, setFormData] = useState({
        guest_name: '', guest_email: '', guest_phone: '',
        delivery_address: '', table_number: '', special_instructions: '',
    });
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(null);

    // Pre-fill from user data
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                guest_name: user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : prev.guest_name,
                guest_email: user.email || prev.guest_email,
            }));
        }
    }, [user]);

    const subtotal = cartTotal;
    const tax = subtotal * 0.08;
    const deliveryFee = orderType === 'delivery' ? 3.99 : 0;
    const total = subtotal + tax + deliveryFee;

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        setLoading(true);
        try {
            const orderData = {
                order_type: orderType,
                payment_method: paymentMethod,
                ...formData,
                table_number: formData.table_number ? parseInt(formData.table_number) : null,
                items: cartItems.map(item => ({
                    menu_item_id: item.id,
                    quantity: item.quantity,
                })),
            };
            const res = await createOrder(orderData);
            setOrderSuccess(res.data);
            clearCart();
        } catch (err) {
            alert('Failed to place order. Please try again.');
        }
        setLoading(false);
    };

    // ===== Not logged in =====
    if (!user) {
        return (
            <>
                <div className="page-header">
                    <h1>Checkout</h1>
                </div>
                <section className="section" style={{ paddingTop: 0, textAlign: 'center' }}>
                    <div className="container" style={{ maxWidth: 500 }}>
                        <div style={{
                            background: 'var(--bg-card)', backdropFilter: 'blur(16px)',
                            border: '1px solid var(--border-glass)', borderRadius: 28, padding: 48,
                        }}>
                            <div style={{ fontSize: '3.5rem', marginBottom: 20 }}>🔐</div>
                            <h2 style={{ color: 'var(--text-white)', marginBottom: 12, fontSize: '1.4rem' }}>
                                Sign In Required
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: 28, lineHeight: 1.7 }}>
                                You need to create an account or sign in before placing an order.
                                This helps us track your orders and provide personalized AI recommendations.
                            </p>
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <Link to="/login" className="btn btn-primary btn-lg">
                                    <FiLock /> Sign In / Register
                                </Link>
                                <Link to="/menu" className="btn btn-secondary">
                                    <FiArrowLeft /> Back to Menu
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </>
        );
    }

    // ===== Order success =====
    if (orderSuccess) {
        return (
            <>
                <div className="page-header">
                    <h1>Order Placed!</h1>
                </div>
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container" style={{ maxWidth: 600, textAlign: 'center' }}>
                        <div style={{
                            background: 'var(--bg-card)', backdropFilter: 'blur(16px)',
                            border: '1px solid var(--border-glass)', borderRadius: 28, padding: 48,
                        }}>
                            <div style={{ fontSize: '4rem', marginBottom: 20 }}>✅</div>
                            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-white)', marginBottom: 12 }}>
                                Thank you for your order!
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                                Order ID: <strong style={{
                                    background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent', fontWeight: 700,
                                }}>
                                    {String(orderSuccess.order_id).slice(0, 8).toUpperCase()}
                                </strong>
                            </p>
                            <div style={{
                                padding: 20, background: 'var(--accent-gradient-subtle)',
                                borderRadius: 16, border: '1px solid rgba(240,160,80,0.1)', marginBottom: 28,
                            }}>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    🕐 Estimated time: <strong style={{ color: 'var(--accent)' }}>
                                        {orderSuccess.estimated_time || 30} minutes
                                    </strong>
                                </p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                                    💰 Total: <strong style={{ color: 'var(--accent)' }}>
                                        ${parseFloat(orderSuccess.total_amount || total).toFixed(2)}
                                    </strong>
                                </p>
                            </div>
                            {orderSuccess.ai_suggestion && (
                                <div style={{
                                    padding: 14, borderRadius: 12, marginBottom: 20,
                                    background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.12)',
                                    fontSize: '0.85rem', color: 'var(--info)',
                                }}>
                                    🤖 {orderSuccess.ai_suggestion}
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <Link to={`/order-tracking?id=${orderSuccess.order_id}`} className="btn btn-primary">
                                    Track Order
                                </Link>
                                <Link to="/menu" className="btn btn-secondary">
                                    Order More
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </>
        );
    }

    // ===== Empty cart =====
    if (cartItems.length === 0) {
        return (
            <>
                <div className="page-header"><h1>Checkout</h1></div>
                <section className="section" style={{ paddingTop: 0, textAlign: 'center' }}>
                    <div className="container">
                        <p style={{ fontSize: '3rem', marginBottom: 16 }}>🛒</p>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your cart is empty</p>
                        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
                    </div>
                </section>
            </>
        );
    }

    // ===== Checkout Form =====
    return (
        <>
            <div className="page-header">
                <h1>Checkout</h1>
                <p>Complete your order, {user?.first_name || user?.username}!</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <form onSubmit={handleSubmit}>
                        <div className="checkout-layout">
                            <div className="checkout-form-section">
                                {/* Order Type */}
                                <div className="checkout-section">
                                    <h3>🍽️ Order Type</h3>
                                    <div className="order-type-options">
                                        {[
                                            { value: 'delivery', icon: '🚗', label: 'Delivery' },
                                            { value: 'takeaway', icon: '🥡', label: 'Takeaway' },
                                            { value: 'dine_in', icon: '🍽️', label: 'Dine In' },
                                        ].map(opt => (
                                            <div key={opt.value}
                                                className={`order-type-option ${orderType === opt.value ? 'selected' : ''}`}
                                                onClick={() => setOrderType(opt.value)}>
                                                <div className="option-icon">{opt.icon}</div>
                                                <div className="option-label">{opt.label}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Contact Info */}
                                <div className="checkout-section">
                                    <h3>📋 Contact Information</h3>
                                    <div className="form-grid">
                                        <div className="input-group">
                                            <label>Name *</label>
                                            <input className="input-field" name="guest_name" required
                                                value={formData.guest_name} onChange={handleChange} placeholder="Your name" />
                                        </div>
                                        <div className="input-group">
                                            <label>Phone *</label>
                                            <input className="input-field" name="guest_phone" required type="tel"
                                                value={formData.guest_phone} onChange={handleChange} placeholder="+1 (555) 000-0000" />
                                        </div>
                                        <div className="input-group full-width">
                                            <label>Email</label>
                                            <input className="input-field" name="guest_email" type="email"
                                                value={formData.guest_email} onChange={handleChange} placeholder="email@example.com" />
                                        </div>
                                    </div>
                                </div>

                                {/* Delivery Address */}
                                {orderType === 'delivery' && (
                                    <div className="checkout-section">
                                        <h3>📍 Delivery Address</h3>
                                        <div className="input-group">
                                            <textarea className="input-field" name="delivery_address" rows={3} required
                                                value={formData.delivery_address} onChange={handleChange}
                                                placeholder="Enter your full delivery address..." />
                                        </div>
                                    </div>
                                )}

                                {orderType === 'dine_in' && (
                                    <div className="checkout-section">
                                        <h3>🪑 Table Number</h3>
                                        <div className="input-group">
                                            <input className="input-field" name="table_number" type="number"
                                                value={formData.table_number} onChange={handleChange}
                                                placeholder="Table number (optional — AI will assign)" />
                                        </div>
                                    </div>
                                )}

                                {/* Payment */}
                                <div className="checkout-section">
                                    <h3>💳 Payment Method</h3>
                                    <div className="order-type-options" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                                        {[
                                            { value: 'card', icon: '💳', label: 'Credit Card' },
                                            { value: 'cash', icon: '💵', label: 'Cash' },
                                            { value: 'digital', icon: '📱', label: 'Digital Wallet' },
                                            { value: 'online', icon: '🌐', label: 'Online Banking' },
                                        ].map(opt => (
                                            <div key={opt.value}
                                                className={`order-type-option ${paymentMethod === opt.value ? 'selected' : ''}`}
                                                onClick={() => setPaymentMethod(opt.value)}>
                                                <div className="option-icon">{opt.icon}</div>
                                                <div className="option-label">{opt.label}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Special Instructions */}
                                <div className="checkout-section">
                                    <h3>📝 Special Instructions</h3>
                                    <textarea className="input-field" name="special_instructions" rows={3}
                                        value={formData.special_instructions} onChange={handleChange}
                                        placeholder="Any special requests, dietary notes, or delivery instructions..." />
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="checkout-order-summary">
                                <div className="checkout-section">
                                    <h3>🛒 Order Summary</h3>
                                    {cartItems.map(item => (
                                        <div key={item.id} className="checkout-item">
                                            <div className="checkout-item-info">
                                                <span className="checkout-item-qty">{item.quantity}x</span>
                                                <span className="checkout-item-name">{item.name}</span>
                                            </div>
                                            <span className="checkout-item-price">
                                                ${(parseFloat(item.discount_price || item.price) * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="checkout-section">
                                    <div className="cart-summary">
                                        <div className="cart-summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                                        <div className="cart-summary-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                                        {orderType === 'delivery' && (
                                            <div className="cart-summary-row"><span>Delivery Fee</span><span>${deliveryFee.toFixed(2)}</span></div>
                                        )}
                                        <div className="cart-summary-row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
                                    </div>
                                    <button type="submit" className="btn btn-primary btn-lg"
                                        style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                                        {loading ? 'Placing Order...' : `🛒 Place Order — $${total.toFixed(2)}`}
                                    </button>

                                    <div style={{
                                        marginTop: 16, padding: 12, borderRadius: 10,
                                        background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.1)',
                                        fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center',
                                    }}>
                                        🔒 Your payment is secured with 256-bit encryption
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}
