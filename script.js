/**
 * Abhi Bot – Abhimo AI Assistant
 * Final Professional Implementation
 */

// --- Knowledge Base ---
const ABHIMO_KNOWLEDGE_BASE = {
    company: {
        name: "Abhimo Technologies Private Limited",
        description: "A leading banking software product company in India specializing in software development, consulting, and outsourcing services.",
        founded: "2019",
        mission: "Creates innovative technological solutions helping businesses grow and adapt to digital transformation.",
        values: ["Trust", "Expertise", "Excellence"]
    },
    services: [
        { title: "Software Products", desc: "Custom banking solutions and enterprise software." },
        { title: "IT Support System", desc: "24/7 technical support and infrastructure management." },
        { title: "Data Management", desc: "Secure data handling and analytics services." },
        { title: "Internship Opportunities", desc: "Hands-on experience for university students." },
        { title: "Career Gap", desc: "Solutions and paths for career re-entry." },
        { title: "Extensive Internship", desc: "In-depth training and project exposure." }
    ],
    careers: {
        benefits: ["Innovative work environment", "Professional development", "Collaborative problem solving", "Work-life balance"],
        message: "Join our innovative and dynamic team at Abhimo Technologies!"
    },
    internships: {
        types: [
            "NITTE MCA Students Internship",
            "Sahyadri B.Tech CS Internship",
            "St Joseph MCA Internship",
            "Srinivas University Internship",
            "Various Reputed Universities in India and Abroad"
        ],
        description: "Abhimo Technologies offers internship opportunities for various university students to gain hands-on experience in software development."
    },
    contact: {
        address: "F07, D.No. 2-11/26(27), Green City, Behind Naganakatte, N.H.66, Thokottu, Mangaluru - 575017, Karnataka, India",
        hours: "Monday - Saturday: 9:30 AM - 6:00 PM",
        phones: ["+91 7829738999", "+91 9480528421"],
        emails: ["naveennayak.i@abhimo.com", "abhimo2020@gmail.com"],
        hr_whatsapp: "917829738999",
        map_url: "https://maps.app.goo.gl/C8aHvjF3ZmQ3T6M18",
        social: {
            facebook: "https://www.facebook.com/people/Abhimo-Technologies/100063650032197/",
            instagram: "https://www.instagram.com/abhimo_technologies?igsh=MTZhYWFhYnR3bGFpcA==",
            x: "https://x.com/abhimo1?s=08",
            linkedin: "https://www.linkedin.com/company/abhimo-technologies-private-limited/posts/?feedView=all"
        }
    }
};

// --- Offline Dataset (scored matching) ---
const OFFLINE_DATASET = [
    {
        category: "greetings",
        keywords: ["hi", "hello", "hey", "welcome", "morning", "evening", "afternoon"],
        exactMatch: ["hi", "hello", "hey", "hi abhi bot", "hello abhi bot"],
        response: { type: 'text', content: "Welcome to Abhimo Technologies! I am Abhi Bot. I can help with company info, careers, or even connect you with HR via WhatsApp." }
    },
    {
        category: "services",
        keywords: ["service", "product", "provide", "offering", "software", "solution", "career gap", "extensive"],
        response: { type: 'services', voice: "Here are our services." }
    },
    {
        category: "internship",
        keywords: ["intern", "student", "university", "training", "trainee", "abroad"],
        response: { type: 'internship', voice: "Here are our internship details." }
    },
    {
        category: "careers",
        keywords: ["career", "job", "hiring", "vacancy", "join", "opportunity", "apply"],
        response: { type: 'apply', voice: "Here are our career opportunities." }
    },
    {
        category: "whatsapp",
        keywords: ["whatsapp", "hr", "human resource", "chat hr", "talk hr"],
        response: { type: 'whatsapp', voice: "Connecting you with HR." }
    },
    {
        category: "contact",
        keywords: ["contact", "phone", "email", "mail", "reach", "social", "instagram"],
        response: { type: 'contact', voice: "Here are our contact details." }
    },
    {
        category: "location",
        keywords: ["location", "address", "where", "office", "map"],
        response: { type: 'map', voice: "Here is our office location." }
    }
];

