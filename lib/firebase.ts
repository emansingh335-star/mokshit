
import { initializeApp, getApps, getApp } from '@firebase/app';
import { getAuth } from '@firebase/auth';
import { getFirestore } from '@firebase/firestore';

/**
 * NEXUS-TECH FIREBASE CONFIGURATION
 * 
 * We are leveraging the environment's API_KEY. 
 * Note: For Google Sign-in to fully function, the API Key must be associated 
 * with a Firebase project that has Google Auth enabled and this domain whitelisted.
 */
const firebaseConfig = {
  // Using the environment variable directly as it's often a universal Google Cloud key
  apiKey: process.env.API_KEY, 
  authDomain: "nexustech-hub.firebaseapp.com",
  projectId: "nexustech-hub",
  storageBucket: "nexustech-hub.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Initialize Firebase only once with robust error handling
let app;
try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
} catch (error) {
  console.error("Firebase initialization failed:", error);
  // Fallback to a mock-like initialization if the config is truly broken
  // to prevent the entire app from crashing on load
  app = getApps().length > 0 ? getApp() : initializeApp({ ...firebaseConfig, apiKey: "dummy-key-for-init" });
}

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
