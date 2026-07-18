import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  FolderTree, 
  PlusCircle, 
  LogOut, 
  Wallet 
} from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null; // Don't show navbar if user is not logged in

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark-custom sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <div className="brand-icon-wrapper">
            <Wallet className="brand-icon" />
          </div>
          <span className="brand-text">FinTrack</span>
        </Link>
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav" 
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-1">
            <li className="nav-item">
              <Link 
                className={`nav-link d-flex align-items-center gap-2 ${isActive('/') ? 'active' : ''}`} 
                to="/"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link d-flex align-items-center gap-2 ${isActive('/transactions') ? 'active' : ''}`} 
                to="/transactions"
              >
                <Receipt size={18} />
                Transactions
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link d-flex align-items-center gap-2 ${isActive('/add-transaction') ? 'active' : ''}`} 
                to="/add-transaction"
              >
                <PlusCircle size={18} />
                Add Transaction
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link d-flex align-items-center gap-2 ${isActive('/categories') ? 'active' : ''}`} 
                to="/categories"
              >
                <FolderTree size={18} />
                Categories
              </Link>
            </li>
          </ul>
          <div className="d-flex align-items-center gap-3">
            <div className="user-profile-badge d-none d-md-flex align-items-center">
              <div className="avatar-circle">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="user-profile-name">{user.name}</span>
            </div>
            <button 
              className="btn btn-logout d-flex align-items-center gap-2" 
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={18} />
              <span className="d-lg-none d-xl-inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
