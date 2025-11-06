// Premium Admin Dashboard - Dashboard Specific JavaScript

// === Dashboard Data ===
const dashboardData = {
    statistics: {
        totalUsers: 1234,
        activeCourses: 45,
        completedTests: 2456,
        certificatesAwarded: 1089
    },
    recentActivity: [
        {
            id: 1,
            type: 'user_joined',
            title: 'مستخدم جديد انضم',
            description: 'أحمد محمد سجل في المنصة',
            time: 'منذ 5 دقائق',
            icon: 'fas fa-user-plus'
        },
        {
            id: 2,
            type: 'course_added',
            title: 'كورس جديد تم إضافته',
            description: 'كورس "البرمجة المتقدمة" أصبح متاحاً',
            time: 'منذ ساعة',
            icon: 'fas fa-graduation-cap'
        },
        {
            id: 3,
            type: 'certificate_awarded',
            title: 'شهادة جديدة تم منحها',
            description: 'فاطمة أحمد حصلت على شهادة الرياضيات',
            time: 'منذ ساعتين',
            icon: 'fas fa-certificate'
        }
    ],
    quickActions: [
        {
            id: 'addCourse',
            title: 'إضافة كورس',
            description: 'إنشاء كورس تعليمي جديد',
            icon: 'fas fa-plus-circle',
            color: 'primary'
        },
        {
            id: 'createTest',
            title: 'إنشاء اختبار',
            description: 'إضافة اختبار جديد للمنصة',
            icon: 'fas fa-clipboard-list',
            color: 'secondary'
        },
        {
            id: 'addUser',
            title: 'إضافة مستخدم',
            description: 'تسجيل مستخدم جديد',
            icon: 'fas fa-user-plus',
            color: 'accent'
        },
        {
            id: 'createCertificate',
            title: 'إنشاء شهادة',
            description: 'تصميم شهادة جديدة',
            icon: 'fas fa-certificate',
            color: 'warning'
        },
        {
            id: 'systemBackup',
            title: 'نسخ احتياطي',
            description: 'إنشاء نسخة احتياطية',
            icon: 'fas fa-database',
            color: 'error'
        },
        {
            id: 'analytics',
            title: 'تحليل البيانات',
            description: 'عرض التقارير والإحصائيات',
            icon: 'fas fa-chart-bar',
            color: 'info'
        }
    ]
};

// === Initialize Dashboard ===
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboardComponents();
    loadDashboardData();
    setupDashboardEventListeners();
    startDashboardAnimations();
    
    // Initialize notifications
    console.log('🔔 Initializing notification system...');
    setTimeout(() => {
        console.log('✅ Notification system ready');
    }, 500);
});

// === Dashboard Components Initialization ===
function initializeDashboardComponents() {
    console.log('🎯 Initializing Dashboard Components...');
    
    // Initialize statistics cards
    initializeStatisticsCards();
    
    // Initialize quick actions
    initializeQuickActions();
    
    // Initialize activity feed
    initializeActivityFeed();
    
    // Initialize charts
    // initializeDashboardCharts(); // <-- تم إيقاف السطر ده (يتم الرسم عبر charts.js)
    
    console.log('✅ Dashboard Components initialized');
}

