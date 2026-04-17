const firebaseConfig = {
    projectId: "portfolio-website-nms-123",
    appId: "1:38506760419:web:0e6e295a83eb12506bddd6",
    storageBucket: "portfolio-website-nms-123.firebasestorage.app",
    apiKey: "AIzaSyArhcjNBGrVYt1efJUu2XAWpPwLDTnLY1c",
    authDomain: "portfolio-website-nms-123.firebaseapp.com",
    messagingSenderId: "38506760419",
    databaseURL: "https://portfolio-website-nms-123-default-rtdb.firebaseio.com"
};

// Initialize Firebase via Global Object
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Attach to window so other non-module scripts can access it globally
window.database = firebase.database();
window.db = firebase.firestore();
window.auth = firebase.auth();

// Cloudinary Configuration for Image Uploads
window.cloudinaryConfig = {
    cloudName: "dnn8uc791",
    uploadPreset: "portfolio_preset"
};
