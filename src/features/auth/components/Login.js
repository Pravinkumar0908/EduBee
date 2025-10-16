'use client'
import { useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft,
  Eye,
  EyeOff,
  Sun,
  Moon,
  GraduationCap,
  CheckCircle,
  Loader2,
  AlertCircle,
  Mail,
  Phone,
  User,
  BookOpen,
  Video,
  Brain,
  Award,
  Star,
  Sparkles,
  Shield,
  Zap,
  Leaf,
  Gift
} from 'lucide-react';

const generateRollNumber = () => {
  const min = 100000;
  const max = 999999;
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const generateStudentId = () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  
  let result = '';
  
  // Generate 4 random uppercase letters
  for (let i = 0; i < 4; i++) {
    result += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  
  // Generate 4 random digits
  for (let i = 0; i < 4; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  
  return result;
};

// Generate referral code
const generateReferralCode = (studentId = null) => {
  if (studentId) {
    return `REF${studentId.substring(0, 4)}${Date.now().toString(36).toUpperCase().substring(0, 4)}`;
  }
  return `REF${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
};

// Calculate tier based on referral count
const calculateTier = (referralCount) => {
  if (referralCount >= 31) return 'Platinum';
  if (referralCount >= 16) return 'Gold';
  if (referralCount >= 6) return 'Silver';
  return 'Bronze';
};

// Get reward amount based on tier
const getRewardAmount = (tier) => {
  const rewards = {
    'Bronze': 100,
    'Silver': 150,
    'Gold': 200,
    'Platinum': 300
  };
  return rewards[tier] || 100;
};

// Process referral reward
const processReferralReward = async (referralCode, newUserId, newUserName, newUserEmail) => {
  try {
    if (!referralCode || referralCode.trim() === '') {
      console.log('No referral code provided');
      return false;
    }

    console.log('🔍 Processing referral for code:', referralCode);

    // Find referrer by code
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('referralCode', '==', referralCode.trim().toUpperCase()));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const referrerDoc = querySnapshot.docs[0];
      const referrerData = referrerDoc.data();
      const referrerId = referrerData.uid;

      console.log('✅ Referrer found:', referrerData.fullName);

      // Get current referral count for tier calculation
      const referralsRef = collection(db, 'referrals');
      const refCountQuery = query(referralsRef, where('referrerId', '==', referrerId));
      const refCountSnapshot = await getDocs(refCountQuery);
      const currentReferrals = refCountSnapshot.docs.length;

      // Calculate tier and reward
      const tier = calculateTier(currentReferrals);
      const rewardAmount = getRewardAmount(tier);

      console.log('💰 Reward details:', { tier, rewardAmount, currentReferrals });

      // Add referral record
      const referralDoc = await addDoc(collection(db, 'referrals'), {
        referrerId: referrerId,
        referrerName: referrerData.fullName,
        referrerEmail: referrerData.email,
        referredUserId: newUserId,
        referredUserName: newUserName,
        referredUserEmail: newUserEmail,
        status: 'completed',
        amount: rewardAmount,
        tier: tier,
        referralCode: referralCode,
        createdAt: serverTimestamp(),
        completedAt: serverTimestamp()
      });

      console.log('✅ Referral record created:', referralDoc.id);

      // Update referrer's wallet and stats
      const currentWallet = referrerData.walletPoints || 0;
      const currentTotalReferrals = referrerData.totalReferrals || 0;
      
      await updateDoc(doc(db, 'users', referrerDoc.id), {
        walletPoints: currentWallet + rewardAmount,
        totalReferrals: currentTotalReferrals + 1,
        lastReferralAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      console.log('✅ Referrer wallet updated:', currentWallet + rewardAmount);

      // Give welcome bonus to new user (50 rupees)
      const newUserQuery = query(usersRef, where('uid', '==', newUserId));
      const newUserSnapshot = await getDocs(newUserQuery);
      
      if (!newUserSnapshot.empty) {
        await updateDoc(doc(db, 'users', newUserSnapshot.docs[0].id), {
          referredBy: referralCode,
          referredByName: referrerData.fullName,
          walletPoints: 50,
          updatedAt: serverTimestamp()
        });
        
        console.log('✅ New user welcome bonus added: 50');
      }

      console.log('🎉 Referral processed successfully!');
      return true;
    } else {
      console.log('❌ Referral code not found:', referralCode);
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error processing referral:', error);
    return false;
  }
};

// Check if roll number exists
const checkRollNumberExists = async (rollNumber) => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('rollNumber', '==', rollNumber));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking roll number:', error);
    return false;
  }
};

// Check if student ID exists
const checkStudentIdExists = async (studentId) => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking student ID:', error);
    return false;
  }
};

// Generate unique roll number
const generateUniqueRollNumber = async () => {
  let rollNumber;
  let attempts = 0;
  const maxAttempts = 10;
  
  do {
    rollNumber = generateRollNumber();
    const exists = await checkRollNumberExists(rollNumber);
    
    if (!exists) {
      console.log('✅ Generated unique roll number:', rollNumber);
      return rollNumber;
    }
    
    attempts++;
    console.log(`⚠️ Roll number ${rollNumber} already exists. Retrying... (${attempts}/${maxAttempts})`);
  } while (attempts < maxAttempts);
  
  throw new Error('Failed to generate unique roll number after maximum attempts');
};

// Generate unique student ID
const generateUniqueStudentId = async () => {
  let studentId;
  let attempts = 0;
  const maxAttempts = 10;
  
  do {
    studentId = generateStudentId();
    const exists = await checkStudentIdExists(studentId);
    
    if (!exists) {
      console.log('✅ Generated unique student ID:', studentId);
      return studentId;
    }
    
    attempts++;
    console.log(`⚠️ Student ID ${studentId} already exists. Retrying... (${attempts}/${maxAttempts})`);
  } while (attempts < maxAttempts);
  
  throw new Error('Failed to generate unique student ID after maximum attempts');
};

const Login = ({ onLogin, onBack }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get referral code from URL
  const referralCodeFromURL = searchParams?.get('ref') || '';
  
  const [currentView, setCurrentView] = useState('signup');
  const [formData, setFormData] = useState({
    referralCode: referralCodeFromURL  // Pre-fill referral code
  });
  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [darkMode, setDarkMode] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [animationStep, setAnimationStep] = useState(0);
  const [pendingUserData, setPendingUserData] = useState(null);
  const [referralInfo, setReferralInfo] = useState(null);

  // Enhanced Study-focused Images
  const sliderImages = [
    {
      url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop',
      title: 'Smart Learning',
      subtitle: 'AI-powered study platform for students',
      gradient: 'from-blue-600 to-purple-600'
    },
    {
      url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=600&fit=crop',
      title: 'Interactive Quizzes',
      subtitle: 'Test your knowledge with smart assessments',
      gradient: 'from-green-600 to-blue-600'
    },
    {
      url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=600&fit=crop',
      title: 'Live Classes',
      subtitle: 'Join interactive sessions with expert teachers',
      gradient: 'from-purple-600 to-pink-600'
    },
    {
      url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop',
      title: 'Digital Notes',
      subtitle: 'Access comprehensive study materials anytime',
      gradient: 'from-orange-600 to-red-600'
    }
  ];

  // Student Features Showcase
  const studentFeatures = [
    { icon: BookOpen, title: 'Study Materials', desc: 'Comprehensive notes & PDFs' },
    { icon: Video, title: 'Live Classes', desc: 'Interactive video sessions' },
    { icon: Brain, title: 'AI Quizzes', desc: 'Smart testing system' },
    { icon: Award, title: 'Achievements', desc: 'Track your progress' }
  ];

  // Enhanced Stream options with Agriculture
  const streamOptions = {
    'Science': {
      subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science'],
      icon: '🧪',
      description: 'Medical, Engineering & Tech careers'
    },
    'Commerce': {
      subjects: ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'],
      icon: '📊',
      description: 'Business, Finance & Management careers'
    },
    'Arts/Humanities': {
      subjects: ['History', 'Political Science', 'Geography', 'Psychology', 'Sociology', 'English', 'Hindi','Sanskrit'],
      icon: '📚',
      description: 'Literature, Social Sciences & Liberal Arts'
    },
    'Agriculture': {
      subjects: ['Agriculture Science', 'Agricultural Biology', 'English', 'Hindi', 'Agricultural Chemistry'],
      icon: '🌾',
      description: 'Farming, Agricultural Technology & Rural Development'
    }
  };

  // Check if referral code is valid on component mount
  useEffect(() => {
    const checkReferralCode = async () => {
      if (referralCodeFromURL && referralCodeFromURL.trim() !== '') {
        try {
          console.log('🔍 Checking referral code:', referralCodeFromURL);
          
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('referralCode', '==', referralCodeFromURL.trim().toUpperCase()));
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            const referrerData = querySnapshot.docs[0].data();
            setReferralInfo({
              name: referrerData.fullName || 'A friend',
              email: referrerData.email,
              valid: true
            });
            console.log('✅ Valid referral code from:', referrerData.fullName);
            
            // Auto-switch to register view when referred
            setCurrentView('register');
          } else {
            setReferralInfo({ valid: false });
            console.log('❌ Invalid referral code');
          }
        } catch (error) {
          console.error('Error checking referral code:', error);
        }
      }
    };

    checkReferralCode();
  }, [referralCodeFromURL]);

  // Enhanced Student Registration Fields with Stream Selection - FIXED LOGIC
  const getStudentFields = () => {
    // Check if class 11 or 12 is selected to show stream field
    const showStreamField = formData.class === '11th Grade' || formData.class === '12th Grade';
    
    // Base fields that appear for all classes
    const baseFields = [
      [
        { 
          name: 'fullName', 
          label: 'Full Name', 
          type: 'text', 
          required: true, 
          placeholder: 'Enter your full name',
          icon: User 
        },
        { 
          name: 'email', 
          label: 'Email Address', 
          type: 'email', 
          required: true, 
          placeholder: 'your.email@example.com',
          icon: Mail 
        }
      ],
      [
        { 
          name: 'phone', 
          label: 'Phone Number', 
          type: 'tel', 
          required: true, 
          placeholder: '+91 98765 43210',
          icon: Phone 
        },
        { 
          name: 'class', 
          label: 'Class/Grade', 
          type: 'select', 
          required: true, 
          options: ['6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade'],
          icon: GraduationCap 
        }
      ]
    ];

    // Conditionally add stream and subjects fields ONLY for class 11 and 12
    let streamAndSubjectsFields = [];
    
    if (showStreamField) {
      // Add stream field
      streamAndSubjectsFields.push([
        { 
          name: 'stream', 
          label: 'Stream/Branch', 
          type: 'select', 
          required: true, 
          options: Object.keys(streamOptions),
          icon: BookOpen 
        }
      ]);

      // Add subjects field ONLY if stream is selected
      if (formData.stream) {
        streamAndSubjectsFields.push([
          { 
            name: 'subjects', 
            label: 'Main Subjects', 
            type: 'multiselect', 
            required: true, 
            options: streamOptions[formData.stream]?.subjects || [],
            icon: Brain,
            disabled: !formData.stream,
            minSelect: 3,
            maxSelect: 6
          }
        ]);
      }
    }

    // Other fields that appear for all classes
    const otherFields = [
      [
        { 
          name: 'city', 
          label: 'City/Location', 
          type: 'text', 
          required: true, 
          placeholder: 'Enter your city',
          icon: null
        },
        { 
          name: 'password', 
          label: 'Create Password', 
          type: 'password', 
          required: true, 
          placeholder: 'Minimum 6 characters',
          icon: Shield 
        }
      ],
      [
        { 
          name: 'referralCode', 
          label: 'Referral Code (Optional)', 
          type: 'text', 
          required: false, 
          placeholder: 'Enter referral code if you have one',
          icon: Gift,
          disabled: !!referralCodeFromURL
        }
      ]
    ];

    // Combine all fields in correct order
    return [...baseFields, ...streamAndSubjectsFields, ...otherFields];
  };

  // Auto-play slider with enhanced animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === sliderImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [sliderImages.length]);

  // Animation step progression
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimationStep(prev => (prev + 1) % 4);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dark mode effect
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Clear stream and subjects when class changes to 6-10
  useEffect(() => {
    if (formData.class && !['11th Grade', '12th Grade'].includes(formData.class)) {
      setFormData(prev => {
        const { stream, subjects, ...rest } = prev;
        return rest;
      });
    }
  }, [formData.class]);

  // Clear subjects when stream changes
  useEffect(() => {
    if (formData.stream) {
      setFormData(prev => ({ ...prev, subjects: [] }));
    }
  }, [formData.stream]);

  // Handle login redirect
  useEffect(() => {
    if (pendingUserData) {
      console.log('✅ Processing login redirect...');
      if (onLogin) {
        onLogin(pendingUserData);
      }
      setPendingUserData(null);
    }
  }, [pendingUserData, onLogin]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Email validation
  const isEmail = (identifier) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(identifier);
  };

  // Generate temp email for phone-only users
  const generateEmailFromPhone = (phone) => {
    return `${phone.replace(/[^0-9]/g, '')}@studyhub.temp`;
  };

  // Find user by phone
  const findUserByPhone = async (phone) => {
    try {
      console.log('Searching for student with phone:', phone);
      const userRef = collection(db, 'users');
      const q = query(userRef, where('phone', '==', phone), where('role', '==', 'student'));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        console.log('Student found:', userData);
        return userData;
      }
      return null;
    } catch (error) {
      console.error('Error finding student by phone:', error);
      return null;
    }
  };

  // Create student document with auto-generated Roll Number and Student ID
  const createStudentDocument = async (user, additionalData = {}) => {
    if (!user) return;
    
    try {
      console.log('Creating student document for:', user.uid);
      
      // Generate unique identifiers
      console.log('🔢 Generating unique roll number...');
      const rollNumber = await generateUniqueRollNumber();
      
      console.log('🆔 Generating unique student ID...');
      const studentId = await generateUniqueStudentId();
      
      // Generate referral code
      const referralCode = generateReferralCode(studentId);
      
      const studentData = {
        // Unique identifiers
        uid: user.uid,
        studentId: studentId,
        rollNumber: rollNumber,
        referralCode: referralCode,
        referralLink: `${window.location.origin}/signup?ref=${referralCode}`,
        
        // Basic info
        email: user.email,
        displayName: user.displayName || additionalData.fullName || '',
        fullName: additionalData.fullName || '',
        role: 'student',
        isActive: true,
        profileComplete: true,
        
        // Academic info
        ...(additionalData.class && { class: additionalData.class }),
        ...(additionalData.stream && { stream: additionalData.stream }),
        ...(additionalData.subjects && { subjects: additionalData.subjects }),
        ...(additionalData.phone && { phone: additionalData.phone }),
        ...(additionalData.city && { city: additionalData.city }),
        
        // Referral tracking
        referredBy: additionalData.referralCode || null,
        totalReferrals: 0,
        walletPoints: 0,
        
        // Study statistics
        studyStats: {
          totalStudyHours: 0,
          coursesCompleted: 0,
          quizzesAttempted: 0,
          currentStreak: 0,
          totalPoints: 0,
          level: 1,
          rank: null
        },
        
        // Preferences
        preferences: {
          notifications: true,
          darkMode: false,
          language: 'en'
        },
        
        // Timestamps
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      console.log('💾 Saving student data to Firestore...');
      console.log('📋 Student ID:', studentId);
      console.log('🎓 Roll Number:', rollNumber);
      console.log('🎁 Referral Code:', referralCode);
      
      await setDoc(doc(db, 'users', user.uid), studentData);
      console.log('✅ Student document created successfully');
      
      return studentData;
    } catch (error) {
      console.error('❌ Error creating student document:', error);
      throw error;
    }
  };

  // Enhanced Login Handler
  const handleLogin = async () => {
    setIsLoading(true);
    setErrors({});
    
    try {
      if (!loginData.identifier.trim()) {
        setErrors({ identifier: 'Email or phone number is required' });
        return;
      }
      if (!loginData.password) {
        setErrors({ password: 'Password is required' });
        return;
      }
      
      let email = loginData.identifier.trim();
      
      // Handle phone number login
      if (!isEmail(loginData.identifier)) {
        console.log('Login attempt with phone number...');
        const studentData = await findUserByPhone(loginData.identifier);
        if (!studentData || !studentData.email) {
          setErrors({ identifier: 'No student account found with this phone number' });
          return;
        }
        email = studentData.email;
      }

      console.log('Attempting student login with email:', email);

      // Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, loginData.password);
      const user = userCredential.user;
      
      // Get student data
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        console.log('Student document not found, creating basic profile...');
        const basicStudentData = {
          fullName: user.displayName || 'Student',
          email: user.email,
          role: 'student'
        };
        const studentData = await createStudentDocument(user, basicStudentData);
        
        setPendingUserData({
          ...studentData,
          firebaseUser: user
        });
        return;
      }

      const studentData = userDoc.data();
      
      // Verify it's a student account
      if (studentData.role !== 'student') {
        setErrors({ general: 'This account is not registered as a student' });
        return;
      }

      console.log('Student login successful:', studentData);

      setPendingUserData({
        ...studentData,
        firebaseUser: user
      });

    } catch (error) {
      console.error('Student login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'No student account found with this email/phone.';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Incorrect password. Please try again.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Please enter a valid email address.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection.';
          break;
        default:
          errorMessage = error.message || 'Login failed. Please try again.';
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced Registration Handler
  const handleRegister = async () => {
    setIsLoading(true);
    setErrors({});
    
    try {
      console.log('Starting student registration...');
      const requiredFields = [];
      const studentFields = getStudentFields();
      
      // Validate required fields
      studentFields.forEach(row => {
        row.forEach(field => {
          if (field.required && !formData[field.name]) {
            requiredFields.push(field.name);
          }
        });
      });

      // Special validation for multiselect subjects (only for class 11 and 12)
      if ((formData.class === '11th Grade' || formData.class === '12th Grade')) {
        if (!formData.stream) {
          requiredFields.push('stream');
        }
        if (formData.stream) {
          if (!formData.subjects || formData.subjects.length < 3) {
            setErrors({ subjects: 'Please select at least 3 subjects' });
            return;
          }
          if (formData.subjects && formData.subjects.length > 6) {
            setErrors({ subjects: 'Please select maximum 6 subjects' });
            return;
          }
        }
      }

      if (requiredFields.length > 0) {
        const newErrors = {};
        requiredFields.forEach(field => {
          const fieldObj = studentFields.flat().find(f => f.name === field);
          newErrors[field] = `${fieldObj?.label || field} is required`;
        });
        setErrors(newErrors);
        return;
      }

      // Email validation
      if (!isEmail(formData.email)) {
        setErrors({ email: 'Please enter a valid email address' });
        return;
      }

      // Phone validation
      const phoneRegex = /^[6-9]\d{9}$/;
      const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        setErrors({ phone: 'Please enter a valid 10-digit phone number' });
        return;
      }

      // Password validation
      if (formData.password.length < 6) {
        setErrors({ password: 'Password must be at least 6 characters long' });
        return;
      }

      // Check if phone already exists
      console.log('Checking if phone number already exists...');
      const existingStudent = await findUserByPhone(cleanPhone);
      if (existingStudent) {
        setErrors({ phone: 'A student account with this phone number already exists' });
        return;
      }

      console.log('Creating Firebase Auth account...');

      // Create Firebase user
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      
      console.log('Firebase Auth user created:', user.uid);

      // Update profile
      await updateProfile(user, {
        displayName: formData.fullName
      });

      // Prepare student data (exclude password)
      const { password, ...studentDataForFirestore } = formData;
      studentDataForFirestore.phone = cleanPhone;
      
      console.log('Creating student Firestore document...');
      
      // Create student document
      const studentData = await createStudentDocument(user, studentDataForFirestore);

      // Process referral if exists
      if (formData.referralCode && formData.referralCode.trim() !== '') {
        console.log('🎁 Processing referral with code:', formData.referralCode);
        await processReferralReward(
          formData.referralCode.trim().toUpperCase(),
          user.uid,
          formData.fullName,
          formData.email
        );
      }

      console.log('✅ Student registration completed successfully');

      setPendingUserData({
        ...studentData,
        firebaseUser: user
      });

    } catch (error) {
      console.error('Student registration error:', error);
      
      let errorMessage = 'Registration failed. Please try again.';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'An account with this email already exists.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Please enter a valid email address.';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak. Please choose a stronger password.';
          break;
        case 'auth/operation-not-allowed':
          errorMessage = 'Student registration is currently disabled.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection.';
          break;
        default:
          errorMessage = error.message || 'Registration failed. Please try again.';
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (fieldName, value) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    if (errors[fieldName]) {
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  // Enhanced Form Field Renderer
  const renderField = (field, isHalfWidth = false) => {
    const value = formData[field.name] || (field.type === 'multiselect' ? [] : '');
    const error = errors[field.name];
    const widthClass = isHalfWidth ? 'w-full' : 'w-full';

    const inputClasses = `${widthClass} px-2 py-2 text-sm bg-white dark:bg-gray-700 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 ${
      error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
    } ${field.icon ? 'pl-9' : ''} ${field.disabled ? 'opacity-50 cursor-not-allowed' : ''}`;

    if (field.type === 'select') {
      return (
        <div className={widthClass}>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <div className="relative">
            {field.icon && (
              <field.icon className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            )}
            <select
              value={value}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              className={`${inputClasses} appearance-none cursor-pointer`}
              disabled={field.disabled}
            >
              <option value="">Select {field.label}</option>
              {field.options.map(option => {
                if (field.name === 'stream' && streamOptions[option]) {
                  return (
                    <option key={option} value={option}>
                      {streamOptions[option].icon} {option}
                    </option>
                  );
                }
                return (
                  <option key={option} value={option}>{option}</option>
                );
              })}
            </select>
          </div>
          
          {field.name === 'stream' && value && streamOptions[value] && (
            <p className="text-xs text-blue-600 mt-1 flex items-center">
              <span className="mr-1">{streamOptions[value].icon}</span>
              {streamOptions[value].description}
            </p>
          )}
          
          {error && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{error}</p>}
        </div>
      );
    }

    if (field.type === 'multiselect') {
      const selectedCount = value.length;
      const minSelect = field.minSelect || 1;
      const maxSelect = field.maxSelect || 10;
      
      return (
        <div className={widthClass}>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {field.label} {field.required && <span className="text-red-500">*</span>}
            <span className="text-xs text-gray-500 ml-2">
              ({selectedCount}/{maxSelect} selected)
            </span>
          </label>
          <div className={`relative ${field.disabled ? 'opacity-50' : ''}`}>
            {field.icon && (
              <field.icon className="absolute left-2 top-3 text-gray-400 w-5 h-5" />
            )}
            <div className={`${inputClasses} min-h-[48px] ${field.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
              {field.disabled ? (
                <span className="text-gray-400">Select stream first</span>
              ) : field.options.length === 0 ? (
                <span className="text-gray-400">No subjects available</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {field.options.map(option => {
                    const isSelected = value.includes(option);
                    const canSelect = !isSelected && selectedCount < maxSelect;
                    const canDeselect = isSelected && selectedCount > 0;
                    
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          if (isSelected && canDeselect) {
                            const newValue = value.filter(v => v !== option);
                            handleInputChange(field.name, newValue);
                          } else if (!isSelected && canSelect) {
                            const newValue = [...value, option];
                            handleInputChange(field.name, newValue);
                          }
                        }}
                        className={`px-2 py-1 text-xs rounded-full border transition-all duration-200 ${
                          isSelected
                            ? 'bg-blue-500 text-white border-blue-500 hover:bg-blue-600'
                            : canSelect
                              ? 'bg-gray-100 text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'
                              : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                        }`}
                        disabled={field.disabled || (!isSelected && !canSelect)}
                      >
                        {option} {isSelected ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          
          {value.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-green-600">
                ✓ Selected: {value.join(', ')}
              </p>
              {selectedCount < minSelect && (
                <p className="text-xs text-orange-500">
                  Please select at least {minSelect - selectedCount} more subject(s)
                </p>
              )}
            </div>
          )}
          
          {error && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{error}</p>}
        </div>
      );
    }

    if (field.type === 'password') {
      return (
        <div className={widthClass}>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <div className="relative">
            {field.icon && (
              <field.icon className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            )}
            <input
              type={showPassword ? 'text' : 'password'}
              value={value}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className={`${inputClasses} pr-10`}
              disabled={field.disabled}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {error && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{error}</p>}
        </div>
      );
    }

    return (
      <div className={widthClass}>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          {field.label} {field.required && <span className="text-red-500">*</span>}
          {field.name === 'referralCode' && referralInfo && referralInfo.valid && (
            <span className="ml-2 text-xs text-green-600">✅ Valid</span>
          )}
        </label>
        <div className="relative">
          {field.icon && (
            <field.icon className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          )}
          <input
            type={field.type}
            value={value}
            onChange={(e) => handleInputChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            className={inputClasses}
            disabled={field.disabled}
            readOnly={field.disabled}
          />
        </div>
        {field.name === 'referralCode' && value && referralInfo && referralInfo.valid && (
          <p className="text-xs text-green-600 mt-1">
            🎉 Referred by {referralInfo.name} - You'll get ₹50 bonus!
          </p>
        )}
        {error && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{error}</p>}
      </div>
    );
  };

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark' : ''}`}>
      {/* Enhanced Left Side - Study-focused Slider */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
        <div className="relative w-full h-full">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={sliderImages[currentImageIndex].url}
              alt={sliderImages[currentImageIndex].title}
              className="w-full h-full object-cover opacity-30"
            />
            <div className={`absolute inset-0 bg-gradient-to-br ${sliderImages[currentImageIndex].gradient} opacity-80`}></div>
          </div>

          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute bottom-32 right-16 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute top-1/2 left-8 w-16 h-16 bg-white/15 rounded-full animate-ping"></div>
            
            {/* Floating Icons */}
            {studentFeatures.map((feature, index) => (
              <div
                key={index}
                className={`absolute w-12 h-12 bg-white/20 rounded-full flex items-center justify-center transition-all duration-1000 ${
                  animationStep === index ? 'scale-125 bg-white/30' : 'scale-100'
                }`}
                style={{
                  top: `${20 + index * 15}%`,
                  right: `${10 + (index % 2) * 10}%`,
                  animationDelay: `${index * 0.5}s`
                }}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
            ))}
          </div>

          {/* Content Overlay */}
          <div className="absolute inset-0 flex items-center justify-center text-white z-10">
            <div className="text-center px-2 max-w-lg">
              <div className="mb-8">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-white/30">
                  <GraduationCap className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  {sliderImages[currentImageIndex].title}
                </h2>
                <p className="text-xl opacity-90 mb-8">
                  {sliderImages[currentImageIndex].subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Enhanced Dots Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
            {sliderImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentImageIndex ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Enhanced Right Side - Login/Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600 to-purple-600"></div>
          <div className="absolute top-10 right-10 w-32 h-32 border border-blue-300 rounded-full"></div>
          <div className="absolute bottom-20 left-10 w-24 h-24 border border-purple-300 rounded-full"></div>
        </div>

        <div className="w-full max-w-lg relative z-10">
          {/* Enhanced Title Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {currentView === 'login' ? 'Welcome Back!' : 'Join StudyHub'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {currentView === 'login' ? 'Sign in to continue learning' : 'Create your student account'}
            </p>
          </div>

          {/* Dark Mode Toggle */}
          <div className="flex justify-end mb-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          {/* Referral Banner */}
          {referralInfo && referralInfo.valid && currentView === 'register' && (
            <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-2xl animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-green-900 dark:text-green-100 font-bold text-sm">
                    🎉 Referred by {referralInfo.name}
                  </p>
                  <p className="text-green-700 dark:text-green-300 text-xs">
                    Get ₹50 welcome bonus + Your own referral code!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Form Container */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-xl border border-gray-200 dark:border-gray-700 max-h-[70vh] overflow-y-auto">
            {currentView === 'login' ? (
              // Enhanced Login Form
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Email or Phone Number *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={loginData.identifier}
                      onChange={(e) => setLoginData(prev => ({ ...prev, identifier: e.target.value }))}
                      placeholder="Enter your email or phone number"
                      className={`w-full pl-9 pr-2 py-2 text-sm bg-white dark:bg-gray-700 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 ${
                        errors.identifier ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.identifier && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{errors.identifier}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Enter your password"
                      className={`w-full pl-9 pr-10 py-2 text-sm bg-white dark:bg-gray-700 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 ${
                        errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-sm text-red-500 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-1" />{errors.password}</p>}
                </div>

                {errors.general && (
                  <div className="flex items-start space-x-3 text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-200 dark:border-red-800">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{errors.general}</span>
                  </div>
                )}

                <button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <GraduationCap className="w-5 h-5" />
                      <span>Sign In as Student</span>
                    </>
                  )}
                </button>

                <div className="text-center">
                  <button
                    onClick={() => setCurrentView('register')}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold text-sm transition-colors"
                  >
                    New student? Create your account →
                  </button>
                </div>
              </div>
            ) : (
              // Enhanced Registration Form
              <div className="space-y-4">
                {/* Student Badge */}
                <div className="flex items-center justify-center mb-4">
                  <div className="flex items-center space-x-3 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-200 dark:border-blue-800">
                    <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">Student Registration (Class 6-12)</span>
                  </div>
                </div>

                {/* Dynamic Form Fields */}
                <div className="space-y-3">
                  {getStudentFields().map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {row.map((field, fieldIndex) => (
                        <div key={`${rowIndex}-${fieldIndex}`}>
                          {renderField(field, true)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {errors.general && (
                  <div className="flex items-start space-x-3 text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-200 dark:border-red-800">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{errors.general}</span>
                  </div>
                )}

                <button
                  onClick={handleRegister}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span>Create Student Account</span>
                    </>
                  )}
                </button>

                <div className="text-center">
                  <button
                    onClick={() => setCurrentView('login')}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold text-sm transition-colors"
                  >
                    Already have a student account? Sign in →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
