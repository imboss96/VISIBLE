import React from 'react';
import '../styles/profile.css';

const Tasks = () => {
  return (
    <div className="profile-container">
      <h2>My Tasks</h2>
      <div className="profile-content">
        <p>Tasks (orders, deliveries, reviews) will appear here.</p>
        <ul>
          <li>No active tasks yet.</li>
        </ul>
      </div>
    </div>
  );
};

export default Tasks;
