// Firebase configuration and functions
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyAFdEiwbfw2Qkko1rB2038yMNKXyZNTYlw",
    authDomain: "resume-18e56.firebaseapp.com",
    projectId: "resume-18e56",
    storageBucket: "resume-18e56.firebasestorage.app",
    messagingSenderId: "923833800091",
    appId: "1:923833800091:web:d5029467e265e86424bd3e",
    measurementId: "G-YJ6DFZ6B90"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Global functions
window.handleAdminLogin = async function() {
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        if (result.user.email === 'harsh.sharma.sunil@gmail.com' || result.user.email === 'cmsminds2@gmail.com') {
            alert('Successfully logged in as admin!');
        } else {
            await signOut(auth);
            alert('This account does not have admin privileges.');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed: ' + error.message);
    }
};

window.logout = async function() {
    try {
        await signOut(auth);
        window.location.href = '/blogs.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
};

// Initialize auth state
document.addEventListener('DOMContentLoaded', function() {
    onAuthStateChanged(auth, user => {
        const loginBtn = document.getElementById('adminLoginBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const adminPanel = document.getElementById('adminPanel');
        const status = document.getElementById('status');
        
        if (!loginBtn || !logoutBtn || !adminPanel || !status) return;
        
        if (user && (user.email === 'harsh.sharma.sunil@gmail.com' || user.email === 'cmsminds2@gmail.com')) {
            status.textContent = `Welcome, Admin ${user.displayName}!`;
            status.className = 'alert alert-success';
            adminPanel.style.display = 'block';
            loginBtn.style.display = 'none';
            logoutBtn.style.display = 'block';
        } else {
            status.textContent = 'Please log in with an admin account';
            status.className = 'alert alert-danger';
            adminPanel.style.display = 'none';
            loginBtn.style.display = 'block';
            logoutBtn.style.display = 'none';
        }
    });
});