'use client'
import { useState, useEffect } from 'react';
import {
  collection, getDocs, addDoc, query, where, onSnapshot,
  serverTimestamp, updateDoc, doc, increment, getDoc, setDoc
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowLeft, Check, X, Clock, Trophy, Star, Brain, Target,
  Play, Home, Share2, BookOpen, TrendingUp, Users, ChevronRight,
  ChevronLeft, Timer, Sparkles, Crown, Medal, Lightbulb,
  Loader2, Activity, BarChart3, User, Award, Eye, AlertCircle,
  CheckCircle, Coffee, Zap, Globe, Calendar, ThumbsUp, Heart,
  FileText, GraduationCap, BookMarked, Atom, TestTube, Calculator
} from 'lucide-react';

const SimpleQuizDatabase = ({ onBack }) => {
  const [user, setUser] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState();
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [userHistory, setUserHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await ensureUserDataInDatabase(currentUser);
        await fetchStudentData(currentUser.uid);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const ensureUserDataInDatabase = async (currentUser) => {
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        const newUserData = {
          uid: currentUser.uid,
          email: currentUser.email,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Student',
          photoURL: currentUser.photoURL || null,
          class: 'Not Set',
          rollNo: 'NA',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        await setDoc(userDocRef, newUserData);
        console.log('User data created in database', newUserData);
      } else {
        await updateDoc(userDocRef, {
          email: currentUser.email,
          name: currentUser.displayName || userDoc.data().name,
          photoURL: currentUser.photoURL || userDoc.data().photoURL,
          updatedAt: serverTimestamp()
        });
        console.log('User data updated in database');
      }
    } catch (error) {
      console.error('Error ensuring user data:', error);
    }
  };

  const fetchStudentData = async (userId) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setStudentData(userData);
        await initializeData(userData.class);
      } else {
        setError('Student data not found. Please complete your profile.');
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching student data:', err);
      setError('Failed to load student profile');
      setLoading(false);
    }
  };

  // Timer
  useEffect(() => {
    let interval = null;
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => {
          if (timeLeft <= 1) {
            setIsTimerActive(false);
            handleQuizComplete();
            return 0;
          }
          return timeLeft - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timeLeft]);

  const initializeData = async (studentClass) => {
    try {
      setLoading(true);
      setError(null);
      await loadQuizzesForStudentClass(studentClass);
      await loadUserStatsSimple();
      await loadUserHistorySimple();
      await loadLeaderboard(studentClass);
    } catch (err) {
      console.error('Error initializing data:', err);
      setError('Failed to load data from database');
    } finally {
      setLoading(false);
    }
  };

  const loadQuizzesForStudentClass = async (studentClass) => {
    try {
      if (!studentClass) {
        setError('Student class information not available');
        return;
      }

      const quizzesRef = collection(db, 'quizzes');
      const quizzesQuery = query(
        quizzesRef,
        where('status', '==', 'published'),
        where('isActive', '==', true),
        where('class', '==', studentClass)
      );

      const unsubscribe = onSnapshot(quizzesQuery, (snapshot) => {
        let quizzesData = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            timeLimit: (data.duration || 10) * 60,
            questions: data.questions || [],
            totalQuestions: data.questions?.length || 0,
            totalMarks: data.questions?.reduce((sum, q) => sum + (q.marks || 1), 0) || 0
          };
        });

        quizzesData = quizzesData.sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setQuizzes(quizzesData);

        if (quizzesData.length === 0) {
          setError(`No quizzes found for ${studentClass}`);
        }
      }, (error) => {
        console.error('Error fetching quizzes:', error);
        setError(`Database fetch error: ${error.message}`);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up quiz listener:', error);
      setError(`Failed to connect to database: ${error.message}`);
    }
  };

  // ✅ NEW: Load Leaderboard based on Quiz Stats (NOT Battle)
  const loadLeaderboard = async (studentClass) => {
    try {
      const statsRef = collection(db, 'userQuizStats');
      
      // Fetch all users from the same class
      const leaderboardQuery = query(
        statsRef,
        where('class', '==', studentClass)
      );

      const snapshot = await getDocs(leaderboardQuery);
      
      // Get all users and sort by totalScore in JavaScript
      let leaderboardData = snapshot.docs.map(doc => doc.data());
      
      // Sort by totalScore (descending), then by averageScore (descending)
      leaderboardData.sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
          return (b.totalScore || 0) - (a.totalScore || 0); // Primary sort by totalScore
        }
        return (b.averageScore || 0) - (a.averageScore || 0); // Secondary sort
      });
      
      // Take top 10 and add rank
      leaderboardData = leaderboardData.slice(0, 10).map((entry, index) => ({
        rank: index + 1,
        ...entry
      }));

      setLeaderboard(leaderboardData);

    } catch (error) {
      console.error('❌ Error loading leaderboard:', error);
    }
  };

  const loadUserStatsSimple = async () => {
    if (!user) return;

    try {
      const statsRef = collection(db, 'userQuizStats');
      const q = query(statsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const stats = snapshot.docs[0].data();
        setUserStats(stats);
      } else {
        const initialStats = {
          userId: user.uid,
          userName: studentData?.name || user.displayName || user.email,
          userEmail: user.email,
          class: studentData?.class || 'Not Set',
          rollNo: studentData?.rollNo || 'NA',
          totalQuizzes: 0,
          totalScore: 0,
          averageScore: 0,
          bestScore: 0,
          currentStreak: 0,
          longestStreak: 0,
          createdAt: serverTimestamp()
        };
        await addDoc(statsRef, initialStats);
        setUserStats(initialStats);
      }
    } catch (error) {
      console.error('❌ Error loading user stats:', error);
    }
  };

  const loadUserHistorySimple = async () => {
    if (!user) return;

    try {
      const historyRef = collection(db, 'quizAttempts');
      const q = query(historyRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);

      let history = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      history = history.sort((a, b) => {
        const aTime = a.completedAt?.seconds || 0;
        const bTime = b.completedAt?.seconds || 0;
        return bTime - aTime;
      });

      setUserHistory(history.slice(0, 10));
    } catch (error) {
      console.error('❌ Error loading user history:', error);
    }
  };

  const handleQuizStart = async (quiz) => {
    if (!quiz.questions || quiz.questions.length === 0) {
      alert('This quiz has no questions available.');
      return;
    }

    setSelectedQuiz(quiz);
    setCurrentQuestion(0);
    setSelectedAnswer();
    setUserAnswers([]);
    setScore(0);
    setTimeLeft(quiz.timeLimit);
    setIsTimerActive(quiz.timeLimit > 0 ? true : false);
    setCurrentScreen('quiz');

    try {
      await updateDoc(doc(db, 'quizzes', quiz.id), {
        'analytics.starts': increment(1),
        'analytics.views': increment(1)
      });
    } catch (error) {
      console.error('❌ Error updating quiz analytics:', error);
    }
  };

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    const currentQ = selectedQuiz.questions[currentQuestion];
    const isCorrect = selectedAnswer === currentQ.correctAnswer;
    const questionMarks = currentQ.marks || 1;

    const answerData = {
      questionId: currentQ.id,
      question: currentQ.question,
      selectedAnswer,
      correctAnswer: currentQ.correctAnswer,
      isCorrect,
      marks: questionMarks,
      pointsEarned: isCorrect ? questionMarks * 10 : 0
    };

    const newAnswers = [...userAnswers, answerData];
    setUserAnswers(newAnswers);

    if (isCorrect) {
      setScore(score + (questionMarks * 10));
    }

    if (currentQuestion < selectedQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer();
    } else {
      handleQuizComplete(newAnswers);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      const newAnswers = userAnswers.slice(0, -1);
      setUserAnswers(newAnswers);

      const newScore = newAnswers.reduce((total, answer) => total + answer.pointsEarned, 0);
      setScore(newScore);

      setCurrentQuestion(currentQuestion - 1);

      const prevAnswer = newAnswers[currentQuestion - 1];
      setSelectedAnswer(prevAnswer ? prevAnswer.selectedAnswer : undefined);
    }
  };

  const handleQuizComplete = async (finalAnswers = userAnswers) => {
    setIsTimerActive(false);
    setCurrentScreen('results');

    if (!user) return;

    try {
      setSaving(true);

      const correctAnswers = finalAnswers.filter(answer => answer.isCorrect).length;
      const totalQuestions = selectedQuiz.questions.length;
      const totalPossibleMarks = selectedQuiz.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
      const actualMarks = finalAnswers.reduce((sum, answer) => sum + (answer.marks || 0), 0);
      const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
      const scorePercentage = totalPossibleMarks > 0 ? Math.round((actualMarks / totalPossibleMarks) * 100) : 0;
      const timeTaken = selectedQuiz.timeLimit - timeLeft;
      const isPassed = scorePercentage >= (selectedQuiz.passingScore || 60);

      const attemptData = {
        userId: user.uid,
        userName: studentData?.name || user.displayName || user.email,
        userEmail: user.email,
        rollNo: studentData?.rollNo || 'NA',
        class: studentData?.class || 'Not Set',
        quizId: selectedQuiz.id,
        quizTitle: selectedQuiz.title,
        subject: selectedQuiz.subject,
        chapter: selectedQuiz.chapter,
        quizClass: selectedQuiz.class,
        instructorId: selectedQuiz.instructorId,
        instructorName: selectedQuiz.instructorName,
        totalScore: score,
        totalQuestions,
        correctAnswers,
        incorrectAnswers: totalQuestions - correctAnswers,
        accuracy,
        scorePercentage,
        actualMarks,
        totalPossibleMarks,
        isPassed,
        timeTaken,
        timeLimit: selectedQuiz.timeLimit,
        difficulty: selectedQuiz.difficulty,
        passingScore: selectedQuiz.passingScore,
        userAnswers: finalAnswers,
        completedAt: serverTimestamp(),
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'quizAttempts'), attemptData);

      await updateDoc(doc(db, 'quizzes', selectedQuiz.id), {
        'analytics.completions': increment(1),
        'totalAttempts': increment(1)
      });

      await updateUserStatsSimple(score, accuracy, scorePercentage);
      
      // ✅ Reload leaderboard after quiz completion
      await loadLeaderboard(studentData.class);

    } catch (error) {
      console.error('❌ Error saving quiz:', error);
      alert('Error saving quiz results. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateUserStatsSimple = async (newScore, accuracy, scorePercentage) => {
    try {
      const statsRef = collection(db, 'userQuizStats');
      const q = query(statsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const userStatsDoc = snapshot.docs[0];
        const currentStats = userStatsDoc.data();

        const newTotalQuizzes = (currentStats.totalQuizzes || 0) + 1;
        const newTotalScore = (currentStats.totalScore || 0) + newScore;
        const newAverageScore = Math.round(newTotalScore / newTotalQuizzes);
        const newBestScore = Math.max(currentStats.bestScore || 0, scorePercentage);

        const today = new Date().toDateString();
        const lastQuizDate = currentStats.lastQuizDate ? 
          new Date(currentStats.lastQuizDate.seconds * 1000).toDateString() : null;

        let newStreak = currentStats.currentStreak || 0;
        if (lastQuizDate !== today) {
          newStreak += 1;
        }

        await updateDoc(userStatsDoc.ref, {
          userName: studentData?.name || user.displayName || user.email,
          userEmail: user.email,
          class: studentData?.class || 'Not Set',
          rollNo: studentData?.rollNo || 'NA',
          totalQuizzes: newTotalQuizzes,
          totalScore: newTotalScore,
          averageScore: newAverageScore,
          bestScore: newBestScore,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, currentStats.longestStreak || 0),
          lastQuizDate: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        setUserStats({
          ...currentStats,
          totalQuizzes: newTotalQuizzes,
          totalScore: newTotalScore,
          averageScore: newAverageScore,
          bestScore: newBestScore,
          currentStreak: newStreak
        });
      }
    } catch (error) {
      console.error('❌ Error updating user stats:', error);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentScreen('home');
    setSelectedQuiz(null);
    setCurrentQuestion(0);
    setSelectedAnswer();
    setUserAnswers([]);
    setScore(0);
    setTimeLeft(0);
    setIsTimerActive(false);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Easy': 'bg-green-100 text-green-800 border-green-200',
      'Medium': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Hard': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[difficulty] || colors['Medium'];
  };

  const getSubjectIcon = (subject) => {
    const icons = {
      'Mathematics': Calculator,
      'Physics': Zap,
      'Chemistry': TestTube,
      'Biology': Atom,
      'English': BookOpen,
      'Hindi': BookMarked,
      'History': BookOpen,
      'Geography': Globe,
      'Computer Science': Brain,
      'General Knowledge': Brain
    };
    return icons[subject] || BookOpen;
  };

  const getSubjectColor = (subject) => {
    const colors = {
      'Mathematics': 'from-blue-400 to-blue-500',
      'Physics': 'from-purple-400 to-purple-500',
      'Chemistry': 'from-green-400 to-green-500',
      'Biology': 'from-orange-400 to-orange-500',
      'English': 'from-indigo-400 to-indigo-500',
      'Hindi': 'from-yellow-400 to-yellow-500',
      'History': 'from-red-400 to-red-500',
      'Geography': 'from-teal-400 to-teal-500',
      'Computer Science': 'from-gray-600 to-gray-700',
      'General Knowledge': 'from-purple-400 to-pink-400'
    };
    return colors[subject] || colors['General Knowledge'];
  };

  const getScoreMessage = () => {
    if (!selectedQuiz) return { message: 'Quiz Complete!', color: 'text-blue-600', icon: Trophy };

    const totalPossibleScore = selectedQuiz.questions.reduce((sum, q) => sum + ((q.marks || 1) * 10), 0);
    const percentage = totalPossibleScore > 0 ? Math.round((score / totalPossibleScore) * 100) : 0;

    if (percentage >= 90) return { message: 'Outstanding! 🎉', color: 'text-yellow-600', icon: Crown };
    if (percentage >= 75) return { message: 'Excellent! 🏆', color: 'text-green-600', icon: Trophy };
    if (percentage >= 60) return { message: 'Good Job! 👍', color: 'text-blue-600', icon: Medal };
    if (percentage >= 40) return { message: 'Keep Learning! 📚', color: 'text-orange-600', icon: BookOpen };
    return { message: 'Try Again! 💪', color: 'text-red-600', icon: Target };
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Your Quizzes...</h3>
          <p className="text-gray-600">Fetching quizzes for {studentData?.class}</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-20 h-20 bg-gradient-to-r from-red-400 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-8">Please log in to access quizzes.</p>
          <button
            onClick={onBack}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all"
          >
            Go Back to Login
          </button>
        </div>
      </div>
    );
  }

  // Home Screen
  const renderHomeScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pb-20">
      <div className="max-w-7xl mx-auto px-2">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="text-center flex-1">
            <h1 className="text-2xl md:text-4xl text-center font-black text-gray-900 mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Quiz Arena 🎯
            </h1>
            <p className="text-sm md:text-base text-gray-600">
              Welcome, <span className="font-bold">{studentData?.name}</span> • Class {studentData?.class}
            </p>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 md:p-6 mb-8 flex items-start space-x-4">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-base md:text-lg font-bold text-red-900 mb-1">Error Loading Data</h3>
              <p className="text-sm md:text-base text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 md:gap-6 mb-2">
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 md:w-14 h-12 md:h-14 bg-gradient-to-r from-blue-400 to-blue-500 rounded-2xl flex items-center justify-center">
                <Trophy className="w-6 md:w-8 h-6 md:h-8 text-white" />
              </div>
              <div className="text-right">
                <div className="text-2xl md:text-3xl font-black text-gray-900">{userStats.totalScore || 0}</div>
                <div className="text-xs md:text-sm text-gray-600 font-medium">Total Score</div>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-400 to-blue-500" style={{ width: '75%' }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 md:w-14 h-12 md:h-14 bg-gradient-to-r from-purple-400 to-purple-500 rounded-2xl flex items-center justify-center">
                <Star className="w-6 md:w-8 h-6 md:h-8 text-white" />
              </div>
              <div className="text-right">
                <div className="text-2xl md:text-3xl font-black text-gray-900">{userStats.averageScore || 0}</div>
                <div className="text-xs md:text-sm text-gray-600 font-medium">Avg Score</div>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-400 to-purple-500" style={{ width: '60%' }}></div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-2 md:p-8 mb-8 border border-gray-100">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 md:w-14 h-12 md:h-14 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl flex items-center justify-center">
                <Trophy className="w-6 md:w-7 h-6 md:h-7 text-white" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-gray-900">Leaderboard 🏆</h2>
                <p className="text-sm md:text-base text-gray-600">Top performers in your class</p>
              </div>
            </div>

            <div className="space-y-3">
              {leaderboard.map((entry) => (
                <div
                  key={entry.userId}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border-2 transition-all gap-3 ${
                    entry.userId === user?.uid
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
                      : 'bg-gray-50 border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center space-x-3 md:space-x-4 flex-1 w-full sm:w-auto">
                    <div
                      className={`w-10 md:w-12 h-10 md:h-12 rounded-xl flex items-center justify-center font-black text-base md:text-lg ${
                        entry.rank === 1
                          ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                          : entry.rank === 2
                          ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-white'
                          : entry.rank === 3
                          ? 'bg-gradient-to-r from-orange-400 to-red-400 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      #{entry.rank}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm md:text-base truncate">
                        {entry.userName || 'Anonymous'}
                      </h4>
                      <p className="text-xs md:text-sm text-gray-600 truncate">{entry.class}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 md:space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-black text-blue-600">{entry.totalScore}</div>
                      <div className="text-xs text-gray-600">Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-black text-green-600">{entry.totalQuizzes}</div>
                      <div className="text-xs text-gray-600">Quizzes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-black text-purple-600">{entry.averageScore}</div>
                      <div className="text-xs text-gray-600">Avg</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Quizzes */}
        <div className="bg-white rounded-3xl shadow-xl p-2 md:p-8 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-14 md:w-16 h-14 md:h-16 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-7 md:w-8 h-7 md:h-8 text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900">Quizzes</h2>
            </div>
          </div>

          {quizzes.length === 0 ? (
            <div className="text-center py-12 md:py-16">
              <BookOpen className="w-20 md:w-24 h-20 md:h-24 text-gray-300 mx-auto mb-6" />
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">No Quizzes Available</h3>
              <p className="text-base md:text-lg text-gray-600">
                {error || `No quizzes found for Class ${studentData?.class}. Please check back later.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {quizzes.map((quiz) => {
                const SubjectIcon = getSubjectIcon(quiz.subject);
                const subjectGradient = getSubjectColor(quiz.subject);

                return (
                  <div
                    key={quiz.id}
                    className="bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-purple-300 transform hover:-translate-y-2 group"
                  >
                    {/* Quiz Card Header */}
                    <div className={`h-28 md:h-32 bg-gradient-to-r ${subjectGradient} relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/10"></div>
                      <div className="absolute top-3 md:top-4 right-3 md:right-4">
                        <div
                          className={`px-3 md:px-4 py-1 md:py-1.5 rounded-full text-xs md:text-sm font-bold ${getDifficultyColor(
                            quiz.difficulty
                          )} border-2`}
                        >
                          {quiz.difficulty}
                        </div>
                      </div>
                      <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4">
                        <div className="w-12 md:w-14 h-12 md:h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border-2 border-white/40">
                          <SubjectIcon className="w-6 md:w-8 h-6 md:h-8 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Quiz Card Body */}
                    <div className="p-4 md:p-6">
                      <div className="mb-4">
                        <h3 className="text-lg md:text-xl font-black text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">
                          {quiz.title}
                        </h3>
                        <p className="text-xs md:text-sm text-gray-600 font-medium truncate">
                          {quiz.subject} • {quiz.chapter}
                        </p>
                      </div>

                      {/* Quiz Stats */}
                      <div className="grid grid-cols-3 gap-2 md:gap-3 mb-4">
                        <div className="text-center bg-gray-50 rounded-xl p-2 md:p-3">
                          <div className="text-xl md:text-2xl font-black text-gray-900">{quiz.totalQuestions}</div>
                          <div className="text-xs text-gray-600 font-medium">Questions</div>
                        </div>
                        <div className="text-center bg-gray-50 rounded-xl p-2 md:p-3">
                          <div className="text-xl md:text-2xl font-black text-gray-900">{quiz.duration}</div>
                          <div className="text-xs text-gray-600 font-medium">Minutes</div>
                        </div>
                        <div className="text-center bg-gray-50 rounded-xl p-2 md:p-3">
                          <div className="text-xl md:text-2xl font-black text-gray-900">{quiz.totalMarks}</div>
                          <div className="text-xs text-gray-600 font-medium">Marks</div>
                        </div>
                      </div>

                      {/* Start Button */}
                      <button
                        onClick={() => handleQuizStart(quiz)}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 md:py-4 rounded-xl transition-all duration-300 transform group-hover:scale-105 shadow-lg flex items-center justify-center space-x-2 text-sm md:text-base"
                      >
                        <Play className="w-4 md:w-5 h-4 md:h-5" />
                        <span>Start Quiz</span>
                        <ChevronRight className="w-4 md:w-5 h-4 md:h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent History */}
        {userHistory.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-2 md:p-8 border border-gray-100">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 md:w-14 h-12 md:h-14 bg-gradient-to-r from-orange-400 to-red-400 rounded-2xl flex items-center justify-center">
                <Clock className="w-6 md:w-7 h-6 md:h-7 text-white" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-gray-900">Recent History</h2>
                <p className="text-sm md:text-base text-gray-600">Your last {userHistory.length} attempts</p>
              </div>
            </div>

            <div className="space-y-3">
              {userHistory.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200 gap-4"
                >
                  <div className="flex items-center space-x-4 flex-1 w-full sm:w-auto">
                    <div
                      className={`w-10 md:w-12 h-10 md:h-12 bg-gradient-to-r ${getSubjectColor(
                        attempt.subject
                      )} rounded-xl flex items-center justify-center flex-shrink-0`}
                    >
                      <Trophy className="w-5 md:w-6 h-5 md:h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm md:text-base truncate">{attempt.quizTitle}</h4>
                      <p className="text-xs md:text-sm text-gray-600 truncate">{attempt.subject}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 md:space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-black text-blue-600">{attempt.totalScore}</div>
                      <div className="text-xs text-gray-600">Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-black text-green-600">{attempt.accuracy}%</div>
                      <div className="text-xs text-gray-600">Accuracy</div>
                    </div>
                    <div
                      className={`px-3 md:px-4 py-2 rounded-xl font-bold text-xs md:text-sm ${
                        attempt.isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {attempt.isPassed ? '✓ Passed' : '✗ Failed'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Quiz Screen (SAME AS BEFORE - keeping from your original file)
  const renderQuizScreen = () => {
    if (!selectedQuiz || !selectedQuiz.questions) return null;

    const currentQ = selectedQuiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / selectedQuiz.questions.length) * 100;
    const SubjectIcon = getSubjectIcon(selectedQuiz.subject);

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <div className="max-w-5xl mx-auto px-2 py-8 md:px-4">
          {/* Quiz Header */}
          <div className="bg-white rounded-3xl shadow-2xl p-4 md:p-8 mb-8 border-2 border-purple-200">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
              <div className="flex items-center space-x-4 flex-1">
                <div className="w-12 md:w-14 h-12 md:h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <SubjectIcon className="w-6 md:w-7 h-6 md:h-7 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl md:text-2xl font-black text-gray-900 truncate">{selectedQuiz.title}</h2>
                  <p className="text-sm md:text-base text-gray-600 font-medium truncate">
                    {selectedQuiz.subject} • {selectedQuiz.chapter}
                  </p>
                </div>
              </div>

              {selectedQuiz.timeLimit && (
                <div
                  className={`flex items-center space-x-3 px-4 md:px-6 py-3 rounded-2xl ${
                    timeLeft < 60 ? 'bg-red-100 border-2 border-red-300' : 'bg-blue-50 border-2 border-blue-200'
                  }`}
                >
                  <Timer
                    className={`w-5 md:w-6 h-5 md:h-6 ${timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-blue-600'}`}
                  />
                  <div>
                    <div className="text-xs text-gray-600 font-medium">Time Left</div>
                    <div
                      className={`text-xl md:text-2xl font-black ${timeLeft < 60 ? 'text-red-600' : 'text-blue-600'}`}
                    >
                      {formatTime(timeLeft)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs md:text-sm font-bold text-gray-700">
                  Progress: {currentQuestion + 1} / {selectedQuiz.questions.length}
                </span>
                <span className="text-xs md:text-sm font-bold text-purple-600">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 md:h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            {/* Score & Exit */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3 md:space-x-4 flex-wrap gap-2">
                <div className="bg-blue-50 px-3 md:px-4 py-2 rounded-xl border-2 border-blue-200">
                  <span className="text-blue-600 font-bold text-xs md:text-sm">Score: </span>
                  <span className="text-blue-600 font-black text-base md:text-lg">{score}</span>
                </div>
                <div className="bg-green-50 px-3 md:px-4 py-2 rounded-xl border-2 border-green-200">
                  <span className="text-green-600 font-bold text-xs md:text-sm">Correct: </span>
                  <span className="text-green-600 font-black text-base md:text-lg">
                    {userAnswers.filter((a) => a.isCorrect).length}
                  </span>
                </div>
              </div>

              <button
                onClick={handleRestartQuiz}
                className="flex items-center space-x-2 px-4 md:px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all text-sm md:text-base w-full sm:w-auto justify-center"
              >
                <X className="w-4 md:w-5 h-4 md:h-5" />
                <span>Exit Quiz</span>
              </button>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 border-2 border-purple-200">
            <div className="mb-8">
              <div className="flex items-start justify-between mb-6 flex-col md:flex-row gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 md:w-12 h-10 md:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-black text-base md:text-lg">{currentQuestion + 1}</span>
                    </div>
                    <div className="px-3 md:px-4 py-2 bg-purple-50 rounded-xl border-2 border-purple-200">
                      <span className="text-purple-600 font-bold text-xs md:text-sm">{currentQ.marks || 1} Mark(s)</span>
                    </div>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 leading-relaxed">{currentQ.question}</h3>
                </div>
              </div>

              {/* Answer Options */}
              <div className="space-y-3 md:space-y-4">
                {currentQ.options.map((option, index) => {
                  const optionLetter = String.fromCharCode(65 + index);
                  const isSelected = selectedAnswer === index;

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      className={`w-full text-left p-4 md:p-6 rounded-2xl border-3 transition-all duration-300 transform hover:scale-102 ${
                        isSelected
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 border-purple-600 shadow-2xl scale-102'
                          : 'bg-gray-50 border-gray-200 hover:border-purple-300 hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-center space-x-3 md:space-x-4">
                        <div
                          className={`w-10 md:w-12 h-10 md:h-12 rounded-xl flex items-center justify-center font-black text-base md:text-lg flex-shrink-0 ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-white text-gray-900'
                          }`}
                        >
                          {optionLetter}
                        </div>
                        <span className={`text-base md:text-lg font-semibold ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                          {option}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-6 border-t-2 border-gray-100 flex-col sm:flex-row gap-3">
              <button
                onClick={handlePrevQuestion}
                disabled={currentQuestion === 0}
                className="flex items-center space-x-2 px-6 md:px-8 py-3 md:py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base w-full sm:w-auto justify-center"
              >
                <ChevronLeft className="w-4 md:w-5 h-4 md:h-5" />
                <span>Previous</span>
              </button>

              <button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === undefined}
                className="flex items-center space-x-2 px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-sm md:text-base w-full sm:w-auto justify-center"
              >
                <span>{currentQuestion === selectedQuiz.questions.length - 1 ? 'Finish' : 'Next'}</span>
                <ChevronRight className="w-4 md:w-5 h-4 md:h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Results Screen (SAME AS BEFORE - keeping from your original file)
  const renderResultsScreen = () => {
    if (!selectedQuiz) return null;

    const scoreInfo = getScoreMessage();
    const ScoreIcon = scoreInfo.icon;
    const totalPossibleScore = selectedQuiz.questions.reduce((sum, q) => sum + (q.marks || 1) * 10, 0);
    const percentage = totalPossibleScore > 0 ? Math.round((score / totalPossibleScore) * 100) : 0;
    const correctCount = userAnswers.filter((a) => a.isCorrect).length;
    const incorrectCount = userAnswers.length - correctCount;

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-2 md:px-4 py-8">
          {/* Results Header */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 mb-8 border-2 border-green-200 text-center">
            <div className="w-24 md:w-32 h-24 md:h-32 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl animate-pulse">
              <ScoreIcon className="w-12 md:w-16 h-12 md:h-16 text-white" />
            </div>

            <h1 className={`text-4xl md:text-5xl font-black mb-4 ${scoreInfo.color}`}>{scoreInfo.message}</h1>
            <p className="text-xl md:text-2xl text-gray-600 font-semibold mb-8">{selectedQuiz.title}</p>

            {/* Score Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 md:p-6 border-2 border-blue-200">
                <div className="text-4xl md:text-5xl font-black text-blue-600 mb-2">{score}</div>
                <div className="text-xs md:text-sm text-gray-700 font-bold">Total Score</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 md:p-6 border-2 border-purple-200">
                <div className="text-4xl md:text-5xl font-black text-purple-600 mb-2">{percentage}%</div>
                <div className="text-xs md:text-sm text-gray-700 font-bold">Percentage</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-4 md:p-6 border-2 border-green-200">
                <div className="text-4xl md:text-5xl font-black text-green-600 mb-2">{correctCount}</div>
                <div className="text-xs md:text-sm text-gray-700 font-bold">Correct</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-4 md:p-6 border-2 border-red-200">
                <div className="text-4xl md:text-5xl font-black text-red-600 mb-2">{incorrectCount}</div>
                <div className="text-xs md:text-sm text-gray-700 font-bold">Incorrect</div>
              </div>
            </div>

            {saving && (
              <div className="mb-6 flex items-center justify-center space-x-3 text-blue-600">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="font-bold">Saving results...</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 w-full">
              <button
                onClick={handleRestartQuiz}
                className="flex items-center space-x-2 px-8 md:px-10 py-4 md:py-5 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-2xl transition-all shadow-xl text-base md:text-lg w-full sm:w-auto justify-center"
              >
                <Home className="w-5 md:w-6 h-5 md:h-6" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>

          {/* Answer Review */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 border-2 border-gray-200">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-6 flex items-center space-x-3">
              <Lightbulb className="w-7 md:w-8 h-7 md:h-8 text-yellow-500" />
              <span>Answer Review</span>
            </h2>

            <div className="space-y-6">
              {userAnswers.map((answer, index) => {
                const question = selectedQuiz.questions[index];

                return (
                  <div
                    key={index}
                    className={`p-4 md:p-6 rounded-2xl border-2 ${
                      answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4 flex-col sm:flex-row gap-3">
                      <div className="flex items-start space-x-3 md:space-x-4 flex-1 w-full">
                        <div
                          className={`w-8 md:w-10 h-8 md:h-10 rounded-xl flex items-center justify-center font-black flex-shrink-0 text-sm md:text-base ${
                            answer.isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base md:text-lg font-bold text-gray-900 mb-2">{question.question}</h4>
                        </div>
                      </div>
                      <div
                        className={`px-3 md:px-4 py-2 rounded-xl font-bold text-xs md:text-sm ${
                          answer.isCorrect
                            ? 'bg-green-100 text-green-700 border-2 border-green-300'
                            : 'bg-red-100 text-red-700 border-2 border-red-300'
                        }`}
                      >
                        {answer.isCorrect ? '✅ Correct' : '❌ Wrong'}
                      </div>
                    </div>

                    <div className="space-y-3 ml-0 md:ml-14">
                      <div
                        className={`p-3 md:p-4 rounded-xl ${
                          answer.isCorrect
                            ? 'bg-white border-2 border-green-300'
                            : 'bg-white border-2 border-red-300'
                        }`}
                      >
                        <span className="text-xs md:text-sm font-bold text-gray-600 block mb-1">Your Answer:</span>
                        <span className="font-bold text-gray-900 text-sm md:text-base">
                          {String.fromCharCode(65 + answer.selectedAnswer)}. {question.options[answer.selectedAnswer]}
                        </span>
                      </div>

                      {!answer.isCorrect && (
                        <div className="p-3 md:p-4 rounded-xl bg-green-50 border-2 border-green-300">
                          <span className="text-xs md:text-sm font-bold text-green-700 block mb-1">Correct Answer:</span>
                          <span className="font-bold text-green-800 text-sm md:text-base">
                            {String.fromCharCode(65 + question.correctAnswer)}. {question.options[question.correctAnswer]}
                          </span>
                        </div>
                      )}

                      {question.explanation && (
                        <div className="p-3 md:p-4 rounded-xl bg-blue-50 border-2 border-blue-200">
                          <div className="flex items-start space-x-2">
                            <Lightbulb className="w-4 md:w-5 h-4 md:h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="text-xs md:text-sm font-bold text-blue-700 block mb-1">Explanation:</span>
                              <span className="text-blue-900 text-sm md:text-base">{question.explanation}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Main render logic
  return (
    <>
      {currentScreen === 'home' && renderHomeScreen()}
      {currentScreen === 'quiz' && renderQuizScreen()}
      {currentScreen === 'results' && renderResultsScreen()}
    </>
  );
};

export default SimpleQuizDatabase;
