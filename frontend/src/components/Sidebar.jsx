import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FaHome, 
  FaSignInAlt, 
  FaUserPlus, 
  FaSignOutAlt,
  FaChalkboardTeacher,
  FaCloudUploadAlt,
  FaGraduationCap,
  FaBookmark
} from 'react-icons/fa';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'bg-emerald-700' : '';

  return (
    <div 
      className={`bg-gray-800 text-white min-h-screen flex flex-col fixed left-0 top-0 transition-all duration-300 ease-in-out z-50 ${isHovered ? 'w-64' : 'w-20'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-4 border-b border-gray-700 flex items-center h-20 overflow-hidden whitespace-nowrap">
        <div className="min-w-[3rem] flex justify-center">
            <FaGraduationCap className="text-2xl text-emerald-500" />
        </div>
        <div className={`ml-2 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <h1 className="text-xl font-bold">EduPlatform</h1>
            {user && <p className="text-xs text-gray-400 mt-1 truncate max-w-[10rem]">{user.email}</p>}
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-2 overflow-x-hidden">
        {user ? (
          <>
            <SidebarLink to="/" icon={<FaHome />} label="Dashboard" isActive={isActive('/')} isHovered={isHovered} />
            <SidebarLink to="/bookmarks" icon={<FaBookmark />} label="My Bookmarks" isActive={isActive('/bookmarks')} isHovered={isHovered} />
            
            {(user.role === 'LECTURER' || user.role === 'ADMIN') && (
              <>
                 <div className={`text-gray-500 text-xs uppercase font-semibold mt-4 mb-2 pl-4 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0 h-0'}`}>
                    Lecturer Actions
                 </div>
                 <SidebarLink to="/upload" icon={<FaCloudUploadAlt />} label="Upload Material" isActive={isActive('/upload')} isHovered={isHovered} />
              </>
            )}
            
            {user.role === 'ADMIN' && (
              <>
                <div className={`text-gray-500 text-xs uppercase font-semibold mt-4 mb-2 pl-4 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0 h-0'}`}>
                    Admin Actions
                </div>
                <SidebarLink to="/admin/users" icon={<FaChalkboardTeacher />} label="Manage Users" isActive={isActive('/admin/users')} isHovered={isHovered} />
              </>
            )}
          </>
        ) : (
          <>
            <SidebarLink to="/login" icon={<FaSignInAlt />} label="Login" isActive={isActive('/login')} isHovered={isHovered} />
            <SidebarLink to="/register" icon={<FaUserPlus />} label="Register" isActive={isActive('/register')} isHovered={isHovered} />
          </>
        )}
      </nav>

      {user && (
        <div className="p-4 border-t border-gray-700 overflow-hidden">
          <button 
            onClick={handleLogout}
            className="flex items-center p-2 w-full rounded hover:bg-red-600 transition whitespace-nowrap"
            title="Logout"
          >
            <div className="min-w-[2rem] flex justify-center">
                <FaSignOutAlt />
            </div>
            <span className={`ml-3 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

const SidebarLink = ({ to, icon, label, isActive, isHovered }) => (
    <Link 
        to={to} 
        className={`flex items-center p-3 rounded hover:bg-gray-700 transition whitespace-nowrap ${isActive}`}
        title={!isHovered ? label : ''}
    >
        <div className="min-w-[2rem] flex justify-center text-xl">
            {icon}
        </div>
        <span className={`ml-3 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            {label}
        </span>
    </Link>
);

export default Sidebar;
