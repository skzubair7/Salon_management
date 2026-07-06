import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import './MyBookings.css';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    setLoading(true);
    api.get('/bookings/my-bookings')
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => toast.error('Could not load your bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking cancelled.');
      fetchBookings();
    } catch {
      toast.error('Could not cancel booking. Please try again.');
    }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner"></div></div>;

  return (
    <div className="section mb-page">
      <div className="container">
        <div className="section-head">
          <p className="section-eyebrow">Your Appointments</p>
          <h2 className="section-title">My Bookings</h2>
        </div>

        {bookings.length === 0 ? (
          <div className="mb-empty">
            <p>You haven't made any bookings yet.</p>
            <a href="/" className="btn btn-gold" style={{ marginTop: '16px' }}>Book an Appointment</a>
          </div>
        ) : (
          <div className="mb-list">
            {bookings.map(b => (
              <div key={b._id} className="mb-card">
                <div className="mb-card-top">
                  <h3>{b.serviceName}</h3>
                  <span className={`badge badge-${b.status}`}>{b.status}</span>
                </div>
                <div className="mb-grid">
                  <div><label>Stylist</label><p>{b.staffName || '—'}</p></div>
                  <div><label>Date</label><p>{b.date}</p></div>
                  <div><label>Time</label><p>{b.startTime} – {b.endTime}</p></div>
                  <div><label>Amount</label><p className="mb-amount">₹{b.amount}</p></div>
                  <div><label>Payment</label><p>Cash at Salon</p></div>
                  <div><label>Booked on</label><p>{new Date(b.createdAt).toLocaleDateString()}</p></div>
                </div>
                {b.rejectionReason && (
                  <div className="mb-reject">
                    <strong>Rejection reason:</strong> {b.rejectionReason}
                  </div>
                )}
                {b.status === 'pending' && (
                  <div className="mb-footer">
                    <button className="btn btn-ghost mb-cancel" onClick={() => handleCancel(b._id)}>
                      Cancel Booking
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
