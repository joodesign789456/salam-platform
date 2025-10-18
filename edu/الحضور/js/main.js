// Premium Admin Dashboard - Main JavaScript

// === Global Variables ===
let currentTheme = 'dark';
let sidebarCollapsed = false;
let mobileMenuOpen = false;

// === DOM Elements ===
const body = document.body;
const sidebar = document.getElementById('sidebar');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const themeToggle = document.querySelector('.theme-toggle-header');
const themeIcon = document.getElementById('themeIconHeader');

// === Initialize Dashboard ===
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadUserPreferences();
    initializeAnimations();
});

// === Dashboard Initialization ===
function initializeDashboard() {
    console.log('🚀 Initializing Premium Admin Dashboard...');
    
    // Set initial theme
    setTheme(currentTheme);
    
    // Initialize sidebar
    initializeSidebar();
    
    // Initialize charts
    initializeCharts();
    
    // Initialize modals
    initializeModals();
    
    // Initialize notifications
    initializeNotifications();
    
    // Start real-time updates
    startRealTimeUpdates();
    
    console.log('✅ Dashboard initialized successfully');
}

// === Event Listeners ===
function setupEventListeners() {
    // Mobile menu toggle
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Window resize
    window.addEventListener('resize', handleWindowResize);
    
    // Sidebar overlay click
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeMobileMenu);
    }
}

// === Theme Management ===
function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(currentTheme);
    saveUserPreferences();
}

function setTheme(theme) {
    body.setAttribute('data-theme', theme);
    
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    // Update theme toggle button
    if (themeToggle) {
        themeToggle.setAttribute('aria-label', 
            theme === 'dark' ? 'تبديل إلى الوضع المضيء' : 'تبديل إلى الوضع المظلم'
        );
    }
}

// === Sidebar Management ===
function initializeSidebar() {
    // Set initial sidebar state
    if (window.innerWidth <= 768) {
        sidebarCollapsed = true;
        sidebar.classList.add('collapsed');
    }
}

function toggleSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('collapsed', sidebarCollapsed);
    saveUserPreferences();
}

// === Keyboard Shortcuts ===
function handleKeyboardShortcuts(e) {
    // Ctrl + K: Open search
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Escape: Close modals
    if (e.key === 'Escape') {
        closeModal();
    }
}

// === Window Resize Handler ===
function handleWindowResize() {
    // Handle responsive behavior
    if (window.innerWidth > 768) {
        mobileMenuOpen = false;
        sidebar.classList.remove('mobile-open');
        document.body.style.overflow = '';
    }
}

// === User Preferences ===
function loadUserPreferences() {
    const savedTheme = localStorage.getItem('admin-theme');
    const savedSidebarState = localStorage.getItem('admin-sidebar-collapsed');
    
    if (savedTheme) {
        currentTheme = savedTheme;
        setTheme(currentTheme);
    }
    
    if (savedSidebarState) {
        sidebarCollapsed = savedSidebarState === 'true';
        sidebar.classList.toggle('collapsed', sidebarCollapsed);
    }
}

function saveUserPreferences() {
    localStorage.setItem('admin-theme', currentTheme);
    localStorage.setItem('admin-sidebar-collapsed', sidebarCollapsed);
}

// === Coming Soon Function ===
function showComingSoon(featureName) {
    const messages = [
        `🚀 ${featureName} - قريباً`,
        `✨ ${featureName} - قيد التطوير`,
        `🎯 ${featureName} - قادم قريباً`,
        `🔥 ${featureName} - قريباً مع ميزات جديدة`,
        `💫 ${featureName} - قريباً مع تحسينات متقدمة`
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    // Use the existing notification system
    showNotification(randomMessage, 'info');
}

// === Export Functions for Global Use ===
window.toggleTheme = toggleTheme;
window.openModal = openModal;
window.closeModal = closeModal;
window.showNotification = showNotification;
window.showComingSoon = showComingSoon;