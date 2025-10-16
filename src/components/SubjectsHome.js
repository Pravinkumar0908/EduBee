'use client'
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  collection, query, where, onSnapshot, getDocs 
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  BookOpen, Search, Loader2, Library, Sparkles, BookMarked
} from 'lucide-react';

export default function SubjectsBookLibrary({ onSubjectSelect }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [userClass, setUserClass] = useState(null);
  const [userStream, setUserStream] = useState(null);

  // ✅ Memoized helper functions for better performance
  const getClassCollectionName = useCallback((className) => {
    if (!className) return 'videos';
    const match = className.match(/(\d+)/);
    return match ? `class_${match[1]}` : 'videos';
  }, []);

  const getSubjectColor = useCallback((subject) => {
    const colors = {
      'Mathematics': 'from-blue-600 to-blue-800',
      'Physics': 'from-purple-600 to-purple-800',
      'Chemistry': 'from-green-600 to-green-800',
      'Biology': 'from-orange-600 to-orange-800',
      'English': 'from-indigo-600 to-indigo-800',
      'Hindi': 'from-rose-600 to-rose-800',
      'History': 'from-red-600 to-red-800',
      'Geography': 'from-teal-600 to-teal-800',
      'Computer Science': 'from-gray-700 to-gray-900',
      'Economics': 'from-emerald-600 to-emerald-800',
      'Political Science': 'from-pink-600 to-pink-800',
      'Psychology': 'from-violet-600 to-violet-800',
      'Sociology': 'from-cyan-600 to-cyan-800',
      'Philosophy': 'from-amber-600 to-amber-800',
      'Sanskrit': 'from-rose-600 to-rose-800',
      'Science': 'from-green-600 to-green-800',
      'Social Science': 'from-orange-600 to-orange-800',
      'Accountancy': 'from-blue-600 to-blue-800',
      'Business Studies': 'from-purple-600 to-purple-800'
    };
    return colors[subject] || 'from-gray-600 to-gray-800';
  }, []);

  const getSubjectIcon = useCallback((subject) => {
    const icons = {
      'Mathematics': '📐',
      'Physics': '⚛️',
      'Chemistry': '🧪',
      'Biology': '🧬',
      'English': '📖',
      'Hindi': '🔤',
      'History': '📜',
      'Geography': '🌍',
      'Computer Science': '💻',
      'Economics': '💰',
      'Political Science': '⚖️',
      'Psychology': '🧠',
      'Sociology': '👥',
      'Philosophy': '🤔',
      'Sanskrit': '🕉️',
      'Science': '🔬',
      'Social Science': '🏛️',
      'Accountancy': '📊',
      'Business Studies': '💼'
    };
    return icons[subject] || '📚';
  }, []);

  const getBookImage = useCallback((subject) => {
    const images = {
      'Mathematics': 'https://img.freepik.com/premium-vector/doodle-math-formula-notebook-page_1639-26113.jpg?semt=ais_hybrid&w=740&q=80',
      'Physics': 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=600&fit=crop',
      'Chemistry': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKadJicFNOy_wfY3OWpwZfANUq5uOiWx4k7w&s',
      'Biology': 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&h=600&fit=crop',
      'Agricultural Biology': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkv1Kimu2cbe4t4z3hfPu0_hie8L_RNWZ2AJS_Xtkfz1nmj79xdAmGcrTyksm0ijvqciM&usqp=CAU',
      'English': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyUYyRQTAAgR_55FzfRjgHBVm-Hs5eSzR1oZoJZxDqhapL-9yFA2xb-_lvsPhwm-vVQOc&usqp=CAU',
      'Hindi': 'https://storef.in/wp-content/uploads/2022/10/anand-hindi-book-lkg.jpg',
      'History': 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=400&h=600&fit=crop',
      'Geography': 'https://images.unsplash.com/photo-1569163139394-de4798aa62b6?w=400&h=600&fit=crop',
      'Computer Science': 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=600&fit=crop',
      'Economics': 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&h=600&fit=crop',
      'Political Science': 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=400&h=600&fit=crop',
      'Psychology': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
      'Sociology': 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=400&h=600&fit=crop',
      'Philosophy': 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&h=600&fit=crop',
      'Sanskrit': 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=600&fit=crop',
      'Science': 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=600&fit=crop',
      'Social Science': 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=400&h=600&fit=crop',
      'Accountancy': 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=600&fit=crop',
      'Business Studies': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=600&fit=crop'
    };
    return images[subject] || 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop';
  }, []);

  const getBookImageByName = useCallback((bookName, subject) => {
    if (!bookName) return getBookImage(subject);
    
    const lowerBookName = bookName.toLowerCase();
    
    if (lowerBookName.includes('ncert')) {
      if (lowerBookName.includes('math')) return 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=600&fit=crop';
      if (lowerBookName.includes('physic')) return 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=600&fit=crop';
      if (lowerBookName.includes('chem')) return 'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=400&h=600&fit=crop';
      if (lowerBookName.includes('bio')) return 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&h=600&fit=crop';
    }
    
    if (lowerBookName.includes('rd sharma') || lowerBookName.includes('r.d. sharma')) {
      return 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=400&h=600&fit=crop';
    }
    
    if (lowerBookName.includes('rs aggarwal') || lowerBookName.includes('r.s. aggarwal')) {
      return 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=600&fit=crop';
    }
    
    if (lowerBookName.includes('hc verma') || lowerBookName.includes('h.c. verma')) {
      return 'https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=400&h=600&fit=crop';
    }
    
    return getBookImage(subject);
  }, [getBookImage]);

  // ✅ Auth listener with optimization
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        try {
          const usersRef = collection(db, 'users');
          const userQuery = query(usersRef, where('uid', '==', currentUser.uid));
          const snapshot = await getDocs(userQuery);
          
          if (!snapshot.empty) {
            const userData = snapshot.docs[0].data();
            setUserClass(userData.class || null);
            setUserStream(userData.stream || null);
          } else {
            setUserClass(null);
            setUserStream(null);
          }
        } catch (error) {
          console.error('Failed to fetch user class:', error);
          setUserClass(null);
          setUserStream(null);
        }
      } else {
        setUserClass(null);
        setUserStream(null);
        setVideos([]);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // ✅ Memoized subjects processing
  const subjects = useMemo(() => {
    if (!videos.length) return [];

    const subjectsMap = {};
    const collectionName = getClassCollectionName(userClass);
    
    videos.forEach(video => {
      if (!video.subject) return;

      let subjectKey;
      let displayName = video.subject;
      let bookInfo = null;

      if (video.bookName && video.bookPart) {
        subjectKey = `${video.subject}__${video.bookName}__${video.bookPart}`;
        displayName = video.bookName;
        bookInfo = {
          bookName: video.bookName,
          bookPart: video.bookPart,
          totalParts: video.totalParts || 1
        };
      } else if (video.bookName) {
        subjectKey = `${video.subject}__${video.bookName}__nopart`;
        displayName = video.bookName;
        bookInfo = {
          bookName: video.bookName,
          bookPart: null,
          totalParts: 1
        };
      } else {
        subjectKey = `${video.subject}__nobook`;
      }

      if (!subjectsMap[subjectKey]) {
        subjectsMap[subjectKey] = {
          name: video.subject,
          displayName: displayName,
          bookInfo: bookInfo,
          totalVideos: 0,
          color: getSubjectColor(video.subject),
          icon: getSubjectIcon(video.subject),
          bookImage: video.bookName ? 
            getBookImageByName(video.bookName, video.subject) : 
            getBookImage(video.subject),
          filterCriteria: {
            subject: video.subject,
            bookName: video.bookName || null,
            bookPart: video.bookPart || null,
            collectionName: collectionName
          }
        };
      }
      subjectsMap[subjectKey].totalVideos++;
    });

    // Sort subjects
    return Object.values(subjectsMap).sort((a, b) => {
      if (a.name !== b.name) return a.name.localeCompare(b.name);
      
      const aBook = a.bookInfo?.bookName || '';
      const bBook = b.bookInfo?.bookName || '';
      if (aBook !== bBook) {
        if (!aBook) return 1;
        if (!bBook) return -1;
        return aBook.localeCompare(bBook);
      }
      
      const aPart = a.bookInfo?.bookPart || '';
      const bPart = b.bookInfo?.bookPart || '';
      if (!aPart) return 1;
      if (!bPart) return -1;
      return aPart.localeCompare(bPart);
    });
  }, [videos, userClass, getClassCollectionName, getSubjectColor, getSubjectIcon, getBookImage, getBookImageByName]);

  // ✅ Memoized filtered subjects
  const filteredSubjects = useMemo(() => {
    if (!searchTerm.trim()) return subjects;
    
    const searchLower = searchTerm.toLowerCase();
    return subjects.filter(subject => {
      return subject.name.toLowerCase().includes(searchLower) ||
             subject.displayName.toLowerCase().includes(searchLower) ||
             (subject.bookInfo?.bookName || '').toLowerCase().includes(searchLower) ||
             (subject.bookInfo?.bookPart || '').toLowerCase().includes(searchLower);
    });
  }, [subjects, searchTerm]);

  // ✅ Memoized stats
  const stats = useMemo(() => ({
    totalSubjects: subjects.length,
    totalVideos: videos.length,
    totalInstructors: new Set(videos.map(v => v.instructorName)).size
  }), [subjects.length, videos]);

  // ✅ Optimized Firebase fetch with cleanup
  useEffect(() => {
    if (!userClass) {
      setVideos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const collectionName = getClassCollectionName(userClass);

    try {
      const videosRef = collection(db, collectionName);
      
      let queryConstraints = [
        where('status', '==', 'published'),
        where('isActive', '==', true),
        where('class', '==', userClass)
      ];

      const isHigherClass = userClass === '11th Grade' || userClass === '12th Grade';
      if (isHigherClass && userStream) {
        queryConstraints.push(where('stream', '==', userStream));
      }

      const videosQuery = query(videosRef, ...queryConstraints);

      const unsubscribe = onSnapshot(
        videosQuery,
        (snapshot) => {
          const videosData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setVideos(videosData);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching videos:', error);
          setVideos([]);
          setLoading(false);
        }
      );

      return () => unsubscribe();

    } catch (error) {
      console.error('Error in fetchVideosByClass:', error);
      setVideos([]);
      setLoading(false);
    }
  }, [userClass, userStream, getClassCollectionName]);

  // ✅ Memoized handlers
  const handleSubjectClick = useCallback((subject) => {
    onSubjectSelect(subject.name, subject);
  }, [onSubjectSelect]);

  const handleImageError = useCallback((e) => {
    e.target.src = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop';
  }, []);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Library className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-8 h-8 animate-spin text-amber-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your library...</p>
          {userClass && (
            <p className="text-sm text-gray-500 mt-2">
              Class: {userClass} {userStream && `| Stream: ${userStream}`}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        
        {/* Class & Stream Info Banner */}
        {userClass && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 mb-8 max-w-2xl mx-auto">
            <div className="flex items-center justify-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-blue-900">Class: {userClass}</span>
              </div>
              {userStream && (
                <>
                  <div className="w-1 h-4 bg-blue-300" />
                  <div className="flex items-center space-x-2">
                    <Library className="w-4 h-4 text-indigo-600" />
                    <span className="font-semibold text-indigo-900">Stream: {userStream}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search subjects, books, or parts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl shadow-md focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-lg"
            />
          </div>
        </div>

        {/* Stats Banner */}
        <div className="bg-white rounded-2xl p-6 mb-12 max-w-4xl mx-auto">
          <div className="flex items-center justify-center space-x-8 md:space-x-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-600">{stats.totalSubjects}</div>
              <div className="text-sm text-gray-600 mt-1">Books/Parts</div>
            </div>
            <div className="w-px h-12 bg-gray-200" />
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{stats.totalVideos}</div>
              <div className="text-sm text-gray-600 mt-1">Videos</div>
            </div>
            <div className="w-px h-12 bg-gray-200" />
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{stats.totalInstructors}</div>
              <div className="text-sm text-gray-600 mt-1">Instructors</div>
            </div>
          </div>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8">
          {filteredSubjects.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-gray-600 mb-3">No books found</h3>
              <p className="text-gray-500">
                {userClass ? 
                  `No content available for ${userClass}${userStream ? ` (${userStream})` : ''}` :
                  'User class not set'
                }
              </p>
            </div>
          ) : (
            filteredSubjects.map(subject => (
              <SubjectCard
                key={`${subject.name}_${subject.bookInfo?.bookName || 'default'}_${subject.bookInfo?.bookPart || 'default'}`}
                subject={subject}
                onClick={handleSubjectClick}
                onImageError={handleImageError}
              />
            ))
          )}
        </div>

        {/* Footer Message */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center space-x-2 bg-white rounded-full px-6 py-3 shadow-md border border-amber-100">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <p className="text-sm text-gray-600">
              Click on any book to explore video lessons
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ✅ Memoized SubjectCard component to prevent unnecessary re-renders
const SubjectCard = React.memo(({ subject, onClick, onImageError }) => {
  const handleClick = useCallback(() => {
    onClick(subject);
  }, [subject, onClick]);

  return (
    <div 
      onClick={handleClick}
      className="group cursor-pointer"
    >
      <div className="relative transform rounded-[10px] transition-all duration-300 hover:scale-105 hover:-translate-y-2">
        <div className="absolute -left-1 top-2 bottom-2 w-3 rounded-l-sm opacity-40 group-hover:opacity-60 transition-opacity" />
        <div className="">
          <div className="relative rounded-[10px] aspect-[2/3] overflow-hidden">
            <img 
              src={subject.bookImage}
              alt={subject.displayName}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              onError={onImageError}
              loading="lazy"
            />
            <div className="absolute top-3 right-3 text-3xl opacity-90 group-hover:scale-110 transition-transform">
              {subject.icon}
            </div>
            
            {subject.bookInfo ? (
              <div className="absolute top-3 left-3 flex flex-col gap-1">
                <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-gray-800 shadow-lg">
                  {subject.totalVideos} videos
                </div>
                {subject.bookInfo.bookPart && (
                  <div className="bg-indigo-600/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-white shadow-lg flex items-center gap-1">
                    <BookMarked className="w-3 h-3" />
                    <span>{subject.bookInfo.bookPart}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-gray-800 shadow-lg">
                {subject.totalVideos} videos
              </div>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-4">
              <h3 className="text-white font-bold text-base md:text-lg leading-tight text-center">
                {subject.displayName}
              </h3>
              {subject.bookInfo && subject.displayName !== subject.name && (
                <p className="text-white/80 text-xs text-center mt-1">
                  {subject.name}
                </p>
              )}
              {subject.bookInfo && subject.bookInfo.totalParts > 1 && (
                <p className="text-white/70 text-xs text-center mt-1">
                  (of {subject.bookInfo.totalParts} parts)
                </p>
              )}
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>
        <div className="absolute -right-1 top-1 bottom-1 w-1 bg-white rounded-r-sm shadow-sm" />
        <div className="absolute -right-1.5 top-0.5 bottom-0.5 w-0.5 bg-gray-100 rounded-r-sm" />
      </div>
    </div>
  );
});

SubjectCard.displayName = 'SubjectCard';
