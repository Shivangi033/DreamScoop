import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import './PreviousPicks.css';

const PreviousPicks = ({ isDarkMode }) => {
  const { addToCart } = useCart();
  const [activeTab, setActiveTab]   = useState('diy');
  const [diyItems, setDiyItems]     = useState([]);
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [msg, setMsg]               = useState('');

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 2500); };

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [diyRes, ordersRes] = await Promise.all([
          api.get('/diy/my'),
          api.get('/orders/my'),
        ]);
        setDiyItems(diyRes.data.items || []);
        setOrders(ordersRes.data.orders || []);
      } catch {
        // fallback demo data so page doesn't look empty
        setDiyItems(DEMO_DIY);
        setOrders(DEMO_ORDERS);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleReorderDIY = (item) => {
    addToCart({
      _id: `diy-reorder-${Date.now()}`,
      name: item.title || 'DIY Creation',
      price: item.estimatedPrice || 0,
      isDIY: true,
      composition: item.composition,
    }, 1);
    showMsg('Added to cart! 🛒');
  };

  const handleReorderProduct = (product) => {
    addToCart({
      _id: product.product?._id || `reorder-${Date.now()}`,
      name: product.name,
      price: product.price,
      imageUrl: product.product?.imageUrl || '',
    }, product.quantity || 1);
    showMsg('Added to cart! 🛒');
  };

  const deleteDIY = async (id) => {
    try {
      await api.delete(`/diy/${id}`);
      setDiyItems(prev => prev.filter(i => i._id !== id));
      showMsg('Deleted! 🗑️');
    } catch { showMsg('Could not delete.'); }
  };

  const statusColor = (status) => {
    const map = {
      pending:    '#f0a500',
      accepted:   '#4caf50',
      preparing:  '#2196f3',
      ready:      '#9c27b0',
      delivered:  '#4caf50',
      rejected:   '#f44336',
      cancelled:  '#999',
    };
    return map[status] || '#999';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const compositionSummary = (comp) => {
    if (!comp) return 'Custom creation';
    const parts = [];
    if (comp.base)                        parts.push(comp.base);
    if (comp.flavours?.length)            parts.push(Array.isArray(comp.flavours) ? comp.flavours.join(', ') : comp.flavours);
    if (comp.toppings?.length)            parts.push(Array.isArray(comp.toppings) ? comp.toppings.join(', ') : comp.toppings);
    return parts.join(' • ') || 'Custom creation';
  };

  return (
    <div className={`pp-page ${isDarkMode ? 'pp-dark' : 'pp-light'}`}>
      <div className="pp-header">
        <h1 className="pp-title">Previous Picks 🕰️</h1>
        <p className="pp-subtitle">Your saved creations and order history</p>
      </div>

      {/* Tabs */}
      <div className="pp-tabs">
        <button
          className={`pp-tab ${activeTab === 'diy' ? 'pp-tab-active' : ''}`}
          onClick={() => setActiveTab('diy')}
        >
          🎨 My DIY Creations
          {diyItems.length > 0 && <span className="pp-count">{diyItems.length}</span>}
        </button>
        <button
          className={`pp-tab ${activeTab === 'orders' ? 'pp-tab-active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📦 Order History
          {orders.length > 0 && <span className="pp-count">{orders.length}</span>}
        </button>
      </div>

      {msg && <div className="pp-msg">{msg}</div>}

      {loading ? (
        <div className="pp-loading">Loading your picks... 🍦</div>
      ) : (
        <>
          {/* DIY tab */}
          {activeTab === 'diy' && (
            <div>
              {diyItems.length === 0 ? (
                <div className="pp-empty">
                  <span>🎨</span>
                  <p>No saved DIY creations yet!</p>
                  <a href="/diy" className="pp-empty-link">Start creating →</a>
                </div>
              ) : (
                <div className="pp-grid">
                  {diyItems.map(item => (
                    <div key={item._id} className="pp-card">
                      <div className="pp-card-icon">
                        {item.baseType === 'ice-cream' ? '🍦'
                          : item.baseType === 'cake' ? '🎂'
                          : item.baseType === 'cookie' ? '🍪' : '🍫'}
                      </div>
                      <div className="pp-card-body">
                        <h3 className="pp-card-name">{item.title || 'My Creation'}</h3>
                        <p className="pp-card-desc">{compositionSummary(item.composition)}</p>
                        <p className="pp-card-date">{formatDate(item.createdAt)}</p>
                        <div className="pp-card-footer">
                          <span className="pp-card-price">₹{item.estimatedPrice || 0}</span>
                          <div className="pp-card-actions">
                            <button className="pp-reorder-btn" onClick={() => handleReorderDIY(item)}>
                              🛒 Add to Cart
                            </button>
                            <button className="pp-delete-btn" onClick={() => deleteDIY(item._id)}>
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders tab */}
          {activeTab === 'orders' && (
            <div>
              {orders.length === 0 ? (
                <div className="pp-empty">
                  <span>📦</span>
                  <p>No orders yet!</p>
                  <a href="/best-sellers" className="pp-empty-link">Shop now →</a>
                </div>
              ) : (
                <div className="pp-orders-list">
                  {orders.map(order => (
                    <div key={order._id} className="pp-order-card">
                      <div className="pp-order-header">
                        <div>
                          <span className="pp-order-id">Order #{order._id?.slice(-6).toUpperCase()}</span>
                          <span className="pp-order-date">{formatDate(order.createdAt)}</span>
                        </div>
                        <span className="pp-order-status" style={{ color: statusColor(order.status) }}>
                          ● {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                        </span>
                      </div>

                      <div className="pp-order-items">
                        {order.items?.map((item, i) => (
                          <div key={i} className="pp-order-item">
                            <span className="pp-order-item-name">{item.name}</span>
                            <span className="pp-order-item-qty">×{item.quantity}</span>
                            <span className="pp-order-item-price">₹{item.price * item.quantity}</span>
                            <button className="pp-reorder-btn pp-reorder-sm"
                              onClick={() => handleReorderProduct(item)}>
                              + Cart
                            </button>
                          </div>
                        ))}
                      </div>

                      {order.cafeReply?.message && (
                        <div className="pp-order-reply">
                          💬 Cafe: "{order.cafeReply.message}"
                          {order.cafeReply.estimatedMinutes && (
                            <span> · ETA {order.cafeReply.estimatedMinutes} mins</span>
                          )}
                        </div>
                      )}

                      <div className="pp-order-footer">
                        <span className="pp-order-total">Total: ₹{order.totalAmount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ── Demo data (shown when backend returns nothing) ────────────────────────────
const DEMO_DIY = [
  { _id: 'dd1', title: 'My Strawberry Dream', baseType: 'ice-cream', estimatedPrice: 155,
    composition: { base: 'Waffle Cone', flavours: ['Strawberry', 'Vanilla'], toppings: ['Sprinkles'], sauce: 'Caramel' },
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { _id: 'dd2', title: 'Choco Cake Special', baseType: 'cake', estimatedPrice: 450,
    composition: { base: 'Chocolate Sponge', flavours: 'Ganache', toppings: ['Macarons', 'Gold Dust'], sauce: 'Chocolate Drip' },
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
];

const DEMO_ORDERS = [
  { _id: 'do1abc123', status: 'delivered', totalAmount: 380,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    items: [
      { name: 'Strawberry Dream', price: 120, quantity: 2 },
      { name: 'Choco Lava Cone', price: 140, quantity: 1 },
    ],
    cafeReply: { message: 'Your order was a delight to make!', estimatedMinutes: null }
  },
  { _id: 'do2def456', status: 'pending', totalAmount: 180,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    items: [{ name: 'Dark Truffle Bar', price: 180, quantity: 1 }],
    cafeReply: null
  },
];

export default PreviousPicks;