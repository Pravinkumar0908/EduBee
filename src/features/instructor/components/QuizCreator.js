'use client'
import { useState, useEffect } from 'react';
import { 
  collection, addDoc, getDocs, query, where, orderBy, onSnapshot,
  doc, updateDoc, deleteDoc, serverTimestamp, increment
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  Brain, Plus, Edit, Trash2, Eye, Copy, Play, 
  Clock, Users, CheckCircle, X, AlertCircle,
  BarChart3, Target, Award, Calendar, Search,
  Filter, Save, Settings, HelpCircle, Star,
  Loader2, BookOpen, User, FileText, Send,
  TrendingUp, Activity, ChevronRight, Sparkles,
  Upload, Code, Zap, Download
} from 'lucide-react';

export default function UniversalJSONQuizCreator() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [showCreator, setShowCreator] = useState(false);
  const [showJSONImporter, setShowJSONImporter] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingQuiz, setEditingQuiz] = useState(null);

  // JSON Import States
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [jsonPreview, setJsonPreview] = useState(null);
  const [importing, setImporting] = useState(false);

  // Quiz Creator States
  const [quizData, setQuizData] = useState({
    title: '',
    class: '',
    subject: '',
    chapter: '',
    description: '',
    duration: 30,
    passingScore: 60,
    difficulty: 'Medium',
    type: 'Multiple Choice',
    questions: [],
    isActive: true,
    allowRetakes: true,
    showResults: true,
    randomizeQuestions: false,
    timeLimit: true
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    question: '',
    type: 'multiple-choice',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: '',
    marks: 1,
    difficulty: 'Medium'
  });

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch quizzes from Firestore
  useEffect(() => {
    if (!authLoading && user) {
      fetchQuizzes();
    }
  }, [authLoading, user]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);

      const quizzesRef = collection(db, 'quizzes');
      const q = query(
        quizzesRef,
        where('instructorId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(q,
        (snapshot) => {
          const quizzesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          console.log(`✅ Loaded ${quizzesData.length} quizzes for instructor`);
          setQuizzes(quizzesData);
          setLoading(false);
        },
        (error) => {
          console.error('❌ Error fetching quizzes:', error);
          fetchQuizzesSimple();
        }
      );

      return () => unsubscribe();

    } catch (error) {
      console.error('❌ Error setting up quizzes listener:', error);
      fetchQuizzesSimple();
    }
  };

  const fetchQuizzesSimple = async () => {
    try {
      const quizzesRef = collection(db, 'quizzes');
      const q = query(
        quizzesRef,
        where('instructorId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const quizzesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setQuizzes(quizzesData);
    } catch (error) {
      console.error('❌ Fallback fetch failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ UNIVERSAL JSON PARSER - HANDLES ANY VALID JSON QUIZ FORMAT
  const parseAndValidateJSON = (jsonString) => {
    try {
      setJsonError('');
      
      // Parse JSON
      const parsed = JSON.parse(jsonString);
      
      console.log('📦 Parsed JSON:', parsed);

      // Validate required fields
      if (!parsed.title || typeof parsed.title !== 'string') {
        throw new Error('Missing or invalid "title" field');
      }

      if (!parsed.questions || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('Missing or empty "questions" array');
      }

      // Normalize quiz data structure
      const normalizedQuiz = {
        title: parsed.title,
        class: parsed.class || parsed.grade || '',
        subject: parsed.subject || parsed.topic || '',
        chapter: parsed.chapter || parsed.unit || '',
        description: parsed.description || parsed.desc || '',
        duration: parsed.duration || parsed.timeLimit || 30,
        passingScore: parsed.passingScore || parsed.passingPercentage || 60,
        difficulty: parsed.difficulty || parsed.level || 'Medium',
        type: parsed.type || 'Multiple Choice',
        isActive: parsed.isActive !== undefined ? parsed.isActive : true,
        allowRetakes: parsed.allowRetakes !== undefined ? parsed.allowRetakes : true,
        showResults: parsed.showResults !== undefined ? parsed.showResults : true,
        randomizeQuestions: parsed.randomizeQuestions || parsed.shuffle || false,
        timeLimit: parsed.timeLimit !== undefined ? parsed.timeLimit : true,
        questions: []
      };

      // Normalize questions
      parsed.questions.forEach((q, index) => {
        if (!q.question && !q.text) {
          throw new Error(`Question ${index + 1}: Missing question text`);
        }

        // Determine question type
        let questionType = 'multiple-choice';
        if (q.type) {
          questionType = q.type;
        } else if (q.options && q.options.length === 2) {
          questionType = 'true-false';
        }

        // Get options
        let options = [];
        if (q.options && Array.isArray(q.options)) {
          options = q.options;
        } else if (q.choices && Array.isArray(q.choices)) {
          options = q.choices;
        } else {
          options = ['', '', '', ''];
        }

        // Get correct answer
        let correctAnswer = 0;
        if (typeof q.correctAnswer === 'number') {
          correctAnswer = q.correctAnswer;
        } else if (typeof q.correct === 'number') {
          correctAnswer = q.correct;
        } else if (typeof q.answer === 'number') {
          correctAnswer = q.answer;
        } else if (typeof q.correctAnswer === 'string') {
          // Find index by matching string
          const answerIndex = options.findIndex(opt => 
            opt.toLowerCase() === q.correctAnswer.toLowerCase()
          );
          correctAnswer = answerIndex >= 0 ? answerIndex : 0;
        }

        normalizedQuiz.questions.push({
          id: Date.now() + index,
          question: q.question || q.text,
          type: questionType,
          options: options,
          correctAnswer: correctAnswer,
          explanation: q.explanation || q.hint || '',
          marks: q.marks || q.points || 1,
          difficulty: q.difficulty || q.level || normalizedQuiz.difficulty
        });
      });

      console.log('✅ Normalized Quiz:', normalizedQuiz);
      return normalizedQuiz;

    } catch (error) {
      console.error('❌ JSON Parse Error:', error);
      setJsonError(error.message);
      return null;
    }
  };

  // ✅ PREVIEW JSON DATA
  const handleJSONPreview = () => {
    if (!jsonInput.trim()) {
      setJsonError('Please enter JSON data');
      return;
    }

    const parsed = parseAndValidateJSON(jsonInput);
    if (parsed) {
      setJsonPreview(parsed);
      setJsonError('');
    }
  };

  // ✅ IMPORT JSON DATA
  const handleJSONImport = () => {
    if (!jsonPreview) {
      setJsonError('Please preview JSON first');
      return;
    }

    setQuizData(jsonPreview);
    setShowJSONImporter(false);
    setShowCreator(true);
    setJsonInput('');
    setJsonPreview(null);
    setJsonError('');
  };

  // ✅ SAMPLE JSON GENERATOR
  const generateSampleJSON = () => {
    const sampleJSON = {
      "title": "Sample Quiz - Basic Mathematics",
      "class": "8th Grade",
      "subject": "Mathematics",
      "chapter": "Chapter 1 - Algebra",
      "description": "This quiz covers basic algebraic concepts",
      "duration": 30,
      "passingScore": 60,
      "difficulty": "Medium",
      "questions": [
        {
          "question": "What is 2 + 2?",
          "options": ["3", "4", "5", "6"],
          "correctAnswer": 1,
          "explanation": "2 + 2 equals 4",
          "marks": 1,
          "difficulty": "Easy"
        },
        {
          "question": "Solve: x + 5 = 10",
          "options": ["x = 3", "x = 5", "x = 10", "x = 15"],
          "correctAnswer": 1,
          "explanation": "Subtract 5 from both sides: x = 10 - 5 = 5",
          "marks": 2,
          "difficulty": "Medium"
        },
        {
          "question": "Is π (pi) approximately equal to 3.14?",
          "options": ["True", "False"],
          "correctAnswer": 0,
          "explanation": "π ≈ 3.14159...",
          "marks": 1,
          "difficulty": "Easy"
        }
      ]
    };

    setJsonInput(JSON.stringify(sampleJSON, null, 2));
  };

  // Filter quizzes
  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.chapter?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClass === 'all' || quiz.class === filterClass;
    const matchesStatus = filterStatus === 'all' || quiz.status === filterStatus;
    return matchesSearch && matchesClass && matchesStatus;
  });

  // Add question to quiz
  const addQuestion = () => {
    if (currentQuestion.question.trim() && currentQuestion.options.some(opt => opt.trim())) {
      setQuizData(prev => ({
        ...prev,
        questions: [...prev.questions, { ...currentQuestion, id: Date.now() }]
      }));
      setCurrentQuestion({
        question: '',
        type: 'multiple-choice',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        marks: 1,
        difficulty: 'Medium'
      });
    }
  };

  // Remove question from quiz
  const removeQuestion = (questionId) => {
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId)
    }));
  };

  // Save quiz to Firestore
  const saveQuiz = async (publish = false) => {
    if (!user) return;

    if (!quizData.title || !quizData.class || !quizData.subject || quizData.questions.length === 0) {
      alert('Please fill in all required fields and add at least one question.');
      return;
    }

    try {
      setSaving(true);

      const quizToSave = {
        ...quizData,
        status: publish ? 'published' : 'draft',
        instructorId: user.uid,
        instructorName: user.displayName || 'Instructor',
        instructorEmail: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        totalQuestions: quizData.questions.length,
        totalMarks: quizData.questions.reduce((sum, q) => sum + q.marks, 0),
        attempts: 0,
        totalAttempts: 0,
        averageScore: 0,
        completionRate: 0,
        analytics: {
          views: 0,
          starts: 0,
          completions: 0,
          averageTime: 0
        }
      };

      if (editingQuiz) {
        const quizRef = doc(db, 'quizzes', editingQuiz.id);
        await updateDoc(quizRef, {
          ...quizToSave,
          createdAt: editingQuiz.createdAt,
          updatedAt: serverTimestamp()
        });
        console.log('✅ Quiz updated successfully');
      } else {
        const docRef = await addDoc(collection(db, 'quizzes'), quizToSave);
        console.log('✅ Quiz created with ID:', docRef.id);
      }

      resetQuizForm();
      setShowCreator(false);
      setEditingQuiz(null);

    } catch (error) {
      console.error('❌ Error saving quiz:', error);
      alert('Error saving quiz. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Reset quiz form
  const resetQuizForm = () => {
    setQuizData({
      title: '',
      class: '',
      subject: '',
      chapter: '',
      description: '',
      duration: 30,
      passingScore: 60,
      difficulty: 'Medium',
      type: 'Multiple Choice',
      questions: [],
      isActive: true,
      allowRetakes: true,
      showResults: true,
      randomizeQuestions: false,
      timeLimit: true
    });
    setCurrentQuestion({
      question: '',
      type: 'multiple-choice',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      marks: 1,
      difficulty: 'Medium'
    });
  };

  // Delete quiz
  const deleteQuiz = async (quizId) => {
    if (!confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'quizzes', quizId));
      console.log('✅ Quiz deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting quiz:', error);
      alert('Error deleting quiz. Please try again.');
    }
  };

  // Edit quiz
  const editQuiz = (quiz) => {
    setEditingQuiz(quiz);
    setQuizData({
      title: quiz.title || '',
      class: quiz.class || '',
      subject: quiz.subject || '',
      chapter: quiz.chapter || '',
      description: quiz.description || '',
      duration: quiz.duration || 30,
      passingScore: quiz.passingScore || 60,
      difficulty: quiz.difficulty || 'Medium',
      type: quiz.type || 'Multiple Choice',
      questions: quiz.questions || [],
      isActive: quiz.isActive !== undefined ? quiz.isActive : true,
      allowRetakes: quiz.allowRetakes !== undefined ? quiz.allowRetakes : true,
      showResults: quiz.showResults !== undefined ? quiz.showResults : true,
      randomizeQuestions: quiz.randomizeQuestions !== undefined ? quiz.randomizeQuestions : false,
      timeLimit: quiz.timeLimit !== undefined ? quiz.timeLimit : true
    });
    setShowCreator(true);
  };

  // Duplicate quiz
  const duplicateQuiz = async (quiz) => {
    const duplicatedQuiz = {
      ...quiz,
      title: `${quiz.title} (Copy)`,
      status: 'draft',
      instructorId: user.uid,
      instructorName: user.displayName || 'Instructor',
      instructorEmail: user.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      attempts: 0,
      totalAttempts: 0,
      averageScore: 0,
      analytics: {
        views: 0,
        starts: 0,
        completions: 0,
        averageTime: 0
      }
    };

    delete duplicatedQuiz.id;

    try {
      const docRef = await addDoc(collection(db, 'quizzes'), duplicatedQuiz);
      console.log('✅ Quiz duplicated with ID:', docRef.id);
    } catch (error) {
      console.error('❌ Error duplicating quiz:', error);
      alert('Error duplicating quiz. Please try again.');
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate stats
  const stats = {
    totalQuizzes: quizzes.length,
    publishedQuizzes: quizzes.filter(q => q.status === 'published').length,
    draftQuizzes: quizzes.filter(q => q.status === 'draft').length,
    totalAttempts: quizzes.reduce((sum, q) => sum + (q.totalAttempts || 0), 0),
    averageScore: quizzes.length > 0 ? 
      Math.round(quizzes.reduce((sum, q) => sum + (q.averageScore || 0), 0) / quizzes.length) : 0
  };

  // Loading state
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading quiz creator...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600">Please log in to access the quiz creator.</p>
        </div>
      </div>
    );
  }

  // ✅ JSON IMPORTER MODAL
  if (showJSONImporter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                <Code className="w-8 h-8 mr-3 text-purple-600" />
                Universal JSON Quiz Importer
              </h2>
              <p className="text-gray-600 mt-1">Paste your quiz JSON and instantly generate a complete quiz</p>
            </div>
            <button
              onClick={() => {
                setShowJSONImporter(false);
                setJsonInput('');
                setJsonPreview(null);
                setJsonError('');
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left: JSON Input */}
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-purple-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Upload className="w-5 h-5 mr-2 text-blue-600" />
                    Paste JSON Data
                  </h3>
                  <button
                    onClick={generateSampleJSON}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                  >
                    Load Sample
                  </button>
                </div>

                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder='Paste your JSON here, for example:
{
  "title": "My Quiz",
  "class": "8th Grade",
  "subject": "Math",
  "questions": [
    {
      "question": "What is 2+2?",
      "options": ["2", "3", "4", "5"],
      "correctAnswer": 2
    }
  ]
}'
                  className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm"
                />

                {jsonError && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-red-800">JSON Error</p>
                      <p className="text-sm text-red-600">{jsonError}</p>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={handleJSONPreview}
                    disabled={!jsonInput.trim()}
                    className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center space-x-2"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Preview Quiz</span>
                  </button>
                  <button
                    onClick={() => setJsonInput('')}
                    className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* JSON Format Guide */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  Supported JSON Fields
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <code className="font-mono bg-white px-2 py-0.5 rounded">title</code>
                      <span className="text-gray-600"> - Quiz title (required)</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <code className="font-mono bg-white px-2 py-0.5 rounded">questions</code>
                      <span className="text-gray-600"> - Array of questions (required)</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                    <div>
                      <code className="font-mono bg-white px-2 py-0.5 rounded">class, subject, chapter</code>
                      <span className="text-gray-600"> - Optional metadata</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                    <div>
                      <code className="font-mono bg-white px-2 py-0.5 rounded">duration, passingScore</code>
                      <span className="text-gray-600"> - Optional settings</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Preview */}
            <div className="space-y-4">
              {jsonPreview ? (
                <>
                  <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-green-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                        Quiz Preview
                      </h3>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                        Valid ✓
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-bold text-xl text-gray-900">{jsonPreview.title}</h4>
                        {jsonPreview.description && (
                          <p className="text-gray-600 text-sm mt-1">{jsonPreview.description}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {jsonPreview.class && (
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <p className="text-xs text-gray-600">Class</p>
                            <p className="font-semibold text-blue-900">{jsonPreview.class}</p>
                          </div>
                        )}
                        {jsonPreview.subject && (
                          <div className="p-3 bg-purple-50 rounded-lg">
                            <p className="text-xs text-gray-600">Subject</p>
                            <p className="font-semibold text-purple-900">{jsonPreview.subject}</p>
                          </div>
                        )}
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="text-xs text-gray-600">Questions</p>
                          <p className="font-semibold text-green-900">{jsonPreview.questions.length}</p>
                        </div>
                        <div className="p-3 bg-orange-50 rounded-lg">
                          <p className="text-xs text-gray-600">Total Marks</p>
                          <p className="font-semibold text-orange-900">
                            {jsonPreview.questions.reduce((sum, q) => sum + q.marks, 0)}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t">
                        <h5 className="font-semibold text-gray-900 mb-3">Sample Questions:</h5>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {jsonPreview.questions.slice(0, 5).map((q, index) => (
                            <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <div className="flex items-start justify-between mb-2">
                                <p className="font-medium text-gray-900 text-sm">Q{index + 1}. {q.question}</p>
                                <span className={`px-2 py-1 rounded text-xs ${getDifficultyColor(q.difficulty)}`}>
                                  {q.difficulty}
                                </span>
                              </div>
                              {q.options && (
                                <div className="space-y-1 mt-2">
                                  {q.options.map((opt, optIdx) => (
                                    <div key={optIdx} className={`text-xs flex items-center ${
                                      optIdx === q.correctAnswer ? 'text-green-600 font-medium' : 'text-gray-600'
                                    }`}>
                                      {optIdx === q.correctAnswer && <CheckCircle className="w-3 h-3 mr-1" />}
                                      {String.fromCharCode(65 + optIdx)}. {opt}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                          {jsonPreview.questions.length > 5 && (
                            <p className="text-sm text-gray-600 text-center">
                              ... and {jsonPreview.questions.length - 5} more questions
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleJSONImport}
                      className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all font-semibold flex items-center justify-center space-x-2 shadow-lg"
                    >
                      <Zap className="w-5 h-5" />
                      <span>Import Quiz & Start Editing</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl p-12 shadow-lg border-2 border-dashed border-gray-300 text-center">
                  <Code className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Preview Yet</h3>
                  <p className="text-gray-600 text-sm">
                    Paste your JSON data and click "Preview Quiz" to see the generated quiz
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quiz Creator Form (existing code continues...)
  if (showCreator) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}
            </h2>
            <p className="text-gray-600">Design interactive quizzes and assessments</p>
          </div>
          <button
            onClick={() => {
              setShowCreator(false);
              setEditingQuiz(null);
              resetQuizForm();
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quiz Setup - Left Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm border sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2 text-purple-600" />
                Quiz Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    value={quizData.title}
                    onChange={(e) => setQuizData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter quiz title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Class *
                    </label>
                    <select 
                      value={quizData.class}
                      onChange={(e) => setQuizData(prev => ({ ...prev, class: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                    >
                      <option value="">Select</option>
                      <option>6th Grade</option>
                      <option>7th Grade</option>
                      <option>8th Grade</option>
                      <option>9th Grade</option>
                      <option>10th Grade</option>
                      <option>11th Grade</option>
                      <option>12th Grade</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Subject *
                    </label>
                    <select 
                      value={quizData.subject}
                      onChange={(e) => setQuizData(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                    >
                      <option value="">Select</option>
                      <option>Mathematics</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Biology</option>
                      <option>English</option>
                      <option>Hindi</option>
                      <option>History</option>
                      <option>Geography</option>
                      <option>Computer Science</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Chapter/Topic
                  </label>
                  <input
                    type="text"
                    value={quizData.chapter}
                    onChange={(e) => setQuizData(prev => ({ ...prev, chapter: e.target.value }))}
                    placeholder="e.g., Chapter 5 - Light"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={quizData.description}
                    onChange={(e) => setQuizData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    placeholder="Brief description of the quiz..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Duration (min)
                    </label>
                    <input
                      type="number"
                      value={quizData.duration}
                      onChange={(e) => setQuizData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Passing %
                    </label>
                    <input
                      type="number"
                      value={quizData.passingScore}
                      onChange={(e) => setQuizData(prev => ({ ...prev, passingScore: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <select 
                    value={quizData.difficulty}
                    onChange={(e) => setQuizData(prev => ({ ...prev, difficulty: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>

                {/* Quiz Options */}
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Quiz Options</h4>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={quizData.allowRetakes}
                        onChange={(e) => setQuizData(prev => ({ ...prev, allowRetakes: e.target.checked }))}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Allow retakes</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={quizData.showResults}
                        onChange={(e) => setQuizData(prev => ({ ...prev, showResults: e.target.checked }))}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Show results immediately</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={quizData.randomizeQuestions}
                        onChange={(e) => setQuizData(prev => ({ ...prev, randomizeQuestions: e.target.checked }))}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Randomize questions</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={quizData.timeLimit}
                        onChange={(e) => setQuizData(prev => ({ ...prev, timeLimit: e.target.checked }))}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Enable time limit</span>
                    </label>
                  </div>
                </div>

                {/* Quiz Stats */}
                <div className="pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">{quizData.questions.length}</p>
                      <p className="text-xs text-gray-600">Questions</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">
                        {quizData.questions.reduce((sum, q) => sum + q.marks, 0)}
                      </p>
                      <p className="text-xs text-gray-600">Total Marks</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Question Builder - Right Column */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              
              {/* Add Question Form */}
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Plus className="w-5 h-5 mr-2 text-green-600" />
                  Add Question
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Question *
                    </label>
                    <textarea
                      value={currentQuestion.question}
                      onChange={(e) => setCurrentQuestion(prev => ({ ...prev, question: e.target.value }))}
                      rows={3}
                      placeholder="Enter your question here..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Question Type
                      </label>
                      <select 
                        value={currentQuestion.type}
                        onChange={(e) => setCurrentQuestion(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        <option value="multiple-choice">Multiple Choice</option>
                        <option value="true-false">True/False</option>
                        <option value="fill-blank">Fill in the Blank</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Marks
                      </label>
                      <input
                        type="number"
                        value={currentQuestion.marks}
                        onChange={(e) => setCurrentQuestion(prev => ({ ...prev, marks: parseInt(e.target.value) }))}
                        min="1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Difficulty
                      </label>
                      <select 
                        value={currentQuestion.difficulty}
                        onChange={(e) => setCurrentQuestion(prev => ({ ...prev, difficulty: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Hard</option>
                      </select>
                    </div>
                  </div>

                  {/* Options for Multiple Choice */}
                  {currentQuestion.type === 'multiple-choice' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Options *
                      </label>
                      <div className="space-y-2">
                        {currentQuestion.options.map((option, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <input
                              type="radio"
                              name="correctAnswer"
                              checked={currentQuestion.correctAnswer === index}
                              onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: index }))}
                              className="text-green-600"
                            />
                            <span className="text-sm font-medium text-gray-700 w-6">
                              {String.fromCharCode(65 + index)}.
                            </span>
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...currentQuestion.options];
                                newOptions[index] = e.target.value;
                                setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
                              }}
                              placeholder={`Option ${index + 1}`}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Select the radio button next to the correct answer
                      </p>
                    </div>
                  )}

                  {/* True/False */}
                  {currentQuestion.type === 'true-false' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Correct Answer *
                      </label>
                      <div className="flex items-center space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tfAnswer"
                            checked={currentQuestion.correctAnswer === 0}
                            onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: 0 }))}
                            className="text-green-600"
                          />
                          <span>True</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tfAnswer"
                            checked={currentQuestion.correctAnswer === 1}
                            onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: 1 }))}
                            className="text-green-600"
                          />
                          <span>False</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Explanation (Optional)
                    </label>
                    <textarea
                      value={currentQuestion.explanation}
                      onChange={(e) => setCurrentQuestion(prev => ({ ...prev, explanation: e.target.value }))}
                      rows={2}
                      placeholder="Explain why this is the correct answer..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <button
                    onClick={addQuestion}
                    disabled={!currentQuestion.question.trim() || !currentQuestion.options.some(opt => opt.trim())}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    Add Question to Quiz
                  </button>
                </div>
              </div>

              {/* Questions List */}
              {quizData.questions.length > 0 && (
                <div className="bg-white rounded-xl p-6 shadow-sm border">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HelpCircle className="w-5 h-5 mr-2 text-blue-600" />
                    Quiz Questions ({quizData.questions.length})
                  </h3>
                  
                  <div className="space-y-4">
                    {quizData.questions.map((question, index) => (
                      <div key={question.id} className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                                Q{index + 1}
                              </span>
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                {question.marks} mark{question.marks > 1 ? 's' : ''}
                              </span>
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                {question.type}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs ${getDifficultyColor(question.difficulty)}`}>
                                {question.difficulty}
                              </span>
                            </div>
                            <p className="text-gray-900 font-medium mb-2">{question.question}</p>
                            
                            {question.type === 'multiple-choice' && (
                              <div className="space-y-1">
                                {question.options.map((option, optIdx) => (
                                  <div key={optIdx} className={`text-sm flex items-center ${
                                    optIdx === question.correctAnswer 
                                      ? 'text-green-600 font-medium' 
                                      : 'text-gray-600'
                                  }`}>
                                    {optIdx === question.correctAnswer && (
                                      <CheckCircle className="w-4 h-4 mr-1" />
                                    )}
                                    <span className="font-medium mr-2">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    {option}
                                  </div>
                                ))}
                              </div>
                            )}

                            {question.type === 'true-false' && (
                              <div className="text-sm">
                                <span className="font-medium text-green-600">
                                  Correct Answer: {question.correctAnswer === 0 ? 'True' : 'False'}
                                </span>
                              </div>
                            )}
                            
                            {question.explanation && (
                              <p className="text-sm text-gray-600 mt-2 italic">
                                <strong>Explanation:</strong> {question.explanation}
                              </p>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <button 
                              onClick={() => removeQuestion(question.id)}
                              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Save Actions */}
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" id="notify-quiz" className="rounded" />
                    <label htmlFor="notify-quiz" className="text-sm text-gray-600">
                      Notify students when published
                    </label>
                  </div>
                  
                  <div className="flex space-x-4">
                    <button
                      onClick={() => {
                        setShowCreator(false);
                        setEditingQuiz(null);
                        resetQuizForm();
                      }}
                      disabled={saving}
                      className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveQuiz(false)}
                      disabled={saving || !quizData.title || !quizData.class || !quizData.subject || quizData.questions.length === 0}
                      className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>Save as Draft</span>
                    </button>
                    <button
                      onClick={() => saveQuiz(true)}
                      disabled={saving || !quizData.title || !quizData.class || !quizData.subject || quizData.questions.length === 0}
                      className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>Publish Quiz</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Quiz Dashboard
  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Quiz & Assessments</h1>
          <p className="text-gray-600">Create and manage interactive quizzes for students</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowJSONImporter(true)}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
          >
            <Code className="w-5 h-5" />
            <span>Import JSON</span>
          </button>
          <button
            onClick={() => setShowCreator(true)}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Create Quiz</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 lg:gap-6">
        <div className="bg-white rounded-xl p-4 lg:p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
              <p className="text-gray-600 text-sm">Total Quizzes</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 lg:p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.publishedQuizzes}</p>
              <p className="text-gray-600 text-sm">Published</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 lg:p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Edit className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.draftQuizzes}</p>
              <p className="text-gray-600 text-sm">Drafts</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 lg:p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalAttempts.toLocaleString()}
              </p>
              <p className="text-gray-600 text-sm">Total Attempts</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 lg:p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.averageScore}%</p>
              <p className="text-gray-600 text-sm">Avg Score</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search quizzes by title, subject, or chapter..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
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
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quizzes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredQuizzes.map((quiz) => (
          <div key={quiz.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all group">
            
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Brain className="w-6 h-6 text-purple-600" />
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status)}`}>
                  {quiz.status}
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(quiz.difficulty)}`}>
                  {quiz.difficulty}
                </span>
              </div>
            </div>

            <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">
              {quiz.title}
            </h3>
            
            <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-3">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  {quiz.class}
                </span>
                <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">
                  {quiz.subject}
                </span>
              </div>
            </div>

            {quiz.chapter && (
              <p className="text-sm text-gray-600 mb-3">{quiz.chapter}</p>
            )}

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{quiz.totalQuestions || quiz.questions?.length || 0} Questions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{quiz.duration} min</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{quiz.totalAttempts || 0} attempts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{quiz.averageScore || 0}% avg</span>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => editQuiz(quiz)}
                className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center justify-center space-x-1"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button 
                onClick={() => duplicateQuiz(quiz)}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Duplicate Quiz"
              >
                <Copy className="w-4 h-4 text-blue-600" />
              </button>
              <button 
                onClick={() => deleteQuiz(quiz.id)}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Delete Quiz"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredQuizzes.length === 0 && (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || filterClass !== 'all' || filterStatus !== 'all'
              ? 'Try adjusting your search or filters' 
              : 'Start by creating your first quiz or importing JSON data'}
          </p>
          <div className="flex items-center justify-center space-x-3">
            <button
              onClick={() => setShowJSONImporter(true)}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700"
            >
              <Code className="w-5 h-5" />
              <span>Import JSON</span>
            </button>
            <button
              onClick={() => setShowCreator(true)}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-700"
            >
              <Plus className="w-5 h-5" />
              <span>Create Quiz</span>
            </button>
          </div>
        </div>
      )}
      
    </div>
  );
}
