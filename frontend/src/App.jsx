import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useContext, lazy, Suspense } from 'react';
import LoadingSpinner from './components/LoadingSpinner';

// Eager load Sidebar layout as it's used everywhere once logged in
import Sidebar from './components/Sidebar';

// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ManageUsers = lazy(() => import('./pages/ManageUsers'));
const UploadMaterial = lazy(() => import('./pages/UploadMaterial'));
const Bookmarks = lazy(() => import('./pages/Bookmarks'));

const Layout = ({ children }) => (
  <div className="flex">
    <Sidebar />
    <div className="flex-1 ml-20 min-h-screen bg-gray-50 transition-all duration-300">
      {children}
    </div>
  </div>
);

// Protected Route Component
const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) return <div className="p-8"><LoadingSpinner /></div>;
  
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

// Public Route Component
const PublicRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div className="p-8"><LoadingSpinner /></div>;

    return !user ? children : <Navigate to="/" />;
}

function App() {
  // Main App Component with AuthProvider
  return (
    <Router>
      <AuthProvider>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="/admin/users" element={
              <PrivateRoute>
                <ManageUsers />
              </PrivateRoute>
            } />
            <Route path="/bookmarks" element={
              <PrivateRoute>
                <Bookmarks />
              </PrivateRoute>
            } />
            <Route path="/upload" element={
              <PrivateRoute>
                <UploadMaterial />
              </PrivateRoute>
            } />
            <Route path="/login" element={
                <PublicRoute>
                    <Login />
                </PublicRoute>
            } />
            <Route path="/register" element={
                <PublicRoute>
                    <Register />
                </PublicRoute>
            } />
          </Routes>
        </Suspense>
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </Router>
  );
}

export default App;