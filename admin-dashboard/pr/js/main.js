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

function toggleMobileMenu() {
    mobileMenuOpen = !mobileMenuOpen;
    sidebar.classList.toggle('mobile-open', mobileMenuOpen);
    sidebar.classList.toggle('active', mobileMenuOpen);
    
    // إضافة/إزالة التعتيم
    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.classList.toggle('active', mobileMenuOpen);
    }
    
    if (mobileMenuOpen) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

function closeMobileMenu() {
    mobileMenuOpen = false;
    sidebar.classList.remove('mobile-open');
    sidebar.classList.remove('active');
    
    // إزالة التعتيم
    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
    
    document.body.style.overflow = '';
}

// === Charts Initialization ===
function initializeCharts() {
    // Initialize charts when Chart.js is loaded
    if (typeof Chart !== 'undefined') {
        initializeDashboardCharts();
    } else {
        // Wait for Chart.js to load
        setTimeout(initializeCharts, 100);
    }
}

function initializeDashboardCharts() {
    // Dashboard charts will be initialized here
    console.log('📊 Charts initialized');
}

// === Modals Management ===
function initializeModals() {
    // Initialize modal functionality
    console.log('🔧 Modals initialized');
}

function openModal(modalType) {
    // Handle general modals
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    if (modalOverlay && modalTitle && modalBody) {
        // Set modal content based on type
        const modalContent = getModalContent(modalType);
        modalTitle.textContent = modalContent.title;
        modalBody.innerHTML = modalContent.body;
        
        // Show modal
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Add animation
        modalOverlay.style.animation = 'fadeIn 0.3s ease-out';
    }
}

function closeModal(modalType) {
    // Close general modal
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function getModalContent(modalType) {
    const modalContents = {
        'add-course': {
            title: 'إضافة كورس جديد',
            body: '<p>محتوى إضافة كورس جديد</p>'
        },
        'create-test': {
            title: 'إنشاء اختبار جديد',
            body: '<p>محتوى إنشاء اختبار جديد</p>'
        },
        'add-user': {
            title: 'إضافة مستخدم جديد',
            body: '<p>محتوى إضافة مستخدم جديد</p>'
        }
    };
    
    return modalContents[modalType] || {
        title: 'نافذة جديدة',
        body: '<p>محتوى النافذة</p>'
    };
}

// === Notifications Management ===
function initializeNotifications() {
    // Initialize notification system
    console.log('🔔 Notifications initialized');
    
    // Test notification system
    setTimeout(() => {
        if (window.createCustomNotification) {
            console.log('✅ Custom notification system is ready');
        } else {
            console.log('❌ Custom notification system not found');
        }
    }, 1000);
}

function showNotification(message, type = 'info') {
    // تم تعطيل النظام القديم - استخدام النظام الجديد فقط
    console.log('⚠️ النظام القديم للإشعارات تم تعطيله. استخدم showSuccessMessage, showErrorMessage, إلخ');
    return;
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// === Real-time Updates ===
function startRealTimeUpdates() {
    // Update dashboard data every 30 seconds
    setInterval(updateDashboardData, 30000);
    
    // Update system status every 10 seconds
    setInterval(updateSystemStatus, 10000);
}

function updateDashboardData() {
    // Update dashboard metrics
    console.log('📊 Updating dashboard data...');
}

function updateSystemStatus() {
    // Update system status indicators
    console.log('⚡ Updating system status...');
}

// === Animations ===
function initializeAnimations() {
    // Initialize page animations
    animateOnScroll();
    initializeHoverEffects();
}

function animateOnScroll() {
    // Animate elements on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    });
    
    // Observe elements
    document.querySelectorAll('.card, .metric-card').forEach(el => {
        observer.observe(el);
    });
}

function initializeHoverEffects() {
    // Initialize hover effects
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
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