import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database"; // Realtime Database
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyCj31yOYezP6JjFU9NHPW1toRCQuICTKZs",
    authDomain: "llevame-app-24edf.firebaseapp.com",
    projectId: "llevame-app-24edf",
    storageBucket: "llevame-app-24edf.firebasestorage.app",
    messagingSenderId: "634861898408",
    appId: "1:634861898408:web:d3bac0046d77df1719509d",
    measurementId: "G-BF6GQL3Q63",
    // Realtime Database URL
    databaseURL: "https://llevame-app-24edf-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const realtimeDb = getDatabase(app); // Para ubicaciones en tiempo real
export const auth = getAuth(app);
export const storage = getStorage(app);
