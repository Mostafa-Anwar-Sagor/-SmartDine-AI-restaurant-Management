import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiZap } from 'react-icons/fi';
import MenuCard from '../components/MenuCard';
import { getCategories, getMenuItems, smartSearch } from '../services/api';

export default function MenuPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [categories, setCategories] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('popular');
    const [filters, setFilters] = useState({
        vegetarian: false, vegan: false, gluten_free: false,
    });
    const [aiSearchResults, setAiSearchResults] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        loadItems();
    }, [activeCategory, sortBy, filters]);

    const loadCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data);
        } catch (err) {
            console.log('Could not load categories');
        }
    };

    const loadItems = async () => {
        setLoading(true);
        setAiSearchResults(null);
        try {
            const params = { sort: sortBy };
            if (activeCategory !== 'all') params.category = activeCategory;
            if (filters.vegetarian) params.vegetarian = true;
            if (filters.vegan) params.vegan = true;
            if (filters.gluten_free) params.gluten_free = true;

            const res = await getMenuItems(params);
            setItems(res.data.results || res.data);
        } catch (err) {
            console.log('Could not load items');
        }
        setLoading(false);
    };

    const handleAISearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            loadItems();
            return;
        }
        setLoading(true);
        try {
            const res = await smartSearch(searchQuery);
            setAiSearchResults(res.data);
            setItems(res.data.results || []);
        } catch (err) {
            console.log('AI search failed, falling back');
            loadItems();
        }
        setLoading(false);
    };

    const handleCategoryClick = (slug) => {
        setActiveCategory(slug);
        if (slug === 'all') {
            setSearchParams({});
        } else {
            setSearchParams({ category: slug });
        }
    };

    return (
        <>
            <div className="page-header">
                <h1>Our <span style={{ color: 'var(--accent)' }}>Menu</span></h1>
                <p>Discover our AI-curated collection of gourmet dishes</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    {/* AI Search Bar */}
                    <form onSubmit={handleAISearch} style={{
                        display: 'flex', gap: 12, maxWidth: 600, margin: '0 auto 40px',
                    }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <FiSearch style={{
                                position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                                color: 'var(--text-muted)', fontSize: '1.1rem',
                            }} />
                            <input
                                type="text"
                                className="input-field"
                                placeholder='Try: "spicy vegetarian", "healthy low calorie", "budget-friendly"...'
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: 44, width: '100%' }}
                                id="ai-search-input"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary">
                            <FiZap /> AI Search
                        </button>
                    </form>

                    {aiSearchResults && (
                        <div style={{
                            textAlign: 'center', marginBottom: 24,
                            padding: '12px 20px', background: 'rgba(212,165,116,0.08)',
                            borderRadius: 12, border: '1px solid rgba(212,165,116,0.15)',
                        }}>
                            <span className="ai-badge" style={{ marginRight: 8 }}>
                                <FiZap /> AI Search
                            </span>
                            Found <strong>{aiSearchResults.results_count}</strong> results for "{aiSearchResults.query}"
                            {Object.keys(aiSearchResults.filters_applied || {}).length > 0 && (
                                <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
                                    | Filters: {Object.keys(aiSearchResults.filters_applied).join(', ')}
                                </span>
                            )}
                            <button
                                onClick={() => { setAiSearchResults(null); setSearchQuery(''); loadItems(); }}
                                style={{
                                    marginLeft: 12, color: 'var(--accent)', background: 'none',
                                    border: 'none', cursor: 'pointer', fontWeight: 600,
                                }}
                            >
                                Clear ✕
                            </button>
                        </div>
                    )}

                    {/* Category Tabs */}
                    <div className="category-tabs" id="category-tabs">
                        <button
                            className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
                            onClick={() => handleCategoryClick('all')}
                        >
                            <span className="tab-icon">🍽️</span> All
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                className={`category-tab ${activeCategory === cat.slug ? 'active' : ''}`}
                                onClick={() => handleCategoryClick(cat.slug)}
                            >
                                <span className="tab-icon">{cat.icon}</span> {cat.name}
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    ({cat.items_count})
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Filters Row */}
                    <div style={{
                        display: 'flex', gap: 12, justifyContent: 'space-between',
                        alignItems: 'center', marginBottom: 32, flexWrap: 'wrap',
                    }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {[
                                { key: 'vegetarian', label: '🌱 Vegetarian' },
                                { key: 'vegan', label: '🌿 Vegan' },
                                { key: 'gluten_free', label: '🌾 Gluten-Free' },
                            ].map(f => (
                                <button
                                    key={f.key}
                                    className={`category-tab ${filters[f.key] ? 'active' : ''}`}
                                    onClick={() => setFilters(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                                    style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="input-field"
                            style={{ width: 'auto', padding: '8px 16px', fontSize: '0.85rem' }}
                            id="sort-select"
                        >
                            <option value="popular">Most Popular</option>
                            <option value="rating">Highest Rated</option>
                            <option value="price_low">Price: Low to High</option>
                            <option value="price_high">Price: High to Low</option>
                            <option value="newest">Newest First</option>
                        </select>
                    </div>

                    {/* Menu Grid */}
                    {loading ? (
                        <div className="spinner" />
                    ) : items.length > 0 ? (
                        <div className="menu-grid">
                            {items.map(item => (
                                <MenuCard key={item.id} item={item} />
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
                            <p style={{ fontSize: '2rem', marginBottom: 12 }}>😔</p>
                            <p>No dishes found matching your criteria.</p>
                            <button
                                onClick={() => { setActiveCategory('all'); setFilters({ vegetarian: false, vegan: false, gluten_free: false }); setSearchQuery(''); }}
                                className="btn btn-ghost" style={{ marginTop: 16 }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
