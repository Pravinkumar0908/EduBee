'use client'
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { 
  Menu, Bell, Search, Plus, TrendingUp, Users, 
  Video, FileText, BarChart3, Star, Clock, Trophy,
  Calendar, Settings, LogOut
} from 'lucide-react';
import { collection, query, where, getDocs, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

// Import all components
import InstructorSidebar from './InstructorSidebar';

// Dynamic imports to prevent SSR issues
const VideoManager = dynamic(() => import('./VideoManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Video Manager...</div>
});

const NotesManager = dynamic(() => import('./NotesManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Notes Manager...</div>
});

const QuizCreator = dynamic(() => import('./QuizCreator'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Quiz Creator...</div>
});

const ContentManager = dynamic(() => import('./ContentManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Content Manager...</div>
});

const StudentManager = dynamic(() => import('./StudentManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Student Manager...</div>
});

const AnalyticsDashboard = dynamic(() => import('./AnalyticsDashboard'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Analytics...</div>
});

const StudentMessages = dynamic(() => import('./StudentMessages'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Messages...</div>
});

const PapersManager = dynamic(() => import('./PapersManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Papers...</div>
});

const ProfileManager = dynamic(() => import('./ProfileManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Profile...</div>
});

const CourseManager = dynamic(() => import('./CourseManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Courses...</div>
});

const NoticeManager = dynamic(() => import('./NoticeManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Notices...</div>
});

const NewsManager = dynamic(() => import('./NewsManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading News...</div>
});

const JobsManager = dynamic(() => import('./JobsManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Jobs...</div>
});

const NotificationManager = dynamic(() => import('./NotificationManager'), { 
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading Notifications...</div>
});


export default function InstructorDashboard({ user, onLogout, defaultActiveTab = 'dashboard' }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(defaultActiveTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Firestore data states
  const [coursesCount, setCoursesCount] = useState(0);
  const [videosCount, setVideosCount] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [instructorClasses, setInstructorClasses] = useState([]);
  const [instructorSubjects, setInstructorSubjects] = useState([]);

  // Handle Logout with Redirect
  const handleLogout = async () => {
    try {
      console.log('🔄 Logging out...');
      await signOut(auth);
      console.log('✅ Logout successful');
      
      // Redirect to instructor login page
      router.push('/instructor/login');
    } catch (error) {
      console.error('❌ Logout error:', error);
      alert('Failed to logout. Please try again.');
    }
  };

  // Update active tab when defaultActiveTab changes
  useEffect(() => {
    if (defaultActiveTab) {
      setActiveTab(defaultActiveTab);
    }
  }, [defaultActiveTab]);

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch instructor's data from Firestore
  useEffect(() => {
    if (!user || !user.uid) {
      console.log('No user found');
      return;
    }

    console.log('Fetching data for user:', user.uid);

    const fetchInstructorData = async () => {
      try {
        setLoading(true);

        // First, fetch instructor's profile to get classes and subjects
        const instructorDocRef = doc(db, 'instructors', user.uid);
        const instructorDocSnap = await getDoc(instructorDocRef);
        
        if (instructorDocSnap.exists()) {
          const instructorData = instructorDocSnap.data();
          const classes = instructorData.classes || [];
          const subjects = instructorData.subjects || [];
          
          console.log('Instructor Classes:', classes);
          console.log('Instructor Subjects:', subjects);
          
          setInstructorClasses(classes);
          setInstructorSubjects(subjects);

          // Fetch Students Count based on instructor's classes
          if (classes.length > 0) {
            const usersRef = collection(db, 'users');
            
            // Convert class format: "Class 6" -> "6th Grade", "Class 7" -> "7th Grade", etc.
            const classGrades = classes.map(cls => {
              const classNumber = cls.replace('Class ', '');
              return `${classNumber}th Grade`;
            });
            
            console.log('Searching for students in grades:', classGrades);
            
            // Query students with matching classes
            const studentsQuery = query(
              usersRef, 
              where('role', '==', 'student'),
              where('class', 'in', classGrades.slice(0, 10))
            );
            
            const studentsSnapshot = await getDocs(studentsQuery);
            console.log('Students found:', studentsSnapshot.size);
            setStudentsCount(studentsSnapshot.size);
          } else {
            setStudentsCount(0);
          }
        } else {
          console.log('Instructor document not found');
        }

        // Fetch Courses Count and Data - Using instructorUid field
        const coursesRef = collection(db, 'courses');
        const coursesQuery = query(coursesRef, where('instructorUid', '==', user.uid));
        const coursesSnapshot = await getDocs(coursesQuery);
        
        console.log('Courses found:', coursesSnapshot.size);
        setCoursesCount(coursesSnapshot.size);

        // Calculate average rating from courses
        let totalRating = 0;
        let ratedCourses = 0;
        coursesSnapshot.forEach((doc) => {
          const courseData = doc.data();
          if (courseData.averageRating && courseData.averageRating > 0) {
            totalRating += courseData.averageRating;
            ratedCourses++;
          }
        });
        
        const avgRating = ratedCourses > 0 ? (totalRating / ratedCourses).toFixed(1) : 0;
        setAverageRating(avgRating);

        // Fetch Videos Count - Using instructorId field
        try {
          const videosRef = collection(db, 'videos');
          const videosQuery = query(videosRef, where('instructorId', '==', user.uid));
          const videosSnapshot = await getDocs(videosQuery);
          console.log('Videos found:', videosSnapshot.size);
          setVideosCount(videosSnapshot.size);
        } catch (videoError) {
          console.log('Videos collection error:', videoError);
          setVideosCount(0);
        }

        // Fetch Notes Count - Using firebaseUid field
        const notesRef = collection(db, 'notes');
        const notesQuery = query(notesRef, where('firebaseUid', '==', user.uid));
        const notesSnapshot = await getDocs(notesQuery);
        
        console.log('Notes found:', notesSnapshot.size);
        setNotesCount(notesSnapshot.size);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching instructor data:', error);
        setLoading(false);
      }
    };

    fetchInstructorData();

    // Set up real-time listener for instructor profile
    const instructorDocRef = doc(db, 'instructors', user.uid);
    const unsubscribeInstructor = onSnapshot(instructorDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const instructorData = docSnap.data();
        const classes = instructorData.classes || [];
        const subjects = instructorData.subjects || [];
        
        setInstructorClasses(classes);
        setInstructorSubjects(subjects);

        // Update students count when classes change
        if (classes.length > 0) {
          const usersRef = collection(db, 'users');
          const classGrades = classes.map(cls => {
            const classNumber = cls.replace('Class ', '');
            return `${classNumber}th Grade`;
          });
          
          const studentsQuery = query(
            usersRef, 
            where('role', '==', 'student'),
            where('class', 'in', classGrades.slice(0, 10))
          );
          
          getDocs(studentsQuery).then(snapshot => {
            setStudentsCount(snapshot.size);
          });
        }
      }
    });

    // Set up real-time listener for courses
    const coursesRef = collection(db, 'courses');
    const coursesQuery = query(coursesRef, where('instructorUid', '==', user.uid));
    
    const unsubscribeCourses = onSnapshot(coursesQuery, (snapshot) => {
      console.log('Courses updated:', snapshot.size);
      setCoursesCount(snapshot.size);

      // Update average rating
      let totalRating = 0;
      let ratedCourses = 0;
      
      snapshot.forEach((doc) => {
        const courseData = doc.data();
        if (courseData.averageRating && courseData.averageRating > 0) {
          totalRating += courseData.averageRating;
          ratedCourses++;
        }
      });
      
      const avgRating = ratedCourses > 0 ? (totalRating / ratedCourses).toFixed(1) : 0;
      setAverageRating(avgRating);
    }, (error) => {
      console.error('Courses listener error:', error);
    });

    // Set up real-time listener for videos
    let unsubscribeVideos = () => {};
    try {
      const videosRef = collection(db, 'videos');
      const videosQuery = query(videosRef, where('instructorId', '==', user.uid));
      
      unsubscribeVideos = onSnapshot(videosQuery, (snapshot) => {
        console.log('Videos updated:', snapshot.size);
        setVideosCount(snapshot.size);
      }, (error) => {
        console.log('Videos listener error:', error);
      });
    } catch (error) {
      console.log('Videos setup error:', error);
    }

    // Set up real-time listener for notes
    const notesRef = collection(db, 'notes');
    const notesQuery = query(notesRef, where('firebaseUid', '==', user.uid));
    
    const unsubscribeNotes = onSnapshot(notesQuery, (snapshot) => {
      console.log('Notes updated:', snapshot.size);
      setNotesCount(snapshot.size);
    }, (error) => {
      console.error('Notes listener error:', error);
    });

    // Cleanup listeners
    return () => {
      unsubscribeInstructor();
      unsubscribeCourses();
      unsubscribeVideos();
      unsubscribeNotes();
    };
  }, [user]);

  // Dashboard statistics with real Firestore data
  const dashboardStats = [
    {
      title: 'Total Students',
      value: loading ? '...' : studentsCount.toString(),
      change: '+12%',
      changeType: 'positive',
      icon: Users,
      color: 'blue',
      subtitle: `${instructorClasses.length} Classes`,
      trend: [65, 75, 70, 85, 90, 95, 88]
    },
    {
      title: 'Video Courses',
      value: loading ? '...' : videosCount.toString(),
      change: '+5',
      changeType: 'positive', 
      icon: Video,
      color: 'red',
      subtitle: 'Published videos',
      trend: [45, 52, 48, 61, 58, 67, 73]
    },
    {
      title: 'Study Materials',
      value: loading ? '...' : notesCount.toString(),
      change: '+23',
      changeType: 'positive',
      icon: FileText,
      color: 'green',
      subtitle: 'Notes & PDFs',
      trend: [25, 35, 42, 48, 55, 62, 71]
    },
    {
      title: 'Total Courses',
      value: loading ? '...' : coursesCount.toString(),
      change: '+8',
      changeType: 'positive',
      icon: Star,
      color: 'yellow',
      subtitle: `${averageRating} ★ Rating`,
      trend: [4.2, 4.3, 4.5, 4.6, 4.7, 4.8, 4.8]
    }
  ];

  // Recent activities
  const recentActivities = [
    {
      id: 1,
      type: 'video',
      title: 'New video content uploaded successfully',
      time: '2 hours ago',
      icon: Video,
      color: 'blue',
      details: `${videosCount} total videos available`
    },
    {
      id: 2,
      type: 'student',
      title: `${studentsCount} students in your classes`,
      time: '4 hours ago',  
      icon: Users,
      color: 'green',
      details: `Teaching ${instructorClasses.join(', ')}`
    },
    {
      id: 3,
      type: 'course',
      title: `Managing ${coursesCount} active courses`,
      time: '6 hours ago',
      icon: Trophy,
      color: 'purple',
      details: `Subjects: ${instructorSubjects.slice(0, 3).join(', ')}`
    },
    {
      id: 4,
      type: 'material',
      title: `${notesCount} study materials uploaded`,
      time: '1 day ago',
      icon: FileText,
      color: 'orange',
      details: 'PDF notes • Various subjects'
    }
  ];

  // Quick actions
  const quickActions = [
    {
      title: 'Upload Video',
      description: 'Create new video course',
      icon: Video,
      color: 'red',
      action: () => setActiveTab('videos')
    },
    {
      title: 'Add Notes',
      description: 'Upload study materials',
      icon: FileText,
      color: 'green', 
      action: () => setActiveTab('notes')
    },
    {
      title: 'Create Quiz',
      description: 'Design assessment',
      icon: Trophy,
      color: 'purple',
      action: () => setActiveTab('quizzes')
    },
    {
      title: 'View Students',
      description: 'Manage students',
      icon: Users,
      color: 'blue',
      action: () => setActiveTab('students')
    }
  ];

  const renderDashboard = () => (
    <div className="space-y-4 lg:space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-xl lg:rounded-2xl p-4 lg:p-6 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-6 right-6 w-16 h-16 lg:w-24 lg:h-24 border-2 border-white rounded-full animate-pulse"></div>
          <div className="absolute bottom-6 left-6 w-12 h-12 lg:w-16 lg:h-16 border border-white rounded-full animate-bounce"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-xl lg:text-2xl xl:text-3xl font-bold mb-2">
                Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.displayName || 'Instructor'}! 👨‍🏫
              </h1>
              <p className="text-blue-100 text-sm lg:text-base mb-3 lg:mb-4">
                Ready to inspire minds and shape the future today?
              </p>
              <div className="flex flex-wrap items-center gap-2 lg:gap-3">
                <div className="flex items-center space-x-2 px-2 lg:px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                  <Clock className="w-3 h-3 lg:w-4 lg:h-4" />
                  <span className="text-xs lg:text-sm font-medium">
                    {currentTime.toLocaleTimeString('en-IN', { 
                      hour: '2-digit', 
                      minute: '2-digit',
                      hour12: true 
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-2 px-2 lg:px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                  <Trophy className="w-3 h-3 lg:w-4 lg:h-4" />
                  <span className="text-xs lg:text-sm font-medium">
                    {averageRating > 0 ? `${averageRating} ★ Rated` : 'Top Rated'}
                  </span>
                </div>
                {instructorClasses.length > 0 && (
                  <div className="flex items-center space-x-2 px-2 lg:px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                    <Users className="w-3 h-3 lg:w-4 lg:h-4" />
                    <span className="text-xs lg:text-sm font-medium">
                      {instructorClasses.length} Classes
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="hidden lg:block">
              <div className="w-16 h-16 lg:w-20 lg:h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                <Users className="w-8 h-8 lg:w-10 lg:h-10 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 xl:gap-6">
        {dashboardStats.map((stat, index) => (
          <div key={index} className="group relative">
            <div className="bg-white rounded-lg lg:rounded-xl p-3 lg:p-4 xl:p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2 lg:mb-3">
                  <div className={`w-8 h-8 lg:w-10 lg:h-10 ${
                    stat.color === 'blue' ? 'bg-blue-100' :
                    stat.color === 'red' ? 'bg-red-100' :
                    stat.color === 'green' ? 'bg-green-100' :
                    stat.color === 'yellow' ? 'bg-yellow-100' : 'bg-gray-100'
                  } rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`w-4 h-4 lg:w-5 lg:h-5 ${
                      stat.color === 'blue' ? 'text-blue-600' :
                      stat.color === 'red' ? 'text-red-600' :
                      stat.color === 'green' ? 'text-green-600' :
                      stat.color === 'yellow' ? 'text-yellow-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className={`flex items-center space-x-1 px-1.5 lg:px-2 py-0.5 lg:py-1 rounded-full text-xs font-medium ${
                    stat.changeType === 'positive' 
                      ? 'text-green-700 bg-green-100' 
                      : 'text-red-700 bg-red-100'
                  }`}>
                    <TrendingUp className={`w-2.5 h-2.5 lg:w-3 lg:h-3 ${stat.changeType === 'negative' ? 'rotate-180' : ''}`} />
                    <span className="text-xs">{stat.change}</span>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-lg lg:text-xl xl:text-2xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                  <p className="text-xs lg:text-sm font-semibold text-gray-700">{stat.title}</p>
                  <p className="text-xs text-gray-500 hidden lg:block">{stat.subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4 lg:mb-6">
          <div>
            <h2 className="text-lg lg:text-xl font-bold text-gray-900">Quick Actions</h2>
            <p className="text-gray-600 text-sm hidden lg:block">Get started with common tasks</p>
          </div>
          <Plus className="w-4 h-4 lg:w-5 lg:h-5 text-purple-500" />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              className="group p-3 lg:p-4 border-2 border-gray-200 rounded-lg lg:rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all duration-300 text-left transform hover:scale-105"
            >
              <div className={`w-8 h-8 lg:w-10 lg:h-10 ${
                action.color === 'red' ? 'bg-red-100' :
                action.color === 'green' ? 'bg-green-100' :
                action.color === 'purple' ? 'bg-purple-100' :
                action.color === 'blue' ? 'bg-blue-100' : 'bg-gray-100'
              } rounded-lg flex items-center justify-center mb-2 lg:mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <action.icon className={`w-4 h-4 lg:w-5 lg:h-5 ${
                  action.color === 'red' ? 'text-red-600' :
                  action.color === 'green' ? 'text-green-600' :
                  action.color === 'purple' ? 'text-purple-600' :
                  action.color === 'blue' ? 'text-blue-600' : 'text-gray-600'
                }`} />
              </div>
              <h3 className="font-bold text-gray-900 mb-1 group-hover:text-purple-700 transition-colors text-sm lg:text-base">
                {action.title}
              </h3>
              <p className="text-xs text-gray-600 group-hover:text-purple-600 transition-colors hidden lg:block">
                {action.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Activities and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        
        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4 lg:mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Recent Activities</h3>
              <p className="text-gray-600 text-sm hidden lg:block">Latest updates</p>
            </div>
            <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              View All
            </button>
          </div>
          
          <div className="space-y-3 lg:space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="group p-2 lg:p-3 rounded-lg hover:bg-gray-50 transition-all duration-200">
                <div className="flex items-start space-x-3">
                  <div className={`w-6 h-6 lg:w-8 lg:h-8 ${
                    activity.color === 'blue' ? 'bg-blue-100' :
                    activity.color === 'green' ? 'bg-green-100' :
                    activity.color === 'purple' ? 'bg-purple-100' :
                    activity.color === 'orange' ? 'bg-orange-100' : 'bg-gray-100'
                  } rounded-full flex items-center justify-center flex-shrink-0`}>
                    <activity.icon className={`w-3 h-3 lg:w-4 lg:h-4 ${
                      activity.color === 'blue' ? 'text-blue-600' :
                      activity.color === 'green' ? 'text-green-600' :
                      activity.color === 'purple' ? 'text-purple-600' :
                      activity.color === 'orange' ? 'text-orange-600' : 'text-gray-600'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm leading-tight mb-1">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500 mb-1 hidden lg:block">{activity.details}</p>
                    <span className="text-xs text-gray-400">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Overview */}
        <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4 lg:mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Performance Overview</h3>
              <p className="text-gray-600 text-sm hidden lg:block">This month's metrics</p>
            </div>
            <BarChart3 className="w-4 h-4 lg:w-5 lg:h-5 text-purple-500" />
          </div>
          
          <div className="space-y-3 lg:space-y-4">
            {/* Progress Bars */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Total Courses</span>
                <span className="font-bold text-green-600">{coursesCount}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{ width: coursesCount > 0 ? '94%' : '0%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Study Materials</span>
                <span className="font-bold text-blue-600">{notesCount}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{ width: notesCount > 0 ? '87%' : '0%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Video Content</span>
                <span className="font-bold text-orange-600">{videosCount}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full" style={{ width: videosCount > 0 ? '78%' : '0%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Enrolled Students</span>
                <span className="font-bold text-purple-600">{studentsCount}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: studentsCount > 0 ? '85%' : '0%' }}></div>
              </div>
            </div>
          </div>
          
          {/* Achievement Badge */}
          <div className="mt-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 border border-yellow-200">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 lg:w-8 lg:h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                <Trophy className="w-3 h-3 lg:w-4 lg:h-4 text-yellow-800" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">
                  {averageRating > 0 ? `${averageRating} ★ Average Rating!` : 'Excellent Performance!'}
                </p>
                <p className="text-xs text-gray-600">
                  {coursesCount} courses • {studentsCount} students • {instructorClasses.length} classes
                </p>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );

  const renderContent = () => {
    try {
      switch (activeTab) {
        case 'dashboard':
          return renderDashboard();
        case 'content':
          return <VideoManager activeType="videos" />;
        case 'videos':
          return <VideoManager />;
        case 'notes': 
          return <NotesManager />;
        case 'quizzes':
          return <QuizCreator />;
        case 'courses':
          return <CourseManager />;
        case 'students':
          return <StudentManager instructorClasses={instructorClasses} instructorSubjects={instructorSubjects} />;
        case 'analytics':
          return <AnalyticsDashboard />;
        case 'messages':
          return <StudentMessages />;
        case 'papers':
          return <PapersManager />;  
        case 'notices':
          return <NoticeManager />; 
        case 'jobs':
          return <JobsManager />;   
        case 'news':
          return <NewsManager />; 
        case 'notifications':
          return <NotificationManager />;    
        case 'schedule':
          return (
            <div className="bg-white rounded-xl p-6 lg:p-8 shadow-sm border border-gray-100 text-center">
              <Calendar className="w-12 h-12 lg:w-16 lg:h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">Schedule</h3>
              <p className="text-gray-600 mb-4 text-sm lg:text-base">Class scheduling and calendar management.</p>
              <button className="px-4 lg:px-6 py-2 lg:py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm lg:text-base">
                Setup Schedule
              </button>
            </div>
          );
        case 'profile':
          return <ProfileManager />;
        default:
          return renderDashboard();
      }
    } catch (error) {
      console.error('Error rendering content:', error);
      return (
        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="text-red-600 mb-4">⚠️ Error Loading Component</div>
          <p className="text-gray-600">There was an error loading this section. Please try again.</p>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Sidebar */}
      <InstructorSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobile={false}
        user={user}
      />

      {/* Mobile Sidebar */}
      <InstructorSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isMobile={true}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        user={user}
      />

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'
      } min-h-screen`}>
        
        {/* Top Header */}
        <header className="bg-white/95 backdrop-blur-xl shadow-sm border-b border-gray-200 sticky top-0 z-20">
          <div className="px-3 sm:px-4 lg:px-6 py-3 lg:py-4">
            <div className="flex items-center justify-between">
              
              {/* Left Section */}
              <div className="flex items-center space-x-3 lg:space-x-4">
                <button
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Menu className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600" />
                </button>
                
                <div>
                  <h1 className="text-base lg:text-xl xl:text-2xl font-bold text-gray-900 capitalize">
                    {activeTab === 'dashboard' ? 'Dashboard' : 
                     activeTab === 'videos' ? 'Video Courses' :
                     activeTab === 'notes' ? 'Study Materials' :
                     activeTab === 'quizzes' ? 'Quiz & Assessments' :
                     activeTab.replace(/([A-Z])/g, ' $1').trim()}
                  </h1>
                  <p className="text-xs lg:text-sm text-gray-600 hidden sm:block">
                    Manage your teaching content and track student progress
                  </p>
                </div>
              </div>
              
              {/* Right Section */}
              <div className="flex items-center space-x-2 lg:space-x-3">
                
                {/* Search */}
                <div className="hidden md:block relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-32 lg:w-48 xl:w-64 text-sm"
                  />
                </div>
                
                {/* Notifications */}
                <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bell className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
                  <div className="absolute top-1 right-1 w-1.5 h-1.5 lg:w-2 lg:h-2 bg-red-500 rounded-full animate-pulse"></div>
                </button>
                
                {/* Settings */}
                <button 
                  onClick={() => setActiveTab('profile')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
                </button>
                
                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600 group-hover:text-red-600 transition-colors" />
                </button>
                
                {/* User Avatar */}
                <div className="flex items-center space-x-2 lg:space-x-3">
                  <div className="w-7 h-7 lg:w-8 lg:h-8 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs lg:text-sm font-bold">
                      {user?.displayName?.[0] || 'I'}
                    </span>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs lg:text-sm font-medium text-gray-900">{user?.displayName || 'Instructor'}</p>
                    <p className="text-xs text-gray-500">Online</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">
          <div className="p-3 sm:p-4 lg:p-6">
            <div className="max-w-7xl mx-auto">
              {renderContent()}
            </div>
          </div>
        </main>
        
      </div>
    </div>
  );
}
