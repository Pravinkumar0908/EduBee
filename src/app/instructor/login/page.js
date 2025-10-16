'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { 
  Eye, EyeOff, Mail, Lock, User,
  Phone, ChevronLeft, AlertCircle,
  CheckCircle, Loader, Building, Award, IdCard,
  Copy, Users, GraduationCap, Clock
} from 'lucide-react';


export default function InstructorLoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(1);
  const [generatedId, setGeneratedId] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);


  // Form data states
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    phone: '',
    institution: '',
    qualification: '',
    experience: '',
    subjects: [],
    classes: [],
    bio: '',
    agreeToTerms: false
  });


  // Generate unique instructor ID
  const generateInstructorId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = 'INS-';
    for (let i = 0; i < 8; i++) {
      id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
  };


  // Check if user is already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && !isLoading) {
        try {
          const instructorRef = doc(db, 'instructors', user.uid);
          const instructorSnap = await getDoc(instructorRef);
          
          if (instructorSnap.exists()) {
            const instructorData = instructorSnap.data();
            
            // Check if instructor is approved
            if (instructorData.isApproved === true) {
              console.log('✅ User already logged in as approved instructor');
              router.push('/instructor');
            } else {
              // If not approved, sign them out
              await auth.signOut();
              setError('⏳ Your account is pending approval. Please wait for admin verification.');
            }
          }
        } catch (error) {
          console.error('Error checking instructor profile:', error);
        }
      }
    });


    return () => unsubscribe();
  }, [router, isLoading]);


  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };


  // Handle subject selection
  const handleSubjectChange = (subject) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };


  // Handle class/grade selection
  const handleClassChange = (classLevel) => {
    setFormData(prev => ({
      ...prev,
      classes: prev.classes.includes(classLevel)
        ? prev.classes.filter(c => c !== classLevel)
        : [...prev.classes, classLevel]
    }));
  };


  // Validate form
  const validateForm = () => {
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    if (!formData.password) {
      setError('Password is required');
      return false;
    }


    if (!isLogin) {
      if (step === 1) {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return false;
        }


        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          return false;
        }


        if (!formData.displayName.trim()) {
          setError('Full name is required');
          return false;
        }
      }


      if (step === 2) {
        if (!formData.institution.trim()) {
          setError('Institution name is required');
          return false;
        }


        if (formData.subjects.length === 0) {
          setError('Please select at least one subject');
          return false;
        }


        if (formData.classes.length === 0) {
          setError('Please select at least one class/grade');
          return false;
        }


        if (!formData.agreeToTerms) {
          setError('Please agree to the terms and conditions');
          return false;
        }
      }
    }


    return true;
  };


  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;


    setIsLoading(true);
    setError('');


    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      // Check if user exists in instructors collection
      const instructorRef = doc(db, 'instructors', userCredential.user.uid);
      const instructorSnap = await getDoc(instructorRef);
      
      if (!instructorSnap.exists()) {
        setError('This account is not registered as an instructor.');
        await auth.signOut();
        setIsLoading(false);
        return;
      }


      const instructorData = instructorSnap.data();
      
      // ✅ CHECK IF INSTRUCTOR IS APPROVED
      if (instructorData.isApproved !== true) {
        setError('⏳ Your account is pending admin approval. Please wait for verification. You will be notified once approved.');
        await auth.signOut();
        setIsLoading(false);
        return;
      }


      setSuccess(`Welcome back, ${instructorData.displayName}!`);
      
      setTimeout(() => {
        router.push('/instructor');
      }, 1500);
      
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.code === 'auth/user-not-found') {
        setError('No account found with this email address');
      } else if (error.code === 'auth/wrong-password') {
        setError('Invalid password');
      } else if (error.code === 'auth/invalid-credential') {
        setError('Invalid email or password');
      } else {
        setError('Login failed. Please check your credentials');
      }
      setIsLoading(false);
    }
  };


  // Handle forgot password
  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      setError('Please enter your email address');
      return;
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }


    setIsLoading(true);
    setError('');
    
    try {
      await sendPasswordResetEmail(auth, formData.email);
      setSuccess('✅ Password reset email sent! Check your inbox and spam folder.');
      setShowForgotPassword(false);
    } catch (error) {
      console.error('Password reset error:', error);
      if (error.code === 'auth/user-not-found') {
        setError('No account found with this email address');
      } else {
        setError('Failed to send reset email. Please try again');
      }
    }
    setIsLoading(false);
  };


  // Handle signup - Step 1 to Step 2
  const handleContinueToStep2 = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setStep(2);
    }
  };


  // Handle signup - Final registration
  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;


    setIsLoading(true);
    setError('');


    try {
      // Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );


      const user = userCredential.user;
      const instructorId = generateInstructorId();


      // ✅ CREATE INSTRUCTOR PROFILE WITH isApproved: false BY DEFAULT
      const instructorData = {
        uid: user.uid,
        email: user.email,
        displayName: formData.displayName,
        phone: formData.phone || '',
        institution: formData.institution,
        qualification: formData.qualification || '',
        experience: formData.experience || '',
        subjects: formData.subjects,
        classes: formData.classes,
        bio: formData.bio || '',
        instructorId: instructorId,
        role: 'instructor',
        isActive: true,
        isApproved: false, // ✅ BY DEFAULT FALSE - ADMIN APPROVAL NEEDED
        isVerified: false,
        rating: 0,
        totalReviews: 0,
        totalStudents: 0,
        photoURL: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        approvalStatus: 'pending' // ✅ ADDITIONAL STATUS FIELD
      };


      // Save to instructors collection
      await setDoc(doc(db, 'instructors', user.uid), instructorData);


      console.log('✅ Instructor profile created successfully (Pending Approval)');
      setGeneratedId(instructorId);
      setSuccess(`🎉 Account created successfully! Your Instructor ID is: ${instructorId}. 

⏳ Your account is pending admin approval. You will be able to login once an administrator approves your account. Please check your email for updates.`);
      
      // Sign out the user immediately after registration
      await auth.signOut();
      
      setTimeout(() => {
        setIsLogin(true);
        setStep(1);
        setFormData({
          email: formData.email,
          password: '',
          confirmPassword: '',
          displayName: '',
          phone: '',
          institution: '',
          qualification: '',
          experience: '',
          subjects: [],
          classes: [],
          bio: '',
          agreeToTerms: false
        });
        setGeneratedId('');
        setSuccess('');
      }, 10000);
      
    } catch (error) {
      console.error('Signup error:', error);
      
      if (error.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists');
      } else if (error.code === 'auth/weak-password') {
        setError('Password is too weak. Please use at least 6 characters');
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address');
      } else {
        setError('Failed to create account. Please try again');
      }
    }
    
    setIsLoading(false);
  };


  // Copy instructor ID to clipboard
  const copyInstructorId = () => {
    if (generatedId) {
      navigator.clipboard.writeText(generatedId);
      setSuccess(success + '\n✅ Instructor ID copied to clipboard!');
    }
  };


  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'Hindi', 'History', 'Geography', 'Economics',
    'Political Science', 'Psychology', 'Sociology', 'Philosophy',
    'Commerce', 'Accountancy', 'Business Studies', 'Statistics'
  ];


  const classLevels = [
    'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11 (Science)', 'Class 11 (Commerce)', 'Class 11 (Arts)',
    'Class 12 (Science)', 'Class 12 (Commerce)', 'Class 12 (Arts)'
  ];


  const renderLoginForm = () => (
    <form onSubmit={handleLogin} className="space-y-6">
      {/* ✅ APPROVAL NOTICE */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start space-x-2">
          <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Account Approval Required</p>
            <p className="text-xs text-blue-600 mt-1">
              All instructor accounts require admin approval before login access is granted.
            </p>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email Address
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your email"
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            value={formData.password}
            onChange={handleInputChange}
            className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your password"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>


      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowForgotPassword(true)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          disabled={isLoading}
        >
          Forgot password?
        </button>
      </div>


      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          'Sign in to Instructor Portal'
        )}
      </button>
    </form>
  );


  const renderSignupStep1 = () => (
    <form onSubmit={handleContinueToStep2} className="space-y-6">
      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-2">
          Full Name *
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="displayName"
            name="displayName"
            type="text"
            required
            value={formData.displayName}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your full name"
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email Address *
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your email"
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          Phone Number
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your phone number"
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Password *
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            value={formData.password}
            onChange={handleInputChange}
            className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Create password (min. 6 characters)"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>


      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
          Confirm Password *
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            required
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Confirm your password"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>


      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          'Continue to Professional Details'
        )}
      </button>
    </form>
  );


  const renderSignupStep2 = () => (
    <form onSubmit={handleSignup} className="space-y-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
        <div className="flex items-start space-x-2">
          <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              <strong>Important:</strong> Admin Approval Required
            </p>
            <p className="text-xs text-yellow-700 mt-1">
              After registration, your account will be pending approval. You can login only after admin verification.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-center space-x-2">
          <IdCard className="w-5 h-5 text-blue-600" />
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> You'll receive a unique Instructor ID after registration.
          </p>
        </div>
      </div>


      <div>
        <label htmlFor="institution" className="block text-sm font-medium text-gray-700 mb-2">
          Institution/School Name *
        </label>
        <div className="relative">
          <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="institution"
            name="institution"
            type="text"
            required
            value={formData.institution}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter institution name"
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="qualification" className="block text-sm font-medium text-gray-700 mb-2">
          Qualification
        </label>
        <div className="relative">
          <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="qualification"
            name="qualification"
            type="text"
            value={formData.qualification}
            onChange={handleInputChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., B.Tech, M.Sc."
            disabled={isLoading}
          />
        </div>
      </div>


      <div>
        <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-2">
          Teaching Experience
        </label>
        <input
          id="experience"
          name="experience"
          type="text"
          value={formData.experience}
          onChange={handleInputChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="e.g., 2 years"
          disabled={isLoading}
        />
      </div>


      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Teaching Subjects * (Select at least one)
        </label>
        <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto border border-gray-300 rounded-xl p-4">
          {subjects.map((subject) => (
            <label key={subject} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.subjects.includes(subject)}
                onChange={() => handleSubjectChange(subject)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
                disabled={isLoading}
              />
              <span className="text-sm text-gray-700">{subject}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Selected: {formData.subjects.length} subject{formData.subjects.length !== 1 ? 's' : ''}
        </p>
      </div>


      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-gray-600" />
            <span>Teaching Classes/Grades * (Select at least one)</span>
          </div>
        </label>
        <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto border border-gray-300 rounded-xl p-4 bg-gray-50">
          {classLevels.map((classLevel) => (
            <label key={classLevel} className="flex items-center space-x-2 hover:bg-white p-2 rounded">
              <input
                type="checkbox"
                checked={formData.classes.includes(classLevel)}
                onChange={() => handleClassChange(classLevel)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
                disabled={isLoading}
              />
              <span className="text-sm text-gray-700">{classLevel}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Selected: {formData.classes.length} class{formData.classes.length !== 1 ? 'es' : ''}
        </p>
      </div>


      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
          Brief Bio (Optional)
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          value={formData.bio}
          onChange={handleInputChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
          placeholder="Tell us about your teaching experience..."
          disabled={isLoading}
        />
      </div>


      <div className="flex items-start">
        <input
          id="agreeToTerms"
          name="agreeToTerms"
          type="checkbox"
          required
          checked={formData.agreeToTerms}
          onChange={handleInputChange}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mt-1"
          disabled={isLoading}
        />
        <label htmlFor="agreeToTerms" className="ml-3 block text-sm text-gray-900">
          I agree to the Terms and Conditions and Privacy Policy *
        </label>
      </div>


      <div className="flex space-x-4">
        <button
          type="button"
          onClick={() => setStep(1)}
          disabled={isLoading}
          className="flex-1 flex justify-center py-3 px-4 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Back
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.agreeToTerms}
          className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader className="w-5 h-5 animate-spin" />
          ) : (
            'Create Instructor Account'
          )}
        </button>
      </div>
    </form>
  );


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-20 w-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
            <GraduationCap className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            {isLogin ? 'Instructor Portal' : 'Join as Instructor'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isLogin 
              ? 'Sign in to your instructor dashboard' 
              : `Step ${step} of 2 - ${step === 1 ? 'Account Setup' : 'Professional Details'}`
            }
          </p>
        </div>


        {/* Error/Success Messages */}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}


        {success && (
          <div className="rounded-xl bg-green-50 border border-green-200 p-4">
            <div className="flex">
              <CheckCircle className="h-5 w-5 text-green-400 mt-0.5" />
              <div className="ml-3 flex-1">
                <p className="text-sm text-green-800 whitespace-pre-line">{success}</p>
                {generatedId && (
                  <div className="mt-3 p-3 bg-blue-100 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IdCard className="w-4 h-4 text-blue-600" />
                        <span className="text-xs text-blue-600 font-medium">Instructor ID:</span>
                      </div>
                      <button
                        onClick={copyInstructorId}
                        className="p-1 hover:bg-blue-200 rounded text-blue-600"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-mono text-lg font-bold text-blue-800 mt-1">
                      {generatedId}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      💡 Save this ID - you'll need it for future reference!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}


        {/* Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {isLogin ? renderLoginForm() : (step === 1 ? renderSignupStep1() : renderSignupStep2())}


          {/* Toggle Login/Signup */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setStep(1);
                  setError('');
                  setSuccess('');
                  setGeneratedId('');
                  setFormData({
                    email: '',
                    password: '',
                    confirmPassword: '',
                    displayName: '',
                    phone: '',
                    institution: '',
                    qualification: '',
                    experience: '',
                    subjects: [],
                    classes: [],
                    bio: '',
                    agreeToTerms: false
                  });
                }}
                disabled={isLoading}
                className="font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
              >
                {isLogin ? 'Sign up here' : 'Sign in here'}
              </button>
            </p>
          </div>


          {/* Back to Student Portal */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => router.push('/login')}
              disabled={isLoading}
              className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50"
            >
              ← Back to Student Portal
            </button>
          </div>
        </div>
      </div>


      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-4">Reset Password</h3>
            <p className="text-sm text-gray-600 mb-6">
              Enter your email address and we'll send you a link to reset your password.
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter your email"
                />
              </div>
            </div>


            <div className="flex gap-3">
              <button
                onClick={() => setShowForgotPassword(false)}
                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleForgotPassword}
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold disabled:opacity-50"
              >
                {isLoading ? <Loader className="w-5 h-5 animate-spin mx-auto" /> : 'Send Reset Link'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
