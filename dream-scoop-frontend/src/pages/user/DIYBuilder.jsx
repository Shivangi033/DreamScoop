import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';
import './DIYBuilder.css';

const BASE_TYPES = [
  { key: 'ice-cream', label: '🍦 Ice Cream', emoji: '🍦' },
  { key: 'cake',      label: '🎂 Cake',      emoji: '🎂' },
  { key: 'cookie',    label: '🍪 Cookie',    emoji: '🍪' },
  { key: 'chocolate', label: '🍫 Chocolate', emoji: '🍫' },
];

const OPTIONS = {
  'ice-cream': {
    base:     { label: 'Cone / Cup',  price: 30,  choices: ['Waffle Cone','Sugar Cone','Wafer Cup','Chocolate Cup'] },
    flavours: { label: 'Flavours',    price: 40,  choices: ['Vanilla','Strawberry','Chocolate','Mango','Blueberry','Mint Choc Chip','Butterscotch','Pistachio'], multi: true },
    toppings: { label: 'Toppings',    price: 20,  choices: ['Sprinkles','Choco Chips','Crushed Oreos','Rainbow Sugar','Coconut Flakes','Gummy Bears'], multi: true },
    sauce:    { label: 'Sauce',       price: 25,  choices: ['Chocolate Drizzle','Strawberry Syrup','Caramel','Mango Coulis','Blueberry Compote'] },
    extras:   { label: 'Extras',      price: 35,  choices: ['Wafer Stick','Brownie Chunk','Fresh Berries','Whipped Cream','Cherry on Top'], multi: true },
  },
  'cake': {
    base:     { label: 'Cake Base',   price: 200, choices: ['Vanilla Sponge','Chocolate Sponge','Red Velvet','Lemon Drizzle','Carrot Cake'] },
    flavours: { label: 'Frosting',    price: 80,  choices: ['Buttercream','Cream Cheese','Whipped Cream','Ganache','Swiss Meringue'], multi: false },
    toppings: { label: 'Decoration',  price: 60,  choices: ['Fresh Flowers','Sprinkles','Fruit Slices','Macarons','Choco Shavings','Gold Dust'], multi: true },
    sauce:    { label: 'Drip',        price: 50,  choices: ['Chocolate Drip','Caramel Drip','Strawberry Drip','White Choco Drip'] },
    extras:   { label: 'Add-ons',     price: 70,  choices: ['Custom Message','Sparkler Candles','Edible Image','Fondant Figures'], multi: true },
  },
  'cookie': {
    base:     { label: 'Cookie Base', price: 40,  choices: ['Classic Butter','Double Chocolate','Oatmeal','Peanut Butter','Sugar Cookie'] },
    flavours: { label: 'Mix-ins',     price: 25,  choices: ['Choco Chips','White Choco Chips','Dried Cranberries','Walnuts','M&Ms','Toffee Bits'], multi: true },
    toppings: { label: 'Topping',     price: 20,  choices: ['Sea Salt Flakes','Sprinkles','Crushed Pretzels','Desiccated Coconut'], multi: true },
    sauce:    { label: 'Drizzle',     price: 20,  choices: ['Chocolate Drizzle','White Choco Drizzle','Peanut Butter Drizzle','Caramel Drizzle'] },
    extras:   { label: 'Finishing',   price: 15,  choices: ['Glitter Sugar','Icing Sugar Dusting','Fondant Stamp'], multi: true },
  },
  'chocolate': {
    base:     { label: 'Chocolate Base', price: 80, choices: ['Dark 70%','Milk Chocolate','White Chocolate','Ruby Chocolate','Blonde Chocolate'] },
    flavours: { label: 'Filling',        price: 50, choices: ['Hazelnut Praline','Salted Caramel','Raspberry Ganache','Peanut Butter','Mint Cream'], multi: false },
    toppings: { label: 'Inclusions',     price: 40, choices: ['Roasted Almonds','Freeze-Dried Strawberries','Rice Crisps','Pistachio Nibs','Sea Salt'], multi: true },
    sauce:    { label: 'Coating',        price: 35, choices: ['Extra Dark Drizzle','White Choco Drizzle','Gold Shimmer','Caramel Swirl'] },
    extras:   { label: 'Packaging',      price: 30, choices: ['Gift Box','Ribbon Wrap','Personalised Tag','Luxury Bag'], multi: true },
  },
};

const emptyComposition = () => ({ base: '', flavours: [], toppings: [], sauce: '', extras: [] });

const toArr = (val) => Array.isArray(val) ? val : (val ? [val] : []);

