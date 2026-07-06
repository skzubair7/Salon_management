import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import './Admin.css';

const DEFAULT_STAFF_IMAGE = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80';

const EMPTY_STAFF_FORM = {
  name: '',
  specialization: '',
  bio: '',
  rating: '5',
  image: ''
};

export default function AdminDashboard() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);

  // Staff modal state
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffForm, setStaffForm] = useState(EMPTY_STAFF_FORM);
  const [staffSaving, setStaffSaving] = useState(false);

  const navigate = useNavigate();

  const loadAll = async () => {
    try {
      const [statsRes, notifRes, bookingRes, staffRes, serviceRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/notifications'),
        api.get('/bookings'),
        api.get('/staff/all'),
        api.get('/services')
      ]);
      setStats(statsRes.data.stats);
      setNotifications(notifRes.data.notifications || []);
      setBookings(bookingRes.data.bookings || []);
      setStaff(staffRes.data.staff || []);
      setServices(serviceRes.data.services || []);
    } catch {
      toast.error('Failed to load dashboard data');
    }
  };

  useEffect(() => { loadAll(); }, []);

  // Booking actions
  const handleStatus = async (id, status) => {
    let reason = '';
    if (status === 'rejected') {
      reason = window.prompt('Enter rejection reason:') || '';
    }
    try {
      await api.put(`/bookings/${id}/status`, { status, rejectionReason: reason });
      toast.success(`Booking ${status}`);
      loadAll();
    } catch {
      toast.error('Update failed');
    }
  };

  // Notification actions
  const markRead = async (id) => {
    try { await api.put(`/notifications/${id}/read`); loadAll(); } catch {}
  };

  // Staff actions
  const openAddStaff = () => {
    setEditingStaff(null);
    setStaffForm(EMPTY_STAFF_FORM);
    setShowStaffModal(true);
  };

  const openEditStaff = (s) => {
    setEditingStaff(s);
    setStaffForm({
      name: s.name,
      specialization: s.specialization || '',
      bio: s.bio || '',
      rating: String(s.rating || 5),
      image: s.image || ''
    });
    setShowStaffModal(true);
  };

  const handleStaffSave = async () => {
    if (!staffForm.name.trim()) { toast.error('Name is required'); return; }
    setStaffSaving(true);
    try {
      const payload = {
        name: staffForm.name.trim(),
        specialization: staffForm.specialization.trim(),
        bio: staffForm.bio.trim(),
        rating: parseFloat(staffForm.rating) || 5,
        image: staffForm.image.trim() || DEFAULT_STAFF_IMAGE,
        isActive: true
      };
      if (editingStaff) {
        await api.put(`/staff/${editingStaff._id}`, payload);
        toast.success('Staff member updated');
      } else {
        await api.post('/staff', payload);
        toast.success('Staff member added');
      }
      setShowStaffModal(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setStaffSaving(false);
    }
  };

  const handleDeleteStaff = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the team? This cannot be undone.`)) return;
    try {
      await api.delete(`/staff/${id}`);
      toast.success(`${name} removed`);
      loadAll();
    } catch {
      toast.error('Remove failed');
    }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-side">
        <div className="admin-side-brand"><span>N</span> Admin Panel</div>
        <nav>
          {[
            { key: 'dashboard', label: 'Dashboard' },
            { key: 'notifications', label: 'Notifications', badge: unread },
            { key: 'bookings', label: 'Bookings' },
            { key: 'staff', label: 'Staff' },
            { key: 'services', label: 'Services' }
          ].map(t => (
            <button
              key={t.key}
              className={`admin-nav-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {t.badge > 0 && <span className="admin-count">{t.badge}</span>}
            </button>
          ))}
        </nav>
        <button className="admin-back" onClick={() => navigate('/')}>← Back to Site</button>
      </aside>

      {/* Main Content */}
      <main className="admin-content">

        {/* DASHBOARD */}
        {tab === 'dashboard' && stats && (
          <>
            <h2 className="section-title">Dashboard Overview</h2>
            <div className="admin-stats">
              <div className="admin-stat"><strong>{stats.totalBookings}</strong><span>Total Bookings</span></div>
              <div className="admin-stat"><strong>{stats.todayBookings}</strong><span>Today</span></div>
              <div className="admin-stat"><strong>₹{stats.totalRevenue}</strong><span>Revenue</span></div>
              <div className="admin-stat"><strong>{stats.pendingBookings}</strong><span>Pending</span></div>
              <div className="admin-stat"><strong>{stats.totalUsers}</strong><span>Customers</span></div>
              <div className="admin-stat"><strong>{stats.totalStaff}</strong><span>Staff</span></div>
            </div>
          </>
        )}

        {/* NOTIFICATIONS */}
        {tab === 'notifications' && (
          <>
            <h2 className="section-title">Notifications</h2>
            <div className="admin-notif-list">
              {notifications.length === 0
                ? <p className="admin-empty">No notifications yet.</p>
                : notifications.map(n => (
                  <div
                    key={n._id}
                    className={`admin-notif ${!n.isRead ? 'unread' : ''}`}
                    onClick={() => { markRead(n._id); setTab('bookings'); }}
                  >
                    <div className="admin-notif-top">
                      <strong>{n.title}</strong>
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p>{n.message}</p>
                  </div>
                ))
              }
            </div>
          </>
        )}

        {/* BOOKINGS */}
        {tab === 'bookings' && (
          <>
            <h2 className="section-title">All Bookings</h2>
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Staff</th>
                    <th>Date / Time</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.length === 0
                    ? <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--ivory-faint)', padding: '40px' }}>No bookings yet.</td></tr>
                    : bookings.map(b => (
                      <tr key={b._id}>
                        <td>{b.customerName}</td>
                        <td>{b.serviceName}</td>
                        <td>{b.staffName || '—'}</td>
                        <td>{b.date} {b.startTime}</td>
                        <td>₹{b.amount}</td>
                        <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                        <td>
                          {b.status === 'pending' && (
                            <div className="admin-actions">
                              <button className="admin-btn approve" onClick={() => handleStatus(b._id, 'approved')}>Approve</button>
                              <button className="admin-btn reject" onClick={() => handleStatus(b._id, 'rejected')}>Reject</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* STAFF MANAGEMENT */}
        {tab === 'staff' && (
          <>
            <div className="admin-section-head">
              <h2 className="section-title">Staff Management</h2>
              <button className="btn btn-gold" onClick={openAddStaff}>+ Add Staff Member</button>
            </div>

            {staff.length === 0 ? (
              <div className="admin-empty-state">
                <p>No staff members yet.</p>
                <p>Customers can still book — staff selection will be skipped.</p>
                <button className="btn btn-gold" style={{ marginTop: '16px' }} onClick={openAddStaff}>Add First Staff Member</button>
              </div>
            ) : (
              <div className="staff-manage-grid">
                {staff.map(s => (
                  <div key={s._id} className="staff-manage-card">
                    <img
                      src={s.image || DEFAULT_STAFF_IMAGE}
                      alt={s.name}
                      onError={e => { e.target.src = DEFAULT_STAFF_IMAGE; }}
                    />
                    <div className="staff-manage-info">
                      <h4>{s.name}</h4>
                      <p className="staff-spec-text">{s.specialization || 'Stylist'}</p>
                      <p className="staff-bio-text">{s.bio}</p>
                      <span className="staff-rating-text">★ {s.rating?.toFixed(1)}</span>
                    </div>
                    <div className="staff-manage-actions">
                      <button className="admin-btn edit" onClick={() => openEditStaff(s)}>Edit</button>
                      <button className="admin-btn remove" onClick={() => handleDeleteStaff(s._id, s.name)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* SERVICES */}
        {tab === 'services' && (
          <>
            <h2 className="section-title">Services</h2>
            <div className="admin-grid">
              {services.map(s => (
                <div key={s._id} className="admin-mini-card">
                  <img src={s.image} alt={s.name} onError={e => { e.target.style.display = 'none'; }} />
                  <h4>{s.name}</h4>
                  <p>{s.description}</p>
                  <span>₹{s.price} · {s.duration} min</span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* STAFF ADD/EDIT MODAL */}
      {showStaffModal && (
        <div className="modal-overlay" onClick={() => setShowStaffModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
              <button className="modal-close" onClick={() => setShowStaffModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              {/* Preview */}
              <div className="staff-preview">
                <img
                  src={staffForm.image || DEFAULT_STAFF_IMAGE}
                  alt="Preview"
                  onError={e => { e.target.src = DEFAULT_STAFF_IMAGE; }}
                />
                <span>{staffForm.name || 'Staff Name'}</span>
              </div>

              <div className="field">
                <label>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Gowrove Sharma"
                  value={staffForm.name}
                  onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Specialization</label>
                <input
                  type="text"
                  placeholder="e.g. Hair Styling Expert"
                  value={staffForm.specialization}
                  onChange={e => setStaffForm({ ...staffForm, specialization: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Bio</label>
                <input
                  type="text"
                  placeholder="Short description"
                  value={staffForm.bio}
                  onChange={e => setStaffForm({ ...staffForm, bio: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Rating (1–5)</label>
                <input
                  type="number"
                  min="1" max="5" step="0.1"
                  value={staffForm.rating}
                  onChange={e => setStaffForm({ ...staffForm, rating: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Photo URL (optional)</label>
                <input
                  type="text"
                  placeholder="https://... (leave blank for default photo)"
                  value={staffForm.image}
                  onChange={e => setStaffForm({ ...staffForm, image: e.target.value })}
                />
                <p className="field-hint">Paste any image URL. Leave blank to use default photo.</p>
              </div>
            </div>

            <div className="modal-foot">
              <button className="btn btn-ghost" onClick={() => setShowStaffModal(false)}>Cancel</button>
              <button className="btn btn-gold" disabled={staffSaving} onClick={handleStaffSave}>
                {staffSaving ? 'Saving…' : editingStaff ? 'Save Changes' : 'Add Staff Member'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
