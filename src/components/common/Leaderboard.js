'use client'
import { useState, useEffect, useMemo } from 'react';
import { 
  collection, query, getDocs, where, doc, getDoc 
} from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  Trophy, Crown, Medal, Star, Award, Sparkles, 
  BookOpen, Search, Users, 
  Activity, BarChart3, ArrowLeft, Swords, ChevronUp, ChevronDown,
  Filter, Flame, Rocket
} from 'lucide-react';

const Leaderboard = ({ onBack }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [currentUserData, setCurrentUserData] = useState(null);
  const [activeTab, setActiveTab] = useState('global');
  const [searchTerm, setSearchTerm] = useState('');
  const [availableClasses, setAvailableClasses] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchCurrentUserData(currentUser.uid);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch current user's data from users collection
  const fetchCurrentUserData = async (userId) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setCurrentUserData(userData);
        setActiveTab(userData.class || 'global');
        loadLeaderboardData(userData.class);
      } else {
        console.error('User document not found');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  // ✅ NEW: Load leaderboard from quizAttempts collection
  const loadLeaderboardData = async (userClass) => {
    try {
      setLoading(true);

      // Fetch all quiz attempts
      const attemptsRef = collection(db, 'quizAttempts');
      const attemptsQuery = query(attemptsRef);
      const attemptsSnapshot = await getDocs(attemptsQuery);

      // Create a map to aggregate user scores
      const userStatsMap = new Map();

      for (const docSnap of attemptsSnapshot.docs) {
        const data = docSnap.data();
        const userId = data.userId;

        if (!userId) continue;

        if (userStatsMap.has(userId)) {
          // Update existing user stats
          const existingData = userStatsMap.get(userId);
          existingData.totalScore += data.totalScore || 0;
          existingData.totalQuizzes += 1;
          existingData.correctAnswers += data.correctAnswers || 0;
          existingData.totalQuestions += data.totalQuestions || 0;
          existingData.bestScore = Math.max(existingData.bestScore, data.scorePercentage || 0);
          
          // Track streak (simplified)
          if (data.isPassed) {
            existingData.currentStreak += 1;
            existingData.longestStreak = Math.max(existingData.longestStreak, existingData.currentStreak);
          }

          userStatsMap.set(userId, existingData);
        } else {
          // Create new user entry
          try {
            const userDocRef = doc(db, 'users', userId);
            const userDoc = await getDoc(userDocRef);
            const userData = userDoc.exists() ? userDoc.data() : {};

            userStatsMap.set(userId, {
              userId: userId,
              name: userData.name || data.userName || 'Anonymous',
              class: userData.class || data.class || 'N/A',
              rollNo: userData.rollNo || data.rollNo || 'N/A',
              photoURL: userData.photoURL || null,
              email: userData.email || data.userEmail || '',
              
              // Aggregated Stats
              totalScore: data.totalScore || 0,
              totalQuizzes: 1,
              correctAnswers: data.correctAnswers || 0,
              totalQuestions: data.totalQuestions || 0,
              bestScore: data.scorePercentage || 0,
              currentStreak: data.isPassed ? 1 : 0,
              longestStreak: data.isPassed ? 1 : 0,
              
              // For trend calculation
              lastWeekScore: Math.floor((data.totalScore || 0) * 0.8)
            });
          } catch (error) {
            console.error('Error fetching user details for userId:', userId, error);
          }
        }
      }

      // Calculate average score for each user
      for (const [userId, userData] of userStatsMap.entries()) {
        userData.averageScore = userData.totalQuizzes > 0 
          ? Math.round(userData.totalScore / userData.totalQuizzes) 
          : 0;
        
        userData.accuracy = userData.totalQuestions > 0
          ? Math.round((userData.correctAnswers / userData.totalQuestions) * 100)
          : 0;
      }

      // Convert map to array and sort by total score
      const leaderboard = Array.from(userStatsMap.values())
        .sort((a, b) => {
          // Primary sort: Total Score (descending)
          if (b.totalScore !== a.totalScore) {
            return b.totalScore - a.totalScore;
          }
          // Secondary sort: Average Score (descending)
          if (b.averageScore !== a.averageScore) {
            return b.averageScore - a.averageScore;
          }
          // Tertiary sort: Total Quizzes (descending)
          return b.totalQuizzes - a.totalQuizzes;
        })
        .map((entry, index) => ({
          ...entry,
          rank: index + 1,
          id: entry.userId,
          trend: entry.totalScore > entry.lastWeekScore ? 'up' : entry.totalScore < entry.lastWeekScore ? 'down' : 'same'
        }));

      setLeaderboardData(leaderboard);
      
      // Extract unique classes
      const classes = [...new Set(
        leaderboard.map(e => e.class).filter(c => c && c !== 'N/A' && c !== 'Not Set')
      )].sort();
      
      setAvailableClasses(['global', ...classes]);
      
      setLoading(false);
      setRefreshing(false);

    } catch (error) {
      console.error('Error loading leaderboard:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Memoized filtered leaderboard (CLASS-WISE)
  const filteredData = useMemo(() => {
    let filtered = [...leaderboardData];

    // Filter by class
    if (activeTab !== 'global') {
      filtered = filtered.filter(entry => entry.class === activeTab);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(entry => 
        entry.name.toLowerCase().includes(search) ||
        entry.class.toLowerCase().includes(search) ||
        entry.rollNo.toLowerCase().includes(search)
      );
    }

    // Re-rank after filtering
    return filtered.map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [leaderboardData, activeTab, searchTerm]);

  // Memoized current user rank
  const currentUserRank = useMemo(() => {
    if (!user) return null;
    
    const userEntry = filteredData.find(entry => entry.userId === user.uid);
    if (userEntry) return userEntry;
    
    const fullEntry = leaderboardData.find(entry => entry.userId === user.uid);
    if (fullEntry) {
      if (activeTab !== 'global') {
        const classFiltered = leaderboardData
          .filter(e => e.class === activeTab)
          .sort((a, b) => {
            if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
            if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
            return b.totalQuizzes - a.totalQuizzes;
          });
        const userIndex = classFiltered.findIndex(e => e.userId === user.uid);
        if (userIndex >= 0) {
          return { ...fullEntry, rank: userIndex + 1 };
        }
      }
      return fullEntry;
    }
    
    return null;
  }, [filteredData, leaderboardData, user, activeTab]);

  const topThree = filteredData.slice(0, 3);
  const restOfList = filteredData.slice(3);

  // Get user avatar
  const getUserAvatar = (entry, size = 'w-14 h-14') => {
    if (entry.photoURL) {
      return (
        <img 
          src={entry.photoURL} 
          alt={entry.name}
          className={`${size} rounded-full object-cover border-3 border-white shadow-xl ring-2 ring-purple-300/50`}
        />
      );
    }
    
    const initial = entry.name.charAt(0).toUpperCase();
    const colors = [
      'from-pink-500 via-rose-500 to-purple-600',
      'from-blue-500 via-cyan-500 to-indigo-600', 
      'from-green-500 via-emerald-500 to-teal-600',
      'from-yellow-500 via-orange-500 to-red-600',
      'from-red-500 via-pink-500 to-fuchsia-600',
      'from-purple-500 via-violet-500 to-indigo-600'
    ];
    const colorIndex = entry.name.length % colors.length;
    
    return (
      <div className={`${size} rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center border-3 border-white shadow-xl ring-2 ring-purple-300/50`}>
        <span className="text-white font-black text-xl">{initial}</span>
      </div>
    );
  };

  // Get trend icon
  const getTrendIcon = (trend) => {
    if (trend === 'up') return <ChevronUp className="w-5 h-5 text-emerald-500 animate-bounce" />;
    if (trend === 'down') return <ChevronDown className="w-5 h-5 text-red-500" />;
    return null;
  };

  // Refresh function
  const handleRefresh = () => {
    setRefreshing(true);
    if (currentUserData) {
      loadLeaderboardData(currentUserData.class);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-white">
        {/* Animated Wave Background */}
        <div className="absolute inset-0">
          <div className="wave-animation wave1"></div>
          <div className="wave-animation wave2"></div>
          <div className="wave-animation wave3"></div>
        </div>
        
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-24 h-24 glassmorphism rounded-3xl flex items-center justify-center mx-auto mb-8 animate-float">
              <Trophy className="w-12 h-12 text-purple-600 animate-pulse" />
            </div>
            <h3 className="text-3xl font-black text-gray-800 mb-3 animate-pulse">Loading</h3>
            <p className="text-gray-600 text-lg mb-6">Fetching top performers...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden mb-14 bg-white">
      {/* Animated Wave Background */}
      <div className="absolute inset-0">
        <div className="wave-animation wave1"></div>
        <div className="wave-animation wave2"></div>
        <div className="wave-animation wave3"></div>
        <div className="wave-animation wave4"></div>
      </div>

      {/* Floating Elements */}
      <div className="floating-elements">
        <div className="float-shape shape1"></div>
        <div className="float-shape shape2"></div>
        <div className="float-shape shape3"></div>
        <div className="float-shape shape4"></div>
        <div className="float-shape shape5"></div>
      </div>
      
      <div className="max-w-md mx-auto py-6 relative z-10 px-2">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-2 px-2">
          <div className="text-center flex-1">
            <h1 className="text-2xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
              🏆 Leaderboard
            </h1>
            <p className="text-sm text-gray-600 mt-1 font-semibold">Hall of Champions</p>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-12 h-12 glassmorphism rounded-2xl flex items-center justify-center text-purple-700 hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-2xl active:scale-95"
          >
            <Filter className={`w-6 h-6 transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Filters Dropdown */}
        {showFilters && (
          <div className="glassmorphism-card rounded-3xl p-2 mb-2 mx-2 shadow-2xl animate-slideDown" data-aos="fade-down">
            <div className="flex items-center mb-4">
              <Sparkles className="w-5 h-5 text-purple-600 mr-2" />
              <h3 className="font-black text-gray-800 text-lg">Filters</h3>
            </div>
            
            <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide">
              {availableClasses.map(cls => (
                <button
                  key={cls}
                  onClick={() => setActiveTab(cls)}
                  className={`px-2 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 ${
                    activeTab === cls
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xl scale-105'
                      : 'glassmorphism text-gray-700'
                  }`}
                >
                  {cls === 'global' ? '🌍 Global' : `📚 ${cls}`}
                </button>
              ))}
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="w-full mt-4 py-3 px-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold rounded-2xl hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Activity className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>
          </div>
        )}

        {/* Top 3 Podium */}
        {topThree.length > 0 && (
          <div className="relative mb-2 px-2" data-aos="fade-up">
            <div className="glassmorphism-card rounded-3xl p-2 shadow-2xl border-2 border-white/30 backdrop-blur-2xl">
              
              {/* Podium Title */}
              <div className="text-center mb-2">
                <div className="inline-flex items-center space-x-2 glassmorphism px-2 py-0 rounded-full">
                  <Crown className="w-5 h-5 text-yellow-500 animate-pulse" />
                  <span className="font-black text-gray-800 text-sm">TOP PERFORMERS</span>
                  <Crown className="w-5 h-5 text-yellow-500 animate-pulse" />
                </div>
              </div>

              {/* Podium Layout */}
              <div className="flex items-end justify-center space-x-4 mb-2">
                
                {/* 2nd Place */}
                {topThree[1] && (
                  <div className="flex flex-col items-center transform hover:scale-110 transition-all duration-500 animate-float" style={{animationDelay: '0.2s'}}>
                    <div className="relative mb-2">
                      {getUserAvatar(topThree[1], 'w-20 h-20')}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full flex items-center justify-center border-3 border-white shadow-xl">
                        <span className="text-white text-sm font-black">2</span>
                      </div>
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                        <Sparkles className="w-4 h-4 text-gray-400 animate-pulse" />
                      </div>
                    </div>
                    <h3 className="text-gray-800 font-bold text-sm mb-1 text-center max-w-[80px] truncate">{topThree[1].name}</h3>
                    <div className="flex items-center space-x-1 mb-2">
                      <Trophy className="w-4 h-4 text-gray-400" />
                      <span className="text-2xl font-black bg-gradient-to-r from-gray-400 to-gray-500 bg-clip-text text-transparent">
                        {topThree[1].totalScore}
                      </span>
                    </div>
                    <div className="w-20 h-16 bg-gradient-to-t from-gray-300 via-gray-400 to-gray-300 rounded-t-2xl flex items-end justify-center pb-2 shadow-lg relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
                      <Medal className="w-6 h-6 text-white relative z-10" />
                    </div>
                  </div>
                )}

                {/* 1st Place */}
                {topThree[0] && (
                  <div className="flex flex-col items-center transform hover:scale-115 transition-all duration-500 animate-float">
                    <div className="relative mb-2">
                      <div className="absolute -inset-2 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 rounded-full animate-pulse blur-lg"></div>
                      {getUserAvatar(topThree[0], 'w-24 h-24 relative z-10')}
                      <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center border-3 border-white shadow-2xl animate-bounce">
                        <Crown className="w-5 h-5 text-white" />
                      </div>
                      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                        <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
                      </div>
                    </div>
                    <h3 className="text-gray-900 font-black text-base mb-1 text-center max-w-[90px] truncate">{topThree[0].name}</h3>
                    <div className="flex items-center space-x-1 mb-2">
                      <Trophy className="w-5 h-5 text-yellow-500" />
                      <span className="text-3xl font-black bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 bg-clip-text text-transparent">
                        {topThree[0].totalScore}
                      </span>
                    </div>
                    <div className="w-24 h-20 bg-gradient-to-t from-yellow-400 via-yellow-500 to-yellow-400 rounded-t-2xl flex items-end justify-center pb-3 shadow-2xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-white/30 to-transparent animate-pulse"></div>
                      <Crown className="w-8 h-8 text-white relative z-10 animate-bounce" />
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {topThree[2] && (
                  <div className="flex flex-col items-center transform hover:scale-110 transition-all duration-500 animate-float" style={{animationDelay: '0.4s'}}>
                    <div className="relative mb-2">
                      {getUserAvatar(topThree[2], 'w-20 h-20')}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full flex items-center justify-center border-3 border-white shadow-xl">
                        <span className="text-white text-sm font-black">3</span>
                      </div>
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                        <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                      </div>
                    </div>
                    <h3 className="text-gray-800 font-bold text-sm mb-1 text-center max-w-[80px] truncate">{topThree[2].name}</h3>
                    <div className="flex items-center space-x-1 mb-2">
                      <Trophy className="w-4 h-4 text-orange-400" />
                      <span className="text-2xl font-black bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text text-transparent">
                        {topThree[2].totalScore}
                      </span>
                    </div>
                    <div className="w-20 h-12 bg-gradient-to-t from-orange-400 via-orange-500 to-orange-400 rounded-t-2xl flex items-end justify-center pb-2 shadow-lg relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
                      <Award className="w-5 h-5 text-white relative z-10" />
                    </div>
                  </div>
                )}
              </div>

              {/* Confetti Effect */}
              <div className="flex justify-center space-x-3 mt-4">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i}
                    className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-bounce"
                    style={{animationDelay: `${i * 0.1}s`}}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Current User Card */}
        {currentUserRank && (
          <div className="glassmorphism-card rounded-3xl p-2 mb-2 mx-2 shadow-2xl border-2 border-purple-300/50 backdrop-blur-2xl animate-slideUp" data-aos="zoom-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse blur"></div>
                  {getUserAvatar(currentUserRank, 'w-16 h-16 relative z-10')}
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                    <span className="text-white text-xs font-black">{currentUserRank.rank}</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-black text-gray-900 text-lg">You</h3>
                    <Star className="w-4 h-4 text-yellow-500 animate-pulse" />
                  </div>
                  <p className="text-gray-600 text-sm font-semibold">{currentUserData?.class}</p>
                  <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                    <span className="flex items-center">
                      <BookOpen className="w-3 h-3 mr-1" />
                      Q: {currentUserRank.totalQuizzes}
                    </span>
                    <span className="flex items-center text-green-600 font-bold">
                      <Trophy className="w-3 h-3 mr-1" />
                      Avg: {currentUserRank.averageScore}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {currentUserRank.totalScore}
                  </span>
                  {getTrendIcon(currentUserRank.trend)}
                </div>
                <div className="inline-flex items-center space-x-1 glassmorphism px-2 py-1 rounded-full">
                  <Flame className="w-3 h-3 text-orange-500" />
                  <span className="text-xs font-bold text-gray-700">Rank #{currentUserRank.rank}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative mb-2 mx-2" data-aos="fade-up">
          <div className="glassmorphism rounded-2xl shadow-lg border border-white/30">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-600 w-5 h-5" />
              <input
                type="text"
                placeholder="Search champions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-transparent border-none rounded-2xl text-gray-800 placeholder-gray-500 focus:outline-none font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Rankings Title */}
        <div className="flex items-center justify-center mb-2 mx-2">
          <div className="flex items-center space-x-2 glassmorphism px-2 py-3 rounded-full shadow-lg">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <span className="font-black text-gray-800">
              {activeTab === 'global' ? 'Global Rankings' : `${activeTab} Rankings`}
            </span>
            <Activity className="w-5 h-5 text-green-500 animate-pulse" />
          </div>
        </div>

        {/* Rest of Rankings */}
        <div className="space-y-4 mx-2 mb-2">
          {restOfList.map((entry, index) => {
            const isCurrentUser = user && entry.userId === user.uid;
            const rank = entry.rank;

            return (
              <div
                key={entry.id}
                className={`glassmorphism-card rounded-3xl p-2 shadow-lg border-2 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:-translate-y-1 ${
                  isCurrentUser
                    ? 'border-blue-400/50 bg-gradient-to-r from-blue-50/80 to-purple-50/80'
                    : 'border-white/30'
                }`}
                style={{
                  animationDelay: `${index * 50}ms`,
                  animation: 'slideInFromRight 0.6s ease-out forwards'
                }}
                data-aos="fade-left"
                data-aos-delay={index * 50}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="relative">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shadow-lg ${
                        rank <= 10 
                          ? 'bg-gradient-to-br from-purple-500 via-pink-500 to-purple-500 text-white' 
                          : 'glassmorphism text-gray-700'
                      }`}>
                        {rank}
                      </div>
                      {rank <= 5 && (
                        <div className="absolute -top-1 -right-1">
                          <Sparkles className="w-3 h-3 text-yellow-500" />
                        </div>
                      )}
                    </div>
                    
                    <div className="relative">
                      {getUserAvatar(entry, 'w-14 h-14')}
                      {entry.currentStreak >= 5 && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center border-2 border-white">
                          <Flame className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-black text-gray-900 text-base truncate">{entry.name}</h3>
                        {isCurrentUser && (
                          <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-bold rounded-full">
                            You
                          </span>
                        )}
                        {entry.bestScore >= 90 && (
                          <Rocket className="w-4 h-4 text-purple-500" />
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-600 mb-1">
                        <span className="glassmorphism px-2 py-1 rounded-lg font-semibold">{entry.class}</span>
                        {entry.currentStreak > 0 && (
                          <span className="flex items-center glassmorphism px-2 py-1 rounded-lg font-semibold text-orange-600">
                            <Flame className="w-3 h-3 mr-1" />
                            {entry.currentStreak}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <span>📚 {entry.totalQuizzes} Quizzes</span>
                        <span className="text-green-600 font-bold">📊 Avg: {entry.averageScore}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right ml-3">
                    <div className="flex items-center space-x-1 mb-2">
                      <span className="text-2xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {entry.totalScore}
                      </span>
                      {getTrendIcon(entry.trend)}
                    </div>
                    <div className="glassmorphism px-2 py-1 rounded-lg">
                      <span className="text-xs font-bold text-gray-700">
                        #{rank}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredData.length === 0 && (
          <div className="text-center py-16 mx-2" data-aos="fade-up">
            <div className="w-24 h-24 glassmorphism rounded-3xl flex items-center justify-center mx-auto mb-2">
              <Trophy className="w-12 h-12 text-purple-600" />
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-3">No Results Found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Live Stats Footer */}
        <div className="glassmorphism-card rounded-3xl p-2 mt-8 mb-2 mx-2 shadow-xl" data-aos="fade-up">
          <div className="flex items-center justify-around text-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 glassmorphism rounded-2xl flex items-center justify-center mb-2">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl font-black text-gray-800">{filteredData.length}</span>
              <span className="text-xs text-gray-600 font-semibold">Players</span>
            </div>
            <div className="w-px h-12 bg-gray-300"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 glassmorphism rounded-2xl flex items-center justify-center mb-2">
                <Activity className="w-6 h-6 text-green-500 animate-pulse" />
              </div>
              <span className="text-2xl font-black text-gray-800">Live</span>
              <span className="text-xs text-gray-600 font-semibold">Status</span>
            </div>
            <div className="w-px h-12 bg-gray-300"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 glassmorphism rounded-2xl flex items-center justify-center mb-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
              </div>
              <span className="text-2xl font-black text-gray-800">{activeTab === 'global' ? '🌍' : '📚'}</span>
              <span className="text-xs text-gray-600 font-semibold">{activeTab}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* Wave Animations */
        .wave-animation {
          position: absolute;
          width: 200%;
          height: 100%;
          background: linear-gradient(45deg, rgba(139, 92, 246, 0.05), rgba(236, 72, 153, 0.05));
        }

        .wave1 {
          top: -50%;
          animation: wave 30s ease-in-out infinite;
          animation-delay: 0s;
          opacity: 0.3;
        }

        .wave2 {
          top: -30%;
          animation: wave 25s ease-in-out infinite;
          animation-delay: -5s;
          opacity: 0.4;
        }

        .wave3 {
          top: -10%;
          animation: wave 20s ease-in-out infinite;
          animation-delay: -10s;
          opacity: 0.5;
        }

        .wave4 {
          top: 10%;
          animation: wave 35s ease-in-out infinite;
          animation-delay: -15s;
          opacity: 0.2;
        }

        @keyframes wave {
          0%, 100% {
            transform: translateX(0) translateY(0) rotate(0deg);
          }
          25% {
            transform: translateX(-5%) translateY(-10%) rotate(5deg);
          }
          50% {
            transform: translateX(-10%) translateY(0) rotate(-5deg);
          }
          75% {
            transform: translateX(-5%) translateY(10%) rotate(3deg);
          }
        }

        /* Floating Shapes */
        .floating-elements {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        }

        .float-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          animation: float 20s ease-in-out infinite;
        }

        .shape1 {
          width: 200px;
          height: 200px;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent);
          top: 10%;
          left: -10%;
          animation-delay: 0s;
        }

        .shape2 {
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(236, 72, 153, 0.3), transparent);
          top: 50%;
          right: -15%;
          animation-delay: -7s;
        }

        .shape3 {
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent);
          bottom: 10%;
          left: 10%;
          animation-delay: -14s;
        }

        .shape4 {
          width: 180px;
          height: 180px;
          background: radial-gradient(circle, rgba(251, 146, 60, 0.3), transparent);
          top: 30%;
          right: 20%;
          animation-delay: -3s;
        }

        .shape5 {
          width: 220px;
          height: 220px;
          background: radial-gradient(circle, rgba(168, 85, 247, 0.3), transparent);
          bottom: 30%;
          right: -10%;
          animation-delay: -10s;
        }

        @keyframes float {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -30px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        /* Glassmorphism */
        .glassmorphism {
          background: rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .glassmorphism-card {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1px solid rgba(255, 255, 255, 0.4);
        }

        /* Animations */
        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-slideDown {
          animation: slideDown 0.5s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.5s ease-out;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        /* Hover Effects */
        .glassmorphism:hover {
          background: rgba(255, 255, 255, 0.35);
          box-shadow: 0 8px 32px 0 rgba(139, 92, 246, 0.2);
        }

        .glassmorphism-card:hover {
          background: rgba(255, 255, 255, 0.5);
          box-shadow: 0 12px 40px 0 rgba(139, 92, 246, 0.25);
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;
