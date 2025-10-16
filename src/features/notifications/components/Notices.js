// components/Notices.jsx
'use client'
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Search, Bell, Plus, X, Filter, Calendar, Clock,
  AlertCircle, CheckCircle, Info, Megaphone, FileText, Image,
  Download, Eye, Pin, Trash2, Edit, Users, Send, Paperclip,
  ChevronDown, ChevronUp, Loader2, BookOpen, Award, Target,
  Mail, MessageSquare, Tag, MapPin
} from 'lucide-react';
import { db, auth } from '@/config/firebase';
import { 
  collection, getDocs, addDoc, deleteDoc, updateDoc, doc, 
  query, where, orderBy, serverTimestamp, Timestamp, increment
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const Notices = ({ onBack }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('student');
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showAlert, setShowAlert] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [readNotices, setReadNotices] = useState(new Set());

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    priority: 'Normal',
    targetAudience: 'All Students',
    expiryDate: '',
    attachments: []
  });

  const categories = [
    { id: 'General', name: 'General', icon: Bell, color: 'gray' },
    { id: 'Exam', name: 'Exam', icon: BookOpen, color: 'red' },
    { id: 'Assignment', name: 'Assignment', icon: FileText, color: 'blue' },
    { id: 'Event', name: 'Event', icon: Calendar, color: 'purple' },
    { id: 'Holiday', name: 'Holiday', icon: Target, color: 'green' },
    { id: 'Important', name: 'Important', icon: AlertCircle, color: 'orange' },
    { id: 'Results', name: 'Results', icon: Award, color: 'yellow' }
  ];

  const priorities = [
    { id: 'Low', name: 'Low', color: 'green' },
    { id: 'Normal', name: 'Normal', color: 'blue' },
    { id: 'High', name: 'High', color: 'orange' },
    { id: 'Urgent', name: 'Urgent', color: 'red' }
  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setUserRole('student');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotices();
    }
  }, [user]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const noticesRef = collection(db, 'notices');
      let noticesData = [];
      
      try {
        const q = query(
          noticesRef,
          where('isActive', '==', true),
          orderBy('isPinned', 'desc'),
          orderBy('createdAt', 'desc')
        );
        
        const snapshot = await getDocs(q);
        noticesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
      } catch (queryError) {
        console.warn('Query failed, using fallback');
        const allSnapshot = await getDocs(noticesRef);
        noticesData = allSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(notice => notice.isActive)
          .sort((a, b) => {
            if (a.isPinned !== b.isPinned) return b.isPinned - a.isPinned;
            if (a.createdAt && b.createdAt) {
              return b.createdAt.seconds - a.createdAt.seconds;
            }
            return 0;
          });
      }
      
      const now = new Date();
      const activeNotices = noticesData.filter(notice => {
        if (notice.expiryDate) {
          const expiry = notice.expiryDate.toDate ? notice.expiryDate.toDate() : new Date(notice.expiryDate);
          return expiry > now;
        }
        return true;
      });
      
      setNotices(activeNotices);
      
    } catch (error) {
      console.error('Error fetching notices:', error);
      setShowAlert({ type: 'error', message: 'Failed to load notices' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setShowAlert({ type: 'error', message: 'Please fill all required fields' });
      return;
    }

    try {
      setUploading(true);

      const attachmentUrls = formData.attachments.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file)
      }));

      const noticeData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        targetAudience: formData.targetAudience,
        expiryDate: formData.expiryDate ? Timestamp.fromDate(new Date(formData.expiryDate)) : null,
        attachments: attachmentUrls,
        issuedBy: user.displayName || user.email,
        issuedByEmail: user.email,
        issuedByRole: userRole,
        isPinned: false,
        isActive: true,
        readCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'notices'), noticeData);

      setShowAlert({ type: 'success', message: '✅ Notice created successfully!' });
      setTimeout(() => setShowAlert(null), 3000);
      
      setFormData({
        title: '',
        description: '',
        category: 'General',
        priority: 'Normal',
        targetAudience: 'All Students',
        expiryDate: '',
        attachments: []
      });
      
      setShowCreateModal(false);
      fetchNotices();

    } catch (error) {
      console.error('Error creating notice:', error);
      setShowAlert({ type: 'error', message: 'Failed to create notice' });
      setTimeout(() => setShowAlert(null), 3000);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteNotice = async (noticeId) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;

    try {
      await deleteDoc(doc(db, 'notices', noticeId));
      setShowAlert({ type: 'success', message: 'Notice deleted' });
      setTimeout(() => setShowAlert(null), 2000);
      fetchNotices();
    } catch (error) {
      console.error('Error deleting notice:', error);
      setShowAlert({ type: 'error', message: 'Failed to delete notice' });
      setTimeout(() => setShowAlert(null), 2000);
    }
  };

  const handlePinNotice = async (noticeId, currentPinned) => {
    try {
      await updateDoc(doc(db, 'notices', noticeId), {
        isPinned: !currentPinned,
        updatedAt: serverTimestamp()
      });
      setShowAlert({ 
        type: 'success', 
        message: currentPinned ? 'Notice unpinned' : 'Notice pinned' 
      });
      setTimeout(() => setShowAlert(null), 2000);
      fetchNotices();
    } catch (error) {
      console.error('Error pinning notice:', error);
      setShowAlert({ type: 'error', message: 'Failed to update notice' });
      setTimeout(() => setShowAlert(null), 2000);
    }
  };

  const markAsRead = async (noticeId) => {
    if (readNotices.has(noticeId)) return;
    
    const newReadNotices = new Set(readNotices);
    newReadNotices.add(noticeId);
    setReadNotices(newReadNotices);
    
    try {
      await updateDoc(doc(db, 'notices', noticeId), {
        readCount: increment(1)
      });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleViewNotice = (notice) => {
    setSelectedNotice(notice);
    setShowDetailModal(true);
    markAsRead(notice.id);
  };

  // Close modal function
  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      category: 'General',
      priority: 'Normal',
      targetAudience: 'All Students',
      expiryDate: '',
      attachments: []
    });
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedNotice(null);
  };

  const filteredNotices = notices.filter(notice => {
    const matchesSearch = 
      notice.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.issuedBy?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || notice.category === filterCategory;
    const matchesPriority = filterPriority === 'all' || notice.priority === filterPriority;
    
    return matchesSearch && matchesCategory && matchesPriority;
  });

  const getCategoryColor = (category) => {
    const cat = categories.find(c => c.id === category);
    return cat?.color || 'gray';
  };

  const getPriorityColor = (priority) => {
    const pri = priorities.find(p => p.id === priority);
    return pri?.color || 'gray';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const timeAgo = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return formatDate(timestamp);
  };

  // Create Notice Modal - FIXED CLOSE BUTTON
  const CreateNoticeModal = () => (
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2"
      onClick={closeCreateModal}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 md:p-2 rounded-t-2xl flex items-center justify-between z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Create New Notice</h2>
              <p className="text-blue-100 text-sm">Share important information with students</p>
            </div>
          </div>
          <button
            onClick={closeCreateModal}
            type="button"
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleCreateNotice} className="p-4 md:p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Notice Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Exam Date Changed, Holiday Notice"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={5}
              placeholder="Write detailed notice content here..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {priorities.map(pri => (
                  <option key={pri.id} value={pri.id}>{pri.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Target Audience
              </label>
              <select
                name="targetAudience"
                value={formData.targetAudience}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option>All Students</option>
                <option>Class 10</option>
                <option>Class 11</option>
                <option>Class 12</option>
                <option>Staff Only</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Expiry Date (Optional)
              </label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Attachments (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Paperclip className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click to upload files (PDF, Images, Docs)
                </p>
              </label>
            </div>

            {formData.attachments.length > 0 && (
              <div className="mt-3 space-y-2">
                {formData.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={closeCreateModal}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Create Notice</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Notice Detail Modal - FIXED CLOSE BUTTON
  const NoticeDetailModal = ({ notice }) => (
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2"
      onClick={closeDetailModal}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`p-6 rounded-t-2xl border-b bg-gradient-to-r ${
          notice.priority === 'Urgent' ? 'from-red-600 to-orange-600' :
          notice.priority === 'High' ? 'from-orange-600 to-yellow-600' :
          'from-blue-600 to-purple-600'
        } text-white`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {notice.isPinned && (
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-yellow-500 rounded-full text-xs font-medium mb-2">
                  <Pin className="w-3 h-3" />
                  <span>Pinned</span>
                </span>
              )}
              <h2 className="text-2xl font-bold mb-2">{notice.title}</h2>
              <div className="flex items-center flex-wrap gap-3 text-sm">
                <span className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{notice.issuedBy}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatDate(notice.createdAt)}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Tag className="w-4 h-4" />
                  <span>{notice.category}</span>
                </span>
              </div>
            </div>
            <button
              onClick={closeDetailModal}
              type="button"
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-2 space-y-2">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Notice Details</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {notice.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Priority</p>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-${getPriorityColor(notice.priority)}-100 text-${getPriorityColor(notice.priority)}-800`}>
                {notice.priority}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Target</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {notice.targetAudience}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Read Count</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {notice.readCount || 0} students
              </p>
            </div>
            {notice.expiryDate && (
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expires On</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(notice.expiryDate)}
                </p>
              </div>
            )}
          </div>

          {notice.attachments && notice.attachments.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
                <Paperclip className="w-5 h-5" />
                <span>Attachments ({notice.attachments.length})</span>
              </h3>
              <div className="space-y-2">
                {notice.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {file.type?.includes('image') ? (
                        <Image className="w-5 h-5 text-blue-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-gray-600" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <a
                      href={file.url}
                      download
                      className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const NoticeCard = ({ notice }) => {
    const isUnread = !readNotices.has(notice.id);
    const categoryColor = getCategoryColor(notice.category);
    const priorityColor = getPriorityColor(notice.priority);

    return (
      <div 
        onClick={() => handleViewNotice(notice)}
        className={`bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border-2 cursor-pointer group ${
          isUnread 
            ? 'border-blue-500 dark:border-blue-600' 
            : 'border-gray-200 dark:border-gray-700'
        } ${notice.isPinned ? 'ring-2 ring-yellow-400' : ''}`}
      >
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2 flex-1">
              {notice.isPinned && (
                <Pin className="w-4 h-4 text-yellow-500 flex-shrink-0" fill="currentColor" />
              )}
              <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${categoryColor}-100 text-${categoryColor}-800 dark:bg-${categoryColor}-900/20 dark:text-${categoryColor}-400`}>
                {notice.category}
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${priorityColor}-100 text-${priorityColor}-800`}>
                {notice.priority}
              </div>
            </div>
            {isUnread && (
              <span className="flex-shrink-0 w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
            )}
          </div>
          
          <h3 className="font-bold text-gray-900 dark:text-white text-lg line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
            {notice.title}
          </h3>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
            {notice.description}
          </p>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <Users className="w-3 h-3" />
                <span>{notice.issuedBy}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{timeAgo(notice.createdAt)}</span>
              </span>
            </div>
            {notice.attachments && notice.attachments.length > 0 && (
              <span className="flex items-center space-x-1 text-blue-600">
                <Paperclip className="w-3 h-3" />
                <span>{notice.attachments.length}</span>
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              👁️ {notice.readCount || 0} reads
            </span>
            
            {(userRole === 'admin' || userRole === 'teacher') && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePinNotice(notice.id, notice.isPinned);
                  }}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                  title={notice.isPinned ? 'Unpin' : 'Pin'}
                >
                  <Pin className={`w-4 h-4 ${notice.isPinned ? 'text-yellow-500' : 'text-gray-400'}`} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNotice(notice.id);
                  }}
                  className="p-1.5 hover:bg-red-100 text-red-600 rounded transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {showCreateModal && <CreateNoticeModal />}
      {showDetailModal && selectedNotice && <NoticeDetailModal notice={selectedNotice} />}

      {showAlert && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg border animate-fade-in ${
          showAlert.type === 'success' 
            ? 'bg-green-100 text-green-800 border-green-200' 
            : 'bg-red-100 text-red-800 border-red-200'
        }`}>
          <div className="flex items-center space-x-2">
            {showAlert.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{showAlert.message}</span>
            <button onClick={() => setShowAlert(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="top-0 z-30 bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                  <Bell className="w-7 h-7 text-blue-600" />
                  <span>Notice Board</span>
                </h1>
              </div>
            </div>

            {(userRole === 'admin' || userRole === 'teacher') && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all flex items-center space-x-2 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                <span>Create Notice</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mb-12 px-0 sm:px-2 lg:px-2 py-2">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border border-gray-200 dark:border-gray-700 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search notices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Priorities</option>
              {priorities.map(pri => (
                <option key={pri.id} value={pri.id}>{pri.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {notices.length}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Notices</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {readNotices.size}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Read</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {notices.filter(n => n.priority === 'Urgent').length}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Urgent</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Pin className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {notices.filter(n => n.isPinned).length}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Pinned</p>
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
          </div>
        )}

        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNotices.map(notice => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        )}

        {!loading && filteredNotices.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No notices found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchQuery || filterCategory !== 'all' || filterPriority !== 'all'
                ? 'Try adjusting your search or filters'
                : 'No notices have been posted yet'}
            </p>
            {(userRole === 'admin' || userRole === 'teacher') && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Create First Notice
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notices;
