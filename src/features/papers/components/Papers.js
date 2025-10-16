// components/Papers.jsx
'use client'
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Search, FileText, Download, Eye, Star, Clock,
  BookOpen, Award, Target, Bookmark, X, CheckCircle, Loader2,
  Calendar, Users, Info, ExternalLink, User, GraduationCap, Filter
} from 'lucide-react';
import { db, auth } from '@/config/firebase';
import { collection, getDocs, query, where, orderBy, updateDoc, doc, increment, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const Papers = ({ onBack }) => {
  const [activePaperType, setActivePaperType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedPapers, setBookmarkedPapers] = useState(new Set());
  const [downloadedPapers, setDownloadedPapers] = useState(new Set());
  const [showAlert, setShowAlert] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(true);

  // User profile states
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Class and Stream filters (for manual override)
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStream, setSelectedStream] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Paper Types with counts
  const [paperTypes, setPaperTypes] = useState([
    { id: 'all', name: 'All Papers', count: 0, icon: FileText },
    { id: 'Previous Year Questions', name: 'Previous Year', count: 0, icon: BookOpen },
    { id: 'Model Paper', name: 'Model Papers', count: 0, icon: Award },
    { id: 'Sample Paper', name: 'Sample Papers', count: 0, icon: Target },
  ]);

  // Class options
  const classOptions = [
    { value: '6th Grade', label: '6th Grade (कक्षा 6)' },
    { value: '7th Grade', label: '7th Grade (कक्षा 7)' },
    { value: '8th Grade', label: '8th Grade (कक्षा 8)' },
    { value: '9th Grade', label: '9th Grade (कक्षा 9)' },
    { value: '10th Grade', label: '10th Grade (कक्षा 10)' },
    { value: '11th Grade', label: '11th Grade (कक्षा 11)' },
    { value: '12th Grade', label: '12th Grade (कक्षा 12)' }
  ];

  // Stream options
  const streamOptions = [
    { value: 'Science', label: 'Science (विज्ञान)' },
    { value: 'Commerce', label: 'Commerce (वाणिज्य)' },
    { value: 'Arts', label: 'Arts (कला)' },
    { value: 'Agriculture', label: 'Agriculture (कृषि)' }
  ];

  // Fetch logged-in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('👤 Auth state:', user?.email);
      setCurrentUser(user);
      
      if (user) {
        await fetchUserProfile(user.uid);
      } else {
        setLoadingProfile(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch user profile
  const fetchUserProfile = async (uid) => {
    try {
      setLoadingProfile(true);
      console.log('📋 Fetching profile for UID:', uid);

      // Try multiple collection names
      let profileData = null;
      
      // Try 'students' collection
      const studentDocRef = doc(db, 'students', uid);
      const studentDoc = await getDoc(studentDocRef);
      
      if (studentDoc.exists()) {
        profileData = studentDoc.data();
        console.log('✅ Found in students collection:', profileData);
      } else {
        // Try 'users' collection as fallback
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          profileData = userDoc.data();
          console.log('✅ Found in users collection:', profileData);
        }
      }

      if (profileData) {
        // Normalize field names
        const normalizedProfile = {
          name: profileData.name || profileData.studentName || profileData.displayName,
          class: profileData.class || profileData.studentClass || profileData.grade,
          stream: profileData.stream || profileData.studentStream || null
        };
        
        console.log('✅ Normalized profile:', normalizedProfile);
        setUserProfile(normalizedProfile);
        
        // Set initial filters
        setSelectedClass(normalizedProfile.class || '');
        setSelectedStream(normalizedProfile.stream || '');
      } else {
        console.warn('⚠️ Profile not found');
        setUserProfile(null);
      }
    } catch (error) {
      console.error('❌ Error fetching profile:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Fetch papers when profile loads or filters change
  useEffect(() => {
    if (!loadingProfile && selectedClass) {
      fetchPapers();
    }
  }, [loadingProfile, selectedClass, selectedStream]);

  const fetchPapers = async () => {
    try {
      setLoading(true);
      console.log('📚 Fetching papers for:', selectedClass, selectedStream);

      const papersRef = collection(db, 'papers');
      let papersData = [];

      // Always use fallback method for reliability
      console.log('🔍 Using fallback fetch method...');
      
      const allSnapshot = await getDocs(papersRef);
      const allPapers = allSnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));

      console.log('📊 Total papers in DB:', allPapers.length);

      // Filter based on class and stream
      if (['11th Grade', '12th Grade'].includes(selectedClass) && selectedStream) {
        // For 11th-12th: Filter by class AND stream
        papersData = allPapers.filter(paper => 
          paper.status === 'published' &&
          paper.class === selectedClass &&
          paper.stream === selectedStream
        );
        console.log(`✅ Filtered for ${selectedClass} - ${selectedStream}:`, papersData.length);
      } else if (selectedClass) {
        // For 6th-10th: Filter by class only
        papersData = allPapers.filter(paper => 
          paper.status === 'published' &&
          paper.class === selectedClass
        );
        console.log(`✅ Filtered for ${selectedClass}:`, papersData.length);
      } else {
        // Show all published papers
        papersData = allPapers.filter(paper => paper.status === 'published');
        console.log('✅ Showing all published papers:', papersData.length);
      }

      // Sort by upload date
      papersData.sort((a, b) => {
        if (a.uploadDate && b.uploadDate) {
          return b.uploadDate.seconds - a.uploadDate.seconds;
        }
        return 0;
      });

      setPapers(papersData);

      // Update counts
      const typeCounts = {
        all: papersData.length,
        'Previous Year Questions': papersData.filter(p => p.type === 'Previous Year Questions').length,
        'Model Paper': papersData.filter(p => p.type === 'Model Paper').length,
        'Sample Paper': papersData.filter(p => p.type === 'Sample Paper').length,
      };

      setPaperTypes(prev => prev.map(type => ({
        ...type,
        count: typeCounts[type.id] || 0
      })));

    } catch (error) {
      console.error('❌ Error fetching papers:', error);
      setShowAlert({
        type: 'error',
        message: 'Failed to load papers'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = (paperId) => {
    const newBookmarks = new Set(bookmarkedPapers);
    if (newBookmarks.has(paperId)) {
      newBookmarks.delete(paperId);
      setShowAlert({ type: 'info', message: 'Bookmark removed' });
    } else {
      newBookmarks.add(paperId);
      setShowAlert({ type: 'success', message: 'Paper bookmarked!' });
    }
    setBookmarkedPapers(newBookmarks);
    setTimeout(() => setShowAlert(null), 2000);
  };

  const handleOpenPdf = async (paper) => {
    setSelectedPaper(paper);
    setShowPdfViewer(true);
    setPdfLoading(true);

    try {
      const paperRef = doc(db, 'papers', paper.id);
      await updateDoc(paperRef, {
        views: increment(1)
      });

      setPapers(prev => prev.map(p =>
        p.id === paper.id ? { ...p, views: (p.views || 0) + 1 } : p
      ));
    } catch (error) {
      console.error('Failed to update view count:', error);
    }
  };

  const handleDownload = async (paper, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const newDownloaded = new Set(downloadedPapers);
    newDownloaded.add(paper.id);
    setDownloadedPapers(newDownloaded);

    try {
      const paperRef = doc(db, 'papers', paper.id);
      await updateDoc(paperRef, {
        downloads: increment(1)
      });

      setPapers(prev => prev.map(p =>
        p.id === paper.id ? { ...p, downloads: (p.downloads || 0) + 1 } : p
      ));
    } catch (error) {
      console.error('Failed to update download count:', error);
    }

    try {
      const response = await fetch(paper.paperUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = paper.paperFileName || paper.title + '.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setShowAlert({ type: 'success', message: '📥 Download started!' });
      setTimeout(() => setShowAlert(null), 2000);
    } catch (error) {
      console.error('Download failed:', error);
      window.open(paper.paperUrl, '_blank');
    }
  };

  const filteredPapers = papers.filter(paper => {
    const matchesSearch =
      paper.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.board?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.type?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = activePaperType === 'all' || paper.type === activePaperType;
    
    return matchesSearch && matchesType;
  });

  const getGoogleViewerUrl = (url) => {
    if (!url) return '';
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
  };

  const PDFViewerModal = ({ paper, onClose }) => {
    const viewerUrl = getGoogleViewerUrl(paper.paperUrl);

    return (
      <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-sm flex items-center justify-center p-0 md:p-2">
        <div className="bg-white rounded-none md:rounded-2xl w-full h-full md:w-[95vw] md:h-[95vh] flex flex-col shadow-2xl overflow-hidden">
          <div className="px-3 md:px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50 flex-shrink-0">
            <div className="flex-1 min-w-0 mr-2 md:mr-4">
              <h2 className="text-sm md:text-lg font-semibold text-gray-900 truncate">
                {paper.title}
              </h2>
              <div className="flex items-center flex-wrap gap-1.5 md:gap-2 mt-1 text-xs">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                  {paper.class}
                </span>
                {paper.stream && (
                  <>
                    <span className="hidden md:inline">•</span>
                    <span className="px-2 py-0.5 bg-pink-100 text-pink-800 rounded">
                      {paper.stream}
                    </span>
                  </>
                )}
                <span className="hidden md:inline">•</span>
                <span className="hidden md:inline text-gray-600">{paper.subject}</span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 md:space-x-2 flex-shrink-0">
              <button
                onClick={(e) => handleDownload(paper, e)}
                className="px-2 md:px-4 py-1.5 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs md:text-sm font-medium flex items-center space-x-1 md:space-x-2 transition-colors shadow-lg"
              >
                <Download className="w-3.5 h-3.5 md:w-4 md:h-4" />
                <span className="hidden sm:inline">Download</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Close"
              >
                <X className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden relative bg-gray-50">
            {pdfLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
                <div className="text-center">
                  <Loader2 className="w-10 h-10 md:w-12 md:h-12 animate-spin text-blue-600 mx-auto mb-4" />
                  <p className="text-gray-600 text-sm md:text-base">Loading PDF viewer...</p>
                </div>
              </div>
            )}

            <iframe
              src={viewerUrl}
              className="w-full h-full border-0"
              title={paper.title}
              onLoad={() => setPdfLoading(false)}
              onError={() => {
                setPdfLoading(false);
                setShowAlert({ type: 'error', message: 'Failed to load PDF' });
              }}
            />
          </div>

          <div className="px-3 md:px-4 py-2 border-t border-gray-200 bg-gray-50 flex-shrink-0">
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center space-x-2 md:space-x-4 truncate">
                <span className="truncate">📄 {paper.paperFileName || 'Document.pdf'}</span>
              </div>
              <div className="flex items-center space-x-2 md:space-x-4 flex-shrink-0">
                <span>👁️ {paper.views || 0}</span>
                <span>⬇️ {paper.downloads || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const PaperCard = ({ paper }) => {
    const typeColors = {
      'Previous Year Questions': 'bg-green-100 text-green-700',
      'Model Paper': 'bg-purple-100 text-purple-700',
      'Sample Paper': 'bg-orange-100 text-orange-700',
      'Practice Test': 'bg-blue-100 text-blue-700',
      'Mock Test': 'bg-pink-100 text-pink-700'
    };

    return (
      <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden group">
        <div className="p-3 md:p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[paper.type] || 'bg-gray-100 text-gray-700'}`}>
              {paper.type}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleBookmark(paper.id);
              }}
              className={`p-1.5 rounded-full transition-all ${bookmarkedPapers.has(paper.id)
                  ? 'text-yellow-500 bg-yellow-50 scale-110'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'
                }`}
            >
              <Bookmark
                className="w-3.5 h-3.5 md:w-4 md:h-4"
                fill={bookmarkedPapers.has(paper.id) ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-2 min-h-[2.5rem] md:min-h-[3rem] group-hover:text-blue-600 transition-colors line-clamp-2">
            {paper.title}
          </h3>

          <div className="flex items-center flex-wrap gap-1.5 text-xs">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-medium">
              {paper.board}
            </span>
            <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">
              {paper.class}
            </span>
            {paper.stream && ['11th Grade', '12th Grade'].includes(paper.class) && (
              <span className="px-2 py-0.5 bg-pink-100 text-pink-800 rounded-full">
                {paper.stream}
              </span>
            )}
            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-full">
              {paper.subject}
            </span>
          </div>
        </div>

        <div className="p-3 md:p-4">
          {paper.description && (
            <p className="text-xs md:text-sm text-gray-600 line-clamp-2 mb-3">
              {paper.description}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
            {paper.duration && (
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <span className="text-gray-600 truncate">{paper.duration}</span>
              </div>
            )}

            {paper.marks && (
              <div className="flex items-center space-x-1">
                <Award className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <span className="text-gray-600">{paper.marks}m</span>
              </div>
            )}

            {paper.year && (
              <div className="flex items-center space-x-1">
                <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <span className="text-gray-600">{paper.year}</span>
              </div>
            )}

            <div className="flex items-center space-x-1">
              <Download className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="text-gray-600">{paper.downloads || 0}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {paper.hasSolutions && (
              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs flex items-center space-x-1">
                <CheckCircle className="w-3 h-3" />
                <span>Solutions</span>
              </span>
            )}
            {paper.hasMarkingScheme && (
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs flex items-center space-x-1">
                <Star className="w-3 h-3" />
                <span>Marking</span>
              </span>
            )}
            {paper.difficulty && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                {paper.difficulty}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenPdf(paper)}
              className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg text-xs md:text-sm font-medium transition-all flex items-center justify-center space-x-1.5 shadow-md hover:shadow-lg"
            >
              <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>Open</span>
            </button>

            <button
              onClick={(e) => handleDownload(paper, e)}
              className={`px-3 py-2 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center justify-center ${downloadedPapers.has(paper.id)
                  ? 'bg-green-100 text-green-700'
                  : 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
                }`}
              title={downloadedPapers.has(paper.id) ? 'Downloaded' : 'Download PDF'}
            >
              {downloadedPapers.has(paper.id) ? (
                <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4" />
              ) : (
                <Download className="w-3.5 h-3.5 md:w-4 md:h-4" />
              )}
            </button>
          </div>

          {(paper.hasSolutions || paper.hasMarkingScheme) && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                {paper.hasSolutions && paper.solutionsUrl && (
                  <a
                    href={paper.solutionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-2 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded text-xs text-center hover:bg-green-100 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    📝 Solutions
                  </a>
                )}
                {paper.hasMarkingScheme && paper.markingUrl && (
                  <a
                    href={paper.markingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-2 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-xs text-center hover:bg-blue-100 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    ⭐ Marking
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Loading state
  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {showPdfViewer && selectedPaper && (
        <PDFViewerModal
          paper={selectedPaper}
          onClose={() => {
            setShowPdfViewer(false);
            setSelectedPaper(null);
            setPdfLoading(true);
          }}
        />
      )}

      {showAlert && (
        <div className={`fixed top-4 right-4 z-50 p-3 md:p-4 rounded-lg shadow-lg border animate-slide-in ${showAlert.type === 'success'
            ? 'bg-green-100 text-green-800 border-green-200'
            : showAlert.type === 'error'
              ? 'bg-red-100 text-red-800 border-red-200'
              : 'bg-blue-100 text-blue-800 border-blue-200'
          }`}>
          <div className="flex items-center space-x-2">
            {showAlert.type === 'success' ? (
              <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
            ) : showAlert.type === 'error' ? (
              <X className="w-4 h-4 md:w-5 md:h-5" />
            ) : (
              <Info className="w-4 h-4 md:w-5 md:h-5" />
            )}
            <span className="font-medium text-sm md:text-base">{showAlert.message}</span>
            <button onClick={() => setShowAlert(null)} className="ml-2 md:ml-4">
              <X className="w-3 h-3 md:w-4 md:h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className=" top-0 z-30 bg-white/95 backdrop-blur-lg border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 md:space-x-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                  Question Papers
                </h1>
                <p className="text-gray-600 text-xs md:text-sm">
                  {selectedClass}
                  {selectedStream ? ` • ${selectedStream}` : ''}
                  {' • '}
                  {filteredPapers.length} papers
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Filter className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200 mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Filter Papers</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Class (कक्षा)
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    if (!['11th Grade', '12th Grade'].includes(e.target.value)) {
                      setSelectedStream('');
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                >
                  {classOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {['11th Grade', '12th Grade'].includes(selectedClass) && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Stream (विषय धारा)
                  </label>
                  <select
                    value={selectedStream}
                    onChange={(e) => setSelectedStream(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  >
                    <option value="">Select Stream</option>
                    {streamOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-lg border border-gray-200 mb-4 md:mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
            <input
              type="text"
              placeholder="Search papers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 md:pl-10 pr-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 text-sm md:text-base"
            />
          </div>
        </div>

        {/* Paper Types */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 lg:gap-4 mb-4 md:mb-6">
          {paperTypes.map((type) => {
            const IconComponent = type.icon;
            const isActive = activePaperType === type.id;

            return (
              <button
                key={type.id}
                onClick={() => setActivePaperType(type.id)}
                className={`p-2.5 md:p-3 lg:p-4 rounded-xl border-2 transition-all ${isActive
                    ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
              >
                <div className="text-center">
                  <div className={`w-6 h-6 md:w-8 md:h-8 mx-auto mb-1.5 md:mb-2 rounded-lg flex items-center justify-center ${isActive ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                    <IconComponent className="w-3 h-3 md:w-4 md:h-4" />
                  </div>
                  <div className="font-medium text-xs md:text-sm">{type.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5 md:mt-1">
                    {type.count}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div className="mb-4 md:mb-6">
          <h2 className="text-base md:text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <span>
              {filteredPapers.length} {filteredPapers.length === 1 ? 'Paper' : 'Papers'} Found
            </span>
            {loading && <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin text-blue-600" />}
          </h2>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-10 h-10 md:w-12 md:h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 text-sm md:text-base">Loading papers...</p>
            </div>
          </div>
        )}

        {/* Papers Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {filteredPapers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredPapers.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 md:w-8 md:h-8 text-gray-400" />
            </div>
            <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2">
              No papers found
            </h3>
            <p className="text-sm md:text-base text-gray-600 mb-4 px-4">
              {searchQuery || activePaperType !== 'all'
                ? 'Try adjusting your search or filters'
                : `No papers uploaded yet for ${selectedClass}${selectedStream ? ` - ${selectedStream}` : ''}`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Papers;
