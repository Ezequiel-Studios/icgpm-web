// Importación directa de Firebase desde CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyBMhVNLetXyJcLPmdl4iU74y3vqmX4PT8I",
    authDomain: "icgpm-web.firebaseapp.com",
    projectId: "icgpm-web",
    storageBucket: "icgpm-web.firebasestorage.app",
    messagingSenderId: "554016757963",
    appId: "1:554016757963:web:87a10c11af90b933c2a34e"
};

// Inicializar Firebase, Firestore, Auth y Storage
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);