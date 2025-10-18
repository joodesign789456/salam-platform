// Main JavaScript for Admin Dashboard

// Global Variables
let sidebarOpen = false;
let currentTheme = 'light';

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const searchInput = document.querySelector('.search-box input');
const notificationBtn = document.querySelector('.notification-btn');
const profileDropdown = document.querySelector('.profile-dropdown');
const themeToggle = document.getElementById('themeToggle');

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadDashboardData();
    setupAnimations();

    // Track content scroll to style header
    const content = document.querySelector('.main-content');
    const header = document.querySelector('.admin-header');
    if (content && header) {
        const onScroll = () => {
            if (content.scrollTop > 4) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };
        content.addEventListener('scroll', onScroll);
        onScroll();
    }
});

// Initialize dashboard components
function initializeDashboard() {
    // Set initial sidebar state
    updateSidebarState();
    
    // Initialize tooltips
    initializeTooltips();
    
    // Setup search functionality
    setupSearch();
    setupEnhancedSearch();
    
    // Initialize notifications
    initializeNotifications();
    
    // Setup profile dropdown
    setupProfileDropdown();
    
    // Setup theme toggle
    setupThemeToggle();
    
    // Load user preferences
    loadUserPreferences();
}

// Setup event listeners
function setupEventListeners() {
    // Sidebar toggle
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    // Window resize
    window.addEventListener('resize', handleResize);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Click outside to close dropdowns
    document.addEventListener('click', handleClickOutside);
    
    // Navigation links
    setupNavigationLinks();
}

// Toggle sidebar
function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    updateSidebarState();
    saveUserPreferences();
}

// Update sidebar state
function updateSidebarState() {
    if (window.innerWidth <= 768) {
        // Mobile view
        if (sidebarOpen) {
            sidebar.classList.add('open');
            document.body.style.overflow = 'hidden';
        } else {
            sidebar.classList.remove('open');
            document.body.style.overflow = '';
        }
    } else {
        // Desktop view
        if (sidebarOpen) {
            sidebar.classList.add('collapsed');
        } else {
            sidebar.classList.remove('collapsed');
        }
    }
}

// Handle window resize
function handleResize() {
    updateSidebarState();
    
    // Close mobile sidebar on resize to desktop
    if (window.innerWidth > 768 && sidebarOpen) {
        sidebarOpen = false;
        updateSidebarState();
    }
}

// Handle keyboard shortcuts
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Escape to close sidebar on mobile
    if (e.key === 'Escape' && sidebarOpen && window.innerWidth <= 768) {
        sidebarOpen = false;
        updateSidebarState();
    }
    
    // Alt + S for sidebar toggle
    if (e.altKey && e.key === 's') {
        e.preventDefault();
        toggleSidebar();
    }
    
    // Alt + T for theme toggle
    if (e.altKey && e.key === 't') {
        e.preventDefault();
        toggleTheme();
    }
}

// Handle click outside
function handleClickOutside(e) {
    // Close mobile sidebar when clicking outside
    if (sidebarOpen && window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
            sidebarOpen = false;
            updateSidebarState();
        }
    }
}

// Setup navigation links
function setupNavigationLinks() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            
            // Add active class to clicked link
            this.parentElement.classList.add('active');
            
            // Close mobile sidebar after navigation
            if (window.innerWidth <= 768) {
                sidebarOpen = false;
                updateSidebarState();
            }
        });
    });
}

// Setup search functionality
function setupSearch() {
    if (searchInput) {
        let searchTimeout;
        
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (query.length > 2) {
                searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, 300);
            } else {
                clearSearchResults();
            }
        });
        
        // Search on Enter
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = this.value.trim();
                if (query) {
                    performSearch(query);
                }
            }
        });
    }
}

// Enhanced search: clear button + voice (if available)
function setupEnhancedSearch() {
    const input = document.getElementById('globalSearch');
    const clearBtn = document.getElementById('searchClear');
    const voiceBtn = document.getElementById('searchVoice');
    if (!input) return;

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            clearSearchResults();
            input.focus();
        });
    }

    if ('webkitSpeechRecognition' in window && voiceBtn) {
        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = 'ar-EG';
        recognition.continuous = false;
        recognition.interimResults = false;

        voiceBtn.addEventListener('click', () => {
            recognition.start();
        });

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            input.value = transcript;
            performSearch(transcript);
        };
    }
}

