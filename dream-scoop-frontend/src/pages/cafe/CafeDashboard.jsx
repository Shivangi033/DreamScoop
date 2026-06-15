import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { io } from 'socket.io-client';
import './CafeDashboard.css';

const STATUS_COLORS = {
  pending:   '#f0a500',
  accepted:  '#4caf50',
  preparing: '#2196f3',
  ready:     '#9c27b0',
  delivered: '#4caf50',
  rejected:  '#f44336',
  cancelled: '#999',
};

const STATUS_FLOW = ['pending', 'accepted', 'preparing', 'ready', 'delivered'];

// ── Toast notification ────────────────────────────────────────────────────────
const Toast = ({ message, onClose }) => (
  <div className="cafe-toast" onClick={onClose}>
    <span>🔔</span>
    <span>{message}</span>
  </div>
);

// ── Order card ────────────────────────────────────────────────────────────────
const OrderCard = ({ order, onStatusUpdate, onReply }) => {
  const [replyMsg, setReplyMsg]   = useState('');
  const [eta, setEta]             = useState('');
  const [showReply, setShowReply] = useState(false);
  const [updating, setUpdating]   = useState(false);

  const handleStatus = async (newStatus) => {
    setUpdating(true);
    await onStatusUpdate(order._id, newStatus);
    setUpdating(false);
  };

  const handleReply = async () => {
    if (!replyMsg.trim()) return;
    await onReply(order._id, replyMsg, eta ? parseInt(eta) : null);
    setReplyMsg('');
    setEta('');
    setShowReply(false);
  };

  const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];

  return (
    <div className={`cafe-order-card ${order.status === 'pending' ? 'cafe-order-new' : ''}`}>
      {order.status === 'pending' && <div className="cafe-order-pulse"/>}

      <div className="cafe-order-header">
        <div>
          <span className="cafe-order-id">#{order._id?.slice(-6).toUpperCase()}</span>
          <span className="cafe-order-customer"> · {order.user?.name || 'Customer'}</span>
        </div>
        <span className="cafe-order-status" style={{ color: STATUS_COLORS[order.status] }}>
          ● {order.status}
        </span>
      </div>

      {/* Items */}
      <div className="cafe-order-items">
        {order.items?.map((item, i) => (
          <div key={i} className="cafe-order-item">
            <span className="cafe-order-item-name">{item.name}</span>
            <span className="cafe-order-item-qty">×{item.quantity}</span>
            <span className="cafe-order-item-price">₹{item.price * item.quantity}</span>
          </div>
        ))}
      </div>

      {order.specialInstructions && (
        <div className="cafe-order-note">
          📝 {order.specialInstructions}
        </div>
      )}

      {order.deliveryAddress && (
        <div className="cafe-order-address">
          📍 {order.deliveryAddress}
        </div>
      )}

      <div className="cafe-order-total">
        Total: <strong>₹{order.totalAmount}</strong>
      </div>

      {/* Status actions */}
      <div className="cafe-order-actions">
        {order.status === 'pending' && (
          <>
            <button className="cafe-btn cafe-btn-accept" onClick={() => handleStatus('accepted')} disabled={updating}>
              ✓ Accept
            </button>
            <button className="cafe-btn cafe-btn-reject" onClick={() => handleStatus('rejected')} disabled={updating}>
              ✗ Reject
            </button>
          </>
        )}

        {nextStatus && order.status !== 'pending' && order.status !== 'delivered' && order.status !== 'rejected' && order.status !== 'cancelled' && (
          <button className="cafe-btn cafe-btn-next" onClick={() => handleStatus(nextStatus)} disabled={updating}>
            → Mark as {nextStatus}
          </button>
        )}

        {['accepted', 'preparing', 'ready'].includes(order.status) && (
          <button className="cafe-btn cafe-btn-reply" onClick={() => setShowReply(!showReply)}>
            💬 Reply
          </button>
        )}
      </div>

      {/* Reply form */}
      {showReply && (
        <div className="cafe-reply-form">
          <input
            type="text"
            placeholder="Message to customer..."
            value={replyMsg}
            onChange={e => setReplyMsg(e.target.value)}
          />
          <input
            type="number"
            placeholder="ETA (mins)"
            value={eta}
            onChange={e => setEta(e.target.value)}
            style={{ width: '100px' }}
          />
          <button className="cafe-btn cafe-btn-accept" onClick={handleReply}>Send</button>
        </div>
      )}

      {order.cafeReply?.message && (
        <div className="cafe-reply-sent">
          ✉️ Sent: "{order.cafeReply.message}"
          {order.cafeReply.estimatedMinutes && ` · ETA ${order.cafeReply.estimatedMinutes} mins`}
        </div>
      )}
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const CafeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef(null);

  const [orders, setOrders]         = useState([]);
  const [products, setProducts]     = useState([]);
  const [activeTab, setActiveTab]   = useState('orders');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading]       = useState(true);
  const [toast, setToast]           = useState(null);
  const [connected, setConnected]   = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch orders and products
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          api.get('/orders'),
          api.get('/products'),
        ]);
        setOrders(ordersRes.data.orders || []);
        setProducts(productsRes.data.products || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Socket.io connection
  useEffect(() => {
    const token = localStorage.getItem('ds_token');
    if (!token) return;

    const socket = io('http://localhost:5000', {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('new-order', (order) => {
      setOrders(prev => [order, ...prev]);
      showToast(`New order from ${order.user?.name || 'a customer'}! 🔔`);
      // Play notification sound
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
      } catch {}
    });

    return () => socket.disconnect();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? data.order : o));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (orderId, message, estimatedMinutes) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/reply`, { message, estimatedMinutes });
      setOrders(prev => prev.map(o => o._id === orderId ? data.order : o));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailability = async (productId, isAvailable) => {
    try {
      const { data } = await api.patch(`/products/${productId}/availability`, { isAvailable });
      setProducts(prev => prev.map(p => p._id === productId ? data.product : p));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div className="cafe-page">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <div className="cafe-sidebar">
        <div className="cafe-brand">
          <span>☕</span>
          <span>Cafe Panel</span>
        </div>

        <div className="cafe-staff">
          <div className="cafe-staff-avatar">👨‍🍳</div>
          <div>
            <p className="cafe-staff-name">{user?.name}</p>
            <p className="cafe-staff-role">Cafe Staff</p>
          </div>
        </div>

        <div className={`cafe-connection ${connected ? 'cafe-connected' : 'cafe-disconnected'}`}>
          ● {connected ? 'Live' : 'Offline'}
        </div>

        <nav className="cafe-nav">
          <button
            className={`cafe-nav-btn ${activeTab === 'orders' ? 'cafe-nav-active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 Orders
            {pendingCount > 0 && <span className="cafe-nav-badge">{pendingCount}</span>}
          </button>
          <button
            className={`cafe-nav-btn ${activeTab === 'stock' ? 'cafe-nav-active' : ''}`}
            onClick={() => setActiveTab('stock')}
          >
            🏪 Stock
          </button>
        </nav>

        <button className="cafe-logout-btn" onClick={handleLogout}>
          👋 Logout
        </button>
      </div>

      {/* Main content */}
      <div className="cafe-main">

        {/* Orders tab */}
        {activeTab === 'orders' && (
          <>
            <div className="cafe-section-header">
              <h1 className="cafe-section-title">
                Order Queue
                {pendingCount > 0 && <span className="cafe-pending-badge">{pendingCount} new</span>}
              </h1>

              {/* Filter tabs */}
              <div className="cafe-filter-tabs">
                {['all', 'pending', 'accepted', 'preparing', 'ready', 'delivered', 'rejected'].map(s => (
                  <button
                    key={s}
                    className={`cafe-filter-tab ${filterStatus === s ? 'cafe-filter-active' : ''}`}
                    onClick={() => setFilterStatus(s)}
                    style={filterStatus === s && s !== 'all' ? { borderColor: STATUS_COLORS[s], color: STATUS_COLORS[s] } : {}}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="cafe-loading">Loading orders... ☕</div>
            ) : filteredOrders.length === 0 ? (
              <div className="cafe-empty">
                <span>📭</span>
                <p>No {filterStatus === 'all' ? '' : filterStatus} orders yet</p>
              </div>
            ) : (
              <div className="cafe-orders-grid">
                {filteredOrders.map(order => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onReply={handleReply}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Stock tab */}
        {activeTab === 'stock' && (
          <>
            <div className="cafe-section-header">
              <h1 className="cafe-section-title">Stock Control</h1>
            </div>

            {loading ? (
              <div className="cafe-loading">Loading products... ☕</div>
            ) : (
              <div className="cafe-stock-grid">
                {products.map(product => (
                  <div key={product._id} className={`cafe-stock-card ${!product.isAvailable ? 'cafe-stock-unavailable' : ''}`}>
                    <div className="cafe-stock-info">
                      <span className="cafe-stock-category">
                        {product.category === 'ice-cream' ? '🍦'
                          : product.category === 'cake' ? '🎂'
                          : product.category === 'cookie' ? '🍪' : '🍫'}
                      </span>
                      <div>
                        <p className="cafe-stock-name">{product.name}</p>
                        <p className="cafe-stock-price">₹{product.price}</p>
                      </div>
                    </div>
                    <label className="cafe-toggle">
                      <input
                        type="checkbox"
                        checked={product.isAvailable}
                        onChange={e => toggleAvailability(product._id, e.target.checked)}
                      />
                      <span className="cafe-toggle-slider"/>
                    </label>
                  </div>
                ))}

                {products.length === 0 && (
                  <div className="cafe-empty">
                    <span>🏪</span>
                    <p>No products found. Add products from the Admin panel.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CafeDashboard;