// === Statistics Cards ===
function initializeStatisticsCards() {
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach((card, index) => {
        // Add animation delay
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate-fade-in');
        
        // إزالة التأثيرات المفرطة على الكروت
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// === Quick Actions ===
function initializeQuickActions() {
    const quickActionCards = document.querySelectorAll('.quick-action-card');
    
    quickActionCards.forEach((card, index) => {
        // Add animation delay
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate-fade-in');
        
        // إزالة التأثيرات المفرطة على أزرار الإجراءات السريعة
        card.addEventListener('click', function() {
            // تأثير بسيط فقط
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 100);
        });
    });
}

// === Activity Feed ===
function initializeActivityFeed() {
    const activityItems = document.querySelectorAll('.activity-item');
    
    activityItems.forEach((item, index) => {
        // Add animation delay
        item.style.animationDelay = `${index * 0.1}s`;
        item.classList.add('animate-slide-in-right');
        
        // تأثيرات hover بسيطة
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(-2px)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });
}

// === Dashboard Charts ===
function initializeDashboardCharts() {
    // Users Growth Chart
    initializeUsersChart();
    
    // Courses Distribution Chart
    initializeCoursesChart();
}

function initializeUsersChart() {
    const ctx = document.getElementById('usersChart');
    if (!ctx) return;
    
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
            datasets: [{
                label: 'المستخدمين الجدد',
                data: [120, 190, 300, 500, 200, 300],
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

function initializeCoursesChart() {
    const ctx = document.getElementById('coursesChart');
    if (!ctx) return;
    
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['البرمجة', 'التصميم', 'التسويق', 'الأعمال', 'اللغات'],
            datasets: [{
                data: [30, 25, 20, 15, 10],
                backgroundColor: [
                    'rgb(99, 102, 241)',
                    'rgb(16, 185, 129)',
                    'rgb(168, 85, 247)',
                    'rgb(245, 158, 11)',
                    'rgb(244, 63, 94)'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        padding: 20
                    }
                }
            }
        }
    });
}

// === Load Dashboard Data ===
function loadDashboardData() {
    console.log('📊 Loading Dashboard Data...');
    
    // Update statistics
    updateStatisticsDisplay();
    
    // Update activity feed
    updateActivityFeed();
    
    // Update quick actions
    updateQuickActions();
    
    console.log('✅ Dashboard Data loaded');
}

function updateStatisticsDisplay() {
    const stats = dashboardData.statistics;
    
    // Update total users
    animateNumber('stat-number', stats.totalUsers, 1000);
    
    // Update other statistics
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 4) {
        statNumbers[0].textContent = stats.totalUsers.toLocaleString();
        statNumbers[1].textContent = stats.activeCourses;
        statNumbers[2].textContent = stats.completedTests.toLocaleString();
        statNumbers[3].textContent = stats.certificatesAwarded.toLocaleString();
    }
}

function updateActivityFeed() {
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;
    
    // Clear existing items
    activityList.innerHTML = '';
    
    // Add new items
    dashboardData.recentActivity.forEach((activity, index) => {
        const activityItem = createActivityItem(activity, index);
        activityList.appendChild(activityItem);
    });
}

function createActivityItem(activity, index) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.style.animationDelay = `${index * 0.1}s`;
    item.innerHTML = `
        <div class="activity-icon">
            <i class="${activity.icon}"></i>
        </div>
        <div class="activity-content">
            <h4>${activity.title}</h4>
            <p>${activity.description}</p>
            <span class="activity-time">${activity.time}</span>
        </div>
    `;
    
    // تأثيرات hover بسيطة
    item.addEventListener('mouseenter', function() {
        this.style.transform = 'translateX(-2px)';
    });
    
    item.addEventListener('mouseleave', function() {
        this.style.transform = 'translateX(0)';
    });
    
    return item;
}

function updateQuickActions() {
    const quickActionsGrid = document.querySelector('.quick-actions-grid');
    if (!quickActionsGrid) return;
    
    // Only update if grid is empty or needs refresh
    if (quickActionsGrid.children.length === 0) {
        // Add new items
        dashboardData.quickActions.forEach((action, index) => {
            const actionCard = createQuickActionCard(action, index);
            quickActionsGrid.appendChild(actionCard);
        });
    }
}

function createQuickActionCard(action, index) {
    const card = document.createElement('div');
    card.className = 'quick-action-card';
    card.style.animationDelay = `${index * 0.1}s`;
    card.onclick = () => openModal(action.id);
    
    card.innerHTML = `
        <div class="action-icon">
            <i class="${action.icon}"></i>
        </div>
        <h3>${action.title}</h3>
        <p>${action.description}</p>
    `;
    
    // تأثيرات hover بسيطة
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
    
    return card;
}

// === Dashboard Event Listeners ===
function setupDashboardEventListeners() {
    // Refresh button
    const refreshBtn = document.querySelector('.control-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshDashboard);
    }
    
    // Real-time updates
    setupRealTimeUpdates();
    
    // Keyboard shortcuts
    setupDashboardKeyboardShortcuts();
}

function refreshDashboard() {
    console.log('🔄 Refreshing Dashboard...');
    
    // Get the refresh button and its icon
    const refreshBtn = document.querySelector('.tool-btn[title="إعادة تعيين"]');
    const icon = refreshBtn?.querySelector('i');
    
    if (refreshBtn && icon) {
        // Add spinning animation
        icon.style.transition = 'transform 0.3s ease';
        icon.style.transform = 'rotate(360deg)';
        
        // Reset rotation after animation
        setTimeout(() => {
            icon.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    // Show loading state
    showLoadingState();
    
    // Simulate API call with real data refresh
    setTimeout(() => {
        loadDashboardData();
        hideLoadingState();
        showNotification('تم تحديث البيانات بنجاح', 'success');
        
        // Add a subtle pulse effect to the refresh button
        if (refreshBtn) {
            refreshBtn.style.transform = 'scale(1.1)';
            refreshBtn.style.boxShadow = '0 0 20px rgba(37, 99, 235, 0.5)';
            
            setTimeout(() => {
                refreshBtn.style.transform = 'scale(1)';
                refreshBtn.style.boxShadow = '';
            }, 200);
        }
    }, 1000);
}

function showLoadingState() {
    // Only add loading state to stat cards, not quick action cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.classList.add('loading');
    });
    
    // Add a subtle loading effect to the refresh button
    const refreshBtn = document.querySelector('.tool-btn[title="إعادة تعيين"]');
    if (refreshBtn) {
        refreshBtn.classList.add('loading');
    }
}

function hideLoadingState() {
    // Remove loading state from stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.classList.remove('loading');
    });
    
    // Remove loading state from refresh button
    const refreshBtn = document.querySelector('.tool-btn[title="إعادة تعيين"]');
    if (refreshBtn) {
        refreshBtn.classList.remove('loading');
    }
}

