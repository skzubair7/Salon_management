import React from 'react';
import './StaffSelector.css';

export default function StaffSelector({ staff, selectedStaff, onSelect }) {
  return (
    <div className="staff-selector">
      {staff.map(s => (
        <button
          key={s._id}
          type="button"
          className={`staff-card ${selectedStaff === s._id ? 'is-selected' : ''}`}
          onClick={() => onSelect(s._id)}
        >
          <div className="staff-photo-wrap">
            <img src={s.image} alt={s.name} />
            {selectedStaff === s._id && <span className="staff-check">✓</span>}
          </div>
          <div className="staff-info">
            <h4>{s.name}</h4>
            <p className="staff-spec">{s.specialization}</p>
            <div className="staff-rating">
              <span className="staff-star">★</span> {s.rating?.toFixed(1)}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
