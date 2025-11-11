import { useUser } from '../hooks/useUser';
import React from 'react';
import { Navigate } from 'react-router-dom';

function RoleRedirect() {
  const { data, isLoading } = useUser();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (data?.role === "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/department" replace />;
}

export default RoleRedirect;
