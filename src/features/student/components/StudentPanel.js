'use client'
import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/config/firebase';
import StudentSidebar from './StudentSidebar';
import StudyMaterial from '@/features/papers/components/StudyMaterial';
import Course from '@/features/courses/components/Course';
import QuizGK from '@/features/quizzes/components/QuizGK';
import VideoClasses from '@/features/courses/components/VideoClasses';
import News from '@/features/news/components/News';
import Jobs from '@/features/jobs/components/Jobs';
import Scholership from '@/features/scholarships/components/Scholarships';
import Profile from '@/components/common/Profile';
import Papers from '@/features/papers/components/Papers';
import BottomNavbar from './BottomNavbar';
import Notices from '@/features/notifications/components/Notices';
import DailyStreak from '@/features/student/components/DailyStreak';
import ComingSoon from '@/components/common/ComingSoon';
import Notification from '@/features/notifications/components/Notification';
import Leaderboard from '@/components/common/Leaderboard';
import SmartInfo from '@/features/AI/components/SmartInfo';
import AIAssistant from '@/features/AI/components/AIAssistant';
import Books from '@/features/books/components/Books';
import AITimetableGenerator from '@/features/AI/components/AITimetableGenerator';
import Refer from '@/features/refer/components/Refer';


import {
    BookOpen, Clock, Trophy, Video, Brain, Briefcase,
    Gift, Crown, Flame, Menu, Bell, Zap,
    GraduationCap, Target, Sparkles,
    ArrowUp, Calendar,
    ChevronRight,
    LogOut
} from 'lucide-react';

