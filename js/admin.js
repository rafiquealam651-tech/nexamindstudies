document.addEventListener('DOMContentLoaded', () => {
    
    // Check if Firebase services are initialized
    if (!window.db || !window.auth || !window.cloudinaryConfig) {
        console.error("Firebase/Cloudinary services not found. Ensure firebase.js and CDN scripts are loaded.");
        return;
    }

    // ====== UI CONSTANTS ======
    const navLinks = document.querySelectorAll('.sidebar-link');
    const viewSections = document.querySelectorAll('.view-section');

    // Navigation Logic
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (!link.dataset.target) return;
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            const targetId = link.dataset.target;
            viewSections.forEach(view => {
                view.classList.toggle('active', view.id === targetId);
            });
        });
    });

    // ====== DATA STATE ======
    let appsArray = [];
    let blogsArray = [];
    let leadsArray = [];

    // ====== DASHBOARD OVERVIEW DOM ======
    const statAppCount = document.getElementById('stat-project-count');
    const statBlogCount = document.getElementById('stat-blog-count');
    const statLeadCount = document.getElementById('stat-lead-count');
    
    // Analytics DOM
    const totalDownloadsDisp = document.getElementById('total-downloads');
    const totalUsersDisp = document.getElementById('total-users');
    const totalMonthlyRevDisp = document.getElementById('total-monthly-rev');
    const totalAccRevDisp = document.getElementById('total-acc-rev');

    // ====== ANALYTICS CHART ======
    let analyticsChart = null;

    const renderAnalyticsChart = () => {
        const ctx = document.getElementById('growthChart')?.getContext('2d');
        if (!ctx) return;

        const labels = appsArray.map(app => app.appName);
        const downloadsData = appsArray.map(app => Number(app.totalDownloads || 0));
        const usersData = appsArray.map(app => Number(app.totalUsers || 0));
        const revenueData = appsArray.map(app => Number(app.totalRevenue || 0));

        if (analyticsChart) {
            analyticsChart.destroy();
        }

        analyticsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Downloads',
                        data: downloadsData,
                        backgroundColor: 'rgba(16, 185, 129, 0.6)',
                        borderColor: '#10b981',
                        borderWidth: 1
                    },
                    {
                        label: 'Active Users',
                        data: usersData,
                        backgroundColor: 'rgba(59, 130, 246, 0.6)',
                        borderColor: '#3b82f6',
                        borderWidth: 1
                    },
                    {
                        label: 'Revenue ($)',
                        data: revenueData,
                        backgroundColor: 'rgba(236, 72, 153, 0.6)',
                        borderColor: '#ec4899',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });
    };

    const updateOverviewStats = () => {
        if(statAppCount) statAppCount.innerText = appsArray.length;
        if(statBlogCount) statBlogCount.innerText = blogsArray.length;
        if(statLeadCount) statLeadCount.innerText = leadsArray.length;

        // Analytics Calculations
        let downloads = 0, users = 0, monthly = 0, total = 0;
        appsArray.forEach(app => {
            downloads += Number(app.totalDownloads || 0);
            users += Number(app.totalUsers || 0);
            monthly += Number(app.monthlyRevenue || 0);
            total += Number(app.totalRevenue || 0);
        });

        if(totalDownloadsDisp) totalDownloadsDisp.innerText = downloads.toLocaleString();
        if(totalUsersDisp) totalUsersDisp.innerText = users.toLocaleString();
        if(totalMonthlyRevDisp) totalMonthlyRevDisp.innerText = '$' + monthly.toLocaleString();
        if(totalAccRevDisp) totalAccRevDisp.innerText = '$' + total.toLocaleString();

        // Update Chart
        renderAnalyticsChart();
    };

    // ====== CLOUDINARY UPLOAD HELPER ======
    const uploadFile = async (file, path) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", window.cloudinaryConfig.uploadPreset);
        formData.append("folder", "apps"); // Keep images organized

        try {
            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${window.cloudinaryConfig.cloudName}/image/upload`,
                {
                    method: "POST",
                    body: formData
                }
            );
            const data = await response.json();
            if (data.secure_url) {
                return data.secure_url;
            } else {
                throw new Error(data.error ? data.error.message : "Upload failed");
            }
        } catch (err) {
            console.error("Cloudinary Upload Error:", err);
            throw err;
        }
    };

    // ====== APPS MANAGEMENT (FIRESTORE) ======
    const appsTableBody = document.getElementById('projects-table-body');
    const appForm = document.getElementById('project-form');
    const appIdInput = document.getElementById('p-id');
    const saveAppBtn = document.getElementById('saveProjectBtn');

    // Real-time Apps Listener
    window.db.collection('apps').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        appsArray = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAppsTable();
        updateOverviewStats();
    });

    const renderAppsTable = () => {
        if (!appsTableBody) return;
        appsTableBody.innerHTML = '';
        appsArray.forEach(app => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <img src="${app.appIconURL || '../assets/images/logo.png'}" style="width:36px; height:36px; border-radius:8px; object-fit:cover;">
                        <strong>${app.appName}</strong>
                    </div>
                </td>
                <td><span class="tech-tag">${app.appCategory}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-edit" onclick="editApp('${app.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-icon btn-delete" onclick="deleteApp('${app.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            appsTableBody.appendChild(tr);
        });
    };

    // App Form Submit
    if (appForm) {
        appForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            saveAppBtn.disabled = true;
            saveAppBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving to Cloud...';

            try {
                const id = appIdInput.value;
                const iconFile = document.getElementById('p-icon-file').files[0];
                const screenshotFiles = document.getElementById('p-screenshots-file').files;

                let iconURL = document.getElementById('p-icon-url').value;
                if (iconFile) {
                    iconURL = await uploadFile(iconFile, `apps/${Date.now()}_icon_${iconFile.name}`);
                }

                let screenshotURLs = [];
                // If editing, keep old screenshots if no new ones selected (simplification for now)
                if (id && screenshotFiles.length === 0) {
                    const existing = appsArray.find(a => a.id === id);
                    screenshotURLs = existing ? existing.appScreenshots : [];
                }

                if (screenshotFiles.length > 0) {
                    const uploadPromises = Array.from(screenshotFiles).map(file => 
                        uploadFile(file, `apps/${Date.now()}_screenshot_${file.name}`)
                    );
                    screenshotURLs = await Promise.all(uploadPromises);
                }

                const appData = {
                    appName: document.getElementById('p-name').value,
                    appDescription: document.getElementById('p-desc').value,
                    appCategory: document.getElementById('p-category').value,
                    appIconURL: iconURL,
                    appScreenshots: screenshotURLs,
                    playStoreLink: document.getElementById('p-link').value,
                    appVersion: document.getElementById('p-version').value,
                    releaseDate: document.getElementById('p-date').value,
                    technologyStack: document.getElementById('p-tech').value.split(',').map(t => t.trim()),
                    features: document.getElementById('p-features').value.split(',').map(f => f.trim()),
                    totalDownloads: Number(document.getElementById('p-downloads').value),
                    totalUsers: Number(document.getElementById('p-users').value),
                    monthlyRevenue: Number(document.getElementById('p-monthly-rev').value),
                    totalRevenue: Number(document.getElementById('p-total-rev').value),
                    rating: Number(document.getElementById('p-rating').value),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                };

                if (!id) {
                    appData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                    await window.db.collection('apps').add(appData);
                } else {
                    await window.db.collection('apps').doc(id).update(appData);
                }

                hideProjectForm();
                appForm.reset();
                document.getElementById('screenshots-preview').innerHTML = '';
            } catch (err) {
                console.error("Save Error:", err);
                alert("Failed to save app. Check console.");
            } finally {
                saveAppBtn.disabled = false;
                saveAppBtn.innerHTML = 'Save App to Cloud';
            }
        });
    }

    // Screenshot Previews Logic
    const screenshotInput = document.getElementById('p-screenshots-file');
    const screenshotPreview = document.getElementById('screenshots-preview');

    if (screenshotInput) {
        screenshotInput.addEventListener('change', (e) => {
            screenshotPreview.innerHTML = '';
            const files = Array.from(e.target.files);
            
            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = document.createElement('img');
                    img.src = event.target.result;
                    img.style.width = '80px';
                    img.style.height = '120px';
                    img.style.objectFit = 'cover';
                    img.style.borderRadius = '6px';
                    img.style.border = '1px solid var(--glass-border)';
                    screenshotPreview.appendChild(img);
                };
                reader.readAsDataURL(file);
            });
            
            if (files.length > 0) {
                const badge = document.createElement('div');
                badge.style.width = '100%';
                badge.style.fontSize = '0.8rem';
                badge.style.color = 'var(--glow-blue)';
                badge.style.fontWeight = 'bold';
                badge.innerText = `${files.length} screenshots selected`;
                screenshotPreview.prepend(badge);
            }
        });
    }

    window.showProjectForm = (mode = 'add', id = null) => {
        document.getElementById('project-form-panel').style.display = 'block';
        const title = document.getElementById('project-form-title');
        if (mode === 'add') {
            title.innerText = "Add New App";
            appForm.reset();
            appIdInput.value = '';
            document.getElementById('screenshots-preview').innerHTML = '';
        } else {
            title.innerText = "Edit App";
            const app = appsArray.find(a => a.id === id);
            if (app) {
                appIdInput.value = app.id;
                document.getElementById('p-name').value = app.appName;
                document.getElementById('p-desc').value = app.appDescription;
                document.getElementById('p-category').value = app.appCategory;
                document.getElementById('p-icon-url').value = app.appIconURL;
                document.getElementById('p-link').value = app.playStoreLink;
                document.getElementById('p-version').value = app.appVersion;
                document.getElementById('p-date').value = app.releaseDate;
                document.getElementById('p-tech').value = app.technologyStack.join(', ');
                document.getElementById('p-features').value = app.features.join(', ');
                document.getElementById('p-downloads').value = app.totalDownloads;
                document.getElementById('p-monthly-rev').value = app.monthlyRevenue;
                document.getElementById('p-users').value = app.totalUsers;
                document.getElementById('p-total-rev').value = app.totalRevenue;
                document.getElementById('p-rating').value = app.rating;
                
                // Show existing screenshots count
                document.getElementById('screenshots-preview').innerHTML = `<p style="color:var(--text-muted); font-size:0.8rem;">${app.appScreenshots.length} existing screenshots saved.</p>`;
            }
        }
    };

    window.hideProjectForm = () => {
        document.getElementById('project-form-panel').style.display = 'none';
    };

    window.editApp = (id) => showProjectForm('edit', id);

    window.deleteApp = async (id) => {
        if (confirm("Permanently delete this app from cloud?")) {
            await window.db.collection('apps').doc(id).delete();
        }
    };

    // ====== BLOG MANAGEMENT (FIRESTORE) ======
    const blogsTableBody = document.getElementById('blogs-table-body');
    const blogForm = document.getElementById('blog-form');
    const bIdInput = document.getElementById('b-id');

    window.db.collection('blogs').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        blogsArray = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderBlogsTable();
        updateOverviewStats();
    });

    const renderBlogsTable = () => {
        if (!blogsTableBody) return;
        blogsTableBody.innerHTML = '';
        blogsArray.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${b.title}</strong></td>
                <td>${b.date}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-edit" onclick="editBlog('${b.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-icon btn-delete" onclick="deleteBlog('${b.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            blogsTableBody.appendChild(tr);
        });
    };

    if (blogForm) {
        blogForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = bIdInput.value;
            const data = {
                title: document.getElementById('b-title').value,
                date: document.getElementById('b-date').value,
                description: document.getElementById('b-desc').value,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            if (!id) {
                data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                await window.db.collection('blogs').add(data);
            } else {
                await window.db.collection('blogs').doc(id).update(data);
            }
            hideBlogForm();
            blogForm.reset();
        });
    }

    window.showBlogForm = (mode = 'add', id = null) => {
        document.getElementById('blog-form-panel').style.display = 'block';
        if (mode === 'add') {
            blogForm.reset();
            bIdInput.value = '';
            document.getElementById('b-date').value = new Date().toISOString().split('T')[0];
        } else {
            const blog = blogsArray.find(b => b.id === id);
            if (blog) {
                bIdInput.value = blog.id;
                document.getElementById('b-title').value = blog.title;
                document.getElementById('b-date').value = blog.date;
                document.getElementById('b-desc').value = blog.description;
            }
        }
    };

    window.hideBlogForm = () => document.getElementById('blog-form-panel').style.display = 'none';
    window.editBlog = (id) => showBlogForm('edit', id);
    window.deleteBlog = async (id) => {
        if (confirm("Delete blog post?")) await window.db.collection('blogs').doc(id).delete();
    };

    // ====== LEADS MANAGEMENT (FIRESTORE) ======
    const leadsTableBody = document.getElementById('leads-table-body');
    window.db.collection('leads').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        leadsArray = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderLeadsTable();
        updateOverviewStats();
    });

    const renderLeadsTable = () => {
        if (!leadsTableBody) return;
        leadsTableBody.innerHTML = leadsArray.length === 0 ? '<tr><td colspan="4" style="text-align:center; padding:2rem;">No leads yet.</td></tr>' : '';
        
        leadsArray.forEach(lead => {
            const tr = document.createElement('tr');
            // Handle Firestore Timestamp conversion
            const leadDate = lead.createdAt ? (lead.createdAt.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt)) : new Date();
            
            tr.innerHTML = `
                <td><span style="font-size:0.85rem;">${leadDate.toLocaleDateString()}</span></td>
                <td>
                    <strong>${lead.name}</strong><br>
                    <small>${lead.email}</small><br>
                    <small style="color:var(--primary-color); font-weight:600;">${lead.contact || 'No contact'}</small>
                </td>
                <td><p style="font-size:0.9rem; margin:0;">${lead.project}</p></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-delete" onclick="deleteLead('${lead.id}')"><i class="fa-solid fa-trash"></i></button>
                        <a href="mailto:${lead.email}" class="btn-icon btn-edit" title="Email Client"><i class="fa-solid fa-reply"></i></a>
                    </div>
                </td>
            `;
            leadsTableBody.appendChild(tr);
        });
    };

    window.deleteLead = async (id) => { if(confirm("Delete lead?")) await window.db.collection('leads').doc(id).delete(); };
    window.clearLeads = async () => { 
        if(confirm("Wipe all leads? This cannot be undone.")) {
            const snapshot = await window.db.collection('leads').get();
            const batch = window.db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
    };

});
