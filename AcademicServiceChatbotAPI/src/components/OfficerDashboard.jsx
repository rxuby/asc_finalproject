// src/OfficerDashboard.jsx
// import React from 'react';
import { Link } from 'react-router-dom';

const OfficerDashboard = () => {
    return (
        <div>
            <h1>Officer Dashboard</h1>
            <nav>
                <ul>
                    <li><Link to="/manage-intents">Intents</Link></li>
                    <li><Link to="homepage/Entities">Entities</Link></li>
                    <li><Link to="/history">View History</Link></li>
                </ul>
            </nav>
        </div>
    );
};

export default OfficerDashboard;
