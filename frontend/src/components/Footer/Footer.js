import React from 'react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-mark">N</span>
          <div>
            <h4>NewStyle Salon</h4>
            <p>Premium grooming, crafted for you.</p>
          </div>
        </div>
        <div className="footer-info">
          <p>123 Heritage Lane, Pune, Maharashtra</p>
          <p>+91 98765 43210</p>
          <p>Open 9 AM – 7 PM, all days</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} NewStyle Salon. All rights reserved.</p>
      </div>
    </footer>
  );
}
