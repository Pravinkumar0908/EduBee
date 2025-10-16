// components/StudentSidebar.jsx
'use client'
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
    BookOpen, Award, Phone, Calendar, Bell, User, Menu, X,
    ChevronDown, ChevronUp, ChevronRight, Lightbulb, Home, Video,
    Brain, Briefcase, Book, ScrollText, Newspaper, LogOut, Settings
} from 'lucide-react';

export default function StudentSidebar({
    isOpen,
    onClose,
    activeTab,
    onTabChange,
    onBack,
    searchQuery,
    onSearchChange,
    isMobile = false,
    isCollapsed = false,
    onToggleCollapse
}) {
    const { userProfile, signOut, loading } = useAuth();
    const [expandedSections, setExpandedSections] = useState({
        main: true,
        learning: true,
        activities: true,
        support: false
    });
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    // Navigation items
    const navigationItems = [
        {
            id: 'dashboard',
            title: 'Dashboard',
            subtitle: 'डैशबोर्ड',
            icon: Home,
            color: 'text-blue-600',
            type: 'main',
            badge: null,
            description: 'Overview and statistics'
        },
        {
            id: 'assistant',
            title: 'AI Assistant',
            subtitle: 'एआई सहायक',
            icon: Lightbulb,
            color: 'text-blue-600',
            type: 'main',
            badge: null,
            description: 'Overview and statistics'
        },
        {
            id: 'studymaterial',
            title: 'Study Material',
            subtitle: 'अध्ययन सामग्री',
            icon: BookOpen,
            color: 'text-green-600',
            type: 'learning',
            badge: 'popular',
            description: 'Books, Notes & Resources'
        },
        {
            id: 'videoclasses',
            title: 'Video Classes',
            subtitle: 'वीडियो क्लासेज',
            icon: Video,
            color: 'text-red-600',
            type: 'learning',
            badge: 'live',
            description: 'Watch recorded lectures'
        },
        {
            id: 'quizgk',
            title: 'Quiz & GK',
            subtitle: 'क्विज़ और सामान्य ज्ञान',
            icon: Brain,
            color: 'text-purple-600',
            type: 'learning',
            badge: 'new',
            description: 'Test your knowledge'
        },
        {
            id: 'courses',
            title: 'Courses',
            subtitle: 'कोर्स और प्रमाणपत्र',
            icon: Book,
            color: 'text-gray-600',
            type: 'learning',
            badge: 'new',
            description: 'Course materials'
        },
        {
            id: 'papers',
            title: 'Papers',
            subtitle: 'पेपर्स',
            icon: ScrollText,
            color: 'text-pink-600',
            type: 'learning',
            badge: 'new',
            description: 'Question papers'
        },
        {
            id: 'books',
            title: 'Books',
            subtitle: 'पुस्तकें',
            icon: BookOpen,
            color: 'text-emerald-600',
            type: 'learning',
            badge: 'new',
            description: 'Financial assistance'
        },
        {
            id: 'news',
            title: 'News',
            subtitle: 'समाचार',
            icon: Newspaper,
            color: 'text-cyan-600',
            type: 'learning',
            badge: 'new',
            description: 'Latest news'
        },
        {
            id: 'jobs',
            title: 'Jobs & Govt Exams',
            subtitle: 'नौकरी और सरकारी परीक्षा',
            icon: Briefcase,
            color: 'text-indigo-600',
            type: 'career',
            badge: 'hot',
            description: 'Career opportunities'
        },

        {
            id: 'timetable',
            title: 'Timetable / Events',
            subtitle: 'समय सारणी / कार्यक्रम',
            icon: Calendar,
            color: 'text-orange-600',
            type: 'activities',
            badge: null,
            description: 'Schedule and events'
        },
        {
            id: 'notices',
            title: 'Notices',
            subtitle: 'सूचनाएं',
            icon: Bell,
            color: 'text-yellow-600',
            type: 'activities',
            badge: '5',
            description: 'School/College updates'
        },
        {
            id: 'comingsoon',
            title: 'Scholarships',
            subtitle: 'छात्रवृत्ति',
            icon: Award,
            color: 'text-emerald-600',
            type: 'career',
            badge: 'trending',
            description: 'Financial assistance'
        },
        {
            id: 'comingsoon',
            title: 'Skill Development',
            subtitle: 'कौशल विकास',
            icon: Lightbulb,
            color: 'text-cyan-600',
            type: 'learning',
            badge: null,
            description: 'Learn new skills'
        },
        {
            id: 'profile',
            title: 'Profile',
            subtitle: 'प्रोफाइल',
            icon: User,
            color: 'text-gray-600',
            type: 'learning',
            badge: null,
            description: 'User settings'
        },
        {
            id: 'refer',
            title: 'Refer & Earn',
            subtitle: 'संदर्भ और कमाई',
            icon: User,
            color: 'text-gray-600',
            type: 'learning',
            badge: null,
            description: 'User settings'
        }

    ];

    // Group navigation items by type
    const groupedNavigation = {
        main: navigationItems.filter(item => item.type === 'main'),
        learning: navigationItems.filter(item => item.type === 'learning'),
        career: navigationItems.filter(item => item.type === 'career'),
        activities: navigationItems.filter(item => item.type === 'activities')
    };

    const recentActivities = [
        {
            id: 1,
            title: 'New Study Material Added',
            subtitle: 'Physics - Quantum Mechanics',
            time: '30 min ago',
            icon: BookOpen,
            urgent: true,
            action: () => onTabChange('studymaterial')
        },
        {
            id: 2,
            title: 'Live Class Starting Soon',
            subtitle: 'Mathematics - Calculus',
            time: '2 hours ago',
            icon: Video,
            urgent: false,
            action: () => onTabChange('videoclasses')
        },
        {
            id: 3,
            title: 'New Quiz Available',
            subtitle: 'General Knowledge Test',
            time: '1 day ago',
            icon: Brain,
            urgent: false,
            action: () => onTabChange('quizgk')
        }
    ];

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const handleItemClick = (itemId) => {
        console.log('Clicked item:', itemId);
        onTabChange(itemId);
        if (isMobile) {
            onClose();
        }
    };

    const handleSignOut = async () => {
        try {
            await signOut();
            if (isMobile) {
                onClose();
            }
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const getBadgeColor = (badge) => {
        switch (badge) {
            case 'popular': return 'bg-blue-100 text-blue-600';
            case 'live': return 'bg-red-100 text-red-600 animate-pulse';
            case 'new': return 'bg-green-100 text-green-600';
            case 'hot': return 'bg-orange-100 text-orange-600';
            case 'trending': return 'bg-purple-100 text-purple-600';
            default:
                if (!isNaN(badge)) {
                    return 'bg-red-100 text-red-600';
                }
                return 'bg-gray-100 text-gray-600';
        }
    };

    const getInitials = (name) => {
        if (!name) return 'S';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const renderNavSection = (title, items, sectionKey) => {
        if (!items.length) return null;

        return (
            <div className="mb-6">
                {!isCollapsed && (
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            {title}
                        </h3>
                        <button
                            onClick={() => toggleSection(sectionKey)}
                            className="p-1 hover:bg-gray-100 rounded"
                        >
                            {expandedSections[sectionKey] ?
                                <ChevronUp className="w-4 h-4 text-gray-400" /> :
                                <ChevronDown className="w-4 h-4 text-gray-400" />
                            }
                        </button>
                    </div>
                )}

                {(expandedSections[sectionKey] || isCollapsed) && (
                    <div className="space-y-1">
                        {items.map((item) => {
                            const IconComponent = item.icon;
                            const isActive = activeTab === item.id;

                            return (
                                <div key={item.id} className="relative group">
                                    <button
                                        onClick={() => handleItemClick(item.id)}
                                        className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} p-3 rounded-xl transition-all duration-200 ${isActive
                                                ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg transform scale-105'
                                                : 'hover:bg-gray-100 text-gray-700 hover:scale-102'
                                            }`}
                                    >
                                        <div className="relative">
                                            <IconComponent className={`w-5 h-5 ${isActive ? 'text-white' : item.color}`} />
                                            {item.badge === 'live' && (
                                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                            )}
                                        </div>

                                        {!isCollapsed && (
                                            <div className="flex-1 text-left min-w-0">
                                                <div className="font-semibold text-sm truncate">{item.title}</div>
                                                <div className="text-xs opacity-70 truncate">{item.description}</div>
                                            </div>
                                        )}

                                        {!isCollapsed && item.badge && (
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full flex-shrink-0 ${getBadgeColor(item.badge)}`}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </button>

                                    {/* Collapsed Tooltip */}
                                    {isCollapsed && (
                                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                            <div className="font-semibold">{item.title}</div>
                                            <div className="text-xs opacity-80">{item.description}</div>
                                            {item.badge && (
                                                <div className="text-xs mt-1 opacity-60">• {item.badge}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Header Section */}
            <div className={`${isCollapsed ? 'px-2' : 'px-6'} py-4 border-b border-gray-200 flex-shrink-0`}>
                <div className="flex items-center justify-between mb-4">
                    {!isCollapsed && (
                        <div className="flex items-center space-x-3">
                            {isMobile && (
                                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            )}
                            <div>
                                <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent">
                                    Student Portal
                                </h1>
                            </div>
                        </div>
                    )}

                    {!isMobile && (
                        <button onClick={onToggleCollapse} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <Menu className="w-5 h-5 text-black" />}
                        </button>
                    )}
                </div>

                {/* User Profile - Fetched from Firebase */}
                {loading ? (
                    <div className={`${isCollapsed ? 'flex justify-center' : ''}`}>
                        <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                ) : userProfile ? (
                    isCollapsed ? (
                        <div className="flex justify-center mb-4 relative">
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="relative focus:outline-none"
                            >
                                {userProfile.photoURL ? (
                                    <img
                                        src={userProfile.photoURL}
                                        alt={userProfile.fullName}
                                        className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-500"
                                    />
                                ) : (
                                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center ring-2 ring-orange-500">
                                        <span className="text-white font-bold text-sm">
                                            {getInitials(userProfile.fullName)}
                                        </span>
                                    </div>
                                )}
                                {userProfile.isOnline && (
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                )}
                            </button>
                        </div>
                    ) : (
                        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-3 mb-1 relative">
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="w-full text-left focus:outline-none"
                            >
                                <div className="flex items-center space-x-3 mb-3">
                                    {userProfile.photoURL ? (
                                        <img
                                            src={userProfile.photoURL}
                                            alt={userProfile.fullName}
                                            className="w-12 h-12 rounded-full object-cover ring-2 ring-orange-500"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                                            <span className="text-white font-bold text-lg">
                                                {getInitials(userProfile.fullName)}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-900 truncate">{userProfile.fullName || 'Student'}</p>
                                        <p className="text-sm text-gray-600 truncate">
                                            {userProfile.class ? `Class ${userProfile.class}` : 'Class Not Set'}
                                        </p>
                                        {userProfile.school && (
                                            <p className="text-xs text-gray-500 truncate">{userProfile.school}</p>
                                        )}
                                    </div>
                                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
                                </div>
                            </button>

                            {/* Profile Menu Dropdown */}
                            {showProfileMenu && (
                                <div className="mt-2 space-y-1 border-t border-gray-200 pt-2">
                                    <button
                                        onClick={() => {
                                            handleItemClick('profile');
                                            setShowProfileMenu(false);
                                        }}
                                        className="w-full flex items-center space-x-2 p-2 hover:bg-white rounded-lg transition-colors text-gray-700"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span className="text-sm">Edit Profile</span>
                                    </button>
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full flex items-center space-x-2 p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span className="text-sm">Sign Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )
                ) : (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                        <p className="text-sm text-gray-600">Not logged in</p>
                    </div>
                )}
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto">
                <div className={`${isCollapsed ? 'px-2' : 'px-6'} py-4`}>
                    {/* Navigation Sections */}
                    {renderNavSection('Dashboard', groupedNavigation.main, 'main')}
                    {renderNavSection('Learning', groupedNavigation.learning, 'learning')}
                    {renderNavSection('Career', groupedNavigation.career, 'career')}
                    {renderNavSection('Activities', groupedNavigation.activities, 'activities')}
                </div>

                {/* Recent Activities */}
                {!isCollapsed && (
                    <div className="px-6 py-4 border-t border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Recent Updates
                            </h3>
                            <button onClick={() => toggleSection('activities')} className="p-1 hover:bg-gray-100 rounded">
                                {expandedSections.activities ?
                                    <ChevronUp className="w-4 h-4 text-gray-400" /> :
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                }
                            </button>
                        </div>

                        {expandedSections.activities && (
                            <div className="space-y-3">
                                {recentActivities.map((activity) => {
                                    const IconComponent = activity.icon;
                                    return (
                                        <button
                                            key={activity.id}
                                            onClick={activity.action}
                                            className="w-full flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${activity.urgent ? 'bg-orange-100' : 'bg-gray-100'
                                                }`}>
                                                <IconComponent className={`w-4 h-4 ${activity.urgent ? 'text-orange-600' : 'text-gray-600'
                                                    }`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-medium text-gray-900 text-sm truncate">{activity.title}</p>
                                                    {activity.urgent && <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse flex-shrink-0 ml-2"></div>}
                                                </div>
                                                <p className="text-xs text-gray-600 truncate">{activity.subtitle}</p>
                                                <p className="text-xs text-gray-500">{activity.time}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Study Support */}
            {!isCollapsed && (
                <div className="px-6 py-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-t border-gray-200 flex-shrink-0">
                    <div className="text-center">
                        <p className="text-sm font-semibold text-gray-900 mb-2">Study Support</p>
                        <button className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 transform hover:scale-105">
                            <Phone className="w-4 h-4" />
                            <span>Get Help Now</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    // Mobile Sidebar
    if (isMobile) {
        return (
            <>
                {isOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onClose} />
                        <div className={`fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                            }`}>
                            {sidebarContent}
                        </div>
                    </div>
                )}
            </>
        );
    }

    // Desktop Sidebar
    return (
        <aside className={`hidden lg:block h-screen sticky top-0 bg-white border-r border-gray-200 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-80'
            }`}>
            {sidebarContent}
        </aside>
    );
}
