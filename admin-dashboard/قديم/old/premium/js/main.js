// Premium Admin Dashboard - Main JavaScript

// Global Variables
let sidebarOpen = false;
let currentTheme = 'dark';
let isFullscreen = false;

// Theme Toggle Function
function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    updateThemeIcon();
    saveUserPreferences();
}

// Apply theme to the document
function applyTheme(theme) {
    const body = document.body;
    const html = document.documentElement;
    
    if (theme === 'light') {
        body.classList.remove('dark');
        html.setAttribute('data-theme', 'light');
    } else {
        body.classList.add('dark');
        html.setAttribute('data-theme', 'dark');
    }
    
    currentTheme = theme;
}

// Update theme icon
function updateThemeIcon() {
    const themeIcon = document.getElementById('themeIconHeader');
    if (themeIcon) {
        if (currentTheme === 'dark') {
            themeIcon.className = 'fas fa-sun';
        } else {
            themeIcon.className = 'fas fa-moon';
        }
    }
}

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadDashboardData();
    setupAnimations();
    setupCharts();
    setupScrollEffects();
    loadUserPreferences();
});

// Initialize dashboard components
function initializeDashboard() {
    // Apply dark theme by default
    applyTheme('dark');
    
    // Set initial sidebar state
    updateSidebarState();
    
    // Initialize search functionality
    setupSearch();
    setupEnhancedSearch();
    
    // Setup theme toggle
    setupThemeToggle();
    
    // Setup fullscreen toggle
    setupFullscreenToggle();
    
    // Initialize tooltips
    initializeTooltips();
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
    
    // Scroll effects
    window.addEventListener('scroll', handleScroll);
}

// Toggle sidebar
function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    updateSidebarState();
    saveUserPreferences();
    
    // Add animation class
    sidebar.classList.add(sidebarOpen ? 'animate-in' : 'animate-out');
    setTimeout(() => {
        sidebar.classList.remove('animate-in', 'animate-out');
    }, 300);
}

// Update sidebar state
function updateSidebarState() {
    if (window.innerWidth <= 1024) {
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
    if (window.innerWidth > 1024 && sidebarOpen) {
        sidebarOpen = false;
        updateSidebarState();
    }
    
    // Update charts on resize
    if (window.chartsManager) {
        window.chartsManager.resizeCharts();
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
    if (e.key === 'Escape' && sidebarOpen && window.innerWidth <= 1024) {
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
    
    // F11 for fullscreen
    if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
    }
}

// Handle click outside
function handleClickOutside(e) {
    // Close mobile sidebar when clicking outside
    if (sidebarOpen && window.innerWidth <= 1024) {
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
            if (window.innerWidth <= 1024) {
                sidebarOpen = false;
                updateSidebarState();
            }
            
            // Add ripple effect
            addRippleEffect(this, e);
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
        
        // Focus effects
        searchInput.addEventListener('focus', function() {
            searchResults.classList.add('show');
        });
    }
}

// Enhanced search: clear button + voice (if available)
function setupEnhancedSearch() {
    const clearBtn = document.getElementById('searchClear');
    const voiceBtn = document.getElementById('searchVoice');
    
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchResults();
            searchInput.focus();
        });
    }

    if ('webkitSpeechRecognition' in window && voiceBtn) {
        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = 'ar-EG';
        recognition.continuous = false;
        recognition.interimResults = false;

        voiceBtn.addEventListener('click', () => {
            recognition.start();
            voiceBtn.style.background = 'var(--error-500)';
            voiceBtn.style.color = 'white';
        });

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            searchInput.value = transcript;
            performSearch(transcript);
            voiceBtn.style.background = '';
            voiceBtn.style.color = '';
        };
        
        recognition.onerror = () => {
            voiceBtn.style.background = '';
            voiceBtn.style.color = '';
        };
    }
}

// Perform search
function performSearch(query) {
    console.log('Searching for:', query);
    showSearchResults(query);
}

// Show search results
function showSearchResults(query) {
    // Mock search results
    const results = [
        { title: 'المستخدمين', description: 'إدارة المستخدمين', icon: 'fas fa-users', url: '#' },
        { title: 'الكورسات', description: 'إدارة الكورسات', icon: 'fas fa-book', url: '#' },
        { title: 'الاختبارات', description: 'إدارة الاختبارات', icon: 'fas fa-question-circle', url: '#' },
        { title: 'التقارير', description: 'عرض التقارير', icon: 'fas fa-chart-bar', url: '#' },
        { title: 'الإعدادات', description: 'إعدادات النظام', icon: 'fas fa-cog', url: '#' },
        { title: 'الأمان', description: 'إعدادات الأمان', icon: 'fas fa-shield-alt', url: '#' }
    ];
    
    const filteredResults = results.filter(result => 
        result.title.includes(query) || result.description.includes(query)
    );
    
    searchResults.innerHTML = filteredResults.map(result => `
        <div class="search-result-item" onclick="window.location.href='${result.url}'">
            <i class="${result.icon}"></i>
            <div>
                <h4>${result.title}</h4>
                <p>${result.description}</p>
            </div>
        </div>
    `).join('');
    
    searchResults.classList.add('show');
}

// Clear search results
function clearSearchResults() {
    searchResults.classList.remove('show');
}


// Setup theme toggle
function setupThemeToggle() {
    // Theme toggle functionality can be added here if needed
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
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('dark-mode', theme === 'dark');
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

// Setup fullscreen toggle
function setupFullscreenToggle() {
    if (fullscreenToggle) {
        fullscreenToggle.addEventListener('click', toggleFullscreen);
    }
}

// Toggle fullscreen
function toggleFullscreen() {
    if (!isFullscreen) {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
            document.documentElement.webkitRequestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) {
            document.documentElement.msRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

// Handle fullscreen change
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
document.addEventListener('msfullscreenchange', handleFullscreenChange);

function handleFullscreenChange() {
    isFullscreen = !isFullscreen;
    const icon = fullscreenToggle.querySelector('i');
    icon.className = isFullscreen ? 'fas fa-compress' : 'fas fa-expand';
}

// Setup scroll effects
function setupScrollEffects() {
    const content = document.querySelector('.main-content');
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
}

// Handle scroll
function handleScroll() {
    // Parallax effect for background orbs
    const orbs = document.querySelectorAll('.gradient-orb');
    const scrolled = window.pageYOffset;
    
    orbs.forEach((orb, index) => {
        const speed = 0.5 + (index * 0.1);
        orb.style.transform = `translateY(${scrolled * speed}px)`;
    });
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
    console.log('Updating recent activity...');
}

// Update system status
function updateSystemStatus() {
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
    const animatedElements = document.querySelectorAll('.stat-card, .action-card, .activity-item, .status-card, .chart-card');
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

// Add ripple effect
function addRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Load user preferences
function loadUserPreferences() {
    const preferences = localStorage.getItem('premiumDashboardPreferences');
    if (preferences) {
        const prefs = JSON.parse(preferences);
        sidebarOpen = prefs.sidebarOpen || false;
        currentTheme = prefs.theme || 'dark';
        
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
    localStorage.setItem('premiumDashboardPreferences', JSON.stringify(preferences));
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
window.PremiumDashboard = {
    toggleSidebar,
    updateSidebarState,
    performSearch,
    showSearchResults,
    clearSearchResults,
    toggleTheme,
    applyTheme,
    toggleFullscreen,
    loadDashboardData,
    updateStats,
    animateNumber,
    addRippleEffect
};
