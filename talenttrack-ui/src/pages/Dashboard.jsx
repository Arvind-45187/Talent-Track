import { useState, useEffect } from 'react';
import CandidateDashboard from './CandidateDashboard';
import RecruiterDashboard from './RecruiterDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = ({ user }) => {
    const role = user?.role;

    if (role === 'ROLE_ADMIN') {
        return <AdminDashboard user={user} />;
    } else if (role === 'ROLE_RECRUITER') {
        return <RecruiterDashboard user={user} />;
    } else {
        return <CandidateDashboard user={user} />;
    }
};

export default Dashboard;
