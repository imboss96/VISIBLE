import React from 'react';
import '../styles/profile.css';

const AccountPayments = () => {
  return (
    <div className="profile-container">
      <h2>Payments & Payouts</h2>
      <div className="profile-content">
        <p>This is a placeholder for payment methods, payout setup, and billing history.</p>
        <div style={{marginTop:16}}>
          <button className="btn-primary">Add Payment Method</button>
        </div>
      </div>
    </div>
  );
};

export default AccountPayments;
