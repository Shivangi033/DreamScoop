// src/pages/Home.jsx
import { useState } from 'react'; // Import useState for hover logic
import FlowingMenu from '../../components/FlowingMenu'

const demoItems = [
  { link: '/best-sellers', text: 'Our Best Sellers', image: 'https://imgs.search.brave.com/dCemVK-n78fr-f67iuq5qkhd4FOfdKbc7sjHrdwN_lI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly90aHVt/YnMuZHJlYW1zdGlt/ZS5jb20vYi9pY2Ut/Y3JlYW0tY2hvY29s/YXRlLXZhbmlsbGEt/c3RyYXdiZXJyeS1p/Y2UtY3JlYW0tMTIw/OTgxMzM5LmpwZw' },
  { link: '/diy', text: 'DIY your Cone', image: 'https://media.gettyimages.com/id/469711614/vector/ice-cream-cones.jpg?s=612x612&w=0&k=20&c=yFeNx2XvTu0uhXxVB_PGcgKTy3HnA0net8Zy5nWEe7A=' },
  { link: '/previous-picks', text: 'Previous Picks', image: 'https://imgs.search.brave.com/pmVzHdu5GSjM7iDfR0bbnc2ewSdFGtKuqXu-0ZHIlrU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzA2LzI0/L2ZiLzA2MjRmYjE5/MWE1OWRmM2EyODI0/OGIzYTcyYTM0OTRj/LmpwZw' },
{ link: '/ai-studio', text: 'AI Design Studio', image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400' },
]

const Home = ({ isDarkMode }) => {
  // 1. State to track hover
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: 'calc(100vh - 70px)', 
      position: 'relative',
    }}>
      
      {/* 2. THE OVERLAY SCREEN: Appears on hover */}
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: isDarkMode ? 'rgba(54, 3, 80, 0.85)' : 'rgba(255, 143, 236, 0.85)',
        zIndex: 20, // Sit above Ballpit (0) but below Navbar (1000)
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 0.4s ease, visibility 0.4s ease',
        opacity: isHovering ? 1 : 0,
        visibility: isHovering ? 'visible' : 'hidden',
        pointerEvents: 'none', // Critical: allows mouse leave to trigger
        fontFamily: "'Luckiest Guy', system-ui"
      }}>
        <h2 style={{ color: 'white', fontSize: '3.5rem', marginBottom: '10px' }}>🍦take creativity to a next level🍦</h2>
        <p style={{ color: 'white', fontSize: '1.8rem' }}>Mix and match flavors, toppings, and more!</p>
        <div className="description-container">
        <p className="hero-description" style={{ color: 'white', fontSize: '1.2rem' }}> <b>
           Mix flavors, add toppings, and design your perfect treat🍨. Play, customize, and enjoy every scoop🥰!</b> </p>
      </div>
      </div>

      <div className="home-container" style={{ textAlign: 'center', zIndex: 25 }}>
        {/* 3. HEADING TRIGGER */}
       <h1 
  className="main-heading" 
  onMouseEnter={() => setIsHovering(true)}
  onMouseLeave={() => setIsHovering(false)}
  style={{ 
    paddingLeft: '70px',
    marginBottom: '700px', 
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: "'Modak', cursive",
    fontSize: 'clamp(3rem, 8vw, 7rem)',
    color: isDarkMode ? '#300330' : '#1a1a1a',
    textShadow: isDarkMode 
      ? '0 0 20px #000000' 
      : '3px 3px 0px #000000',
    letterSpacing: '2px',
    position: 'relative',
    zIndex: 25,
  }}
>
  Dream Scoop 🍦
</h1>

        <div style={{ 
          position: 'absolute', 
          bottom: '170px', 
          left: '50%', 
          transform: 'translateX(-50%)', 
          width: 'min(100%, 900px)', 
          zIndex: 11,
          fontFamily: "'Luckiest Guy', system-ui" 
        }}>
          <FlowingMenu 
            items={demoItems} 
            speed={20}
            textColor={isDarkMode ? "#3c0457" : "#e97ebc"} 
            marqueeTextColor={isDarkMode ? "#0e0d0e" : "#060010"}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;