export default function StudentPanel({ user: propUser, onLogout }) {
    // ... (all your existing state and useEffect code remains the same)
    const [userData, setUserData] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);
    const [showStreak, setShowStreak] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            if (propUser && propUser.uid) {
                try {
                    console.log('🔍 Fetching user data for UID:', propUser.uid);

                    const usersRef = collection(db, 'users');
                    const q = query(usersRef, where('uid', '==', propUser.uid));
                    const querySnapshot = await getDocs(q);

                    if (!querySnapshot.empty) {
                        const userDoc = querySnapshot.docs[0];
                        const data = userDoc.data();

                        console.log('✅ Firebase data:', data);

                        setUserData({
                            id: userDoc.id,
                            ...data,
                            studyStats: {
                                totalStudyHours: data.studyStats?.totalStudyHours || 0,
                                currentStreak: data.studyStats?.currentStreak || 0,
                                longestStreak: data.studyStats?.longestStreak || 0,
                                totalPoints: data.studyStats?.totalPoints || 0,
                                level: data.studyStats?.level || 1,
                                coursesCompleted: data.studyStats?.coursesCompleted || 0,
                                quizzesAttempted: data.studyStats?.quizzesAttempted || 0
                            }
                        });
                    }

                    setDataLoading(false);
                } catch (error) {
                    console.error('❌ Error:', error);
                    setDataLoading(false);
                }
            }
        };

        fetchUserData();
    }, [propUser]);

    function formatStudyTime(hours) {
        if (!hours || hours <= 0) return "0 sec";

        const totalSeconds = hours * 3600;

        if (hours >= 1) {
            return `${hours.toFixed(2)} h`;
        } else if (totalSeconds >= 60) {
            const minutes = totalSeconds / 60;
            return `${minutes.toFixed(0)} min`;
        } else {
            return `${totalSeconds.toFixed(0)} sec`;
        }
    }

    const [user] = useState({
        name: propUser?.displayName || propUser?.fullName || 'Student',
        email: propUser?.email || 'student@example.com',
        village: propUser?.city || propUser?.village || 'Village',
        role: propUser?.role || 'student',
        avatar: propUser?.photoURL || '/api/placeholder/40/40',
        level: userData?.studyStats?.level || 1,
        streak: userData?.studyStats?.currentStreak || 0,
        points: userData?.studyStats?.totalPoints || 0,
        studyHours: userData?.studyStats?.totalStudyHours || 0,
        longestStreak: userData?.studyStats?.longestStreak || 0,
        coursesCompleted: userData?.studyStats?.coursesCompleted || 0,
        uid: propUser?.uid
    });

    const [activeTab, setActiveTab] = useState('dashboard');
    const [showMobileSidebar, setShowMobileSidebar] = useState(false);
    const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [logoError, setLogoError] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (userData) {
            console.log('📊 Updated Stats:', {
                streak: userData.studyStats?.currentStreak,
                points: userData.studyStats?.totalPoints,
                hours: userData.studyStats?.totalStudyHours
            });
        }
    }, [userData]);

    // ... (all your dashboardStats, quickActions, recentActivities code remains the same)
    const dashboardStats = useMemo(() => [
        {
            title: 'Active Courses',
            value: (userData?.studyStats?.coursesCompleted || 0).toString(),
            subtitle: 'Completed',
            icon: BookOpen,
            bgGradient: 'from-blue-500 via-blue-600 to-cyan-500',
            trend: '+12%',
            isPositive: true,
            animation: 'animate-pulse',
            details: `${userData?.studyStats?.coursesCompleted || 0} courses done`
        },
        {
            title: 'Study Streak',
            value: (userData?.studyStats?.currentStreak || 0).toString(),
            subtitle: 'Days Active',
            icon: Flame,
            bgGradient: 'from-orange-500 via-red-500 to-pink-500',
            trend: '+8%',
            isPositive: true,
            animation: 'animate-bounce',
            details: `Best: ${userData?.studyStats?.longestStreak || 0} days`
        },
        {
            title: 'Study Hours',
            value: formatStudyTime(userData?.studyStats?.totalStudyHours || 0),
            subtitle: 'Total Time',
            icon: Clock,
            bgGradient: 'from-green-500 via-emerald-500 to-teal-500',
            trend: '+15%',
            isPositive: true,
            animation: 'animate-spin',
            details: `${(userData?.studyStats?.totalStudyHours || 0).toFixed(2)} h total`
        },
        {
            title: 'Points',
            value: (userData?.studyStats?.totalPoints || 0).toLocaleString(),
            subtitle: 'Total Earned',
            icon: Crown,
            bgGradient: 'from-purple-500 via-pink-500 to-rose-500',
            trend: '+3%',
            isPositive: true,
            animation: 'animate-wiggle',
            details: `Level ${userData?.studyStats?.level || 1}`
        }
    ], [userData]);

    const quickActions = [
        {
            title: 'Study Materials',
            subtitle: 'Books, Notes & PDFs',
            icon: BookOpen,
            bgGradient: 'from-blue-500 to-cyan-500',
            hoverColor: 'hover:from-blue-600 hover:to-cyan-600',
            action: () => setActiveTab('studymaterial'),
            badge: '24 New',
            badgeColor: 'bg-green-500'
        },
        {
            title: 'Live Classes',
            subtitle: 'Interactive Sessions',
            icon: Video,
            bgGradient: 'from-red-500 to-pink-500',
            hoverColor: 'hover:from-red-600 hover:to-pink-600',
            action: () => setActiveTab('videoclasses'),
            badge: 'LIVE',
            badgeColor: 'bg-red-500 animate-pulse'
        },
        {
            title: 'AI Quiz Master',
            subtitle: 'Smart Testing',
            icon: Brain,
            bgGradient: 'from-green-500 to-emerald-500',
            hoverColor: 'hover:from-green-600 hover:to-emerald-600',
            action: () => setActiveTab('quizgk'),
            badge: 'AI',
            badgeColor: 'bg-purple-500'
        },
        {
            title: 'Career Hub',
            subtitle: 'Jobs & Opportunities',
            icon: Briefcase,
            bgGradient: 'from-indigo-500 to-purple-500',
            hoverColor: 'hover:from-indigo-600 hover:to-purple-600',
            action: () => setActiveTab('jobs'),
            badge: 'New',
            badgeColor: 'bg-orange-500'
        },
        {
            title: 'Courses & Certs',
            subtitle: 'Professional Growth',
            icon: GraduationCap,
            bgGradient: 'from-teal-500 to-cyan-500',
            hoverColor: 'hover:from-teal-600 hover:to-cyan-600',
            action: () => setActiveTab('courses'),
            badge: 'Premium',
            badgeColor: 'bg-yellow-500'
        },
        {
            title: 'Scholarships',
            subtitle: 'Financial Support',
            icon: Gift,
            bgGradient: 'from-yellow-500 to-orange-500',
            hoverColor: 'hover:from-yellow-600 hover:to-orange-600',
            action: () => setActiveTab('scholarships'),
            badge: '₹10L+',
            badgeColor: 'bg-green-500'
        }

    ];

    const recentActivities = [
        {
            id: 1,
            title: 'Physics Quiz Champion!',
            subtitle: 'Scored 98% in Quantum Mechanics',
            time: '2 hours ago',
            icon: Trophy,
            color: 'yellow',
            bgGradient: 'from-yellow-400 to-orange-500',
            action: () => setActiveTab('quizgk'),
            priority: 'high',
            type: 'achievement'
        },
        {
            id: 2,
            title: 'New AI Course Available',
            subtitle: 'Machine Learning Fundamentals',
            time: '4 hours ago',
            icon: Sparkles,
            color: 'purple',
            bgGradient: 'from-purple-400 to-pink-500',
            action: () => setActiveTab('courses'),
            priority: 'medium',
            type: 'update'
        },
        {
            id: 3,
            title: 'Live Session Starting',
            subtitle: 'Advanced Chemistry at 3:00 PM',
            time: '30 min',
            icon: Video,
            color: 'red',
            bgGradient: 'from-red-400 to-pink-500',
            action: () => setActiveTab('videoclasses'),
            priority: 'urgent',
            type: 'live'
        },
        {
            id: 4,
            title: 'Scholarship Deadline',
            subtitle: 'NEET Excellence Program',
            time: '2 days left',
            icon: Calendar,
            color: 'orange',
            bgGradient: 'from-orange-400 to-red-500',
            action: () => setActiveTab('scholarships'),
            priority: 'high',
            type: 'reminder'
        }
    ];

    const renderDashboard = () => (
        <div className="space-y-6 mb-25 lg:space-y-8">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-2 lg:p-8 text-white shadow-2xl">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full animate-bounce delay-300"></div>
                    <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-pulse delay-700"></div>
                    <div className="absolute bottom-0 right-1/3 w-20 h-20 bg-white/10 rounded-full animate-ping delay-500"></div>
                </div>

                <div className="relative z-10">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between">
                        <div className="flex-1 mb-1 lg:mb-0">
                            <div className="flex items-center space-x-4 mb-2">
                                <div className="relative">
                                    <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-white/30 to-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/20">
                                        <span className="text-3xl lg:text-4xl">👨‍🎓</span>
                                    </div>
                                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-3 border-white animate-pulse flex items-center justify-center">
                                        <div className="w-2 h-2 bg-white rounded-full"></div>
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full border-2 border-white flex items-center justify-center animate-bounce">
                                        <Crown className="w-4 h-4 text-yellow-800" />
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-3xl lg:text-4xl font-bold mb-0 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                                        Hey {user.name.split(' ')[0]}!
                                    </h2>
                                    <p>Welcome To EduBee</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    onClick={() => setShowStreak(true)}
                                    className="bg-white/20 backdrop-blur-lg px-4 py-2 rounded-full flex items-center space-x-2 border border-white/10 hover:bg-white/30 transition-all cursor-pointer"
                                >
                                    <Flame className="w-4 h-4 animate-pulse" />
                                    <span className="font-medium">{userData?.studyStats?.currentStreak || 0} Day Streak 🔥</span>
                                </button>
                                <div className="bg-white/20 backdrop-blur-lg px-2 py-2 rounded-full flex items-center space-x-2 border border-white/10">
                                    <Trophy className="w-4 h-4" />
                                    <span className="font-medium">{userData?.studyStats?.totalPoints || 0} Points</span>
                                </div>
                            </div>
                        </div>

                        <div className="hidden lg:block">
                            <div className="relative">
                                <div className="w-32 h-32 bg-gradient-to-br from-white/20 to-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/20 animate-spin-slow">
                                    <GraduationCap className="w-16 h-16 text-white" />
                                </div>
                                <div className="absolute top-0 right-0 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
                                    <Trophy className="w-5 h-5 text-yellow-800" />
                                </div>
                                <div className="absolute bottom-0 left-0 w-8 h-8 bg-green-400 rounded-full flex items-center justify-center animate-pulse">
                                    <Target className="w-5 h-5 text-green-800" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <SmartInfo />

            {/* Dashboard Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
                {dashboardStats.map((stat, index) => (
                    <div key={index} className="group relative">
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-3 lg:p-6 shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20 transform hover:-translate-y-3 hover:scale-105 cursor-pointer">
                            <div className={`absolute inset-0 bg-gradient-to-r ${stat.bgGradient} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-300`}></div>

                            <div className="relative z-10">
                                <div className="flex items-start justify-between mb-2">
                                    <div className={`w-12 h-12 lg:w-14 lg:h-14 bg-gradient-to-r ${stat.bgGradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                        <stat.icon className="w-6 h-6 lg:w-7 lg:h-7 text-white" />
                                    </div>
                                    <div className="text-right">
                                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-bold ${stat.isPositive ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100'}`}>
                                            <ArrowUp className={`w-3 h-3 ${stat.isPositive ? '' : 'rotate-180'}`} />
                                            <span>{stat.trend}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <h3 className="text-2xl lg:text-3xl font-black text-gray-900 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 group-hover:bg-clip-text transition-all duration-300">
                                        {stat.value}
                                    </h3>
                                    <p className="text-sm lg:text-base font-bold text-gray-700">
                                        {stat.title}
                                    </p>
                                    <p className="text-xs text-gray-500">{stat.subtitle}</p>
                                    <p className="text-xs text-gray-400 mt-2">{stat.details}</p>
                                </div>
                            </div>

                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 rounded-3xl"></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions Section */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-2 lg:p-2 shadow-xl border border-white/20">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-2xl lg:text-3xl font-bold text-gray-900">
                                Quick Actions
                            </h3>
                            <p className="text-gray-600">स्वरित कार्य - Choose your learning path</p>
                        </div>
                    </div>
                    <div className="hidden lg:block">
                        <Sparkles className="w-8 h-8 text-purple-500 animate-pulse" />
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    {quickActions.map((action, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                action.action();
                                navigator.vibrate?.(50);
                            }}
                            className="group relative p-4 lg:p-6 rounded-3xl hover:bg-gray-50/50 transition-all duration-300 transform hover:scale-105 border border-gray-100 hover:border-gray-200 hover:shadow-xl"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-r ${action.bgGradient} opacity-0 group-hover:opacity-10 rounded-3xl transition-all duration-300`}></div>

                            <div className="relative z-10">
                                {action.badge && (
                                    <div className={`absolute -top-2 -right-2 ${action.badgeColor} text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg`}>
                                        {action.badge}
                                    </div>
                                )}

                                <div className={`w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-r ${action.bgGradient} ${action.hoverColor} rounded-3xl flex items-center justify-center mb-4 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300 shadow-lg`}>
                                    <action.icon className="w-7 h-7 lg:w-8 lg:h-8 text-white" />
                                </div>

                                <div className="text-center space-y-2">
                                    <h4 className="font-bold text-gray-900 text-sm lg:text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 group-hover:bg-clip-text transition-all duration-300">
                                        {action.title}
                                    </h4>
                                    <p className="text-xs lg:text-sm text-gray-600 leading-tight">
                                        {action.subtitle}
                                    </p>
                                </div>

                                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <ChevronRight className="w-4 h-4 text-gray-400" />
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
            <div className="relative w-full h-24 sm:h-28">
                <h1 className="absolute top-0 left-5 text-5xl sm:text-5xl font-bold italic text-transparent bg-clip-text bg-gradient-to-r from-orange-500  to-green-500">
                    Bharat se
                </h1>
                <h1 className="absolute bottom-0 right-5 text-5xl sm:text-5xl font-bold italic text-transparent bg-clip-text bg-gradient-to-r from-orange-500  to-green-500">
                    Bharat Tak
                </h1>
            </div>



            {/* ... Rest of your dashboard code (recent activities, learning insights, etc.) ... */}
        </div>
    );

    // ... (rest of your component code remains exactly the same)
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return renderDashboard();
            case 'studymaterial':
                return <StudyMaterial onBack={() => setActiveTab('dashboard')} />;
            case 'courses':
                return <Course onBack={() => setActiveTab('dashboard')} />;
            case 'videoclasses':
                return <VideoClasses onBack={() => setActiveTab('dashboard')} />;
            case 'quizgk':
                return <QuizGK onBack={() => setActiveTab('dashboard')} />;
            case 'news':
                return <News onBack={() => setActiveTab('dashboard')} />;
            case 'jobs':
                return <Jobs onBack={() => setActiveTab('dashboard')} />;
            case 'scholarships':
                return <Scholership onBack={() => setActiveTab('dashboard')} />;
            case 'papers':
                return <Papers onBack={() => setActiveTab('dashboard')} />;
            case 'profile':
                return <Profile onBack={() => setActiveTab('dashboard')} />;
            case 'notices':
                return <Notices onBack={() => setActiveTab('dashboard')} />;
            case 'leaderboard':
                return <Leaderboard onBack={() => setActiveTab('dashboard')} />;
            case 'assistant':
                return <AIAssistant onBack={() => setActiveTab('dashboard')} />;
            case 'timetable':
                return <AITimetableGenerator onBack={() => setActiveTab('dashboard')} />;
            case 'notifications':
                return <Notification onBack={() => setActiveTab('dashboard')} />;
            case 'books':
                return <Books onBack={() => setActiveTab('dashboard')} />;
            case 'refer':
                return <Refer onBack={() => setActiveTab('dashboard')} />;         
            default:
                return renderDashboard();
        }
    };

    if (activeTab === 'comingsoon') {
        return (
            <div className="w-full min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
                <ComingSoon
                    onBack={() => setActiveTab('dashboard')}
                    userData={userData}
                    user={propUser}
                />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <StudentSidebar
                isOpen={false}
                onClose={() => { }}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                isMobile={false}
                isCollapsed={isDesktopSidebarCollapsed}
                onToggleCollapse={() => setIsDesktopSidebarCollapsed(!isDesktopSidebarCollapsed)}
            />

            <StudentSidebar
                isOpen={showMobileSidebar}
                onClose={() => setShowMobileSidebar(false)}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                isMobile={true}
                isCollapsed={false}
                onToggleCollapse={() => { }}
            />

            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="p-1 bg-white sticky top-0 z-20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-0">
                            <button
                                onClick={() => setShowMobileSidebar(true)}
                                className="lg:hidden p-2 hover:bg-gray-100 rounded-2xl transition-all duration-200 active:scale-95"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <button
                                    onClick={() => setActiveTab('notifications')}
                                    className="p-3 hover:bg-gray-100 rounded-2xl transition-all duration-200 relative"
                                >
                                    <Bell className="w-6 h-6 text-gray-600 hover:text-blue-600" />
                                    <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                </button>
                            </div>

                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gradient-to-br from-transparent to-blue-50/30">
                    <div className="max-w-7xl mx-auto">
                        {renderContent()}
                    </div>
                </main>

                <BottomNavbar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    showLabels={true}
                    showBadges={true}
                    animated={true}
                />
            </div>

            {showStreak && (
                <DailyStreak onClose={() => setShowStreak(false)} />
            )}
        </div>
    );
}
