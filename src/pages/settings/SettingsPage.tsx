import React from 'react';
import { Navigate } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  return <Navigate to="/profile?tab=settings" replace />;
};
