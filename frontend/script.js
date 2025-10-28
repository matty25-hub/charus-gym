// DOM Elements
const navMenu = document.querySelector('.nav-menu');
const hamburger = document.querySelector('.hamburger');
const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const closeButtons = document.querySelectorAll('.close');
const showRegister = document.getElementById('showRegister');
const calorieForm = document.getElementById('calorieForm');
const resultsDiv = document.getElementById('results');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const joinNowBtn = document.getElementById('joinNowBtn');

// Global variables
let currentUser = null;
const API_BASE = 'http://localhost:5000/api';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check if user is logged in
    checkAuthStatus();
    
    // Event Listeners
    setupEventListeners();
    
    // Load initial data
    loadInitialData();
}

function setupEventListeners() {
    // Mobile Navigation
    hamburger.addEventListener('click', toggleMobileMenu);
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', smoothScroll);
    });
    
    // Modal functionality
    loginBtn.addEventListener('click', () => openModal('loginModal'));
    joinNowBtn.addEventListener('click', () => openModal('registerModal'));
    showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal('loginModal');
        openModal('registerModal');
    });
    
    // Close modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Form submissions
    calorieForm.addEventListener('submit', calculateCalories);
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// Navigation Functions
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

function smoothScroll(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const targetSection = document.querySelector(targetId);
    if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
        
        // Close mobile menu if open
        if (navMenu.classList.contains('active')) {
            toggleMobileMenu();
        }
    }
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

function closeAllModals() {
    closeModal('loginModal');
    closeModal('registerModal');
}

