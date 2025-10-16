'use client'
import { useState, useEffect, useRef } from 'react';
import {
  collection, getDocs, query, where, onSnapshot,
  doc, updateDoc, increment, arrayUnion, arrayRemove, getDoc
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Play, Pause, Volume2, VolumeX, Maximize2, Minimize2,
  ArrowLeft, Search, Filter, Clock, Users, Star, BookOpen,
  X, Eye, FileText, Loader2, ChevronLeft, ChevronRight,
  RotateCcw, RotateCw, Settings, Home, BookMarked,
  ThumbsUp, Share2
} from 'lucide-react';

export default function WorkingVideoPlayer({
  selectedSubject,
  selectedBookData,
  onBackToSubjects,
  selectedVideo: propSelectedVideo,
  onVideoSelect
}) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(propSelectedVideo);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // ✅ NEW: Like States
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);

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
  const [isBuffering, setIsBuffering] = useState(false);
  const [showSkipOverlay, setShowSkipOverlay] = useState(false);
  const [skipDirection, setSkipDirection] = useState('forward');
  const [isMobile, setIsMobile] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    class: 'all',
    difficulty: 'all'
  });

  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const updateIntervalRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading && selectedSubject && selectedBookData) {
      fetchSubjectVideos();
    }
  }, [authLoading, selectedSubject, selectedBookData]);

  // ✅ NEW: Check if user liked the current video
  useEffect(() => {
    if (selectedVideo && user) {
      checkIfLiked();
    }
  }, [selectedVideo, user]);

  const getDisplayTitle = () => {
    if (selectedBookData?.bookInfo) {
      const { bookName, bookPart, totalParts } = selectedBookData.bookInfo;
      if (bookPart && totalParts > 1) {
        return `${bookName} - ${bookPart}`;
      }
      return bookName;
    }
    return selectedSubject;
  };

  // ✅ NEW: Check if current user has liked this video
  const checkIfLiked = async () => {
    if (!selectedVideo || !user) return;

    try {
      const collectionName = selectedBookData?.filterCriteria?.collectionName || 'videos';
      const videoRef = doc(db, collectionName, selectedVideo.id);
      const videoDoc = await getDoc(videoRef);

      if (videoDoc.exists()) {
        const videoData = videoDoc.data();
        const likedBy = videoData.likedBy || [];
        setIsLiked(likedBy.includes(user.uid));
        setLikeCount(videoData.likes || 0);
      }
    } catch (error) {
      console.error('❌ Error checking like status:', error);
    }
  };

  // ✅ NEW: Handle Like/Unlike
  const handleLike = async () => {
    if (!user) {
      alert('Please login to like videos');
      return;
    }

    if (!selectedVideo) return;

    setIsLiking(true);

    try {
      const collectionName = selectedBookData?.filterCriteria?.collectionName || 'videos';
      const videoRef = doc(db, collectionName, selectedVideo.id);

      if (isLiked) {
        // Unlike
        await updateDoc(videoRef, {
          likes: increment(-1),
          likedBy: arrayRemove(user.uid)
        });
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
        console.log('👎 Video unliked');
      } else {
        // Like
        await updateDoc(videoRef, {
          likes: increment(1),
          likedBy: arrayUnion(user.uid)
        });
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
        console.log('👍 Video liked');
      }

      // Update local videos array
      setVideos(prevVideos => prevVideos.map(v =>
        v.id === selectedVideo.id
          ? { ...v, likes: isLiked ? (v.likes || 1) - 1 : (v.likes || 0) + 1 }
          : v
      ));

      setFilteredVideos(prevVideos => prevVideos.map(v =>
        v.id === selectedVideo.id
          ? { ...v, likes: isLiked ? (v.likes || 1) - 1 : (v.likes || 0) + 1 }
          : v
      ));

    } catch (error) {
      console.error('❌ Error liking video:', error);
      alert('Failed to like video. Please try again.');
    } finally {
      setIsLiking(false);
    }
  };

  const fetchSubjectVideos = async () => {
    try {
      setLoading(true);

      const collectionName = selectedBookData?.filterCriteria?.collectionName || 'videos';
      console.log(`📁 Fetching from collection: ${collectionName}`);

      const videosRef = collection(db, collectionName);

      const q = query(
        videosRef,
        where('status', '==', 'published'),
        where('isActive', '==', true),
        where('subject', '==', selectedSubject)
      );

      const unsubscribe = onSnapshot(q,
        (snapshot) => {
          let videosData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          if (selectedBookData?.filterCriteria) {
            const { bookName, bookPart } = selectedBookData.filterCriteria;

            console.log('🔍 Applying filter:', { bookName, bookPart });

            videosData = videosData.filter(video => {
              if (bookName !== null) {
                if (video.bookName !== bookName) {
                  return false;
                }

                if (bookPart !== null) {
                  return video.bookPart === bookPart;
                }

                return true;
              }

              return !video.bookName;
            });
          }

          videosData.sort((a, b) => {
            if (!a.createdAt && !b.createdAt) return 0;
            if (!a.createdAt) return 1;
            if (!b.createdAt) return -1;

            return a.createdAt.seconds - b.createdAt.seconds;
          });

          console.log(`📹 Filtered ${videosData.length} videos for ${getDisplayTitle()}`);

          setVideos(videosData);
          setFilteredVideos(videosData);
          setLoading(false);
        },
        (error) => {
          console.error('❌ Error fetching videos:', error);
          fetchSubjectVideosSimple();
        }
      );

      return () => unsubscribe();

    } catch (error) {
      console.error('❌ Error setting up videos listener:', error);
      fetchSubjectVideosSimple();
    }
  };

  const fetchSubjectVideosSimple = async () => {
    try {
      const collectionName = selectedBookData?.filterCriteria?.collectionName || 'videos';
      const videosRef = collection(db, collectionName);
      const snapshot = await getDocs(videosRef);

      let videosData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(video =>
          video.status === 'published' &&
          video.isActive &&
          video.subject === selectedSubject
        );

      if (selectedBookData?.filterCriteria) {
        const { bookName, bookPart } = selectedBookData.filterCriteria;

        videosData = videosData.filter(video => {
          if (bookName !== null) {
            if (video.bookName !== bookName) {
              return false;
            }

            if (bookPart !== null) {
              return video.bookPart === bookPart;
            }

            return true;
          }

          return !video.bookName;
        });
      }

      videosData.sort((a, b) => {
        if (!a.createdAt && !b.createdAt) return 0;
        if (!a.createdAt) return 1;
        if (!b.createdAt) return -1;

        return a.createdAt.seconds - b.createdAt.seconds;
      });

      setVideos(videosData);
      setFilteredVideos(videosData);
    } catch (error) {
      console.error('❌ Fallback fetch failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = videos;

    if (filters.search) {
      filtered = filtered.filter(video =>
        video.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
        video.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
        video.chapter?.toLowerCase().includes(filters.search.toLowerCase()) ||
        video.bookName?.toLowerCase().includes(filters.search.toLowerCase()) ||
        video.bookPart?.toLowerCase().includes(filters.search.toLowerCase()) ||
        video.tags?.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }

    if (filters.class !== 'all') {
      filtered = filtered.filter(video => video.class === filters.class);
    }

    if (filters.difficulty !== 'all') {
      filtered = filtered.filter(video => video.difficulty === filters.difficulty);
    }

    setFilteredVideos(filtered);
  }, [filters, videos]);

  const getYouTubeVideoId = (url) => {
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

  const initializePlayer = (videoId) => {
    if (!window.YT || !window.YT.Player) {
      setTimeout(() => initializePlayer(videoId), 100);
      return;
    }

    if (player) {
      player.destroy();
    }

    const newPlayer = new window.YT.Player('youtube-player', {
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
        autoplay: 0,
        mute: 0
      },
      events: {
        onReady: (event) => {
          setPlayerReady(true);
          setIsBuffering(false);
          setDuration(event.target.getDuration());
          setVolume(event.target.getVolume());

          updateIntervalRef.current = setInterval(() => {
            if (event.target && typeof event.target.getCurrentTime === 'function') {
              setCurrentTime(event.target.getCurrentTime());
              setDuration(event.target.getDuration());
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
              playNext();
              break;
            default:
              break;
          }
        },
        onError: (event) => {
          console.error('❌ YouTube player error:', event.data);
          setIsBuffering(false);
        }
      }
    });

    setPlayer(newPlayer);
  };

  const playVideo = async (video, index = null) => {
    setSelectedVideo(video);
    if (onVideoSelect) onVideoSelect(video);

    if (index !== null) setCurrentVideoIndex(index);
    else {
      const videoIndex = filteredVideos.findIndex(v => v.id === video.id);
      setCurrentVideoIndex(videoIndex);
    }

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(true);
    setPlayerReady(false);

    // Reset like state
    setIsLiked(false);
    setLikeCount(video.likes || 0);

    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    const videoId = getYouTubeVideoId(video.youtubeUrl);
    if (!videoId) {
      console.error('❌ Invalid YouTube URL:', video.youtubeUrl);
      setIsBuffering(false);
      return;
    }

    try {
      const collectionName = selectedBookData?.filterCriteria?.collectionName || 'videos';
      const videoRef = doc(db, collectionName, video.id);
      await updateDoc(videoRef, {
        views: increment(1),
        lastViewedAt: new Date()
      });
    } catch (error) {
      console.warn('⚠️ Failed to update view count:', error);
    }

    setTimeout(() => {
      initializePlayer(videoId);
    }, 100);
  };

  const playNext = () => {
    if (currentVideoIndex < filteredVideos.length - 1) {
      const nextIndex = currentVideoIndex + 1;
      playVideo(filteredVideos[nextIndex], nextIndex);
    }
  };

  const playPrevious = () => {
    if (currentVideoIndex > 0) {
      const prevIndex = currentVideoIndex - 1;
      playVideo(filteredVideos[prevIndex], prevIndex);
    }
  };

  const togglePlayPause = () => {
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
      console.error('❌ Error toggling play/pause:', error);
    }
  };

  const skipTime = (seconds) => {
    if (!player || !playerReady) return;

    try {
      const currentTime = player.getCurrentTime();
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      player.seekTo(newTime, true);

      setSkipDirection(seconds > 0 ? 'forward' : 'backward');
      setShowSkipOverlay(true);
      setTimeout(() => setShowSkipOverlay(false), 800);
    } catch (error) {
      console.error('❌ Error skipping time:', error);
    }
  };

  const toggleMute = () => {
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
      console.error('❌ Error toggling mute:', error);
    }
  };

  const setVideoVolume = (newVolume) => {
    if (!player || !playerReady) return;

    try {
      player.setVolume(newVolume);
      setVolume(newVolume);
      if (newVolume > 0 && isMuted) {
        player.unMute();
        setIsMuted(false);
      }
    } catch (error) {
      console.error('❌ Error setting volume:', error);
    }
  };

  const setPlaybackSpeed = (speed) => {
    if (!player || !playerReady) return;

    try {
      player.setPlaybackRate(speed);
      setPlaybackRate(speed);
      setShowPlaybackMenu(false);
    } catch (error) {
      console.error('❌ Error setting playback rate:', error);
    }
  };

  const toggleFullscreen = () => {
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
      console.error('❌ Error toggling fullscreen:', error);
    }
  };

  const seekToTime = (e) => {
    if (!player || !playerReady || !duration) return;

    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const percentage = (e.clientX - rect.left) / rect.width;
      const newTime = percentage * duration;

      player.seekTo(newTime, true);
      setCurrentTime(newTime);
    } catch (error) {
      console.error('❌ Error seeking:', error);
    }
  };

  const handleVolumeSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percentage = (e.clientX - rect.left) / rect.width;
    const newVolume = Math.max(0, Math.min(100, percentage * 100));

    setVideoVolume(newVolume);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const showVideoControls = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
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

  const getFilterOptions = () => {
    const classes = [...new Set(videos.map(v => v.class).filter(Boolean))];
    const difficulties = [...new Set(videos.map(v => v.difficulty).filter(Boolean))];

    return { classes, difficulties };
  };

  const { classes, difficulties } = getFilterOptions();

  const stats = {
    total: videos.length,
    totalViews: videos.reduce((sum, v) => sum + (v.views || 0), 0),
    avgDuration: videos.length > 0 ? Math.floor((videos.length * 45) / 60) : 0,
    instructors: new Set(videos.map(v => v.instructorName).filter(Boolean)).size
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading {getDisplayTitle()} videos...</p>
        </div>
      </div>
    );
  }

  if (!selectedVideo) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mb-12 mx-auto px-2 md:px-4 py-2">

          <div className="flex items-center justify-between mb-6 bg-gray-50 rounded-xl p-4 md:p-6">
            <div className="flex items-center space-x-2 md:space-x-4">
              <button
                onClick={onBackToSubjects}
                className="flex items-center space-x-1 md:space-x-2 text-gray-600 hover:text-blue-600 font-medium bg-white hover:bg-blue-50 px-2 md:px-4 py-2 rounded-lg transition-all text-sm md:text-base"
              >
                <Home className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden sm:inline">All Subjects</span>
                <span className="sm:hidden">Home</span>
              </button>
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />

              <div className="flex items-center space-x-2">
                <h1 className="text-sm md:text-base font-bold text-gray-900">{getDisplayTitle()}</h1>
                {selectedBookData?.bookInfo && selectedBookData.bookInfo.bookPart && (
                  <div className="flex items-center space-x-1 text-xs text-gray-600 bg-indigo-100 px-2 py-1 rounded-full">
                    <BookMarked className="w-3 h-3" />
                    <span>{selectedBookData.bookInfo.bookPart}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl p-4 md:p-6">
              <div className="flex items-center space-x-2 md:space-x-3">
                <BookOpen className="w-6 h-6 md:w-8 md:h-8" />
                <div>
                  <p className="text-xl md:text-2xl font-bold">{stats.total}</p>
                  <p className="text-blue-100 text-xs md:text-sm">Videos</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl p-4 md:p-6">
              <div className="flex items-center space-x-2 md:space-x-3">
                <Eye className="w-6 h-6 md:w-8 md:h-8" />
                <div>
                  <p className="text-xl md:text-2xl font-bold">{stats.totalViews.toLocaleString()}</p>
                  <p className="text-green-100 text-xs md:text-sm">Views</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl p-4 md:p-6">
              <div className="flex items-center space-x-2 md:space-x-3">
                <Clock className="w-6 h-6 md:w-8 md:h-8" />
                <div>
                  <p className="text-xl md:text-2xl font-bold">{stats.avgDuration}h</p>
                  <p className="text-purple-100 text-xs md:text-sm">Content</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl p-4 md:p-6">
              <div className="flex items-center space-x-2 md:space-x-3">
                <Users className="w-6 h-6 md:w-8 md:h-8" />
                <div>
                  <p className="text-xl md:text-2xl font-bold">{stats.instructors}</p>
                  <p className="text-orange-100 text-xs md:text-sm">Instructors</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200 p-4 md:p-6 mb-6 md:mb-8">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">

              <div className="relative flex-1">
                <Search className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
                <input
                  type="text"
                  placeholder={`Search ${getDisplayTitle()} videos...`}
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                />
              </div>

              <div className="flex items-center space-x-2 md:space-x-3">
                <Filter className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
                <select
                  value={filters.class}
                  onChange={(e) => setFilters(prev => ({ ...prev, class: e.target.value }))}
                  className="px-2 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">All Classes</option>
                  {classes.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>

                <select
                  value={filters.difficulty}
                  onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                  className="px-2 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">All Levels</option>
                  {difficulties.map(difficulty => (
                    <option key={difficulty} value={difficulty}>{difficulty}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {filteredVideos.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-gray-50 rounded-xl">
                <BookOpen className="w-16 h-16 md:w-20 md:h-20 text-gray-300 mx-auto mb-6" />
                <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-3">
                  No videos found for {getDisplayTitle()}
                </h3>
                <p className="text-sm md:text-base text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredVideos.map((video, index) => (
                <div key={video.id} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all group">

                  <div className="relative">
                    <img
                      src={video.thumbnail || `https://img.youtube.com/vi/${getYouTubeVideoId(video.youtubeUrl)}/maxresdefault.jpg`}
                      alt={video.title}
                      className="w-full h-40 md:h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=225&fit=crop';
                      }}
                    />

                    <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => playVideo(video, index)}
                        className="w-14 h-14 md:w-20 md:h-20 bg-white bg-opacity-95 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all transform hover:scale-110 shadow-xl"
                      >
                        <Play className="w-7 h-7 md:w-10 md:h-10 text-blue-600 ml-1" />
                      </button>
                    </div>

                    {video.estimatedDuration && (
                      <div className="absolute bottom-2 md:bottom-3 right-2 md:right-3 px-2 md:px-3 py-1 bg-black bg-opacity-80 text-white text-xs md:text-sm rounded-full font-medium">
                        {video.estimatedDuration}
                      </div>
                    )}

                    {video.difficulty && (
                      <div className={`absolute top-2 md:top-3 left-2 md:left-3 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-semibold shadow-lg ${video.difficulty === 'Beginner' ? 'bg-green-500 text-white' :
                          video.difficulty === 'Intermediate' ? 'bg-yellow-500 text-white' :
                            'bg-red-500 text-white'
                        }`}>
                        {video.difficulty}
                      </div>
                    )}

                    {video.bookPart && (
                      <div className="absolute top-2 md:top-3 right-2 md:right-3 px-2 py-1 bg-indigo-600 text-white text-xs rounded-full font-semibold flex items-center gap-1">
                        <BookMarked className="w-3 h-3" />
                        <span>{video.bookPart}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 md:p-6">
                    <div className="flex items-center justify-between mb-2 md:mb-3">
                      <span className="bg-blue-100 text-blue-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-semibold">
                        {video.class}
                      </span>
                      <span className="text-gray-500 text-xs md:text-sm">{video.subject}</span>
                    </div>

                    <h3 className="font-bold text-gray-900 mb-2 md:mb-3 line-clamp-2 text-base md:text-lg">
                      {video.title}
                    </h3>

                    <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 line-clamp-2">
                      {video.description}
                    </p>

                    {video.bookName && (
                      <div className="mb-3 md:mb-4">
                        <div className="flex items-center space-x-2 text-xs md:text-sm text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
                          <BookMarked className="w-3 h-3" />
                          <span className="font-medium">{video.bookName}</span>
                          {video.bookPart && <span className="text-indigo-600">- {video.bookPart}</span>}
                        </div>
                      </div>
                    )}

                    {video.chapter && (
                      <div className="mb-3 md:mb-4">
                        <div className="flex items-center space-x-2 text-xs md:text-sm text-gray-500">
                          <BookOpen className="w-3 h-3 md:w-4 md:h-4" />
                          <span>{video.chapter}</span>
                        </div>
                      </div>
                    )}

                    {/* ✅ NEW: Video Stats with Likes */}
                    <div className="flex items-center justify-between text-xs md:text-sm text-gray-500 mb-3 md:mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3 md:w-4 md:h-4" />
                          <span>{(video.views || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-red-500">
                          <ThumbsUp className="w-3 h-3 md:w-4 md:h-4 fill-current" />
                          <span>{(video.likes || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-3 md:mb-4">
                      <div className="flex items-center space-x-2 md:space-x-3">
                        <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs md:text-sm font-bold">
                          {(video.instructorName || 'T').charAt(0)}
                        </div>
                        <span className="text-gray-700 text-xs md:text-sm font-medium">{video.instructorName || 'Teacher'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => playVideo(video, index)}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 md:py-3 px-4 rounded-xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2 text-sm md:text-base"
                    >
                      <Play className="w-4 h-4 md:w-5 md:h-5" />
                      <span>Watch Now</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // Video Player View
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mb-12 mx-auto px-2 md:px-4 py-2">

        <div className="flex items-center space-x-2 md:space-x-3 mb-4 md:mb-6 overflow-x-auto">
          <button
            onClick={onBackToSubjects}
            className="flex items-center text-gray-600 hover:text-blue-600 font-medium bg-gray-100 hover:bg-blue-50 px-2 md:px-3 py-1.5 md:py-2 rounded-lg transition-all text-xs md:text-sm whitespace-nowrap"
          >
            <Home className="w-3 h-3 md:w-4 md:h-4 mr-1" />
            <span className="hidden sm:inline">All Subjects</span>
            <span className="sm:hidden">Home</span>
          </button>

          <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-gray-400 flex-shrink-0" />

          <button
            onClick={() => {
              setSelectedVideo(null);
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
            }}
            className="flex items-center text-gray-600 hover:text-blue-600 font-medium bg-gray-100 hover:bg-blue-50 px-2 md:px-3 py-1.5 md:py-2 rounded-lg transition-all text-xs md:text-sm whitespace-nowrap"
          >
            <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 mr-1" />
            <span>{getDisplayTitle()}</span>
          </button>
        </div>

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
                <div
                  id="youtube-player"
                  className="absolute inset-0 w-full h-full z-0"
                />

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
                  <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent transition-opacity duration-300 z-40 ${showControls ? 'opacity-100' : 'opacity-0'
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
                                    className={`w-full text-left px-2 py-1 text-[10px] hover:bg-white/20 transition-all ${playbackRate === speed ? 'text-blue-400 font-semibold' : 'text-white'
                                      }`}
                                  >
                                    {speed}x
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
            <div className="flex items-center justify-between mt-2 mb-6 pb-6 border-b-2 border-gray-100">
              <div className="flex items-center space-x-4 md:space-x-6">
                <button
                  onClick={handleLike}
                  disabled={isLiking || !user}
                  className={`flex items-center space-x-2 md:space-x-3 px-2 md:px-6 py-2 md:py-3 rounded-xl font-semibold transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${isLiked
                      ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                >
                  {isLiking ? (
                    <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" />
                  ) : (
                    <ThumbsUp className={`w-5 h-5 md:w-6 md:h-6 ${isLiked ? 'fill-current' : ''}`} />
                  )}
                  <span className="text-sm md:text-base">{isLiked ? '' : ''}</span>
                  <span className="text-sm md:text-base font-bold">{likeCount.toLocaleString()}</span>
                </button>

                <div className="flex items-center space-x-2 text-gray-600">
                  <Eye className="w-5 h-5 md:w-6 md:h-6" />
                  <span className="font-semibold text-sm md:text-base">{(selectedVideo.views || 0).toLocaleString()} views</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: selectedVideo.title,
                      text: selectedVideo.description,
                      url: selectedVideo.youtubeUrl
                    });
                  }
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all"
              >
                <Share2 className="w-5 h-5" />
                <span className="hidden md:inline">Share</span>
              </button>
            </div>
            {/* ✅ Video Details with Like Button */}
            <div className="bg-white rounded-xl md:rounded-2xl shadow-lg border-2 border-gray-200 p-4 md:p-8 mt-4 md:mt-8">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div className="flex items-center space-x-2 md:space-x-4 flex-wrap gap-2">
                  <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-bold">
                    {selectedVideo.subject}
                  </span>
                  <span className="bg-gray-100 text-gray-800 px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold">{selectedVideo.class}</span>
                  {selectedVideo.bookPart && (
                    <span className="bg-indigo-100 text-indigo-800 px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-semibold flex items-center gap-1">
                      <BookMarked className="w-3 h-3" />
                      {selectedVideo.bookPart}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2 bg-gray-100 rounded-xl p-1">
                  <span className="text-xs md:text-sm font-medium text-gray-600 px-2 md:px-3 py-1">
                    {currentVideoIndex + 1} / {filteredVideos.length}
                  </span>
                </div>
              </div>

              <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-3 md:mb-4">
                {selectedVideo.title}
              </h1>

              <p className="text-gray-600 text-sm md:text-lg mb-4 md:mb-8 leading-relaxed">
                {selectedVideo.description}
              </p>

              {/* ✅ NEW: Like Button Section */}


              {selectedVideo.bookName && (
                <div className="mb-4 md:mb-6 p-3 md:p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                  <div className="flex items-center space-x-2 md:space-x-3">
                    <BookMarked className="w-4 h-4 md:w-5 md:h-5 text-indigo-600" />
                    <div>
                      <p className="text-xs md:text-sm font-semibold text-indigo-900">Book</p>
                      <p className="text-indigo-800 text-sm md:text-base">
                        {selectedVideo.bookName}
                        {selectedVideo.bookPart && ` - ${selectedVideo.bookPart}`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {selectedVideo.chapter && (
                <div className="mb-4 md:mb-6 p-3 md:p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center space-x-2 md:space-x-3">
                    <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
                    <div>
                      <p className="text-xs md:text-sm font-semibold text-blue-900">Chapter</p>
                      <p className="text-blue-800 text-sm md:text-base">{selectedVideo.chapter}</p>
                    </div>
                  </div>
                </div>
              )}

              {isMobile && (
                <div className="flex items-center justify-between mb-6 gap-2">
                  <button
                    onClick={playPrevious}
                    disabled={currentVideoIndex === 0}
                    className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 px-4 py-3 rounded-xl font-medium transition-all"
                  >
                    <ChevronLeft className="w-2 h-2" />
                    <span>Pre</span>
                  </button>

                  <button
                    onClick={playNext}
                    disabled={currentVideoIndex === filteredVideos.length - 1}
                    className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 px-4 py-3 rounded-xl font-medium transition-all"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Desktop Only */}
          <div className="hidden lg:block lg:col-span-1 space-y-6">

            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Instructor</h3>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {(selectedVideo.instructorName || 'T').charAt(0)}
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
                    <span>Views:</span>
                  </span>
                  <span className="font-bold text-lg text-blue-600">{(selectedVideo.views || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 flex items-center space-x-2">
                    <ThumbsUp className="w-4 h-4 fill-current text-red-500" />
                    <span>Likes:</span>
                  </span>
                  <span className="font-bold text-lg text-red-600">{likeCount.toLocaleString()}</span>
                </div>
                {selectedVideo.estimatedDuration && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Duration:</span>
                    </span>
                    <span className="font-semibold">{selectedVideo.estimatedDuration}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-2">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Navigation</h3>
              <div className="flex items-center justify-between">
                <button
                  onClick={playPrevious}
                  disabled={currentVideoIndex === 0}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 px-2 py-2 rounded-xl font-medium transition-all"
                >
                  <ChevronLeft className="w-3 h-3" />
                  <span>Pre</span>
                </button>

                <span className="text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                  {currentVideoIndex + 1} / {filteredVideos.length}
                </span>

                <button
                  onClick={playNext}
                  disabled={currentVideoIndex === filteredVideos.length - 1}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 px-4 py-2 rounded-xl font-medium transition-all"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 px-4 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Take Notes</span>
                </button>

                <a
                  href={selectedVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  <span>Open YouTube</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
