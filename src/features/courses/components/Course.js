'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  BookOpen, Clock, Users, Play, Pause, ChevronRight, 
  GraduationCap, ArrowLeft, Volume2, VolumeX, Award,
  Maximize2, Minimize2, RotateCw, RotateCcw, Loader2, 
  CheckCircle2, Circle, List, Star, TrendingUp, Target,
  BookMarked, Video, FileText, Download, Share2, Heart,
  Filter, Search, X, Menu, ChevronDown, Lock, Unlock
} from 'lucide-react';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userClass, setUserClass] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [allLessons, setAllLessons] = useState([]);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [completedLessons, setCompletedLessons] = useState(new Set());
  const [favorites, setFavorites] = useState(new Set());

  // YouTube Player States
  const [player, setPlayer] = useState(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const containerRef = useRef(null);
  const updateIntervalRef = useRef(null);

  // Load YouTube API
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

  // Get current user and their class
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Fetch user's class from Firestore
        try {
          const userDoc = await getDocs(
            query(collection(db, 'users'), where('uid', '==', currentUser.uid))
          );
          if (!userDoc.empty) {
            const userData = userDoc.docs[0].data();
            setUserClass(userData.class); // e.g., "Class 10", "Class 12"
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setUserClass(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (userClass) {
      fetchFilteredCourses();
    }
  }, [userClass]);

  const fetchFilteredCourses = async () => {
    setLoading(true);
    try {
      const coursesCol = collection(db, 'courses');
      let q;
      
      if (userClass) {
        // Filter courses by user's class
        q = query(coursesCol, where('targetClass', '==', userClass));
      } else {
        q = coursesCol;
      }

      const snapshot = await getDocs(q);
      const allCourses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(allCourses);
      setFilteredCourses(allCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  // Search and Filter
  useEffect(() => {
    let filtered = courses;

    if (searchQuery) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    setFilteredCourses(filtered);
  }, [searchQuery, selectedCategory, courses]);

  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) return match[1];
    }
    return null;
  };

  const initializePlayer = (videoId) => {
    if (!window.YT || !window.YT.Player) {
      setTimeout(() => initializePlayer(videoId), 100);
      return;
    }

    if (player) {
      try {
        player.destroy();
      } catch (error) {
        console.error('Error destroying player:', error);
      }
    }

    setIsBuffering(true);

    try {
      const newPlayer = new window.YT.Player('youtube-player-iframe', {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          fs: 0,
          playsinline: 1
        },
        events: {
          onReady: (event) => {
            setPlayerReady(true);
            setIsBuffering(false);
            setPlayer(event.target);
            setDuration(event.target.getDuration());
            event.target.playVideo();
            
            updateIntervalRef.current = setInterval(() => {
              if (event.target && typeof event.target.getCurrentTime === 'function') {
                try {
                  setCurrentTime(event.target.getCurrentTime());
                  setDuration(event.target.getDuration());
                } catch (error) {
                  console.error('Error updating time:', error);
                }
              }
            }, 1000);
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setIsBuffering(false);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === window.YT.PlayerState.BUFFERING) {
              setIsBuffering(true);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              setIsPlaying(false);
              markLessonComplete(currentLessonIndex);
              playNextVideo();
            }
          },
          onError: (event) => {
            console.error('YouTube player error:', event.data);
            setIsBuffering(false);
          }
        }
      });
    } catch (error) {
      console.error('Error initializing player:', error);
      setIsBuffering(false);
    }
  };

  const togglePlayPause = () => {
    if (!player || !playerReady) return;
    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        player.playVideo();
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  const skipTime = (seconds) => {
    if (!player || !playerReady) return;
    try {
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      player.seekTo(newTime, true);
    } catch (error) {
      console.error('Error skipping:', error);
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
      console.error('Error toggling mute:', error);
    }
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        container.requestFullscreen().then(() => setIsFullscreen(true));
      } else {
        document.exitFullscreen().then(() => setIsFullscreen(false));
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  };

  const seekToTime = (e) => {
    if (!player || !playerReady || !duration) return;
    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const percentage = (e.clientX - rect.left) / rect.width;
      const newTime = percentage * duration;
      player.seekTo(newTime, true);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const markLessonComplete = (index) => {
    setCompletedLessons(prev => new Set([...prev, index]));
  };

  const toggleFavorite = (courseId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(courseId)) {
        newFavorites.delete(courseId);
      } else {
        newFavorites.add(courseId);
      }
      return newFavorites;
    });
  };

  const openCourse = (course) => {
    setSelectedCourse(course);
    setSelectedVideo(null);
    
    const lessons = [];
    course.modules?.forEach(module => {
      module.lessons?.forEach(lesson => {
        lessons.push({
          ...lesson,
          moduleName: module.title
        });
      });
    });
    setAllLessons(lessons);
  };

  const selectLessonByIndex = (index) => {
    if (index < 0 || index >= allLessons.length) return;
    
    const lesson = allLessons[index];
    const youtubeUrl = lesson.content || lesson.youtubeUrl;
    
    if (!youtubeUrl) {
      alert('Video URL not available');
      return;
    }
    
    const videoId = getYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      alert('Invalid YouTube URL');
      return;
    }
    
    const videoData = {
      ...lesson,
      videoId: videoId,
      youtubeUrl: youtubeUrl,
      instructorName: selectedCourse.instructorName,
      courseName: selectedCourse.title
    };
    
    setSelectedVideo(videoData);
    setCurrentLessonIndex(index);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlayerReady(false);
    setIsBuffering(true);
    
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }
    
    setTimeout(() => {
      initializePlayer(videoId);
    }, 100);
  };

  const playNextVideo = () => {
    if (currentLessonIndex < allLessons.length - 1) {
      selectLessonByIndex(currentLessonIndex + 1);
    }
  };

  const playPreviousVideo = () => {
    if (currentLessonIndex > 0) {
      selectLessonByIndex(currentLessonIndex - 1);
    }
  };

  const handleBackFromVideo = () => {
    setSelectedVideo(null);
    setIsPlaying(false);
    setPlayerReady(false);
    
    if (player) {
      try {
        player.destroy();
        setPlayer(null);
      } catch (error) {
        console.error('Error destroying player:', error);
      }
    }
    
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }
  };

  const getProgressPercentage = () => {
    if (allLessons.length === 0) return 0;
    return Math.round((completedLessons.size / allLessons.length) * 100);
  };

  useEffect(() => {
    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
      if (player) {
        try {
          player.destroy();
        } catch (error) {
          console.error('Error destroying player:', error);
        }
      }
    };
  }, [player]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-pulse"></div>
          <Loader2 className="w-20 h-20 absolute top-0 left-0 animate-spin text-blue-600" />
        </div>
        <p className="mt-6 text-lg font-semibold text-gray-700 animate-pulse">Loading your courses...</p>
      </div>
    );
  }

  // VIDEO PLAYER VIEW
  if (selectedVideo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-[1900px] mx-auto p-4 lg:p-6">
          
          <div className="flex items-center justify-between mb-6 animate-fadeIn">
            <button
              onClick={handleBackFromVideo}
              className="flex items-center gap-2 text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Course
            </button>

            {/* Progress Badge */}
            <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-xl shadow-lg">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="font-bold text-gray-900">{getProgressPercentage()}% Complete</span>
              </div>
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${getProgressPercentage()}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Video Player - Left Side */}
            <div className="lg:col-span-2 space-y-6 animate-slideInLeft">
              <div 
                ref={containerRef}
                className="relative bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-800 transform transition-all duration-300 hover:shadow-blue-500/20"
                onMouseMove={() => setShowControls(true)}
              >
                <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                  <div
                    id="youtube-player-iframe"
                    className="absolute inset-0 w-full h-full"
                  />
                  
                  {isBuffering && (
                    <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-10">
                      <Loader2 className="w-16 h-16 animate-spin text-blue-500 mb-4" />
                      <p className="text-white text-sm font-medium">Loading video...</p>
                    </div>
                  )}

                  {/* Custom Controls */}
                  {playerReady && (
                    <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent transition-all duration-300 z-30 ${
                      showControls ? 'opacity-100' : 'opacity-0 hover:opacity-100'
                    }`}>
                      
                      <div className="px-6 pb-2">
                        <div 
                          className="w-full h-2 bg-white/20 rounded-full cursor-pointer group relative"
                          onClick={seekToTime}
                        >
                          <div 
                            className="h-full bg-gradient-to-r from-red-600 to-red-500 rounded-full transition-all group-hover:h-2.5 relative"
                            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                          >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-6 pb-4">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => skipTime(-10)}
                            className="text-white hover:text-red-400 p-2 hover:bg-white/10 rounded-lg transition-all transform hover:scale-110"
                          >
                            <RotateCcw className="w-6 h-6" />
                          </button>

                          <button
                            onClick={togglePlayPause}
                            className="text-white hover:text-red-400 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all transform hover:scale-110"
                          >
                            {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                          </button>

                          <button
                            onClick={() => skipTime(10)}
                            className="text-white hover:text-red-400 p-2 hover:bg-white/10 rounded-lg transition-all transform hover:scale-110"
                          >
                            <RotateCw className="w-6 h-6" />
                          </button>

                          <div className="text-white text-sm font-bold bg-black/60 px-4 py-2 rounded-lg ml-3 backdrop-blur-sm">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <button
                            onClick={toggleMute}
                            className="text-white hover:text-red-400 p-2 hover:bg-white/10 rounded-lg transition-all transform hover:scale-110"
                          >
                            {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                          </button>

                          <button
                            onClick={toggleFullscreen}
                            className="text-white hover:text-red-400 p-2 hover:bg-white/10 rounded-lg transition-all transform hover:scale-110"
                          >
                            {isFullscreen ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Video Info Card */}
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">{selectedVideo.title}</h1>
                    {selectedVideo.description && (
                      <p className="text-gray-600 text-base leading-relaxed">{selectedVideo.description}</p>
                    )}
                  </div>
                  <button className="ml-4 p-3 bg-gray-50 hover:bg-red-50 rounded-full transition-all transform hover:scale-110">
                    <Heart className="w-6 h-6 text-gray-400 hover:text-red-500" />
                  </button>
                </div>
                
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                      {selectedVideo.instructorName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-lg">{selectedVideo.instructorName}</p>
                      <p className="text-gray-500 text-sm">{selectedVideo.courseName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-purple-50 px-5 py-3 rounded-xl border border-blue-100">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span className="font-bold text-gray-900">{selectedVideo.duration} min</span>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex items-center gap-4 mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={playPreviousVideo}
                    disabled={currentLessonIndex === 0}
                    className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 disabled:from-gray-50 disabled:to-gray-50 disabled:text-gray-400 text-gray-800 font-bold py-4 rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed disabled:transform-none shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Previous Lesson
                  </button>
                  <button
                    onClick={playNextVideo}
                    disabled={currentLessonIndex === allLessons.length - 1}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed disabled:transform-none shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    Next Lesson
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Enhanced Playlist Sidebar */}
            <div className="lg:col-span-1 animate-slideInRight">
              <div className="bg-white rounded-2xl shadow-xl sticky top-4 max-h-[calc(100vh-2rem)] overflow-hidden flex flex-col border border-gray-100">
                <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <List className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg">Course Playlist</h3>
                    </div>
                    <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {allLessons.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{completedLessons.size} of {allLessons.length} completed</span>
                    <span className="text-blue-600 font-bold">{getProgressPercentage()}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
                      style={{ width: `${getProgressPercentage()}%` }}
                    />
                  </div>
                </div>
                
                <div className="overflow-y-auto flex-1 custom-scrollbar">
                  {allLessons.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {allLessons.map((lesson, index) => {
                        const isCompleted = completedLessons.has(index);
                        const isCurrent = index === currentLessonIndex;
                        
                        return (
                          <div
                            key={index}
                            onClick={() => selectLessonByIndex(index)}
                            className={`p-4 cursor-pointer transition-all duration-200 ${
                              isCurrent
                                ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-600'
                                : 'hover:bg-gray-50 border-l-4 border-transparent'
                            } ${isCompleted && !isCurrent ? 'bg-green-50/30' : ''}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {isCurrent ? (
                                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg animate-pulse">
                                    <Play className="w-5 h-5 text-white" />
                                  </div>
                                ) : isCompleted ? (
                                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                                    <Circle className="w-6 h-6 text-gray-300" />
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <p className={`font-bold text-sm line-clamp-2 ${
                                    isCurrent ? 'text-blue-600' : 'text-gray-900'
                                  }`}>
                                    {index + 1}. {lesson.title}
                                  </p>
                                  {lesson.isFree && (
                                    <Unlock className="w-4 h-4 text-green-600 flex-shrink-0" />
                                  )}
                                </div>
                                <div className="flex items-center gap-3 mt-2">
                                  <span className="flex items-center gap-1 text-xs text-gray-500">
                                    <Clock className="w-3 h-3" />
                                    {lesson.duration} min
                                  </span>
                                  {isCompleted && !isCurrent && (
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                      Completed
                                    </span>
                                  )}
                                  {isCurrent && (
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium animate-pulse">
                                      Playing
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-12 text-center text-gray-500">
                      <BookOpen className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">No lessons found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // COURSE LIST VIEW - Enhanced with animations
  if (!selectedCourse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-40 right-20 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl animate-float-delayed"></div>
          <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-pink-200/30 rounded-full blur-3xl animate-float"></div>
        </div>

        <div className="max-w-7xl px-4 mx-auto relative z-10">
          
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fadeIn">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300 animate-bounce-slow">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 mb-4 animate-gradient">
              Explore Your Courses
            </h1>
            <p className="text-gray-600 text-lg mb-2">Start your learning journey today with {userClass || 'personalized'} content</p>
            {userClass && (
              <div className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-lg mt-4 animate-slideUp">
                <Target className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-gray-900">Your Class: {userClass}</span>
              </div>
            )}
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100 animate-slideUp">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900 font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-all"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold px-8 py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
              >
                <Filter className="w-5 h-5" />
                Filters
                <ChevronDown className={`w-5 h-5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200 animate-slideDown">
                <div className="flex flex-wrap gap-3">
                  {['all', 'Mathematics', 'Science', 'English', 'Hindi', 'Social Science'].map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 ${
                        selectedCategory === category
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Course Grid */}
          {filteredCourses.length === 0 ? (
            <div className="text-center py-20 animate-fadeIn">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full mb-6">
                <BookOpen className="w-12 h-12 text-gray-300" />
              </div>
              <h3 className="text-2xl font-bold text-gray-600 mb-2">No courses found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course, index) => (
                <div
                  key={course.id}
                  onClick={() => openCourse(course)}
                  className="group cursor-pointer bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-300 transform hover:-translate-y-2 animate-fadeInUp"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative h-52 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
                    {course.thumbnail ? (
                      <img 
                        src={course.thumbnail} 
                        alt={course.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                        <BookOpen className="w-20 h-20 text-white opacity-80" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Play className="w-16 h-16 text-white transform scale-0 group-hover:scale-100 transition-transform duration-300" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(course.id);
                      }}
                      className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all transform hover:scale-110 z-10"
                    >
                      <Heart className={`w-5 h-5 ${favorites.has(course.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'} transition-colors`} />
                    </button>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                        {course.category || 'General'}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-bold text-gray-700">{course.rating || '4.8'}</span>
                      </div>
                    </div>

                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {course.title}
                    </h2>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                      {course.shortDescription || 'Explore this comprehensive course and enhance your knowledge.'}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm mb-5 pb-5 border-b border-gray-100">
                      <span className="flex items-center gap-2 text-gray-600">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {course.instructorName?.charAt(0) || 'T'}
                        </div>
                        <span className="font-medium">{course.instructorName || 'Expert Teacher'}</span>
                      </span>
                      <span className="flex items-center gap-1 font-bold text-purple-600">
                        <BookMarked className="w-4 h-4" />
                        {course.totalModules || 0} Modules
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Video className="w-4 h-4" />
                        <span>{course.totalLessons || 0} Lessons</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{course.duration || '12'} Hours</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{course.students || '1.2k'}</span>
                      </div>
                    </div>

                    <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 rounded-xl transition-all transform group-hover:scale-105 shadow-md hover:shadow-xl flex items-center justify-center gap-2">
                      <span>Start Learning</span>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // COURSE DETAIL VIEW - Enhanced Overview
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        
        <button 
          onClick={() => setSelectedCourse(null)} 
          className="mb-8 flex items-center gap-3 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 animate-slideInLeft"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Courses
        </button>

        {/* Course Overview Header */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-8 animate-fadeIn">
          <div className="relative h-80 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
            {selectedCourse.thumbnail && (
              <img 
                src={selectedCourse.thumbnail} 
                alt={selectedCourse.title}
                className="w-full h-full object-cover opacity-30"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <div className="max-w-4xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold">
                    {selectedCourse.category || 'Course'}
                  </span>
                  <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
                    <Star className="w-4 h-4 fill-yellow-400" />
                    {selectedCourse.rating || '4.8'} Rating
                  </span>
                </div>
                <h1 className="text-5xl font-extrabold text-white mb-4 leading-tight">{selectedCourse.title}</h1>
                <p className="text-white/90 text-lg mb-6 leading-relaxed">{selectedCourse.shortDescription}</p>
                <div className="flex items-center gap-6 text-white">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span className="font-medium">{selectedCourse.instructorName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookMarked className="w-5 h-5" />
                    <span className="font-medium">{selectedCourse.totalModules || 0} Modules</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-medium">{selectedCourse.duration || '12'} Hours</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-4 gap-px bg-gray-200">
            <div className="bg-white p-6 text-center">
              <Video className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold text-gray-900">{selectedCourse.totalLessons || allLessons.length}</p>
              <p className="text-sm text-gray-600">Total Lessons</p>
            </div>
            <div className="bg-white p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <p className="text-2xl font-bold text-gray-900">{selectedCourse.duration || '12'}h</p>
              <p className="text-sm text-gray-600">Duration</p>
            </div>
            <div className="bg-white p-6 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <p className="text-2xl font-bold text-gray-900">{selectedCourse.students || '1,234'}</p>
              <p className="text-sm text-gray-600">Students</p>
            </div>
            <div className="bg-white p-6 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
              <p className="text-2xl font-bold text-gray-900">Certificate</p>
              <p className="text-sm text-gray-600">On Completion</p>
            </div>
          </div>
        </div>

        {/* Course Modules */}
        <div className="space-y-6">
          {selectedCourse.modules?.map((module, i) => (
            <div 
              key={i} 
              className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 animate-slideInUp"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{module.lessons?.length || 0} lessons in this module</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-bold text-gray-900">{module.duration || '2'} hours</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <div className="space-y-3">
                  {module.lessons?.map((lesson, idx) => (
                    <div
                      key={lesson.id}
                      onClick={() => selectLessonByIndex(allLessons.findIndex(l => l.id === lesson.id))}
                      className="group flex items-center gap-4 p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 cursor-pointer border-2 border-transparent hover:border-blue-200 transition-all transform hover:scale-[1.02] hover:shadow-md"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all">
                        <Play className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
                          Lesson {idx + 1}: {lesson.title}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {lesson.duration} min
                          </span>
                          {lesson.isFree && (
                            <span className="flex items-center gap-1 text-green-600 font-medium">
                              <Unlock className="w-4 h-4" />
                              Free Preview
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-2 transition-all" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
