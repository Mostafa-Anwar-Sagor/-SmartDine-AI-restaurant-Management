import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FiGrid, FiShoppingBag, FiCalendar, FiUsers, FiCoffee,
    FiTrendingUp, FiDollarSign, FiStar, FiEdit2, FiTrash2,
    FiPlus, FiCheck, FiX, FiClock, FiAlertCircle, FiEye,
    FiRefreshCw, FiSearch, FiChevronDown, FiPackage, FiZap,
} from 'react-icons/fi';
import {
    getDashboardStats, getOrders, updateOrderStatus, getReservations,
    adminUpdateReservation, adminGetMenuItems, adminCreateMenuItem,
    adminUpdateMenuItem, adminDeleteMenuItem, getCategories,
} from '../services/api';

const TABS = [
    { id: 'overview', label: 'Overview', icon: <FiGrid /> },
    { id: 'orders', label: 'Orders', icon: <FiShoppingBag /> },
    { id: 'menu', label: 'Menu', icon: <FiCoffee /> },
    { id: 'reservations', label: 'Reservations', icon: <FiCalendar /> },
    { id: 'customers', label: 'Customers', icon: <FiUsers /> },
];

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_COLORS = {
    pending: '#fb923c', confirmed: '#60a5fa', preparing: '#a78bfa',
    ready: '#34d399', out_for_delivery: '#818cf8', delivered: '#22c55e', cancelled: '#f87171',
    seated: '#60a5fa', completed: '#22c55e', no_show: '#f87171',
};

