import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiPackage, FiCheck, FiClock } from 'react-icons/fi';
import { trackOrder } from '../services/api';

const ORDER_STEPS = [
    { key: 'pending', icon: '📋', label: 'Order Placed', desc: 'Your order has been received' },
    { key: 'confirmed', icon: '✅', label: 'Confirmed', desc: 'Restaurant confirmed your order' },
    { key: 'preparing', icon: '👨‍🍳', label: 'Preparing', desc: 'Chef is preparing your food' },
    { key: 'ready', icon: '🔔', label: 'Ready', desc: 'Your order is ready' },
    { key: 'out_for_delivery', icon: '🚗', label: 'Out for Delivery', desc: 'Your food is on its way' },
    { key: 'delivered', icon: '📦', label: 'Delivered', desc: 'Enjoy your meal!' },
];

export default function OrderTrackingPage() {
    const [searchParams] = useSearchParams();
    const [orderId, setOrderId] = useState(searchParams.get('id') || '');
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleTrack = async (e) => {
        e.preventDefault();
        if (!orderId.trim()) return;
        setLoading(true);
        setError('');
        try {
            const res = await trackOrder(orderId.trim());
            setOrderData(res.data);
        } catch (err) {
            setError('Order not found. Please check your order ID.');
            setOrderData(null);
        }
        setLoading(false);
    };

    const getStepStatus = (stepKey) => {
        if (!orderData) return '';
        const statusOrder = ORDER_STEPS.map(s => s.key);
        const currentIdx = statusOrder.indexOf(orderData.status);
        const stepIdx = statusOrder.indexOf(stepKey);
        if (stepIdx < currentIdx) return 'completed';
        if (stepIdx === currentIdx) return 'active';
        return '';
    };

    return (
        <>
            <div className="page-header">
                <h1>Track Your <span style={{ color: 'var(--accent)' }}>Order</span></h1>
                <p>Real-time order tracking</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <form onSubmit={handleTrack} style={{
                        display: 'flex', gap: 12, maxWidth: 500, margin: '0 auto 40px',
                    }}>
                        <input
                            className="input-field"
                            placeholder="Enter your Order ID..."
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value)}
                            style={{ flex: 1 }}
                            id="order-tracking-input"
                        />
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? '...' : <><FiSearch /> Track</>}
                        </button>
                    </form>

                    {error && (
                        <div style={{
                            maxWidth: 500, margin: '0 auto 24px', padding: '12px 16px',
                            background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)',
                            borderRadius: 10, color: 'var(--danger)', textAlign: 'center',
                        }}>
                            {error}
                        </div>
                    )}

                    {orderData && (
                        <div className="order-tracker">
                            <div style={{
                                textAlign: 'center', marginBottom: 40,
                                padding: 24, background: 'var(--bg-card)',
                                border: '1px solid var(--border)', borderRadius: 16,
                            }}>
                                <h3 style={{ color: 'var(--text-white)', marginBottom: 8 }}>
                                    Order #{String(orderData.order_id).slice(0, 8).toUpperCase()}
                                </h3>
                                <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        <FiClock style={{ marginRight: 4 }} />
                                        Est. {orderData.estimated_time} min
                                    </span>
                                    <span style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 600 }}>
                                        {orderData.status_display}
                                    </span>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        💰 ${parseFloat(orderData.total_amount).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <div className="tracking-steps">
                                {ORDER_STEPS.map((step) => {
                                    const status = getStepStatus(step.key);
                                    return (
                                        <div key={step.key} className={`tracking-step ${status}`}>
                                            <div className="tracking-step-icon">{step.icon}</div>
                                            <div className="tracking-step-info">
                                                <h4>{step.label}</h4>
                                                <p>{step.desc}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {!orderData && !error && (
                        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
                            <FiPackage style={{ fontSize: '3rem', marginBottom: 16 }} />
                            <p>Enter your order ID above to track your order</p>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
