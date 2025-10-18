// Dashboard Specific JavaScript

// Dashboard Data Management
class DashboardManager {
    constructor() {
        this.data = {
            stats: {},
            activities: [],
            systemStatus: {},
            notifications: []
        };
        this.refreshInterval = null;
        this.init();
    }

    init() {
        this.setupQuickActions();
        this.setupStatsCards();
        this.setupActivityFeed();
        this.setupSystemStatus();
        this.startAutoRefresh();
    }

    // Setup quick action buttons
    setupQuickActions() {
        const actionButtons = document.querySelectorAll('.action-btn');
        
        actionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const action = button.querySelector('span').textContent;
                this.handleQuickAction(action, button);
            });
        });
    }

    // Handle quick actions
    handleQuickAction(action, button) {
        // Add loading state
        button.classList.add('loading');
        button.disabled = true;

        // Simulate action processing
        setTimeout(() => {
            button.classList.remove('loading');
            button.disabled = false;
            
            // Show success message
            this.showNotification(`${action} تم بنجاح`, 'success');
            
            // Add to activity feed
            this.addActivity({
                type: 'action',
                title: action,
                description: `تم تنفيذ ${action} بنجاح`,
                time: new Date()
            });
        }, 1500);
    }

    // Setup stats cards
    setupStatsCards() {
        const statCards = document.querySelectorAll('.stat-card');
        
        statCards.forEach(card => {
            // Add hover effects
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-4px)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });

            // Add click handler for detailed view
            card.addEventListener('click', () => {
                const statType = card.querySelector('.stat-label').textContent;
                this.showStatDetails(statType);
            });
        });
    }

    // Show detailed stats
    showStatDetails(statType) {
        const modal = this.createModal(`تفاصيل ${statType}`, this.getStatDetailsContent(statType));
        document.body.appendChild(modal);
        this.showModal(modal);
    }

    // Get stat details content
    getStatDetailsContent(statType) {
        const details = {
            'إجمالي المستخدمين': {
                chart: this.createUserChart(),
                description: 'إحصائيات مفصلة عن المستخدمين المسجلين في النظام'
            },
            'الكورسات النشطة': {
                chart: this.createCourseChart(),
                description: 'تفاصيل الكورسات المتاحة والمكتملة'
            },
            'الشهادات الممنوحة': {
                chart: this.createCertificateChart(),
                description: 'إحصائيات الشهادات الممنوحة للطلاب'
            },
            'معدل الرضا': {
                chart: this.createSatisfactionChart(),
                description: 'تقييمات الطلاب ودرجة الرضا'
            }
        };

        return details[statType] || { chart: '', description: 'لا توجد تفاصيل متاحة' };
    }

    // Create user chart
    createUserChart() {
        return `
            <div class="chart-container">
                <canvas id="userChart" width="400" height="200"></canvas>
            </div>
        `;
    }

    // Create course chart
    createCourseChart() {
        return `
            <div class="chart-container">
                <canvas id="courseChart" width="400" height="200"></canvas>
            </div>
        `;
    }

    // Create certificate chart
    createCertificateChart() {
        return `
            <div class="chart-container">
                <canvas id="certificateChart" width="400" height="200"></canvas>
            </div>
        `;
    }

    // Create satisfaction chart
    createSatisfactionChart() {
        return `
            <div class="chart-container">
                <canvas id="satisfactionChart" width="400" height="200"></canvas>
            </div>
        `;
    }

    // Setup activity feed
    setupActivityFeed() {
        this.loadRecentActivities();
        this.setupActivityFilters();
    }

    // Load recent activities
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
                status: 'new'
            },
            {
                id: 2,
                type: 'certificate',
                icon: 'fas fa-graduation-cap',
                title: 'شهادة جديدة ممنوحة',
                description: 'محمد علي حصل على شهادة "أساسيات التصميم"',
                time: new Date(Date.now() - 15 * 60 * 1000),
                status: 'completed'
            },
            {
                id: 3,
                type: 'course',
                icon: 'fas fa-book',
                title: 'كورس جديد تم إضافته',
                description: '"تعلم الذكاء الاصطناعي" تم نشره بنجاح',
                time: new Date(Date.now() - 60 * 60 * 1000),
                status: 'published'
            },
            {
                id: 4,
                type: 'test',
                icon: 'fas fa-question-circle',
                title: 'اختبار جديد متاح',
                description: 'اختبار "البرمجة المتقدمة" أصبح متاحاً للطلاب',
                time: new Date(Date.now() - 2 * 60 * 60 * 1000),
                status: 'available'
            }
        ];

        this.data.activities = activities;
        this.renderActivities(activities);
    }

    // Render activities
    renderActivities(activities) {
        const activityList = document.querySelector('.activity-list');
        if (!activityList) return;

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item" data-activity-id="${activity.id}">
                <div class="activity-icon ${activity.type}">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                    <span class="activity-time">${this.formatTime(activity.time)}</span>
                </div>
                <div class="activity-actions">
                    <button class="btn btn-sm btn-secondary" onclick="dashboardManager.viewActivity(${activity.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Format time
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

    // Setup activity filters
    setupActivityFilters() {
        // Add filter buttons if needed
        const activitySection = document.querySelector('.recent-activity');
        if (activitySection) {
            const filterContainer = document.createElement('div');
            filterContainer.className = 'activity-filters';
            filterContainer.innerHTML = `
                <button class="filter-btn active" data-filter="all">الكل</button>
                <button class="filter-btn" data-filter="user">المستخدمين</button>
                <button class="filter-btn" data-filter="course">الكورسات</button>
                <button class="filter-btn" data-filter="test">الاختبارات</button>
            `;
            
            activitySection.querySelector('.section-title').after(filterContainer);
            
            // Add filter event listeners
            filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const filter = e.target.getAttribute('data-filter');
                    this.filterActivities(filter);
                    
                    // Update active button
                    filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                });
            });
        }
    }

    // Filter activities
    filterActivities(filter) {
        let filteredActivities = this.data.activities;
        
        if (filter !== 'all') {
            filteredActivities = this.data.activities.filter(activity => activity.type === filter);
        }
        
        this.renderActivities(filteredActivities);
    }

    // View activity details
    viewActivity(activityId) {
        const activity = this.data.activities.find(a => a.id === activityId);
        if (activity) {
            const modal = this.createModal('تفاصيل النشاط', this.getActivityDetailsContent(activity));
            document.body.appendChild(modal);
            this.showModal(modal);
        }
    }

    // Get activity details content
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
                </div>
            </div>
        `;
    }

    // Setup system status
    setupSystemStatus() {
        this.loadSystemStatus();
        this.setupStatusMonitoring();
    }

    // Load system status
    loadSystemStatus() {
        // Mock system status - in real app, this would come from API
        const status = {
            server: { status: 'online', responseTime: '45ms' },
            database: { status: 'online', connections: 23 },
            files: { status: 'online', storage: '2.3GB' },
            backup: { status: 'warning', lastBackup: '2 days ago' }
        };

        this.data.systemStatus = status;
        this.renderSystemStatus(status);
    }

    // Render system status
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
                <div class="status-item" data-status="${item.key}">
                    <div class="status-indicator ${statusClass}"></div>
                    <i class="${item.icon}"></i>
                    <span>${item.label}</span>
                    <span class="status-text">${this.getStatusText(itemStatus)}</span>
                </div>
            `;
        }).join('');

        // Add click handlers for detailed status
        statusGrid.querySelectorAll('.status-item').forEach(item => {
            item.addEventListener('click', () => {
                const statusKey = item.getAttribute('data-status');
                this.showStatusDetails(statusKey);
            });
        });
    }

    // Get status text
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

    // Show status details
    showStatusDetails(statusKey) {
        const status = this.data.systemStatus[statusKey];
        const modal = this.createModal(`تفاصيل ${statusKey}`, this.getStatusDetailsContent(statusKey, status));
        document.body.appendChild(modal);
        this.showModal(modal);
    }

    // Get status details content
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

    // Setup status monitoring
    setupStatusMonitoring() {
        // Simulate real-time status updates
        setInterval(() => {
            this.updateSystemStatus();
        }, 30000); // Update every 30 seconds
    }

    // Update system status
    updateSystemStatus() {
        // Simulate status changes
        const statusKeys = Object.keys(this.data.systemStatus);
        const randomKey = statusKeys[Math.floor(Math.random() * statusKeys.length)];
        
        // Occasionally change status for demo
        if (Math.random() < 0.1) {
            const currentStatus = this.data.systemStatus[randomKey].status;
            const newStatus = currentStatus === 'online' ? 'warning' : 'online';
            this.data.systemStatus[randomKey].status = newStatus;
            this.renderSystemStatus(this.data.systemStatus);
        }
    }

    // Add new activity
    addActivity(activity) {
        activity.id = Date.now();
        activity.time = new Date();
        this.data.activities.unshift(activity);
        
        // Keep only last 10 activities
        if (this.data.activities.length > 10) {
            this.data.activities = this.data.activities.slice(0, 10);
        }
        
        this.renderActivities(this.data.activities);
    }

    // Start auto refresh
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.refreshDashboard();
        }, 60000); // Refresh every minute
    }

    // Stop auto refresh
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    // Refresh dashboard
    refreshDashboard() {
        this.loadRecentActivities();
        this.loadSystemStatus();
        this.showNotification('تم تحديث البيانات', 'info');
    }

    // Create modal
    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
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

    // Show modal
    showModal(modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Animate in
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);
    }

    // Hide modal
    hideModal(modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 300);
    }

    // Show notification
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

    // Get notification icon
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Initialize dashboard manager
let dashboardManager;

