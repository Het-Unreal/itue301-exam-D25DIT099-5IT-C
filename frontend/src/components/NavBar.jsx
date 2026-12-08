import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const homePath = !token
    ? '/'
    : role === 'doctor'
      ? '/doctor'
      : role === 'admin'
        ? '/admin'
        : '/my-appointments';

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to={homePath} className="brand-link">
          MediSlot
        </Link>
      </div>
      <div className="nav-links">
        {!token ? (
          <Link to="/" className="nav-link">
            Login
          </Link>
        ) : (
          <>
            {role === 'patient' && (
              <>
                <Link to="/book" className="nav-link">
                  Book Appointment
                </Link>
                <Link to="/my-appointments" className="nav-link">
                  My Appointments
                </Link>
              </>
            )}
            {role === 'doctor' && (
              <Link to="/doctor" className="nav-link">
                Doctor Panel
              </Link>
            )}
            {role === 'admin' && (
              <Link to="/admin" className="nav-link">
                Admin Panel
              </Link>
            )}
            <span className="nav-user">
              {user?.name || 'User'} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
