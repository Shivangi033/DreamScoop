// src/pages/cafe/CafeDashboard.jsx
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const CafeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div style={{ padding: '40px', fontFamily: 'Poppins, sans-serif', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'Modak, cursive', color: '#0f6e56', fontSize: '2.5rem' }}>
        ☕ Cafe Dashboard
      </h1>
      <p style={{ color: '#555' }}>Logged in as <strong>{user?.name}</strong> (cafe)</p>
      <p style={{ color: '#999', fontSize: '0.9rem' }}>Full cafe dashboard coming in Step 4</p>
      <button onClick={async () => { await logout(); navigate('/login'); }}
        style={{ marginTop: '24px', padding: '10px 24px', background: '#0f6e56', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer' }}>
        Logout
      </button>
    </div>
  );
};

// src/pages/admin/AdminDashboard.jsx
export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div style={{ padding: '40px', fontFamily: 'Poppins, sans-serif', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'Modak, cursive', color: '#854f0b', fontSize: '2.5rem' }}>
        ⚙️ Admin Panel
      </h1>
      <p style={{ color: '#555' }}>Logged in as <strong>{user?.name}</strong> (admin)</p>
      <p style={{ color: '#999', fontSize: '0.9rem' }}>Full admin panel coming in Step 7</p>
      <button onClick={async () => { await logout(); navigate('/login'); }}
        style={{ marginTop: '24px', padding: '10px 24px', background: '#854f0b', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer' }}>
        Logout
      </button>
    </div>
  );
};