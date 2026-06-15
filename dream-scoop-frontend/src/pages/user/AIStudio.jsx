import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import './AIStudio.css';

const EXAMPLE_PROMPTS = [
  "A dreamy strawberry ice cream with gold dust and macarons",
  "Dark chocolate cake with raspberry filling and edible flowers",
  "Matcha cookie with white chocolate drizzle and sea salt",
  "Ruby chocolate bar with hazelnut praline and rose petals",
];

const CATEGORY_EMOJI = {
  'ice-cream': '🍦',
  'cake': '🎂',
  'cookie': '🍪',
  'chocolate': '🍫',
};

// Visual preview from AI result
const AIVisual = ({ result }) => {
  if (!result) return null;
  const emoji = CATEGORY_EMOJI[result.category] || '🍨';
  const colors = result.colors || ['#ffb3d9', '#ffd6ec', '#fff0f8'];

  return (
    <div className="ai-visual" style={{
      background: `radial-gradient(circle at 50% 60%, ${colors[0]}cc 0%, ${colors[1]}88 50%, ${colors[2]} 100%)`
    }}>
      <div className="ai-visual-emoji">{emoji}</div>
      <div className="ai-visual-toppings">
        {result.toppings?.slice(0, 4).map((t, i) => (
          <span key={i} className="ai-visual-topping" style={{
            animationDelay: `${i * 0.15}s`,
            top: `${20 + Math.sin(i * 1.5) * 30}%`,
            left: `${10 + (i * 22)}%`,
          }}>{t.emoji}</span>
        ))}
      </div>
    </div>
  );
};

