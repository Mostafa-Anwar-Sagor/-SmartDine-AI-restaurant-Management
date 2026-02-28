import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FiStar, FiClock, FiPlus, FiZap, FiCheck, FiLock } from 'react-icons/fi';

const FOOD_EMOJIS = {
    'Appetizers': '🥗', 'Main Course': '🍖', 'Seafood': '🦐',
    'Pizza & Pasta': '🍕', 'Burgers & Sandwiches': '🍔', 'Salads': '🥬',
    'Desserts': '🍰', 'Beverages': '🍹',
};

const CATEGORY_SLUGS = {
    'Appetizers': 'appetizers', 'Main Course': 'main-course', 'Seafood': 'seafood',
    'Pizza & Pasta': 'pizza-pasta', 'Burgers & Sandwiches': 'burgers-sandwiches',
    'Salads': 'salads', 'Desserts': 'desserts', 'Beverages': 'beverages',
};

export default function MenuCard({ item, aiReasons }) {
    const { addToCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [added, setAdded] = useState(false);
    const [showLoginHint, setShowLoginHint] = useState(false);

    const handleAddToCart = () => {
        if (!user) {
            setShowLoginHint(true);
            setTimeout(() => setShowLoginHint(false), 3000);
            return;
        }
        addToCart({
            id: item.id,
            name: item.name,
            price: item.price,
            discount_price: item.discount_price,
            category_name: item.category_name,
            category_slug: CATEGORY_SLUGS[item.category_name] || '',
        });
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
    };

    return (
        <div className="menu-card" id={`menu-card-${item.id}`}>
            <div className="menu-card-image">
                <span className="food-emoji">{FOOD_EMOJIS[item.category_name] || '🍽️'}</span>
                <div className="menu-card-badges">
                    {item.is_bestseller && <span className="badge badge-accent">🔥 Bestseller</span>}
                    {item.is_new && <span className="badge badge-success">✨ New</span>}
                    {item.is_featured && <span className="badge badge-warning">⭐ Featured</span>}
                    {item.discount_price && (
                        <span className="badge badge-danger">-{item.discount_percentage}%</span>
                    )}
                    {item.is_vegetarian && <span className="badge badge-success">🌱 Veg</span>}
                    {item.is_vegan && <span className="badge badge-success">🌿 Vegan</span>}
                </div>
            </div>

            <div className="menu-card-body">
                <div className="menu-card-category">{item.category_name}</div>
                <h3 className="menu-card-name">{item.name}</h3>
                <p className="menu-card-desc">{item.description}</p>

                <div className="menu-card-meta">
                    {item.avg_rating > 0 && (
                        <span>
                            <FiStar style={{ color: 'var(--warning)' }} />
                            {item.avg_rating.toFixed(1)} ({item.total_reviews})
                        </span>
                    )}
                    <span><FiClock /> {item.preparation_time} min</span>
                    {item.calories && <span>🔥 {item.calories} cal</span>}
                    {item.spice_level && item.spice_level !== 'none' && (
                        <span>🌶️ {item.spice_level}</span>
                    )}
                </div>

                {aiReasons && aiReasons.length > 0 && (
                    <div className="recommendation-reason">
                        <FiZap style={{ marginRight: 4 }} />
                        {aiReasons[0]}
                    </div>
                )}

                <div className="menu-card-footer">
                    <div className="menu-card-price">
                        <span className="price-current">
                            ${parseFloat(item.discount_price || item.price).toFixed(2)}
                        </span>
                        {item.discount_price && (
                            <span className="price-original">${parseFloat(item.price).toFixed(2)}</span>
                        )}
                    </div>
                    <button
                        className="add-to-cart-btn"
                        onClick={handleAddToCart}
                        title={user ? 'Add to Cart' : 'Sign in to order'}
                        style={added ? { background: 'var(--success)', boxShadow: '0 2px 12px rgba(52,211,153,0.3)' } : {}}
                    >
                        {added ? <FiCheck /> : (user ? <FiPlus /> : <FiLock />)}
                    </button>
                </div>

                {/* Login hint tooltip */}
                {showLoginHint && (
                    <div style={{
                        position: 'absolute', bottom: 16, right: 16, left: 16,
                        padding: '10px 16px', borderRadius: 12,
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-accent)',
                        fontSize: '0.8rem', color: 'var(--accent-light)',
                        textAlign: 'center', animation: 'fadeInUp 0.3s ease',
                        zIndex: 5, backdropFilter: 'blur(12px)',
                    }}>
                        <FiLock style={{ marginRight: 6 }} />
                        <span onClick={() => navigate('/login')} style={{ cursor: 'pointer', textDecoration: 'underline', fontWeight: 600 }}>
                            Sign in
                        </span>{' '}to add items to your cart
                    </div>
                )}
            </div>
        </div>
    );
}
