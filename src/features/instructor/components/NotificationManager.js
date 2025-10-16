'use client'
import { useState, useEffect } from 'react';
import { 
    ArrowLeft, Send, Users, User, Bell, CheckCircle, 
    AlertCircle, Search, X, Filter, Calendar, Clock,
    BookOpen, Trophy, Video, Target, Gift, Star,
    Loader, ChevronDown, ChevronRight, Mail, MessageSquare,
    Trash2, Plus, Minus
} from 'lucide-react';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '@/config/firebase'; // Your Firebase config

export default function NotificationManager({ onBack, instructorData }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [selectedType, setSelectedType] = useState('individual');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // Notification form data
    const [notificationData, setNotificationData] = useState({
        type: 'announcement',
        title: '',
        message: '',
        priority: 'medium',
        actionText: '',
        actionLink: '',
        icon: 'Bell',
        color: 'blue',
        bgGradient: 'from-blue-400 to-cyan-500',
        points: 0
    });

    const [filters, setFilters] = useState({
        course: 'all',
        batch: 'all',
        status: 'all'
    });

    // Notification types with icons and colors
    const notificationTypes = [
        { value: 'announcement', label: 'Announcement', icon: Bell, color: 'blue', bgGradient: 'from-blue-400 to-cyan-500' },
        { value: 'assignment', label: 'Assignment', icon: BookOpen, color: 'purple', bgGradient: 'from-purple-400 to-pink-500' },
        { value: 'live_class', label: 'Live Class', icon: Video, color: 'red', bgGradient: 'from-red-400 to-pink-500' },
        { value: 'quiz', label: 'Quiz', icon: Target, color: 'indigo', bgGradient: 'from-indigo-400 to-purple-500' },
        { value: 'course', label: 'Course Update', icon: BookOpen, color: 'green', bgGradient: 'from-green-400 to-teal-500' },
        { value: 'grade', label: 'Grade', icon: Star, color: 'yellow', bgGradient: 'from-yellow-400 to-orange-500' },
        { value: 'achievement', label: 'Achievement', icon: Trophy, color: 'yellow', bgGradient: 'from-yellow-400 to-orange-500' },
        { value: 'scholarship', label: 'Scholarship', icon: Gift, color: 'green', bgGradient: 'from-green-400 to-teal-500' }
    ];

    const priorities = [
        { value: 'low', label: 'Low', color: 'gray' },
        { value: 'medium', label: 'Medium', color: 'blue' },
        { value: 'high', label: 'High', color: 'orange' },
        { value: 'urgent', label: 'Urgent', color: 'red' }
    ];

    // Initialize Firebase Auth and get current user
    useEffect(() => {
        const auth = getAuth();
        
        // Listen for auth state changes
        const unsubscribe = auth.onAuthStateChanged((user) => {
            console.log('🔐 Auth state changed:', user?.uid);
            setCurrentUser(user);
            setAuthLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    // Fetch all users from Firestore
    useEffect(() => {
        if (!authLoading && currentUser) {
            fetchUsers();
        }
    }, [authLoading, currentUser]);

    // Filter users based on search and filters
    useEffect(() => {
        let filtered = allUsers;

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(student => 
                student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                student.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                student.uid?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Course filter
        if (filters.course !== 'all') {
            filtered = filtered.filter(student => student.enrolledCourses?.includes(filters.course));
        }

        // Batch filter
        if (filters.batch !== 'all') {
            filtered = filtered.filter(student => student.batch === filters.batch);
        }

        // Status filter
        if (filters.status !== 'all') {
            filtered = filtered.filter(student => student.status === filters.status);
        }

        setFilteredUsers(filtered);
    }, [searchQuery, filters, allUsers]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const usersRef = collection(db, 'users');
            const q = query(usersRef, where('role', '==', 'student'));
            const querySnapshot = await getDocs(q);
            
            const users = [];
            querySnapshot.forEach((doc) => {
                users.push({ id: doc.id, uid: doc.id, ...doc.data() });
            });
            
            console.log('📚 Fetched users:', users.length);
            setAllUsers(users);
            setFilteredUsers(users);
        } catch (error) {
            console.error('❌ Error fetching users:', error);
        }
        setLoading(false);
    };

    // Toggle user selection
    const toggleUserSelection = (userId) => {
        if (selectedUsers.includes(userId)) {
            setSelectedUsers(selectedUsers.filter(id => id !== userId));
        } else {
            setSelectedUsers([...selectedUsers, userId]);
        }
    };

    // Select all filtered users
    const selectAllUsers = () => {
        const allFilteredIds = filteredUsers.map(u => u.id);
        setSelectedUsers(allFilteredIds);
    };

    // Clear selection
    const clearSelection = () => {
        setSelectedUsers([]);
    };

    // Update notification type and auto-fill color/gradient
    const handleTypeChange = (type) => {
        const selectedType = notificationTypes.find(t => t.value === type);
        setNotificationData({
            ...notificationData,
            type,
            color: selectedType.color,
            bgGradient: selectedType.bgGradient,
            icon: selectedType.icon.name || 'Bell'
        });
    };

    // Send notification
    const sendNotification = async () => {
        // Validation
        if (!notificationData.title?.trim()) {
            alert('⚠️ Please enter a notification title');
            return;
        }

        if (!notificationData.message?.trim()) {
            alert('⚠️ Please enter a notification message');
            return;
        }

        if (selectedType === 'individual' && selectedUsers.length === 0) {
            alert('⚠️ Please select at least one user');
            return;
        }

        // Check authentication
        if (!currentUser) {
            alert('⚠️ Please wait for authentication to complete...');
            return;
        }

        setSending(true);

        try {
            const currentUserId = currentUser.uid;
            const currentUserName = instructorData?.name || currentUser.displayName || currentUser.email || 'Instructor';
            
            console.log('📤 Sending notification from:', currentUserId, currentUserName);

            const notificationPayload = {
                ...notificationData,
                time: 'Just now',
                timestamp: serverTimestamp(),
                read: false,
                senderId: currentUserId,
                senderName: currentUserName,
                senderEmail: currentUser.email,
                createdAt: serverTimestamp()
            };

            if (selectedType === 'mass') {
                // Send to all students
                console.log('📢 Sending mass notification to', allUsers.length, 'users');
                
                const promises = allUsers.map(student => {
                    const notifRef = collection(db, 'users', student.id, 'notifications');
                    return addDoc(notifRef, notificationPayload);
                });
                
                await Promise.all(promises);
                
                // Save to global notifications collection
                await addDoc(collection(db, 'notifications'), {
                    ...notificationPayload,
                    targetType: 'all',
                    recipientCount: allUsers.length
                });

                console.log('✅ Mass notification sent successfully');

            } else {
                // Send to selected users
                console.log('📧 Sending individual notifications to', selectedUsers.length, 'users');
                
                const promises = selectedUsers.map(userId => {
                    const notifRef = collection(db, 'users', userId, 'notifications');
                    return addDoc(notifRef, notificationPayload);
                });
                
                await Promise.all(promises);

                // Save to global notifications collection
                await addDoc(collection(db, 'notifications'), {
                    ...notificationPayload,
                    targetType: 'individual',
                    recipientIds: selectedUsers,
                    recipientCount: selectedUsers.length
                });

                console.log('✅ Individual notifications sent successfully');
            }

            // Show success message
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);

            // Reset form
            setNotificationData({
                type: 'announcement',
                title: '',
                message: '',
                priority: 'medium',
                actionText: '',
                actionLink: '',
                icon: 'Bell',
                color: 'blue',
                bgGradient: 'from-blue-400 to-cyan-500',
                points: 0
            });
            setSelectedUsers([]);

        } catch (error) {
            console.error('❌ Error sending notification:', error);
            alert('Failed to send notification: ' + error.message);
        }

        setSending(false);
    };

    const getIconComponent = () => {
        const selectedType = notificationTypes.find(t => t.value === notificationData.type);
        const IconComponent = selectedType?.icon || Bell;
        return IconComponent;
    };

    const IconComponent = getIconComponent();

    // Show loading while checking auth
    if (authLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin mx-auto text-blue-500 mb-4" />
                    <p className="text-gray-600 font-medium">Loading authentication...</p>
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
                    <p className="text-gray-600 mb-6">Please login to access notification manager</p>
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
            {/* Success Toast */}
            {showSuccess && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-xl shadow-2xl flex items-center space-x-3 animate-slide-in max-w-sm">
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                    <span className="font-medium text-sm sm:text-base">
                        Notification sent to {selectedType === 'mass' ? 'all users' : `${selectedUsers.length} user(s)`}!
                    </span>
                </div>
            )}

            {/* Header */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            <button
                                onClick={onBack}
                                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-xl transition-all"
                            >
                                <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900">
                                    Send Notifications
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">
                                    {currentUser.email} • {allUsers.length} students
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-all lg:hidden"
                        >
                            <Filter className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                    {/* Left Column - Notification Form */}
                    <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                        {/* Notification Type Selection */}
                        <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-100 p-4 sm:p-6">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">Notification Type</h2>
                            <div className="flex space-x-2 sm:space-x-4">
                                <button
                                    onClick={() => setSelectedType('individual')}
                                    className={`flex-1 flex items-center justify-center space-x-1.5 sm:space-x-2 px-3 sm:px-6 py-3 sm:py-4 rounded-lg sm:rounded-xl text-sm sm:text-base font-medium transition-all ${
                                        selectedType === 'individual'
                                            ? 'bg-blue-500 text-white shadow-lg'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <User className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span>Individual</span>
                                </button>
                                <button
                                    onClick={() => setSelectedType('mass')}
                                    className={`flex-1 flex items-center justify-center space-x-1.5 sm:space-x-2 px-3 sm:px-6 py-3 sm:py-4 rounded-lg sm:rounded-xl text-sm sm:text-base font-medium transition-all ${
                                        selectedType === 'mass'
                                            ? 'bg-purple-500 text-white shadow-lg'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span>Mass</span>
                                </button>
                            </div>
                        </div>

                        {/* Notification Details Form */}
                        <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-100 p-4 sm:p-6">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Notification Details</h2>
                            
                            {/* Category & Priority */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={notificationData.type}
                                        onChange={(e) => handleTypeChange(e.target.value)}
                                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {notificationTypes.map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Priority */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Priority
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {priorities.map((priority) => (
                                            <button
                                                key={priority.value}
                                                onClick={() => setNotificationData({ ...notificationData, priority: priority.value })}
                                                className={`px-2 sm:px-4 py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all ${
                                                    notificationData.priority === priority.value
                                                        ? priority.color === 'gray' ? 'bg-gray-500 text-white' :
                                                          priority.color === 'blue' ? 'bg-blue-500 text-white' :
                                                          priority.color === 'orange' ? 'bg-orange-500 text-white' :
                                                          'bg-red-500 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                            >
                                                {priority.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Title */}
                            <div className="mb-4 sm:mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={notificationData.title}
                                    onChange={(e) => setNotificationData({ ...notificationData, title: e.target.value })}
                                    placeholder="Enter notification title"
                                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Message */}
                            <div className="mb-4 sm:mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Message <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={notificationData.message}
                                    onChange={(e) => setNotificationData({ ...notificationData, message: e.target.value })}
                                    placeholder="Enter notification message"
                                    rows={4}
                                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            {/* Action Button & Link */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Action Button <span className="text-gray-400 text-xs">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={notificationData.actionText}
                                        onChange={(e) => setNotificationData({ ...notificationData, actionText: e.target.value })}
                                        placeholder="e.g., View Details"
                                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Action Link <span className="text-gray-400 text-xs">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={notificationData.actionLink}
                                        onChange={(e) => setNotificationData({ ...notificationData, actionLink: e.target.value })}
                                        placeholder="/courses/123"
                                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            {/* Points (for achievements) */}
                            {notificationData.type === 'achievement' && (
                                <div className="mb-4 sm:mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        XP Points <span className="text-gray-400 text-xs">(Optional)</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={notificationData.points}
                                        onChange={(e) => setNotificationData({ ...notificationData, points: parseInt(e.target.value) || 0 })}
                                        placeholder="500"
                                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}

                            {/* Preview */}
                            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                                <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2 sm:mb-3">Preview:</p>
                                <div className={`bg-gradient-to-r ${notificationData.bgGradient} p-3 sm:p-4 rounded-xl shadow-lg`}>
                                    <div className="flex items-start space-x-2 sm:space-x-3">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center flex-shrink-0">
                                            <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-white font-bold text-sm sm:text-base break-words">
                                                {notificationData.title || 'Notification Title'}
                                            </h3>
                                            <p className="text-white/90 text-xs sm:text-sm mt-1 break-words">
                                                {notificationData.message || 'Notification message will appear here'}
                                            </p>
                                            {notificationData.actionText && (
                                                <button className="mt-2 px-3 sm:px-4 py-1 bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-medium rounded-lg transition-all">
                                                    {notificationData.actionText}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Send Button */}
                            <button
                                onClick={sendNotification}
                                disabled={sending || !notificationData.title?.trim() || !notificationData.message?.trim()}
                                className={`w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-medium transition-all text-sm sm:text-base ${
                                    sending || !notificationData.title?.trim() || !notificationData.message?.trim()
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                                }`}
                            >
                                {sending ? (
                                    <>
                                        <Loader className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                                        <span>Sending...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span>
                                            Send to {selectedType === 'mass' ? `All (${allUsers.length})` : `${selectedUsers.length} User(s)`}
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Right Column - User Selection / Mass Info */}
                    <div className="lg:col-span-1">
                        {selectedType === 'individual' ? (
                            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-100 p-4 sm:p-6 lg:sticky lg:top-24">
                                <div className="flex items-center justify-between mb-3 sm:mb-4">
                                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Select Users</h2>
                                    <span className="text-xs sm:text-sm text-gray-600 bg-blue-50 px-2 py-1 rounded-full">
                                        {selectedUsers.length} selected
                                    </span>
                                </div>

                                {/* Search */}
                                <div className="relative mb-3 sm:mb-4">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search users..."
                                        className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Quick Actions */}
                                <div className="flex space-x-2 mb-3 sm:mb-4">
                                    <button
                                        onClick={selectAllUsers}
                                        className="flex-1 px-2 sm:px-3 py-2 bg-blue-50 text-blue-600 text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-100 transition-all"
                                    >
                                        Select All
                                    </button>
                                    <button
                                        onClick={clearSelection}
                                        className="flex-1 px-2 sm:px-3 py-2 bg-gray-100 text-gray-700 text-xs sm:text-sm font-medium rounded-lg hover:bg-gray-200 transition-all"
                                    >
                                        Clear
                                    </button>
                                </div>

                                {/* User List */}
                                <div className="space-y-2 max-h-64 sm:max-h-96 overflow-y-auto custom-scrollbar">
                                    {loading ? (
                                        <div className="text-center py-8">
                                            <Loader className="w-6 h-6 sm:w-8 sm:h-8 animate-spin mx-auto text-gray-400" />
                                            <p className="text-xs sm:text-sm text-gray-500 mt-2">Loading users...</p>
                                        </div>
                                    ) : filteredUsers.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500">
                                            <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                            <p className="text-sm">No users found</p>
                                        </div>
                                    ) : (
                                        filteredUsers.map((student) => (
                                            <div
                                                key={student.id}
                                                onClick={() => toggleUserSelection(student.id)}
                                                className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl border-2 cursor-pointer transition-all ${
                                                    selectedUsers.includes(student.id)
                                                        ? 'border-blue-500 bg-blue-50'
                                                        : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                                                }`}
                                            >
                                                <div className="flex items-center space-x-2 sm:space-x-3">
                                                    <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                                        selectedUsers.includes(student.id)
                                                            ? 'bg-blue-500 border-blue-500'
                                                            : 'border-gray-300'
                                                    }`}>
                                                        {selectedUsers.includes(student.id) && (
                                                            <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                                                            {student.name || student.email}
                                                        </p>
                                                        <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                                                            {student.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl sm:rounded-2xl border-2 border-purple-200 p-4 sm:p-6 lg:sticky lg:top-24">
                                <div className="flex items-center space-x-2 sm:space-x-3 mb-3 sm:mb-4">
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-gray-900">Mass Notification</h3>
                                        <p className="text-xs sm:text-sm text-gray-600">Send to all students</p>
                                    </div>
                                </div>

                                <div className="space-y-2 sm:space-y-3">
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 bg-white rounded-xl">
                                        <span className="text-xs sm:text-sm text-gray-600">Total Students:</span>
                                        <span className="text-lg sm:text-xl font-bold text-purple-600">{allUsers.length}</span>
                                    </div>
                                    
                                    <div className="p-3 sm:p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                                        <div className="flex items-start space-x-2">
                                            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                            <div className="text-xs sm:text-sm text-yellow-800">
                                                <p className="font-medium mb-1">Important:</p>
                                                <p>This notification will be sent to all registered students. Please review carefully.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #888;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #555;
                }
                @keyframes slide-in {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}
