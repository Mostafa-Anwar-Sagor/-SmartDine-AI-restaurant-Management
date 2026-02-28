import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FiX, FiMinus, FiPlus, FiTrash2, FiLock } from 'react-icons/fi';

const FOOD_EMOJIS = {
    'appetizers': '🥗', 'main-course': '🍖', 'seafood': '🦐',
    'pizza-pasta': '🍕', 'burgers-sandwiches': '🍔', 'salads': '🥬',
    'desserts': '🍰', 'beverages': '🍹',
};

export default function CartSidebar() {
    const {
        cartItems, cartTotal, cartCount,
        isCartOpen, setIsCartOpen,
        updateQuantity, removeFromCart, clearCart
    } = useCart();
    const { user } = useAuth();

    const subtotal = cartTotal;
    const tax = subtotal * 0.08;
    const deliveryFee = subtotal > 0 ? 3.99 : 0;
    const total = subtotal + tax + deliveryFee;

    return (
        <>
            <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)} />
            <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`} id="cart-sidebar">
                <div className="cart-header">
                    <h3>🛒 Your Cart ({cartCount})</h3>
                    <button className="cart-close-btn" onClick={() => setIsCartOpen(false)}>
                        <FiX />
                    </button>
                </div>

                {cartItems.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon">🛒</div>
                        <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-white)', marginBottom: 8 }}>
                            Your cart is empty
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
                            Add some delicious items from our menu!
                        </p>
                        <Link to="/menu" className="btn btn-secondary btn-sm" onClick={() => setIsCartOpen(false)}>
                            Browse Menu
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {cartItems.map(item => (
                                <div key={item.id} className="cart-item">
                                    <div className="cart-item-image">
                                        {FOOD_EMOJIS[item.category_slug] || '🍽️'}
                                    </div>
                                    <div className="cart-item-info">
                                        <div className="cart-item-name">{item.name}</div>
                                        <div className="cart-item-price">
                                            ${(parseFloat(item.discount_price || item.price) * item.quantity).toFixed(2)}
                                        </div>
                                        <div className="cart-item-controls">
                                            <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                                                <FiMinus />
                                            </button>
                                            <span className="cart-item-qty">{item.quantity}</span>
                                            <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                                <FiPlus />
                                            </button>
                                            <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-footer">
                            <div className="cart-summary">
                                <div className="cart-summary-row">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="cart-summary-row">
                                    <span>Tax (8%)</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                                <div className="cart-summary-row">
                                    <span>Delivery Fee</span>
                                    <span>${deliveryFee.toFixed(2)}</span>
                                </div>
                                <div className="cart-summary-row total">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Auth-gated checkout */}
                            {user ? (
                                <Link
                                    to="/checkout"
                                    className="btn btn-primary btn-lg"
                                    style={{ width: '100%', justifyContent: 'center' }}
                                    onClick={() => setIsCartOpen(false)}
                                >
                                    Proceed to Checkout
                                </Link>
                            ) : (
                                <div className="auth-required-banner">
                                    <p><FiLock style={{ marginRight: 6 }} /> You need to sign in to place an order</p>
                                    <Link
                                        to="/login"
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center' }}
                                        onClick={() => setIsCartOpen(false)}
                                    >
                                        🔐 Sign In to Checkout
                                    </Link>
                                </div>
                            )}

                            <button
                                onClick={clearCart}
                                className="btn btn-ghost"
                                style={{ width: '100%', justifyContent: 'center', marginTop: 12, fontSize: '0.82rem' }}
                            >
                                <FiTrash2 /> Clear Cart
                            </button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
