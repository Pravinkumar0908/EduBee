'use client'
import { useState, useEffect } from 'react';
import {
  collection, addDoc, query, where, onSnapshot,
  serverTimestamp, updateDoc, doc, deleteDoc, getDoc, getDocs
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowLeft, Plus, Edit, Trash2, Eye, Save, X, Check,
  BookOpen, Users, Star, Target, Brain, BarChart3, Settings,
  FileText, Video, Calculator, TestTube, Search, Filter,
  AlertCircle, CheckCircle, Loader2, Monitor, Heart,
  MessageCircle, DollarSign, Globe2, Mic, PenTool, FileAudio,
  Certificate, DownloadCloud, Layers, Award, Package, Menu,
  ChevronDown, ChevronRight, Grid, List, Smartphone, Tablet,
  ExternalLink, Info, Zap, Clock, Upload, Link, Calendar,
  Shield, Unlock, Lock, Maximize2, MousePointer, Type,
  GraduationCap, Building, Phone, Mail, User
} from 'lucide-react';

const CourseBuilder = ({ onBack }) => {
  // Core States
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [instructor, setInstructor] = useState(null);

  // Navigation
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [currentStep, setCurrentStep] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  // Data
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Course Form - Auto-populated with instructor data
  const [courseForm, setCourseForm] = useState({
    title: '', shortDescription: '', detailedDescription: '', category: '',
    language: 'Hindi', instructorName: '', instructorEmail: '', instructorId: '',
    instructorBio: '', instructorPhoto: '', instructorPhone: '', instructorInstitution: '',
    instructorQualification: '', instructorExperience: '', instructorSubjects: [],
    modules: [], targetClass: '', stream: '', difficultyLevel: 'Beginner',
    estimatedCompletionTime: 30, courseType: 'self-paced', price: 0, isPaid: false,
    thumbnail: '', trailerVideo: '', isActive: true, status: 'draft',
    certificateEnabled: true, discussionForum: true, progressTracking: true,
    ratingsEnabled: true, totalStudents: 0, averageRating: 0
  });

  // Module/Lesson Forms
  const [moduleForm, setModuleForm] = useState({
    title: '', description: '', estimatedDuration: 60, lessons: []
  });

  const [lessonForm, setLessonForm] = useState({
    title: '', description: '', type: 'video', content: '', duration: 10, isFree: false
  });

  // UI States
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [selectedModuleIndex, setSelectedModuleIndex] = useState(null);
  const [errors, setErrors] = useState({});

  // YouTube Thumbnail Extraction
  const extractYouTubeThumbnail = (url) => {
    if (!url) return '';
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? `https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg` : '';
  };

  // Auto-update thumbnails
  useEffect(() => {
    if (courseForm.trailerVideo) {
      const thumbnail = extractYouTubeThumbnail(courseForm.trailerVideo);
      if (thumbnail) setCourseForm(prev => ({ ...prev, thumbnail }));
    }
  }, [courseForm.trailerVideo]);

  useEffect(() => {
    if (lessonForm.content && lessonForm.type === 'video') {
      const thumbnail = extractYouTubeThumbnail(lessonForm.content);
      if (thumbnail) setLessonForm(prev => ({ ...prev, thumbnail }));
    }
  }, [lessonForm.content, lessonForm.type]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchInstructorData(currentUser);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch instructor data from existing instructors collection using uid
  const fetchInstructorData = async (currentUser) => {
    try {
      setLoading(true);

      // Query instructors collection by uid field
      const instructorsRef = collection(db, 'instructors');
      const q = query(instructorsRef, where('uid', '==', currentUser.uid));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Get the first matching document
        const instructorDoc = querySnapshot.docs[0];
        const instructorData = {
          id: instructorDoc.id,
          ...instructorDoc.data()
        };

        console.log('Found existing instructor:', instructorData);
        setInstructor(instructorData);

        // Auto-populate course form with ALL instructor fields
        setCourseForm(prev => ({
          ...prev,
          instructorId: instructorData.instructorId || instructorData.id, // Use existing instructorId
          instructorName: instructorData.displayName || instructorData.name || '',
          instructorEmail: instructorData.email || '',
          instructorBio: instructorData.bio || '',
          instructorPhoto: instructorData.photoURL || '',
          instructorPhone: instructorData.phone || '',
          instructorInstitution: instructorData.institution || '',
          instructorQualification: instructorData.qualification || '',
          instructorExperience: instructorData.experience || '',
          instructorSubjects: instructorData.subjects || []
        }));

        // Load courses using existing instructorId
        loadCourses(instructorData.instructorId || instructorData.id);

      } else {
        setError('Instructor profile not found. Please complete your profile first.');
      }

    } catch (err) {
      console.error('Error fetching instructor data:', err);
      setError('Failed to fetch instructor data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load courses using instructorId field
  const loadCourses = (instructorId) => {
    try {
      const coursesRef = collection(db, 'courses');
      const coursesQuery = query(coursesRef, where('instructorId', '==', instructorId));

      const unsubscribe = onSnapshot(coursesQuery, (snapshot) => {
        const coursesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })).sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setCourses(coursesData);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Error loading courses:', error);
      setError('Failed to load courses');
    }
  };

  // Validation
  const validateCourse = () => {
    const newErrors = {};
    if (!courseForm.title.trim()) newErrors.title = 'Title required';
    if (!courseForm.shortDescription.trim()) newErrors.shortDescription = 'Description required';
    if (!courseForm.category) newErrors.category = 'Category required';
    if (!courseForm.targetClass) newErrors.targetClass = 'Target class required';
    if (!courseForm.stream) newErrors.stream = 'Stream required';
    if (courseForm.isPaid && courseForm.price <= 0) newErrors.price = 'Price must be > 0';
    if (courseForm.modules.length === 0) newErrors.modules = 'Add at least one module';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save course with existing instructor data
  const saveCourse = async () => {
    if (!user || !instructor || !validateCourse()) return;

    try {
      setSaving(true);

      const courseData = {
        ...courseForm,
        // Use all existing instructor fields
        instructorId: instructor.instructorId || instructor.id,
        instructorName: instructor.displayName || instructor.name,
        instructorEmail: instructor.email,
        instructorBio: instructor.bio,
        instructorPhoto: instructor.photoURL,
        instructorPhone: instructor.phone,
        instructorInstitution: instructor.institution,
        instructorQualification: instructor.qualification,
        instructorExperience: instructor.experience,
        instructorSubjects: instructor.subjects,
        instructorUid: instructor.uid, // Keep uid reference

        // Course metrics
        totalModules: courseForm.modules.length,
        totalLessons: courseForm.modules.reduce((sum, module) => sum + module.lessons.length, 0),
        totalDuration: courseForm.modules.reduce((sum, module) =>
          sum + module.lessons.reduce((lessonSum, lesson) => lessonSum + lesson.duration, 0), 0),
        createdAt: selectedCourse ? selectedCourse.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      if (selectedCourse) {
        await updateDoc(doc(db, 'courses', selectedCourse.id), courseData);
        console.log('Updated course with instructorId:', instructor.instructorId);
      } else {
        await addDoc(collection(db, 'courses'), courseData);
        console.log('Created course with instructorId:', instructor.instructorId);
      }

      resetForm();
      setCurrentScreen('dashboard');
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Error saving course: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Reset form with instructor data
  const resetForm = () => {
    setCourseForm({
      title: '', shortDescription: '', detailedDescription: '', category: '',
      language: 'Hindi',
      instructorName: instructor?.displayName || '',
      instructorEmail: instructor?.email || '',
      instructorId: instructor?.instructorId || instructor?.id || '',
      instructorBio: instructor?.bio || '',
      instructorPhoto: instructor?.photoURL || '',
      instructorPhone: instructor?.phone || '',
      instructorInstitution: instructor?.institution || '',
      instructorQualification: instructor?.qualification || '',
      instructorExperience: instructor?.experience || '',
      instructorSubjects: instructor?.subjects || [],
      modules: [], targetClass: '', stream: '', difficultyLevel: 'Beginner',
      estimatedCompletionTime: 30, courseType: 'self-paced', price: 0, isPaid: false,
      thumbnail: '', trailerVideo: '', isActive: true, status: 'draft',
      certificateEnabled: true, discussionForum: true, progressTracking: true,
      ratingsEnabled: true, totalStudents: 0, averageRating: 0
    });
    setSelectedCourse(null);
    setErrors({});
  };

  // Module functions
  const addModule = () => {
    if (!moduleForm.title.trim()) return alert('Module title required');

    const module = {
      ...moduleForm,
      id: Date.now(),
      order: courseForm.modules.length + 1,
      lessons: []
    };

    setCourseForm(prev => ({ ...prev, modules: [...prev.modules, module] }));
    setModuleForm({ title: '', description: '', estimatedDuration: 60, lessons: [] });
    setShowModuleForm(false);
  };

  const addLesson = () => {
    if (!lessonForm.title.trim() || selectedModuleIndex === null) {
      return alert('Lesson title required and select module');
    }

    let lessonData = {
      ...lessonForm,
      id: Date.now(),
      order: courseForm.modules[selectedModuleIndex].lessons.length + 1
    };

    if (lessonForm.type === 'video' && lessonForm.content) {
      const thumbnail = extractYouTubeThumbnail(lessonForm.content);
      if (thumbnail) lessonData.thumbnail = thumbnail;
    }

    setCourseForm(prev => {
      const newModules = [...prev.modules];
      newModules[selectedModuleIndex].lessons.push(lessonData);
      return { ...prev, modules: newModules };
    });

    setLessonForm({ title: '', description: '', type: 'video', content: '', duration: 10, isFree: false });
    setShowLessonForm(false);
    setSelectedModuleIndex(null);
  };

  // Course management
  const editCourse = (course) => {
    setSelectedCourse(course);
    setCourseForm({ ...course });
    setCurrentScreen('create-course');
    setCurrentStep(1);
  };

  const deleteCourse = async (courseId) => {
    if (!confirm('Delete this course?')) return;

    try {
      await deleteDoc(doc(db, 'courses', courseId));
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Error deleting course');
    }
  };

  const toggleStatus = async (courseId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'published' ? 'draft' : 'published';
      await updateDoc(doc(db, 'courses', courseId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || course.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-pulse">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Course Builder...</h3>
          <p className="text-gray-600">Fetching instructor profile and courses</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-sm mx-auto">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-8">Please log in as an instructor to build courses.</p>
          <button
            onClick={onBack}
            className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
          >
            Go Back to Login
          </button>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-sm mx-auto">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="space-y-3">
            <button
              onClick={() => fetchInstructorData(user)}
              className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
            >
              Retry
            </button>
            <button
              onClick={onBack}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Enhanced Dashboard with full instructor profile
  const renderDashboard = () => (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Enhanced Header with Complete Instructor Info */}
        <div className="bg-white rounded-2xl shadow-lg border p-6 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-6">
              {/* Instructor Photo */}
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                {instructor?.photoURL ? (
                  <img src={instructor.photoURL} alt={instructor.displayName} className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  <User className="w-8 h-8 text-white" />
                )}
              </div>

              {/* Instructor Info */}
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{instructor?.displayName}</h1>
                  {instructor?.isVerified && (
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  )}
                  {instructor?.accountType === 'instructor' && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      Instructor
                    </span>
                  )}
                </div>

                {/* Instructor Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-blue-600" />
                    <div>
                      <span className="text-gray-500">ID:</span>
                      <span className="ml-1 font-mono font-bold text-blue-600">{instructor?.instructorId}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <div>
                      <span className="text-gray-500">Email:</span>
                      <span className="ml-1 font-medium truncate max-w-[160px] inline-block align-middle">{instructor?.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <div className="flex items-center">
                      <span className="text-gray-500">Phone:</span>
                      <span
                        className="ml-1 font-medium truncate max-w-[90px] inline-block align-middle"
                        title={instructor?.phone} 
                      >
                        {instructor?.phone}
                      </span>
                    </div>

                  </div>

                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    <div>
                      <span className="text-gray-500">Institution:</span>
                      <span className="ml-1 font-medium">{instructor?.institution}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4 text-gray-500" />
                    <div>
                      <span className="text-gray-500">Qualification:</span>
                      <span className="ml-1 font-medium">{instructor?.qualification}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <span className="text-gray-500">Experience:</span>
                      <span className="ml-1 font-medium">{instructor?.experience} years</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 col-span-2">
                    <BookOpen className="w-4 h-4 text-gray-500" />
                    <div>
                      <span className="text-gray-500">Subjects:</span>
                      <span className="ml-1 font-medium">
                        {instructor?.subjects?.join(', ') || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                resetForm();
                setCurrentScreen('create-course');
              }}
              className="flex items-center space-x-2 px-2 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Add Course</span>
            </button>
          </div>
        </div>

        {/* Enhanced Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {[
            { label: 'Instructor ID', value: instructor?.instructorId || 'N/A', icon: Award, color: 'indigo' },
            { label: 'Total Courses', value: courses.length, icon: BookOpen, color: 'blue' },
            { label: 'Published', value: courses.filter(c => c.status === 'published').length, icon: CheckCircle, color: 'green' },
            { label: 'Total Students', value: instructor?.totalStudents || 0, icon: Users, color: 'purple' },
            { label: 'Total Uploads', value: instructor?.totalUploads || 0, icon: Upload, color: 'yellow' }
          ].map((stat, index) => (
            <div key={index} className={`bg-${stat.color}-50 rounded-2xl p-6 border border-${stat.color}-100`}>
              <div className={`w-12 h-12 bg-${stat.color}-500 rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`text-2xl font-bold text-gray-900 ${stat.label === 'Instructor ID' ? 'font-mono text-lg' : ''}`}>
                {stat.value}
              </div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-600 mb-6">
              Start by building your first course with Instructor ID:
              <span className="font-mono font-bold text-blue-600 ml-1">{instructor?.instructorId}</span>
            </p>
            <button
              onClick={() => {
                resetForm();
                setCurrentScreen('create-course');
              }}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700"
            >
              Build First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-2xl shadow-lg border overflow-hidden group hover:shadow-xl transition-all">

                {/* Course Header */}
                <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="w-12 h-12 text-white" />
                  )}

                  <div className="absolute top-4 right-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${course.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {course.status}
                    </span>
                  </div>

                  <div className="absolute top-4 left-4">
                    <div className="bg-white/20 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
                      {course.isPaid ? `₹${course.price}` : 'Free'}
                    </div>
                  </div>

                  <div className="absolute bottom-2 left-2">
                    <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-mono">
                      {course.instructorId}
                    </div>
                  </div>
                </div>

                {/* Course Content */}
                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.shortDescription}</p>

                  <div className="flex items-center space-x-4 mb-6 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{course.totalStudents || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{course.estimatedCompletionTime}h</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4" />
                      <span>{course.averageRating || 0}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => editCourse(course)}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleStatus(course.id, course.status)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium ${course.status === 'published'
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                    >
                      {course.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      onClick={() => deleteCourse(course.id)}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Course Form with steps
  const renderCourseForm = () => (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCourse ? 'Edit Course' : 'Build New Course'}
          </h2>
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[
            { id: 1, title: 'Basic', icon: BookOpen },
            { id: 2, title: 'Content', icon: Layers },
            { id: 3, title: 'Settings', icon: Settings },
            { id: 4, title: 'Review', icon: CheckCircle }
          ].map((step, index) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 cursor-pointer ${isCompleted ? 'bg-green-500 border-green-500 text-white' :
                      isActive ? 'bg-blue-500 border-blue-500 text-white' :
                        'bg-white border-gray-300 text-gray-400'
                    }`}
                  onClick={() => setCurrentStep(step.id)}
                >
                  {isCompleted ? <Check className="w-6 h-6" /> : <StepIcon className="w-6 h-6" />}
                </div>
                <div className="ml-3">
                  <div className={`text-sm font-medium ${isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                    {step.title}
                  </div>
                </div>
                {index < 3 && <div className={`w-12 h-0.5 mx-4 ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}></div>}
              </div>
            );
          })}
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-2xl shadow-lg border p-8">
          {currentStep === 1 && renderBasicStep()}
          {currentStep === 2 && renderContentStep()}
          {currentStep === 3 && renderSettingsStep()}
          {currentStep === 4 && renderReviewStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className={`px-6 py-3 rounded-xl font-medium ${currentStep === 1 ? 'bg-gray-100 text-gray-400' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
          >
            Previous
          </button>

          <div className="space-x-4">
            <button
              onClick={() => setCurrentScreen('dashboard')}
              className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>

            {currentStep < 4 ? (
              <button
                onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <button
                onClick={saveCourse}
                disabled={saving}
                className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-300 flex items-center space-x-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{selectedCourse ? 'Update Course' : 'Create Course'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Enhanced Basic Step with full instructor profile display
  const renderBasicStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Course Information</h3>

      {/* Complete Instructor Profile Display */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200 mb-6">
        <h4 className="font-medium text-blue-900 mb-4 flex items-center space-x-2">
          <Award className="w-5 h-5" />
          <span>Complete Instructor Profile</span>
          <span className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-xs font-semibold">Auto-Loaded from Database</span>
        </h4>

        {/* Instructor Profile Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <Award className="w-4 h-4" />
              <span>Instructor ID</span>
            </div>
            <div className="font-mono text-lg font-bold text-blue-900">{instructor?.instructorId}</div>
            <div className="text-xs text-blue-600 mt-1">Unique Identifier</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>Full Name</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{instructor?.displayName}</div>
            <div className="text-xs text-blue-600 mt-1">Display Name</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </div>
            <div className="text-sm font-bold text-blue-900 break-all">{instructor?.email}</div>
            <div className="text-xs text-blue-600 mt-1">{instructor?.emailVerified ? 'Verified' : 'Not Verified'}</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <Phone className="w-4 h-4" />
              <span>Phone</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{instructor?.phone}</div>
            <div className="text-xs text-blue-600 mt-1">Contact Number</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <Building className="w-4 h-4" />
              <span>Institution</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{instructor?.institution}</div>
            <div className="text-xs text-blue-600 mt-1">Affiliated Institution</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <GraduationCap className="w-4 h-4" />
              <span>Qualification</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{instructor?.qualification}</div>
            <div className="text-xs text-blue-600 mt-1">Academic Degree</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>Experience</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{instructor?.experience} Years</div>
            <div className="text-xs text-blue-600 mt-1">Teaching Experience</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-blue-100 md:col-span-2">
            <div className="text-sm text-blue-700 font-medium mb-2 flex items-center space-x-1">
              <BookOpen className="w-4 h-4" />
              <span>Subjects</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {instructor?.subjects?.map((subject, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {subject}
                </span>
              ))}
            </div>
            <div className="text-xs text-blue-600 mt-1">Teaching Subjects</div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-900">{instructor?.totalUploads || 0}</div>
            <div className="text-sm text-blue-600">Total Uploads</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-900">{instructor?.totalStudents || 0}</div>
            <div className="text-sm text-blue-600">Total Students</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-900">{instructor?.isVerified ? 'Yes' : 'No'}</div>
            <div className="text-sm text-blue-600">Verified Status</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Course Title */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
          <input
            type="text"
            value={courseForm.title}
            onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Complete Physics for Class 12"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.title ? 'border-red-300' : 'border-gray-300'
              }`}
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
        </div>

        {/* Short Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Short Description *</label>
          <textarea
            value={courseForm.shortDescription}
            onChange={(e) => setCourseForm(prev => ({ ...prev, shortDescription: e.target.value }))}
            rows={3}
            placeholder="Brief overview of the course"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 resize-none ${errors.shortDescription ? 'border-red-300' : 'border-gray-300'
              }`}
          />
          {errors.shortDescription && <p className="text-red-500 text-sm mt-1">{errors.shortDescription}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
          <select
            value={courseForm.category}
            onChange={(e) => setCourseForm(prev => ({ ...prev, category: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.category ? 'border-red-300' : 'border-gray-300'
              }`}
          >
            <option value="">Select Category</option>
            {instructor?.subjects?.map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
            <option value="Science">Science</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Technology">Technology</option>
            <option value="Languages">Languages</option>
            <option value="Business">Business</option>
            <option value="Arts">Arts</option>
          </select>
          {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
        </div>

        {/* Language */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
          <select
            value={courseForm.language}
            onChange={(e) => setCourseForm(prev => ({ ...prev, language: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="Hindi">Hindi</option>
            <option value="English">English</option>
            <option value="Both">Hindi & English</option>
          </select>
        </div>

        {/* Target Class */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Target Class *</label>
          <select
            value={courseForm.targetClass}
            onChange={(e) => setCourseForm(prev => ({ ...prev, targetClass: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.targetClass ? 'border-red-300' : 'border-gray-300'
              }`}
          >
            <option value="">Select Class</option>
            <option value="6th Grade">6th Grade</option>
            <option value="7th Grade">7th Grade</option>
            <option value="8th Grade">8th Grade</option>
            <option value="9th Grade">9th Grade</option>
            <option value="10th Grade">10th Grade</option>
            <option value="11th Grade">11th Grade</option>
            <option value="12th Grade">12th Grade</option>
            <option value="College">College</option>
          </select>
          {errors.targetClass && <p className="text-red-500 text-sm mt-1">{errors.targetClass}</p>}
        </div>

        {/* Stream */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Stream *</label>
          <select
            value={courseForm.stream}
            onChange={(e) => setCourseForm(prev => ({ ...prev, stream: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.stream ? 'border-red-300' : 'border-gray-300'
              }`}
          >
            <option value="">Select Stream</option>
            <option value="Science">Science</option>
            <option value="Commerce">Commerce</option>
            <option value="Arts">Arts</option>
            <option value="General">General</option>
          </select>
          {errors.stream && <p className="text-red-500 text-sm mt-1">{errors.stream}</p>}
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Duration (hours) *</label>
          <input
            type="number"
            min="1"
            value={courseForm.estimatedCompletionTime}
            onChange={(e) => setCourseForm(prev => ({ ...prev, estimatedCompletionTime: parseInt(e.target.value) }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
          <select
            value={courseForm.difficultyLevel}
            onChange={(e) => setCourseForm(prev => ({ ...prev, difficultyLevel: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Trailer Video with Auto Thumbnail */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Course Trailer Video URL
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Auto YouTube Thumbnail</span>
          </label>
          <div className="flex space-x-3">
            <input
              type="url"
              value={courseForm.trailerVideo}
              onChange={(e) => setCourseForm(prev => ({ ...prev, trailerVideo: e.target.value }))}
              placeholder="https://youtube.com/watch?v=..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {courseForm.thumbnail && (
              <img
                src={courseForm.thumbnail}
                alt="Auto Thumbnail"
                className="w-20 h-12 object-cover rounded border"
              />
            )}
          </div>
          {courseForm.thumbnail && (
            <p className="text-green-600 text-sm mt-1">✅ Thumbnail auto-generated from YouTube URL</p>
          )}
        </div>
      </div>
    </div>
  );

  // Content, Settings, and Review steps (same as before)
  const renderContentStep = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Course Content Structure</h3>
        <button
          onClick={() => setShowModuleForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="w-4 h-4" />
          <span>Add Module</span>
        </button>
      </div>

      {courseForm.modules.length > 0 ? (
        <div className="space-y-4">
          {courseForm.modules.map((module, moduleIndex) => (
            <div key={module.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">Module {moduleIndex + 1}: {module.title}</h4>
                  <p className="text-gray-600 text-sm">{module.description}</p>
                  <p className="text-gray-500 text-xs mt-1">{module.lessons.length} lessons • {module.estimatedDuration} min</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedModuleIndex(moduleIndex);
                      setShowLessonForm(true);
                    }}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Add Lesson
                  </button>
                  <button
                    onClick={() => setCourseForm(prev => ({
                      ...prev,
                      modules: prev.modules.filter((_, index) => index !== moduleIndex)
                    }))}
                    className="p-1 text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {module.lessons.length > 0 && (
                <div className="pl-4 border-l-2 border-blue-100">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <div key={lesson.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        {lesson.thumbnail ? (
                          <img src={lesson.thumbnail} alt={lesson.title} className="w-10 h-8 object-cover rounded" />
                        ) : (
                          <Video className="w-4 h-4 text-gray-500" />
                        )}
                        <div>
                          <span className="text-sm font-medium">{lesson.title}</span>
                          <div className="text-xs text-gray-500">
                            {lesson.type} • {lesson.duration} min
                            {lesson.isFree && <span className="ml-1 px-1 bg-green-100 text-green-700 rounded">Free</span>}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setCourseForm(prev => {
                          const newModules = [...prev.modules];
                          newModules[moduleIndex].lessons = newModules[moduleIndex].lessons.filter((_, index) => index !== lessonIndex);
                          return { ...prev, modules: newModules };
                        })}
                        className="p-1 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No modules added yet. Click "Add Module" to get started.</p>
        </div>
      )}

      {errors.modules && <p className="text-red-500 text-sm">{errors.modules}</p>}

      {/* Module Form Modal */}
      {showModuleForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">Add New Module</h4>
              <button onClick={() => setShowModuleForm(false)}>
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Module Title *</label>
                <input
                  type="text"
                  value={moduleForm.title}
                  onChange={(e) => setModuleForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter module title"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={moduleForm.description}
                  onChange={(e) => setModuleForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  placeholder="Brief description of this module"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Duration (minutes)</label>
                <input
                  type="number"
                  min="1"
                  value={moduleForm.estimatedDuration}
                  onChange={(e) => setModuleForm(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowModuleForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addModule}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Module
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Form Modal */}
      {showLessonForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">Add New Lesson</h4>
              <button onClick={() => setShowLessonForm(false)}>
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lesson Title *</label>
                <input
                  type="text"
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter lesson title"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lesson Type</label>
                <select
                  value={lessonForm.type}
                  onChange={(e) => setLessonForm(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="video">Video</option>
                  <option value="text">Text</option>
                  <option value="audio">Audio</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content URL
                  {lessonForm.type === 'video' && <span className="ml-2 text-xs text-blue-600">(Auto YouTube Thumbnail)</span>}
                </label>
                <input
                  type="url"
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Enter content URL"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    value={lessonForm.duration}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center pt-8">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={lessonForm.isFree}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, isFree: e.target.checked }))}
                      className="rounded text-blue-600"
                    />
                    <span className="text-sm">Free Preview</span>
                  </label>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowLessonForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addLesson}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Lesson
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSettingsStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Settings & Pricing</h3>

      {/* Pricing */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Pricing</h4>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer">
            <input
              type="radio"
              name="pricing"
              checked={!courseForm.isPaid}
              onChange={() => setCourseForm(prev => ({ ...prev, isPaid: false, price: 0 }))}
              className="text-blue-600"
            />
            <div>
              <div className="font-medium">Free Course</div>
              <div className="text-sm text-gray-600">No payment required</div>
            </div>
          </label>

          <label className="flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer">
            <input
              type="radio"
              name="pricing"
              checked={courseForm.isPaid}
              onChange={() => setCourseForm(prev => ({ ...prev, isPaid: true }))}
              className="text-blue-600"
            />
            <div>
              <div className="font-medium">Paid Course</div>
              <div className="text-sm text-gray-600">Premium content</div>
            </div>
          </label>
        </div>

        {courseForm.isPaid && (
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                <input
                  type="number"
                  min="1"
                  value={courseForm.price}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, price: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Features */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Course Features</h4>
        <div className="grid grid-cols-2 gap-4">
          {[
            { key: 'certificateEnabled', label: 'Digital Certificate' },
            { key: 'discussionForum', label: 'Discussion Forum' },
            { key: 'progressTracking', label: 'Progress Tracking' },
            { key: 'ratingsEnabled', label: 'Ratings & Reviews' }
          ].map((feature) => (
            <label key={feature.key} className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={courseForm[feature.key]}
                onChange={(e) => setCourseForm(prev => ({ ...prev, [feature.key]: e.target.checked }))}
                className="rounded text-blue-600"
              />
              <span className="text-sm">{feature.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Review & Publish</h3>

      {/* Course Summary */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h4 className="font-semibold text-blue-900 mb-4">Course Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{courseForm.modules.length}</div>
            <div className="text-sm text-gray-600">Modules</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {courseForm.modules.reduce((sum, module) => sum + module.lessons.length, 0)}
            </div>
            <div className="text-sm text-gray-600">Lessons</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">{courseForm.estimatedCompletionTime}h</div>
            <div className="text-sm text-gray-600">Duration</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {courseForm.isPaid ? `₹${courseForm.price}` : 'Free'}
            </div>
            <div className="text-sm text-gray-600">Price</div>
          </div>
        </div>
      </div>

      {/* Course Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h5 className="font-medium text-gray-900">Basic Information</h5>
          <div className="space-y-2 text-sm">
            <div><span className="text-gray-600">Title:</span> <span className="font-medium">{courseForm.title}</span></div>
            <div><span className="text-gray-600">Category:</span> <span className="font-medium">{courseForm.category}</span></div>
            <div><span className="text-gray-600">Target Class:</span> <span className="font-medium">{courseForm.targetClass}</span></div>
            <div><span className="text-gray-600">Stream:</span> <span className="font-medium">{courseForm.stream}</span></div>
            <div><span className="text-gray-600">Language:</span> <span className="font-medium">{courseForm.language}</span></div>
            <div><span className="text-gray-600">Difficulty:</span> <span className="font-medium">{courseForm.difficultyLevel}</span></div>
          </div>
        </div>

        <div className="space-y-4">
          <h5 className="font-medium text-gray-900">Instructor (From Database)</h5>
          <div className="space-y-2 text-sm">
            <div><span className="text-gray-600">ID:</span> <span className="font-mono font-bold text-blue-600">{courseForm.instructorId}</span></div>
            <div><span className="text-gray-600">Name:</span> <span className="font-medium">{courseForm.instructorName}</span></div>
            <div><span className="text-gray-600">Email:</span> <span className="font-medium">{courseForm.instructorEmail}</span></div>
            <div><span className="text-gray-600">Institution:</span> <span className="font-medium">{courseForm.instructorInstitution}</span></div>
            <div><span className="text-gray-600">Experience:</span> <span className="font-medium">{courseForm.instructorExperience} years</span></div>
          </div>
        </div>
      </div>

      {/* Validation Checklist */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h5 className="font-medium text-gray-900 mb-3">Validation Checklist</h5>
        <div className="space-y-2">
          {[
            { check: courseForm.title, label: 'Course Title' },
            { check: courseForm.shortDescription, label: 'Short Description' },
            { check: courseForm.category, label: 'Category' },
            { check: courseForm.targetClass, label: 'Target Class' },
            { check: courseForm.stream, label: 'Stream' },
            { check: courseForm.modules.length > 0, label: 'Course Modules' },
            { check: !courseForm.isPaid || courseForm.price > 0, label: 'Pricing Setup' },
            { check: courseForm.instructorId, label: 'Instructor ID from Database' }
          ].map((validation, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              {validation.check ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600" />
              )}
              <span className={validation.check ? 'text-green-700' : 'text-red-700'}>
                {validation.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Main render
  return (
    <>
      {currentScreen === 'dashboard' && renderDashboard()}
      {currentScreen === 'create-course' && renderCourseForm()}
    </>
  );
};

export default CourseBuilder;
