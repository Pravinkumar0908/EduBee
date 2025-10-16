"use client";
import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../context/AuthContext";
import StudentPanel from "../../features/student/components/StudentPanel";
import DailyStreak from "../../features/student/components/DailyStreak";
import StudyAssistantChatbot from "@/features/AI/components/StudyAssistant";

export default function HomePage() {
  const router = useRouter();
  const { user, setUser, loading } = useContext(AuthContext);
  const [showStreak, setShowStreak] = useState(false);

  // Check and show streak popup on first visit of the day
  useEffect(() => {
    if (user && !loading) {
      const lastStreakShown = localStorage.getItem("lastStreakShown");
      const today = new Date().toDateString();

      // Show streak popup once per day
      if (lastStreakShown !== today) {
        const streakTimer = setTimeout(() => {
          setShowStreak(true);
          localStorage.setItem("lastStreakShown", today);
        }, 1500);

        return () => clearTimeout(streakTimer);
      }
    }
  }, [user, loading]);

  // Handle logout - redirect to landing page
  const handleLogout = () => {
    setUser(null);
    router.push("/");
  };

  // Don't show anything while auth is loading
  if (loading) return null;

  // If user is logged in, show StudentPanel
  if (user) {
    return (
      <>
        <StudentPanel user={user} onLogout={handleLogout} />

        {/* Daily Streak Popup - Shows automatically once per day */}
        {showStreak && <DailyStreak onClose={() => setShowStreak(false)} />}

        {/* AI Study Assistant Chatbot - Floating Icon */}
        <StudyAssistantChatbot userName={user?.displayName || user?.email?.split('@')[0]} />
      </>
    );
  }

  // If no user, redirect to login page
  if (!user && !loading) {
    router.push("/login");
    return null;
  }

  return null;
}
