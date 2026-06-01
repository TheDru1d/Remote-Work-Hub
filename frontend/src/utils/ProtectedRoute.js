import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../context/store';

function ProtectedRoute({ children }) {
  const { token } = useAuthStore();

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default ProtectedRoute;
