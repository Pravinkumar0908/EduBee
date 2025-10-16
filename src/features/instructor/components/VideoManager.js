'use client'
import { useState, useEffect } from 'react';
import { 
  collection, addDoc, getDocs, updateDoc, deleteDoc, 
  doc, serverTimestamp, query, where, orderBy, onSnapshot
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  Video, Upload, Play, Edit, Trash2, Eye, Clock, 
  Users, Star, Filter, Search, Plus, X, Calendar,
  Download, Share2, BarChart3, CheckCircle, Youtube,
  Save, AlertCircle, Loader2, ExternalLink, Globe,
  BookOpen, GraduationCap, Tag, User, School, BookMarked,
  Zap
} from 'lucide-react';

const YOUTUBE_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

export default function VideoManager() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploader, setShowUploader] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [previewData, setPreviewData] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [embedTestPassed, setEmbedTestPassed] = useState(true);
  const [autoDetectedFields, setAutoDetectedFields] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    youtubeUrl: '',
    class: '',
    stream: '',
    subject: '',
    bookName: '',
    bookPart: '',
    totalParts: 1,
    chapter: '',
    difficulty: 'Beginner',
    language: 'Hindi',
    tags: '',
    duration: '',
    estimatedDuration: '',
    thumbnail: '',
    notifyStudents: false
  });

  const streamOptions = {
    'Science': {
      subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science', 'English'],
      icon: '🧪',
      description: 'Medical, Engineering & Tech careers'
    },
    'Commerce': {
      subjects: ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'],
      icon: '📊',
      description: 'Business, Finance & Management careers'
    },
    'Arts/Humanities': {
      subjects: ['History', 'Political Science', 'Geography', 'Psychology', 'Sociology', 'English', 'Hindi'],
      icon: '📚',
      description: 'Literature, Social Sciences & Liberal Arts'
    },
    'Agriculture': {
      subjects: ['Agriculture Science', 'Agricultural Chemistry', 'Agricultural Biology', 'English', 'Hindi'],
      icon: '🌾',
      description: 'Farming, Agricultural Technology & Rural Development'
    }
  };

  const commonSubjects = [
    'Mathematics',
    'Science',
    'Social Science',
    'English',
    'Hindi',
    'Sanskrit',
    'Computer Science'
  ];

  const getClassCollectionName = (className) => {
    const match = className.match(/(\d+)/);
    if (match) {
      return `class_${match[1]}`;
    }
    return 'videos';
  };

  const getAvailableSubjects = () => {
    if (!formData.class) return [];
    
    const isHigherClass = formData.class === '11th Grade' || formData.class === '12th Grade';
    
    if (isHigherClass) {
      if (!formData.stream) return [];
      return streamOptions[formData.stream]?.subjects || [];
    }
    
    return commonSubjects;
  };

  const isSubjectInList = (subject, availableList) => {
    if (!subject || !availableList) return false;
    return availableList.some(s => s.toLowerCase() === subject.toLowerCase());
  };

  const detectClassFromTitle = (title) => {
    if (!title) {
      console.log('❌ detectClassFromTitle: No title provided');
      return null;
    }
    
    console.log('🔍 Detecting class from title:', title);
    const titleLower = title.toLowerCase();
    
    const patterns = [
      { regex: /class\s*(\d+)/i, format: (m) => `${m[1]}th Grade` },
      { regex: /grade\s*(\d+)/i, format: (m) => `${m[1]}th Grade` },
      { regex: /std\s*(\d+)/i, format: (m) => `${m[1]}th Grade` },
      { regex: /(\d+)(?:th|st|nd|rd)\s*(?:class|grade|std)/i, format: (m) => `${m[1]}th Grade` },
      { regex: /\b(vi)\b/i, format: () => '6th Grade' },
      { regex: /\b(vii)\b/i, format: () => '7th Grade' },
      { regex: /\b(viii)\b/i, format: () => '8th Grade' },
      { regex: /\b(ix)\b/i, format: () => '9th Grade' },
      { regex: /\b(x)\b(?!\w)/i, format: () => '10th Grade' },
      { regex: /\b(xi)\b/i, format: () => '11th Grade' },
      { regex: /\b(xii)\b/i, format: () => '12th Grade' },
    ];
    
    for (const { regex, format } of patterns) {
      const match = titleLower.match(regex);
      if (match) {
        const result = format(match);
        console.log('✅ Class detected:', result);
        return result;
      }
    }
    
    console.log('⚠️ No class detected from title');
    return null;
  };

  const detectSubjectFromTitle = (title) => {
    if (!title) {
      console.log('❌ detectSubjectFromTitle: No title provided');
      return null;
    }
    
    console.log('🔍 Detecting subject from title:', title);
    const titleLower = title.toLowerCase();
    
    const subjects = {
      'mathematics': 'Mathematics',
      'maths': 'Mathematics',
      'math': 'Mathematics',
      'algebra': 'Mathematics',
      'geometry': 'Mathematics',
      'calculus': 'Mathematics',
      'trigonometry': 'Mathematics',
      'physics': 'Physics',
      'chemistry': 'Chemistry',
      'biology': 'Biology',
      'science': 'Science',
      'english': 'English',
      'hindi': 'Hindi',
      'social': 'Social Science',
      'history': 'History',
      'geography': 'Geography',
      'civics': 'Social Science',
      'economics': 'Economics',
      'accountancy': 'Accountancy',
      'accounts': 'Accountancy',
      'business': 'Business Studies',
      'computer': 'Computer Science',
      'programming': 'Computer Science',
      'coding': 'Computer Science',
      'sanskrit': 'Sanskrit',
    };
    
    const sortedEntries = Object.entries(subjects).sort((a, b) => b[0].length - a[0].length);
    
    for (const [keyword, subject] of sortedEntries) {
      if (titleLower.includes(keyword)) {
        console.log(`✅ Subject detected: ${subject} (matched keyword: "${keyword}")`);
        return subject;
      }
    }
    
    console.log('⚠️ No subject detected from title');
    return null;
  };

  const detectChapterFromTitle = (title) => {
    if (!title) {
      console.log('❌ detectChapterFromTitle: No title provided');
      return null;
    }
    
    console.log('🔍 Detecting chapter from title:', title);
    
    const patterns = [
      /chapter\s*(\d+)\s*[:\-–—]?\s*([^|(\[{]+)/i,
      /ch\.?\s*(\d+)\s*[:\-–—]?\s*([^|(\[{]+)/i,
      /lesson\s*(\d+)\s*[:\-–—]?\s*([^|(\[{]+)/i,
      /part\s*(\d+)\s*[:\-–—]?\s*([^|(\[{]+)/i,
      /topic\s*[:\-–—]?\s*([^|(\[{]+)/i,
    ];
    
    for (const pattern of patterns) {
      const match = title.match(pattern);
      if (match) {
        console.log('Match found:', match);
        
        if (match[2]) {
          const chapterName = match[2].trim();
          if (match[1]) {
            const result = `Chapter ${match[1]} - ${chapterName}`;
            console.log('✅ Chapter detected:', result);
            return result;
          } else {
            console.log('✅ Topic detected:', chapterName);
            return chapterName;
          }
        } else if (match[1]) {
          const result = `Chapter ${match[1]}`;
          console.log('✅ Chapter detected:', result);
          return result;
        }
      }
    }
    
    console.log('⚠️ No chapter detected from title');
    return null;
  };

  const parseDuration = (isoDuration) => {
    if (!isoDuration) return null;
    
    const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return null;
    
    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    const seconds = parseInt(match[3]) || 0;
    
    if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else if (minutes > 0) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
      return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && !authLoading) {
      fetchAllVideos();
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (formData.class) {
      const isHigherClass = formData.class === '11th Grade' || formData.class === '12th Grade';
      
      if (!isHigherClass) {
        const availableSubjects = commonSubjects;
        if (formData.subject && !isSubjectInList(formData.subject, availableSubjects)) {
          console.log('⚠️ Subject not in list, resetting');
          setFormData(prev => ({ ...prev, stream: '', subject: '' }));
        }
      } else {
        if (formData.stream) {
          const availableSubjects = streamOptions[formData.stream]?.subjects || [];
          if (formData.subject && !isSubjectInList(formData.subject, availableSubjects)) {
            console.log('⚠️ Subject not in stream list, resetting');
            setFormData(prev => ({ ...prev, subject: '' }));
          }
        }
      }
    }
  }, [formData.class]);

  useEffect(() => {
    if (formData.stream && formData.subject) {
      const availableSubjects = streamOptions[formData.stream]?.subjects || [];
      if (!isSubjectInList(formData.subject, availableSubjects)) {
        console.log('⚠️ Subject not in new stream, resetting');
        setFormData(prev => ({ ...prev, subject: '' }));
      }
    }
  }, [formData.stream]);

  useEffect(() => {
    if (formData.youtubeUrl && !editingVideo) {
      const delayDebounce = setTimeout(() => {
        fetchYouTubeDataWithAPI(formData.youtubeUrl);
      }, 800);
      return () => clearTimeout(delayDebounce);
    } else {
      setPreviewData(null);
      setPreviewError('');
      setEmbedTestPassed(true);
      setAutoDetectedFields([]);
    }
  }, [formData.youtubeUrl]);

  const fetchAllVideos = async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const allVideos = [];

      const classCollections = [
        'class_6', 'class_7', 'class_8', 'class_9', 'class_10',
        'class_11', 'class_12'
      ];

      for (const collectionName of classCollections) {
        try {
          const videosRef = collection(db, collectionName);
          const q = query(
            videosRef,
            where('instructorId', '==', user.uid)
          );

          const snapshot = await getDocs(q);
          const classVideos = snapshot.docs.map(doc => ({
            id: doc.id,
            collectionName: collectionName,
            ...doc.data()
          }));

          allVideos.push(...classVideos);
        } catch (error) {
          console.warn(`⚠️ Could not fetch from ${collectionName}:`, error);
        }
      }

      allVideos.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return b.createdAt.seconds - a.createdAt.seconds;
        }
        return 0;
      });

      console.log(`✅ Loaded ${allVideos.length} videos from all classes`);
      setVideos(allVideos);
      setLoading(false);

    } catch (error) {
      console.error('❌ Error fetching videos:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    console.log(`📝 Field changed: ${field} = ${value}`);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError('');
  };

  const extractYouTubeId = (url) => {
    if (!url) return null;
    
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const getYouTubeThumbnail = (videoId) => {
    if (!videoId) return '';
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  };

  const getYouTubeEmbedUrl = (videoId) => {
    if (!videoId) return '';
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const fetchYouTubeDataWithAPI = async (url) => {
    console.log('🚀 Starting YouTube data fetch...');
    setLoadingPreview(true);
    setPreviewError('');
    setEmbedTestPassed(true);
    setAutoDetectedFields([]);

    const videoId = extractYouTubeId(url);
    
    if (!videoId) {
      console.error('❌ Invalid YouTube URL');
      setPreviewError('Invalid YouTube URL format');
      setLoadingPreview(false);
      return;
    }

    console.log('📹 Video ID:', videoId);

    if (!YOUTUBE_API_KEY) {
      console.error('❌ YouTube API Key missing!');
      setPreviewError('⚠️ YouTube API Key not found in .env.local!');
      setLoadingPreview(false);
      return;
    }

    try {
      console.log('📡 Fetching from YouTube Data API v3...');
      
      const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${YOUTUBE_API_KEY}`;
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 API Response:', data);
      
      if (!data.items || data.items.length === 0) {
        throw new Error('Video not found');
      }

      const videoData = data.items[0];
      const snippet = videoData.snippet;
      const contentDetails = videoData.contentDetails;
      const statistics = videoData.statistics;

      console.log('📊 Video Data Extracted:');
      console.log('  - Title:', snippet.title);
      console.log('  - Description length:', snippet.description?.length || 0);
      console.log('  - Duration:', contentDetails.duration);
      console.log('  - Tags:', snippet.tags?.length || 0);

      const detectedFields = [];
      
      if (!formData.title && snippet.title) {
        console.log('✅ Auto-filling title:', snippet.title);
        setFormData(prev => ({ ...prev, title: snippet.title }));
        detectedFields.push('title');
      }
      
      let detectedClass = null;
      if (!formData.class && snippet.title) {
        detectedClass = detectClassFromTitle(snippet.title);
        if (detectedClass) {
          console.log('✅ Auto-detecting class:', detectedClass);
          setFormData(prev => ({ ...prev, class: detectedClass }));
          detectedFields.push('class');
        }
      }
      
      if (snippet.title) {
        const detectedSubject = detectSubjectFromTitle(snippet.title);
        if (detectedSubject) {
          console.log('🔍 Subject detected from title:', detectedSubject);
          
          const currentClass = formData.class || detectedClass;
          let availableSubjects = [];
          
          if (currentClass) {
            const isHigherClass = currentClass === '11th Grade' || currentClass === '12th Grade';
            if (isHigherClass) {
              Object.values(streamOptions).forEach(stream => {
                availableSubjects.push(...stream.subjects);
              });
            } else {
              availableSubjects = commonSubjects;
            }
            
            console.log('📋 Available subjects for', currentClass, ':', availableSubjects);
            
            if (isSubjectInList(detectedSubject, availableSubjects)) {
              console.log('✅ Subject is valid! Auto-filling:', detectedSubject);
              setFormData(prev => ({ ...prev, subject: detectedSubject }));
              detectedFields.push('subject');
            } else {
              console.log('⚠️ Subject not in dropdown list:', detectedSubject);
            }
          } else {
            console.log('⚠️ Cannot validate subject - no class selected');
          }
        }
      }
      
      if (!formData.chapter && snippet.title) {
        const detectedChapter = detectChapterFromTitle(snippet.title);
        if (detectedChapter) {
          console.log('✅ Auto-detecting chapter:', detectedChapter);
          setFormData(prev => ({ ...prev, chapter: detectedChapter }));
          detectedFields.push('chapter');
        }
      }
      
      if (!formData.description && snippet.description) {
        const shortDescription = snippet.description.length > 500 
          ? snippet.description.substring(0, 500) + '...' 
          : snippet.description;
        console.log('✅ Auto-filling description (length:', shortDescription.length, ')');
        setFormData(prev => ({ ...prev, description: shortDescription }));
        detectedFields.push('description');
      }
      
      if (!formData.estimatedDuration && contentDetails.duration) {
        const duration = parseDuration(contentDetails.duration);
        if (duration) {
          console.log('✅ Auto-filling duration:', duration);
          setFormData(prev => ({ ...prev, estimatedDuration: duration }));
          detectedFields.push('duration');
        }
      }
      
      if (!formData.tags && snippet.tags && snippet.tags.length > 0) {
        const tags = snippet.tags.slice(0, 10).join(', ');
        console.log('✅ Auto-filling tags:', tags);
        setFormData(prev => ({ ...prev, tags: tags }));
        detectedFields.push('tags');
      }
      
      if (!formData.thumbnail) {
        const thumbnail = snippet.thumbnails.maxres?.url || 
                         snippet.thumbnails.high?.url || 
                         snippet.thumbnails.medium?.url ||
                         getYouTubeThumbnail(videoId);
        console.log('✅ Auto-filling thumbnail:', thumbnail);
        setFormData(prev => ({ ...prev, thumbnail: thumbnail }));
        detectedFields.push('thumbnail');
      }
      
      setAutoDetectedFields(detectedFields);
      console.log('🎉 Total auto-detected fields:', detectedFields);
      
      setPreviewData({
        title: snippet.title,
        author: snippet.channelTitle,
        thumbnail: snippet.thumbnails.maxres?.url || snippet.thumbnails.high?.url || snippet.thumbnails.medium?.url,
        description: snippet.description,
        duration: parseDuration(contentDetails.duration),
        publishedAt: snippet.publishedAt,
        viewCount: statistics.viewCount,
        likeCount: statistics.likeCount,
        videoId: videoId,
        embedUrl: getYouTubeEmbedUrl(videoId),
        autoDetected: {
          class: detectedClass || detectClassFromTitle(snippet.title),
          subject: detectSubjectFromTitle(snippet.title),
          chapter: detectChapterFromTitle(snippet.title)
        }
      });
      
      setEmbedTestPassed(true);
      console.log('✅ All data fetched successfully!');
      
    } catch (error) {
      console.error('❌ YouTube API Error:', error);
      
      const thumbnail = getYouTubeThumbnail(videoId);
      setFormData(prev => ({ ...prev, thumbnail: thumbnail }));
      
      setPreviewData({
        title: 'Video ID: ' + videoId,
        author: 'YouTube',
        thumbnail: thumbnail,
        videoId: videoId,
        embedUrl: getYouTubeEmbedUrl(videoId)
      });
      
      setPreviewError(`⚠️ ${error.message}. Please fill manually.`);
      setEmbedTestPassed(false);
    } finally {
      setLoadingPreview(false);
    }
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.title.trim()) errors.push('Title is required');
    if (!formData.description.trim()) errors.push('Description is required');
    if (!formData.youtubeUrl.trim()) errors.push('YouTube URL is required');
    if (!formData.class) errors.push('Class is required');
    
    const isHigherClass = formData.class === '11th Grade' || formData.class === '12th Grade';
    if (isHigherClass && !formData.stream) errors.push('Stream is required for 11th/12th');
    
    if (!formData.subject) errors.push('Subject is required');
    
    const youtubeId = extractYouTubeId(formData.youtubeUrl);
    if (!youtubeId) errors.push('Please enter a valid YouTube URL');
    
    if (errors.length > 0) {
      setError(errors.join(', '));
      console.error('❌ Validation errors:', errors);
      return false;
    }
    
    console.log('✅ Form validation passed');
    return true;
  };

  const handleEditVideo = (video) => {
    setEditingVideo(video);
    setFormData({
      title: video.title || '',
      description: video.description || '',
      youtubeUrl: video.youtubeUrl || '',
      class: video.class || '',
      stream: video.stream || '',
      subject: video.subject || '',
      bookName: video.bookName || '',
      bookPart: video.bookPart || '',
      totalParts: video.totalParts || 1,
      chapter: video.chapter || '',
      difficulty: video.difficulty || 'Beginner',
      language: video.language || 'Hindi',
      tags: video.tags ? video.tags.join(', ') : '',
      estimatedDuration: video.estimatedDuration || '',
      thumbnail: video.thumbnail || '',
      notifyStudents: video.notifyStudents || false
    });
    setShowUploader(true);
  };

  const handleSaveVideo = async (status = 'draft') => {
    if (!user?.uid) return;
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      setError('');

      const youtubeId = extractYouTubeId(formData.youtubeUrl);
      const collectionName = getClassCollectionName(formData.class);
      console.log(`📁 Saving to collection: ${collectionName}`);
      console.log('📋 Form Data:', formData);
      
      let docId = null;
      if (formData.bookName && formData.bookPart) {
        const sanitizedBookName = formData.bookName.replace(/[^a-zA-Z0-9]/g, '_');
        const sanitizedPart = formData.bookPart.replace(/[^a-zA-Z0-9]/g, '_');
        const timestamp = Date.now();
        docId = `${sanitizedBookName}_${sanitizedPart}_${timestamp}`;
      }

      const videoData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        youtubeUrl: formData.youtubeUrl.trim(),
        youtubeId: youtubeId,
        embedUrl: getYouTubeEmbedUrl(youtubeId),
        
        class: formData.class,
        ...(formData.stream && { stream: formData.stream }),
        subject: formData.subject,
        ...(formData.bookName && { 
          bookName: formData.bookName.trim(),
          bookNameLower: formData.bookName.trim().toLowerCase()
        }),
        ...(formData.bookPart && { 
          bookPart: formData.bookPart.trim(),
          bookPartLower: formData.bookPart.trim().toLowerCase()
        }),
        ...(formData.totalParts && { totalParts: parseInt(formData.totalParts) || 1 }),
        chapter: formData.chapter.trim(),
        
        difficulty: formData.difficulty,
        language: formData.language,
        
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        estimatedDuration: formData.estimatedDuration,
        
        embedTested: true,
        embedWarning: !embedTestPassed,
        
        instructorId: user.uid,
        instructorName: user.displayName || user.email?.split('@')[0] || 'Instructor',
        instructorEmail: user.email || '',
        instructorPhoto: user.photoURL || null,
        
        ...(editingVideo ? {} : {
          thumbnail: formData.thumbnail || getYouTubeThumbnail(youtubeId),
          views: 0,
          likes: 0,
          rating: 0,
          ratingCount: 0,
          enrolledStudents: 0,
        }),
        
        status: status,
        isActive: true,
        updatedAt: serverTimestamp(),
        ...(editingVideo ? {} : {
          createdAt: serverTimestamp(),
          publishedAt: status === 'published' ? serverTimestamp() : null,
        }),
        
        collectionName: collectionName,
        classNumber: parseInt(formData.class.match(/(\d+)/)?.[1] || 0),
        
        notifyStudents: formData.notifyStudents,
        allowComments: true,
        allowDownloads: false
      };

      console.log('💾 Saving video data:', videoData);

      if (editingVideo) {
        const videoRef = doc(db, editingVideo.collectionName, editingVideo.id);
        await updateDoc(videoRef, videoData);
        console.log('✅ Video updated successfully');
        setSuccess('Video updated successfully! 🎉');
      } else {
        const videosRef = collection(db, collectionName);
        
        if (docId) {
          await addDoc(videosRef, {
            ...videoData,
            customId: docId
          });
        } else {
          await addDoc(videosRef, videoData);
        }
        
        console.log(`✅ Video ${status === 'published' ? 'published' : 'saved as draft'} in ${collectionName}`);
        setSuccess(`Video ${status === 'published' ? 'published' : 'saved as draft'} successfully! 🎉`);
      }
      
      setFormData({
        title: '',
        description: '',
        youtubeUrl: '',
        class: '',
        stream: '',
        subject: '',
        bookName: '',
        bookPart: '',
        totalParts: 1,
        chapter: '',
        difficulty: 'Beginner',
        language: 'Hindi',
        tags: '',
        duration: '',
        estimatedDuration: '',
        thumbnail: '',
        notifyStudents: false
      });
      
      setEditingVideo(null);
      setPreviewData(null);
      setAutoDetectedFields([]);
      
      await fetchAllVideos();
      
      setTimeout(() => {
        setShowUploader(false);
        setSuccess('');
      }, 2000);

    } catch (error) {
      console.error('❌ Error saving video:', error);
      setError(`Failed to save video: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVideo = async (videoId, videoTitle, collectionName) => {
    if (!confirm(`Delete "${videoTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, collectionName, videoId));
      console.log(`✅ Video deleted from ${collectionName}`);
      setSuccess('Video deleted successfully');
      
      await fetchAllVideos();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('❌ Error deleting video:', error);
      setError('Failed to delete video');
    }
  };

  const handleUpdateStatus = async (videoId, newStatus, collectionName) => {
    try {
      const videoRef = doc(db, collectionName, videoId);
      await updateDoc(videoRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
        publishedAt: newStatus === 'published' ? serverTimestamp() : null
      });
      
      console.log(`✅ Video status updated in ${collectionName}`);
      setSuccess(`Video ${newStatus} successfully`);
      
      await fetchAllVideos();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('❌ Error updating video status:', error);
      setError('Failed to update video status');
    }
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.chapter?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.bookName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.bookPart?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesClass = filterClass === 'all' || video.class === filterClass;
    const matchesStatus = filterStatus === 'all' || video.status === filterStatus;
    const matchesSubject = filterSubject === 'all' || video.subject === filterSubject;
    return matchesSearch && matchesClass && matchesStatus && matchesSubject;
  });

  const stats = {
    total: videos.length,
    published: videos.filter(v => v.status === 'published').length,
    draft: videos.filter(v => v.status === 'draft').length,
    totalViews: videos.reduce((sum, v) => sum + (v.views || 0), 0),
    totalEnrolled: videos.reduce((sum, v) => sum + (v.enrolledStudents || 0), 0),
    avgRating: videos.length > 0 ? 
      (videos.reduce((sum, v) => sum + (v.rating || 0), 0) / videos.length).toFixed(1) : 0
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
          <p className="text-gray-600">You need to be logged in as an instructor to manage videos</p>
        </div>
      </div>
    );
  }

  if (showUploader) {
    const isHigherClass = formData.class === '11th Grade' || formData.class === '12th Grade';
    const availableSubjects = getAvailableSubjects();

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Youtube className="w-8 h-8 mr-3 text-red-600" />
              {editingVideo ? 'Edit Video' : 'Add YouTube Video'}
            </h2>
            <p className="text-gray-600">AI Auto-Fill: Title, Description, Duration, Class, Subject & Chapter</p>
          </div>
          <button
            onClick={() => {
              setShowUploader(false);
              setEditingVideo(null);
              setPreviewData(null);
              setAutoDetectedFields([]);
              setFormData({
                title: '',
                description: '',
                youtubeUrl: '',
                class: '',
                stream: '',
                subject: '',
                bookName: '',
                bookPart: '',
                totalParts: 1,
                chapter: '',
                difficulty: 'Beginner',
                language: 'Hindi',
                tags: '',
                estimatedDuration: '',
                thumbnail: '',
                notifyStudents: false
              });
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg p-6 shadow border">
          <div className="max-w-4xl mx-auto">
            
            {/* URL INPUT SECTION */}
            <div className="mb-8">
              <div className="border-2 border-gray-300 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Youtube className="w-8 h-8 text-red-600" />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">YouTube Video URL</h3>
                    <p className="text-sm text-gray-600">Auto-extracts all data from YouTube</p>
                  </div>
                  {loadingPreview && (
                    <span className="flex items-center space-x-2 text-sm text-blue-600">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </span>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Paste YouTube URL *
                    </label>
                    <input
                      type="url"
                      value={formData.youtubeUrl}
                      onChange={(e) => handleInputChange('youtubeUrl', e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isSubmitting}
                    />
                  </div>

                  {loadingPreview && (
                    <div className="border border-blue-200 rounded-lg p-4 flex items-center space-x-3">
                      <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">Analyzing video...</p>
                        <p className="text-xs text-blue-600">Fetching title, description, duration & detecting class, subject, chapter...</p>
                      </div>
                    </div>
                  )}

                  {!loadingPreview && previewData && (
                    <div className="border rounded-lg p-5">
                      {autoDetectedFields.length > 0 && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded">
                          <p className="text-sm font-medium text-green-900 mb-2">✅ Auto-Filled Fields:</p>
                          <div className="flex flex-wrap gap-2">
                            {autoDetectedFields.map((field) => (
                              <span key={field} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                {field}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-start space-x-4">
                        <div className="relative flex-shrink-0">
                          <img
                            src={previewData.thumbnail}
                            alt="Video thumbnail"
                            className="w-48 h-28 object-cover rounded"
                            onError={(e) => {
                              e.target.src = `https://img.youtube.com/vi/${previewData.videoId}/hqdefault.jpg`;
                            }}
                          />
                          {previewData.duration && (
                            <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-90 text-white text-xs rounded">
                              {previewData.duration}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="text-base font-bold text-gray-900 mb-2">
                            {previewData.title}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            Channel: {previewData.author}
                          </p>

                          {previewData.autoDetected && (
                            <div className="space-y-1 mt-3 text-xs">
                              {previewData.autoDetected.class && (
                                <div className="text-gray-700">
                                  <strong>Detected Class:</strong> {previewData.autoDetected.class}
                                </div>
                              )}
                              {previewData.autoDetected.subject && (
                                <div className="text-gray-700">
                                  <strong>Detected Subject:</strong> {previewData.autoDetected.subject}
                                </div>
                              )}
                              {previewData.autoDetected.chapter && (
                                <div className="text-gray-700">
                                  <strong>Detected Chapter:</strong> {previewData.autoDetected.chapter}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {previewError && (
                        <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded text-sm text-orange-700">
                          {previewError}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* FORM FIELDS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* LEFT COLUMN */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title * {formData.title && autoDetectedFields.includes('title') && '✓'}
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Auto-fills from YouTube"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Class * {formData.class && autoDetectedFields.includes('class') && '✓ AI'}
                    </label>
                    <select
                      value={formData.class}
                      onChange={(e) => handleInputChange('class', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      disabled={isSubmitting}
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

                  {isHigherClass && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Stream *
                      </label>
                      <select
                        value={formData.stream}
                        onChange={(e) => handleInputChange('stream', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        disabled={isSubmitting}
                      >
                        <option value="">Select Stream</option>
                        {Object.keys(streamOptions).map(stream => (
                          <option key={stream} value={stream}>
                            {stream}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject * {formData.subject && autoDetectedFields.includes('subject') && '✓ AI'}
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting || (isHigherClass && !formData.stream)}
                  >
                    <option value="">
                      {isHigherClass && !formData.stream ? 'Select stream first' : 'Select Subject'}
                    </option>
                    {availableSubjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                  {formData.subject && autoDetectedFields.includes('subject') && (
                    <p className="text-xs text-green-600 mt-1">✓ Auto-selected from title</p>
                  )}
                </div>

                {/* BOOK INFO SECTION - RIGHT BELOW SUBJECT */}
                <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                  <div className="flex items-center space-x-2 mb-3">
                    <BookMarked className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold text-blue-900">Book Information (Optional)</h4>
                  </div>
                  <p className="text-xs text-blue-700 mb-3">Add book details if this video is part of a specific textbook or book series</p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Book Name
                      </label>
                      <input
                        type="text"
                        value={formData.bookName}
                        onChange={(e) => handleInputChange('bookName', e.target.value)}
                        placeholder="e.g., NCERT Mathematics, RD Sharma Physics"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Book Part/Volume
                        </label>
                        <input
                          type="text"
                          value={formData.bookPart}
                          onChange={(e) => handleInputChange('bookPart', e.target.value)}
                          placeholder="Part 1, Volume 2"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                          disabled={isSubmitting}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Total Parts
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={formData.totalParts}
                          onChange={(e) => handleInputChange('totalParts', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    {formData.bookName && formData.bookPart && (
                      <div className="p-2 bg-white rounded border border-blue-300 text-xs text-blue-800">
                        📚 <strong>{formData.bookName}</strong> - {formData.bookPart} (of {formData.totalParts} parts)
                      </div>
                    )}
                  </div>
                </div>

                {/* CHAPTER - BELOW BOOK SECTION */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chapter/Topic {formData.chapter && autoDetectedFields.includes('chapter') && '✓ AI'}
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Auto-fills from YouTube"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                  {formData.chapter && autoDetectedFields.includes('chapter') && (
                    <p className="text-xs text-green-600 mt-1">✓ Auto-extracted from title</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty
                    </label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => handleInputChange('difficulty', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      disabled={isSubmitting}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={formData.language}
                      onChange={(e) => handleInputChange('language', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      disabled={isSubmitting}
                    >
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                      <option value="Hindi + English">Hindi + English</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description * {formData.description && autoDetectedFields.includes('description') && '✓'}
                  </label>
                  <textarea
                    rows={6}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Auto-fills from YouTube"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration {formData.estimatedDuration && autoDetectedFields.includes('duration') && '✓'}
                  </label>
                  <input
                    type="text"
                    value={formData.estimatedDuration}
                    onChange={(e) => handleInputChange('estimatedDuration', e.target.value)}
                    placeholder="Auto-fills from YouTube"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags {formData.tags && autoDetectedFields.includes('tags') && '✓'}
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => handleInputChange('tags', e.target.value)}
                    placeholder="Auto-fills from YouTube (comma separated)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail {formData.thumbnail && autoDetectedFields.includes('thumbnail') && '✓'}
                  </label>
                  <input
                    type="url"
                    value={formData.thumbnail}
                    onChange={(e) => handleInputChange('thumbnail', e.target.value)}
                    placeholder="Auto-fills from YouTube"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                {formData.thumbnail && (
                  <div className="border rounded p-2">
                    <p className="text-xs text-gray-600 mb-1">Preview:</p>
                    <img 
                      src={formData.thumbnail} 
                      alt="Thumbnail" 
                      className="w-full h-32 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x225?text=Invalid';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* SUBMIT BUTTONS */}
            <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
              <button
                onClick={() => {
                  setShowUploader(false);
                  setEditingVideo(null);
                  setPreviewData(null);
                  setAutoDetectedFields([]);
                }}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveVideo('draft')}
                disabled={isSubmitting}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                onClick={() => handleSaveVideo('published')}
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Publishing...' : (editingVideo ? 'Update' : 'Publish')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VIDEO LIST VIEW - SAME AS BEFORE BUT SHOW BOOK INFO
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Youtube className="w-8 h-8 mr-3 text-red-600" />
            Video Manager
          </h1>
          <p className="text-gray-600">Manage your YouTube courses</p>
        </div>
        <button
          onClick={() => setShowUploader(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          <span>Add Video</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-2xl font-bold">{stats.total}</p>
          <p className="text-gray-600 text-sm">Total Videos</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-2xl font-bold">{stats.published}</p>
          <p className="text-gray-600 text-sm">Published</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-2xl font-bold">{stats.totalViews}</p>
          <p className="text-gray-600 text-sm">Views</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-2xl font-bold">{stats.totalEnrolled}</p>
          <p className="text-gray-600 text-sm">Enrolled</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-2xl font-bold">{stats.avgRating}</p>
          <p className="text-gray-600 text-sm">Avg Rating</p>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white rounded-lg p-4 border">
        <div className="flex space-x-4">
          <input
            type="text"
            placeholder="Search videos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-4 py-2 border rounded-lg"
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
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      )}

      {!loading && filteredVideos.length === 0 && (
        <div className="text-center py-12">
          <Youtube className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No videos found</h3>
          <button
            onClick={() => setShowUploader(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg"
          >
            Add First Video
          </button>
        </div>
      )}

      {!loading && filteredVideos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div key={video.id} className="bg-white rounded-lg border overflow-hidden hover:shadow-lg transition">
              
              <div className="relative">
                <img 
                  src={video.thumbnail} 
                  alt={video.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
                  }}
                />
                <div className="absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium bg-white">
                  {video.status}
                </div>
                {video.estimatedDuration && (
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-75 text-white text-xs rounded">
                    {video.estimatedDuration}
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="font-bold mb-2 line-clamp-2">
                  {video.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {video.description}
                </p>
                
                <div className="flex space-x-2 mb-3">
                  <span className="px-2 py-1 bg-gray-100 text-xs rounded">{video.class}</span>
                  <span className="px-2 py-1 bg-gray-100 text-xs rounded">{video.subject}</span>
                </div>

                {/* SHOW BOOK INFO IF AVAILABLE */}
                {video.bookName && (
                  <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                    <div className="flex items-center space-x-1 text-blue-800">
                      <BookMarked className="w-3 h-3" />
                      <span className="font-medium">{video.bookName}</span>
                      {video.bookPart && <span>- {video.bookPart}</span>}
                    </div>
                  </div>
                )}

                {video.chapter && (
                  <p className="text-xs text-gray-500 mb-3">📖 {video.chapter}</p>
                )}
                
                <div className="flex space-x-2">
                  <a
                    href={video.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-3 py-2 bg-red-600 text-white text-center rounded text-sm"
                  >
                    Watch
                  </a>
                  <button
                    onClick={() => handleEditVideo(video)}
                    className="px-3 py-2 bg-blue-600 text-white rounded text-sm"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteVideo(video.id, video.title, video.collectionName)}
                    className="px-3 py-2 border border-red-300 text-red-600 rounded text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
    </div>
  );
}
