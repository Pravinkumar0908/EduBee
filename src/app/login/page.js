'use client'
import { useRouter } from 'next/navigation';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Login from '@/features/auth/components/Login';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useContext(AuthContext);

  const handleLogin = (userData) => {
    console.log('✅ Login successful:', userData);
    
    // Set user in AuthContext
    setUser(userData);
    
    // Redirect to home page
    router.push('/home');
  };

  const handleBack = () => {
    // Go back to landing page
    router.push('/');
  };

  return (
    <Login 
      onLogin={handleLogin} 
      onBack={handleBack} 
    />
  );
}