// === Real-time Updates ===
function setupRealTimeUpdates() {
    // Update statistics every 5 minutes
    setInterval(updateStatistics, 300000);
    
    // Update activity feed every 2 minutes
    setInterval(updateActivityFeed, 120000);
    
    // Update charts every 10 minutes
    setInterval(updateCharts, 600000);
}

function updateStatistics() {
    // Simulate data update
    const stats = dashboardData.statistics;
    
    // Add some random variation
    stats.totalUsers += Math.floor(Math.random() * 5);
    stats.completedTests += Math.floor(Math.random() * 10);
    stats.certificatesAwarded += Math.floor(Math.random() * 3);
    
    updateStatisticsDisplay();
}

function updateCharts() {
    console.log('📈 Updating Charts...');
    // This would typically update chart data
}

// === Dashboard Animations ===
function startDashboardAnimations() {
    // Animate statistics on load
    animateStatisticsCards();
    
    // Animate quick actions
    animateQuickActions();
    
    // Animate activity feed
    animateActivityFeed();
}

function animateStatisticsCards() {
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('animate-scale-in');
        }, index * 100);
    });
}

function animateQuickActions() {
    const quickActionCards = document.querySelectorAll('.quick-action-card');
    
    quickActionCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('animate-slide-in-up');
        }, index * 100);
    });
}

function animateActivityFeed() {
    const activityItems = document.querySelectorAll('.activity-item');
    
    activityItems.forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('animate-slide-in-right');
        }, index * 100);
    });
}

// === Utility Functions ===
function animateNumber(elementId, targetNumber, duration = 1000) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startNumber = 0;
    const increment = targetNumber / (duration / 16);
    let currentNumber = startNumber;
    
    const timer = setInterval(() => {
        currentNumber += increment;
        if (currentNumber >= targetNumber) {
            currentNumber = targetNumber;
            clearInterval(timer);
        }
        element.textContent = Math.floor(currentNumber).toLocaleString();
    }, 16);
}

function setupDashboardKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + R to refresh dashboard
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            refreshDashboard();
        }
        
        // Ctrl/Cmd + 1-6 for quick actions
        if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '6') {
            e.preventDefault();
            const actionIndex = parseInt(e.key) - 1;
            if (dashboardData.quickActions[actionIndex]) {
                openModal(dashboardData.quickActions[actionIndex].id);
            }
        }
    });
}

// === Custom Notification System ===
function showNotification(message, type = 'info') {
    createCustomNotification(message, type);
}