// Perform search
function performSearch(query) {
    console.log('Searching for:', query);
    // Implement search functionality here
    showSearchResults(query);
}

// Show search results
function showSearchResults(query) {
    // Create search results dropdown
    const searchBox = document.querySelector('.search-box');
    let resultsDropdown = document.querySelector('.search-results');
    
    if (!resultsDropdown) {
        resultsDropdown = document.createElement('div');
        resultsDropdown.className = 'search-results';
        searchBox.appendChild(resultsDropdown);
    }
    
    // Mock search results
    const results = [
        { title: 'المستخدمين', description: 'إدارة المستخدمين', icon: 'fas fa-users' },
        { title: 'الكورسات', description: 'إدارة الكورسات', icon: 'fas fa-book' },
        { title: 'الاختبارات', description: 'إدارة الاختبارات', icon: 'fas fa-question-circle' },
        { title: 'التقارير', description: 'عرض التقارير', icon: 'fas fa-chart-bar' }
    ];
    
    const filteredResults = results.filter(result => 
        result.title.includes(query) || result.description.includes(query)
    );
    
    resultsDropdown.innerHTML = filteredResults.map(result => `
        <div class="search-result-item">
            <i class="${result.icon}"></i>
            <div>
                <h4>${result.title}</h4>
                <p>${result.description}</p>
            </div>
        </div>
    `).join('');
    
    resultsDropdown.style.display = filteredResults.length > 0 ? 'block' : 'none';
}

// Clear search results
function clearSearchResults() {
    const resultsDropdown = document.querySelector('.search-results');
    if (resultsDropdown) {
        resultsDropdown.style.display = 'none';
    }
}

// Initialize notifications
function initializeNotifications() {
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showNotifications();
        });
    }
}

// Show notifications
function showNotifications() {
    // Create notifications dropdown
    let notificationsDropdown = document.querySelector('.notifications-dropdown');
    
    if (!notificationsDropdown) {
        notificationsDropdown = document.createElement('div');
        notificationsDropdown.className = 'notifications-dropdown';
        document.body.appendChild(notificationsDropdown);
    }
    
    // Mock notifications
    const notifications = [
        {
            id: 1,
            title: 'مستخدم جديد',
            message: 'سارة أحمد انضمت للنظام',
            time: 'منذ 5 دقائق',
            type: 'success',
            icon: 'fas fa-user-plus'
        },
        {
            id: 2,
            title: 'اختبار جديد',
            message: 'اختبار البرمجة أصبح متاحاً',
            time: 'منذ 15 دقيقة',
            type: 'info',
            icon: 'fas fa-question-circle'
        },
        {
            id: 3,
            title: 'تحديث النظام',
            message: 'تم تحديث النظام بنجاح',
            time: 'منذ ساعة',
            type: 'success',
            icon: 'fas fa-check-circle'
        }
    ];
    
    notificationsDropdown.innerHTML = `
        <div class="notifications-header">
            <h3>الإشعارات</h3>
            <button class="mark-all-read">تعيين الكل كمقروء</button>
        </div>
        <div class="notifications-list">
            ${notifications.map(notification => `
                <div class="notification-item ${notification.type}">
                    <i class="${notification.icon}"></i>
                    <div>
                        <h4>${notification.title}</h4>
                        <p>${notification.message}</p>
                        <span class="notification-time">${notification.time}</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    notificationsDropdown.style.display = 'block';
    
    // Position dropdown
    const rect = notificationBtn.getBoundingClientRect();
    notificationsDropdown.style.top = `${rect.bottom + 10}px`;
    notificationsDropdown.style.right = `${window.innerWidth - rect.right}px`;
}

// Setup profile dropdown
function setupProfileDropdown() {
    if (profileDropdown) {
        profileDropdown.addEventListener('click', function() {
            showProfileDropdown();
        });
    }
}

