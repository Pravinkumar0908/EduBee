'use client'
import { useState, useEffect, useRef } from 'react';
import { 
  FileText, Upload, Download, Eye, Trash2, 
  Search, Filter, Plus, X, Cloud, CloudUpload, 
  ExternalLink, Loader, AlertCircle, CheckCircle,
  Calendar, RefreshCw, Bug, Info, Image, Copy
} from 'lucide-react';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged, updateProfile } from 'firebase/auth';
import { 
  collection, addDoc, getDocs, deleteDoc, 
  doc, serverTimestamp, query, where, orderBy,
  setDoc, getDoc
} from 'firebase/firestore';
import { generateInstructorId, isValidInstructorId } from '@/utils/instructorId';

export default function NotesManager() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [instructorId, setInstructorId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingInstructorId, setLoadingInstructorId] = useState(false);
  
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    class: '',
    subject: '',
    description: '',
    tags: ''
  });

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

      // Check if instructor document exists in Firestore
      const instructorDocRef = doc(db, 'instructors', user.uid);
      const instructorDoc = await getDoc(instructorDocRef);

      let customInstructorId;

      if (instructorDoc.exists()) {
        // Get existing instructor ID
        customInstructorId = instructorDoc.data().instructorId;
        console.log('✅ Found existing instructor ID:', customInstructorId);
      } else {
        // Generate new instructor ID
        customInstructorId = generateInstructorId();
        console.log('🆕 Generated new instructor ID:', customInstructorId);

        // Save instructor profile to Firestore
        await setDoc(instructorDocRef, {
          instructorId: customInstructorId,
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          uid: user.uid,
          createdAt: serverTimestamp(),
          isActive: true,
          totalUploads: 0,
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

  // Fetch notes for current instructor using custom ID
  useEffect(() => {
    if (user && instructorId && !authLoading && !loadingInstructorId) {
      fetchInstructorNotes();
    }
  }, [user, instructorId, authLoading, loadingInstructorId]);

  const fetchInstructorNotes = async () => {
    try {
      console.log('📚 Fetching notes for instructor ID:', instructorId);
      
      // Query notes by custom instructor ID (not Firebase UID)
      const notesRef = collection(db, 'notes');
      
      let notesData = [];
      
      try {
        // Try with query first (requires index)
        const q = query(
          notesRef,
          where('instructorId', '==', instructorId),
          orderBy('uploadDate', 'desc')
        );
        
        const snapshot = await getDocs(q);
        notesData = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        
        console.log(`✅ Query successful: ${notesData.length} notes found`);
        
      } catch (queryError) {
        console.warn('⚠️ Query failed, using fallback method:', queryError.message);
        
        // Fallback: Get all documents and filter client-side
        const allSnapshot = await getDocs(notesRef);
        notesData = allSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(note => note.instructorId === instructorId)
          .sort((a, b) => {
            if (a.uploadDate && b.uploadDate) {
              return b.uploadDate.seconds - a.uploadDate.seconds;
            }
            return 0;
          });
        
        console.log(`✅ Fallback successful: ${notesData.length} notes found`);
      }
      
      setNotes(notesData);
      console.log(`📊 Total notes for instructor ${instructorId}:`, notesData.length);
      
    } catch (error) {
      console.error('❌ Error fetching notes:', error);
      setUploadError('Failed to fetch your notes. Please refresh the page.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('📁 File selected:', file.name, formatFileSize(file.size));
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setUploadError(`File too large: ${formatFileSize(file.size)}. Maximum 10MB allowed.`);
        return;
      }
      
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint', 
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        setUploadError(`File type ${file.type} is not supported. Please use PDF, DOC, DOCX, PPT, PPTX, TXT, or images.`);
        return;
      }
      
      setSelectedFile(file);
      setUploadError('');
      
      // Auto-fill title if empty
      if (!formData.title) {
        setFormData(prev => ({
          ...prev,
          title: file.name.split('.')[0]
        }));
      }
    }
  };

  const handleDirectUpload = async () => {
    if (!user || !instructorId) {
      setUploadError('Please wait for instructor setup to complete');
      return;
    }

    if (!selectedFile) {
      setUploadError('Please select a file first');
      return;
    }

    // Validate required fields
    if (!formData.title.trim()) {
      setUploadError('Please enter a title for the file');
      return;
    }

    if (!formData.class) {
      setUploadError('Please select a class');
      return;
    }

    if (!formData.subject) {
      setUploadError('Please select a subject');
      return;
    }

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');
    setUploadProgress(0);

    try {
      console.log('🚀 Starting upload process...');
      console.log('👤 Instructor ID:', instructorId);
      console.log('📁 File:', selectedFile.name, formatFileSize(selectedFile.size));
      console.log('📝 Form data:', formData);

      // Step 1: Upload file to Cloudinary
      setUploadProgress(20);
      const uploadResult = await uploadToCloudinary(selectedFile);
      console.log('✅ Cloudinary upload successful:', uploadResult);

      // Step 2: Generate unique document ID
      const documentId = `${instructorId}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      
      // Step 3: Save to Firestore with custom instructor ID
      setUploadProgress(70);
      const noteData = {
        // Document identification
        documentId: documentId,
        instructorId: instructorId, // Custom instructor ID like "3438DMUX"
        
        // User info
        firebaseUid: user.uid, // Firebase UID for reference
        instructorEmail: user.email,
        instructorName: user.displayName || user.email.split('@')[0],
        
        // Form data
        title: formData.title.trim(),
        class: formData.class,
        subject: formData.subject,
        description: formData.description.trim(),
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        
        // File information
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
        fileExtension: selectedFile.name.split('.').pop().toLowerCase(),
        
        // Cloudinary URLs
        cloudinaryId: uploadResult.fileId,
        secureUrl: uploadResult.secureUrl,
        webViewLink: uploadResult.webViewLink,
        downloadLink: uploadResult.downloadLink,
        directLink: uploadResult.directLink,
        
        // Metadata
        uploadDate: serverTimestamp(),
        createdAt: new Date().toISOString(),
        lastModified: serverTimestamp(),
        downloads: 0,
        views: 0,
        status: 'published',
        isActive: true,
        storage: 'cloudinary',
        
        // Analytics
        uploadedFrom: 'web-app',
        version: 1
      };

      console.log('💾 Saving to Firestore collection: notes');
      console.log('📄 Document data:', noteData);
      
      // Save to notes collection
      const docRef = await addDoc(collection(db, 'notes'), noteData);
      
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
            totalUploads: (currentData.totalUploads || 0) + 1,
            lastUploadAt: serverTimestamp()
          }, { merge: true });
          
          console.log('📊 Updated instructor stats');
        }
      } catch (statsError) {
        console.warn('⚠️ Failed to update instructor stats:', statsError);
      }

      setUploadProgress(100);

      // Add to local state for immediate display
      const newNote = { 
        id: docRef.id, 
        ...noteData,
        uploadDate: { seconds: Date.now() / 1000 } // For immediate sorting
      };
      setNotes(prev => [newNote, ...prev]);

      setUploadSuccess(`✅ Successfully uploaded "${selectedFile.name}" to Cloudinary and saved to database!`);
      
      // Reset form and file
      setFormData({ title: '', class: '', subject: '', description: '', tags: '' });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Auto-close uploader after 3 seconds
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

  const uploadToCloudinary = async (file) => {
    console.log('☁️ Uploading to Cloudinary:', file.name);
    
    const formDataToSend = new FormData();
    formDataToSend.append('file', file);
    formDataToSend.append('fileName', file.name);
    formDataToSend.append('folderType', 'notes');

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

  const handleDelete = async (documentId, cloudinaryId, fileName) => {
    if (!confirm(`Delete "${fileName}" from Cloudinary and database? This cannot be undone.`)) {
      return;
    }

    try {
      console.log('🗑️ Deleting document:', documentId);
      console.log('☁️ Cloudinary ID:', cloudinaryId);
      
      // Delete from Firestore
      await deleteDoc(doc(db, 'notes', documentId));
      console.log('✅ Deleted from Firestore');
      
      // Delete from Cloudinary
      if (cloudinaryId) {
        try {
          const deleteResponse = await fetch(`/api/delete/cloudinary/${encodeURIComponent(cloudinaryId)}`, {
            method: 'DELETE'
          });

          if (deleteResponse.ok) {
            console.log('✅ Deleted from Cloudinary');
          } else {
            console.warn('⚠️ Failed to delete from Cloudinary, but removed from database');
          }
        } catch (cloudinaryError) {
          console.warn('⚠️ Cloudinary delete error:', cloudinaryError);
        }
      }

      // Remove from local state
      setNotes(prev => prev.filter(note => note.id !== documentId));
      setUploadSuccess('File deleted successfully');
      
      setTimeout(() => setUploadSuccess(''), 3000);

    } catch (error) {
      console.error('❌ Delete error:', error);
      setUploadError('Failed to delete file');
    }
  };

  const copyInstructorId = () => {
    if (instructorId) {
      navigator.clipboard.writeText(instructorId);
      setUploadSuccess('Instructor ID copied to clipboard!');
      setTimeout(() => setUploadSuccess(''), 2000);
    }
  };

  // Filter notes for current instructor
  const filteredNotes = notes.filter(note => {
    // Double-check instructor ID match
    if (note.instructorId !== instructorId) return false;
    
    const matchesSearch = note.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.fileName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClass === 'all' || note.class === filterClass;
    return matchesSearch && matchesClass;
  });

  // Loading states
  if (authLoading || loadingInstructorId) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-orange-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">
            {authLoading ? 'Loading...' : 'Setting up instructor profile...'}
          </p>
          <p className="text-gray-500 text-sm">
            {loadingInstructorId ? 'Generating instructor ID...' : 'Please wait'}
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
        <p className="text-gray-600">Login as instructor to upload and manage study materials</p>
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
              <Image className="w-8 h-8 mr-3 text-orange-600" />
              Direct Upload to Cloudinary
            </h2>
            <p className="text-gray-600">Select file → Fill details → Upload directly</p>
          </div>
          <button
            onClick={() => setShowUploader(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isUploading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Current Instructor Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {user.displayName?.[0] || user.email[0].toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-blue-900">
                  {user.displayName || user.email}
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-blue-700 text-sm font-mono">
                    ID: {instructorId || 'Loading...'}
                  </p>
                  {instructorId && (
                    <button
                      onClick={copyInstructorId}
                      className="p-1 hover:bg-blue-200 rounded"
                      title="Copy Instructor ID"
                    >
                      <Copy className="w-3 h-3 text-blue-600" />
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
                <p className="text-red-800 font-medium">Upload Error</p>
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
          {/* Step 1: File Selection */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm mr-3">1</span>
              Select File
            </h3>
            
            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                selectedFile 
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50/30'
              }`}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              {selectedFile ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-green-900">{selectedFile.name}</p>
                    <p className="text-green-700 text-sm">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              ) : (
                <>
                  <CloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-700 mb-2">
                    Click to select file
                  </h4>
                  <p className="text-gray-500 mb-2">
                    PDF, DOC, DOCX, PPT, PPTX, TXT, Images
                  </p>
                  <p className="text-sm text-gray-400">
                    Maximum 10MB per file
                  </p>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
          </div>

          {/* Step 2: Fill Details */}
          {selectedFile && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm mr-3">2</span>
                Fill Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter file title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class *
                  </label>
                  <select 
                    name="class"
                    value={formData.class}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    <option value="">Select Class</option>
                    <option value="6th Grade">6th Grade</option>
                    <option value="7th Grade">7th Grade</option>
                    <option value="8th Grade">8th Grade</option>
                    <option value="9th Grade">9th Grade</option>
                    <option value="10th Grade">10th Grade</option>
                    <option value="11th Grade">11th Grade</option>
                    <option value="12th Grade">12th Grade</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <select 
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    <option value="">Select Subject</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="History">History</option>
                    <option value="Geography">Geography</option>
                    <option value="Computer Science">Computer Science</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="e.g. formulas, important, exam"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Describe what students will learn from this material..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Upload */}
          {selectedFile && formData.title && formData.class && formData.subject && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm mr-3">3</span>
                Upload to Cloudinary
              </h3>
              
              {isUploading && (
                <div className="mb-4">
                  <div className="bg-gray-200 rounded-full h-3 mb-2">
                    <div 
                      className="bg-orange-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 text-center">
                    {uploadProgress < 30 ? 'Uploading to Cloudinary...' :
                     uploadProgress < 80 ? 'Saving to database...' :
                     'Finalizing upload...'}
                    {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  💡 File → Cloudinary → Database (notes collection)
                </div>
                <button
                  onClick={handleDirectUpload}
                  disabled={isUploading}
                  className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 ${
                    isUploading
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-orange-600 text-white hover:bg-orange-700'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      <span>Upload Now</span>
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
            <Image className="w-8 h-8 mr-3 text-orange-600" />
            My Study Materials
          </h1>
          <div className="flex items-center space-x-4 mt-2">
            <p className="text-gray-600">
              {user.displayName || user.email} • {notes.length} files uploaded
            </p>
            {instructorId && (
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-mono rounded-full">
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
          className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Upload New File</span>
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
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{notes.length}</p>
              <p className="text-gray-600 text-sm">Your Files</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Download className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {notes.reduce((sum, note) => sum + (note.downloads || 0), 0)}
              </p>
              <p className="text-gray-600 text-sm">Total Downloads</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Image className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">
                {(notes.reduce((sum, note) => sum + (note.fileSize || 0), 0) / (1024 * 1024)).toFixed(1)}MB
              </p>
              <p className="text-gray-600 text-sm">Storage Used</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 font-mono">{instructorId?.substr(0, 4) || '----'}</p>
              <p className="text-gray-600 text-sm">Your ID</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg p-4 border shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search your materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Classes</option>
              <option value="6th Grade">6th Grade</option>
              <option value="7th Grade">7th Grade</option>
              <option value="8th Grade">8th Grade</option>
              <option value="9th Grade">9th Grade</option>
              <option value="10th Grade">10th Grade</option>
              <option value="11th Grade">11th Grade</option>
              <option value="12th Grade">12th Grade</option>
            </select>
          </div>
        </div>
      </div>

      {/* Materials List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredNotes.map((note) => (
          <div key={note.id} className="bg-white rounded-lg border shadow-sm p-6 hover:shadow-md transition-all">
            
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  note.fileExtension === 'pdf' ? 'bg-red-100 text-red-600' :
                  note.fileExtension?.includes('doc') ? 'bg-blue-100 text-blue-600' :
                  note.fileExtension?.includes('ppt') ? 'bg-orange-100 text-orange-600' :
                  note.fileExtension?.includes('jpg') || note.fileExtension?.includes('png') ? 'bg-green-100 text-green-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {note.title}
                  </h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>{note.fileExtension?.toUpperCase()}</span>
                    <span>•</span>
                    <span>{formatFileSize(note.fileSize)}</span>
                    <span>•</span>
                    <span className="font-mono text-xs">{note.instructorId}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <Image className="w-4 h-4 text-orange-600" title="Cloudinary" />
              </div>
            </div>

            {note.description && (
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {note.description}
              </p>
            )}
            
            <div className="flex items-center space-x-2 mb-4">
              {note.class && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                  {note.class}
                </span>
              )}
              {note.subject && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                  {note.subject}
                </span>
              )}
            </div>

            {/* Tags */}
            {note.tags && note.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {note.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    #{tag}
                  </span>
                ))}
                {note.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    +{note.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <Download className="w-4 h-4" />
                  <span>{note.downloads || 0}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="w-4 h-4" />
                  <span>{note.views || 0}</span>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Recently uploaded</span>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-2">
              <a
                href={note.secureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm text-center"
              >
                View File
              </a>
              <a
                href={note.downloadLink || note.secureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 border border-green-300 rounded-lg hover:bg-green-50"
                title="Download"
              >
                <Download className="w-4 h-4 text-green-600" />
              </a>
              <a
                href={note.secureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 border border-blue-300 rounded-lg hover:bg-blue-50"
                title="Direct Link"
              >
                <ExternalLink className="w-4 h-4 text-blue-600" />
              </a>
              <button 
                onClick={() => handleDelete(note.id, note.cloudinaryId, note.fileName)}
                className="p-2 border border-red-300 rounded-lg hover:bg-red-50"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border">
          <Image className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filterClass !== 'all' ? 'No files match your search' : 'No files uploaded yet'}
          </h3>
          <p className="text-gray-600 mb-2">
            {searchTerm || filterClass !== 'all'
              ? 'Try adjusting your search or filters' 
              : 'Upload your first study material to get started'}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Your instructor ID: <span className="font-mono font-bold">{instructorId}</span>
          </p>
          <button
            onClick={() => setShowUploader(true)}
            className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Upload First File
          </button>
        </div>
      )}
    </div>
  );
}