function createCustomNotification(message, type = 'info') {
    // Remove any existing notifications
    removeAllNotifications();

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `custom-notification ${type}`;
    
    // Get icon based on type
    const iconClass = getNotificationIcon(type);
    
    notification.innerHTML = `
        <div class="notification-icon ${type}">
            <i class="${iconClass}"></i>
        </div>
        <div class="notification-content">
            ${message}
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    // Ensure notification is positioned correctly
    notification.style.position = 'fixed';
    notification.style.top = '30px';
    notification.style.right = '30px';
    notification.style.zIndex = '10001';

    // Add to body
    document.body.appendChild(notification);

    // Show notification with animation
    setTimeout(() => {
        notification.classList.add('show', 'slide-in');
    }, 10);

    // Auto remove after duration
    const duration = type === 'error' ? 6000 : type === 'success' ? 4000 : 5000;
    setTimeout(() => {
        removeNotification(notification);
    }, duration);

    return notification;
}

function getNotificationIcon(type) {
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    return icons[type] || 'fas fa-info-circle';
}

function removeNotification(notification) {
    if (notification && notification.parentNode) {
        notification.classList.add('slide-out');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }
}

function removeAllNotifications() {
    const notifications = document.querySelectorAll('.custom-notification');
    notifications.forEach(notification => {
        removeNotification(notification);
    });
}

// === Test Notifications ===
function testNotifications() {
    console.log('🧪 Testing notification system...');
    
    // Test success notification
    setTimeout(() => {
        showNotification('تم اختبار إشعار النجاح!', 'success');
    }, 1000);
    
    // Test error notification
    setTimeout(() => {
        showNotification('تم اختبار إشعار الخطأ!', 'error');
    }, 2000);
    
    // Test warning notification
    setTimeout(() => {
        showNotification('تم اختبار إشعار التحذير!', 'warning');
    }, 3000);
    
    // Test info notification
    setTimeout(() => {
        showNotification('تم اختبار إشعار المعلومات!', 'info');
    }, 4000);
}

// === Course Modal Functions ===
function openCourseModal() {
    if (window.courseCreator) {
        window.courseCreator.showCreateCourseModal();
    } else {
        console.error('Course Creator not initialized');
        showNotification('خطأ في تحميل نظام إدارة الكورسات', 'error');
    }
}

// === Export Functions ===
function exportData() {
    showNotification('جاري تحضير البيانات للتصدير...', 'info');
    
    // Simulate export process
    setTimeout(() => {
        // Create a simple CSV export
        const data = [
            ['المستخدمين', 'الكورسات', 'الاختبارات', 'الشهادات'],
            ['1,234', '45', '2,456', '1,089']
        ];
        
        const csvContent = data.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', 'dashboard-data.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('تم تصدير البيانات بنجاح!', 'success');
    }, 1500);
}

// === Export Functions ===
window.refreshDashboard = refreshDashboard;
window.animateNumber = animateNumber;
window.showNotification = showNotification;
window.createCustomNotification = createCustomNotification;
window.testNotifications = testNotifications;
window.openCourseModal = openCourseModal;
window.exportData = exportData;

// === Enhanced Header Functions ===
function showNotifications() {
    showNotification('لا توجد إشعارات جديدة', 'info');
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('userDropdown');
    const userProfile = document.querySelector('.user-profile');
    
    if (dropdown && userProfile && !userProfile.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Search functionality
function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            const searchValue = searchInput.value;
            if (searchValue.trim()) {
                performSearch(searchValue);
            }
        });
    }
}

function performSearch(query) {
    if (!query.trim()) return;
    
    showNotification(`البحث عن: ${query}`, 'info');
    // Here you can add actual search functionality
    console.log('Searching for:', query);
}

// Initialize enhanced header
document.addEventListener('DOMContentLoaded', function() {
    setupSearch();
    setupMobileSidebar();
});

// === Mobile Sidebar Functions ===
function setupMobileSidebar() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebar');
    let sidebarOpen = false;
    
    if (mobileMenuToggle && sidebar) {
        // Toggle sidebar
        mobileMenuToggle.addEventListener('click', function() {
            sidebarOpen = !sidebarOpen;
            if (sidebarOpen) {
                sidebar.classList.add('mobile-open');
                document.body.style.overflow = 'hidden';
                mobileMenuToggle.setAttribute('aria-expanded', 'true');
            } else {
                sidebar.classList.remove('mobile-open');
                document.body.style.overflow = 'auto';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Close sidebar when pressing escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && sidebarOpen) {
                sidebarOpen = false;
                sidebar.classList.remove('mobile-open');
                document.body.style.overflow = 'auto';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (sidebarOpen &&
                !sidebar.contains(e.target) &&
                !mobileMenuToggle.contains(e.target)) {
                sidebarOpen = false;
                sidebar.classList.remove('mobile-open');
                document.body.style.overflow = 'auto';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Close sidebar when resizing to desktop
        window.addEventListener('resize', function() {
            if (window.innerWidth >= 1025) {
                sidebar.classList.remove('mobile-open');
                sidebarOpen = false;
                document.body.style.overflow = 'auto';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Close sidebar when clicking on navigation links
        sidebar.addEventListener('click', function(e) {
            const anchor = e.target.closest('a');
            if (anchor && window.innerWidth < 1025) {
                // Only close sidebar for mobile, but allow navigation to proceed
                sidebarOpen = false;
                sidebar.classList.remove('mobile-open');
                document.body.style.overflow = 'auto';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
                
                // Don't prevent default behavior - allow navigation to work
                // The navigation will happen naturally after sidebar closes
            }
        });
    }
}

function toggleMobileSidebar() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.click();
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    
    if (sidebar && mobileMenuToggle) {
        sidebar.classList.remove('mobile-open');
        document.body.style.overflow = 'auto';
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }
}

// Make functions globally available
window.toggleMobileSidebar = toggleMobileSidebar;
window.closeMobileSidebar = closeMobileSidebar;

