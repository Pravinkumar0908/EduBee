"use client";
import { createContext, useState, useEffect, useContext } from "react";
import { 
  onAuthStateChanged, 
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  onSnapshot,
  serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "../config/firebase";

export const AuthContext = createContext();

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user profile from Firestore
  const fetchUserProfile = async (uid) => {
    try {
      const userDocRef = doc(db, "users", uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        return userDoc.data();
      } else {
        console.log("No user profile found");
        return null;
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
      setError(err.message);
      return null;
    }
  };

  // Setup real-time listener for user profile
  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);

        // Setup real-time listener for user profile from Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        
        unsubscribeProfile = onSnapshot(
          userDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const profileData = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                emailVerified: firebaseUser.emailVerified,
                ...docSnap.data()
              };
              setUserProfile(profileData);
              console.log("User profile updated:", profileData);
            } else {
              // If profile doesn't exist, create a default one
              const defaultProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                fullName: firebaseUser.fullName || "Student",
                class: "Not Set",
                photoURL: firebaseUser.photoURL || null,
                createdAt: serverTimestamp()
              };
              setUserProfile(defaultProfile);
              
              // Optionally create the profile in Firestore
              setDoc(userDocRef, defaultProfile).catch(err => 
                console.error("Error creating default profile:", err)
              );
            }
            setLoading(false);
          },
          (err) => {
            console.error("Error listening to profile changes:", err);
            setError(err.message);
            setLoading(false);
          }
        );
      } else {
        // User is signed out
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    });

    // Cleanup function
    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  // Sign up function
  const signUp = async (email, password, additionalData = {}) => {
    try {
      setLoading(true);
      setError(null);

      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      const userProfile = {
        uid: user.uid,
        email: user.email,
        fullName: additionalData.fullName || "Student",
        class: additionalData.class || "Not Set",
        school: additionalData.school || "",
        rollNumber: additionalData.rollNumber || "",
        phoneNumber: additionalData.phoneNumber || "",
        dateOfBirth: additionalData.dateOfBirth || "",
        photoURL: additionalData.photoURL || null,
        isOnline: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(db, "users", user.uid), userProfile);

      // Update Firebase Auth profile
      if (additionalData.fullName) {
        await updateProfile(user, {
          displayName: additionalData.fullName
        });
      }

      setLoading(false);
      return { success: true, user };
    } catch (err) {
      console.error("Error signing up:", err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Sign in function
  const signIn = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Update online status
      const userDocRef = doc(db, "users", userCredential.user.uid);
      await updateDoc(userDocRef, {
        isOnline: true,
        lastActive: serverTimestamp()
      });

      setLoading(false);
      return { success: true, user: userCredential.user };
    } catch (err) {
      console.error("Error signing in:", err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Sign out function
  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);

      if (user) {
        // Update online status before signing out
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
          isOnline: false,
          lastActive: serverTimestamp()
        });
      }

      await firebaseSignOut(auth);
      setUser(null);
      setUserProfile(null);
      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error("Error signing out:", err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Update user profile
  const updateUserProfile = async (updates) => {
    try {
      if (!user) {
        throw new Error("No user logged in");
      }

      setLoading(true);
      setError(null);

      const userDocRef = doc(db, "users", user.uid);
      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };

      await updateDoc(userDocRef, updateData);

      // Update Firebase Auth profile if name or photo is updated
      if (updates.fullName || updates.photoURL) {
        const profileUpdates = {};
        if (updates.fullName) profileUpdates.fullName = updates.fullName;
        if (updates.photoURL) profileUpdates.photoURL = updates.photoURL;
        await updateProfile(user, profileUpdates);
      }

      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Refresh user profile manually
  const refreshUserProfile = async () => {
    if (user) {
      const profile = await fetchUserProfile(user.uid);
      if (profile) {
        setUserProfile({
          uid: user.uid,
          email: user.email,
          ...profile
        });
      }
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    updateUserProfile,
    refreshUserProfile,
    setUser,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
