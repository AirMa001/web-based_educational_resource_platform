import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-emerald-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold tracking-wide">
          EduPlatform
        </Link>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <span className="flex items-center gap-2">
                <FaUserCircle /> {user.email} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm flex items-center gap-2 transition"
              >
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <div className="space-x-4">
              <Link to="/login" className="hover:text-emerald-200">Login</Link>
              <Link to="/register" className="bg-white text-emerald-600 px-4 py-1 rounded hover:bg-gray-100 transition">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;