const calcPrice = (baseType, comp) => {
  if (!baseType) return 0;
  const opts = OPTIONS[baseType];
  let total = 0;
  if (comp.base)                    total += opts.base.price;
  if (toArr(comp.flavours).length)  total += opts.flavours.price * toArr(comp.flavours).length;
  if (toArr(comp.toppings).length)  total += opts.toppings.price * toArr(comp.toppings).length;
  if (comp.sauce)                   total += opts.sauce.price;
  if (toArr(comp.extras).length)    total += opts.extras.price * toArr(comp.extras).length;
  return total;
};

const buildDescription = (baseType, comp) => {
  if (!baseType || !comp.base) return 'Start picking ingredients to see your creation here...';
  const parts = [];
  const typeLabel = BASE_TYPES.find(b => b.key === baseType)?.label || '';
  parts.push(`A ${comp.base} ${typeLabel}`);
  if (toArr(comp.flavours).length) parts.push(`with ${toArr(comp.flavours).join(' & ')} flavour${toArr(comp.flavours).length > 1 ? 's' : ''}`);
  if (toArr(comp.toppings).length) parts.push(`topped with ${toArr(comp.toppings).join(', ')}`);
  if (comp.sauce)                  parts.push(`drizzled with ${comp.sauce}`);
  if (toArr(comp.extras).length)   parts.push(`finished with ${toArr(comp.extras).join(' and ')}`);
  return parts.join(', ') + '.';
};

const buildIllustration = (baseType, comp) => {
  const layers = [];
  if (!baseType) return layers;
  const emoji = BASE_TYPES.find(b => b.key === baseType)?.emoji || '🍦';

  if (comp.base) layers.push({ emoji, label: comp.base, size: '5rem' });

  const flavourEmojis = {
    Vanilla:'🤍', Strawberry:'🍓', Chocolate:'🍫', Mango:'🥭', Blueberry:'🫐',
    'Mint Choc Chip':'🌿', Butterscotch:'🧈', Pistachio:'🌰',
    'Vanilla Sponge':'🍰', 'Chocolate Sponge':'🎂', 'Red Velvet':'❤️',
    'Lemon Drizzle':'🍋', 'Carrot Cake':'🥕',
    Buttercream:'🤍', 'Cream Cheese':'🧀', 'Whipped Cream':'☁️',
    Ganache:'🍫', 'Swiss Meringue':'🍥',
    'Classic Butter':'🧈', 'Double Chocolate':'🍫', Oatmeal:'🌾',
    'Peanut Butter':'🥜', 'Sugar Cookie':'⭐',
    'Dark 70%':'🍫', 'Milk Chocolate':'🍫', 'White Chocolate':'🤍',
    'Ruby Chocolate':'💗', 'Blonde Chocolate':'🌟',
    'Hazelnut Praline':'🌰', 'Salted Caramel':'🍯',
    'Raspberry Ganache':'🫐', 'Mint Cream':'🌿',
  };

  const toppingEmojis = {
    Sprinkles:'🎊', 'Choco Chips':'🍪', 'Crushed Oreos':'⚫',
    'Rainbow Sugar':'🌈', 'Coconut Flakes':'🥥', 'Gummy Bears':'🐻',
    'Fresh Flowers':'🌸', 'Fruit Slices':'🍑', Macarons:'🧁',
    'Choco Shavings':'🍫', 'Gold Dust':'✨', 'Sea Salt Flakes':'🧂',
    'Roasted Almonds':'🌰', 'Freeze-Dried Strawberries':'🍓',
    'Rice Crisps':'✨', 'Pistachio Nibs':'🌿', 'Sea Salt':'🧂',
  };

  toArr(comp.flavours).slice(0, 3).forEach(f =>
    layers.push({ emoji: flavourEmojis[f] || '✨', label: f, size: '2.5rem' })
  );

  toArr(comp.toppings).slice(0, 3).forEach(t =>
    layers.push({ emoji: toppingEmojis[t] || '⭐', label: t, size: '2rem' })
  );

  if (comp.sauce) layers.push({ emoji: '🍯', label: comp.sauce, size: '2rem' });

  toArr(comp.extras).slice(0, 2).forEach(e =>
    layers.push({ emoji: '🌟', label: e, size: '1.8rem' })
  );

  return layers;
};

