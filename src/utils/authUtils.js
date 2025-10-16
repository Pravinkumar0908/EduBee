// utils/authUtils.js
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// Generate unique 8-character instructor ID
const generateInstructorId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'INS-';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Check if instructor ID already exists
const isInstructorIdUnique = async (instructorId) => {
  const instructorsRef = collection(db, 'instructors');
  const q = query(instructorsRef, where('instructorId', '==', instructorId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.empty;
};

// Generate unique instructor ID
const generateUniqueInstructorId = async () => {
  let instructorId;
  let isUnique = false;
  
  while (!isUnique) {
    instructorId = generateInstructorId();
    isUnique = await isInstructorIdUnique(instructorId);
  }
  
  return instructorId;
};

// Sign up with email and password
export const signUpWithEmailAndPassword = async (email, password, additionalData = {}) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update profile with display name if provided
    if (additionalData.displayName) {
      await updateProfile(userCredential.user, {
        displayName: additionalData.displayName
      });
    }
    
    return { user: userCredential.user };
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
};

// Sign in with email and password
export const signInWithEmailAndPassword_ = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user };
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
};

// Sign in with Google
export const signInWithGoogle = async (role = 'student') => {
  try {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    return { user: userCredential.user };
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

// Sign out
export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

// Reset password
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
};

// Create instructor profile in Firestore
export const createInstructorProfile = async (user, profileData) => {
  try {
    console.log('📝 Creating instructor profile with data:', profileData);
    
    // Generate unique instructor ID
    const instructorId = await generateUniqueInstructorId();
    
    // Prepare instructor data with ALL fields
    const instructorData = {
      uid: user.uid,
      instructorId: instructorId,
      email: user.email,
      displayName: profileData.displayName || user.displayName || 'Unknown',
      phone: profileData.phone || '',
      institution: profileData.institution || '',
      qualification: profileData.qualification || '',
      experience: profileData.experience || '',
      subjects: profileData.subjects || [], // SUBJECTS ARRAY
      classes: profileData.classes || [], // CLASSES ARRAY - NEW
      bio: profileData.bio || '',
      photoURL: user.photoURL || null,
      role: 'instructor',
      isActive: true,
      isVerified: false,
      rating: 0,
      totalReviews: 0,
      totalStudents: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    console.log('💾 Saving to Firestore:', instructorData);
    
    // Save to Firestore with UID as document ID
    await setDoc(doc(db, 'instructors', user.uid), instructorData);
    
    console.log('✅ Instructor profile created successfully:', instructorId);
    
    return instructorData;
  } catch (error) {
    console.error('❌ Error creating instructor profile:', error);
    throw error;
  }
};

// Get instructor profile from Firestore
export const getInstructorProfile = async (uid) => {
  try {
    const docRef = doc(db, 'instructors', uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting instructor profile:', error);
    throw error;
  }
};

// Update instructor profile
export const updateInstructorProfile = async (uid, updates) => {
  try {
    const docRef = doc(db, 'instructors', uid);
    await setDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    console.log('✅ Instructor profile updated successfully');
    return true;
  } catch (error) {
    console.error('❌ Error updating instructor profile:', error);
    throw error;
  }
};

// Create student profile in Firestore
export const createStudentProfile = async (user, profileData) => {
  try {
    const studentData = {
      uid: user.uid,
      email: user.email,
      displayName: profileData.displayName || user.displayName || 'Unknown',
      phone: profileData.phone || '',
      photoURL: user.photoURL || null,
      role: 'student',
      enrolledCourses: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    await setDoc(doc(db, 'students', user.uid), studentData);
    return studentData;
  } catch (error) {
    console.error('Error creating student profile:', error);
    throw error;
  }
};

// Get student profile
export const getStudentProfile = async (uid) => {
  try {
    const docRef = doc(db, 'students', uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting student profile:', error);
    throw error;
  }
};
