// components/NoticeManager.jsx
'use client'
import { useState, useEffect, useRef } from 'react';
import { 
  Bell, Upload, Download, Eye, Trash2, 
  Search, Filter, Plus, X, Cloud, CloudUpload, 
  ExternalLink, Loader2, AlertCircle, CheckCircle,
  Calendar, RefreshCw, Info, Image, Copy, Pin,
  Users, Tag, Clock, Megaphone, Send, Paperclip,
  Edit, FileText, Target, Award, BookOpen
} from 'lucide-react';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, addDoc, getDocs, deleteDoc, 
  doc, serverTimestamp, query, where, orderBy,
  setDoc, getDoc, updateDoc
} from 'firebase/firestore';
import { generateInstructorId } from '@/utils/instructorId';

export default function NoticeManager() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [instructorId, setInstructorId] = useState(null);
  const [notices, setNotices] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loadingInstructorId, setLoadingInstructorId] = useState(false);
  
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    priority: 'Normal',
    targetAudience: 'All Students',
    expiryDate: ''
  });

  // Categories
  const categories = [
    { id: 'General', name: 'General', icon: Bell },
    { id: 'Exam', name: 'Exam', icon: BookOpen },
    { id: 'Assignment', name: 'Assignment', icon: FileText },
    { id: 'Event', name: 'Event', icon: Calendar },
    { id: 'Holiday', name: 'Holiday', icon: Target },
    { id: 'Important', name: 'Important', icon: AlertCircle },
    { id: 'Results', name: 'Results', icon: Award }
  ];

  // Priority levels
  const priorities = [
    { id: 'Low', name: 'Low' },
    { id: 'Normal', name: 'Normal' },
    { id: 'High', name: 'High' },
    { id: 'Urgent', name: 'Urgent' }
  ];

  // Auth listener - setup instructor ID
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      console.log('👤 Auth state changed:', currentUser?.email);
      setUser(currentUser);
      
      if (currentUser) {
        await setupInstructorId(currentUser);
      } else {
        setInstructorId(null);
      }
      
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Setup or get instructor ID
  const setupInstructorId = async (user) => {
    try {
      setLoadingInstructorId(true);
      console.log('🔧 Setting up instructor ID for:', user.email);

      const instructorDocRef = doc(db, 'instructors', user.uid);
      const instructorDoc = await getDoc(instructorDocRef);

      let customInstructorId;

      if (instructorDoc.exists()) {
        customInstructorId = instructorDoc.data().instructorId;
        console.log('✅ Found existing instructor ID:', customInstructorId);
      } else {
        customInstructorId = generateInstructorId();
        console.log('🆕 Generated new instructor ID:', customInstructorId);

        await setDoc(instructorDocRef, {
          instructorId: customInstructorId,
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          uid: user.uid,
          createdAt: serverTimestamp(),
          isActive: true,
          totalNotices: 0,
          lastLoginAt: serverTimestamp()
        });

        console.log('💾 Saved instructor profile to Firestore');
      }

      setInstructorId(customInstructorId);
      
    } catch (error) {
      console.error('❌ Error setting up instructor ID:', error);
      setUploadError('Failed to setup instructor profile. Please refresh.');
    } finally {
      setLoadingInstructorId(false);
    }
  };

  // Fetch notices for current instructor
  useEffect(() => {
    if (user && instructorId && !authLoading && !loadingInstructorId) {
      fetchInstructorNotices();
    }
  }, [user, instructorId, authLoading, loadingInstructorId]);

  const fetchInstructorNotices = async () => {
    try {
      console.log('📢 Fetching notices for instructor ID:', instructorId);
      
      const noticesRef = collection(db, 'notices');
      let noticesData = [];
      
      try {
        const q = query(
          noticesRef,
          where('instructorId', '==', instructorId),
          orderBy('createdAt', 'desc')
        );
        
        const snapshot = await getDocs(q);
        noticesData = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        
        console.log(`✅ Query successful: ${noticesData.length} notices found`);
        
      } catch (queryError) {
        console.warn('⚠️ Query failed, using fallback method:', queryError.message);
        
        const allSnapshot = await getDocs(noticesRef);
        noticesData = allSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(notice => notice.instructorId === instructorId)
          .sort((a, b) => {
            if (a.createdAt && b.createdAt) {
              return b.createdAt.seconds - a.createdAt.seconds;
            }
            return 0;
          });
        
        console.log(`✅ Fallback successful: ${noticesData.length} notices found`);
      }
      
      setNotices(noticesData);
      console.log(`📊 Total notices for instructor ${instructorId}:`, noticesData.length);
      
    } catch (error) {
      console.error('❌ Error fetching notices:', error);
      setUploadError('Failed to fetch your notices. Please refresh the page.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      console.log('📁 Files selected:', files.length);
      setSelectedFiles(files);
      setUploadError('');
    }
  };

  // Remove file
  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Upload to Cloudinary
  const uploadToCloudinary = async (file) => {
    console.log(`☁️ Uploading to Cloudinary:`, file.name);
    
    const formDataToSend = new FormData();
    formDataToSend.append('file', file);
    formDataToSend.append('fileName', file.name);
    formDataToSend.append('folderType', 'notices');

    const response = await fetch('/api/upload/cloudinary', {
      method: 'POST',
      body: formDataToSend
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Cloudinary API error:', errorData);
      throw new Error(errorData.details || errorData.error || 'Cloudinary upload failed');
    }

    const result = await response.json();
    console.log('✅ Cloudinary response:', result);
    
    return result;
  };

  // Create notice
  const handleDirectUpload = async () => {
    if (!user || !instructorId) {
      setUploadError('Please wait for instructor setup to complete');
      return;
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      setUploadError('Please fill title and description');
      return;
    }

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');
    setUploadProgress(0);

    try {
      console.log('🚀 Starting notice creation...');
      console.log('👤 Instructor ID:', instructorId);

      // Upload attachments if any
      setUploadProgress(20);
      const attachmentUrls = [];
      
      if (selectedFiles.length > 0) {
        console.log('📎 Uploading', selectedFiles.length, 'attachments...');
        
        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          const uploadResult = await uploadToCloudinary(file);
          
          attachmentUrls.push({
            name: file.name,
            size: file.size,
            type: file.type,
            url: uploadResult.secureUrl,
            cloudinaryId: uploadResult.fileId,
            downloadLink: uploadResult.downloadLink
          });
          
          setUploadProgress(20 + ((i + 1) / selectedFiles.length) * 40);
        }
        
        console.log('✅ All attachments uploaded');
      }

      setUploadProgress(70);

      // Generate unique document ID
      const documentId = `${instructorId}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      
      // Save to Firestore
      const noticeData = {
        // Document identification
        documentId: documentId,
        instructorId: instructorId,
        
        // User info
        firebaseUid: user.uid,
        instructorEmail: user.email,
        instructorName: user.displayName || user.email.split('@')[0],
        issuedBy: user.displayName || user.email.split('@')[0],
        issuedByRole: 'teacher', // or 'admin'
        
        // Notice content
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        targetAudience: formData.targetAudience,
        expiryDate: formData.expiryDate ? new Date(formData.expiryDate) : null,
        
        // Attachments
        attachments: attachmentUrls,
        
        // Status
        isPinned: false,
        isActive: true,
        readCount: 0,
        
        // Metadata
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        uploadDate: serverTimestamp()
      };

      console.log('💾 Saving to Firestore collection: notices');
      
      const docRef = await addDoc(collection(db, 'notices'), noticeData);
      
      setUploadProgress(90);
      
      console.log('✅ Saved to Firestore with document ID:', docRef.id);

      // Update instructor stats
      try {
        const instructorDocRef = doc(db, 'instructors', user.uid);
        const instructorDoc = await getDoc(instructorDocRef);
        
        if (instructorDoc.exists()) {
          const currentData = instructorDoc.data();
          await setDoc(instructorDocRef, {
            ...currentData,
            totalNotices: (currentData.totalNotices || 0) + 1,
            lastNoticeAt: serverTimestamp()
          }, { merge: true });
          
          console.log('📊 Updated instructor stats');
        }
      } catch (statsError) {
        console.warn('⚠️ Failed to update instructor stats:', statsError);
      }

      setUploadProgress(100);

      // Add to local state
      const newNotice = { 
        id: docRef.id, 
        ...noticeData,
        createdAt: { seconds: Date.now() / 1000 }
      };
      setNotices(prev => [newNotice, ...prev]);

      setUploadSuccess(`✅ Notice "${formData.title}" published successfully with ${selectedFiles.length} attachments!`);
      
      // Reset form
      setFormData({ 
        title: '', 
        description: '', 
        category: 'General', 
        priority: 'Normal', 
        targetAudience: 'All Students', 
        expiryDate: '' 
      });
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Auto-close uploader
      setTimeout(() => {
        setShowUploader(false);
        setUploadSuccess('');
      }, 3000);

    } catch (error) {
      console.error('❌ Upload failed:', error);
      setUploadError(`Upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Delete notice
  const handleDelete = async (documentId, attachments, title) => {
    if (!confirm(`Delete notice "${title}"? This cannot be undone.`)) {
      return;
    }

    try {
      console.log('🗑️ Deleting notice:', documentId);
      
      // Delete from Firestore
      await deleteDoc(doc(db, 'notices', documentId));
      console.log('✅ Deleted from Firestore');
      
      // Delete attachments from Cloudinary
      if (attachments && attachments.length > 0) {
        for (const attachment of attachments) {
          if (attachment.cloudinaryId) {
            try {
              await fetch(`/api/delete/cloudinary/${encodeURIComponent(attachment.cloudinaryId)}`, {
                method: 'DELETE'
              });
              console.log('✅ Deleted attachment from Cloudinary');
            } catch (err) {
              console.warn('⚠️ Failed to delete attachment:', err);
            }
          }
        }
      }

      // Remove from local state
      setNotices(prev => prev.filter(notice => notice.id !== documentId));
      setUploadSuccess('Notice deleted successfully');
      
      setTimeout(() => setUploadSuccess(''), 3000);

    } catch (error) {
      console.error('❌ Delete error:', error);
      setUploadError('Failed to delete notice');
    }
  };

  // Pin/Unpin notice
  const handlePinNotice = async (noticeId, currentPinned) => {
    try {
      await updateDoc(doc(db, 'notices', noticeId), {
        isPinned: !currentPinned,
        updatedAt: serverTimestamp()
      });
      
      setNotices(prev => prev.map(notice => 
        notice.id === noticeId 
          ? { ...notice, isPinned: !currentPinned }
          : notice
      ));
      
      setUploadSuccess(currentPinned ? 'Notice unpinned' : 'Notice pinned to top');
      setTimeout(() => setUploadSuccess(''), 2000);
    } catch (error) {
      console.error('Error pinning notice:', error);
      setUploadError('Failed to update notice');
    }
  };

  // Copy instructor ID
  const copyInstructorId = () => {
    if (instructorId) {
      navigator.clipboard.writeText(instructorId);
      setUploadSuccess('Instructor ID copied to clipboard!');
      setTimeout(() => setUploadSuccess(''), 2000);
    }
  };

  // Filter notices
  const filteredNotices = notices.filter(notice => {
    if (notice.instructorId !== instructorId) return false;
    
    const matchesSearch = notice.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notice.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || notice.category === filterCategory;
    const matchesPriority = filterPriority === 'all' || notice.priority === filterPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Loading states
  if (authLoading || loadingInstructorId) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">
            {authLoading ? 'Loading...' : 'Setting up instructor profile...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Please Login</h3>
        <p className="text-gray-600">Login as instructor to create and manage notices</p>
      </div>
    );
  }

  if (showUploader) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Megaphone className="w-8 h-8 mr-3 text-purple-600" />
              Create Notice
            </h2>
            <p className="text-gray-600">Send important announcements to students</p>
          </div>
          <button
            onClick={() => setShowUploader(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isUploading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Instructor Info */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                {user.displayName?.[0] || user.email[0].toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-purple-900">
                  {user.displayName || user.email}
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-purple-700 text-sm font-mono">
                    ID: {instructorId || 'Loading...'}
                  </p>
                  {instructorId && (
                    <button
                      onClick={copyInstructorId}
                      className="p-1 hover:bg-purple-200 rounded"
                      title="Copy Instructor ID"
                    >
                      <Copy className="w-3 h-3 text-purple-600" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {uploadError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-700 text-sm">{uploadError}</p>
              </div>
            </div>
          </div>
        )}

        {uploadSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-800">{uploadSuccess}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border shadow-sm p-6">
          {/* Step 1: Notice Content */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">1</span>
              Notice Content *
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notice Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Exam Date Changed, Holiday Notice"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={6}
                  placeholder="Write detailed notice content here..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Step 2: Notice Details */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">2</span>
              Notice Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  {priorities.map(pri => (
                    <option key={pri.id} value={pri.id}>{pri.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <select
                  name="targetAudience"
                  value={formData.targetAudience}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option>All Students</option>
                  <option>Class 10</option>
                  <option>Class 11</option>
                  <option>Class 12</option>
                  <option>Staff Only</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiry Date (Optional)
                </label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Attachments */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">3</span>
              Attachments (Optional)
            </h3>
            
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-purple-400 transition-all"
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              <Paperclip className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-700 mb-2">
                Click to select files
              </h4>
              <p className="text-gray-500 mb-2">PDF, Images, Documents</p>
              <p className="text-sm text-gray-400">Maximum 50MB per file</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              disabled={isUploading}
            />

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-600 hover:text-red-700"
                      disabled={isUploading}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Step 4: Upload */}
          {formData.title && formData.description && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">4</span>
                Publish Notice
              </h3>
              
              {isUploading && (
                <div className="mb-4">
                  <div className="bg-gray-200 rounded-full h-3 mb-2">
                    <div 
                      className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 text-center">
                    {uploadProgress < 30 ? 'Uploading attachments...' :
                     uploadProgress < 80 ? 'Saving to database...' :
                     'Publishing notice...'}
                    {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  💡 Notice will be visible to {formData.targetAudience}
                </div>
                <button
                  onClick={handleDirectUpload}
                  disabled={isUploading}
                  className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 ${
                    isUploading
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Publish Notice</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Bell className="w-8 h-8 mr-3 text-purple-600" />
            My Notices
          </h1>
          <div className="flex items-center space-x-4 mt-2">
            <p className="text-gray-600">
              {user.displayName || user.email} • {notices.length} notices created
            </p>
            {instructorId && (
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm font-mono rounded-full">
                  ID: {instructorId}
                </span>
                <button
                  onClick={copyInstructorId}
                  className="p-1 hover:bg-gray-200 rounded"
                  title="Copy Instructor ID"
                >
                  <Copy className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowUploader(true)}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Notice</span>
        </button>
      </div>

      {/* Status Messages */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{uploadError}</p>
          </div>
        </div>
      )}

      {uploadSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">{uploadSuccess}</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{notices.length}</p>
              <p className="text-gray-600 text-sm">Your Notices</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {notices.filter(n => n.isActive).length}
              </p>
              <p className="text-gray-600 text-sm">Active</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Pin className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {notices.filter(n => n.isPinned).length}
              </p>
              <p className="text-gray-600 text-sm">Pinned</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">
                {notices.reduce((sum, n) => sum + (n.readCount || 0), 0)}
              </p>
              <p className="text-gray-600 text-sm">Total Reads</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg p-4 border shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search your notices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Priorities</option>
              {priorities.map(pri => (
                <option key={pri.id} value={pri.id}>{pri.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Notices List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredNotices.map((notice) => (
          <div key={notice.id} className="bg-white rounded-lg border shadow-sm p-6 hover:shadow-md transition-all">
            
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2 flex-1">
                {notice.isPinned && (
                  <Pin className="w-4 h-4 text-yellow-500 flex-shrink-0" fill="currentColor" />
                )}
                <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${notice.category === 'Exam' ? 'red' : notice.category === 'Important' ? 'orange' : 'blue'}-100 text-${notice.category === 'Exam' ? 'red' : notice.category === 'Important' ? 'orange' : 'blue'}-800`}>
                  {notice.category}
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${notice.priority === 'Urgent' ? 'red' : notice.priority === 'High' ? 'orange' : 'gray'}-100 text-${notice.priority === 'Urgent' ? 'red' : notice.priority === 'High' ? 'orange' : 'gray'}-800`}>
                  {notice.priority}
                </div>
              </div>
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
              {notice.title}
            </h3>
            
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
              {notice.description}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <div className="flex items-center space-x-3">
                <span className="flex items-center space-x-1">
                  <Users className="w-3 h-3" />
                  <span>{notice.targetAudience}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatDate(notice.createdAt)}</span>
                </span>
              </div>
              {notice.attachments && notice.attachments.length > 0 && (
                <span className="flex items-center space-x-1 text-blue-600">
                  <Paperclip className="w-3 h-3" />
                  <span>{notice.attachments.length}</span>
                </span>
              )}
            </div>
            
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>👁️ {notice.readCount || 0} reads</span>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePinNotice(notice.id, notice.isPinned)}
                  className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                  title={notice.isPinned ? 'Unpin' : 'Pin'}
                >
                  <Pin className={`w-4 h-4 ${notice.isPinned ? 'text-yellow-500' : 'text-gray-400'}`} />
                </button>
                <button
                  onClick={() => handleDelete(notice.id, notice.attachments, notice.title)}
                  className="p-1.5 hover:bg-red-100 text-red-600 rounded transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotices.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filterCategory !== 'all' || filterPriority !== 'all' ? 'No notices match your search' : 'No notices created yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || filterCategory !== 'all' || filterPriority !== 'all'
              ? 'Try adjusting your search or filters' 
              : 'Create your first notice to inform students'}
          </p>
          <button
            onClick={() => setShowUploader(true)}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Create First Notice
          </button>
        </div>
      )}
    </div>
  );
}
