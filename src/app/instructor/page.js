'use client'
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../config/firebase';
import InstructorDashboard from '@/features/instructor/components/InstructorDashboard';
import Login from '@/features/auth/components/Login';
import Loader from '@/components/ui/Loader';

export default function InstructorPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || 'Instructor',
          role: 'instructor'
        });
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isLoading) {
    return <Loader isLoading={isLoading} onComplete={() => setIsLoading(false)} />;
  }

  if (!user) {
    return (
      <Login 
        defaultRole="instructor"
        onLogin={(userData) => {
          if (userData.role === 'instructor') {
            setUser(userData);
          }
        }}
        onBack={() => window.location.href = '/'}
      />
    );
  }

  return <InstructorDashboard user={user} onLogout={handleLogout} />;
}
