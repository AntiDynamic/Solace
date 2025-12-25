// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBUlwF94qnC1EMsj51-94GT8LAaCxbpQio",
  authDomain: "mood-7e582.firebaseapp.com",
  projectId: "mood-7e582",
  storageBucket: "mood-7e582.firebasestorage.app",
  messagingSenderId: "665336801628",
  appId: "1:665336801628:web:d6d8adbb7ca7358159f999"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);