'use client'
import { useStreakTracker } from '../hooks/useStreakTracker';

const StreakTracker = () => {
  useStreakTracker(); // Auto-runs streak tracking
  return null; // Invisible component
};

export default StreakTracker;
