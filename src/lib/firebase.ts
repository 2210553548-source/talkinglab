import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB05u778X7RWmBMYDp0mAvnTn6ly3So5Xo",
  authDomain: "talking-lab.firebaseapp.com",
  projectId: "talking-lab",
  storageBucket: "talking-lab.firebasestorage.app",
  messagingSenderId: "907058933003",
  appId: "1:907058933003:web:cea126b422e2c1b8b6860e",
  measurementId: "G-DCSMGBNE1X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
