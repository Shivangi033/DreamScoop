import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './CartDrawer.css';

const CartDrawer = ({ isOpen, onClose, isDarkMode }) => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const { user } = useAuth();
  const [placing, setPlacing]   = useState(false);
  const [note, setNote]         = useState('');
  const [address, setAddress]   = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError]       = useState('');

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setPlacing(true);
    setError('');
    try {
      const items = cartItems.map(item => ({
        product: item.isDIY ? null : item._id,
        diyItem: item.isDIY ? item._id : null,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        customNote: item.isDIY ? JSON.stringify(item.composition) : '',
      }));

      await api.post('/orders', {
        items,
        totalAmount: totalPrice,
        deliveryAddress: address,
        specialInstructions: note,
      });

      clearCart();
      setSuccessMsg('Order placed! 🎉 The cafe will confirm shortly.');
      setNote('');
      setAddress('');
      setTimeout(() => { setSuccessMsg(''); onClose(); }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Try again!');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="cart-backdrop" onClick={onClose} />}

      {/* Drawer */}
      <div className={`cart-drawer ${isOpen ? 'cart-drawer-open' : ''} ${isDarkMode ? 'cart-dark' : 'cart-light'}`}>
        
        {/* Header */}
        <div className="cart-header">
          <h2 className="cart-title">🛒 Your Cart
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </h2>
          <button className="cart-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Success message */}
        {successMsg && (
          <div className="cart-success">{successMsg}</div>
        )}

        {/* Error */}
        {error && (
          <div className="cart-error">{error}</div>
        )}

        {/* Empty state */}
        {cartItems.length === 0 && !successMsg && (
          <div className="cart-empty">
            <span>🍦</span>
            <p>Your cart is empty!</p>
            <p className="cart-empty-sub">Add some delicious treats to get started</p>
          </div>
        )}

        {/* Items */}
        {cartItems.length > 0 && (
          <>
            <div className="cart-items">
              {cartItems.map(item => (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-info">
                    <div className="cart-item-emoji">
                      {item.isDIY ? '🎨'
                        : item.category === 'ice-cream' ? '🍦'
                        : item.category === 'cake' ? '🎂'
                        : item.category === 'cookie' ? '🍪'
                        : item.category === 'chocolate' ? '🍫' : '🍨'}
                    </div>
                    <div className="cart-item-details">
                      <p className="cart-item-name">{item.name}</p>
                      <p className="cart-item-price">₹{item.price} each</p>
                    </div>
                  </div>

                  <div className="cart-item-controls">
                    <div className="cart-qty">
                      <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                    </div>
                    <span className="cart-item-total">₹{item.price * item.quantity}</span>
                    <button className="cart-remove-btn" onClick={() => removeFromCart(item._id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order details */}
            <div className="cart-order-details">
              <div className="cart-field">
                <label>Delivery Address</label>
                <input
                  type="text"
                  placeholder="Enter your address..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
              </div>
              <div className="cart-field">
                <label>Special Instructions</label>
                <textarea
                  placeholder="Any special requests? (optional)"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows={2}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="cart-footer">
              <div className="cart-total-row">
                <span>Total</span>
                <span className="cart-total-price">₹{totalPrice}</span>
              </div>
              <button
                className="cart-place-btn"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? 'Placing Order...' : '🍦 Place Order'}
              </button>
              <button className="cart-clear-btn" onClick={clearCart}>
                Clear Cart
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CartDrawer;