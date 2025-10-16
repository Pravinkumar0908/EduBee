'use client'
import { useState, useEffect, useRef } from 'react';
import { 
  FileText, Upload, Download, Eye, Trash2, 
  Search, Filter, Plus, X, Cloud, CloudUpload, 
  ExternalLink, Loader, AlertCircle, CheckCircle,
  Calendar, RefreshCw, Copy, Star, Clock, Target
} from 'lucide-react';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, addDoc, getDocs, deleteDoc, 
  doc, serverTimestamp, query, where, orderBy,
  setDoc, getDoc
} from 'firebase/firestore';
import { generateInstructorId } from '@/utils/instructorId';

export default function PapersManager() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [instructorId, setInstructorId] = useState(null);
  const [papers, setPapers] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedSolutions, setSelectedSolutions] = useState(null);
  const [selectedMarking, setSelectedMarking] = useState(null);
  const [loadingInstructorId, setLoadingInstructorId] = useState(false);
  
  const fileInputRef = useRef(null);
  const solutionsInputRef = useRef(null);
  const markingInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    type: '',
    class: '',
    stream: '', // NEW: For 11th-12th stream selection
    subject: '',
    board: 'RBSE',
    year: '',
    duration: '',
    marks: '',
    difficulty: 'Medium',
    description: '',
    tags: '',
    chapters: ''
  });

  // NEW: Subject options based on class and stream
  const getSubjectOptions = () => {
    const selectedClass = formData.class;
    
    // For classes 6-10: Normal subjects
    if (['6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade'].includes(selectedClass)) {
      return [
        { value: '', label: 'Select Subject' },
        { value: 'Mathematics', label: 'Mathematics (गणित)' },
        { value: 'Science', label: 'Science (विज्ञान)' },
        { value: 'Social Science', label: 'Social Science (सामाजिक विज्ञान)' },
        { value: 'English', label: 'English (अंग्रेजी)' },
        { value: 'Hindi', label: 'Hindi (हिंदी)' },
        { value: 'Sanskrit', label: 'Sanskrit (संस्कृत)' }
      ];
    }
    
    // For classes 11-12: Stream-based subjects
    if (['11th Grade', '12th Grade'].includes(selectedClass)) {
      const stream = formData.stream;
      
      if (stream === 'Science') {
        return [
          { value: '', label: 'Select Subject' },
          { value: 'Physics', label: 'Physics (भौतिक विज्ञान)' },
          { value: 'Chemistry', label: 'Chemistry (रसायन विज्ञान)' },
          { value: 'Mathematics', label: 'Mathematics (गणित)' },
          { value: 'Biology', label: 'Biology (जीव विज्ञान)' },
          { value: 'English', label: 'English (अंग्रेजी)' },
          { value: 'Hindi', label: 'Hindi (हिंदी)' },
        ];
      }
      
      if (stream === 'Commerce') {
        return [
          { value: '', label: 'Select Subject' },
          { value: 'Accountancy', label: 'Accountancy (लेखाशास्त्र)' },
          { value: 'Business Studies', label: 'Business Studies (व्यवसाय अध्ययन)' },
          { value: 'Economics', label: 'Economics (अर्थशास्त्र)' },
          { value: 'Mathematics', label: 'Mathematics (गणित)' },
          { value: 'English', label: 'English (अंग्रेजी)' },
          { value: 'Hindi', label: 'Hindi (हिंदी)' },
        ];
      }
      
      if (stream === 'Arts') {
        return [
          { value: '', label: 'Select Subject' },
          { value: 'History', label: 'History (इतिहास)' },
          { value: 'Geography', label: 'Geography (भूगोल)' },
          { value: 'Political Science', label: 'Political Science (राजनीति विज्ञान)' },
          { value: 'Sociology', label: 'Sociology (समाजशास्त्र)' },
          { value: 'Economics', label: 'Economics (अर्थशास्त्र)' },
          { value: 'English', label: 'English (अंग्रेजी)' },
          { value: 'Hindi', label: 'Hindi (हिंदी)' },
          { value: 'Psychology', label: 'Psychology (मनोविज्ञान)' },
          { value: 'Sanskrit', label: 'Sanskrit (संस्कृत)' },
        ];
      }
      
      if (stream === 'Agriculture') {
        return [
          { value: '', label: 'Select Subject' },
          { value: 'Agriculture Science', label: 'Agriculture Science (कृषि विज्ञान)' },
          { value: 'Crop Production', label: 'Crop Production (फसल उत्पादन)' },
          { value: 'Horticulture', label: 'Horticulture (बागवानी)' },
          { value: 'Animal Husbandry', label: 'Animal Husbandry (पशुपालन)' },
          { value: 'Agricultural Economics', label: 'Agricultural Economics (कृषि अर्थशास्त्र)' },
          { value: 'Agriculture Biology', label: 'Agriculture Biology (कृषि जीव विज्ञान)' },
          { value: 'Agriculture Chemistry', label: 'Agriculture Chemistry (कृषि रसायन विज्ञान)' },
          { value: 'Physics', label: 'Physics (भौतिक विज्ञान)' },
          { value: 'English', label: 'English (अंग्रेजी)' },
          { value: 'Hindi', label: 'Hindi (हिंदी)' }
        ];
      }
      
      // If no stream selected yet for 11th-12th
      return [
        { value: '', label: 'Please select a stream first' }
      ];
    }
    
    // Default fallback
    return [
      { value: '', label: 'Please select a class first' }
    ];
  };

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

  // Fetch papers for current instructor
  useEffect(() => {
    if (user && instructorId && !authLoading && !loadingInstructorId) {
      fetchInstructorPapers();
    }
  }, [user, instructorId, authLoading, loadingInstructorId]);

  const fetchInstructorPapers = async () => {
    try {
      console.log('📚 Fetching papers for instructor ID:', instructorId);
      
      const papersRef = collection(db, 'papers');
      let papersData = [];
      
      try {
        const q = query(
          papersRef,
          where('instructorId', '==', instructorId),
          orderBy('uploadDate', 'desc')
        );
        
        const snapshot = await getDocs(q);
        papersData = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        
        console.log(`✅ Query successful: ${papersData.length} papers found`);
        
      } catch (queryError) {
        console.warn('⚠️ Query failed, using fallback method:', queryError.message);
        
        const allSnapshot = await getDocs(papersRef);
        papersData = allSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(paper => paper.instructorId === instructorId)
          .sort((a, b) => {
            if (a.uploadDate && b.uploadDate) {
              return b.uploadDate.seconds - a.uploadDate.seconds;
            }
            return 0;
          });
        
        console.log(`✅ Fallback successful: ${papersData.length} papers found`);
      }
      
      setPapers(papersData);
      console.log(`📊 Total papers for instructor ${instructorId}:`, papersData.length);
      
    } catch (error) {
      console.error('❌ Error fetching papers:', error);
      setUploadError('Failed to fetch your papers. Please refresh the page.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // NEW: Handle class change - reset stream and subject when class changes
  const handleClassChange = (e) => {
    const newClass = e.target.value;
    setFormData(prev => ({
      ...prev,
      class: newClass,
      stream: '', // Reset stream
      subject: '' // Reset subject
    }));
  };

  // NEW: Handle stream change - reset subject when stream changes
  const handleStreamChange = (e) => {
    const newStream = e.target.value;
    setFormData(prev => ({
      ...prev,
      stream: newStream,
      subject: '' // Reset subject
    }));
  };

  // Fix cursor jump issue - use callback pattern
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      console.log('📁 File selected:', file.name, formatFileSize(file.size));
      
      if (file.size > 50 * 1024 * 1024) {
        setUploadError(`File too large: ${formatFileSize(file.size)}. Maximum 50MB allowed.`);
        return;
      }
      
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        setUploadError(`File type ${file.type} is not supported. Please use PDF or DOC/DOCX.`);
        return;
      }
      
      if (fileType === 'paper') {
        setSelectedFile(file);
        if (!formData.title) {
          setFormData(prev => ({
            ...prev,
            title: file.name.split('.')[0]
          }));
        }
      } else if (fileType === 'solutions') {
        setSelectedSolutions(file);
      } else if (fileType === 'marking') {
        setSelectedMarking(file);
      }
      
      setUploadError('');
    }
  };

  const handleDirectUpload = async () => {
    if (!user || !instructorId) {
      setUploadError('Please wait for instructor setup to complete');
      return;
    }

    if (!selectedFile) {
      setUploadError('Please select a paper file first');
      return;
    }

    if (!formData.title.trim() || !formData.type || !formData.class || !formData.subject) {
      setUploadError('Please fill all required fields (Title, Type, Class, Subject)');
      return;
    }

    // NEW: Validate stream for 11th-12th classes
    if (['11th Grade', '12th Grade'].includes(formData.class) && !formData.stream) {
      setUploadError('Please select a stream for 11th/12th class');
      return;
    }

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');
    setUploadProgress(0);

    try {
      console.log('🚀 Starting upload process...');
      console.log('👤 Instructor ID:', instructorId);
      console.log('📁 Paper file:', selectedFile.name);

      // Upload main paper
      setUploadProgress(15);
      const paperUpload = await uploadToCloudinary(selectedFile, 'paper');
      console.log('✅ Paper uploaded:', paperUpload);
      
      setUploadProgress(40);

      // Upload solutions if provided
      let solutionsUpload = null;
      if (selectedSolutions) {
        solutionsUpload = await uploadToCloudinary(selectedSolutions, 'solutions');
        console.log('✅ Solutions uploaded:', solutionsUpload);
      }
      
      setUploadProgress(60);

      // Upload marking scheme if provided
      let markingUpload = null;
      if (selectedMarking) {
        markingUpload = await uploadToCloudinary(selectedMarking, 'marking');
        console.log('✅ Marking scheme uploaded:', markingUpload);
      }

      setUploadProgress(70);

      // Generate unique document ID
      const documentId = `${instructorId}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      
      // Save to Firestore
      const paperData = {
        // Document identification
        documentId: documentId,
        instructorId: instructorId,
        
        // User info
        firebaseUid: user.uid,
        instructorEmail: user.email,
        instructorName: user.displayName || user.email.split('@')[0],
        
        // Form data
        title: formData.title.trim(),
        type: formData.type,
        class: formData.class,
        stream: formData.stream || null, // NEW: Save stream info
        subject: formData.subject,
        board: formData.board,
        year: formData.year.trim(),
        duration: formData.duration.trim(),
        marks: formData.marks ? parseInt(formData.marks) : 0,
        difficulty: formData.difficulty,
        description: formData.description.trim(),
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        chapters: formData.chapters ? formData.chapters.split(',').map(ch => ch.trim()).filter(ch => ch) : [],
        
        // Main paper file
        paperFileName: selectedFile.name,
        paperFileType: selectedFile.type,
        paperFileSize: selectedFile.size,
        paperCloudinaryId: paperUpload.fileId,
        paperUrl: paperUpload.secureUrl,
        paperWebViewLink: paperUpload.webViewLink,
        paperDownloadLink: paperUpload.downloadLink,
        
        // Solutions file (optional)
        hasSolutions: !!solutionsUpload,
        solutionsFileName: selectedSolutions?.name || '',
        solutionsCloudinaryId: solutionsUpload?.fileId || '',
        solutionsUrl: solutionsUpload?.secureUrl || '',
        solutionsDownloadLink: solutionsUpload?.downloadLink || '',
        
        // Marking scheme file (optional)
        hasMarkingScheme: !!markingUpload,
        markingFileName: selectedMarking?.name || '',
        markingCloudinaryId: markingUpload?.fileId || '',
        markingUrl: markingUpload?.secureUrl || '',
        markingDownloadLink: markingUpload?.downloadLink || '',
        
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

      console.log('💾 Saving to Firestore collection: papers');
      
      const docRef = await addDoc(collection(db, 'papers'), paperData);
      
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

      // Add to local state
      const newPaper = { 
        id: docRef.id, 
        ...paperData,
        uploadDate: { seconds: Date.now() / 1000 }
      };
      setPapers(prev => [newPaper, ...prev]);

      setUploadSuccess(`✅ Successfully uploaded "${selectedFile.name}" with ${solutionsUpload ? 'solutions' : 'no solutions'} and ${markingUpload ? 'marking scheme' : 'no marking scheme'}!`);
      
      // Reset form
      setFormData({ 
        title: '', type: '', class: '', stream: '', subject: '', 
        board: 'RBSE', year: '', duration: '', marks: '', 
        difficulty: 'Medium', description: '', tags: '', chapters: '' 
      });
      setSelectedFile(null);
      setSelectedSolutions(null);
      setSelectedMarking(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (solutionsInputRef.current) solutionsInputRef.current.value = '';
      if (markingInputRef.current) markingInputRef.current.value = '';
      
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

  const uploadToCloudinary = async (file, fileType) => {
    console.log(`☁️ Uploading ${fileType} to Cloudinary:`, file.name);
    
    const formDataToSend = new FormData();
    formDataToSend.append('file', file);
    formDataToSend.append('fileName', file.name);
    formDataToSend.append('folderType', `papers/${fileType}`);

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

  const handleDelete = async (documentId, paperCloudinaryId, solutionsCloudinaryId, markingCloudinaryId, fileName) => {
    if (!confirm(`Delete "${fileName}" and all associated files? This cannot be undone.`)) {
      return;
    }

    try {
      console.log('🗑️ Deleting document:', documentId);
      
      // Delete from Firestore
      await deleteDoc(doc(db, 'papers', documentId));
      console.log('✅ Deleted from Firestore');
      
      // Delete from Cloudinary
      const cloudinaryIds = [paperCloudinaryId, solutionsCloudinaryId, markingCloudinaryId].filter(id => id);
      
      for (const cloudinaryId of cloudinaryIds) {
        try {
          const deleteResponse = await fetch(`/api/delete/cloudinary/${encodeURIComponent(cloudinaryId)}`, {
            method: 'DELETE'
          });

          if (deleteResponse.ok) {
            console.log('✅ Deleted from Cloudinary:', cloudinaryId);
          } else {
            console.warn('⚠️ Failed to delete from Cloudinary:', cloudinaryId);
          }
        } catch (cloudinaryError) {
          console.warn('⚠️ Cloudinary delete error:', cloudinaryError);
        }
      }

      // Remove from local state
      setPapers(prev => prev.filter(paper => paper.id !== documentId));
      setUploadSuccess('Paper and all files deleted successfully');
      
      setTimeout(() => setUploadSuccess(''), 3000);

    } catch (error) {
      console.error('❌ Delete error:', error);
      setUploadError('Failed to delete paper');
    }
  };

  const copyInstructorId = () => {
    if (instructorId) {
      navigator.clipboard.writeText(instructorId);
      setUploadSuccess('Instructor ID copied to clipboard!');
      setTimeout(() => setUploadSuccess(''), 2000);
    }
  };

  // Filter papers
  const filteredPapers = papers.filter(paper => {
    if (paper.instructorId !== instructorId) return false;
    
    const matchesSearch = paper.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClass === 'all' || paper.class === filterClass;
    const matchesType = filterType === 'all' || paper.type === filterType;
    return matchesSearch && matchesClass && matchesType;
  });

  // Loading states
  if (authLoading || loadingInstructorId) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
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
        <p className="text-gray-600">Login as instructor to upload and manage question papers</p>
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
              <FileText className="w-8 h-8 mr-3 text-purple-600" />
              Upload Question Paper
            </h2>
            <p className="text-gray-600">Upload paper → Add details → Optional solutions & marking scheme</p>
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
          {/* Step 1: Select Main Paper */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">1</span>
              Select Question Paper File *
            </h3>
            
            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                selectedFile 
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50/30'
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
                    Click to select question paper
                  </h4>
                  <p className="text-gray-500 mb-2">PDF, DOC, DOCX</p>
                  <p className="text-sm text-gray-400">Maximum 50MB per file</p>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFileSelect(e, 'paper')}
              className="hidden"
              disabled={isUploading}
            />
          </div>

          {/* Step 2: Fill Paper Details */}
          {selectedFile && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">2</span>
                Fill Paper Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Paper Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter paper title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Paper Type *
                  </label>
                  <select 
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="Model Paper">Model Paper</option>
                    <option value="Sample Paper">Sample Paper</option>
                    <option value="Previous Year Questions">Previous Year Questions</option>
                    <option value="Practice Test">Practice Test</option>
                    <option value="Mock Test">Mock Test</option>
                  </select>
                </div>

                {/* NEW: Class Selection with onChange handler */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class *
                  </label>
                  <select 
                    name="class"
                    value={formData.class}
                    onChange={handleClassChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Class</option>
                    <option value="6th Grade">6th Grade (कक्षा 6)</option>
                    <option value="7th Grade">7th Grade (कक्षा 7)</option>
                    <option value="8th Grade">8th Grade (कक्षा 8)</option>
                    <option value="9th Grade">9th Grade (कक्षा 9)</option>
                    <option value="10th Grade">10th Grade (कक्षा 10)</option>
                    <option value="11th Grade">11th Grade (कक्षा 11)</option>
                    <option value="12th Grade">12th Grade (कक्षा 12)</option>
                  </select>
                </div>

                {/* NEW: Stream Selection - Only show for 11th and 12th */}
                {['11th Grade', '12th Grade'].includes(formData.class) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stream * (विषय धारा)
                    </label>
                    <select 
                      name="stream"
                      value={formData.stream}
                      onChange={handleStreamChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      required
                    >
                      <option value="">Select Stream</option>
                      <option value="Science">Science (विज्ञान)</option>
                      <option value="Commerce">Commerce (वाणिज्य)</option>
                      <option value="Arts">Arts (कला)</option>
                      <option value="Agriculture">Agriculture (कृषि)</option>
                    </select>
                  </div>
                )}

                {/* NEW: Dynamic Subject Selection */}
                <div className={['11th Grade', '12th Grade'].includes(formData.class) ? '' : 'md:col-span-2'}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject * (विषय)
                  </label>
                  <select 
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                    disabled={!formData.class || (['11th Grade', '12th Grade'].includes(formData.class) && !formData.stream)}
                  >
                    {getSubjectOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {['11th Grade', '12th Grade'].includes(formData.class) && !formData.stream && (
                    <p className="text-xs text-orange-600 mt-1">Please select stream first</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Board
                  </label>
                  <select 
                    name="board"
                    value={formData.board}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="RBSE">RBSE (राजस्थान बोर्ड)</option>
                    <option value="CBSE">CBSE</option>
                    <option value="NCERT">NCERT</option>
                    <option value="ICSE">ICSE</option>
                    <option value="State Board">State Board</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year
                  </label>
                  <input
                    type="text"
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    placeholder="e.g., 2024 or 2020-2024"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration
                  </label>
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    placeholder="e.g., 3 hours"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    name="marks"
                    value={formData.marks}
                    onChange={handleInputChange}
                    placeholder="e.g., 70"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <select 
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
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
                    placeholder="e.g., important, board-exam, model"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chapters Covered (comma separated)
                  </label>
                  <input
                    type="text"
                    name="chapters"
                    value={formData.chapters}
                    onChange={handleInputChange}
                    placeholder="e.g., Chapter 1, Chapter 2, Chapter 3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                    placeholder="Describe the paper pattern, topics covered, difficulty level..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Optional Files */}
          {selectedFile && formData.title && formData.type && formData.class && formData.subject && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">3</span>
                Additional Files (Optional)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Solutions File */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Solutions File
                  </label>
                  <div 
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                      selectedSolutions 
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-300 hover:border-purple-400'
                    }`}
                    onClick={() => !isUploading && solutionsInputRef.current?.click()}
                  >
                    {selectedSolutions ? (
                      <div>
                        <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <p className="text-sm text-green-900 font-medium">{selectedSolutions.name}</p>
                        <p className="text-xs text-green-700">{formatFileSize(selectedSolutions.size)}</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload solutions PDF</p>
                      </>
                    )}
                  </div>
                  <input
                    ref={solutionsInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleFileSelect(e, 'solutions')}
                    className="hidden"
                    disabled={isUploading}
                  />
                </div>

                {/* Marking Scheme File */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Marking Scheme
                  </label>
                  <div 
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                      selectedMarking 
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-300 hover:border-purple-400'
                    }`}
                    onClick={() => !isUploading && markingInputRef.current?.click()}
                  >
                    {selectedMarking ? (
                      <div>
                        <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <p className="text-sm text-green-900 font-medium">{selectedMarking.name}</p>
                        <p className="text-xs text-green-700">{formatFileSize(selectedMarking.size)}</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload marking scheme</p>
                      </>
                    )}
                  </div>
                  <input
                    ref={markingInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleFileSelect(e, 'marking')}
                    className="hidden"
                    disabled={isUploading}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Upload Button */}
          {selectedFile && formData.title && formData.type && formData.class && formData.subject && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm mr-3">4</span>
                Upload to Cloudinary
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
                    {uploadProgress < 30 ? 'Uploading files to Cloudinary...' :
                     uploadProgress < 80 ? 'Saving to database...' :
                     'Finalizing upload...'}
                    {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  💡 Paper → Cloudinary → Database (papers collection)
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
            <FileText className="w-8 h-8 mr-3 text-purple-600" />
            My Question Papers
          </h1>
          <div className="flex items-center space-x-4 mt-2">
            <p className="text-gray-600">
              {user.displayName || user.email} • {papers.length} papers uploaded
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
          <span>Upload New Paper</span>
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
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{papers.length}</p>
              <p className="text-gray-600 text-sm">Your Papers</p>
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
                {papers.reduce((sum, paper) => sum + (paper.downloads || 0), 0)}
              </p>
              <p className="text-gray-600 text-sm">Total Downloads</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">
                {papers.filter(p => p.hasSolutions).length}
              </p>
              <p className="text-gray-600 text-sm">With Solutions</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-gray-900 font-mono">{instructorId || '----'}</p>
              <p className="text-gray-600 text-sm">Your ID</p>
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
              placeholder="Search your papers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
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

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Types</option>
              <option value="Model Paper">Model Papers</option>
              <option value="Sample Paper">Sample Papers</option>
              <option value="Previous Year Questions">PYQ</option>
              <option value="Practice Test">Practice Tests</option>
              <option value="Mock Test">Mock Tests</option>
            </select>
          </div>
        </div>
      </div>

      {/* Papers List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredPapers.map((paper) => (
          <div key={paper.id} className="bg-white rounded-lg border shadow-sm p-6 hover:shadow-md transition-all">
            
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {paper.title.slice(0, 32)}
                  </h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>{paper.paperFileType?.split('/')[1]?.toUpperCase()}</span>
                    <span>•</span>
                    <span>{formatFileSize(paper.paperFileSize)}</span>
                    <span>•</span>
                    <span className="font-mono text-xs">{paper.instructorId}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <Cloud className="w-4 h-4 text-purple-600" title="Cloudinary" />
              </div>
            </div>

            {paper.description && (
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {paper.description}
              </p>
            )}
            
            <div className="flex items-center flex-wrap gap-2 mb-4">
              {paper.type && (
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  paper.type === 'Model Paper' ? 'bg-blue-100 text-blue-800' :
                  paper.type === 'Sample Paper' ? 'bg-green-100 text-green-800' :
                  'bg-orange-100 text-orange-800'
                }`}>
                  {paper.type}
                </span>
              )}
              {paper.class && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                  {paper.class}
                </span>
              )}
              {/* NEW: Display stream for 11th-12th */}
              {paper.stream && (
                <span className="px-2 py-1 bg-pink-100 text-pink-800 rounded text-xs">
                  {paper.stream}
                </span>
              )}
              {paper.subject && (
                <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs">
                  {paper.subject}
                </span>
              )}
              {paper.difficulty && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                  {paper.difficulty}
                </span>
              )}
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-3 gap-2 mb-4 text-xs text-gray-600">
              {paper.duration && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{paper.duration}</span>
                </div>
              )}
              {paper.marks && (
                <div className="flex items-center space-x-1">
                  <Target className="w-3 h-3" />
                  <span>{paper.marks} marks</span>
                </div>
              )}
              {paper.year && (
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span>{paper.year}</span>
                </div>
              )}
            </div>

            {/* Files Available */}
            <div className="flex items-center space-x-2 mb-4">
              {paper.hasSolutions && (
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Solutions</span>
                </span>
              )}
              {paper.hasMarkingScheme && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs flex items-center space-x-1">
                  <Star className="w-3 h-3" />
                  <span>Marking</span>
                </span>
              )}
            </div>

            {/* Tags */}
            {paper.tags && paper.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {paper.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    #{tag}
                  </span>
                ))}
                {paper.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    +{paper.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <Download className="w-4 h-4" />
                  <span>{paper.downloads || 0}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="w-4 h-4" />
                  <span>{paper.views || 0}</span>
                </div>
              </div>
              <span className="text-xs">Recently uploaded</span>
            </div>
            
            {/* Actions */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <a
                  href={paper.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm text-center"
                >
                  View Paper
                </a>
                <a
                  href={paper.paperDownloadLink || paper.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-green-300 rounded-lg hover:bg-green-50"
                  title="Download Paper"
                >
                  <Download className="w-4 h-4 text-green-600" />
                </a>
                <a
                  href={paper.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-blue-300 rounded-lg hover:bg-blue-50"
                  title="Direct Link"
                >
                  <ExternalLink className="w-4 h-4 text-blue-600" />
                </a>
                <button 
                  onClick={() => handleDelete(
                    paper.id, 
                    paper.paperCloudinaryId, 
                    paper.solutionsCloudinaryId,
                    paper.markingCloudinaryId,
                    paper.paperFileName
                  )}
                  className="p-2 border border-red-300 rounded-lg hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>

              {/* Solutions and Marking Scheme Links */}
              {(paper.hasSolutions || paper.hasMarkingScheme) && (
                <div className="flex items-center space-x-2">
                  {paper.hasSolutions && (
                    <a
                      href={paper.solutionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded text-xs text-center hover:bg-green-100"
                    >
                      View Solutions
                    </a>
                  )}
                  {paper.hasMarkingScheme && (
                    <a
                      href={paper.markingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-xs text-center hover:bg-blue-100"
                    >
                      View Marking
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredPapers.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filterClass !== 'all' || filterType !== 'all' ? 'No papers match your search' : 'No papers uploaded yet'}
          </h3>
          <p className="text-gray-600 mb-2">
            {searchTerm || filterClass !== 'all' || filterType !== 'all'
              ? 'Try adjusting your search or filters' 
              : 'Upload your first question paper to get started'}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Your instructor ID: <span className="font-mono font-bold">{instructorId}</span>
          </p>
          <button
            onClick={() => setShowUploader(true)}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Upload First Paper
          </button>
        </div>
      )}
    </div>
  );
}
