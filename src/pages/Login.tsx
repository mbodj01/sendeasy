
import React from 'react';
import { Navigate } from 'react-router-dom';
import LoginForm from '@/components/auth/LoginForm';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import { redirectTarget } from '@/lib/redirect';

const LoginPage = () => {
  const { user } = useAuth();
  
  // Redirect if already logged in
  if (user) {
    return <Navigate to={redirectTarget()} replace />;
  }
  
  return (
    <PageLayout fullHeight className="flex items-center justify-center">
      <div className="container max-w-md">
        <LoginForm />
      </div>
    </PageLayout>
  );
};

export default LoginPage;
