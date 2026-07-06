import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner container">
        <Link to="/" className="nav-brand" onClick={close}>
          <span className="nav-brand-mark">N</span>
          <span className="nav-brand-text">
            NewStyle<span className="nav-brand-sub">SALON</span>
          </span>
        </Link>

        <button className="nav-burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          <span /><span /><span />
        </button>

        <nav className={`nav-links ${open ? 'is-open' : ''}`}>
          <Link to="/" onClick={close}>Home</Link>
          {isAuthenticated && <Link to="/my-bookings" onClick={close}>My Bookings</Link>}
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-admin-link" onClick={close}>Admin Panel</Link>
          )}
          {isAuthenticated ? (
            <div className="nav-user">
              <span className="nav-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
              <span className="nav-username">{user?.name}</span>
              <button className="nav-logout" onClick={handleLogout}>Sign Out</button>
            </div>
          ) : (
            <div className="nav-auth-btns">
              <Link to="/login" className="btn btn-ghost nav-login" onClick={close}>Sign In</Link>
              <Link to="/register" className="btn btn-gold nav-register" onClick={close}>Book Now</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
