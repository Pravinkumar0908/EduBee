'use client'
import { useState, useEffect } from 'react';
import {
  Users, Search, Eye, MessageSquare, Award, TrendingUp,
  Clock, Star, ChevronDown, ChevronUp,
  Mail, Phone, MapPin, Download, BarChart3, Target,
  CheckCircle, AlertCircle,
  Trophy, X, Send,
  RefreshCw, Loader
} from 'lucide-react';
import { auth, db } from '@/config/firebase';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export default function StudentManager() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showDetails, setShowDetails] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // NEW: State for Firebase data
  const [students, setStudents] = useState([]);
  const [instructorClasses, setInstructorClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch instructor's classes and students from Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await fetchInstructorData(user.uid);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchInstructorData = async (uid) => {
    try {
      setLoading(true);
      console.log('🔍 Fetching instructor data for UID:', uid);

      // 1. Fetch instructor profile to get their classes
      const instructorRef = doc(db, 'instructors', uid);
      const instructorSnap = await getDoc(instructorRef);

      if (!instructorSnap.exists()) {
        console.error('❌ Instructor profile not found');
        setLoading(false);
        return;
      }

      const instructorData = instructorSnap.data();
      const teachingClasses = instructorData.classes || [];
      setInstructorClasses(teachingClasses);

      console.log('✅ Instructor teaches these classes:', teachingClasses);

      // 2. Fetch all students from 'users' collection with role 'student'
      const usersRef = collection(db, 'users');
      const studentsQuery = query(usersRef, where('role', '==', 'student'));
      const studentsSnapshot = await getDocs(studentsQuery);

      console.log('📊 Total students found:', studentsSnapshot.size);

      // 3. Filter students based on instructor's teaching classes
      const studentsData = [];
      studentsSnapshot.forEach((doc) => {
        const studentData = doc.data();
        const studentClass = studentData.class || '';

        // Check if student's class matches any of instructor's teaching classes
        const isInInstructorClasses = teachingClasses.some(teachingClass => {
          // Normalize class names for comparison
          const normalizedTeachingClass = teachingClass.toLowerCase().trim();
          const normalizedStudentClass = studentClass.toLowerCase().trim();

          // Match exact class name or partial match (e.g., "Class 6" matches "6th Grade")
          return normalizedStudentClass.includes(normalizedTeachingClass.replace('class ', '')) ||
            normalizedTeachingClass.includes(normalizedStudentClass.replace('th grade', '').replace('st grade', '').replace('nd grade', '').replace('rd grade', ''));
        });

        if (isInInstructorClasses) {
          // Transform Firebase data to match component structure
          studentsData.push({
            id: doc.id,
            name: studentData.displayName || studentData.fullName || 'Unknown',
            email: studentData.email || '',
            phone: studentData.phone || '',
            class: studentData.class || 'Not specified',
            section: studentData.section || 'A',
            rollNumber: studentData.rollNumber || studentData.studentId || 'N/A',
            progress: calculateProgress(studentData),
            lastActive: formatLastActive(studentData.lastLoginAt),
            status: studentData.isActive ? 'active' : 'inactive',
            joinDate: formatDate(studentData.createdAt),
            totalCourses: studentData.studyStats?.coursesCompleted || 0,
            completedCourses: studentData.studyStats?.coursesCompleted || 0,
            avgScore: calculateAvgScore(studentData),
            totalQuizzes: studentData.studyStats?.quizzesAttempted || 0,
            quizzesPassed: Math.round((studentData.studyStats?.quizzesAttempted || 0) * 0.8),
            totalVideos: 0,
            videosWatched: 0,
            studyHours: studentData.studyStats?.totalStudyHours || 0,
            rank: studentData.studyStats?.rank || 0,
            badges: studentData.achievements || [],
            parentName: studentData.parentName || '',
            parentPhone: studentData.parentPhone || '',
            address: `${studentData.city || ''}, ${studentData.address || ''}`.trim(),
            weakSubjects: [],
            strongSubjects: studentData.subjects || [],
            recentActivity: [],
            // Additional fields
            gender: studentData.gender || '',
            dateOfBirth: studentData.dateOfBirth || '',
            bloodGroup: studentData.bloodGroup || '',
            studentId: studentData.studentId || '',
            bio: studentData.bio || '',
            profileImage: studentData.profileImage || ''
          });
        }
      });

      console.log(`✅ Filtered ${studentsData.length} students matching instructor's classes`);
      setStudents(studentsData);
      setLoading(false);

    } catch (error) {
      console.error('❌ Error fetching data:', error);
      setLoading(false);
    }
  };

  // Helper functions
  const calculateProgress = (studentData) => {
    const stats = studentData.studyStats || {};
    const completed = stats.coursesCompleted || 0;
    const total = 12; // Default total courses
    return Math.round((completed / total) * 100);
  };

  const calculateAvgScore = (studentData) => {
    const stats = studentData.studyStats || {};
    const points = stats.totalPoints || 0;
    const quizzes = stats.quizzesAttempted || 1;
    return Math.min(Math.round((points / (quizzes * 10)) * 100), 100);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  const formatLastActive = (timestamp) => {
    if (!timestamp) return 'Never';
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 60) return `${diffMins} mins ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      return `${diffDays} days ago`;
    } catch {
      return 'Never';
    }
  };

  // Filtering and Sorting
  const filteredAndSortedStudents = students
    .filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNumber.toString().includes(searchTerm);
      const matchesClass = filterClass === 'all' || student.class === filterClass;
      const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
      return matchesSearch && matchesClass && matchesStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle string comparison for name
      if (sortBy === 'name') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Bulk Actions
  const handleSelectAll = () => {
    if (selectedStudents.length === filteredAndSortedStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredAndSortedStudents.map(s => s.id));
    }
  };

  const handleSelectStudent = (studentId) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Refresh data
  const handleRefresh = () => {
    if (currentUser) {
      fetchInstructorData(currentUser.uid);
    }
  };

  // Statistics
  const stats = {
    total: students.length,
    active: students.filter(s => s.status === 'active').length,
    inactive: students.filter(s => s.status === 'inactive').length,
    avgProgress: students.length > 0 ? Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length) : 0,
    avgScore: students.length > 0 ? Math.round(students.reduce((sum, s) => sum + s.avgScore, 0) / students.length) : 0,
    totalStudyHours: students.reduce((sum, s) => sum + s.studyHours, 0),
    topPerformers: students.filter(s => s.avgScore >= 90).length
  };

  // Get unique classes from instructor's teaching classes
  const availableClasses = instructorClasses;




  const StudentDetailModal = ({ student, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              {student.profileImage ? (
                <img src={student.profileImage} alt={student.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-white text-2xl font-bold">{student.name[0]}</span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.name}</h2>
              <p className="text-gray-600">{student.class} - Roll No: {student.rollNumber}</p>
              <p className="text-sm text-gray-500">Student ID: {student.studentId}</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`px-2 py-1 text-xs rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                  {student.status}
                </span>
                {student.rank > 0 && <span className="text-sm text-gray-500">Rank: #{student.rank}</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Performance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Progress</span>
              </div>
              <p className="text-2xl font-bold text-blue-900">{student.progress}%</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Star className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Avg Score</span>
              </div>
              <p className="text-2xl font-bold text-green-900">{student.avgScore}%</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Study Hours</span>
              </div>
              <p className="text-2xl font-bold text-purple-900">{student.studyHours}h</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Badges</span>
              </div>
              <p className="text-2xl font-bold text-orange-900">{student.badges.length}</p>
            </div>
          </div>

          {/* Contact & Personal Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-900">{student.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-900">{student.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-900">{student.address || 'Not provided'}</span>
                </div>
                {student.parentName && (
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-gray-900">{student.parentName}</p>
                      <p className="text-sm text-gray-600">{student.parentPhone}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold mb-4">Personal Details</h3>
              <div className="space-y-3">
                {student.gender && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Gender</span>
                    <span className="font-semibold">{student.gender}</span>
                  </div>
                )}
                {student.dateOfBirth && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date of Birth</span>
                    <span className="font-semibold">{formatDate(student.dateOfBirth)}</span>
                  </div>
                )}
                {student.bloodGroup && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Blood Group</span>
                    <span className="font-semibold">{student.bloodGroup}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Join Date</span>
                  <span className="font-semibold">{student.joinDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Academic Performance */}
          <div className="bg-gray-50 p-6 rounded-xl">
            <h3 className="text-lg font-semibold mb-4">Academic Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Courses Completed</p>
                <p className="text-2xl font-bold text-blue-600">{student.completedCourses}/{student.totalCourses}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-600 text-sm">Quizzes Passed</p>
                <p className="text-2xl font-bold text-green-600">{student.quizzesPassed}/{student.totalQuizzes}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-600 text-sm">Last Active</p>
                <p className="text-lg font-semibold text-gray-900">{student.lastActive}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-600 text-sm">Section</p>
                <p className="text-lg font-semibold text-gray-900">{student.section}</p>
              </div>
            </div>
          </div>

          {/* Subjects */}
          {student.strongSubjects.length > 0 && (
            <div className="bg-green-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-green-800 mb-4">Subjects</h3>
              <div className="flex flex-wrap gap-2">
                {student.strongSubjects.map((subject, index) => (
                  <span key={index} className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium">
                    {subject}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Badges */}
          {student.badges.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Achievements & Badges</h3>
              <div className="flex flex-wrap gap-3">
                {student.badges.map((badge, index) => (
                  <div key={index} className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full">
                    <Award className="w-4 h-4" />
                    <span className="font-medium">{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {student.bio && (
            <div className="bg-blue-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold mb-3">Bio</h3>
              <p className="text-gray-700">{student.bio}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading students data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Student Management</h1>
          <p className="text-gray-600">
            Showing students from your classes: <span className="font-medium text-blue-600">{instructorClasses.join(', ')}</span>
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button className="inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-600">Total Students</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.active}</p>
              <p className="text-xs text-gray-600">Active</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.inactive}</p>
              <p className="text-xs text-gray-600">Inactive</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.avgProgress}%</p>
              <p className="text-xs text-gray-600">Avg Progress</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.avgScore}%</p>
              <p className="text-xs text-gray-600">Avg Score</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">
                {(stats.totalStudyHours * 24).toFixed(4)}
              </p>
              <p className="text-xs text-gray-600">Study Hours</p>
            </div>
          </div>
        </div>


        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stats.topPerformers}</p>
              <p className="text-xs text-gray-600">Top Performers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Classes</option>
            {availableClasses.map((classLevel, index) => (
              <option key={index} value={classLevel}>{classLevel}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="progress">Sort by Progress</option>
              <option value="avgScore">Sort by Score</option>
              <option value="lastActive">Sort by Activity</option>
              <option value="rank">Sort by Rank</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-3 border border-gray-300 rounded-xl hover:bg-gray-50"
            >
              {sortOrder === 'asc' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedStudents.length > 0 && (
          <div className="mt-4 flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <span className="text-blue-800 font-medium">
              {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center space-x-2">
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                <Send className="w-4 h-4 inline mr-1" />
                Send Message
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                <Download className="w-4 h-4 inline mr-1" />
                Export Data
              </button>
              <button
                onClick={() => setSelectedStudents([])}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Student List - Grid View */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="font-medium text-gray-900">
              Students ({filteredAndSortedStudents.length})
            </h3>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedStudents.length === filteredAndSortedStudents.length && filteredAndSortedStudents.length > 0}
                onChange={handleSelectAll}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Select All</span>
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <div className="grid grid-cols-2 gap-1 w-4 h-4">
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <div className="space-y-1 w-4 h-4">
                <div className="bg-current h-1 rounded"></div>
                <div className="bg-current h-1 rounded"></div>
                <div className="bg-current h-1 rounded"></div>
              </div>
            </button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          // Grid View
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedStudents.map((student) => (
              <div key={student.id} className="border border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-lg transition-all">
                <div className="flex items-start justify-between mb-4">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleSelectStudent(student.id)}
                    className="rounded"
                  />
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                      {student.status}
                    </span>
                    {student.rank > 0 && <span className="text-xs text-gray-500">#{student.rank}</span>}
                  </div>
                </div>

                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    {student.profileImage ? (
                      <img src={student.profileImage} alt={student.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <span className="text-white text-xl font-bold">{student.name[0]}</span>
                    )}
                  </div>
                  <h4 className="font-bold text-gray-900">{student.name}</h4>
                  <p className="text-sm text-gray-600">{student.class} - {student.section}</p>
                  <p className="text-xs text-gray-500">Roll: {student.rollNumber}</p>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{student.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${student.progress}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Avg Score</span>
                    <span className="font-medium text-green-600">{student.avgScore}%</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Study Hours</span>
                    <span className="font-medium">
                      {(student.studyHours * 24).toFixed(2)}h
                    </span>
                  </div>
                </div>

                {student.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {student.badges.slice(0, 2).map((badge, index) => (
                      <span key={index} className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                        {badge}
                      </span>
                    ))}
                    {student.badges.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        +{student.badges.length - 2}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowDetails(student)}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                  >
                    <Eye className="w-4 h-4 inline mr-1" />
                    View Details
                  </button>
                  <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <MessageSquare className="w-4 h-4 text-green-600" />
                  </button>
                  <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Mail className="w-4 h-4 text-blue-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // List View
          <div className="divide-y">
            {filteredAndSortedStudents.map((student) => (
              <div key={student.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => handleSelectStudent(student.id)}
                      className="rounded"
                    />
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      {student.profileImage ? (
                        <img src={student.profileImage} alt={student.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-white font-bold">{student.name[0]}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                        <span>{student.name}</span>
                        {student.rank > 0 && <span className="text-xs text-gray-500">#{student.rank}</span>}
                      </h4>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                        <span>{student.class.slice(0, 2)}</span>
                        <span>Roll: {student.rollNumber}</span>
                        <span>{student.email.slice(0, 22)}</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                          {student.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-8">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Progress</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${student.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{student.progress}%</span>
                      </div>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-gray-600">Avg Score</p>
                      <p className="text-lg font-bold text-green-600">{student.avgScore}%</p>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-gray-600">Study Hours</p>
                      <p className="text-lg font-bold text-purple-600">{student.studyHours}h</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowDetails(student)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-green-600" title="Send Message">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-blue-600" title="Send Email">
                        <Mail className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-orange-600" title="Analytics">
                        <BarChart3 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {filteredAndSortedStudents.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
          <p className="text-gray-600 mb-2">
            {searchTerm || filterClass !== 'all' || filterStatus !== 'all'
              ? 'Try adjusting your search or filters'
              : 'No students enrolled in your classes yet'}
          </p>
          <p className="text-sm text-gray-500">
            You teach: {instructorClasses.join(', ')}
          </p>
        </div>
      )}

      {/* Student Detail Modal */}
      {showDetails && (
        <StudentDetailModal
          student={showDetails}
          onClose={() => setShowDetails(null)}
        />
      )}
    </div>
  );
}
