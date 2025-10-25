// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyANyktd7kIjx5E12iomiekMKXzkYOxDlwI",
  authDomain: "notesphere-cf939.firebaseapp.com",
  projectId: "notesphere-cf939",
  storageBucket: "notesphere-cf939.appspot.com",
  //storageBucket: "notesphere-cf939.firebasestorage.app",
  messagingSenderId: "544542243655",
  appId: "1:544542243655:web:86c5b29bf170661e7dea62",                     
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
