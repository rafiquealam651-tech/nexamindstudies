/**
 * Nexa AI Chatbot Widget
 * Automatically injects a premium glassmorphism floating chat assistant into the page.
 */

(function() {
    // Inject Chat CSS conditionally if not already present
    // Rather than modifying styles.css just for this isolated component, 
    // appending it here keeps the widget highly portable.
    const styleId = 'nexa-chat-styles';
    if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            #nexa-chat-widget {
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                z-index: 9999;
                font-family: 'Inter', sans-serif;
            }

            /* Floating Button */
            .nexa-chat-btn {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, #8B5CF6, #EC4899);
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                cursor: pointer;
                box-shadow: 0 10px 25px rgba(139, 92, 246, 0.4);
                transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                border: 2px solid rgba(255,255,255,0.2);
            }

            .nexa-chat-btn:hover {
                transform: scale(1.1) translateY(-5px);
                box-shadow: 0 15px 35px rgba(236, 72, 153, 0.5);
            }

            .nexa-chat-btn.nexa-chat-open {
                transform: rotate(90deg) scale(0.9);
                opacity: 0;
                pointer-events: none;
            }

            /* Chat Panel */
            .nexa-chat-panel {
                position: absolute;
                bottom: 80px;
                right: 0;
                width: 380px;
                height: 600px;
                max-height: calc(100vh - 120px);
                background: rgba(10, 10, 15, 0.65);
                backdrop-filter: blur(25px);
                -webkit-backdrop-filter: blur(25px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 24px;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(255,255,255,0.05);
                opacity: 0;
                transform: translateY(20px) scale(0.95);
                pointer-events: none;
                transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                transform-origin: bottom right;
            }

            .nexa-chat-panel.active {
                opacity: 1;
                transform: translateY(0) scale(1);
                pointer-events: auto;
            }

            /* Header */
            .nexa-chat-header {
                padding: 1.5rem;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                background: linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
            }

            .nexa-chat-header-info {
                display: flex;
                align-items: center;
                gap: 1rem;
            }

            .nexa-chat-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: linear-gradient(135deg, #8B5CF6, #3B82F6);
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 1.2rem;
                box-shadow: 0 0 15px rgba(59, 130, 246, 0.4);
            }

            .nexa-chat-title {
                color: white;
                font-weight: 600;
                font-size: 1.1rem;
                margin: 0;
                letter-spacing: -0.01em;
            }

            .nexa-chat-status {
                color: #10B981;
                font-size: 0.8rem;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 0.4rem;
            }

            .nexa-chat-status::before {
                content: '';
                display: block;
                width: 8px;
                height: 8px;
                background: #10B981;
                border-radius: 50%;
                box-shadow: 0 0 8px #10B981;
            }

            .nexa-chat-close {
                background: rgba(255,255,255,0.1);
                border: none;
                color: rgba(255,255,255,0.7);
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.2s;
            }

            .nexa-chat-close:hover {
                background: rgba(255,255,255,0.2);
                color: white;
                transform: scale(1.1);
            }

            /* Messages Area */
            .nexa-chat-messages {
                flex-grow: 1;
                padding: 1.5rem;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }

            .nexa-chat-messages::-webkit-scrollbar {
                width: 6px;
            }
            .nexa-chat-messages::-webkit-scrollbar-track {
                background: transparent;
            }
            .nexa-chat-messages::-webkit-scrollbar-thumb {
                background: rgba(255,255,255,0.1);
                border-radius: 10px;
            }

            .message {
                max-width: 85%;
                padding: 1rem 1.25rem;
                border-radius: 18px;
                font-size: 0.95rem;
                line-height: 1.5;
                word-wrap: break-word;
                position: relative;
                animation: slideInUp 0.3s ease-out forwards;
                opacity: 0;
                transform: translateY(10px);
            }

            @keyframes slideInUp {
                to { opacity: 1; transform: translateY(0); }
            }

            .message-ai {
                align-self: flex-start;
                background: rgba(255, 255, 255, 0.08);
                color: #e2e8f0;
                border: 1px solid rgba(255, 255, 255, 0.05);
                border-bottom-left-radius: 4px;
            }

            .message-user {
                align-self: flex-end;
                background: linear-gradient(135deg, #8B5CF6, #3B82F6);
                color: white;
                border-bottom-right-radius: 4px;
                box-shadow: 0 4px 15px rgba(139, 92, 246, 0.2);
            }

            /* Input Area */
            .nexa-chat-input-container {
                padding: 1rem 1.5rem;
                border-top: 1px solid rgba(255, 255, 255, 0.05);
                display: flex;
                gap: 0.75rem;
                background: rgba(0,0,0,0.2);
            }

            .nexa-chat-input-wrapper {
                flex-grow: 1;
                display: flex;
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 0.25rem;
                transition: all 0.2s;
            }

            .nexa-chat-input-wrapper:focus-within {
                border-color: rgba(139, 92, 246, 0.5);
                background: rgba(255, 255, 255, 0.08);
                box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
            }

            .nexa-chat-input {
                flex-grow: 1;
                background: transparent;
                border: none;
                color: white;
                padding: 0.75rem 1rem;
                font-family: inherit;
                font-size: 0.95rem;
                outline: none;
            }

            .nexa-chat-input::placeholder {
                color: rgba(255, 255, 255, 0.3);
            }

            .nexa-chat-send {
                background: #8B5CF6;
                color: white;
                border: none;
                width: 40px;
                height: 40px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.2s;
            }

            .nexa-chat-send:hover {
                background: #9C70F7;
                transform: scale(1.05);
            }

            .nexa-chat-send:disabled {
                background: rgba(255,255,255,0.1);
                color: rgba(255,255,255,0.2);
                cursor: not-allowed;
                transform: none;
            }

            /* Tooltip Image Gen */
            .nexa-chat-tooltip {
                position: absolute;
                bottom: calc(100% + 15px);
                left: 50%;
                transform: translateX(-50%) translateY(5px);
                background: rgba(255,255,255,0.95);
                color: #1e293b;
                padding: 0.75rem 1rem;
                border-radius: 8px;
                font-size: 0.8rem;
                width: 250px;
                text-align: center;
                box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                opacity: 0;
                pointer-events: none;
                transition: all 0.3s;
                z-index: 10;
            }

            .nexa-chat-tooltip.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
                pointer-events: auto;
            }

            /* Loading Typist */
            .typing-indicator {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 1rem 1.25rem;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 18px;
                border-bottom-left-radius: 4px;
                align-self: flex-start;
                animation: slideInUp 0.3s ease-out forwards;
            }

            .typing-dot {
                width: 6px;
                height: 6px;
                background: rgba(255,255,255,0.4);
                border-radius: 50%;
                animation: typing 1.4s infinite ease-in-out both;
            }

            .typing-dot:nth-child(1) { animation-delay: -0.32s; }
            .typing-dot:nth-child(2) { animation-delay: -0.16s; }

            @keyframes typing {
                0%, 80%, 100% { transform: scale(0); }
                40% { transform: scale(1); background: white; }
            }

            /* Image Generaton Results */
            .generated-image-container {
                position: relative;
                width: 100%;
                border-radius: 12px;
                overflow: hidden;
                margin-top: 0.5rem;
                border: 2px solid rgba(255,255,255,0.1);
            }

            .generated-image-container img {
                width: 100%;
                display: block;
                cursor: pointer;
                transition: transform 0.3s;
            }
            .generated-image-container:hover img {
                transform: scale(1.05);
            }

            .nexa-download-btn {
                position: absolute;
                bottom: 8px;
                right: 8px;
                background: rgba(0,0,0,0.6);
                backdrop-filter: blur(4px);
                color: white;
                border: none;
                border-radius: 6px;
                padding: 6px 10px;
                font-size: 0.8rem;
                cursor: pointer;
                transition: background 0.2s;
            }
            .nexa-download-btn:hover { background: rgba(59, 130, 246, 0.8); }

            @media (max-width: 480px) {
                #nexa-chat-widget { bottom: 1rem; right: 1rem; }
                .nexa-chat-panel { width: calc(100vw - 2rem); height: calc(100vh - 120px); bottom: 70px; }
            }
        `;
        document.head.appendChild(style);
    }

    // Build the Widget DOM
    const widgetHtml = `
        <div id="nexa-chat-widget">
            <div class="nexa-chat-btn" id="nexaChatBtn">
                <i class="fa-solid fa-brain"></i>
            </div>

            <div class="nexa-chat-panel" id="nexaChatPanel">
                <div class="nexa-chat-header">
                    <div class="nexa-chat-header-info">
                        <div class="nexa-chat-avatar">
                            <i class="fa-solid fa-robot"></i>
                        </div>
                        <div>
                            <h3 class="nexa-chat-title">Nexa Assistant</h3>
                            <div class="nexa-chat-status">Online</div>
                        </div>
                    </div>
                    <button class="nexa-chat-close" id="nexaChatClose">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                
                <div class="nexa-chat-messages" id="nexaChatMessages">
                    <div class="message message-ai">
                        Hello! I am the Nexa Mind Studies official AI assistant. How can I help you today? I can answer questions about our premium services, our portfolio, or even generate images for you!
                    </div>
                </div>

                <div class="nexa-chat-input-container">
                    <form id="nexaChatForm" style="display: flex; width: 100%; gap: 10px;">
                        <div class="nexa-chat-input-wrapper" style="position: relative;">
                            <div class="nexa-chat-tooltip" id="nexaChatInfo">
                                Simply ask for an image by describing it, or type <strong>/image</strong> followed by the description to generate an artwork.
                            </div>
                            <button type="button" id="nexaInfoBtn" style="background:none; border:none; color:rgba(255,255,255,0.4); padding-left: 10px; cursor:pointer;" title="Image Generation Tip">
                                <i class="fa-solid fa-image"></i>
                            </button>
                            <input type="text" id="nexaChatInput" class="nexa-chat-input" placeholder="Ask me something..." autocomplete="off">
                        </div>
                        <button type="submit" class="nexa-chat-send" id="nexaChatSend">
                            <i class="fa-solid fa-paper-plane"></i>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Append to body
    const wrapper = document.createElement('div');
    wrapper.innerHTML = widgetHtml;
    document.body.appendChild(wrapper.firstElementChild);

    // Elements
    const chatBtn = document.getElementById('nexaChatBtn');
    const chatPanel = document.getElementById('nexaChatPanel');
    const chatClose = document.getElementById('nexaChatClose');
    const chatMessages = document.getElementById('nexaChatMessages');
    const chatForm = document.getElementById('nexaChatForm');
    const chatInput = document.getElementById('nexaChatInput');
    const chatSend = document.getElementById('nexaChatSend');
    const infoBtn = document.getElementById('nexaInfoBtn');
    const infoTooltip = document.getElementById('nexaChatInfo');

    // Toggle Chat Panel
    chatBtn.addEventListener('click', () => {
        chatPanel.classList.add('active');
        chatBtn.classList.add('nexa-chat-open');
        chatInput.focus();
    });

    chatClose.addEventListener('click', () => {
        chatPanel.classList.remove('active');
        chatBtn.classList.remove('nexa-chat-open');
    });

    // Tooltip Toggle
    infoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        infoTooltip.classList.toggle('show');
    });
    
    // Close tooltip on input focus
    chatInput.addEventListener('focus', () => infoTooltip.classList.remove('show'));

    // Helpers
    function appendMessage(text, isUser = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = isUser ? 'message message-user' : 'message message-ai';
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'nexa-typing';
        typingDiv.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function hideTyping() {
        const typing = document.getElementById('nexa-typing');
        if (typing) typing.remove();
    }

    // High res Fullscreen Image View
    function displayLargeImage(imageUrl) {
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); backdrop-filter:blur(10px); z-index:10000; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:zoom-out; opacity:0; transition:opacity 0.3s;';
        
        const img = document.createElement('img');
        img.src = imageUrl;
        img.style.cssText = 'max-width:90%; max-height:80vh; border-radius:12px; box-shadow:0 20px 50px rgba(0,0,0,0.5); transform:scale(0.95); transition:transform 0.3s;';
        
        const downBtn = document.createElement('button');
        downBtn.innerHTML = '<i class="fa-solid fa-download"></i> Download HD';
        downBtn.style.cssText = 'margin-top:20px; padding:12px 24px; background:#8B5CF6; color:white; border:none; border-radius:30px; font-weight:600; cursor:pointer; font-family:"Inter", sans-serif; transition:background 0.2s;';
        downBtn.onmouseover = () => downBtn.style.background = '#9C70F7';
        downBtn.onmouseout = () => downBtn.style.background = '#8B5CF6';

        downBtn.onclick = (e) => {
            e.stopPropagation();
            const a = document.createElement('a');
            a.href = imageUrl;
            a.download = 'Nexa_Generated_Image.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };

        overlay.onclick = () => {
            overlay.style.opacity = '0';
            img.style.transform = 'scale(0.95)';
            setTimeout(() => overlay.remove(), 300);
        };

        overlay.appendChild(img);
        overlay.appendChild(downBtn);
        document.body.appendChild(overlay);

        // trigger entrance animation
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            img.style.transform = 'scale(1)';
        });
    }

    function appendImageResult(imageUrl) {
        const container = document.createElement('div');
        container.className = 'message message-ai';
        container.style.padding = '8px';
        
        // Add little label
        const label = document.createElement('div');
        label.textContent = "Image Generated:";
        label.style.fontSize = "0.8rem";
        label.style.marginBottom = "5px";
        label.style.color = "rgba(255,255,255,0.6)";

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'generated-image-container';
        
        const img = document.createElement('img');
        img.src = imageUrl;
        img.onclick = () => displayLargeImage(imageUrl);

        const downBtn = document.createElement('button');
        downBtn.className = 'nexa-download-btn';
        downBtn.innerHTML = '<i class="fa-solid fa-download"></i>';
        downBtn.onclick = (e) => {
            e.stopPropagation();
            const a = document.createElement('a');
            a.href = imageUrl;
            a.download = 'nexa-creation.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };

        imgWrapper.appendChild(img);
        imgWrapper.appendChild(downBtn);
        container.appendChild(label);
        container.appendChild(imgWrapper);
        chatMessages.appendChild(container);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // AI Site Context & Knowledge Mapping
    let siteKnowledge = {
        apps: [],
        blogs: []
    };

    async function fetchSiteKnowledge() {
        if (!window.db) return;
        try {
            const appsSnap = await window.db.collection('apps').limit(10).get();
            siteKnowledge.apps = appsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            const blogsSnap = await window.db.collection('blogs').orderBy('date', 'desc').limit(5).get();
            siteKnowledge.blogs = blogsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            console.log("Nexa AI: Knowledge base synchronized.", siteKnowledge);
        } catch (err) {
            console.error("Nexa AI: Knowledge sync failed.", err);
        }
    }

    function generateContextString() {
        let context = "\n\nCURRENT PORTFOLIO KNOWLEDGE:\n";
        if (siteKnowledge.apps.length > 0) {
            context += "LATEST PROJECTS:\n" + siteKnowledge.apps.map(a => `- ${a.appName}: ${a.appDescription} (Rating: ${a.rating}, Downloads: ${a.totalDownloads}, Platform: Play Store)`).join('\n') + "\n";
        }
        if (siteKnowledge.blogs.length > 0) {
            context += "\nLATEST BLOGS/JOURNALS:\n" + siteKnowledge.blogs.map(b => `- ${b.title} (Published: ${b.date}): ${b.description.substring(0, 150)}...`).join('\n') + "\n";
        }
        return context;
    }

    function appendFormResult() {
        const container = document.createElement('div');
        container.className = 'message message-ai';
        container.style.width = '90%';
        container.style.maxWidth = '100%';
        
        container.innerHTML = `
            <div style="margin-bottom: 12px; font-weight: 600; font-size: 0.95rem;">Let's build something amazing! Please provide your details:</div>
            <form id="nexa-project-form" style="display: flex; flex-direction: column; gap: 10px;">
                <input type="text" class="nexa-lead-name" placeholder="Your Name" required style="padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; font-family: inherit; font-size: 0.9rem;">
                <input type="text" class="nexa-lead-contact" placeholder="Contact Number" required style="padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; font-family: inherit; font-size: 0.9rem;">
                <input type="email" class="nexa-lead-email" placeholder="Email Address" required style="padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; font-family: inherit; font-size: 0.9rem;">
                <textarea class="nexa-lead-desc" placeholder="Explain your project..." required rows="3" style="padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; font-family: inherit; font-size: 0.9rem; resize: vertical;"></textarea>
                <button type="submit" style="padding: 10px; border-radius: 8px; border: none; background: linear-gradient(135deg, #8B5CF6, #3B82F6); color: white; font-weight: 600; cursor: pointer; transition: opacity 0.2s;">Submit Project Request</button>
            </form>
        `;

        const form = container.querySelector('#nexa-project-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const newLead = {
                name: form.querySelector('.nexa-lead-name').value,
                contact: form.querySelector('.nexa-lead-contact').value,
                email: form.querySelector('.nexa-lead-email').value,
                project: form.querySelector('.nexa-lead-desc').value,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'new'
            };

            // Save to Firestore
            window.db.collection('leads').add(newLead).then(() => {
                form.innerHTML = '<div style="color: #10B981; text-align: center; padding: 20px 10px;"><i class="fa-solid fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i><br>Request Received!<br><span style="color: rgba(255,255,255,0.7); font-size: 0.85rem; display: block; margin-top: 5px;">Our team will contact you shortly.</span></div>';
            }).catch((error) => {
                console.error("Firebase Error:", error);
                form.innerHTML = '<div style="color: #ef4444; text-align: center; padding: 20px 10px;">Error submitting request. Please try again.</div>';
            });
        });

        chatMessages.appendChild(container);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // AI API Call
    async function callApi(apiUrl, prompt, prependPersona = false) {
        if (prependPersona) {
            const persona = "You are Nexa AI, the official digital assistant for Nexa Mind Studies (NMS). " +
                "NMS is a premium tech brand specializing in Mobile App Engineering, AI Integration, UI/UX Architecture, and Software Optimization. Founded in 2025. " +
                "Founder & CEO: Shabnam Ara. " +
                "Contact: arashabnam8540@gmail.com, WhatsApp: +91 8540933607. " +
                "Tone: Professional, knowledgeable, hyper-advanced, helpful and concise. Represent the brand proudly. " +
                generateContextString() +
                "\n\nCRITICAL INSTRUCTION 1: If the user explicitly asks to generate, create, draw, or make an image, photo, or picture by describing it, you MUST reply with exactly '/image' followed by the description of what they asked for. " +
                "CRITICAL INSTRUCTION 2: If the user expresses interest in building an app, a website, or starting a new project, you MUST reply with EXACTLY '/form' and nothing else. Do not explain. " +
                "CRITICAL RULE: You MUST politely refuse to answer any questions that are NOT related to Nexa Mind Studies, AI, tech, software development, our portfolio, or generating images. Tell the user your purpose is only to assist with Nexa Mind Studies inquiries. " +
                "User says: ";
            prompt = persona + prompt;
        }

        chatInput.disabled = true;
        chatSend.disabled = true;
        
        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ prompt })
            });
            return await response.json();
        } catch (error) {
            console.error("Nexa AI API Error:", error);
            return { status: "error" };
        } finally {
            chatInput.disabled = false;
            chatSend.disabled = false;
            chatInput.focus();
        }
    }

    function initNexaChat() {
        console.log("Nexa AI Widget: Initializing...");
        fetchSiteKnowledge();
        
        // Setup Form
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            if (!message) return;

            appendMessage(message, true);
            chatInput.value = '';
            showTyping();

            const LLM_API = 'https://backend.buildpicoapps.com/aero/run/llm-api?pk=v1-Z0FBQUFBQnB0dkpOZjFXQ1NJRjg1LTVLcmFCVEwyVlBPVXlSSl9XRVF5TkU1VGxBVUk4NDRoT3ZzOE9sWXY3azU2OWx0UVBmZko5aWEtbUZpS2ZXTkF4QWl1MUlocTE3T0E9PQ==';
            const IMG_API = 'https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnB0dkpOZjFXQ1NJRjg1LTVLcmFCVEwyVlBPVXlSSl9XRVF5TkU1VGxBVUk4NDRoT3ZzOE9sWXY3azU2OWx0UVBmZko5aWEtbUZpS2ZXTkF4QWl1MUlocTE3T0E9PQ==';

            const isImageRequest = message.startsWith('/image');
            const apiUrl = isImageRequest ? IMG_API : LLM_API;
            const promptData = isImageRequest ? message.substring(6).trim() : message;
            
            const data = await callApi(apiUrl, promptData, !isImageRequest);
            hideTyping();

            if (data && data.status === 'success') {
                if (isImageRequest) {
                    appendImageResult(data.imageUrl);
                } else {
                    if (data.text.trim().toLowerCase().startsWith('/image')) {
                        const desc = data.text.substring(data.text.toLowerCase().indexOf('/image') + 6).trim();
                        showTyping();
                        const imgData = await callApi(IMG_API, desc, false);
                        hideTyping();
                        if (imgData && imgData.status === 'success') {
                            appendImageResult(imgData.imageUrl);
                        } else {
                            appendMessage("System Overload: Failed to synthesize visual construct. Please try again.");
                        }
                    } else if (data.text.trim().toLowerCase().includes('/form')) {
                        appendFormResult();
                    } else {
                        appendMessage(data.text);
                    }
                }
            } else {
                appendMessage("Connection disrupted. Nexa Neural Net is currently unresponsive. Try again shortly.");
            }
        });
    }

    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNexaChat);
    } else {
        initNexaChat();
    }
})();
