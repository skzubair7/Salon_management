import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './BookingFlow.css';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80';

export default function BookingFlow({ service, onClose, onDone }) {
  useContext(AuthContext);
  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState(null); // null = no staff (skip step)
  const [hasStaff, setHasStaff] = useState(true);

  // Step logic:
  // 0+ staff: step 1 = staff (skipped if 0), step 2 = date/time, step 3 = confirm, step 4 = success
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  useEffect(() => {
    api.get('/staff')
      .then(res => {
        const list = res.data.staff || [];
        setStaffList(list);
        if (list.length === 0) {
          // No staff — skip step 1, go straight to date/time
          setHasStaff(false);
          setSelectedStaff(null);
          setStep(2);
        } else if (list.length === 1) {
          // Only one staff — auto-select, skip step 1
          setSelectedStaff(list[0]._id);
          setStep(2);
        }
        // 2+ staff — show selector (step 1)
      })
      .catch(() => toast.error('Could not load staff'))
      .finally(() => setStaffLoading(false));
  }, []);

  // Load time slots when staff + date are set
  useEffect(() => {
    if (!date) return;
    if (hasStaff && !selectedStaff) return;
    setSlotsLoading(true);
    setSlots([]);
    const params = { date, serviceId: service._id };
    if (selectedStaff) params.staffId = selectedStaff;
    api.get('/bookings/available-slots', { params })
      .then(res => setSlots(res.data.slots || []))
      .catch(() => toast.error('Could not load time slots'))
      .finally(() => setSlotsLoading(false));
  }, [date, selectedStaff, service._id, hasStaff]);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await api.post('/bookings', {
        staffId: selectedStaff || undefined,
        serviceId: service._id,
        date,
        startTime: selectedSlot.startTime,
        paymentType: 'cash'
      });
      setStep(4);
      toast.success('Booking confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedStaffObj = staffList.find(s => s._id === selectedStaff);

  // Steps to show in header
  const steps = hasStaff && staffList.length > 1
    ? ['Stylist', 'Date & Time', 'Confirm', 'Done']
    : ['Date & Time', 'Confirm', 'Done'];
  const stepIndex = hasStaff && staffList.length > 1
    ? step - 1
    : step - 2;

  if (staffLoading) {
    return (
      <div className="bf-overlay" onClick={onClose}>
        <div className="bf-modal" onClick={e => e.stopPropagation()}>
          <div className="bf-body" style={{ textAlign: 'center', padding: '60px 32px' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
            <p style={{ color: 'var(--ivory-dim)' }}>Loading booking details…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bf-overlay" onClick={onClose}>
      <div className="bf-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bf-head">
          <div className="bf-head-top">
            <p className="bf-service-tag">✂️ {service.name} &nbsp;·&nbsp; ₹{service.price}</p>
            <button className="bf-close" onClick={onClose}>✕</button>
          </div>
          <div className="bf-steps">
            {steps.map((label, i) => (
              <React.Fragment key={label}>
                <div className={`bf-step-item ${stepIndex === i ? 'active' : stepIndex > i ? 'done' : ''}`}>
                  <span className="bf-dot">{stepIndex > i ? '✓' : i + 1}</span>
                  <span className="bf-dot-label">{label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`bf-line ${stepIndex > i ? 'done' : ''}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="bf-body">

          {/* STEP 1 — Staff Selector (only if 2+ staff) */}
          {step === 1 && staffList.length > 1 && (
            <div>
              <h3 className="bf-title">Choose Your Stylist</h3>
              <p className="bf-subtitle">Select who you'd like to work with today.</p>
              <div className="sfc-grid">
                {staffList.map(s => (
                  <div
                    key={s._id}
                    className={`sfc ${selectedStaff === s._id ? 'sfc-sel' : ''}`}
                    onClick={() => setSelectedStaff(s._id)}
                  >
                    <div className="sfc-photo">
                      <img
                        src={s.image || DEFAULT_IMG}
                        alt={s.name}
                        onError={e => { e.target.onerror = null; e.target.src = DEFAULT_IMG; }}
                      />
                      {selectedStaff === s._id && <span className="sfc-check">✓</span>}
                    </div>
                    <h4>{s.name}</h4>
                    <p>{s.specialization}</p>
                    <span className="sfc-stars">★ {s.rating?.toFixed(1)}</span>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-gold btn-block"
                style={{ marginTop: '24px' }}
                onClick={() => {
                  if (!selectedStaff) { toast.error('Please select a stylist to continue.'); return; }
                  setStep(2);
                }}
              >
                Continue →
              </button>
            </div>
          )}

          {/* STEP 2 — Date & Time */}
          {step === 2 && (
            <div>
              <h3 className="bf-title">Pick Date &amp; Time</h3>
              {selectedStaffObj && (
                <p className="bf-subtitle">Booking with <strong>{selectedStaffObj.name}</strong></p>
              )}
              {!hasStaff && (
                <p className="bf-subtitle">Our team will attend to your appointment.</p>
              )}

              <div className="field">
                <label>Select Date</label>
                <input
                  type="date"
                  min={minDate}
                  value={date}
                  onChange={e => { setDate(e.target.value); setSelectedSlot(null); }}
                />
              </div>

              {date && slotsLoading && (
                <div className="loading-wrap"><div className="spinner"></div></div>
              )}

              {date && !slotsLoading && slots.length > 0 && (
                <div>
                  <p className="bf-slots-label">Available Time Slots</p>
                  <div className="bf-slots-grid">
                    {slots.map((slot, i) => (
                      <button
                        key={i}
                        type="button"
                        disabled={!slot.isAvailable}
                        className={`bf-slot ${slot.isAvailable ? '' : 'slot-booked'} ${selectedSlot?.startTime === slot.startTime ? 'slot-selected' : ''}`}
                        onClick={() => slot.isAvailable && setSelectedSlot(slot)}
                      >
                        {slot.startTime}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bf-two-btns">
                {staffList.length > 1 && (
                  <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                )}
                <button
                  className="btn btn-gold"
                  style={{ flex: 1 }}
                  onClick={() => {
                    if (!date) { toast.error('Please select a date.'); return; }
                    if (!selectedSlot) { toast.error('Please select a time slot.'); return; }
                    setStep(3);
                  }}
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Confirm */}
          {step === 3 && (
            <div>
              <h3 className="bf-title">Confirm Your Booking</h3>
              <div className="bf-confirm-box">
                <div className="bf-confirm-row"><span>Service</span><strong>{service.name}</strong></div>
                {selectedStaffObj && (
                  <div className="bf-confirm-row"><span>Stylist</span><strong>{selectedStaffObj.name}</strong></div>
                )}
                <div className="bf-confirm-row"><span>Date</span><strong>{date}</strong></div>
                <div className="bf-confirm-row"><span>Time</span><strong>{selectedSlot?.startTime} – {selectedSlot?.endTime}</strong></div>
                <div className="bf-confirm-row total-row"><span>Total</span><strong>₹{service.price}</strong></div>
              </div>

              <div className="bf-pay-box">
                <div className="pay-dot" />
                <div>
                  <h4>Cash at Salon</h4>
                  <p>Pay when you arrive. Online payment coming soon.</p>
                </div>
              </div>

              <div className="bf-two-btns">
                <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-gold" disabled={loading} onClick={handleConfirm}>
                  {loading ? 'Confirming…' : 'Confirm Booking ✓'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 — Success */}
          {step === 4 && (
            <div className="bf-success">
              <div className="bf-success-ring">✓</div>
              <h3>Booking Confirmed!</h3>
              <p>
                {selectedStaffObj
                  ? <>Appointment with <strong>{selectedStaffObj.name}</strong><br /></>
                  : <>Your appointment<br /></>
                }
                on <strong>{date}</strong> at <strong>{selectedSlot?.startTime}</strong><br />
                is pending salon approval.
              </p>
              <button className="btn btn-gold btn-block" style={{ marginTop: '24px' }} onClick={onDone}>
                View My Bookings
              </button>
              <button className="btn btn-ghost btn-block" style={{ marginTop: '10px' }} onClick={onClose}>
                Back to Home
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
