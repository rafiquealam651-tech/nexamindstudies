// Admin Authentication & Session Management

// Check authentication state
window.auth.onAuthStateChanged((user) => {
    const currentPage = window.location.pathname;
    
    // Protection: Redirect to login if on dashboard and NOT authenticated
    if (currentPage.includes('dashboard.html')) {
        if (!user) {
            console.log("Protecting route: User not logged in, redirecting to login.");
            window.location.href = 'login.html';
        } else {
            console.log("Admin authenticated:", user.email);
            // Show logout button or user info if needed
            const logoutContainer = document.querySelector('.sidebar-nav');
            if (logoutContainer && !document.getElementById('logoutBtn')) {
                const logoutBtn = document.createElement('div');
                logoutBtn.id = 'logoutBtn';
                logoutBtn.className = 'sidebar-link';
                logoutBtn.style.marginTop = '1rem';
                logoutBtn.style.cursor = 'pointer';
                logoutBtn.innerHTML = `
                    <i class="fa-solid fa-right-from-bracket"></i>
                    <span>Log Out</span>
                `;
                logoutBtn.addEventListener('click', () => {
                    window.auth.signOut().then(() => {
                        window.location.href = 'login.html';
                    });
                });
                logoutContainer.appendChild(logoutBtn);
            }
        }
    }
    
    // Protection: Redirect to dashboard if ALREADY authenticated and on login page
    if (currentPage.includes('login.html')) {
        if (user) {
            console.log("User already logged in, redirecting to dashboard.");
            window.location.href = 'dashboard.html';
        }
    }
});

// Utility: Sign Out
window.logoutAdmin = () => {
    return window.auth.signOut().then(() => {
        window.location.href = 'login.html';
    });
};