// Calorie Calculator Functions
async function calculateCalories(e) {
    e.preventDefault();
    
    const formData = {
        age: parseInt(document.getElementById('age').value),
        weight: parseInt(document.getElementById('weight').value),
        height: parseInt(document.getElementById('height').value),
        gender: document.getElementById('gender').value,
        activityLevel: document.getElementById('activity').value
    };
    
    // Validate inputs
    if (!validateCalculatorInputs(formData)) {
        showNotification('Please fill in all fields with valid values', 'error');
        return;
    }
    
    try {
        // Show loading state
        resultsDiv.innerHTML = '<div class="loading">Calculating...</div>';
        
        const response = await fetch(`${API_BASE}/users/calculate-calories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayResults(data);
            showNotification('Calculation completed successfully!', 'success');
        } else {
            throw new Error(data.message || 'Calculation failed');
        }
    } catch (error) {
        console.error('Error calculating calories:', error);
        // Fallback to client-side calculation if API fails
        const fallbackResults = calculateCaloriesLocal(formData);
        displayResults(fallbackResults);
        showNotification('Using local calculation', 'info');
    }
}

function calculateCaloriesLocal(formData) {
    const { age, weight, height, gender, activityLevel } = formData;
    
    // Calculate BMR (Basal Metabolic Rate)
    let bmr;
    if (gender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
    
    // Activity multipliers
    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        veryActive: 1.9
    };
    
    const dailyCalories = Math.round(bmr * (activityMultipliers[activityLevel] || 1.55));
    
    // Calculate BMI
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
    
    return {
        bmi,
        dailyCalories,
        bmr: Math.round(bmr)
    };
}

function displayResults(data) {
    const bmiCategory = getBMICategory(parseFloat(data.bmi));
    
    resultsDiv.innerHTML = `
        <div class="result-item">
            <span class="result-label">BMI:</span>
            <span class="result-value ${bmiCategory.class}">${data.bmi} (${bmiCategory.text})</span>
        </div>
        <div class="result-item">
            <span class="result-label">BMR:</span>
            <span class="result-value">${data.bmr} calories/day</span>
        </div>
        <div class="result-item">
            <span class="result-label">Daily Calories:</span>
            <span class="result-value highlight">${data.dailyCalories} calories/day</span>
        </div>
        <div class="result-explanation">
            <p>Your Basal Metabolic Rate (BMR) is the number of calories you burn at rest. 
            Daily calories include your activity level for weight maintenance.</p>
        </div>
    `;
}

function getBMICategory(bmi) {
    if (bmi < 18.5) return { text: 'Underweight', class: 'underweight' };
    if (bmi < 25) return { text: 'Normal weight', class: 'normal' };
    if (bmi < 30) return { text: 'Overweight', class: 'overweight' };
    return { text: 'Obesity', class: 'obesity' };
}

function validateCalculatorInputs(data) {
    return data.age > 0 && data.age < 120 && 
           data.weight > 0 && data.weight < 300 && 
           data.height > 0 && data.height < 250 && 
           data.gender;
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            currentUser = data;
            showNotification('Login successful!', 'success');
            closeAllModals();
            updateUIForAuth();
        } else {
            throw new Error(data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value,
        age: parseInt(document.getElementById('registerAge').value) || null,
        weight: parseInt(document.getElementById('registerWeight').value) || null,
        height: parseInt(document.getElementById('registerHeight').value) || null,
        gender: document.getElementById('registerGender').value || null
    };
    
    if (!formData.name || !formData.email || !formData.password) {
        showNotification('Please fill in required fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            currentUser = data;
            showNotification('Registration successful!', 'success');
            closeAllModals();
            updateUIForAuth();
        } else {
            throw new Error(data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification(error.message, 'error');
    }
}

function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
        try {
            currentUser = JSON.parse(userData);
            updateUIForAuth();
        } catch (error) {
            console.error('Error parsing user data:', error);
            logout();
        }
    }
}

function updateUIForAuth() {
    if (currentUser) {
        loginBtn.innerHTML = `<i class="fas fa-user"></i> ${currentUser.name}`;
        loginBtn.onclick = showUserMenu;
        
        // Add user menu if not exists
        if (!document.querySelector('.user-menu')) {
            const userMenu = document.createElement('div');
            userMenu.className = 'user-menu';
            userMenu.innerHTML = `
                <div class="user-menu-content">
                    <div class="user-info">
                        <h4>${currentUser.name}</h4>
                        <p>${currentUser.email}</p>
                        <div class="user-stats">
                            ${currentUser.profile?.bmi ? `<div>BMI: ${currentUser.profile.bmi}</div>` : ''}
                            ${currentUser.profile?.dailyCalories ? `<div>Daily Calories: ${currentUser.profile.dailyCalories}</div>` : ''}
                        </div>
                    </div>
                    <button id="logoutBtn" class="btn-secondary">Logout</button>
                </div>
            `;
            document.body.appendChild(userMenu);
            
            document.getElementById('logoutBtn').addEventListener('click', logout);
        }
    }
}

function showUserMenu() {
    const userMenu = document.querySelector('.user-menu');
    userMenu.classList.toggle('show');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    loginBtn.innerHTML = 'Login';
    loginBtn.onclick = () => openModal('loginModal');
    
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        userMenu.remove();
    }
    
    showNotification('Logged out successfully', 'success');
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        hideNotification(notification);
    }, 5000);
    
    // Close button
    notification.querySelector('.notification-close').addEventListener('click', () => {
        hideNotification(notification);
    });
}

function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

function loadInitialData() {
    // You can load classes, trainers, or other data here
    console.log('Loading initial data...');
}

// Add these styles to your CSS for the new elements
const additionalStyles = `
    /* Mobile Navigation */
    @media screen and (max-width: 768px) {
        .nav-menu {
            position: fixed;
            left: -100%;
            top: 70px;
            flex-direction: column;
            background-color: var(--secondary);
            width: 100%;
            text-align: center;
            transition: 0.3s;
            box-shadow: 0 10px 27px rgba(0, 0, 0, 0.05);
            padding: 2rem 0;
        }
    
        .nav-menu.active {
            left: 0;
        }
    
        .hamburger {
            display: flex;
        }
    
        .hamburger.active .bar:nth-child(2) {
            opacity: 0;
        }
    
        .hamburger.active .bar:nth-child(1) {
            transform: translateY(8px) rotate(45deg);
        }
    
        .hamburger.active .bar:nth-child(3) {
            transform: translateY(-8px) rotate(-45deg);
        }
    }
    
    /* Modal Styles */
    .modal {
        display: none;
        position: fixed;
        z-index: 2000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.5);
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .modal.show {
        opacity: 1;
    }
    
    .modal-content {
        background-color: white;
        margin: 5% auto;
        padding: 2rem;
        border-radius: 10px;
        width: 90%;
        max-width: 400px;
        position: relative;
        transform: translateY(-50px);
        transition: transform 0.3s ease;
    }
    
    .modal.show .modal-content {
        transform: translateY(0);
    }
    
    .close {
        position: absolute;
        right: 1rem;
        top: 1rem;
        font-size: 1.5rem;
        cursor: pointer;
        color: var(--gray);
    }
    
    .close:hover {
        color: var(--dark);
    }
    
    /* Calculator Results */
    .results {
        background: var(--light);
        padding: 1.5rem;
        border-radius: 10px;
        margin-bottom: 1rem;
    }
    
    .result-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid #ddd;
    }
    
    .result-item:last-child {
        border-bottom: none;
    }
    
    .result-label {
        font-weight: 600;
        color: var(--secondary);
    }
    
    .result-value {
        font-weight: 700;
        color: var(--primary);
    }
    
    .result-value.underweight { color: #3498db; }
    .result-value.normal { color: #27ae60; }
    .result-value.overweight { color: #f39c12; }
    .result-value.obesity { color: #e74c3c; }
    
    .bmi-chart {
        background: white;
        padding: 1rem;
        border-radius: 5px;
        border-left: 4px solid var(--primary);
    }
    
    .bmi-chart ul {
        list-style: none;
        padding: 0;
    }
    
    .bmi-chart li {
        padding: 0.25rem 0;
        border-bottom: 1px solid #eee;
    }
    
    .bmi-chart li:last-child {
        border-bottom: none;
    }
    
    .loading {
        text-align: center;
        padding: 2rem;
        color: var(--gray);
    }
    
    /* Form Styles */
    .form-group {
        margin-bottom: 1rem;
    }
    
    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
        color: var(--secondary);
    }
    
    .form-group input,
    .form-group select,
    .form-group textarea {
        width: 100%;
        padding: 0.75rem;
        border: 2px solid #e0e0e0;
        border-radius: 5px;
        font-size: 1rem;
        transition: border-color 0.3s ease;
    }
    
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
        outline: none;
        border-color: var(--primary);
    }
    
    /* Notifications */
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        border-left: 4px solid var(--gray);
        transform: translateX(400px);
        transition: transform 0.3s ease;
        z-index: 3000;
        max-width: 300px;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification.success {
        border-left-color: var(--success);
    }
    
    .notification.error {
        border-left-color: var(--danger);
    }
    
    .notification.info {
        border-left-color: var(--primary);
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        float: right;
        margin-left: 1rem;
    }
    
    /* User Menu */
    .user-menu {
        position: fixed;
        top: 80px;
        right: 20px;
        background: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        display: none;
        z-index: 1000;
    }
    
    .user-menu.show {
        display: block;
    }
    
    .user-menu-content {
        padding: 1.5rem;
    }
    
    .user-info h4 {
        color: var(--secondary);
        margin-bottom: 0.5rem;
    }
    
    .user-info p {
        color: var(--gray);
        margin-bottom: 1rem;
    }
    
    .user-stats {
        background: var(--light);
        padding: 1rem;
        border-radius: 5px;
        margin-bottom: 1rem;
    }
    
    .user-stats div {
        margin-bottom: 0.5rem;
    }
    
    /* Calculator Container */
    .calculator-container {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
        align-items: start;
    }
    
    @media (max-width: 768px) {
        .calculator-container {
            grid-template-columns: 1fr;
        }
    }
    
    .calculator-form,
    .calculator-results {
        background: white;
        padding: 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    
    .result-explanation {
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #eee;
        font-size: 0.9rem;
        color: var(--gray);
    }
    
    /* Contact Form */
    .contact-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
    }
    
    @media (max-width: 768px) {
        .contact-grid {
            grid-template-columns: 1fr;
        }
    }
    
    .contact-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 2rem;
    }
    
    .contact-item i {
        color: var(--primary);
        font-size: 1.5rem;
        margin-top: 0.25rem;
    }
    
    /* Animations */
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .fade-in-up {
        animation: fadeInUp 0.6s ease-out;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Add scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.about-card, .service-card, .calculator-container > div');
    animateElements.forEach(el => observer.observe(el));
});