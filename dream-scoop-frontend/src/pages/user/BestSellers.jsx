import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import './BestSellers.css';

const CATEGORIES = [
  { key: 'all',        label: '🍽️ All' },
  { key: 'ice-cream',  label: '🍦 Ice Cream' },
  { key: 'cake',       label: '🎂 Cakes' },
  { key: 'cookie',     label: '🍪 Cookies' },
  { key: 'chocolate',  label: '🍫 Chocolates' },
];

// ── Fallback demo products (shown when backend has no products yet) ──────────
const DEMO_PRODUCTS = [
  { _id: 'd1', name: 'Strawberry Dream', category: 'ice-cream', price: 120, isAvailable: true, isBestSeller: true,  description: 'Velvety strawberry ice cream with fresh berry swirls.', imageUrl: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400' },
  { _id: 'd2', name: 'Choco Lava Cone', category: 'ice-cream', price: 140, isAvailable: true, isBestSeller: true,  description: 'Rich dark chocolate ice cream on a crispy waffle cone.', imageUrl: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400' },
  { _id: 'd3', name: 'Mango Tango',     category: 'ice-cream', price: 110, isAvailable: true, isBestSeller: false, description: 'Tropical mango sorbet with a tangy citrus finish.', imageUrl: 'https://images.unsplash.com/photo-1560008581-09826d1de69e?w=400' },
  { _id: 'd4', name: 'Unicorn Cake',    category: 'cake',       price: 650, isAvailable: true, isBestSeller: true,  description: 'A magical 6-layer vanilla cake with rainbow frosting.', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400' },
  { _id: 'd5', name: 'Truffle Delight', category: 'cake',       price: 580, isAvailable: true, isBestSeller: false, description: 'Dense chocolate truffle cake dusted with cocoa.', imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400' },
  { _id: 'd6', name: 'Choco Chip Cookie', category: 'cookie',   price: 60,  isAvailable: true, isBestSeller: true,  description: 'Warm, gooey cookies loaded with chocolate chips.', imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400' },
  { _id: 'd7', name: 'Oreo Cookie',     category: 'cookie',     price: 55,  isAvailable: false,isBestSeller: false, description: 'Crunchy Oreo-crusted cookies with cream filling.', imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400' },
  { _id: 'd8', name: 'Dark Truffle Bar', category: 'chocolate', price: 180, isAvailable: true, isBestSeller: true,  description: '72% dark chocolate bar with hazelnut praline.', imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400' },
];

const BestSellers = ({ isDarkMode }) => {
  const { addToCart, totalItems } = useCart();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity]   = useState(1);
  const [addedMsg, setAddedMsg]   = useState(false);

  // Fetch from backend, fall back to demo data
  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data.products.length ? data.products : DEMO_PRODUCTS);
      } catch {
        setProducts(DEMO_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = activeCategory === 'all'
    ? products
    : products.filter((p) => p.category === activeCategory);

  const openModal = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setAddedMsg(false);
  };

  const closeModal = () => setSelectedProduct(null);

  const handleAddToCart = () => {
    addToCart(selectedProduct, quantity);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2000);
  };

  return (
    <div className={`bs-page ${isDarkMode ? 'bs-dark' : 'bs-light'}`}>

      {/* Header */}
      <div className="bs-header">
        <h1 className="bs-title">Our Best Sellers 🍨</h1>
        <p className="bs-subtitle">Hand-picked favourites, freshly made daily</p>
      </div>

      {/* Category tabs */}
      <div className="bs-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`bs-tab ${activeCategory === cat.key ? 'bs-tab-active' : ''}`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="bs-loading">Loading delicious treats... 🍦</div>
      ) : (
        <div className="bs-grid">
          {filtered.map((product) => (
            <div
              key={product._id}
              className={`bs-card ${!product.isAvailable ? 'bs-card-unavailable' : ''}`}
              onClick={() => product.isAvailable && openModal(product)}
            >
              {product.isBestSeller && (
                <div className="bs-badge">⭐ Best Seller</div>
              )}
              {!product.isAvailable && (
                <div className="bs-badge bs-badge-out">Sold Out</div>
              )}
              <div className="bs-img-wrap">
                <img
                  src={product.imageUrl || 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400'}
                  alt={product.name}
                  className="bs-img"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400'; }}
                />
              </div>
              <div className="bs-card-body">
                <h3 className="bs-card-name">{product.name}</h3>
                <p className="bs-card-desc">{product.description}</p>
                <div className="bs-card-footer">
                  <span className="bs-price">₹{product.price}</span>
                  <button
                    className="bs-add-btn"
                    disabled={!product.isAvailable}
                    onClick={(e) => { e.stopPropagation(); product.isAvailable && openModal(product); }}
                  >
                    {product.isAvailable ? 'Add +' : 'Unavailable'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedProduct && (
        <div className="bs-modal-overlay" onClick={closeModal}>
          <div className="bs-modal" onClick={(e) => e.stopPropagation()}>
            <button className="bs-modal-close" onClick={closeModal}>✕</button>
            <div className="bs-modal-img-wrap">
              <img
                src={selectedProduct.imageUrl || 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400'}
                alt={selectedProduct.name}
                className="bs-modal-img"
              />
            </div>
            <div className="bs-modal-body">
              {selectedProduct.isBestSeller && (
                <span className="bs-badge" style={{ marginBottom: '8px', display: 'inline-block' }}>⭐ Best Seller</span>
              )}
              <h2 className="bs-modal-name">{selectedProduct.name}</h2>
              <p className="bs-modal-desc">{selectedProduct.description}</p>

              {selectedProduct.ingredients?.length > 0 && (
                <div className="bs-modal-ingredients">
                  <strong>Ingredients:</strong> {selectedProduct.ingredients.join(', ')}
                </div>
              )}

              <div className="bs-modal-footer">
                <span className="bs-modal-price">₹{selectedProduct.price}</span>

                <div className="bs-qty">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity((q) => q + 1)}>+</button>
                </div>

                <button
                  className="bs-modal-add"
                  onClick={handleAddToCart}
                >
                  {addedMsg ? '✓ Added!' : `Add to Cart — ₹${selectedProduct.price * quantity}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating cart bubble */}
      {totalItems > 0 && (
        <div className="bs-cart-bubble">
          🛒 {totalItems} item{totalItems > 1 ? 's' : ''} in cart
        </div>
      )}
    </div>
  );
};

export default BestSellers;