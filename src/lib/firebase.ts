import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';

// Read configuration from firebase-applet-config.json
let firebaseConfig: any = null;

try {
  // @ts-ignore
  firebaseConfig = {
    projectId: "gen-lang-client-0705062970",
    appId: "1:796095111669:web:7b6329ff28c78dff2d80bc",
    apiKey: "AIzaSyC5yW9PthPVcKVbCjtes1J-FdSWtxs9W8Y",
    authDomain: "gen-lang-client-0705062970.firebaseapp.com",
    firestoreDatabaseId: "ai-studio-aquaguardai-46933f67-1e4d-4b46-841a-89dba8939b89",
    storageBucket: "gen-lang-client-0705062970.firebasestorage.app",
    messagingSenderId: "796095111669",
  };
} catch (e) {
  console.warn("Could not load Firebase config:", e);
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig?.firestoreDatabaseId || undefined);
export const googleProvider = new GoogleAuthProvider();

export {
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot
};
export type { FirebaseUser };