const AIStudio = ({ isDarkMode }) => {
  const { addToCart } = useCart();
  const [prompt, setPrompt]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState('');
  const [msg, setMsg]             = useState('');

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 2500); };

  const generateDesign = async (userPrompt) => {
    if (!userPrompt.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are a creative dessert designer for Dream Scoop cafe. Based on this prompt: "${userPrompt}"

Design a dessert and respond ONLY with a valid JSON object (no markdown, no backticks, just raw JSON):
{
  "name": "creative dessert name",
  "category": "ice-cream" or "cake" or "cookie" or "chocolate",
  "description": "2-3 sentence poetic description of the dessert",
  "base": "the base ingredient",
  "flavours": ["flavour1", "flavour2"],
  "toppings": [
    {"name": "topping name", "emoji": "emoji"},
    {"name": "topping name", "emoji": "emoji"},
    {"name": "topping name", "emoji": "emoji"}
  ],
  "sauce": "sauce or drizzle name",
  "estimatedPrice": number between 80 and 800,
  "colors": ["#hexcolor1", "#hexcolor2", "#hexcolor3"],
  "chefNote": "one sentence fun tip or pairing suggestion from the chef"
}`
          }]
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || 'API error');
      }

      const text = data.content?.[0]?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);

    } catch (err) {
      // Fallback demo result if API fails
      setResult(getFallbackResult(userPrompt));
      setError('');
    } finally {
      setLoading(false);
    }
  };

  const getFallbackResult = (userPrompt) => {
    const lower = userPrompt.toLowerCase();
    const isCake = lower.includes('cake');
    const isCookie = lower.includes('cookie');
    const isChoco = lower.includes('chocolate') || lower.includes('choco');

    return {
      name: `Dream ${userPrompt.split(' ').slice(0, 3).join(' ')}`,
      category: isCake ? 'cake' : isCookie ? 'cookie' : isChoco ? 'chocolate' : 'ice-cream',
      description: `A magical creation inspired by your vision. Crafted with love and the finest ingredients, this dessert brings your dream to life in every bite.`,
      base: isCake ? 'Vanilla Sponge' : isCookie ? 'Butter Cookie' : isChoco ? 'Dark Chocolate' : 'Waffle Cone',
      flavours: ['Vanilla', 'Strawberry'],
      toppings: [
        { name: 'Sprinkles', emoji: '🌈' },
        { name: 'Gold Dust', emoji: '✨' },
        { name: 'Fresh Berries', emoji: '🍓' },
      ],
      sauce: 'Caramel Drizzle',
      estimatedPrice: 220,
      colors: ['#ffb3d9', '#ffd6ec', '#fff0f8'],
      chefNote: 'Best enjoyed chilled on a warm afternoon!'
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    generateDesign(prompt);
  };

  const handleExample = (example) => {
    setPrompt(example);
    generateDesign(example);
  };

  const handleAddToCart = () => {
    if (!result) return;
    addToCart({
      _id: `ai-${Date.now()}`,
      name: result.name,
      price: result.estimatedPrice,
      category: result.category,
      isDIY: true,
      isAI: true,
      description: result.description,
    }, 1);
    showMsg('Added to cart! 🛒');
  };

  return (
    <div className={`ai-page ${isDarkMode ? 'ai-dark' : 'ai-light'}`}>

      {/* Header */}
      <div className="ai-header">
        <h1 className="ai-title">AI Design Studio ✨</h1>
        <p className="ai-subtitle">Describe your dream dessert and watch it come to life</p>
      </div>

      {/* Prompt form */}
      <div className="ai-form-card">
        <form onSubmit={handleSubmit} className="ai-form">
          <div className="ai-input-wrap">
            <textarea
              className="ai-input"
              placeholder="Describe your dream dessert... e.g. 'A magical lavender ice cream with edible flowers and honey drizzle'"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              rows={3}
              disabled={loading}
            />
            <button
              type="submit"
              className="ai-generate-btn"
              disabled={loading || !prompt.trim()}
            >
              {loading ? (
                <span className="ai-loading-dots">
                  <span>·</span><span>·</span><span>·</span>
                </span>
              ) : '✨ Generate'}
            </button>
          </div>
        </form>

        {/* Example prompts */}
        <div className="ai-examples">
          <span className="ai-examples-label">Try:</span>
          {EXAMPLE_PROMPTS.map((ex, i) => (
            <button
              key={i}
              className="ai-example-chip"
              onClick={() => handleExample(ex)}
              disabled={loading}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="ai-thinking">
          <div className="ai-thinking-icon">🧁</div>
          <p>Claude is designing your dream dessert...</p>
          <div className="ai-progress">
            <div className="ai-progress-bar"/>
          </div>
        </div>
      )}

      {/* Error */}
      {error && <div className="ai-error">{error}</div>}

      {/* Result */}
      {result && !loading && (
        <div className="ai-result">

          {/* Left — visual */}
          <div className="ai-result-visual">
            <AIVisual result={result} />
            <div className="ai-result-price">₹{result.estimatedPrice}</div>
          </div>

          {/* Right — details */}
          <div className="ai-result-details">
            <div className="ai-result-category">
              {CATEGORY_EMOJI[result.category]} {result.category?.replace('-', ' ')}
            </div>
            <h2 className="ai-result-name">{result.name}</h2>
            <p className="ai-result-desc">{result.description}</p>

            <div className="ai-result-ingredients">
              <div className="ai-ingredient-row">
                <span className="ai-ingredient-label">Base</span>
                <span className="ai-ingredient-value">{result.base}</span>
              </div>
              {result.flavours?.length > 0 && (
                <div className="ai-ingredient-row">
                  <span className="ai-ingredient-label">Flavours</span>
                  <span className="ai-ingredient-value">{result.flavours.join(', ')}</span>
                </div>
              )}
              {result.toppings?.length > 0 && (
                <div className="ai-ingredient-row">
                  <span className="ai-ingredient-label">Toppings</span>
                  <span className="ai-ingredient-value">
                    {result.toppings.map(t => `${t.emoji} ${t.name}`).join(' · ')}
                  </span>
                </div>
              )}
              {result.sauce && (
                <div className="ai-ingredient-row">
                  <span className="ai-ingredient-label">Sauce</span>
                  <span className="ai-ingredient-value">{result.sauce}</span>
                </div>
              )}
            </div>

            {result.chefNote && (
              <div className="ai-chef-note">
                👨‍🍳 <em>{result.chefNote}</em>
              </div>
            )}

            {msg && <div className="ai-msg">{msg}</div>}

            <div className="ai-result-actions">
              <button className="ai-retry-btn" onClick={() => generateDesign(prompt)}>
                🔄 Regenerate
              </button>
              <button className="ai-cart-btn" onClick={handleAddToCart}>
                🛒 Add to Cart — ₹{result.estimatedPrice}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIStudio;