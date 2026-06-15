import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// allowedRoles: array of roles that can access this route e.g. ['user'] ['cafe','admin']
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#ff6eb4',
        fontFamily: 'Modak, cursive',
        letterSpacing: '2px',
      }}>
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their correct dashboard if they hit the wrong branch
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'cafe') return <Navigate to="/cafe" replace />;
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default ProtectedRoute;