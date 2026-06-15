import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Account = ({ isDarkMode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '80vh',
      paddingTop: '80px',
      fontFamily: "'Luckiest Guy', system-ui",
      position: 'relative',
      zIndex: 1
    }}>
      {/* Profile Scoop */}
      <div style={{
        width: '150px',
        height: '150px',
        backgroundColor: isDarkMode ? '#ff00ff' : '#ff8fec',
        borderRadius: '50% 50% 40% 40%',
        border: '5px solid white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '4rem',
        boxShadow: isDarkMode ? '0 0 20px #ff00ff' : '0 10px 20px rgba(0,0,0,0.1)'
      }}>
        👤
      </div>

      <h1 style={{ 
        marginTop: '20px', 
        color: isDarkMode ? '#ffffff' : '#ff69b4',
        textShadow: isDarkMode ? '0 0 10px #ff00ff' : '2px 2px 0px white'
      }}>
        Hello, {user?.name || 'Sweet Tooth'}!
      </h1>

      <div style={{
        background: isDarkMode ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)',
        padding: '30px',
        borderRadius: '25px',
        marginTop: '20px',
        width: 'min(90%, 400px)',
        color: isDarkMode ? '#fff' : '#333',
        textAlign: 'left',
        border: isDarkMode ? '2px solid #ff00ff' : '2px solid #ff8fec'
      }}>
        <p><strong>Name:</strong> {user?.name || 'Shivangi'}</p>
        <p><strong>Email:</strong> {user?.email || ''}</p>
        <p><strong>Favorite Flavor:</strong> Strawberry Sprinkles 🍓</p>
        <p><strong>Membership:</strong> Golden Cone 🍦</p>
        
        <button style={{
          width: '100%',
          padding: '10px',
          marginTop: '10px',
          borderRadius: '15px',
          border: 'none',
          backgroundColor: isDarkMode ? '#9c27b0' : '#ff69b4',
          color: 'white',
          fontFamily: 'Modak',
          cursor: 'pointer',
          fontSize: '1rem',
        }}>
          Edit Profile
        </button>

        <button 
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '10px',
            marginTop: '10px',
            borderRadius: '15px',
            border: '2px solid #ff4081',
            backgroundColor: 'transparent',
            color: isDarkMode ? '#ff6eb4' : '#d63384',
            fontFamily: 'Modak',
            cursor: 'pointer',
            fontSize: '1rem',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.target.style.backgroundColor = '#ff4081' && (e.target.style.color = 'white')}
          onMouseLeave={e => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = isDarkMode ? '#ff6eb4' : '#d63384'; }}
        >
          Logout 👋
        </button>
      </div>
    </div>
  );
};

export default Account;