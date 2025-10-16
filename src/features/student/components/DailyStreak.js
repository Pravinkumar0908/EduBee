'use client'
import React, { useState, useEffect } from 'react';
import { auth, db } from '@/config/firebase';
import { doc, updateDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Flame, Trophy, Star, Zap, Gift, Award, TrendingUp,
  Calendar, CheckCircle, Lock, Sparkles, Target, Crown,
  X, ChevronRight, Clock, AlertCircle
} from 'lucide-react';

const DailyStreak = ({ onClose }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReward, setShowReward] = useState(false);
  const [todayReward, setTodayReward] = useState(0);
  const [streakData, setStreakData] = useState({
    currentStreak: 0,
    longestStreak: 0,
    totalPoints: 0,
    lastLoginDate: null,
    todayChecked: false
  });
  const [celebrationAnimation, setCelebrationAnimation] = useState(false);

  // Reward structure based on consecutive days
  const rewardStructure = [
    { day: 1, points: 1, icon: Flame, color: 'from-orange-400 to-red-500', label: 'Day 1' },
    { day: 2, points: 5, icon: Star, color: 'from-yellow-400 to-orange-500', label: 'Day 2' },
    { day: 3, points: 10, icon: Zap, color: 'from-blue-400 to-purple-500', label: 'Day 3' },
    { day: 4, points: 15, icon: Trophy, color: 'from-green-400 to-blue-500', label: 'Day 4' },
    { day: 5, points: 20, icon: Gift, color: 'from-purple-400 to-pink-500', label: 'Day 5' },
    { day: 6, points: 25, icon: Award, color: 'from-pink-400 to-red-500', label: 'Day 6' },
    { day: 7, points: 50, icon: Crown, color: 'from-yellow-400 to-orange-600', label: 'Week Complete!' }
  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await checkAndUpdateStreak(currentUser.uid);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkAndUpdateStreak = async (uid) => {
    try {
      console.log('🔍 Checking streak for uid:', uid);

      // Find user document
      const usersCollectionRef = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollectionRef);
      
      let userDocId = null;
      let userDocData = null;

      usersSnapshot.forEach((doc) => {
        if (doc.data().uid === uid) {
          userDocId = doc.id;
          userDocData = doc.data();
        }
      });

      if (!userDocId) {
        console.error('❌ User document not found');
        return;
      }

      console.log('✅ Found user document:', userDocId);

      const userRef = doc(db, 'users', userDocId);
      setUserData(userDocData);

      const lastLogin = userDocData.lastLoginAt ? new Date(userDocData.lastLoginAt) : null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let currentStreak = userDocData.studyStats?.currentStreak || 0;
      let longestStreak = userDocData.studyStats?.longestStreak || 0;
      let totalPoints = userDocData.studyStats?.totalPoints || 0;
      let todayChecked = false;

      if (lastLogin) {
        const lastLoginDate = new Date(lastLogin);
        lastLoginDate.setHours(0, 0, 0, 0);

        const daysDiff = Math.floor((today - lastLoginDate) / (1000 * 60 * 60 * 24));

        if (daysDiff === 0) {
          // Already logged in today
          todayChecked = true;
          console.log('✅ Already checked in today!');
        } else if (daysDiff === 1) {
          // Consecutive day - increment streak
          currentStreak += 1;
          
          // Calculate reward based on streak
          const rewardIndex = Math.min(currentStreak - 1, rewardStructure.length - 1);
          const reward = rewardStructure[rewardIndex];
          const pointsToAdd = reward.points;

          totalPoints += pointsToAdd;
          longestStreak = Math.max(longestStreak, currentStreak);

          // Update Firebase
          await updateDoc(userRef, {
            lastLoginAt: new Date().toISOString(),
            'studyStats.currentStreak': currentStreak,
            'studyStats.longestStreak': longestStreak,
            'studyStats.totalPoints': totalPoints,
            updatedAt: new Date().toISOString()
          });

          // Show reward animation
          setTodayReward(pointsToAdd);
          setShowReward(true);
          setCelebrationAnimation(true);

          setTimeout(() => {
            setCelebrationAnimation(false);
          }, 3000);

          console.log(`🔥 Streak continued! Day ${currentStreak}, +${pointsToAdd} points`);
        } else {
          // Streak broken - reset to 1
          currentStreak = 1;
          const pointsToAdd = rewardStructure[0].points;
          totalPoints += pointsToAdd;

          await updateDoc(userRef, {
            lastLoginAt: new Date().toISOString(),
            'studyStats.currentStreak': currentStreak,
            'studyStats.longestStreak': longestStreak,
            'studyStats.totalPoints': totalPoints,
            updatedAt: new Date().toISOString()
          });

          setTodayReward(pointsToAdd);
          setShowReward(true);

          console.log('💔 Streak broken! Starting fresh at Day 1');
        }
      } else {
        // First time login
        currentStreak = 1;
        const pointsToAdd = rewardStructure[0].points;
        totalPoints += pointsToAdd;
        longestStreak = 1;

        await updateDoc(userRef, {
          lastLoginAt: new Date().toISOString(),
          'studyStats.currentStreak': currentStreak,
          'studyStats.longestStreak': longestStreak,
          'studyStats.totalPoints': totalPoints,
          updatedAt: new Date().toISOString()
        });

        setTodayReward(pointsToAdd);
        setShowReward(true);

        console.log('🎉 Welcome! Starting your streak journey!');
      }

      setStreakData({
        currentStreak,
        longestStreak,
        totalPoints,
        lastLoginDate: lastLogin,
        todayChecked
      });

    } catch (error) {
      console.error('❌ Error updating streak:', error);
    }
  };

  // ✅ FIXED: Safe reward getters with fallback
  const getCurrentReward = () => {
    if (!streakData.currentStreak || streakData.currentStreak === 0) {
      return rewardStructure[0]; // Return Day 1 as default
    }
    const index = Math.min(streakData.currentStreak - 1, rewardStructure.length - 1);
    return rewardStructure[Math.max(0, index)];
  };

  const getNextReward = () => {
    if (!streakData.currentStreak) {
      return rewardStructure[0];
    }
    const nextDay = streakData.currentStreak + 1;
    const index = Math.min(nextDay - 1, rewardStructure.length - 1);
    return rewardStructure[Math.max(0, index)];
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8">
          <div className="animate-spin w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-600 mt-4 font-medium">Loading streak...</p>
        </div>
      </div>
    );
  }

  // ✅ SAFE: Get rewards with fallback
  const currentReward = getCurrentReward();
  const nextReward = getNextReward();
  const RewardIcon = currentReward?.icon || Flame;
  const NextRewardIcon = nextReward?.icon || Star;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 z-50 overflow-y-auto">
      {/* Celebration Animation Overlay */}
      {celebrationAnimation && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1 + Math.random()}s`
              }}
            >
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </div>
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto p-6 min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
              <Flame className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Daily Streak</h1>
              <p className="text-gray-600">Keep your learning streak alive!</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-lg"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>

        {/* Reward Popup */}
        {showReward && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center transform animate-scaleIn shadow-2xl">
              <div className="mb-6">
                <div className={`w-24 h-24 mx-auto bg-gradient-to-r ${currentReward.color} rounded-full flex items-center justify-center animate-bounce shadow-2xl`}>
                  <RewardIcon className="w-12 h-12 text-white" />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {streakData.todayChecked ? 'Welcome Back!' : '🎉 Awesome!'}
              </h2>

              {!streakData.todayChecked && (
                <>
                  <p className="text-gray-600 mb-6 text-lg">
                    You've earned <span className="font-bold text-orange-600">+{todayReward} points</span>!
                  </p>

                  <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6 mb-6">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <Flame className="w-6 h-6 text-orange-500" />
                      <span className="text-4xl font-bold text-gray-900">{streakData.currentStreak}</span>
                    </div>
                    <p className="text-gray-600 font-medium">Day Streak!</p>
                  </div>
                </>
              )}

              {streakData.todayChecked && (
                <div className="bg-blue-50 rounded-2xl p-6 mb-6">
                  <CheckCircle className="w-12 h-12 text-blue-500 mx-auto mb-3" />
                  <p className="text-gray-700 font-medium">
                    You've already checked in today!
                  </p>
                  <p className="text-gray-600 text-sm mt-2">
                    Come back tomorrow to continue your streak
                  </p>
                </div>
              )}

              <button
                onClick={() => setShowReward(false)}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl transition-all shadow-lg"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-orange-200">
            <div className="flex items-center justify-between mb-3">
              <Flame className="w-8 h-8 text-orange-500" />
              <div className={`w-3 h-3 rounded-full ${streakData.todayChecked ? 'bg-green-500' : 'bg-gray-300'} animate-pulse`}></div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-1">{streakData.currentStreak}</div>
            <div className="text-gray-600 font-medium">Current Streak</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-200">
            <Trophy className="w-8 h-8 text-purple-500 mb-3" />
            <div className="text-4xl font-bold text-gray-900 mb-1">{streakData.longestStreak}</div>
            <div className="text-gray-600 font-medium">Longest Streak</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-yellow-200">
            <Star className="w-8 h-8 text-yellow-500 mb-3" />
            <div className="text-4xl font-bold text-gray-900 mb-1">{streakData.totalPoints}</div>
            <div className="text-gray-600 font-medium">Total Points</div>
          </div>
        </div>

        {/* Today's Status */}
        <div className={`bg-gradient-to-r ${streakData.todayChecked ? 'from-green-500 to-emerald-600' : 'from-orange-500 to-red-500'} rounded-3xl p-8 mb-8 text-white shadow-2xl`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">
                {streakData.todayChecked ? '✅ Today\'s Check-in Complete!' : '🔥 Keep Your Streak Going!'}
              </h3>
              <p className="text-white/90 text-lg">
                {streakData.todayChecked
                  ? 'Come back tomorrow to continue your amazing streak!'
                  : `You're on Day ${streakData.currentStreak}! Login tomorrow to continue.`
                }
              </p>
            </div>
            <div className={`w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center ${!streakData.todayChecked && 'animate-pulse'}`}>
              {streakData.todayChecked ? (
                <CheckCircle className="w-12 h-12 text-white" />
              ) : (
                <Clock className="w-12 h-12 text-white" />
              )}
            </div>
          </div>
        </div>

        {/* Reward Calendar */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-gray-200 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Calendar className="w-7 h-7 mr-3 text-blue-500" />
            Daily Rewards Calendar
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {rewardStructure.map((reward, index) => {
              const DayIcon = reward.icon;
              const isCompleted = index < streakData.currentStreak;
              const isCurrent = index === streakData.currentStreak - 1;
              const isLocked = index >= streakData.currentStreak;

              return (
                <div
                  key={reward.day}
                  className={`relative rounded-2xl p-4 transition-all duration-300 ${
                    isCompleted
                      ? `bg-gradient-to-r ${reward.color} text-white shadow-lg scale-105`
                      : isCurrent
                      ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-400 animate-pulse'
                      : 'bg-gray-100 opacity-50'
                  }`}
                >
                  {isLocked && (
                    <div className="absolute top-2 right-2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  )}

                  <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center ${
                    isCompleted ? 'bg-white/20' : 'bg-white'
                  }`}>
                    <DayIcon className={`w-6 h-6 ${isCompleted ? 'text-white' : 'text-gray-400'}`} />
                  </div>

                  <div className="text-center">
                    <div className={`text-xs font-medium mb-1 ${isCompleted ? 'text-white' : 'text-gray-600'}`}>
                      {reward.label}
                    </div>
                    <div className={`text-2xl font-bold ${isCompleted ? 'text-white' : 'text-gray-900'}`}>
                      {reward.points}
                    </div>
                    <div className={`text-xs ${isCompleted ? 'text-white/80' : 'text-gray-500'}`}>
                      points
                    </div>
                  </div>

                  {isCompleted && (
                    <div className="absolute -top-2 -right-2">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Reward Preview */}
        {streakData.currentStreak < rewardStructure.length && (
          <div className={`bg-gradient-to-r ${nextReward.color} rounded-3xl p-8 text-white shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold mb-2">🎁 Tomorrow's Reward</h3>
                <p className="text-white/90 text-lg mb-4">
                  Come back tomorrow to earn <span className="font-bold text-2xl">+{nextReward.points} points</span>!
                </p>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-medium">Keep the streak alive!</span>
                </div>
              </div>
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <NextRewardIcon className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        )}

        {/* Motivational Message */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-8 border-2 border-blue-200">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Pro Tip!</h4>
              <p className="text-gray-700">
                {streakData.currentStreak >= 7
                  ? '🔥 You\'re on fire! Keep this amazing momentum going!'
                  : streakData.currentStreak >= 3
                  ? '💪 Great progress! Just a few more days to unlock bigger rewards!'
                  : '🚀 Start building your streak today! Daily learning leads to greatness!'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.8);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default DailyStreak;
