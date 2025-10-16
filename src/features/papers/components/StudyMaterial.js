'use client'
import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { collection, getDocs, doc, updateDoc, increment, setDoc, getDoc, query, where } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowLeft, BookOpen, Star, Eye, FileText, Video,
  Headphones, Image, Search, User, Target, Sparkles,
  Play, Pause, Volume2, VolumeX, Loader2, FileImage,
  FileVideo, X, RotateCcw, RotateCw, Maximize2, Minimize2,
  Filter, ChevronLeft, ChevronRight, Settings
} from 'lucide-react';

// ✅ Memoized Material Card Component
const MaterialCard = memo(({ material, onVideoPlay, onPreview, getYouTubeVideoId }) => {
  const TypeIcon = useMemo(() => {
    const icons = {
      notes: FileText,
      videos: Video,
      images: Image,
      practice: Target,
      audio: Headphones
    };
    return icons[material.type] || FileText;
  }, [material.type]);

  const isVideo = material.materialType === 'video';

  const handleClick = useCallback(() => {
    if (isVideo) {
      onVideoPlay(material);
    } else {
      onPreview(material);
    }
  }, [isVideo, material, onVideoPlay, onPreview]);

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden group">
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 overflow-hidden">
        <img
          src={material.thumbnail || (isVideo && material.youtubeUrl ? `https://img.youtube.com/vi/${getYouTubeVideoId(material.youtubeUrl)}/mqdefault.jpg` : 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=300&fit=crop')}
          alt={material.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=300&fit=crop';
          }}
        />

        {material.featured && (
          <div className="absolute top-3 left-3 z-10">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
              <Sparkles className="w-3 h-3" />
              <span>Featured</span>
            </div>
          </div>
        )}

        <div className="absolute bottom-4 left-4">
          <div className="w-12 h-12 bg-white/90 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <TypeIcon className={`w-6 h-6 ${isVideo ? 'text-red-600' : material.type === 'notes' ? 'text-blue-600' : material.type === 'images' ? 'text-yellow-600' : 'text-purple-600'}`} />
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleClick}
            className={`w-16 h-16 ${isVideo ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} rounded-full flex items-center justify-center transition-all transform hover:scale-110`}
          >
            {isVideo ? (
              <Play className="w-8 h-8 text-white ml-1" />
            ) : (
              <Eye className="w-8 h-8 text-white" />
            )}
          </button>
        </div>

        <div className="absolute bottom-4 right-4 text-white">
          <div className="flex items-center space-x-3 text-sm backdrop-blur-sm bg-black/40 rounded-lg px-2 py-1">
            <div className="flex items-center space-x-1">
              <Eye className="w-3 h-3" />
              <span className="text-xs">{((material.views || 0) / 1000).toFixed(1)}k</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
              {material.title}
            </h3>
            <p className="text-sm text-gray-600 truncate">{material.subtitle}</p>
          </div>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-semibold text-gray-700">{(material.rating || 0).toFixed(1)}</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {material.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <User className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600 truncate">
              {material.instructorName || material.author || 'Unknown'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {isVideo ? (
              <button
                onClick={handleClick}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-1"
              >
                <Play className="w-4 h-4" />
                <span>Watch</span>
              </button>
            ) : (
              <button
                onClick={handleClick}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-1"
              >
                <Eye className="w-4 h-4" />
                <span>View</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

MaterialCard.displayName = 'MaterialCard';

// ✅ Memoized Category Button
const CategoryButton = memo(({ category, isActive, onClick, getColorClasses }) => {
  const IconComponent = category.icon;
  
  return (
    <button
      onClick={() => onClick(category.id)}
      className={`flex-shrink-0 p-4 rounded-xl border-2 transition-all duration-200 min-w-[160px] ${
        isActive
          ? `${getColorClasses(category.color)} border-current shadow-lg`
          : 'bg-white border-gray-200 hover:border-blue-300'
      }`}
    >
      <div className="text-center">
        <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center ${
          isActive ? 'bg-current/20' : 'bg-gray-100'
        }`}>
          <IconComponent className={`w-6 h-6 ${isActive ? 'text-current' : 'text-gray-600'}`} />
        </div>
        <div className={`font-semibold text-sm mb-1 ${isActive ? 'text-current' : 'text-gray-900'}`}>
          {category.name}
        </div>
        <div className={`text-xs ${isActive ? 'text-current opacity-80' : 'text-gray-500'}`}>
          {category.count}
        </div>
      </div>
    </button>
  );
});

CategoryButton.displayName = 'CategoryButton';

const CompleteStudyMaterialsFixed = ({ onBack }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [materials, setMaterials] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [currentView, setCurrentView] = useState('materials');
  const [showFilters, setShowFilters] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // YouTube Player States
  const [player, setPlayer] = useState(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showPlaybackMenu, setShowPlaybackMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [videoQuality, setVideoQuality] = useState('auto');
  const [availableQualities, setAvailableQualities] = useState([]);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showSkipOverlay, setShowSkipOverlay] = useState(false);
  const [skipDirection, setSkipDirection] = useState('forward');

  const [watchStartTime, setWatchStartTime] = useState(null);
  const [totalWatchTime, setTotalWatchTime] = useState(0);
  const [lastSaveTime, setLastSaveTime] = useState(0);
  const [videoSessionId, setVideoSessionId] = useState(null);
  const [isVideoCompleted, setIsVideoCompleted] = useState(false);

  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const updateIntervalRef = useRef(null);
  const watchTimeIntervalRef = useRef(null);
  const sliderRef = useRef(null);

  // ✅ Memoized Helper Functions
  const getYouTubeVideoId = useCallback((url) => {
    if (!url) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
      /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }, []);

  const getColorClasses = useCallback((color) => {
    const colors = {
      blue: 'text-blue-600 bg-blue-50 border-blue-200',
      green: 'text-green-600 bg-green-50 border-green-200',
      red: 'text-red-600 bg-red-50 border-red-200',
      purple: 'text-purple-600 bg-purple-50 border-purple-200',
      yellow: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      orange: 'text-orange-600 bg-orange-50 border-orange-200'
    };
    return colors[color] || colors.blue;
  }, []);

  const formatTime = useCallback((time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  const getQualityLabel = useCallback((quality) => {
    const labels = {
      'highres': '4K',
      'hd1080': '1080p',
      'hd720': '720p',
      'large': '480p',
      'medium': '360p',
      'small': '240p',
      'tiny': '144p',
      'auto': 'Auto'
    };
    return labels[quality] || quality;
  }, []);

  // ✅ Memoized Categories with Counts
  const categories = useMemo(() => {
    const notesCount = materials.filter(m => m.type === 'notes').length;
    const videosCount = videos.length;
    const diagramsCount = materials.filter(m => m.type === 'images').length;
    const testsCount = materials.filter(m => m.type === 'practice').length;
    const totalCount = notesCount + videosCount + diagramsCount + testsCount;

    return [
      { id: 'all', name: 'All Materials', icon: BookOpen, count: totalCount, color: 'blue' },
      { id: 'notes', name: 'Study Notes', icon: FileText, count: notesCount, color: 'green' },
      { id: 'videos', name: 'Video Lectures', icon: Video, count: videosCount, color: 'red' },
      { id: 'images', name: 'Diagrams', icon: Image, count: diagramsCount, color: 'yellow' },
      { id: 'practice', name: 'Practice Tests', icon: Target, count: testsCount, color: 'purple' },
      { id: 'audio', name: 'Audio Books', icon: Headphones, count: 0, color: 'orange' }
    ];
  }, [materials, videos]);

  // ✅ Memoized All Materials
  const allMaterials = useMemo(() => [...materials, ...videos], [materials, videos]);

  // ✅ Memoized Filtered Materials
  const filteredMaterials = useMemo(() => {
    return allMaterials.filter(material => {
      const matchesSearch =
        material.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        material.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        material.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'all' || material.type === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [allMaterials, searchQuery, selectedCategory]);

  // ✅ Memoized Sorted Materials
  const sortedMaterials = useMemo(() => {
    return [...filteredMaterials].sort((a, b) => {
      return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    });
  }, [filteredMaterials]);

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    const handleResize = () => checkMobile();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // YouTube API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        console.log('✅ YouTube API loaded');
      };
    }
  }, []);

  // ✅ Fetch User Data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('uid', '==', currentUser.uid));
          const userSnapshot = await getDocs(q);

          if (!userSnapshot.empty) {
            const studentDoc = userSnapshot.docs[0];
            const studentData = { id: studentDoc.id, ...studentDoc.data() };
            setUserData(studentData);
          }
        } catch (error) {
          console.error('❌ Error fetching student:', error);
        }
      }

      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Optimized Fetch Materials
  const fetchMaterialsAndVideos = useCallback(async () => {
    if (!userData) return;

    try {
      setLoading(true);
      
      const studentClass = userData.class;
      const studentStream = userData.stream;
      const isHigherClass = studentClass === '11th Grade' || studentClass === '12th Grade';

      // Fetch videos from class collections
      const allVideosData = [];
      const classCollections = [
        'class_6', 'class_7', 'class_8', 'class_9', 'class_10',
        'class_11', 'class_12'
      ];

      // Use Promise.allSettled for better performance
      const videoPromises = classCollections.map(async (collectionName) => {
        try {
          const videosRef = collection(db, collectionName);
          const videosSnapshot = await getDocs(videosRef);
          
          return videosSnapshot.docs.map(doc => ({
            id: doc.id,
            collectionName: collectionName,
            ...doc.data(),
            type: 'videos',
            materialType: 'video'
          }));
        } catch (error) {
          console.warn(`⚠️ Could not fetch from ${collectionName}:`, error);
          return [];
        }
      });

      const videoResults = await Promise.allSettled(videoPromises);
      videoResults.forEach(result => {
        if (result.status === 'fulfilled') {
          allVideosData.push(...result.value);
        }
      });

      // Filter videos
      const filteredVideos = allVideosData.filter(video => {
        if (video.status !== 'published' || !video.isActive) return false;
        if (video.class !== studentClass) return false;
        if (isHigherClass && studentStream && video.stream !== studentStream) return false;
        return true;
      });

      setVideos(filteredVideos);

      // Fetch notes and papers in parallel
      const [notesSnapshot, papersSnapshot] = await Promise.all([
        getDocs(collection(db, 'notes')),
        getDocs(collection(db, 'papers'))
      ]);

      const notesData = notesSnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          type: 'notes',
          materialType: 'document'
        }))
        .filter(note => {
          if (note.status !== 'published') return false;
          if (note.class !== studentClass) return false;
          if (isHigherClass && studentStream && note.stream && note.stream !== studentStream) return false;
          return true;
        });

      const papersData = papersSnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          type: 'practice',
          materialType: 'test'
        }))
        .filter(paper => {
          if (paper.status !== 'published') return false;
          if (paper.class !== studentClass) return false;
          if (isHigherClass && studentStream && paper.stream && paper.stream !== studentStream) return false;
          return true;
        });

      setMaterials([...notesData, ...papersData]);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error fetching materials:', error);
      setLoading(false);
    }
  }, [userData]);

  useEffect(() => {
    if (!authLoading && userData) {
      fetchMaterialsAndVideos();
    }
  }, [authLoading, userData, fetchMaterialsAndVideos]);

  // ✅ Watch time tracking
  const saveWatchTimeToFirebase = useCallback(async () => {
    if (!user || !selectedVideo || totalWatchTime <= lastSaveTime || !userData) return;

    try {
      const watchTimeToSave = totalWatchTime - lastSaveTime;
      
      const userDocRef = doc(db, 'users', userData.id);

      await updateDoc(userDocRef, {
        'videoStats.totalWatchTime': increment(watchTimeToSave),
        'videoStats.lastWatchedAt': new Date().toISOString(),
        'studyStats.totalStudyHours': increment(watchTimeToSave / 3600)
      });

      const videoWatchRef = doc(db, 'users', userData.id, 'videoHistory', selectedVideo.id);
      const videoWatchSnap = await getDoc(videoWatchRef);

      if (videoWatchSnap.exists()) {
        await updateDoc(videoWatchRef, {
          watchTime: increment(watchTimeToSave),
          lastWatchedAt: new Date().toISOString(),
          watchCount: increment(1),
          progress: Math.round((currentTime / duration) * 100)
        });
      } else {
        await setDoc(videoWatchRef, {
          videoId: selectedVideo.id,
          videoTitle: selectedVideo.title,
          subject: selectedVideo.subject,
          class: selectedVideo.class,
          watchTime: watchTimeToSave,
          firstWatchedAt: new Date().toISOString(),
          lastWatchedAt: new Date().toISOString(),
          watchCount: 1,
          progress: Math.round((currentTime / duration) * 100),
          completed: false
        });
      }

      if (!videoSessionId || videoSessionId !== selectedVideo.id) {
        const videoCollectionName = selectedVideo.collectionName || 'videos';
        const videoRef = doc(db, videoCollectionName, selectedVideo.id);
        await updateDoc(videoRef, {
          views: increment(1),
          lastViewedAt: new Date()
        });
        setVideoSessionId(selectedVideo.id);
      }

      setLastSaveTime(totalWatchTime);

    } catch (error) {
      console.error('🔒 Silent save error:', error);
    }
  }, [user, selectedVideo, totalWatchTime, lastSaveTime, userData, currentTime, duration, videoSessionId]);

  const markVideoAsCompleted = useCallback(async () => {
    if (!user || !selectedVideo || !duration || isVideoCompleted) return;

    const progressPercentage = (currentTime / duration) * 100;

    if (progressPercentage >= 90) {
      try {
        const videoWatchRef = doc(db, 'users', userData.id, 'videoHistory', selectedVideo.id);
        await updateDoc(videoWatchRef, {
          completed: true,
          completedAt: new Date().toISOString(),
          progress: 100
        });

        const userDocRef = doc(db, 'users', userData.id);
        await updateDoc(userDocRef, {
          'videoStats.videosCompleted': increment(1)
        });

        setIsVideoCompleted(true);
      } catch (error) {
        console.error('🔒 Silent completion error:', error);
      }
    }
  }, [user, selectedVideo, duration, isVideoCompleted, userData, currentTime]);

  useEffect(() => {
    if (isPlaying && user && selectedVideo) {
      const saveInterval = setInterval(async () => {
        await saveWatchTimeToFirebase();
      }, 10000);

      return () => clearInterval(saveInterval);
    }
  }, [isPlaying, user, selectedVideo, saveWatchTimeToFirebase]);

  useEffect(() => {
    if (isPlaying) {
      if (!watchStartTime) {
        setWatchStartTime(Date.now());
      }

      watchTimeIntervalRef.current = setInterval(() => {
        setTotalWatchTime(prev => prev + 1);
      }, 1000);
    } else {
      if (watchTimeIntervalRef.current) {
        clearInterval(watchTimeIntervalRef.current);
      }
      
      if (totalWatchTime > lastSaveTime) {
        saveWatchTimeToFirebase();
      }
    }

    return () => {
      if (watchTimeIntervalRef.current) {
        clearInterval(watchTimeIntervalRef.current);
      }
    };
  }, [isPlaying, watchStartTime, totalWatchTime, lastSaveTime, saveWatchTimeToFirebase]);

  // ✅ Player Functions
  const initializePlayer = useCallback((videoId) => {
    if (!window.YT || !window.YT.Player) {
      setTimeout(() => initializePlayer(videoId), 100);
      return;
    }

    if (player) {
      player.destroy();
    }

    const newPlayer = new window.YT.Player('youtube-player-materials', {
      height: '100%',
      width: '100%',
      videoId: videoId,
      playerVars: {
        controls: 0,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        fs: 0,
        disablekb: 1,
        autoplay: 1,
        mute: 0
      },
      events: {
        onReady: (event) => {
          setPlayerReady(true);
          setIsBuffering(false);
          setDuration(event.target.getDuration());
          setVolume(event.target.getVolume());

          const qualities = event.target.getAvailableQualityLevels();
          setAvailableQualities(qualities);

          updateIntervalRef.current = setInterval(() => {
            if (event.target && typeof event.target.getCurrentTime === 'function') {
              const newCurrentTime = event.target.getCurrentTime();
              setCurrentTime(newCurrentTime);
              setDuration(event.target.getDuration());

              if (newCurrentTime / event.target.getDuration() >= 0.9) {
                markVideoAsCompleted();
              }
            }
          }, 1000);
        },
        onStateChange: (event) => {
          const state = event.data;

          switch (state) {
            case window.YT.PlayerState.PLAYING:
              setIsPlaying(true);
              setIsBuffering(false);
              break;
            case window.YT.PlayerState.PAUSED:
              setIsPlaying(false);
              setIsBuffering(false);
              break;
            case window.YT.PlayerState.BUFFERING:
              setIsBuffering(true);
              break;
            case window.YT.PlayerState.ENDED:
              setIsPlaying(false);
              saveWatchTimeToFirebase();
              markVideoAsCompleted();
              break;
            default:
              break;
          }
        },
        onError: (event) => {
          console.error('YouTube player error:', event.data);
          setIsBuffering(false);
        }
      }
    });

    setPlayer(newPlayer);
  }, [player, markVideoAsCompleted, saveWatchTimeToFirebase]);

  const togglePlayPause = useCallback(() => {
    if (!player || !playerReady) return;
    try {
      if (isPlaying) {
        player.pauseVideo();
        setIsPlaying(false);
      } else {
        player.playVideo();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  }, [player, playerReady, isPlaying]);

  const skipTime = useCallback((seconds) => {
    if (!player || !playerReady) return;
    try {
      const currentTime = player.getCurrentTime();
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      player.seekTo(newTime, true);
      setSkipDirection(seconds > 0 ? 'forward' : 'backward');
      setShowSkipOverlay(true);
      setTimeout(() => setShowSkipOverlay(false), 800);
    } catch (error) {
      console.error('Error skipping time:', error);
    }
  }, [player, playerReady, duration]);

  const toggleMute = useCallback(() => {
    if (!player || !playerReady) return;
    try {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch (error) {
      console.error('Error toggling mute:', error);
    }
  }, [player, playerReady, isMuted]);

  const setVideoVolume = useCallback((newVolume) => {
    if (!player || !playerReady) return;
    try {
      player.setVolume(newVolume);
      setVolume(newVolume);
      if (newVolume > 0 && isMuted) {
        player.unMute();
        setIsMuted(false);
      }
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  }, [player, playerReady, isMuted]);

  const setPlaybackSpeed = useCallback((speed) => {
    if (!player || !playerReady) return;
    try {
      player.setPlaybackRate(speed);
      setPlaybackRate(speed);
      setShowPlaybackMenu(false);
    } catch (error) {
      console.error('Error setting playback rate:', error);
    }
  }, [player, playerReady]);

  const changeQuality = useCallback((quality) => {
    if (!player || !playerReady) return;
    try {
      player.setPlaybackQuality(quality);
      setVideoQuality(quality);
      setShowQualityMenu(false);
    } catch (error) {
      console.error('Error changing quality:', error);
    }
  }, [player, playerReady]);

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        container.requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(console.error);
      } else {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(console.error);
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  }, []);

  const seekToTime = useCallback((e) => {
    if (!player || !playerReady || !duration) return;
    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const percentage = (e.clientX - rect.left) / rect.width;
      const newTime = percentage * duration;
      player.seekTo(newTime, true);
      setCurrentTime(newTime);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  }, [player, playerReady, duration]);

  const handleVolumeSeek = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percentage = (e.clientX - rect.left) / rect.width;
    const newVolume = Math.max(0, Math.min(100, percentage * 100));
    setVideoVolume(newVolume);
  }, [setVideoVolume]);

  const showVideoControls = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  }, [isPlaying]);

  const scrollSlider = useCallback((direction) => {
    if (sliderRef.current) {
      const scrollAmount = 300;
      sliderRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  }, []);

  const handleVideoPlay = useCallback((video) => {
    setSelectedVideo(video);
    setCurrentView('videoPlayer');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(true);
    setPlayerReady(false);
    
    setWatchStartTime(null);
    setTotalWatchTime(0);
    setLastSaveTime(0);
    setVideoSessionId(null);
    setIsVideoCompleted(false);

    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    if (watchTimeIntervalRef.current) {
      clearInterval(watchTimeIntervalRef.current);
    }

    const videoId = getYouTubeVideoId(video.youtubeUrl);
    if (!videoId) {
      console.error('Invalid YouTube URL:', video.youtubeUrl);
      setIsBuffering(false);
      return;
    }

    setTimeout(() => {
      initializePlayer(videoId);
    }, 100);
  }, [getYouTubeVideoId, initializePlayer]);

  const handleBackFromVideo = useCallback(async () => {
    if (totalWatchTime > lastSaveTime) {
      await saveWatchTimeToFirebase();
    }

    setSelectedVideo(null);
    setCurrentView('materials');
    setIsPlaying(false);

    if (player && typeof player.destroy === 'function') {
      try {
        player.destroy();
        setPlayer(null);
        setPlayerReady(false);
      } catch (error) {
        console.error('Error destroying player:', error);
      }
    }

    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    if (watchTimeIntervalRef.current) {
      clearInterval(watchTimeIntervalRef.current);
    }

    setWatchStartTime(null);
    setTotalWatchTime(0);
    setLastSaveTime(0);
    setVideoSessionId(null);
    setIsVideoCompleted(false);
  }, [totalWatchTime, lastSaveTime, saveWatchTimeToFirebase, player]);

  // ✅ Cleanup
  useEffect(() => {
    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (watchTimeIntervalRef.current) {
        clearInterval(watchTimeIntervalRef.current);
      }
      if (player && typeof player.destroy === 'function') {
        try {
          player.destroy();
        } catch (error) {
          console.error('Error destroying player:', error);
        }
      }
    };
  }, [player]);

  // ✅ Preview Modal Component
  const PreviewModal = useCallback(({ item, onClose }) => {
    if (!item) return null;
    
    const getFileTypeIcon = (fileType) => {
      switch (fileType) {
        case 'pdf':
          return FileText;
        case 'image':
          return FileImage;
        case 'video':
          return FileVideo;
        case 'test':
          return Target;
        default:
          return FileText;
      }
    };

    const FileTypeIcon = getFileTypeIcon(item.fileType);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-100 flex items-center justify-center z-50 p-2">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileTypeIcon className="w-6 h-6 text-blue-600" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                  <p className="text-gray-600">{item.subtitle}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[70vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-64 object-cover rounded-lg"
                  loading="lazy"
                />
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Description</h4>
                <p className="text-gray-600 mb-4">{item.description}</p>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subject:</span>
                    <span className="font-medium">{item.subject}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Class:</span>
                    <span className="font-medium">{item.class}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Author:</span>
                    <span className="font-medium">{item.author || item.instructorName}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">Preview</h4>
              <p className="text-gray-600 leading-relaxed">{item.preview}</p>
            </div>

            {item.tags && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-900 mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }, []);

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading materials...</p>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  if (currentView === 'videoPlayer' && selectedVideo) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-9xl mx-auto px-2 py-2">
          <button
            onClick={handleBackFromVideo}
            className="flex items-center text-gray-700 hover:text-blue-600 font-semibold mb-4 md:mb-6 bg-gray-100 hover:bg-blue-50 px-3 md:px-4 py-2 rounded-xl transition-all text-sm md:text-base"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 mr-2" />
            Back to Materials
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-8">
            <div className="lg:col-span-3">
              <div
                ref={containerRef}
                className="relative bg-black rounded-xl md:rounded-2xl overflow-hidden shadow-2xl border-2 md:border-4 border-gray-200"
                onMouseMove={showVideoControls}
                onTouchStart={showVideoControls}
                onMouseLeave={() => setShowControls(true)}
              >
                <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
                  <div id="youtube-player-materials" className="absolute inset-0 w-full h-full z-0"></div>

                  {isBuffering && (
                    <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                      <div className="text-center text-white">
                        <Loader2 className="w-8 h-8 md:w-12 md:h-12 animate-spin mx-auto mb-3 md:mb-4" />
                        <p className="text-sm md:text-lg font-medium">Loading video...</p>
                      </div>
                    </div>
                  )}

                  {showSkipOverlay && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                      <div className="bg-black bg-opacity-75 text-white px-3 md:px-6 py-1.5 md:py-3 rounded-full flex items-center space-x-1.5 md:space-x-2">
                        {skipDirection === 'forward' ? (
                          <>
                            <RotateCw className="w-3 h-3 md:w-6 md:h-6" />
                            <span className="font-semibold text-xs md:text-base">+10s</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3 h-3 md:w-6 md:h-6" />
                            <span className="font-semibold text-xs md:text-base">-10s</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {playerReady && (
                    <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent transition-opacity duration-300 z-40 ${
                      showControls ? 'opacity-100' : 'opacity-0'
                    }`}>
                      
                      <div className="px-1 md:px-4 pb-0.5 md:pb-2">
                        <div 
                          className="w-full h-0.5 md:h-1 bg-white/30 rounded-full cursor-pointer"
                          onClick={seekToTime}
                        >
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-1 md:px-4 pb-1 md:pb-3">
                        
                        <div className="flex items-center space-x-0.5 md:space-x-2">
                          
                          <button
                            onClick={() => skipTime(-10)}
                            className="text-white hover:text-blue-400 p-0.5 md:p-1 hover:bg-white/20 rounded transition-all"
                          >
                            <RotateCcw className="w-3 h-3 md:w-5 md:h-5" />
                          </button>

                          <button
                            onClick={togglePlayPause}
                            className="text-white hover:text-blue-400 p-1 md:p-2 hover:bg-white/20 rounded-full transition-all"
                          >
                            {isPlaying ? (
                              <Pause className="w-4 h-4 md:w-6 md:h-6" />
                            ) : (
                              <Play className="w-4 h-4 md:w-6 md:h-6 ml-0.5" />
                            )}
                          </button>

                          <button
                            onClick={() => skipTime(10)}
                            className="text-white hover:text-blue-400 p-0.5 md:p-1 hover:bg-white/20 rounded transition-all"
                          >
                            <RotateCw className="w-3 h-3 md:w-5 md:h-5" />
                          </button>

                          <div className="text-white text-[10px] md:text-xs font-medium bg-black/50 px-1 md:px-2 py-0.5 rounded">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </div>
                        </div>

                        <div className="flex items-center space-x-0.5 md:space-x-2">
                          
                          {!isMobile && (
                            <div 
                              className="flex items-center space-x-1 group"
                              onMouseEnter={() => setShowVolumeSlider(true)}
                              onMouseLeave={() => setShowVolumeSlider(false)}
                            >
                              <button
                                onClick={toggleMute}
                                className="text-white hover:text-blue-400 p-1 hover:bg-white/20 rounded transition-all"
                              >
                                {isMuted || volume === 0 ? (
                                  <VolumeX className="w-4 h-4" />
                                ) : (
                                  <Volume2 className="w-4 h-4" />
                                )}
                              </button>
                              
                              <div className={`transition-all duration-300 ${showVolumeSlider ? 'w-12 opacity-100' : 'w-0 opacity-0'}`}>
                                <div 
                                  className="h-0.5 bg-white/30 rounded-full cursor-pointer"
                                  onClick={handleVolumeSeek}
                                >
                                  <div 
                                    className="h-full bg-white rounded-full"
                                    style={{ width: `${volume}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {!isMobile && (
                            <div className="relative">
                              <button
                                onClick={() => setShowPlaybackMenu(!showPlaybackMenu)}
                                className="text-white hover:text-blue-400 p-1 hover:bg-white/20 rounded transition-all flex items-center space-x-0.5"
                              >
                                <Settings className="w-3 h-3" />
                                <span className="text-[10px] font-medium">{playbackRate}x</span>
                              </button>

                              {showPlaybackMenu && (
                                <div className="absolute bottom-full right-0 mb-1 bg-black/95 backdrop-blur-lg border border-white/20 rounded-lg py-1 min-w-[50px] z-50">
                                  {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(speed => (
                                    <button
                                      key={speed}
                                      onClick={() => setPlaybackSpeed(speed)}
                                      className={`w-full text-left px-2 py-1 text-[10px] hover:bg-white/20 transition-all ${
                                        playbackRate === speed ? 'text-blue-400 font-semibold' : 'text-white'
                                      }`}
                                    >
                                      {speed}x
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {!isMobile && availableQualities.length > 0 && (
                            <div className="relative">
                              <button
                                onClick={() => setShowQualityMenu(!showQualityMenu)}
                                className="text-white hover:text-blue-400 p-1 hover:bg-white/20 rounded transition-all text-[10px] font-medium"
                              >
                                {getQualityLabel(videoQuality)}
                              </button>

                              {showQualityMenu && (
                                <div className="absolute bottom-full right-0 mb-1 bg-black/95 backdrop-blur-lg border border-white/20 rounded-lg py-1 min-w-[60px] z-50">
                                  <button
                                    onClick={() => changeQuality('auto')}
                                    className={`w-full text-left px-2 py-1 text-[10px] hover:bg-white/20 transition-all ${
                                      videoQuality === 'auto' ? 'text-blue-400 font-semibold' : 'text-white'
                                    }`}
                                  >
                                    Auto
                                  </button>
                                  {availableQualities.map(quality => (
                                    <button
                                      key={quality}
                                      onClick={() => changeQuality(quality)}
                                      className={`w-full text-left px-2 py-1 text-[10px] hover:bg-white/20 transition-all ${
                                        videoQuality === quality ? 'text-blue-400 font-semibold' : 'text-white'
                                      }`}
                                    >
                                      {getQualityLabel(quality)}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          <button
                            onClick={toggleFullscreen}
                            className="text-white hover:text-blue-400 p-0.5 md:p-1 hover:bg-white/20 rounded transition-all"
                          >
                            {isFullscreen ? (
                              <Minimize2 className="w-3 h-3 md:w-4 md:h-4" />
                            ) : (
                              <Maximize2 className="w-3 h-3 md:w-4 md:h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl md:rounded-2xl shadow-lg border-2 border-gray-200 p-4 md:p-8 mt-4 md:mt-8">
                <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-3 md:mb-4">
                  {selectedVideo.title}
                </h1>
                <p className="text-gray-600 text-sm md:text-lg mb-4 md:mb-6 leading-relaxed">
                  {selectedVideo.description}
                </p>
              </div>
            </div>

            <div className="hidden lg:block lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Instructor</h3>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {selectedVideo.instructorName ? selectedVideo.instructorName.charAt(0) : 'T'}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-lg">{selectedVideo.instructorName || 'Teacher'}</p>
                    <p className="text-gray-600">{selectedVideo.subject} Expert</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Video Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center space-x-2">
                      <Eye className="w-4 h-4" />
                      <span>Views</span>
                    </span>
                    <span className="font-bold text-lg text-blue-600">{(selectedVideo.views || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br mb-16 from-gray-50 via-white to-blue-50">
      {previewItem && (
        <PreviewModal
          item={previewItem}
          onClose={() => setPreviewItem(null)}
        />
      )}

      <div className="flex items-center justify-center py-6">
        <h1 className="text-3xl font-extrabold text-center">
          Study Material
        </h1>
      </div>

      {/* User Info Display */}
      <div className="max-w-7xl mx-auto px-2 mb-4">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Welcome back</p>
              <p className="text-xl font-bold">{userData.displayName}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">Your Class</p>
              <p className="text-lg font-bold">{userData.class}</p>
              {userData.stream && (
                <p className="text-sm opacity-90 mt-1">
                  {userData.stream}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 py-2">
        <div className="bg-white rounded-2xl p-1 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search materials, subjects, authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-2 py-3 border border-gray-300 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all"
          >
            <Filter className="w-5 h-5" />
            <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
          </button>

          <div className="text-sm text-gray-600 font-medium">
            {sortedMaterials.length} materials found
          </div>
        </div>

        {showFilters && (
          <div className="mb-6 relative">
            <button
              onClick={() => scrollSlider('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-100"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>

            <div
              ref={sliderRef}
              className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-12"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {categories.map(category => (
                <CategoryButton
                  key={category.id}
                  category={category}
                  isActive={selectedCategory === category.id}
                  onClick={setSelectedCategory}
                  getColorClasses={getColorClasses}
                />
              ))}
            </div>

            <button
              onClick={() => scrollSlider('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-100"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        )}

        {sortedMaterials.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No materials found</h3>
            <p className="text-gray-500">
              {selectedCategory !== 'all' 
                ? 'Try selecting a different category or adjusting your search.'
                : 'Materials for your class will appear here once teachers upload them.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedMaterials.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onVideoPlay={handleVideoPlay}
                onPreview={setPreviewItem}
                getYouTubeVideoId={getYouTubeVideoId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompleteStudyMaterialsFixed;
