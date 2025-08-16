import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, serverTimestamp, doc, setDoc, getDoc, query, orderBy } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-storage.js';

// Firebase configuration
const firebaseConfig = {
    apiKey: 'AIzaSyCySWN4GaYRP3-mfnHd33loVz_XEnY6MI8',
    authDomain: 'olx-firebase-c77d9.firebaseapp.com',
    projectId: 'olx-firebase-c77d9',
    storageBucket: 'olx-firebase-c77d9.appspot.com',
    messagingSenderId: '9557170916',
    appId: '1:9557170916:web:95aa43c9ff48bd9e772af1'
};

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Register user with email and password, then save user data to Firestore
async function registerUser(email, password, fullName, phone) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        fullName,
        email,
        phone,
        timestamp: serverTimestamp()
    });
    return user;
}

// Login user with email and password
async function loginUser(email, password) {
    return await signInWithEmailAndPassword(auth, email, password);
}

// Logout the current user
async function logoutUser() {
    return await signOut(auth);
}

// Fetch user data from Firestore
async function getUserData(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
}

// Publish a new ad
async function publishAd(title, desc, image, user) {
    let imageUrl = '';
    if (image) {
        const imageRef = ref(storage, `ads/${user.uid}/${Date.now()}_${image.name}`);
        await uploadBytes(imageRef, image);
        imageUrl = await getDownloadURL(imageRef);
    }
    await addDoc(collection(db, 'ads'), {
        uid: user.uid,
        title,
        desc,
        imageUrl,
        createdAt: serverTimestamp()
    });
}

// Get all ads from Firestore, ordered by creation date
async function getAds() {
    const q = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data());
}

// Export functions and auth instance for use in other modules
export {
    auth,
    registerUser,
    loginUser,
    logoutUser,
    publishAd,
    getAds,
    getUserData,
    onAuthStateChanged
};