document.addEventListener('DOMContentLoaded', function() {
    dashboardManager = new DashboardManager();
});

// Export for global access
window.dashboardManager = dashboardManager;

// ===== Create Quiz Feature =====
class QuizCreator {
    constructor() {
        this.temporaryQuestions = [];
        this.supabaseClient = null;
        this.init();
    }

    init() {
        this.setupSupabase();
        this.setupEventListeners();
    }

    // Setup Supabase connection
    setupSupabase() {
        // Check if Supabase is available
        if (typeof supabase !== 'undefined') {
            const supabaseUrl = 'https://bsoztdwiagcdxjcwtabt.supabase.co';
            const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb3p0ZHdpYWdjZHhqY3d0YWJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2NzI2NTYsImV4cCI6MjA3NDI0ODY1Nn0.fxEfuLLQLzt0ct6hdo9ZwatGr6Mi35X3Sn14HaiQP7s';
            this.supabaseClient = supabase.createClient(supabaseUrl, supabaseAnonKey);
        } else {
            console.error('Supabase is not loaded');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Create Quiz Button
        const createQuizBtn = document.getElementById('createQuizBtn');
        if (createQuizBtn) {
            createQuizBtn.addEventListener('click', () => this.showCreateQuizModal());
        }

        // Close Modal Button
        const closeQuizModal = document.getElementById('closeQuizModal');
        if (closeQuizModal) {
            closeQuizModal.addEventListener('click', () => this.hideCreateQuizModal());
        }

        // Cancel Button
        const cancelQuizBtn = document.getElementById('cancelQuizBtn');
        if (cancelQuizBtn) {
            cancelQuizBtn.addEventListener('click', () => this.hideCreateQuizModal());
        }

        // Add Question Button
        const addQuestionBtn = document.getElementById('addQuestionBtn');
        if (addQuestionBtn) {
            addQuestionBtn.addEventListener('click', () => this.addQuestion());
        }

        // Submit Quiz Form
        const createQuizForm = document.getElementById('createQuizForm');
        if (createQuizForm) {
            createQuizForm.addEventListener('submit', (e) => this.submitQuiz(e));
        }

        // Close modal on overlay click
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideCreateQuizModal();
                }
            });
        }
    }

    // Show create quiz modal
    showCreateQuizModal() {
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Reset form
            this.resetForm();
            
            // Animate in
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
        }
    }

    // Hide create quiz modal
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

    // Reset form
    resetForm() {
        this.temporaryQuestions = [];
        this.updateQuestionsList();
        
        // Reset form fields
        document.getElementById('quizTitle').value = '';
        document.getElementById('quizDescription').value = '';
        document.getElementById('quizDuration').value = '';
        document.getElementById('quizType').value = 'short';
        document.getElementById('questionText').value = '';
        
        // Reset choice inputs
        document.querySelectorAll('.choice-input').forEach(input => {
            input.value = '';
        });
        
        // Reset radio buttons
        document.querySelectorAll('input[name="correctAnswer"]').forEach(radio => {
            radio.checked = false;
        });
    }

    // Add question to temporary list
    addQuestion() {
        // التحقق من وجود العناصر أولاً
        const questionTextElement = document.getElementById('questionText');
        const choiceInputs = document.querySelectorAll('.choice-input');
        const correctAnswerRadio = document.querySelector('input[name="correctAnswer"]:checked');
        
        if (!questionTextElement) {
            alert('خطأ: لم يتم العثور على حقل السؤال');
            return;
        }
        
        const questionText = questionTextElement.value.trim();

        // Validation with browser alerts as fallback
        if (!questionText) {
            this.showNotification('يرجى إدخال نص السؤال', 'error');
            alert('يرجى إدخال نص السؤال');
            return;
        }

        if (choiceInputs.length === 0) {
            alert('خطأ: لم يتم العثور على حقول الاختيارات');
            return;
        }
        
        const choices = Array.from(choiceInputs).map(input => input.value.trim());
        if (choices.some(choice => !choice)) {
            this.showNotification('يرجى ملء جميع الاختيارات', 'error');
            alert('يرجى ملء جميع الاختيارات');
            return;
        }

        if (!correctAnswerRadio) {
            this.showNotification('يرجى تحديد الإجابة الصحيحة', 'error');
            alert('يرجى تحديد الإجابة الصحيحة');
            return;
        }

        // Create question object
        const question = {
            id: Date.now(),
            text: questionText,
            choices: choices,
            correctAnswer: parseInt(correctAnswerRadio.value)
        };

        // Add to temporary questions
        this.temporaryQuestions.push(question);

        // Update UI
        this.updateQuestionsList();
        this.clearQuestionForm();

        // رسالة نجاح واضحة
        this.showNotification('تم إضافة السؤال بنجاح', 'success');
        alert('تم إضافة السؤال بنجاح!');
    }

    // Update questions list display
    updateQuestionsList() {
        const questionsList = document.getElementById('questionsList');
        if (!questionsList) return;

        if (this.temporaryQuestions.length === 0) {
            questionsList.innerHTML = `
                <div class="no-questions">
                    <i class="fas fa-question-circle"></i>
                    <p>لم يتم إضافة أي أسئلة بعد</p>
                </div>
            `;
        } else {
            questionsList.innerHTML = this.temporaryQuestions.map((question, index) => `
                <div class="question-item">
                    <div class="question-header">
                        <span class="question-number">السؤال ${index + 1}</span>
                        <button class="question-remove" onclick="quizCreator.removeQuestion(${question.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="question-text">${question.text}</div>
                    <div class="question-choices">
                        ${question.choices.map((choice, choiceIndex) => `
                            <div class="choice-item ${choiceIndex === question.correctAnswer ? 'correct' : ''}">
                                <span class="choice-text">${choice}</span>
                                ${choiceIndex === question.correctAnswer ? '<i class="fas fa-check-circle text-success"></i>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }
    }

    // Remove question from temporary list
    removeQuestion(questionId) {
        this.temporaryQuestions = this.temporaryQuestions.filter(q => q.id !== questionId);
        this.updateQuestionsList();
        this.showNotification('تم حذف السؤال', 'info');
    }

    // Clear question form
    clearQuestionForm() {
        document.getElementById('questionText').value = '';
        document.querySelectorAll('.choice-input').forEach(input => {
            input.value = '';
        });
        document.querySelectorAll('input[name="correctAnswer"]').forEach(radio => {
            radio.checked = false;
        });
    }

    // Submit quiz form
    async submitQuiz(event) {
        event.preventDefault();
        const submitButton = event.target.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'جاري الإنشاء...';

        try {
            // الخطوة 1: جمع البيانات الأساسية من الفورم
            const quizDetails = {
                title: document.getElementById('quizTitle').value,
                description: document.getElementById('quizDescription').value,
                quiz_type: document.getElementById('quizType').value,
                time_limit_minutes: parseInt(document.getElementById('quizDuration').value, 10)
            };

            // التحقق من صحة البيانات مع رسائل واضحة
            if (!quizDetails.title.trim()) {
                alert('يرجى إدخال عنوان الاختبار');
                throw new Error('يرجى إدخال عنوان الاختبار');
            }
            if (!quizDetails.time_limit_minutes || quizDetails.time_limit_minutes < 1) {
                alert('يرجى إدخال مدة صحيحة للاختبار');
                throw new Error('يرجى إدخال مدة صحيحة للاختبار');
            }
            if (this.temporaryQuestions.length === 0) {
                alert('يرجى إضافة سؤال واحد على الأقل');
                throw new Error('يرجى إضافة سؤال واحد على الأقل');
            }

            // الخطوة 2: إرسال بيانات الاختبار الأساسية إلى جدول "quizzes"
            const { data: newQuiz, error: quizError } = await this.supabaseClient
                .from('quizzes')
                .insert(quizDetails)
                .select()
                .single();

            if (quizError) {
                throw new Error(`خطأ في إنشاء الاختبار: ${quizError.message}`);
            }

            const newQuizId = newQuiz.id;

            // الخطوة 3: إعداد بيانات الأسئلة وربطها بالـ ID الجديد
            const questionsToInsert = this.temporaryQuestions.map((q, index) => ({
                quiz_id: newQuizId,
                question_text: q.text,
                options: q.choices,
                correct_answer_index: q.correctAnswer,
                order_number: index + 1
            }));

            if (questionsToInsert.length > 0) {
                const { error: questionsError } = await this.supabaseClient
                    .from('questions')
                    .insert(questionsToInsert);

                if (questionsError) {
                    throw new Error(`خطأ في إضافة الأسئلة: ${questionsError.message}`);
                }
            }

            // الخطوة 4: استدعاء دالة Supabase لإنشاء أكواد الطلاب
            const { error: rpcError } = await this.supabaseClient
                .rpc('generate_quiz_codes', { p_quiz_id: newQuizId });

            if (rpcError) {
                throw new Error(`خطأ في إنشاء أكواد الطلاب: ${rpcError.message}`);
            }

            // الخطوة 5: إظهار رسالة النجاح وإغلاق النافذة
            this.showNotification('تم إنشاء الاختبار بنجاح!', 'success');
            alert('تم إنشاء الاختبار بنجاح!');
            this.hideCreateQuizModal();
            
            // Add to activity feed if dashboard manager exists
            if (window.dashboardManager) {
                window.dashboardManager.addActivity({
                    type: 'test',
                    icon: 'fas fa-question-circle',
                    title: 'اختبار جديد تم إنشاؤه',
                    description: `تم إنشاء اختبار "${quizDetails.title}" بنجاح`,
                    time: new Date()
                });
            }

        } catch (error) {
            console.error('Error during quiz creation process:', error);
            this.showNotification(error.message, 'error');
            alert('خطأ: ' + error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'إنشاء الاختبار وحفظ';
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Always show browser alert as primary notification
        alert(message);
        
        // Also try to show dashboard notification if available
        if (window.dashboardManager && window.dashboardManager.showNotification) {
            try {
                window.dashboardManager.showNotification(message, type);
            } catch (error) {
                console.log('Dashboard notification failed, using alert only');
            }
        }
    }
}

// Initialize quiz creator
let quizCreator;

document.addEventListener('DOMContentLoaded', function() {
    quizCreator = new QuizCreator();
});

// Export for global access
window.quizCreator = quizCreator;