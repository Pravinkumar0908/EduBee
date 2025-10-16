// components/News.jsx
import React, { useState, useEffect } from 'react';
import { 
  collection,
  query,
  orderBy,
  onSnapshot,
  getDocs,
  doc,
  updateDoc,
  increment,
  where
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { 
  ArrowLeft,
  Search,
  Filter,
  Calendar,
  Clock,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  ExternalLink,
  TrendingUp,
  Award,
  BookOpen,
  GraduationCap,
  School,
  FileText,
  Users,
  Star,
  ChevronRight,
  X,
  Bell,
  Grid3X3,
  List,
  Loader
} from 'lucide-react';

const News = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('latest');
  const [bookmarkedNews, setBookmarkedNews] = useState(new Set());
  const [likedNews, setLikedNews] = useState(new Set());
  const [selectedNews, setSelectedNews] = useState(null);
  const [showAlert, setShowAlert] = useState(null);
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([
    { id: 'all', name: 'All News', count: 0, icon: FileText, color: 'blue' },
    { id: 'education', name: 'Education', count: 0, icon: GraduationCap, color: 'green' },
    { id: 'exams', name: 'Exam Updates', count: 0, icon: Award, color: 'purple' },
    { id: 'results', name: 'Results', count: 0, icon: TrendingUp, color: 'orange' },
    { id: 'admissions', name: 'Admissions', count: 0, icon: School, color: 'red' },
    { id: 'scholarships', name: 'Scholarships', count: 0, icon: BookOpen, color: 'yellow' },
    { id: 'jobs', name: 'Job Alerts', count: 0, icon: Users, color: 'indigo' }
  ]);

  // Fetch news from Firestore with real-time listener
  useEffect(() => {
    setLoading(true);
    
    // Create query for news collection
    const newsQuery = query(
      collection(db, 'news'),
      orderBy('publishedAt', 'desc')
    );

    // Set up real-time listener
    const unsubscribe = onSnapshot(
      newsQuery,
      (snapshot) => {
        const newsArray = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          publishedAt: doc.data().publishedAt?.toDate().toISOString() || new Date().toISOString(),
          tags: Array.isArray(doc.data().tags) ? doc.data().tags : []
        }));
        
        setNewsData(newsArray);
        updateCategoryCounts(newsArray);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching news:', error);
        setLoading(false);
        showAlertMessage('Failed to load news', 'error');
      }
    );

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  // Update category counts
  const updateCategoryCounts = (news) => {
    const counts = {};
    news.forEach(item => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });

    setCategories(prev => prev.map(cat => ({
      ...cat,
      count: cat.id === 'all' ? news.length : (counts[cat.id] || 0)
    })));
  };

  // Load bookmarks and likes from localStorage
  useEffect(() => {
    const savedBookmarks = localStorage.getItem('newsBookmarks');
    const savedLikes = localStorage.getItem('newsLikes');
    
    if (savedBookmarks) {
      setBookmarkedNews(new Set(JSON.parse(savedBookmarks)));
    }
    if (savedLikes) {
      setLikedNews(new Set(JSON.parse(savedLikes)));
    }
  }, []);

  // Save bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem('newsBookmarks', JSON.stringify([...bookmarkedNews]));
  }, [bookmarkedNews]);

  // Save likes to localStorage
  useEffect(() => {
    localStorage.setItem('newsLikes', JSON.stringify([...likedNews]));
  }, [likedNews]);

  // Helper functions
  const getColorClasses = (color) => {
    const colors = {
      blue: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 border-blue-200',
      green: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20 border-green-200',
      purple: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20 border-purple-200',
      orange: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20 border-orange-200',
      red: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 border-red-200',
      yellow: 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200',
      indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/20 border-indigo-200'
    };
    return colors[color] || colors.blue;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const showAlertMessage = (message, type = 'success') => {
    setShowAlert({ message, type });
    setTimeout(() => setShowAlert(null), 3000);
  };

  const handleBookmark = async (newsId) => {
    const newBookmarks = new Set(bookmarkedNews);
    if (newBookmarks.has(newsId)) {
      newBookmarks.delete(newsId);
      showAlertMessage('Removed from bookmarks');
    } else {
      newBookmarks.add(newsId);
      showAlertMessage('Added to bookmarks');
    }
    setBookmarkedNews(newBookmarks);
  };

  const handleLike = async (newsId) => {
    const newLikes = new Set(likedNews);
    const isLiked = newLikes.has(newsId);
    
    if (isLiked) {
      newLikes.delete(newsId);
    } else {
      newLikes.add(newsId);
    }
    setLikedNews(newLikes);

    // Update likes count in Firestore
    try {
      const newsRef = doc(db, 'news', newsId);
      await updateDoc(newsRef, {
        likes: increment(isLiked ? -1 : 1)
      });
    } catch (error) {
      console.error('Error updating likes:', error);
    }
  };

  const handleViewNews = async (news) => {
    setSelectedNews(news);
    
    // Update views count in Firestore
    try {
      const newsRef = doc(db, 'news', news.id);
      await updateDoc(newsRef, {
        views: increment(1)
      });
    } catch (error) {
      console.error('Error updating views:', error);
    }
  };

  const handleShare = async (news) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: news.title,
          text: news.summary,
          url: news.articleLink || window.location.href
        });
        showAlertMessage('Shared successfully!');
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(news.articleLink || window.location.href);
      showAlertMessage('Link copied to clipboard!');
    }
  };

  const filteredNews = newsData.filter(news => {
    const matchesSearch = news.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         news.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (news.summary && news.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = activeCategory === 'all' || news.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort news
  const sortedNews = [...filteredNews].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.publishedAt) - new Date(a.publishedAt);
      case 'popular':
        return (b.views || 0) - (a.views || 0);
      case 'trending':
        return (b.likes || 0) - (a.likes || 0);
      default:
        return 0;
    }
  });

  // News Card Component
  const NewsCard = ({ news, isGrid = true }) => {
    return (
      <div 
        onClick={() => handleViewNews(news)}
        className={`group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden cursor-pointer ${
          isGrid ? '' : 'flex space-x-4 p-4'
        }`}
      >
        {/* Image */}
        <div className={`relative ${
          isGrid ? 'h-48 w-full' : 'w-64 h-40 flex-shrink-0'
        } bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 overflow-hidden ${
          isGrid ? 'rounded-t-2xl' : 'rounded-xl'
        }`}>
          {news.image ? (
            <img 
              src={news.image} 
              alt={news.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <FileText className="w-16 h-16 text-gray-400" />
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-3 left-3 z-10 flex flex-col space-y-2">
            {news.featured && (
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-lg">
                <Star className="w-3 h-3" />
                <span>Featured</span>
              </div>
            )}
            {news.trending && (
              <div className="bg-red-600 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-lg">
                <TrendingUp className="w-3 h-3" />
                <span>Trending</span>
              </div>
            )}
          </div>
          
          {/* Actions */}
          <div className="absolute top-3 right-3 z-10 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleBookmark(news.id);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all shadow-lg ${
                bookmarkedNews.has(news.id)
                  ? 'bg-yellow-500 text-white'
                  : 'bg-white/80 hover:bg-white text-gray-700'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarkedNews.has(news.id) ? 'fill-current' : ''}`} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleShare(news);
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/80 hover:bg-white text-gray-700 backdrop-blur-sm transition-all shadow-lg"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
          
          {/* Category */}
          <div className="absolute bottom-3 left-3">
            <div className={`px-2 py-1 rounded-lg font-medium text-xs backdrop-blur-sm shadow-md ${getColorClasses(
              categories.find(c => c.id === news.category)?.color || 'blue'
            )}`}>
              {categories.find(c => c.id === news.category)?.name}
            </div>
          </div>
          
          {/* Read Time */}
          {news.readTime && (
            <div className="absolute bottom-3 right-3">
              <div className="bg-black/70 text-white px-2 py-1 rounded text-xs font-medium backdrop-blur-sm">
                {news.readTime}
              </div>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className={`${isGrid ? 'p-6' : 'flex-1'}`}>
          {/* Title and Meta */}
          <div className="mb-3">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
              {news.title}
            </h3>
            {news.subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-1">{news.subtitle}</p>
            )}
            
            <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{news.author}</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(news.publishedAt)}</span>
              </div>
            </div>
          </div>
          
          {/* Summary */}
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
            {news.summary || news.content}
          </p>
          
          {/* Tags */}
          {news.tags && news.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-2 mb-4">
              {news.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-full">
                  #{tag}
                </span>
              ))}
              {news.tags.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                  +{news.tags.length - 3}
                </span>
              )}
            </div>
          )}
          
          {/* Stats and Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600 dark:text-gray-400">{(news.views || 0).toLocaleString()}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleLike(news.id);
                }}
                className={`flex items-center space-x-1 transition-colors ${
                  likedNews.has(news.id) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${likedNews.has(news.id) ? 'fill-current' : ''}`} />
                <span>{(news.likes || 0) + (likedNews.has(news.id) ? 1 : 0)}</span>
              </button>
              <div className="flex items-center space-x-1 text-gray-500">
                <MessageCircle className="w-4 h-4" />
                <span>{news.comments || 0}</span>
              </div>
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleViewNews(news);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
            >
              <span>Read More</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // News Detail Modal
  const NewsDetailModal = ({ news, onClose }) => {
    if (!news) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto my-8">
          <div className="sticky top-0 bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between z-10">
            <div className="flex-1 pr-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{news.title}</h2>
              {news.subtitle && (
                <p className="text-gray-600 dark:text-gray-400 mt-1">{news.subtitle}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>By {news.author}</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(news.publishedAt)}</span>
              </div>
              {news.readTime && (
                <>
                  <span>•</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{news.readTime}</span>
                  </div>
                </>
              )}
              {news.location && (
                <>
                  <span>•</span>
                  <span>{news.location}</span>
                </>
              )}
            </div>
            
            {/* Image */}
            {news.image && (
              <div className="relative h-64 sm:h-96 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-xl overflow-hidden">
                <img 
                  src={news.image} 
                  alt={news.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
            
            {/* Content */}
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {news.content}
              </p>
            </div>

            {/* Source */}
            {news.source && (
              <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Source:</span> {news.source}
                </p>
              </div>
            )}

            {/* External Link */}
            {news.articleLink && (
              <a
                href={news.articleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
              >
                <span>Read Full Article</span>
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
            
            {/* Tags */}
            {news.tags && news.tags.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {news.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-sm rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleBookmark(news.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    bookmarkedNews.has(news.id)
                      ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                      : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${bookmarkedNews.has(news.id) ? 'fill-current' : ''}`} />
                  <span>{bookmarkedNews.has(news.id) ? 'Bookmarked' : 'Bookmark'}</span>
                </button>
                <button 
                  onClick={() => handleShare(news)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
              
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Eye className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">{(news.views || 0).toLocaleString()}</span>
                </div>
                <button
                  onClick={() => handleLike(news.id)}
                  className={`flex items-center space-x-1 transition-colors ${
                    likedNews.has(news.id) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedNews.has(news.id) ? 'fill-current' : ''}`} />
                  <span>{(news.likes || 0) + (likedNews.has(news.id) ? 1 : 0)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 overflow-x-hidden">
      {/* Alert */}
      {showAlert && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg animate-slide-in ${
          showAlert.type === 'error' 
            ? 'bg-red-100 text-red-800 border border-red-200' 
            : 'bg-green-100 text-green-800 border border-green-200'
        }`}>
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5" />
            <span className="font-medium">{showAlert.message}</span>
            <button onClick={() => setShowAlert(null)} className="ml-4">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 min-w-0 flex-1">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Education News
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Stay updated with latest educational updates</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* View Toggle */}
              <div className="hidden sm:flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search news, exams, results..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
            
            {/* Quick Filters */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 lg:pb-0">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap flex-shrink-0">Quick:</span>
              {['CBSE', 'JEE', 'NEET', 'Results'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSearchQuery(filter)}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-full text-sm transition-colors whitespace-nowrap flex-shrink-0"
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {categories.map((category) => {
            const IconComponent = category.icon;
            const isActive = activeCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 ${
                  isActive
                    ? `${getColorClasses(category.color)} border-current`
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
                }`}
              >
                <div className="text-center">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 rounded-xl flex items-center justify-center ${
                    isActive ? 'bg-current/20' : 'bg-gray-100 dark:bg-gray-700'
                  }`}>
                    <IconComponent className={`w-4 h-4 sm:w-5 sm:h-5 ${
                      isActive ? 'text-current' : 'text-gray-600 dark:text-gray-400'
                    }`} />
                  </div>
                  <div className={`font-semibold text-xs sm:text-sm mb-1 line-clamp-2 ${
                    isActive ? 'text-current' : 'text-gray-900 dark:text-white'
                  }`}>
                    {category.name}
                  </div>
                  <div className={`text-xs ${
                    isActive ? 'text-current opacity-80' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {category.count}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading latest news...</p>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {sortedNews.length} News Articles
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {activeCategory !== 'all' && `in ${categories.find(c => c.id === activeCategory)?.name}`}
                </p>
              </div>
            </div>

            {/* News Grid/List */}
            <div className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6'
                : 'space-y-4 sm:space-y-6'
            }>
              {sortedNews.map((news) => (
                <NewsCard key={news.id} news={news} isGrid={viewMode === 'grid'} />
              ))}
            </div>

            {/* Empty State */}
            {sortedNews.length === 0 && (
              <div className="text-center py-12">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No news found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 px-4">
                  Try adjusting your search terms or filters
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* News Detail Modal */}
      {selectedNews && (
        <NewsDetailModal 
          news={selectedNews} 
          onClose={() => setSelectedNews(null)} 
        />
      )}
    </div>
  );
};

export default News;