// --- Configuration ---
const CONFIG = {
    WELCOME_MSG: "Welcome to Abhimo Technologies! I am Abhi Bot. I can help with company info, careers, or even connect you with HR via WhatsApp.",
    NOT_FOUND_MSG: "I'm sorry, I couldn't find that information. Please ask about our services, careers, internships, or contact details.",
    MAX_HISTORY: 50
};

// --- Global State ---
let isSoundEnabled = true;
let isLightTheme = localStorage.getItem('abhimo_theme') === 'light';
let chatHistory = JSON.parse(localStorage.getItem('abhimo_chat_history')) || [];
let hasSpokenWelcome = sessionStorage.getItem('abhimo_welcome_spoken') === 'true';
let currentAudio = null;

// --- DOM Elements ---
const chatWindow = document.getElementById('chat-window');
const chatButton = document.getElementById('chat-button');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const soundBtn = document.getElementById('sound-toggle');
const minimizeBtn = document.getElementById('minimize-chat');
const suggestionContainer = document.getElementById('suggestion-container');
const micBtn = document.getElementById('mic-btn');
const themeBtn = document.getElementById('theme-toggle');

// --- Security & Backend Configuration ---
const SECRETS = {
    // Note: Use environment variables or global defines for these in final production.
    ELEVENLABS_KEY: window.ELEVENLABS_API_KEY || null,
    TELEGRAM_TOKEN: window.TELEGRAM_TOKEN || "8979519791:AAHtCKOyTK__PvRccodLV7OmfWH-JC6ANS8",
    AI_ENDPOINT: null
};

// Check if we can proceed
const CAN_SPEAK_PREMIUM = !!SECRETS.ELEVENLABS_KEY;
const CAN_NOTIFY = !!SECRETS.TELEGRAM_TOKEN;

const ELEVENLABS_CONFIG = {
    voiceId: "cgSgspJ2msm6clMCkdW9", // Friendly Female Voice (Jessica)
    model: "eleven_multilingual_v2"
};

const TELEGRAM_CONFIG = {
    chatIds: ["1925799237", "883605194"]
};

// --- Initialization ---
let userData = JSON.parse(localStorage.getItem('abhimo_user_data')) || null;

document.addEventListener('DOMContentLoaded', () => {
    // Apply theme
    if (isLightTheme) chatWindow.classList.add('light-theme');
    updateThemeIcon();

    if (!userData) {
        showOnboardingForm();
    } else {
        addMessage(CONFIG.WELCOME_MSG, 'bot');
    }
    renderSuggestions();

    // Outside click closing
    document.addEventListener('mousedown', (e) => {
        if (!chatWindow.contains(e.target) && !chatButton.contains(e.target) && !chatWindow.classList.contains('hidden')) {
            toggleChat(false);
        }
    });
});

// --- Interaction Handlers ---
chatButton.addEventListener('click', () => {
    const isHidden = chatWindow.classList.contains('hidden');
    toggleChat(isHidden);
});

themeBtn.addEventListener('click', toggleTheme);
minimizeBtn.addEventListener('click', () => toggleChat(false));
soundBtn.addEventListener('click', toggleSound);
sendBtn.addEventListener('click', handleSendMessage);
micBtn.addEventListener('click', toggleSpeechRecognition);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleSendMessage();
    }
});

function toggleChat(show) {
    if (show) {
        chatWindow.classList.remove('hidden', 'terminating');
        // Welcome voice ONLY after explicit open and ONLY once per session
        if (!hasSpokenWelcome && userData) {
            setTimeout(() => {
                if (isSoundEnabled) speakText(CONFIG.WELCOME_MSG);
                hasSpokenWelcome = true;
                sessionStorage.setItem('abhimo_welcome_spoken', 'true');
            }, 500);
        }
    } else {
        chatWindow.classList.add('terminating');
        setTimeout(() => {
            chatWindow.classList.add('hidden');
            chatWindow.classList.remove('terminating');
        }, 400);
    }
}

function toggleTheme() {
    isLightTheme = !isLightTheme;
    chatWindow.classList.toggle('light-theme', isLightTheme);
    localStorage.setItem('abhimo_theme', isLightTheme ? 'light' : 'dark');
    updateThemeIcon();
}