// Show profile dropdown
function showProfileDropdown() {
    let profileDropdownMenu = document.querySelector('.profile-dropdown-menu');
    
    if (!profileDropdownMenu) {
        profileDropdownMenu = document.createElement('div');
        profileDropdownMenu.className = 'profile-dropdown-menu';
        document.body.appendChild(profileDropdownMenu);
    }
    
    profileDropdownMenu.innerHTML = `
        <div class="profile-menu-item">
            <i class="fas fa-user"></i>
            <span>الملف الشخصي</span>
        </div>
        <div class="profile-menu-item">
            <i class="fas fa-cog"></i>
            <span>الإعدادات</span>
        </div>
        <div class="profile-menu-item">
            <i class="fas fa-moon"></i>
            <span>الوضع المظلم</span>
        </div>
        <div class="profile-menu-divider"></div>
        <div class="profile-menu-item logout">
            <i class="fas fa-sign-out-alt"></i>
            <span>تسجيل الخروج</span>
        </div>
    `;
    
    profileDropdownMenu.style.display = 'block';
    
    // Position dropdown
    const rect = profileDropdown.getBoundingClientRect();
    profileDropdownMenu.style.top = `${rect.bottom + 10}px`;
    profileDropdownMenu.style.right = `${window.innerWidth - rect.right}px`;
}

// Load dashboard data
function loadDashboardData() {
    // Simulate loading data
    showLoadingState();
    
    setTimeout(() => {
        updateStats();
        updateRecentActivity();
        updateSystemStatus();
        hideLoadingState();
    }, 1000);
}

// Show loading state
function showLoadingState() {
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.classList.add('loading');
    });
}

// Hide loading state
function hideLoadingState() {
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.classList.remove('loading');
    });
}

// Update stats
function updateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const finalValue = stat.textContent;
        const numericValue = parseInt(finalValue.replace(/[^\d]/g, ''));
        
        if (numericValue) {
            animateNumber(stat, 0, numericValue, 1000);
        }
    });
}

// Animate number
function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    const suffix = element.textContent.replace(/[\d,]/g, '');
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current.toLocaleString() + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Update recent activity
function updateRecentActivity() {
    // This would typically fetch real data from an API
    console.log('Updating recent activity...');
}

// Update system status
function updateSystemStatus() {
    // This would typically check real system status
    console.log('Updating system status...');
}

// Setup animations
function setupAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.stat-card, .action-btn, .activity-item, .status-item');
    animatedElements.forEach(el => observer.observe(el));
}

// Initialize tooltips
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

// Show tooltip
function showTooltip(e) {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = e.target.getAttribute('data-tooltip');
    document.body.appendChild(tooltip);
    
    const rect = e.target.getBoundingClientRect();
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
}

// Hide tooltip
function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Load user preferences
function loadUserPreferences() {
    const preferences = localStorage.getItem('adminDashboardPreferences');
    if (preferences) {
        const prefs = JSON.parse(preferences);
        sidebarOpen = prefs.sidebarOpen || false;
        currentTheme = prefs.theme || 'light';
        
        updateSidebarState();
        applyTheme(currentTheme);
    }
}

// Save user preferences
function saveUserPreferences() {
    const preferences = {
        sidebarOpen: sidebarOpen,
        theme: currentTheme
    };
    localStorage.setItem('adminDashboardPreferences', JSON.stringify(preferences));
}

// Setup theme toggle
function setupThemeToggle() {
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Toggle theme
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme);
    
    // Show notification
    const message = currentTheme === 'dark' ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع النهاري';
    showThemeNotification(message);
}

// Apply theme
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    currentTheme = theme;
    saveUserPreferences();
}

// Show theme notification
function showThemeNotification(message) {
    const notification = document.createElement('div');
    notification.className = `notification notification-info theme-notification`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${currentTheme === 'dark' ? 'moon' : 'sun'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Export functions for use in other modules
window.AdminDashboard = {
    toggleSidebar,
    updateSidebarState,
    performSearch,
    showNotifications,
    showProfileDropdown,
    loadDashboardData,
    applyTheme,
    toggleTheme
};
