// Premium Admin Dashboard - Dashboard Manager

class PremiumDashboardManager {
    constructor() {
        this.data = {
            stats: {},
            activities: [],
            systemStatus: {},
            notifications: [],
            charts: {}
        };
        this.refreshInterval = null;
        this.isLoading = false;
        this.init();
    }

    init() {
        this.setupQuickActions();
        this.setupStatsCards();
        this.setupActivityFeed();
        this.setupSystemStatus();
        this.setupCharts();
        this.startAutoRefresh();
        this.setupRealTimeUpdates();
    }

    // === Quick Actions ===
    setupQuickActions() {
        const actionButtons = document.querySelectorAll('.action-card');
        
        actionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const action = button.querySelector('h4').textContent;
                this.handleQuickAction(action, button);
            });
        });

        // Create Quiz Button
        const createQuizBtn = document.getElementById('createQuizBtn');
        const createQuizBtnCard = document.getElementById('createQuizBtnCard');
        
        if (createQuizBtn) {
            createQuizBtn.addEventListener('click', () => this.showCreateQuizModal());
        }
        
        if (createQuizBtnCard) {
            createQuizBtnCard.addEventListener('click', () => this.showCreateQuizModal());
        }
    }

    handleQuickAction(action, button) {
        // Add loading state
        button.classList.add('loading');
        button.style.pointerEvents = 'none';

        // Simulate action processing
        setTimeout(() => {
            button.classList.remove('loading');
            button.style.pointerEvents = '';
            
            // Show success message
            this.showNotification(`${action} تم بنجاح`, 'success');
            
            // Add to activity feed
            this.addActivity({
                type: 'action',
                icon: 'fas fa-check-circle',
                title: action,
                description: `تم تنفيذ ${action} بنجاح`,
                time: new Date(),
                status: 'completed'
            });

            // Add ripple effect
            if (window.animationManager) {
                window.animationManager.createRippleEffect(button, {
                    clientX: button.offsetLeft + button.offsetWidth / 2,
                    clientY: button.offsetTop + button.offsetHeight / 2
                });
            }
        }, 1500);
    }

    // === Stats Cards ===
    setupStatsCards() {
        const statCards = document.querySelectorAll('.stat-card.premium');
        
        statCards.forEach(card => {
            // Add click handler for detailed view
            card.addEventListener('click', () => {
                const statType = card.querySelector('.stat-label').textContent;
                this.showStatDetails(statType);
            });

            // Add hover effects
            card.addEventListener('mouseenter', () => {
                this.animateCardHover(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                this.animateCardHover(card, false);
            });
        });
    }

    animateCardHover(card, isHovering) {
        if (isHovering) {
            card.style.transform = 'translateY(-8px) scale(1.02)';
            card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
        } else {
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = '';
        }
    }

    showStatDetails(statType) {
        const modal = this.createModal(`تفاصيل ${statType}`, this.getStatDetailsContent(statType));
        document.body.appendChild(modal);
        this.showModal(modal);
    }

    getStatDetailsContent(statType) {
        const details = {
            'إجمالي المستخدمين': {
                chart: this.createUserChart(),
                description: 'إحصائيات مفصلة عن المستخدمين المسجلين في النظام',
                metrics: [
                    { label: 'مستخدمين نشطين', value: '1,156', change: '+8%' },
                    { label: 'مستخدمين جدد هذا الشهر', value: '78', change: '+12%' },
                    { label: 'معدل النمو', value: '15%', change: '+3%' }
                ]
            },
            'الكورسات النشطة': {
                chart: this.createCourseChart(),
                description: 'تفاصيل الكورسات المتاحة والمكتملة',
                metrics: [
                    { label: 'كورسات مكتملة', value: '67', change: '+5' },
                    { label: 'كورسات قيد التطوير', value: '22', change: '+3' },
                    { label: 'معدل الإكمال', value: '89%', change: '+2%' }
                ]
            },
            'الشهادات الممنوحة': {
                chart: this.createCertificateChart(),
                description: 'إحصائيات الشهادات الممنوحة للطلاب',
                metrics: [
                    { label: 'شهادات هذا الشهر', value: '45', change: '+23' },
                    { label: 'شهادات مكتملة', value: '456', change: '+15%' },
                    { label: 'معدل النجاح', value: '94%', change: '+1%' }
                ]
            },
            'معدل الرضا': {
                chart: this.createSatisfactionChart(),
                description: 'تقييمات الطلاب ودرجة الرضا',
                metrics: [
                    { label: 'تقييمات هذا الشهر', value: '234', change: '+18' },
                    { label: 'معدل التقييم', value: '4.8/5', change: '+0.2' },
                    { label: 'معدل الرضا', value: '94%', change: '+2%' }
                ]
            }
        };

        const detail = details[statType] || { chart: '', description: 'لا توجد تفاصيل متاحة', metrics: [] };
        
        return `
            <div class="stat-details">
                <div class="stat-description">
                    <p>${detail.description}</p>
                </div>
                <div class="stat-metrics">
                    ${detail.metrics.map(metric => `
                        <div class="metric-item">
                            <div class="metric-label">${metric.label}</div>
                            <div class="metric-value">${metric.value}</div>
                            <div class="metric-change positive">${metric.change}</div>
                        </div>
                    `).join('')}
                </div>
                <div class="stat-chart">
                    ${detail.chart}
                </div>
            </div>
        `;
    }

    // === Activity Feed ===
    setupActivityFeed() {
        this.loadRecentActivities();
        this.setupActivityFilters();
        this.setupActivityInteractions();
    }

    loadRecentActivities() {
        // Mock data - in real app, this would come from API
        const activities = [
            {
                id: 1,
                type: 'user',
                icon: 'fas fa-user-plus',
                title: 'مستخدم جديد انضم للنظام',
                description: 'سارة أحمد انضمت للكورس "تعلم البرمجة"',
                time: new Date(Date.now() - 5 * 60 * 1000),
                status: 'new',
                priority: 'high'
            },
            {
                id: 2,
                type: 'certificate',
                icon: 'fas fa-graduation-cap',
                title: 'شهادة جديدة ممنوحة',
                description: 'محمد علي حصل على شهادة "أساسيات التصميم"',
                time: new Date(Date.now() - 15 * 60 * 1000),
                status: 'completed',
                priority: 'medium'
            },
            {
                id: 3,
                type: 'course',
                icon: 'fas fa-book',
                title: 'كورس جديد تم إضافته',
                description: '"تعلم الذكاء الاصطناعي" تم نشره بنجاح',
                time: new Date(Date.now() - 60 * 60 * 1000),
                status: 'published',
                priority: 'high'
            },
            {
                id: 4,
                type: 'test',
                icon: 'fas fa-question-circle',
                title: 'اختبار جديد متاح',
                description: 'اختبار "البرمجة المتقدمة" أصبح متاحاً للطلاب',
                time: new Date(Date.now() - 2 * 60 * 60 * 1000),
                status: 'available',
                priority: 'medium'
            },
            {
                id: 5,
                type: 'system',
                icon: 'fas fa-cog',
                title: 'تحديث النظام',
                description: 'تم تحديث النظام إلى الإصدار 2.1.0',
                time: new Date(Date.now() - 3 * 60 * 60 * 1000),
                status: 'completed',
                priority: 'low'
            }
        ];

        this.data.activities = activities;
        this.renderActivities(activities);
    }

    renderActivities(activities) {
        const activityList = document.querySelector('.activity-list');
        if (!activityList) return;

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item" data-activity-id="${activity.id}" data-priority="${activity.priority}">
                <div class="activity-icon ${activity.type}">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                    <span class="activity-time">${this.formatTime(activity.time)}</span>
                </div>
                <div class="activity-actions">
                    <button class="action-btn small" onclick="premiumDashboardManager.viewActivity(${activity.id})" title="عرض التفاصيل">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn small" onclick="premiumDashboardManager.markAsRead(${activity.id})" title="تعيين كمقروء">
                        <i class="fas fa-check"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Add animation to new items
        if (window.animationManager) {
            const newItems = activityList.querySelectorAll('.activity-item');
            window.animationManager.staggerAnimation(newItems, 'fadeInUp', 100);
        }
    }

    setupActivityFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.getAttribute('data-filter');
                this.filterActivities(filter);
                
                // Update active button
                filterButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    }

    filterActivities(filter) {
        let filteredActivities = this.data.activities;
        
        if (filter !== 'all') {
            filteredActivities = this.data.activities.filter(activity => activity.type === filter);
        }
        
        this.renderActivities(filteredActivities);
    }

    setupActivityInteractions() {
        const activityList = document.querySelector('.activity-list');
        if (!activityList) return;

        // Add hover effects
        activityList.addEventListener('mouseover', (e) => {
            const activityItem = e.target.closest('.activity-item');
            if (activityItem) {
                activityItem.style.transform = 'translateX(-4px)';
            }
        });

        activityList.addEventListener('mouseout', (e) => {
            const activityItem = e.target.closest('.activity-item');
            if (activityItem) {
                activityItem.style.transform = 'translateX(0)';
            }
        });
    }

    viewActivity(activityId) {
        const activity = this.data.activities.find(a => a.id === activityId);
        if (activity) {
            const modal = this.createModal('تفاصيل النشاط', this.getActivityDetailsContent(activity));
            document.body.appendChild(modal);
            this.showModal(modal);
        }
    }

    markAsRead(activityId) {
        const activity = this.data.activities.find(a => a.id === activityId);
        if (activity) {
            activity.status = 'read';
            this.showNotification('تم تعيين النشاط كمقروء', 'info');
            this.renderActivities(this.data.activities);
        }
    }

    getActivityDetailsContent(activity) {
        return `
            <div class="activity-details">
                <div class="activity-header">
                    <div class="activity-icon ${activity.type}">
                        <i class="${activity.icon}"></i>
                    </div>
                    <div>
                        <h3>${activity.title}</h3>
                        <p>${activity.description}</p>
                    </div>
                </div>
                <div class="activity-meta">
                    <div class="meta-item">
                        <label>الوقت:</label>
                        <span>${activity.time.toLocaleString('ar-SA')}</span>
                    </div>
                    <div class="meta-item">
                        <label>النوع:</label>
                        <span class="badge badge-primary">${activity.type}</span>
                    </div>
                    <div class="meta-item">
                        <label>الحالة:</label>
                        <span class="badge badge-success">${activity.status}</span>
                    </div>
                    <div class="meta-item">
                        <label>الأولوية:</label>
                        <span class="badge badge-${activity.priority === 'high' ? 'error' : activity.priority === 'medium' ? 'warning' : 'secondary'}">${activity.priority}</span>
                    </div>
                </div>
            </div>
        `;
    }

    addActivity(activity) {
        activity.id = Date.now();
        activity.time = new Date();
        activity.priority = activity.priority || 'medium';
        this.data.activities.unshift(activity);
        
        // Keep only last 10 activities
        if (this.data.activities.length > 10) {
            this.data.activities = this.data.activities.slice(0, 10);
        }
        
        this.renderActivities(this.data.activities);
    }

    // === System Status ===
    setupSystemStatus() {
        this.loadSystemStatus();
        this.setupStatusMonitoring();
        this.setupStatusInteractions();
    }

    loadSystemStatus() {
        // Mock system status - in real app, this would come from API
        const status = {
            server: { 
                status: 'online', 
                responseTime: '45ms',
                uptime: '99.9%',
                lastCheck: new Date()
            },
            database: { 
                status: 'online', 
                connections: 23,
                queries: '1,234/min',
                lastCheck: new Date()
            },
            files: { 
                status: 'online', 
                storage: '2.3GB',
                available: '47.7GB',
                lastCheck: new Date()
            },
            backup: { 
                status: 'warning', 
                lastBackup: '2 days ago',
                nextBackup: 'Tomorrow',
                lastCheck: new Date()
            }
        };

        this.data.systemStatus = status;
        this.renderSystemStatus(status);
    }

    renderSystemStatus(status) {
        const statusGrid = document.querySelector('.status-grid');
        if (!statusGrid) return;

        const statusItems = [
            { key: 'server', label: 'الخادم الرئيسي', icon: 'fas fa-server' },
            { key: 'database', label: 'قاعدة البيانات', icon: 'fas fa-database' },
            { key: 'files', label: 'خدمة الملفات', icon: 'fas fa-folder' },
            { key: 'backup', label: 'النسخ الاحتياطية', icon: 'fas fa-save' }
        ];

        statusGrid.innerHTML = statusItems.map(item => {
            const itemStatus = status[item.key];
            const statusClass = itemStatus.status === 'online' ? 'online' : 
                               itemStatus.status === 'warning' ? 'warning' : 'offline';
            
            return `
                <div class="status-card" data-status="${item.key}">
                    <div class="status-header">
                        <div class="status-icon">
                            <i class="${item.icon}"></i>
                        </div>
                        <div class="status-indicator ${statusClass}"></div>
                    </div>
                    <div class="status-content">
                        <h4>${item.label}</h4>
                        <p>${this.getStatusText(itemStatus)}</p>
                        <div class="status-metrics">
                            <span>${this.getStatusMetrics(itemStatus)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Add click handlers for detailed status
        statusGrid.querySelectorAll('.status-card').forEach(item => {
            item.addEventListener('click', () => {
                const statusKey = item.getAttribute('data-status');
                this.showStatusDetails(statusKey);
            });
        });
    }

    getStatusText(status) {
        switch (status.status) {
            case 'online':
                return 'متصل';
            case 'warning':
                return 'تحتاج تحديث';
            case 'offline':
                return 'غير متصل';
            default:
                return 'غير معروف';
        }
    }

    getStatusMetrics(status) {
        const metrics = [];
        if (status.responseTime) metrics.push(`استجابة: ${status.responseTime}`);
        if (status.connections) metrics.push(`اتصالات: ${status.connections}`);
        if (status.storage) metrics.push(`مساحة: ${status.storage}`);
        if (status.lastBackup) metrics.push(`آخر نسخة: ${status.lastBackup}`);
        return metrics.join(' • ');
    }

    setupStatusMonitoring() {
        // Simulate real-time status updates
        setInterval(() => {
            this.updateSystemStatus();
        }, 30000); // Update every 30 seconds
    }

    setupStatusInteractions() {
        const statusCards = document.querySelectorAll('.status-card');
        
        statusCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateCardHover(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                this.animateCardHover(card, false);
            });
        });
    }

    updateSystemStatus() {
        // Simulate status changes
        const statusKeys = Object.keys(this.data.systemStatus);
        const randomKey = statusKeys[Math.floor(Math.random() * statusKeys.length)];
        
        // Occasionally change status for demo
        if (Math.random() < 0.1) {
            const currentStatus = this.data.systemStatus[randomKey].status;
            const newStatus = currentStatus === 'online' ? 'warning' : 'online';
            this.data.systemStatus[randomKey].status = newStatus;
            this.data.systemStatus[randomKey].lastCheck = new Date();
            this.renderSystemStatus(this.data.systemStatus);
            
            // Show notification for status change
            this.showNotification(`تم تحديث حالة ${randomKey}`, 'info');
        }
    }

    showStatusDetails(statusKey) {
        const status = this.data.systemStatus[statusKey];
        const modal = this.createModal(`تفاصيل ${statusKey}`, this.getStatusDetailsContent(statusKey, status));
        document.body.appendChild(modal);
        this.showModal(modal);
    }

    getStatusDetailsContent(statusKey, status) {
        return `
            <div class="status-details">
                <div class="status-overview">
                    <div class="status-indicator ${status.status}"></div>
                    <h3>${statusKey}</h3>
                    <p>الحالة: ${this.getStatusText(status)}</p>
                </div>
                <div class="status-metrics">
                    ${Object.entries(status).map(([key, value]) => `
                        <div class="metric">
                            <label>${key}:</label>
                            <span>${value}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // === Charts ===
    setupCharts() {
        // Charts are handled by ChartsManager
        if (window.chartsManager) {
            this.data.charts = window.chartsManager.charts;
        }
    }

    // === Auto Refresh ===
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.refreshDashboard();
        }, 60000); // Refresh every minute
    }

    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    refreshDashboard() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.showLoadingState();
        
        setTimeout(() => {
            this.loadRecentActivities();
            this.loadSystemStatus();
            this.hideLoadingState();
            this.isLoading = false;
            this.showNotification('تم تحديث البيانات', 'info');
        }, 1000);
    }

    showLoadingState() {
        const elements = document.querySelectorAll('.stat-card, .activity-item, .status-card');
        elements.forEach(el => el.classList.add('loading'));
    }

    hideLoadingState() {
        const elements = document.querySelectorAll('.stat-card, .activity-item, .status-card');
        elements.forEach(el => el.classList.remove('loading'));
    }

    // === Real-time Updates ===
    setupRealTimeUpdates() {
        // Simulate real-time updates
        setInterval(() => {
            this.simulateRealTimeUpdate();
        }, 45000); // Update every 45 seconds
    }

    simulateRealTimeUpdate() {
        const updateTypes = ['user', 'course', 'test', 'system'];
        const randomType = updateTypes[Math.floor(Math.random() * updateTypes.length)];
        
        const updates = {
            user: {
                icon: 'fas fa-user-plus',
                title: 'مستخدم جديد انضم',
                description: 'مستخدم جديد انضم للنظام',
                type: 'user'
            },
            course: {
                icon: 'fas fa-book',
                title: 'كورس جديد متاح',
                description: 'كورس جديد أصبح متاحاً للطلاب',
                type: 'course'
            },
            test: {
                icon: 'fas fa-question-circle',
                title: 'اختبار جديد',
                description: 'اختبار جديد تم إضافته',
                type: 'test'
            },
            system: {
                icon: 'fas fa-cog',
                title: 'تحديث النظام',
                description: 'تم تحديث النظام بنجاح',
                type: 'system'
            }
        };

        const update = updates[randomType];
        this.addActivity(update);
    }

    // === Modal Management ===
    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary modal-close">إغلاق</button>
                </div>
            </div>
        `;

        // Add close handlers
        modal.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.hideModal(modal));
        });

        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideModal(modal);
            }
        });

        return modal;
    }

    showModal(modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Animate in
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);
    }

    hideModal(modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 300);
    }

    // === Create Quiz Modal ===
    showCreateQuizModal() {
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Reset form
            this.resetQuizForm();
            
            // Animate in
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
        }
    }

    hideCreateQuizModal() {
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }, 300);
        }
    }

    resetQuizForm() {
        // Reset form fields
        const form = document.getElementById('createQuizForm');
        if (form) {
            form.reset();
        }
        
        // Reset questions list
        const questionsList = document.getElementById('questionsList');
        if (questionsList) {
            questionsList.innerHTML = `
                <div class="no-questions">
                    <i class="fas fa-question-circle"></i>
                    <p>لم يتم إضافة أي أسئلة بعد</p>
                </div>
            `;
        }
    }

    // === Notifications ===
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);

        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // === Utility Methods ===
    formatTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) {
            return `منذ ${minutes} دقيقة`;
        } else if (hours < 24) {
            return `منذ ${hours} ساعة`;
        } else {
            return `منذ ${days} يوم`;
        }
    }

    // === Cleanup ===
    cleanup() {
        this.stopAutoRefresh();
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }
}

// Initialize premium dashboard manager
let premiumDashboardManager;

document.addEventListener('DOMContentLoaded', function() {
    premiumDashboardManager = new PremiumDashboardManager();
});

// Export for global access
window.premiumDashboardManager = premiumDashboardManager;
