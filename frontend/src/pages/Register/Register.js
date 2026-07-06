import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Name, email and password are required.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.phone);
      toast.success(`Welcome, ${data.user.name}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-mark">N</div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-sub">Join us and book your first appointment</p>

        <form onSubmit={submit}>
          <div className="field">
            <label>Full Name</label>
            <input type="text" placeholder="Your full name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} disabled={loading} />
          </div>
          <div className="field">
            <label>Email Address</label>
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} disabled={loading} />
          </div>
          <div className="field">
            <label>Phone Number <span style={{color:'var(--ivory-faint)',fontWeight:400}}>(optional)</span></label>
            <input type="tel" placeholder="98765 43210" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} disabled={loading} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="Minimum 6 characters" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} disabled={loading} />
          </div>
          <button type="submit" className="btn btn-gold btn-block" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">Already a member? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
