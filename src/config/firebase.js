// config/firebase.js
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  setPersistence, 
  browserLocalPersistence 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyB4JKTHbkB2hjWcH08Ygci3bRlfZT72yAo",
  authDomain: "learn-a2z.firebaseapp.com",
  projectId: "learn-a2z",
  storageBucket: "learn-a2z.firebasestorage.app",
  messagingSenderId: "123733282477",
  appId: "1:123733282477:web:1172015aa62261da7fc024",
  measurementId: "G-ZDRW5GD7YR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Set persistence
setPersistence(auth, browserLocalPersistence)
  .then(() => console.log("✅ Auth persistence set"))
  .catch((error) => console.error("❌ Persistence error:", error));

export const db = getFirestore(app);
export const storage = getStorage(app);

// ✅ Initialize Messaging
let messaging = null;

const initializeMessaging = async () => {
  if (typeof window !== 'undefined') {
    try {
      const supported = await isSupported();
      if (supported) {
        messaging = getMessaging(app);
        console.log('✅ Firebase Messaging initialized');
        return messaging;
      } else {
        console.warn('⚠️ Messaging not supported');
        return null;
      }
    } catch (error) {
      console.error('❌ Messaging error:', error);
      return null;
    }
  }
  return null;
};

// Initialize messaging
if (typeof window !== 'undefined') {
  initializeMessaging();
}

export { messaging, getToken, onMessage, initializeMessaging };

export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
