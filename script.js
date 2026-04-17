document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const desktopNav = document.querySelector('.desktop-nav');
    
    if (mobileMenuBtn && desktopNav) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = desktopNav.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            // Toggle icon
            if (isOpen) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
            // Update aria-expanded for screen readers
            mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    // Sticky Navbar on Scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (desktopNav && desktopNav.classList.contains('active')) {
            if (!desktopNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                desktopNav.classList.remove('active');
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) icon.classList.replace('fa-times', 'fa-bars');
                // Reset aria-expanded when closed via outside click
                if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        }
    });
    
    // Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Close mobile menu if open
                if (desktopNav && desktopNav.classList.contains('active')) {
                    desktopNav.classList.remove('active');
                    const icon = mobileMenuBtn.querySelector('i');
                    if (icon) icon.classList.replace('fa-times', 'fa-bars');
                }
            }
        });
    });

    // Scroll Animations using Intersection Observer
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    if (animatedElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        animatedElements.forEach(el => observer.observe(el));
    }

    // ====== FIRESTORE DYNAMIC DATA ======

    // Fetch and Render Apps
    const loadApps = () => {
        const appsContainer = document.getElementById('projectsContainer') || document.getElementById('projects-grid');
        if (!appsContainer || !window.db) return;

        window.db.collection('apps').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
            appsContainer.innerHTML = '';
            if (snapshot.empty) {
                appsContainer.innerHTML = '<p class="text-muted">No apps published yet. Stay tuned!</p>';
                return;
            }

            snapshot.forEach(doc => {
                const app = doc.data();
                const appId = doc.id;
                const card = document.createElement('div');
                card.className = 'glass-card project-card animate-on-scroll visible'; // visible by default for new real-time adds
                card.innerHTML = `
                    <div class="project-header">
                        <div class="project-logo">
                            <img src="${app.appIconURL}" alt="${app.appName} app icon" loading="lazy" style="width:100%; height:100%; border-radius:12px; object-fit:cover;">
                        </div>
                        <div>
                            <h3 class="project-title">${app.appName}</h3>
                            <span class="tech-tag" style="background:rgba(139, 92, 246, 0.1); font-size: 0.75rem;">${app.appCategory}</span>
                        </div>
                    </div>
                    <p class="project-desc">${app.appDescription.substring(0, 100)}${app.appDescription.length > 100 ? '...' : ''}</p>
                    <div class="project-tech">
                        ${app.technologyStack.slice(0, 3).map(t => `<span class="tech-tag">${t}</span>`).join('')}
                        ${app.technologyStack.length > 3 ? `<span class="tech-tag">+${app.technologyStack.length - 3}</span>` : ''}
                    </div>
                    <div class="project-footer" style="display:flex; justify-content:space-between; align-items:center;">
                        <button class="project-link" onclick="openAppDetails('${appId}')" style="background:none; border:none; cursor:pointer; padding:0;">View Details <i class="fa-solid fa-arrow-right"></i></button>
                        <div style="font-weight:600; color:var(--primary-color);">
                            <i class="fa-solid fa-star" style="color:#f59e0b;"></i> ${app.rating}
                        </div>
                    </div>
                `;
                appsContainer.appendChild(card);
            });
        });
    };

    // Fetch and Render Latest Apps (Limit 3) for Landing Page
    const loadLatestApps = () => {
        const appsContainer = document.getElementById('latestProjectsContainer');
        if (!appsContainer || !window.db) return;

        window.db.collection('apps').orderBy('createdAt', 'desc').limit(3).onSnapshot((snapshot) => {
            appsContainer.innerHTML = '';
            if (snapshot.empty) {
                appsContainer.innerHTML = '<p class="text-muted">Stay tuned for our latest breakthroughs!</p>';
                return;
            }

            snapshot.forEach(doc => {
                const app = doc.data();
                const appId = doc.id;
                const card = document.createElement('div');
                card.className = 'glass-card project-card animate-on-scroll visible';
                card.innerHTML = `
                    <div class="project-header">
                        <div class="project-logo">
                            <img src="${app.appIconURL}" alt="${app.appName} app icon" loading="lazy" style="width:100%; height:100%; border-radius:12px; object-fit:cover;">
                        </div>
                        <div>
                            <h3 class="project-title">${app.appName}</h3>
                            <span class="tech-tag" style="background:rgba(139, 92, 246, 0.1); font-size: 0.75rem;">${app.appCategory}</span>
                        </div>
                    </div>
                    <p class="project-desc">${app.appDescription.substring(0, 100)}${app.appDescription.length > 100 ? '...' : ''}</p>
                    <div class="project-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:2rem;">
                        <button class="project-link" onclick="openAppDetails('${appId}')" style="background:none; border:none; cursor:pointer; padding:0;">Explore <i class="fa-solid fa-arrow-right"></i></button>
                        <div style="font-weight:600; color:var(--primary-color);">
                            <i class="fa-solid fa-star" style="color:#f59e0b;"></i> ${app.rating}
                        </div>
                    </div>
                `;
                appsContainer.appendChild(card);
            });
        });
    };

    // Fetch and Render Blogs
    const loadBlogs = () => {
        const blogsContainer = document.getElementById('blogsContainer') || document.getElementById('blog-grid');
        if (!blogsContainer || !window.db) return;

        window.db.collection('blogs').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
            blogsContainer.innerHTML = '';
            if (snapshot.empty) {
                blogsContainer.innerHTML = '<p class="text-muted">No journal entries yet.</p>';
                return;
            }
            snapshot.forEach(doc => {
                const blog = doc.data();
                const card = document.createElement('div');
                card.className = 'glass-card blog-card animate-on-scroll visible';
                card.innerHTML = `
                    <div class="blog-date"><i class="fa-regular fa-calendar-days"></i> ${blog.date}</div>
                    <h3 class="blog-title">${blog.title}</h3>
                    <p class="blog-desc">${blog.description.substring(0, 120)}...</p>
                    <a href="#" class="blog-link" onclick="openBlogDetails('${doc.id}'); event.preventDefault();">Read Article <i class="fa-solid fa-arrow-right"></i></a>
                `;
                blogsContainer.appendChild(card);
            });
        });
    };

    // Fetch and Render Blog Archive (Sidebar)
    const loadBlogArchive = () => {
        const archiveContainer = document.getElementById('archiveContainer');
        if (!archiveContainer || !window.db) return;

        window.db.collection('blogs').orderBy('date', 'desc').onSnapshot((snapshot) => {
            archiveContainer.innerHTML = '';
            if (snapshot.empty) {
                archiveContainer.innerHTML = '<p class="text-muted" style="font-size: 0.9rem;">No archive available.</p>';
                return;
            }

            const list = document.createElement('ul');
            list.className = 'archive-list';

            snapshot.forEach(doc => {
                const blog = doc.data();
                const item = document.createElement('li');
                item.className = 'archive-item';
                item.innerHTML = `
                    <a href="#" class="archive-link" onclick="openBlogDetails('${doc.id}'); event.preventDefault();">${blog.title}</a>
                    <div class="archive-date">${blog.date}</div>
                `;
                list.appendChild(item);
            });
            archiveContainer.appendChild(list);
        });
    };

    // Blog Details Modal Logic
    window.openBlogDetails = async (id) => {
        try {
            const doc = await window.db.collection('blogs').doc(id).get();
            if (!doc.exists) return;
            const blog = doc.data();
            
            let modal = document.getElementById('blogModal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'blogModal';
                modal.className = 'modal-overlay';
                document.body.appendChild(modal);
            }

            modal.innerHTML = `
                <div class="modal-content glass-card" style="max-width: 800px;">
                    <button class="modal-close" onclick="closeBlogModal()"><i class="fa-solid fa-xmark"></i></button>
                    
                    <div class="blog-modal-header" style="margin-bottom: 2rem;">
                        <span class="text-gradient" style="font-weight: 600; font-size: 0.9rem;">
                            <i class="fa-regular fa-calendar-days"></i> ${blog.date}
                        </span>
                        <h2 style="margin-top: 0.5rem; font-size: 2.2rem;">${blog.title}</h2>
                    </div>

                    <div class="modal-body" style="padding-top: 0;">
                        <div class="blog-content" style="font-size: 1.1rem; line-height: 1.8; color: var(--text-muted);">
                            ${blog.description.split('\n').map(p => p.trim() ? `<p style="margin-bottom: 1.5rem;">${p}</p>` : '').join('')}
                        </div>
                    </div>
                </div>
            `;
            
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            modal.onclick = (e) => {
                if (e.target === modal) closeBlogModal();
            };

        } catch (err) {
            console.error("Error fetching blog details:", err);
        }
    };

    window.closeBlogModal = () => {
        const modal = document.getElementById('blogModal');
        if (modal) modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    };

    // App Details Modal Logic
    window.openAppDetails = async (id) => {
        try {
            const doc = await window.db.collection('apps').doc(id).get();
            if (!doc.exists) return;
            const app = doc.data();
            
            // Create Modal if it doesn't exist
            let modal = document.getElementById('appDetailsModal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'appDetailsModal';
                modal.className = 'modal-overlay';
                document.body.appendChild(modal);
            }

            modal.innerHTML = `
                <div class="modal-content glass-card">
                    <button class="modal-close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
                    
                    <div class="modal-header">
                        <img src="${app.appIconURL}" alt="${app.appName} app icon" class="modal-app-icon" loading="lazy">
                        <div class="modal-title-info">
                            <h2>${app.appName}</h2>
                            <p class="text-gradient" style="font-weight:700;">${app.appCategory} • Version ${app.appVersion}</p>
                            <div class="modal-rating">
                                <i class="fa-solid fa-star"></i>
                                <span>${app.rating} Rating</span>
                            </div>
                        </div>
                        <a href="${app.playStoreLink}" target="_blank" class="btn btn-primary" style="margin-left:auto;">
                            <i class="fa-brands fa-google-play"></i> Get on Play Store
                        </a>
                    </div>

                    <div class="modal-body">
                        <div class="modal-gallery">
                            <div class="gallery-scroll" id="galleryScroll">
                                ${app.appScreenshots.map((src, i) => `<img src="${src}" alt="${app.appName} screenshot ${i + 1}" class="gallery-img" loading="lazy">`).join('')}
                            </div>
                        </div>

                        <div class="modal-info-grid">
                            <div class="info-main">
                                <h3>Description</h3>
                                <p>${app.appDescription}</p>
                                
                                <h3 style="margin-top:2rem;">Key Features</h3>
                                <ul class="features-list">
                                    ${app.features.map(f => `<li><i class="fa-solid fa-circle-check"></i> ${f}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="info-sidebar">
                                <div class="stats-mini-grid">
                                    <div class="mini-stat">
                                        <label>Downloads</label>
                                        <p>${app.totalDownloads.toLocaleString()}+</p>
                                    </div>
                                    <div class="mini-stat">
                                        <label>Users</label>
                                        <p>${app.totalUsers.toLocaleString()}</p>
                                    </div>
                                    <div class="mini-stat">
                                        <label>Revenue</label>
                                        <p>$${app.monthlyRevenue.toLocaleString()}/mo</p>
                                    </div>
                                    <div class="mini-stat">
                                        <label>Released</label>
                                        <p>${app.releaseDate}</p>
                                    </div>
                                </div>

                                <div class="tech-box">
                                    <h4>Built With</h4>
                                    <div class="tech-tags">
                                        ${app.technologyStack.map(t => `<span class="tech-tag">${t}</span>`).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Add click listener to close on overlay click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });

        } catch (err) {
            console.error("Error fetching app details:", err);
        }
    };

    window.closeModal = () => {
        const modal = document.getElementById('appDetailsModal');
        if (modal) modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    };

    // Initialize Page Data
    loadApps();
    loadLatestApps();
    loadBlogs();
    loadBlogArchive();

    // Set active nav link based on current path
    const setNavActive = () => {
        const pageName = window.location.pathname.split('/').pop().split('.')[0] || 'index';
        document.querySelectorAll('.nav-link').forEach(link => {
            const href = link.getAttribute('href');
            if ((pageName === 'index' && (href === '/' || href === 'index.html')) || (href.includes(pageName) && pageName !== 'index')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    };
    setNavActive();
});
