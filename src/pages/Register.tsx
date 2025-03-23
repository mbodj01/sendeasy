
import React from 'react';
import { Navigate } from 'react-router-dom';
import RegisterForm from '@/components/auth/RegisterForm';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';

const RegisterPage = () => {
  const { user } = useAuth();
  
  // Redirect if already logged in
  if (user) {
    return <Navigate to="/search" replace />;
  }
  
  return (
    <PageLayout className="flex items-center justify-center py-12">
      <div className="container max-w-md">
        <RegisterForm />
      </div>
    </PageLayout>
  );
};

export default RegisterPage;