function updateThemeIcon() {
    themeBtn.innerHTML = isLightTheme ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function toggleSound() {
    isSoundEnabled = !isSoundEnabled;
    soundBtn.innerHTML = isSoundEnabled ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
    if (!isSoundEnabled && currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (!isSoundEnabled && window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
}

// --- Messaging Logic ---
function addMessage(text, sender, isShimmer = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;

    if (isShimmer) {
        msgDiv.innerHTML = `<div class="typing"><span></span><span></span><span></span></div>`;
    } else {
        let formattedText = text
            .replace(/\*(.*?)\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        msgDiv.innerHTML = `<span>${formattedText}</span>`;
        if (sender === 'bot') {
            const time = document.createElement('span');
            time.className = 'timestamp';
            time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            msgDiv.appendChild(time);
        }
    }

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Prune DOM
    if (chatMessages.children.length > CONFIG.MAX_HISTORY) {
        chatMessages.removeChild(chatMessages.firstChild);
    }

    // Trigger Sound Effects (Tactile)
    if (isSoundEnabled && !isShimmer) {
        const soundId = sender === 'bot' ? 'msg-received-sound' : 'msg-sent-sound';
        const sound = document.getElementById(soundId);
        if (sound) {
            sound.volume = 0.2;
            sound.play().catch(() => { });
        }
    }

    return msgDiv;
}

async function handleSendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = '';
    addMessage(text, 'user');

    const shimmer = addMessage('', 'bot', true);
    let response = getLocalResponse(text);

    // AI Fallback removed for simplicity/reliability as per rules, 
    // but can be added if endpoint becomes available.

    sendTelegramNotification(text);

    setTimeout(() => {
        shimmer.remove();
        if (response.type === 'text') {
            addMessage(response.content, 'bot');
            if (isSoundEnabled) speakText(response.content);
        } else {
            handleSpecialResponse(response);
            if (isSoundEnabled && response.voice) {
                speakText(response.voice);
            }
        }
    }, 600);
}

function getLocalResponse(query) {
    const input = query.toLowerCase().replace(/[?.,!]/g, '').trim();

    for (const entry of OFFLINE_DATASET) {
        if (entry.exactMatch && entry.exactMatch.includes(input)) return entry.response;
    }

    let bestMatch = null;
    let bestScore = 0;
    for (const entry of OFFLINE_DATASET) {
        let score = 0;
        entry.keywords.forEach(kw => {
            if (input.includes(kw)) score += kw.length;
        });
        if (score > bestScore) {
            bestScore = score;
            bestMatch = entry;
        }
    }

    return bestMatch ? bestMatch.response : { type: 'text', content: CONFIG.NOT_FOUND_MSG };
}

function handleSpecialResponse(res) {
    if (res.type === 'whatsapp') {
        addMessage("Connecting you with HR.", 'bot');
        const btn = createActionBtn('<i class="fab fa-whatsapp"></i> Chat on WhatsApp', () => {
            window.open(`https://wa.me/${ABHIMO_KNOWLEDGE_BASE.contact.hr_whatsapp}?text=Hi, I am interested in Abhimo Technologies.`);
        }, 'whatsapp-btn');
        chatMessages.appendChild(btn);
    } else if (res.type === 'apply') {
        addMessage(ABHIMO_KNOWLEDGE_BASE.careers.message, 'bot');
        const btn = createActionBtn('View Careers', () => window.open(ABHIMO_KNOWLEDGE_BASE.contact.social.linkedin));
        chatMessages.appendChild(btn);
    } else if (res.type === 'internship') {
        const desc = ABHIMO_KNOWLEDGE_BASE.internships.description;
        const types = ABHIMO_KNOWLEDGE_BASE.internships.types.join('\n• ');
        addMessage(`${desc}\n\n*Programs:*\n• ${types}`, 'bot');
        const btn = createActionBtn('Apply for Internship', () => window.open("https://www.linkedin.com/company/abhimo-technologies-private-limited/jobs/"));
        chatMessages.appendChild(btn);
    } else if (res.type === 'services') {
        let serviceList = "*Our Services:*\n\n";
        ABHIMO_KNOWLEDGE_BASE.services.forEach(s => {
            serviceList += `🔹 **${s.title}**\n${s.desc}\n\n`;
        });
        addMessage(serviceList, 'bot');
        const btn = createActionBtn('Explore More', () => { userInput.value = "Contact Us"; handleSendMessage(); });
        chatMessages.appendChild(btn);
    } else if (res.type === 'contact') {
        const c = ABHIMO_KNOWLEDGE_BASE.contact;
        addMessage(`*Contact Details:*\n\n📞 ${c.phones.join(' / ')}\n📧 ${c.emails[0]}`, 'bot');
        const grid = document.createElement('div');
        grid.className = 'social-grid';

        [{ icon: 'fab fa-facebook', url: c.social.facebook, cl: 'fb' },
        { icon: 'fab fa-instagram', url: c.social.instagram, cl: 'ig' },
        { icon: 'fab fa-linkedin', url: c.social.linkedin, cl: 'li' }].forEach(s => {
            const b = document.createElement('button');
            b.className = `social-btn ${s.cl}`;
            b.innerHTML = `<i class="${s.icon}"></i>`;
            b.onclick = () => window.open(s.url);
            grid.appendChild(b);
        });
        chatMessages.appendChild(grid);
    } else if (res.type === 'map') {
        addMessage(`*Office Location:*\n${ABHIMO_KNOWLEDGE_BASE.contact.address}`, 'bot');
        const btn = createActionBtn('<i class="fas fa-map-marker-alt"></i> Open in Maps', () => window.open(ABHIMO_KNOWLEDGE_BASE.contact.map_url));
        chatMessages.appendChild(btn);
    }
}

function createActionBtn(text, onClick, extraClass = '') {
    const b = document.createElement('button');
    b.className = `action-btn ${extraClass}`;
    b.innerHTML = text;
    b.onclick = onClick;
    return b;
}

// --- Voice Handling ---
async function speakText(text) {
    if (!isSoundEnabled) return;

    // 1. Immediate Cleanup: Stop all current audio
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
    }
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    // Prepare clean text (Filter emojis and markdown)
    const clean = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
        .replace(/\*/g, '')
        .trim();

    if (!clean) return;

    // 2. Attempt Premium Voice (ElevenLabs via Secure Key)
    if (CAN_SPEAK_PREMIUM) {
        try {
            const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_CONFIG.voiceId}/stream`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'xi-api-key': SECRETS.ELEVENLABS_KEY },
                body: JSON.stringify({ text: clean, model_id: ELEVENLABS_CONFIG.model, voice_settings: { stability: 0.5, similarity_boost: 0.75 } })
            });

            if (res.ok) {
                const blob = await res.blob();
                currentAudio = new Audio(URL.createObjectURL(blob));
                currentAudio.play();
                return; // Success
            }
            console.warn("ElevenLabs API unreachable or quota exceeded. Falling back...");
        } catch (e) {
            console.error("Voice Error:", e.message);
        }
    }

    // 3. Fallback: Browser Native TTS (Reliable & Zero Cost)
    if ('speechSynthesis' in window) {
        const ut = new SpeechSynthesisUtterance(clean);
        ut.lang = 'en-US';
        ut.rate = 1.0;
        ut.pitch = 1.0;
        window.speechSynthesis.speak(ut);
    }
}

// --- Suggestions ---
function renderSuggestions() {
    const list = ["Our Services", "Internships", "Careers", "WhatsApp HR", "Contact Us", "Office Location"];
    suggestionContainer.innerHTML = '';
    list.forEach(s => {
        const chip = document.createElement('div');
        chip.className = 'suggestion-chip';
        chip.textContent = s;
        chip.onclick = () => { userInput.value = s; handleSendMessage(); };
        suggestionContainer.appendChild(chip);
    });
}

// --- Onboarding ---
function showOnboardingForm() {
    const overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';
    overlay.id = 'onboarding-overlay';
    overlay.innerHTML = `
        <img src="https://ui-avatars.com/api/?name=Abhi Bot&background=0D8ABC&color=fff" style="width:60px; border-radius:50%; margin-bottom:15px; border:2px solid #00c6ff;">
        <h2>Welcome to Abhimo</h2>
        <p>Please provide your details to start chatting.</p>
        <div class="onboarding-form">
            <input type="text" id="ob-name" placeholder="Full Name" style="width:100%; padding:12px; margin: 10px 0; border-radius:8px; border:1px solid var(--border-soft); background:var(--input-bg); color:var(--text-primary);">
            <div class="input-error" id="name-error"></div>
            
            <input type="email" id="ob-email" placeholder="Enter Gmail (e.g., example@gmail.com)" style="width:100%; padding:12px; margin: 10px 0; border-radius:8px; border:1px solid var(--border-soft); background:var(--input-bg); color:var(--text-primary);">
            <div class="input-error" id="email-error"></div>
            
            <input type="tel" id="ob-phone" placeholder="Enter 10-digit mobile (e.g., 9876543210)" style="width:100%; padding:12px; margin: 10px 0; border-radius:8px; border:1px solid var(--border-soft); background:var(--input-bg); color:var(--text-primary);">
            <div class="input-error" id="phone-error"></div>
            
            <button class="action-btn" style="width:100%; margin-top:15px; padding:12px;" onclick="handleOnboarding()">Start Chatting</button>
        </div>
    `;
    chatWindow.appendChild(overlay);
}

function handleOnboarding() {
    const n = document.getElementById('ob-name').value.trim();
    const e = document.getElementById('ob-email').value.trim();
    const p = document.getElementById('ob-phone').value.trim();

    // Clear previous errors
    document.getElementById('email-error').textContent = "";
    document.getElementById('phone-error').textContent = "";

    // Email validation: must end with @gmail.com
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(e)) {
        document.getElementById('email-error').textContent = "Please enter a valid Gmail address.";
        document.getElementById('email-error').style.color = "#ff4757";
        document.getElementById('email-error').style.fontSize = "11px";
        return;
    }

    // Phone validation: exactly 10 digits
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(p)) {
        document.getElementById('phone-error').textContent = "Please enter a valid 10-digit mobile number.";
        document.getElementById('phone-error').style.color = "#ff4757";
        document.getElementById('phone-error').style.fontSize = "11px";
        return;
    }

    if (!n) return alert("Please enter your name.");

    // Store as object for logic
    userData = { name: n, email: e, phone: p };
    localStorage.setItem('abhimo_user_data', JSON.stringify(userData));

    // Store as individual keys as requested
    localStorage.setItem('name', n);
    localStorage.setItem('email', e);
    localStorage.setItem('phone', p);

    document.getElementById('onboarding-overlay').remove();
    sendTelegramNotification("Joined the chat (New User Onboarding)");
    addMessage(CONFIG.WELCOME_MSG, 'bot');

    // Trigger welcome voice once user joins
    if (isSoundEnabled) speakText(CONFIG.WELCOME_MSG);
    hasSpokenWelcome = true;
    sessionStorage.setItem('abhimo_welcome_spoken', 'true');
}

// --- Notifications ---
function sendTelegramNotification(msg) {
    if (!CAN_NOTIFY) return;

    // Get individual values from localStorage as requested
    const name = localStorage.getItem("name") || (userData ? userData.name : "Unknown");
    const email = localStorage.getItem("email") || (userData ? userData.email : "Unknown");
    const phone = localStorage.getItem("phone") || (userData ? userData.phone : "Unknown");

    // Debugging verification
    console.log("🔔 Telegram Notification Debug:");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Phone:", phone);

    const currentTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const pageUrl = window.location.href;

    const body = `🔔 *New Abhimo Website User*

👤 *Name:* ${name}
📧 *Email:* ${email}
📱 *Phone:* ${phone}

💬 *Search/Message:*
${msg}

🕒 *Time:*
${currentTime}

🌐 *Page:*
${pageUrl}`;

    TELEGRAM_CONFIG.chatIds.forEach(id => {
        fetch(`https://api.telegram.org/bot${SECRETS.TELEGRAM_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: id, text: body, parse_mode: 'Markdown' })
        }).catch((err) => { console.error("Telegram Send Error:", err); });
    });
}

function toggleSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window)) return alert("Speech recognition not supported.");
    const rec = new webkitSpeechRecognition();
    rec.lang = 'en-US';
    rec.onstart = () => { micBtn.classList.add('active'); };
    rec.onresult = (e) => { userInput.value = e.results[0][0].transcript; handleSendMessage(); };
    rec.onend = () => micBtn.classList.remove('active');
    rec.start();
}
