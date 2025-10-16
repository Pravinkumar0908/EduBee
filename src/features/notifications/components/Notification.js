'use client'
import { useState, useEffect } from 'react';
import { 
    ArrowLeft, Bell, Check, Trash2, Filter, Search, X, 
    BookOpen, Trophy, Video, Calendar, Gift, AlertCircle,
    Clock, Star, MessageCircle, Users, Briefcase, Target,
    CheckCircle, Info, AlertTriangle, TrendingUp, Flame,
    Mail, Settings, ChevronRight, MoreVertical, Eye, EyeOff,
    Loader
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc, where } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '@/config/firebase'; // Your Firebase config

export default function Notification({ onBack, userData, user }) {
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState('all');
    const [category, setCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedNotifications, setSelectedNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);

    // Get current user
    useEffect(() => {
        const auth = getAuth();
        const unsubscribe = auth.onAuthStateChanged((user) => {
            setCurrentUser(user);
            if (!user) {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);

    // Fetch notifications from Firebase in real-time
    useEffect(() => {
        if (!currentUser) return;

        setLoading(true);
        console.log('🔔 Setting up notification listener for user:', currentUser.uid);

        try {
            // Reference to user's notifications subcollection
            const notificationsRef = collection(db, 'users', currentUser.uid, 'notifications');
            
            // Query notifications ordered by timestamp (newest first)
            const q = query(notificationsRef, orderBy('timestamp', 'desc'));

            // Set up real-time listener
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const notificationsData = [];
                
                snapshot.forEach((doc) => {
                    const data = doc.data();
                    
                    // Get icon component
                    let IconComponent = Bell;
                    if (data.type === 'assignment') IconComponent = BookOpen;
                    else if (data.type === 'achievement') IconComponent = Trophy;
                    else if (data.type === 'live_class') IconComponent = Video;
                    else if (data.type === 'quiz') IconComponent = Target;
                    else if (data.type === 'scholarship') IconComponent = Gift;
                    else if (data.type === 'grade') IconComponent = Star;
                    else if (data.type === 'course') IconComponent = BookOpen;
                    else if (data.type === 'announcement') IconComponent = AlertCircle;
                    else if (data.type === 'streak') IconComponent = Flame;
                    else if (data.type === 'reminder') IconComponent = Clock;

                    // Calculate time ago
                    const timeAgo = data.timestamp?.toDate ? getTimeAgo(data.timestamp.toDate()) : data.time || 'Just now';

                    notificationsData.push({
                        id: doc.id,
                        ...data,
                        icon: IconComponent,
                        time: timeAgo,
                        timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date()
                    });
                });

                console.log('📬 Received notifications:', notificationsData.length);
                setNotifications(notificationsData);
                setLoading(false);
            }, (error) => {
                console.error('❌ Error fetching notifications:', error);
                setLoading(false);
            });

            // Cleanup listener on unmount
            return () => {
                console.log('🔕 Unsubscribing from notifications');
                unsubscribe();
            };
        } catch (error) {
            console.error('❌ Error setting up listener:', error);
            setLoading(false);
        }
    }, [currentUser]);

    // Helper function to calculate time ago
    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + ' years ago';
        
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + ' months ago';
        
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + ' days ago';
        
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + ' hours ago';
        
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + ' minutes ago';
        
        return Math.floor(seconds) + ' seconds ago';
    };

    // Filter notifications
    const filteredNotifications = notifications.filter(notif => {
        if (filter === 'unread' && notif.read) return false;
        if (filter === 'read' && !notif.read) return false;
        if (category !== 'all' && notif.type !== category) return false;
        if (searchQuery && !notif.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !notif.message?.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        return true;
    });

    // Mark as read
    const markAsRead = async (id) => {
        if (!currentUser) return;
        
        try {
            const notifRef = doc(db, 'users', currentUser.uid, 'notifications', id);
            await updateDoc(notifRef, { read: true });
            console.log('✅ Marked notification as read:', id);
        } catch (error) {
            console.error('❌ Error marking as read:', error);
        }
    };

    // Mark all as read
    const markAllAsRead = async () => {
        if (!currentUser) return;
        
        try {
            const promises = notifications
                .filter(n => !n.read)
                .map(n => {
                    const notifRef = doc(db, 'users', currentUser.uid, 'notifications', n.id);
                    return updateDoc(notifRef, { read: true });
                });
            
            await Promise.all(promises);
            console.log('✅ Marked all notifications as read');
        } catch (error) {
            console.error('❌ Error marking all as read:', error);
        }
    };

    // Delete notification
    const deleteNotification = async (id) => {
        if (!currentUser) return;
        
        try {
            const notifRef = doc(db, 'users', currentUser.uid, 'notifications', id);
            await deleteDoc(notifRef);
            console.log('🗑️ Deleted notification:', id);
        } catch (error) {
            console.error('❌ Error deleting notification:', error);
        }
    };

    // Delete all read
    const deleteAllRead = async () => {
        if (!currentUser) return;
        
        try {
            const promises = notifications
                .filter(n => n.read)
                .map(n => {
                    const notifRef = doc(db, 'users', currentUser.uid, 'notifications', n.id);
                    return deleteDoc(notifRef);
                });
            
            await Promise.all(promises);
            console.log('🗑️ Deleted all read notifications');
        } catch (error) {
            console.error('❌ Error deleting all read:', error);
        }
    };

    // Toggle selection
    const toggleSelection = (id) => {
        if (selectedNotifications.includes(id)) {
            setSelectedNotifications(selectedNotifications.filter(nId => nId !== id));
        } else {
            setSelectedNotifications([...selectedNotifications, id]);
        }
    };

    // Select all
    const selectAll = () => {
        setSelectedNotifications(filteredNotifications.map(n => n.id));
    };

    // Clear selection
    const clearSelection = () => {
        setSelectedNotifications([]);
    };

    // Delete selected
    const deleteSelected = async () => {
        if (!currentUser) return;
        
        try {
            const promises = selectedNotifications.map(id => {
                const notifRef = doc(db, 'users', currentUser.uid, 'notifications', id);
                return deleteDoc(notifRef);
            });
            
            await Promise.all(promises);
            setSelectedNotifications([]);
            console.log('🗑️ Deleted selected notifications');
        } catch (error) {
            console.error('❌ Error deleting selected:', error);
        }
    };

    // Mark selected as read
    const markSelectedAsRead = async () => {
        if (!currentUser) return;
        
        try {
            const promises = selectedNotifications.map(id => {
                const notifRef = doc(db, 'users', currentUser.uid, 'notifications', id);
                return updateDoc(notifRef, { read: true });
            });
            
            await Promise.all(promises);
            setSelectedNotifications([]);
            console.log('✅ Marked selected notifications as read');
        } catch (error) {
            console.error('❌ Error marking selected as read:', error);
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const categories = [
        { value: 'all', label: 'All', icon: Bell, count: notifications.length },
        { value: 'assignment', label: 'Assignments', icon: BookOpen, count: notifications.filter(n => n.type === 'assignment').length },
        { value: 'achievement', label: 'Achievements', icon: Trophy, count: notifications.filter(n => n.type === 'achievement').length },
        { value: 'live_class', label: 'Live Classes', icon: Video, count: notifications.filter(n => n.type === 'live_class').length },
        { value: 'quiz', label: 'Quizzes', icon: Target, count: notifications.filter(n => n.type === 'quiz').length },
        { value: 'course', label: 'Courses', icon: BookOpen, count: notifications.filter(n => n.type === 'course').length },
        { value: 'scholarship', label: 'Scholarships', icon: Gift, count: notifications.filter(n => n.type === 'scholarship').length },
        { value: 'grade', label: 'Grades', icon: Star, count: notifications.filter(n => n.type === 'grade').length },
        { value: 'announcement', label: 'Announcements', icon: AlertCircle, count: notifications.filter(n => n.type === 'announcement').length }
    ];

    // Show loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin mx-auto text-blue-500 mb-4" />
                    <p className="text-gray-600 font-medium">Loading notifications...</p>
                </div>
            </div>
        );
    }

    // Show error if not authenticated
    if (!currentUser) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border-2 border-red-200 p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Required</h2>
                    <p className="text-gray-600 mb-6">Please login to view notifications</p>
                    <button
                        onClick={onBack}
                        className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-all"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-20">
            {/* Header */}
            <div className="top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            <button
                                onClick={onBack}
                                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-xl transition-all"
                            >
                                <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900">
                                    Notifications
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-600">
                                    {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <button
                                onClick={markAllAsRead}
                                className="hidden lg:flex items-center space-x-2 px-3 sm:px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all text-sm"
                            >
                                <CheckCircle className="w-4 h-4" />
                                <span className="font-medium">Mark All Read</span>
                            </button>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-all"
                            >
                                <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search notifications..."
                            className="w-full pl-9 sm:pl-12 pr-3 sm:pr-4 py-2 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2"
                            >
                                <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 hover:text-gray-600" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <div className="border-t border-gray-200 bg-white/90 backdrop-blur-xl">
                        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
                            {/* Read/Unread Filter */}
                            <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                >
                                    All ({notifications.length})
                                </button>
                                <button
                                    onClick={() => setFilter('unread')}
                                    className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filter === 'unread' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                >
                                    Unread ({unreadCount})
                                </button>
                                <button
                                    onClick={() => setFilter('read')}
                                    className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filter === 'read' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                >
                                    Read ({notifications.length - unreadCount})
                                </button>
                            </div>

                            {/* Category Filter */}
                            <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        onClick={() => setCategory(cat.value)}
                                        className={`flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${category === cat.value ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        <cat.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        <span>{cat.label}</span>
                                        <span className="text-[10px] sm:text-xs opacity-75">({cat.count})</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bulk Actions */}
                {selectedNotifications.length > 0 && (
                    <div className="border-t border-gray-200 bg-blue-50/50 backdrop-blur-xl">
                        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <span className="text-xs sm:text-sm font-medium text-gray-700">
                                        {selectedNotifications.length} selected
                                    </span>
                                    <button
                                        onClick={clearSelection}
                                        className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        Clear
                                    </button>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={markSelectedAsRead}
                                        className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all text-xs sm:text-sm font-medium"
                                    >
                                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        <span className="hidden sm:inline">Mark Read</span>
                                    </button>
                                    <button
                                        onClick={deleteSelected}
                                        className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all text-xs sm:text-sm font-medium"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        <span className="hidden sm:inline">Delete</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Notifications List */}
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
                {filteredNotifications.length === 0 ? (
                    <div className="text-center py-12 sm:py-20">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Bell className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                            No notifications found
                        </h3>
                        <p className="text-sm sm:text-base text-gray-600">
                            {searchQuery ? 'Try adjusting your search' : 'You\'re all caught up!'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2 sm:space-y-3">
                        {filteredNotifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={`group relative bg-white rounded-xl sm:rounded-2xl border-2 transition-all duration-300 hover:shadow-lg ${
                                    !notif.read
                                        ? 'border-blue-200 bg-blue-50/30'
                                        : 'border-gray-100 hover:border-gray-200'
                                } ${
                                    selectedNotifications.includes(notif.id)
                                        ? 'ring-2 ring-blue-500'
                                        : ''
                                }`}
                            >
                                {/* Priority Indicator */}
                                {notif.priority === 'urgent' && (
                                    <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse"></div>
                                )}

                                <div className="p-3 sm:p-4 lg:p-5">
                                    <div className="flex items-start space-x-2 sm:space-x-4">
                                        {/* Selection Checkbox */}
                                        <div className="flex-shrink-0 pt-1">
                                            <input
                                                type="checkbox"
                                                checked={selectedNotifications.includes(notif.id)}
                                                onChange={() => toggleSelection(notif.id)}
                                                className="w-4 h-4 sm:w-5 sm:h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                            />
                                        </div>

                                        {/* Icon */}
                                        <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r ${notif.bgGradient} rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg`}>
                                            <notif.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between mb-1 sm:mb-2">
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-0.5 sm:mb-1">
                                                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 break-words">
                                                            {notif.title}
                                                        </h3>
                                                        {!notif.read && (
                                                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full flex-shrink-0"></span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed break-words">
                                                        {notif.message}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Footer */}
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-2 sm:mt-3 space-y-2 sm:space-y-0">
                                                <div className="flex items-center space-x-3 sm:space-x-4">
                                                    <span className="text-[10px] sm:text-xs text-gray-500 flex items-center space-x-1">
                                                        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>{notif.time}</span>
                                                    </span>
                                                    {notif.points && (
                                                        <span className="text-[10px] sm:text-xs font-medium text-yellow-600 bg-yellow-50 px-2 py-0.5 sm:py-1 rounded-full">
                                                            +{notif.points} XP
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    {notif.actionText && (
                                                        <button
                                                            onClick={() => markAsRead(notif.id)}
                                                            className={`px-3 sm:px-4 py-1 sm:py-1.5 bg-gradient-to-r ${notif.bgGradient} hover:opacity-90 text-white text-xs sm:text-sm font-medium rounded-lg transition-all`}
                                                        >
                                                            {notif.actionText}
                                                        </button>
                                                    )}
                                                    {!notif.read && (
                                                        <button
                                                            onClick={() => markAsRead(notif.id)}
                                                            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-all"
                                                            title="Mark as read"
                                                        >
                                                            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deleteNotification(notif.id)}
                                                        className="p-1.5 sm:p-2 hover:bg-red-50 rounded-lg transition-all group/delete"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 group-hover/delete:text-red-600" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Quick Actions */}
                {notifications.length > 0 && (
                    <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4">
                        <button
                            onClick={selectAll}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm sm:text-base font-medium rounded-xl transition-all"
                        >
                            Select All
                        </button>
                        <button
                            onClick={deleteAllRead}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm sm:text-base font-medium rounded-xl transition-all"
                        >
                            Delete All Read
                        </button>
                    </div>
                )}
            </div>

            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
