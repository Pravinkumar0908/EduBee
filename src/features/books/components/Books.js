'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { BookOpen, Download, Search, Filter, X, RefreshCw, ChevronRight, User, Loader2 } from 'lucide-react';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    searchQuery: '',
  });
  const [selectedBook, setSelectedBook] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const BOOKSTORE_API_URL = 'https://bookstore-rust-iota.vercel.app/api';
  const BOOKSTORE_API_KEY = 'bks_ad22b4eb4a694aae92a68cb9621c4ef8';

  const getSubjects = (stream) => {
    const subjects = {
      'Science': ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Computer Science', 'English', 'Hindi'],
      'Commerce': ['Accountancy', 'Economics', 'Business Studies', 'Mathematics', 'English', 'Hindi'],
      'Arts': ['History', 'Geography', 'Political Science', 'Economics', 'English', 'Hindi'],
      'Agriculture': ['Agriculture Science', 'Animal Husbandry', 'Mathematics', 'English', 'Hindi'],
      'General': ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi']
    };
    return subjects[stream] || subjects['General'];
  };

  const parseClassLevel = (classStr) => {
    if (!classStr) return '6';
    const match = classStr.match(/\d+/);
    return match ? match[0] : '6';
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            const classLevel = parseClassLevel(userData.class);
            const cls = parseInt(classLevel);
            
            // Set stream based on class
            let stream = 'General';
            if (cls >= 11) {
              // For 11-12, check if user has stream data
              stream = userData.stream || 'Science';
            }
            
            setUserInfo({
              name: userData.displayName || userData.fullName || 'Student',
              classLevel: classLevel,
              stream: stream,
              email: userData.email,
              uid: userData.uid,
              city: userData.city || '',
            });

            console.log('✅ User loaded:', { classLevel, stream });
          }
        } catch (err) {
          console.error('❌ Error fetching user data:', err);
          setError('Failed to load user data');
        }
      } else {
        setError('Please login to view books');
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchUserBooks = async () => {
    if (!userInfo) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: '500',
        classLevel: userInfo.classLevel,
      });

      // Add stream for filtering
      if (userInfo.stream) {
        params.append('stream', userInfo.stream);
      }

      if (filters.category) {
        params.append('category', filters.category);
      }

      const url = `${BOOKSTORE_API_URL}/books?${params.toString()}`;

      console.log('🚀 Fetching books...');
      console.log('📍 URL:', url);
      console.log('👤 User:', userInfo);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-api-key': BOOKSTORE_API_KEY,
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      });

      console.log('📥 Status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Response:', result);

      if (result.success) {
        let filteredBooks = result.data || [];

        console.log(`📚 Books received: ${filteredBooks.length}`);

        // Client-side search
        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          filteredBooks = filteredBooks.filter(book =>
            book.title?.toLowerCase().includes(query) ||
            book.author?.toLowerCase().includes(query) ||
            book.category?.toLowerCase().includes(query) ||
            book.description?.toLowerCase().includes(query) ||
            book.subject?.toLowerCase().includes(query) ||
            book.chapters?.some(ch => ch?.toLowerCase().includes(query))
          );
          console.log(`🔍 After search: ${filteredBooks.length}`);
        }

        setBooks(filteredBooks);
      } else {
        throw new Error(result.error || 'Failed to fetch books');
      }
    } catch (err) {
      console.error('❌ Error:', err);
      setError(`Failed to load books: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo) {
      fetchUserBooks();
    }
  }, [userInfo, filters.category]);

  useEffect(() => {
    if (filters.searchQuery) {
      const timer = setTimeout(fetchUserBooks, 500);
      return () => clearTimeout(timer);
    } else if (userInfo) {
      fetchUserBooks();
    }
  }, [filters.searchQuery]);

  if (loading && !userInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-1">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-spin mx-auto mb-6 flex items-center justify-center">
            <div className="w-16 h-16 bg-white rounded-full"></div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Loading...</h2>
        </div>
      </div>
    );
  }

  if (error && !userInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-1">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Authentication Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br mb-12 from-indigo-50 via-purple-50 to-pink-50 p-1">
      <div className="bg-white/80 backdrop-blur-xl shadow-xl  top-0 z-40 border-b border-gray-200">
        <div className="max-w-[1600px] mx-auto px-1 py-2">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black text-gray-900">
                  My Books Library
                </h1>
                <p className="text-xs text-gray-600">
                  Class {userInfo?.classLevel} • {userInfo?.stream}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 px-4 py-2 rounded-xl">
              <User className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-bold text-gray-800">{userInfo?.name}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-1 py-2">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-1 mb-2 border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full px-2 py-2.5 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white font-medium text-gray-800"
              >
                <option value="">All Subjects</option>
                {getSubjects(userInfo?.stream).map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Search Books</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, author..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-medium"
                />
              </div>
            </div>
          </div>

          {(filters.category || filters.searchQuery) && (
            <button
              onClick={() => setFilters({ category: '', searchQuery: '' })}
              className="mt-3 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-sm font-bold transition flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Clear All Filters
            </button>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-4" />
            <p className="text-gray-700 text-lg font-bold">Loading Books...</p>
            <p className="text-gray-500 text-sm mt-2">
              Class {userInfo?.classLevel} - {userInfo?.stream}
            </p>
          </div>
        )}


        {!loading && !error && (
          <>


            {books.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-1">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-2 border border-gray-200"
                    onClick={() => { setSelectedBook(book); setShowModal(true); }}
                  >
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="w-full h-48 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center"
                      style={{ display: book.coverUrl ? 'none' : 'flex' }}
                    >
                      <BookOpen className="w-16 h-16 text-white" />
                    </div>

                    <div className="p-1 space-y-2">
                      <h3 className="font-bold text-sm text-gray-900 line-clamp-1 ">
                        {book.title}
                      </h3>

                      <p className="text-xs text-gray-600 truncate flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {book.author}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {book.category && (
                          <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded-lg">
                            {book.category}
                          </span>
                        )}
                        {book.chapters && book.chapters.length > 0 && (
                          <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-lg">
                            {book.chapters.length} Ch
                          </span>
                        )}
                      </div>

                      <button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-2 rounded-xl transition text-sm flex items-center justify-center gap-2">
                        View Details
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-2xl p-12 text-center border border-gray-200">
                <div className="text-7xl mb-6">📚</div>
                <p className="text-3xl font-bold text-gray-900 mb-3">
                  No Books Found
                </p>
                <p className="text-gray-600 text-lg mb-2">
                  No books available for:
                </p>
                <p className="text-gray-800 font-bold text-xl mb-6">
                  Class {userInfo?.classLevel} - {userInfo?.stream} Stream
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Books ko Bookstore-API me add karo with matching class & stream
                </p>
                <button
                  onClick={fetchUserBooks}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition flex items-center gap-2 mx-auto"
                >
                  <RefreshCw className="w-5 h-5" />
                  Refresh Books
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && selectedBook && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center mb-18 justify-center p-1"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-5 flex justify-between items-start z-10">
              <h2 className="text-2xl font-black text-white flex-1 pr-4">
                {selectedBook.title}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-white hover:bg-white/20 rounded-xl p-2 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {selectedBook.coverUrl && (
                <img
                  src={selectedBook.coverUrl}
                  alt={selectedBook.title}
                  className="w-full max-h-80 object-contain rounded-xl shadow-lg border border-gray-200"
                />
              )}

              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
                <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Author</p>
                <p className="text-lg font-black text-gray-900">{selectedBook.author}</p>
              </div>

              {selectedBook.description && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <p className="text-xs font-bold text-gray-600 uppercase mb-2">Description</p>
                  <p className="text-gray-700 leading-relaxed">{selectedBook.description}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {selectedBook.classLevel && (
                  <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-xl text-sm font-bold">
                    Class {selectedBook.classLevel}
                  </span>
                )}
                {selectedBook.stream && (
                  <span className="bg-purple-100 text-purple-800 px-4 py-2 rounded-xl text-sm font-bold">
                    {selectedBook.stream}
                  </span>
                )}
                {selectedBook.category && (
                  <span className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-xl text-sm font-bold">
                    {selectedBook.category}
                  </span>
                )}
              </div>

              {selectedBook.subject && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <p className="text-xs font-bold text-blue-600 uppercase mb-1">Topic</p>
                  <p className="text-gray-900 font-bold">{selectedBook.subject}</p>
                </div>
              )}

              {selectedBook.publisher && (
                <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
                  <p className="text-xs font-bold text-orange-600 uppercase mb-1">Publisher</p>
                  <p className="text-gray-900 font-bold">{selectedBook.publisher}</p>
                </div>
              )}

              {selectedBook.chapters && selectedBook.chapters.length > 0 && (
                <div className="bg-white rounded-xl p-4 border-2 border-indigo-200">
                  <p className="text-sm font-bold text-indigo-600 uppercase mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Chapters ({selectedBook.chapters.length})
                  </p>
                  <div className="bg-gradient-to-br from-gray-50 to-indigo-50 rounded-xl p-4 max-h-60 overflow-y-auto">
                    <ol className="list-decimal list-inside space-y-2">
                      {selectedBook.chapters.map((ch, i) => (
                        <li key={i} className="text-sm text-gray-800 font-medium">{ch}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {selectedBook.price !== undefined && selectedBook.price !== null && (
                <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-xl p-4 border border-green-200">
                  <p className="text-xs font-bold text-green-600 uppercase mb-1">Price</p>
                  {selectedBook.price > 0 ? (
                    <p className="text-3xl font-black text-green-600">₹{selectedBook.price}</p>
                  ) : (
                    <p className="text-3xl font-black text-blue-600">FREE</p>
                  )}
                </div>
              )}

              {selectedBook.pdfUrl && (
                <a
                  href={selectedBook.pdfUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white text-center font-black py-4 rounded-xl transition shadow-lg text-lg flex items-center justify-center gap-3"
                >
                  <Download className="w-6 h-6" />
                  Download PDF
                </a>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-100 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowModal(false)}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-4 rounded-xl transition text-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