export default function DashboardPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [orders, setOrders] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        loadData();
    }, [user]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [statsRes, catRes] = await Promise.all([
                getDashboardStats(),
                getCategories(),
            ]);
            setStats(statsRes.data);
            setCategories(catRes.data?.results || catRes.data || []);
        } catch (e) { console.log('Stats load error', e); }
        setLoading(false);
    };

    // Lazy load tab data
    useEffect(() => {
        if (activeTab === 'orders') loadOrders();
        if (activeTab === 'menu') loadMenuItems();
        if (activeTab === 'reservations') loadReservations();
    }, [activeTab]);

    const loadOrders = async () => {
        try {
            const res = await getOrders();
            setOrders(res.data?.results || res.data || []);
        } catch (e) { console.log(e); }
    };

    const loadMenuItems = async () => {
        try {
            const res = await adminGetMenuItems();
            setMenuItems(res.data?.results || res.data || []);
        } catch (e) { console.log(e); }
    };

    const loadReservations = async () => {
        try {
            const res = await getReservations();
            setReservations(res.data?.results || res.data || []);
        } catch (e) { console.log(e); }
    };

    if (loading) return (
        <><div className="page-header"><h1>Admin Dashboard</h1></div><div className="spinner" /></>
    );

    return (
        <>
            <div className="page-header">
                <h1>Admin <span style={{ color: 'var(--accent)' }}>Dashboard</span></h1>
                <p>Manage your restaurant operations</p>
            </div>

            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    {/* Tab Navigation */}
                    <div className="admin-tabs">
                        {TABS.map(tab => (
                            <button key={tab.id}
                                className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'overview' && <OverviewTab stats={stats} onRefresh={loadData} />}
                    {activeTab === 'orders' && <OrdersTab orders={orders} reload={loadOrders} />}
                    {activeTab === 'menu' && <MenuTab items={menuItems} categories={categories} reload={loadMenuItems} />}
                    {activeTab === 'reservations' && <ReservationsTab reservations={reservations} reload={loadReservations} />}
                    {activeTab === 'customers' && <CustomersTab stats={stats} />}
                </div>
            </section>
        </>
    );
}


// ===================== OVERVIEW TAB =====================
function OverviewTab({ stats, onRefresh }) {
    const rev = stats?.revenue || {};
    const ord = stats?.orders || {};
    const cust = stats?.customers || {};
    const res = stats?.reservations || {};

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontSize: '1.3rem', color: 'var(--text-white)' }}>📊 Business Overview</h2>
                <button className="btn btn-ghost btn-sm" onClick={onRefresh}><FiRefreshCw /> Refresh</button>
            </div>

            {/* Stats Grid */}
            <div className="dashboard-grid">
                {[
                    { icon: <FiDollarSign />, label: "Today's Revenue", value: `$${(rev.today || 0).toFixed(2)}`, color: 'var(--accent)', bg: 'rgba(212,165,116,0.1)' },
                    { icon: <FiShoppingBag />, label: "Today's Orders", value: ord.today || 0, color: 'var(--info)', bg: 'rgba(96,165,250,0.1)' },
                    { icon: <FiUsers />, label: 'Total Customers', value: cust.total || 0, color: 'var(--success)', bg: 'rgba(74,222,128,0.1)' },
                    { icon: <FiCalendar />, label: "Today's Reservations", value: res.today || 0, color: 'var(--warning)', bg: 'rgba(251,191,36,0.1)' },
                ].map((s, i) => (
                    <div className="stat-card" key={i}>
                        <div className="stat-card-header">
                            <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                            <FiTrendingUp style={{ color: 'var(--success)' }} />
                        </div>
                        <div className="stat-card-value">{s.value}</div>
                        <div className="stat-card-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Revenue Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, margin: '24px 0' }}>
                {[
                    { label: 'Monthly Revenue', value: `$${(rev.this_month || 0).toFixed(2)}`, color: 'var(--accent)' },
                    { label: 'Total Revenue', value: `$${(rev.total || 0).toFixed(2)}`, color: 'var(--success)' },
                    { label: 'Avg Order Value', value: `$${(rev.avg_order_value || 0).toFixed(2)}`, color: 'var(--info)' },
                ].map((c, i) => (
                    <div className="stat-card" key={i} style={{ textAlign: 'center' }}>
                        <div className="stat-card-label">{c.label}</div>
                        <div className="stat-card-value" style={{ color: c.color }}>{c.value}</div>
                    </div>
                ))}
            </div>

            {/* Popular Items + Reviews */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ color: 'var(--text-white)', marginBottom: 16 }}>🔥 Top Dishes</h3>
                    {(stats?.popular_items || []).length > 0 ? stats.popular_items.map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                            <div>
                                <span style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 8 }}>#{i + 1}</span>
                                <span style={{ color: 'var(--text-white)', fontWeight: 500 }}>{item.name}</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: 8 }}>{item.total_orders} orders</span>
                            </div>
                            <span style={{ color: 'var(--accent)' }}>${parseFloat(item.price).toFixed(2)}</span>
                        </div>
                    )) : <p style={{ color: 'var(--text-muted)' }}>No data yet</p>}
                </div>

                <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ color: 'var(--text-white)', marginBottom: 16 }}>💬 Recent Reviews</h3>
                    {(stats?.recent_reviews || []).length > 0 ? stats.recent_reviews.map((r, i) => (
                        <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-white)', fontWeight: 500, fontSize: '0.85rem' }}>{r.user__username}</span>
                                <span style={{ color: 'var(--warning)' }}>{'⭐'.repeat(r.rating)}</span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.menu_item__name}</div>
                            {r.comment && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>"{r.comment}"</div>}
                        </div>
                    )) : <p style={{ color: 'var(--text-muted)' }}>No reviews yet</p>}
                </div>
            </div>

            {/* Order Status Breakdown */}
            {ord.statuses && ord.statuses.length > 0 && (
                <div className="card" style={{ padding: 24, marginTop: 24 }}>
                    <h3 style={{ color: 'var(--text-white)', marginBottom: 16 }}>📦 Order Status Breakdown</h3>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        {ord.statuses.map((s, i) => (
                            <div key={i} style={{ padding: '12px 24px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid var(--border)', textAlign: 'center', minWidth: 100 }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: STATUS_COLORS[s.status] || 'var(--accent)' }}>{s.count}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{s.status.replace('_', ' ')}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}


// ===================== ORDERS TAB =====================
function OrdersTab({ orders, reload }) {
    const [filter, setFilter] = useState('all');
    const [updating, setUpdating] = useState(null);
    const [expandedOrder, setExpandedOrder] = useState(null);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdating(orderId);
        try {
            await updateOrderStatus(orderId, { status: newStatus });
            reload();
        } catch (e) { alert('Failed to update order status'); }
        setUpdating(null);
    };

    const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ color: 'var(--text-white)' }}>📦 Order Management</h2>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['all', ...ORDER_STATUSES].map(s => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '6px 12px' }}>
                            {s.replace('_', ' ')} {s !== 'all' && `(${orders.filter(o => o.status === s).length})`}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="card" style={{ padding: 60, textAlign: 'center' }}>
                    <FiPackage style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: 16 }} />
                    <p style={{ color: 'var(--text-muted)' }}>No orders found</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filtered.map(order => (
                        <div key={order.order_id || order.id} className="card" style={{ padding: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-white)' }}>
                                            #{String(order.order_id || order.id).slice(0, 8)}
                                        </span>
                                        <span style={{
                                            padding: '4px 12px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600,
                                            background: `${STATUS_COLORS[order.status]}20`,
                                            color: STATUS_COLORS[order.status],
                                            textTransform: 'capitalize',
                                        }}>
                                            {order.status?.replace('_', ' ')}
                                        </span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                                            {order.order_type?.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                        {order.guest_name || order.user_name || 'Guest'} • {new Date(order.created_at).toLocaleString()}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent)' }}>
                                        ${parseFloat(order.total_amount || 0).toFixed(2)}
                                    </span>
                                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order.order_id || order.id, e.target.value)}
                                            disabled={updating === (order.order_id || order.id)}
                                            className="input-field"
                                            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }}
                                        >
                                            {ORDER_STATUSES.map(s => (
                                                <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                            ))}
                                        </select>
                                    )}
                                    <button className="btn btn-ghost btn-sm" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                                        <FiEye />
                                    </button>
                                </div>
                            </div>

                            {/* Expanded order details */}
                            {expandedOrder === order.id && order.items && (
                                <div style={{ marginTop: 16, padding: 16, background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid var(--border)' }}>
                                    <h4 style={{ color: 'var(--text-white)', marginBottom: 12, fontSize: '0.9rem' }}>Order Items</h4>
                                    {order.items.map((item, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{item.quantity}x {item.menu_item_name}</span>
                                            <span style={{ color: 'var(--accent)' }}>${parseFloat(item.subtotal || item.unit_price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    ))}
                                    {order.special_instructions && (
                                        <div style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--warning)' }}>
                                            📝 {order.special_instructions}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}


// ===================== MENU TAB =====================
function MenuTab({ items, categories, reload }) {
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [searchQ, setSearchQ] = useState('');
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', category: '',
        is_available: true, is_featured: false, is_bestseller: false,
        is_vegetarian: false, is_vegan: false, is_gluten_free: false,
        spice_level: 'none', preparation_time: 15, calories: '',
    });

    const openNew = () => {
        setEditItem(null);
        setFormData({
            name: '', description: '', price: '', category: categories[0]?.id || '',
            is_available: true, is_featured: false, is_bestseller: false,
            is_vegetarian: false, is_vegan: false, is_gluten_free: false,
            spice_level: 'none', preparation_time: 15, calories: '',
        });
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditItem(item);
        setFormData({
            name: item.name, description: item.description || '', price: item.price,
            category: item.category || item.category_id || '',
            is_available: item.is_available, is_featured: item.is_featured,
            is_bestseller: item.is_bestseller, is_vegetarian: item.is_vegetarian,
            is_vegan: item.is_vegan, is_gluten_free: item.is_gluten_free,
            spice_level: item.spice_level || 'none', preparation_time: item.preparation_time || 15,
            calories: item.calories || '',
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        try {
            const payload = { ...formData, price: parseFloat(formData.price), calories: formData.calories ? parseInt(formData.calories) : null };
            if (editItem) {
                await adminUpdateMenuItem(editItem.id, payload);
            } else {
                await adminCreateMenuItem(payload);
            }
            setShowForm(false);
            reload();
        } catch (e) {
            alert('Error saving item: ' + JSON.stringify(e.response?.data || e.message));
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            await adminDeleteMenuItem(id);
            reload();
        } catch (e) { alert('Error deleting item'); }
    };

    const filtered = items.filter(i => i.name?.toLowerCase().includes(searchQ.toLowerCase()));

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ color: 'var(--text-white)' }}>🍽️ Menu Management</h2>
                <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ position: 'relative' }}>
                        <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="input-field" placeholder="Search dishes..." value={searchQ}
                            onChange={e => setSearchQ(e.target.value)}
                            style={{ paddingLeft: 36, width: 220 }} />
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={openNew}>
                        <FiPlus /> Add Dish
                    </button>
                </div>
            </div>

            {/* Menu Form Modal */}
            {showForm && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
                    onClick={() => setShowForm(false)}>
                    <div className="card" style={{ padding: 32, maxWidth: 600, width: '100%', maxHeight: '85vh', overflowY: 'auto' }}
                        onClick={e => e.stopPropagation()}>
                        <h3 style={{ color: 'var(--text-white)', marginBottom: 20 }}>
                            {editItem ? '✏️ Edit Dish' : '➕ Add New Dish'}
                        </h3>
                        <div className="form-grid">
                            <div className="input-group full-width">
                                <label>Name *</label>
                                <input className="input-field" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Dish name" />
                            </div>
                            <div className="input-group full-width">
                                <label>Description</label>
                                <textarea className="input-field" rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the dish" />
                            </div>
                            <div className="input-group">
                                <label>Price ($) *</label>
                                <input className="input-field" type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Category *</label>
                                <select className="input-field" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    <option value="">Select...</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Prep Time (min)</label>
                                <input className="input-field" type="number" value={formData.preparation_time} onChange={e => setFormData({ ...formData, preparation_time: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Calories</label>
                                <input className="input-field" type="number" value={formData.calories} onChange={e => setFormData({ ...formData, calories: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Spice Level</label>
                                <select className="input-field" value={formData.spice_level} onChange={e => setFormData({ ...formData, spice_level: e.target.value })}>
                                    {['none', 'mild', 'medium', 'hot', 'extra_hot'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                                </select>
                            </div>
                            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8 }}>
                                <label>Flags</label>
                                {[
                                    ['is_available', 'Available'], ['is_featured', 'Featured'],
                                    ['is_bestseller', 'Bestseller'], ['is_vegetarian', 'Vegetarian'],
                                    ['is_vegan', 'Vegan'], ['is_gluten_free', 'Gluten Free'],
                                ].map(([key, lbl]) => (
                                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        <input type="checkbox" checked={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.checked })} />
                                        {lbl}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setShowForm(false)}><FiX /> Cancel</button>
                            <button className="btn btn-primary" onClick={handleSave}><FiCheck /> {editItem ? 'Save Changes' : 'Create Dish'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Menu Table */}
            <div className="card" style={{ overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border)' }}>
                            {['Dish', 'Category', 'Price', 'Rating', 'Orders', 'Status', 'Actions'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(item => (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-white)', fontSize: '0.9rem' }}>{item.name}</div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.description}</div>
                                </td>
                                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{item.category_name}</td>
                                <td style={{ padding: '14px 16px', color: 'var(--accent)', fontWeight: 600 }}>${parseFloat(item.price).toFixed(2)}</td>
                                <td style={{ padding: '14px 16px', color: 'var(--warning)', fontSize: '0.85rem' }}>⭐ {(item.avg_rating || 0).toFixed(1)}</td>
                                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{item.total_orders || 0}</td>
                                <td style={{ padding: '14px 16px' }}>
                                    <span style={{
                                        padding: '4px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600,
                                        background: item.is_available ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                                        color: item.is_available ? 'var(--success)' : 'var(--danger)',
                                    }}>
                                        {item.is_available ? 'Active' : 'Hidden'}
                                    </span>
                                    {item.is_featured && <span style={{ marginLeft: 4, padding: '4px 8px', borderRadius: 20, fontSize: '0.65rem', background: 'rgba(251,191,36,0.15)', color: 'var(--warning)' }}>⭐</span>}
                                    {item.is_bestseller && <span style={{ marginLeft: 4, padding: '4px 8px', borderRadius: 20, fontSize: '0.65rem', background: 'rgba(248,113,113,0.15)', color: '#fb923c' }}>🔥</span>}
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)} title="Edit" style={{ padding: 8 }}><FiEdit2 /></button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(item.id)} title="Delete" style={{ padding: 8, color: 'var(--danger)' }}><FiTrash2 /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && <p style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No menu items found</p>}
            </div>
        </div>
    );
}


// ===================== RESERVATIONS TAB =====================
function ReservationsTab({ reservations, reload }) {
    const [filter, setFilter] = useState('all');
    const [updating, setUpdating] = useState(null);

    const handleStatus = async (id, newStatus) => {
        setUpdating(id);
        try {
            await adminUpdateReservation(id, { status: newStatus });
            reload();
        } catch (e) { alert('Failed to update'); }
        setUpdating(null);
    };

    const filtered = filter === 'all' ? reservations : reservations.filter(r => r.status === filter);
    const resStatuses = ['all', 'pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ color: 'var(--text-white)' }}>📅 Reservation Management</h2>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {resStatuses.map(s => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '6px 12px' }}>
                            {s.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="card" style={{ padding: 60, textAlign: 'center' }}>
                    <FiCalendar style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: 16 }} />
                    <p style={{ color: 'var(--text-muted)' }}>No reservations found</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filtered.map(res => (
                        <div key={res.id} className="card" style={{ padding: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-white)' }}>{res.guest_name}</span>
                                        <span style={{
                                            padding: '4px 12px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600,
                                            background: `${STATUS_COLORS[res.status] || 'var(--text-muted)'}20`,
                                            color: STATUS_COLORS[res.status] || 'var(--text-muted)',
                                            textTransform: 'capitalize',
                                        }}>
                                            {res.status?.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', gap: 16 }}>
                                        <span>📅 {res.date}</span>
                                        <span>🕐 {res.time}</span>
                                        <span>👥 {res.party_size} guests</span>
                                        {res.table_number && <span>🪑 Table {res.table_number}</span>}
                                        {res.guest_phone && <span>📞 {res.guest_phone}</span>}
                                    </div>
                                    {res.special_requests && <div style={{ fontSize: '0.8rem', color: 'var(--warning)', marginTop: 4 }}>📝 {res.special_requests}</div>}
                                </div>

                                <div style={{ display: 'flex', gap: 8 }}>
                                    {res.status === 'pending' && (
                                        <>
                                            <button className="btn btn-sm" style={{ background: 'var(--success)', color: '#fff' }}
                                                onClick={() => handleStatus(res.id, 'confirmed')} disabled={updating === res.id}>
                                                <FiCheck /> Confirm
                                            </button>
                                            <button className="btn btn-sm" style={{ background: 'var(--danger)', color: '#fff' }}
                                                onClick={() => handleStatus(res.id, 'cancelled')} disabled={updating === res.id}>
                                                <FiX /> Decline
                                            </button>
                                        </>
                                    )}
                                    {res.status === 'confirmed' && (
                                        <button className="btn btn-sm btn-primary"
                                            onClick={() => handleStatus(res.id, 'seated')} disabled={updating === res.id}>
                                            <FiCheck /> Seat Guest
                                        </button>
                                    )}
                                    {res.status === 'seated' && (
                                        <button className="btn btn-sm" style={{ background: 'var(--success)', color: '#fff' }}
                                            onClick={() => handleStatus(res.id, 'completed')} disabled={updating === res.id}>
                                            <FiCheck /> Complete
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}


// ===================== CUSTOMERS TAB =====================
function CustomersTab({ stats }) {
    const cust = stats?.customers || {};
    return (
        <div>
            <h2 style={{ color: 'var(--text-white)', marginBottom: 24 }}>👥 Customer Overview</h2>
            <div className="dashboard-grid">
                {[
                    { icon: <FiUsers />, label: 'Total Customers', value: cust.total || 0, color: 'var(--info)' },
                    { icon: <FiTrendingUp />, label: 'New This Month', value: cust.new_this_month || 0, color: 'var(--success)' },
                    { icon: <FiStar />, label: 'Avg Rating', value: '4.8⭐', color: 'var(--warning)' },
                    { icon: <FiZap />, label: 'AI Recommendations', value: 'Active', color: 'var(--accent)' },
                ].map((s, i) => (
                    <div className="stat-card" key={i} style={{ textAlign: 'center' }}>
                        <div className="stat-card-icon" style={{ margin: '0 auto 12px', background: `${s.color}15`, color: s.color }}>{s.icon}</div>
                        <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
                        <div className="stat-card-label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="card" style={{ padding: 32, marginTop: 24, textAlign: 'center' }}>
                <FiUsers style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: 16 }} />
                <h3 style={{ color: 'var(--text-white)', marginBottom: 8 }}>Customer Management</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: 400, margin: '0 auto' }}>
                    Customer profiles are managed through their accounts. Key metrics are shown above.
                    Use the AI features to provide personalized recommendations for each customer.
                </p>
            </div>
        </div>
    );
}