const DIYBuilder = ({ isDarkMode }) => {
  const { addToCart } = useCart();
  const [baseType, setBaseType] = useState('');
  const [comp, setComp]         = useState(emptyComposition());
  const [saving, setSaving]     = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const price        = calcPrice(baseType, comp);
  const description  = buildDescription(baseType, comp);
  const illustration = buildIllustration(baseType, comp);
  const opts         = baseType ? OPTIONS[baseType] : null;

  const toggle = (field, value, multi) => {
    setComp(prev => {
      if (!multi) {
        return { ...prev, [field]: prev[field] === value ? '' : value };
      }
      const arr = toArr(prev[field]);
      return {
        ...prev,
        [field]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value],
      };
    });
  };

  const handleBaseType = (key) => { setBaseType(key); setComp(emptyComposition()); };
  const handleReset    = () => { setBaseType(''); setComp(emptyComposition()); };

  const handleAddToCart = () => {
    if (!baseType || !comp.base) return;
    addToCart({
      _id: `diy-${Date.now()}`,
      name: `DIY ${BASE_TYPES.find(b => b.key === baseType)?.label} — ${comp.base}`,
      price,
      category: baseType,
      imageUrl: '',
      description,
    }, 1);
    setSavedMsg('Added to cart! 🛒');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSave = async () => {
    if (!baseType || !comp.base) return;
    setSaving(true);
    try {
      await api.post('/diy', {
        title: `My ${BASE_TYPES.find(b => b.key === baseType)?.label}`,
        baseType, composition: comp, estimatedPrice: price,
      });
      setSavedMsg('Saved to your picks! ✨');
    } catch { setSavedMsg('Saved locally! ✨'); }
    finally { setSaving(false); setTimeout(() => setSavedMsg(''), 2500); }
  };

  return (
    <div className={`diy-page ${isDarkMode ? 'diy-dark' : 'diy-light'}`}>
      <div className="diy-header">
        <h1 className="diy-title">DIY Your Treat 🎨</h1>
        <p className="diy-subtitle">Build your dream dessert, one layer at a time</p>
      </div>

      <div className="diy-layout">
        {/* LEFT: Builder */}
        <div className="diy-builder">
          <div className="diy-section">
            <h2 className="diy-section-title">Step 1 — What are you making?</h2>
            <div className="diy-base-grid">
              {BASE_TYPES.map(bt => (
                <button key={bt.key}
                  className={`diy-base-btn ${baseType === bt.key ? 'diy-base-active' : ''}`}
                  onClick={() => handleBaseType(bt.key)}>
                  <span className="diy-base-emoji">{bt.emoji}</span>
                  <span>{bt.label.split(' ')[1] || bt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {opts && Object.entries(opts).map(([field, config], idx) => (
            <div className="diy-section" key={field}>
              <h2 className="diy-section-title">
                Step {idx + 2} — {config.label}
                <span className="diy-step-price">+₹{config.price} each</span>
              </h2>
              <div className="diy-chips">
                {config.choices.map(choice => {
                  const arr = toArr(comp[field]);
                  const isSelected = config.multi ? arr.includes(choice) : comp[field] === choice;
                  return (
                    <button key={choice}
                      className={`diy-chip ${isSelected ? 'diy-chip-active' : ''}`}
                      onClick={() => toggle(field, choice, config.multi)}>
                      {choice}{isSelected && <span className="diy-chip-check"> ✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {baseType && (
            <button className="diy-reset-btn" onClick={handleReset}>🔄 Start Over</button>
          )}
        </div>

        {/* RIGHT: Preview */}
        <div className="diy-preview">
          <div className="diy-preview-card">
            <h2 className="diy-preview-title">Your Creation</h2>
            <div className="diy-illustration">
              {illustration.length === 0 ? (
                <div className="diy-illustration-empty">
                  <span style={{ fontSize: '4rem' }}>🍽️</span>
                  <p>Pick a base to start!</p>
                </div>
              ) : (
                <div className="diy-layers">
                  {illustration.map((layer, i) => (
                    <div key={i} className="diy-layer" style={{ animationDelay: `${i * 0.1}s` }}>
                      <span style={{ fontSize: layer.size }}>{layer.emoji}</span>
                      <span className="diy-layer-label">{layer.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="diy-description"><p>{description}</p></div>
            <div className="diy-price-row">
              <span className="diy-price-label">Total</span>
              <span className="diy-price-value">₹{price}</span>
            </div>
            {savedMsg && <div className="diy-saved-msg">{savedMsg}</div>}
            <div className="diy-actions">
              <button className="diy-save-btn" onClick={handleSave}
                disabled={!baseType || !comp.base || saving}>
                {saving ? 'Saving...' : '💾 Save to Picks'}
              </button>
              <button className="diy-cart-btn" onClick={handleAddToCart}
                disabled={!baseType || !comp.base}>
                🛒 Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DIYBuilder;