'use client'
import { useState, useEffect, lazy, Suspense } from 'react';
import {
    BookOpen, Target, Lightbulb, Bell, Menu, Sun, Moon,
    GraduationCap, Clock, Trophy, Video,
    Brain, Briefcase, Home, Star, 
    Zap, Sparkles, ChevronRight, Activity, Search,
    HeartHandshake, Flame, Rocket, 
    Gift, Crown
} from 'lucide-react';

// Simple loading component instead of complex imports
const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
    </div>
);

// Simple component placeholders - replace with your actual components later
const StudyMaterial = ({ onBack }) => (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
        <button onClick={onBack} className="mb-4 text-blue-600">← Back</button>
        <h2 className="text-2xl font-bold mb-4">Study Materials</h2>
        <p>Your study materials will appear here...</p>
    </div>
);

const VideoClasses = ({ onBack }) => (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
        <button onClick={onBack} className="mb-4 text-blue-600">← Back</button>
        <h2 className="text-2xl font-bold mb-4">Video Classes</h2>
        <p>Your video classes will appear here...</p>
    </div>
);

const QuizGK = ({ onBack }) => (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
        <button onClick={onBack} className="mb-4 text-blue-600">← Back</button>
        <h2 className="text-2xl font-bold mb-4">Quiz & GK</h2>
        <p>Your quizzes will appear here...</p>
    </div>
);

export default function StudentPanel() {
    const [user] = useState({
        name: 'Priya Sharma',
        email: 'priya@village.com',
        village: 'Indergarh',
        role: 'student'
    });

    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchQuery, setSearchQuery] = useState('');
    const [showMobileSidebar, setShowMobileSidebar] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [showCelebration, setShowCelebration] = useState(false);

    // Update time every minute
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    // Dashboard Stats
    const dashboardStats = [
        {
            title: 'Active Courses',
            value: '8',
            subtitle: 'In Progress',
            icon: BookOpen,
            color: 'blue',
            trend: '+12%',
            bgGradient: 'from-blue-500 via-blue-600 to-cyan-500',
            pattern: '🚀',
        },
        {
            title: 'Study Streak',
            value: '24',
            subtitle: 'Days Active',
            icon: Flame,
            color: 'orange',
            trend: '+8%',
            bgGradient: 'from-orange-500 via-red-500 to-pink-500',
            pattern: '🔥',
        },
        {
            title: 'Study Hours',
            value: '156',
            subtitle: 'This Month',
            icon: Clock,
            color: 'green',
            trend: '+15%',
            bgGradient: 'from-green-500 via-emerald-500 to-teal-500',
            pattern: '⚡',
        },
        {
            title: 'Achievements',
            value: '12',
            subtitle: 'Unlocked',
            icon: Crown,
            color: 'purple',
            trend: '+3%',
            bgGradient: 'from-purple-500 via-pink-500 to-rose-500',
            pattern: '👑',
        }
    ];

    // Quick Actions
    const quickActions = [
        {
            title: 'Study Materials',
            subtitle: 'Books, Notes & PDFs',
            icon: BookOpen,
            color: 'blue',
            bgGradient: 'from-blue-500 to-cyan-500',
            pattern: '📚',
            action: () => setActiveTab('studymaterial')
        },
        {
            title: 'Video Classes',
            subtitle: 'Live & Recorded',
            icon: Video,
            color: 'red',
            bgGradient: 'from-red-500 to-pink-500',
            pattern: '🎥',
            action: () => setActiveTab('videoclasses')
        },
        {
            title: 'Practice Quiz',
            subtitle: 'Test Knowledge',
            icon: Brain,
            color: 'green',
            bgGradient: 'from-green-500 to-emerald-500',
            pattern: '🧠',
            action: () => setActiveTab('quizgk')
        },
        {
            title: 'AI Assistant',
            subtitle: 'Smart Help',
            icon: Sparkles,
            color: 'purple',
            bgGradient: 'from-purple-500 to-pink-500',
            pattern: '✨',
            action: () => setActiveTab('notices')
        },
        {
            title: 'Job Portal',
            subtitle: 'Career Opportunities',
            icon: Briefcase,
            color: 'indigo',
            bgGradient: 'from-indigo-500 to-purple-500',
            pattern: '💼',
            action: () => setActiveTab('jobs')
        },
        {
            title: 'Scholarships',
            subtitle: 'Financial Aid',
            icon: Gift,
            color: 'yellow',
            bgGradient: 'from-yellow-500 to-orange-500',
            pattern: '🎁',
            action: () => setActiveTab('scholarships')
        }
    ];

    // Dashboard render function
    const renderDashboard = () => (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white shadow-2xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold mb-2">Hey {user.name.split(' ')[0]}! 👋</h2>
                        <p className="text-white/80">Ready for another awesome learning day?</p>
                        <div className="flex items-center space-x-4 mt-4">
                            <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm flex items-center space-x-2">
                                <Clock className="w-4 h-4" />
                                <span>{currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm flex items-center space-x-2">
                                <Flame className="w-4 h-4" />
                                <span>24 Day Streak</span>
                            </div>
                        </div>
                    </div>
                    <div className="hidden sm:block">
                        <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <GraduationCap className="w-12 h-12" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {dashboardStats.map((stat, index) => (
                    <div key={index} className="bg-white rounded-3xl p-6 shadow-xl border hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-12 h-12 bg-gradient-to-r ${stat.bgGradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                {stat.trend}
                            </span>
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 mb-1">{stat.value}</h3>
                        <p className="text-base font-bold text-gray-700">{stat.title}</p>
                        <p className="text-sm text-gray-500">{stat.subtitle}</p>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Quick Actions</h3>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {quickActions.map((action, index) => (
                        <button
                            key={index}
                            onClick={action.action}
                            className="group p-4 rounded-2xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-105"
                        >
                            <div className={`w-14 h-14 bg-gradient-to-r ${action.bgGradient} rounded-2xl flex items-center justify-center mb-3 shadow-lg group-hover:rotate-12 transition-transform duration-300`}>
                                <action.icon className="w-7 h-7 text-white" />
                            </div>
                            <h4 className="font-bold text-gray-900 text-sm text-center">{action.title}</h4>
                            <p className="text-xs text-gray-500 text-center mt-1">{action.subtitle}</p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    // Content renderer
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return renderDashboard();
            case 'studymaterial':
                return <StudyMaterial onBack={() => setActiveTab('dashboard')} />;
            case 'videoclasses':
                return <VideoClasses onBack={() => setActiveTab('dashboard')} />;
            case 'quizgk':
                return <QuizGK onBack={() => setActiveTab('dashboard')} />;
            default:
                return renderDashboard();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
            {/* Header */}
            <header className="bg-white/95 backdrop-blur-xl shadow-xl border-b p-4 sticky top-0 z-40">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold">SP</span>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Student Panel</h1>
                            <p className="text-gray-600">Welcome {user.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <Bell className="w-6 h-6 text-gray-600 hover:text-blue-600 cursor-pointer" />
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">{user.name[0]}</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6">
                {renderContent()}
            </main>
        </div>
    );
}
