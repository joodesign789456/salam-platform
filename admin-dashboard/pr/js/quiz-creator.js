// Quiz Creator for Admin Dashboard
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
        // Use the globally available supabaseClient
        if (window.supabaseClient) {
            this.supabaseClient = window.supabaseClient;
            console.log('✅ Quiz Creator is using the global Supabase client.');
        } else {
            console.error('❌ Global Supabase client not found. Make sure supabase-client.js is loaded first.');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Create Quiz Button
        const createQuizBtn = document.getElementById('createQuizBtn');
        if (createQuizBtn) {
            createQuizBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showCreateQuizModal();
            });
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
        document.getElementById('createQuizForm')?.addEventListener('submit', (e) => this.submitQuiz(e));


        // Remove overlay click to close functionality
        // Modal can only be closed via the X button or Cancel button
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            // Prevent modal from closing when clicking outside
            modal.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }

        // Prevent closing modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('createQuizModal');
                if (modal && modal.style.display === 'flex') {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }
        });
    }

    // Show create quiz modal
    showCreateQuizModal() {
        const modal = document.getElementById('createQuizModal');
        if (modal) {
            // Ensure modal is on top
            modal.style.display = 'flex';
            modal.style.zIndex = 'var(--z-modal)';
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
        const questionText = document.getElementById('questionText').value.trim();
        const choiceInputs = document.querySelectorAll('.choice-input');
        const correctAnswerRadio = document.querySelector('input[name="correctAnswer"]:checked');

        // Validation
        if (!questionText) {
            this.showNotification('يرجى إدخال نص السؤال', 'error');
            return;
        }

        const choices = Array.from(choiceInputs).map(input => input.value.trim());
        if (choices.some(choice => !choice)) {
            this.showNotification('يرجى ملء جميع الاختيارات', 'error');
            return;
        }

        if (!correctAnswerRadio) {
            this.showNotification('يرجى تحديد الإجابة الصحيحة', 'error');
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

        this.showNotification('تم إضافة السؤال بنجاح', 'success');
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
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإنشاء...';

        try {
            // 1. جلب بيانات الأدمن (المدرس) الحالي
            const { data: { user }, error: userError } = await this.supabaseClient.auth.getUser();
            if (userError || !user) {
                throw new Error('لم يتم التعرف على المستخدم. يرجى تسجيل الدخول مرة أخرى.');
            }
            const currentTeacherId = user.id;

            // الخطوة 2: جمع البيانات الأساسية من الفورم + إضافة teacher_id
            const quizDetails = {
                title: document.getElementById('quizTitle').value,
                description: document.getElementById('quizDescription').value,
                quiz_type: document.getElementById('quizType').value,
                time_limit_minutes: parseInt(document.getElementById('quizDuration').value, 10),
                teacher_id: currentTeacherId // <-- إضافة teacher_id
            };

            // التحقق من صحة البيانات
            if (!quizDetails.title.trim()) {
                throw new Error('يرجى إدخال عنوان الاختبار');
            }
            if (!quizDetails.time_limit_minutes || quizDetails.time_limit_minutes < 1) {
                throw new Error('يرجى إدخال مدة صحيحة للاختبار');
            }
            if (this.temporaryQuestions.length === 0) {
                throw new Error('يرجى إضافة سؤال واحد على الأقل');
            }

            // الخطوة 3: إرسال بيانات الاختبار الأساسية إلى جدول "quizzes"
            const { data: newQuiz, error: quizError } = await this.supabaseClient
                .from('quizzes')
                .insert(quizDetails)
                .select()
                .single();

            if (quizError) {
                throw new Error(`خطأ في إنشاء الاختبار: ${quizError.message}`);
            }

            const newQuizId = newQuiz.id;

            // الخطوة 4: إعداد بيانات الأسئلة وربطها بالـ ID الجديد
            const questionsToInsert = this.temporaryQuestions.map((q, index) => ({
                quiz_id: newQuizId,
                question_text: q.text,
                options: q.choices,
                correct_option: q.correctAnswer, // <-- تم التصحيح: correct_option بدلاً من correct_answer_index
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

            // الخطوة 5: استدعاء دالة Supabase لإنشاء أكواد الطلاب
            const { error: rpcError } = await this.supabaseClient
                .rpc('generate_quiz_codes', { p_quiz_id: newQuizId });

            if (rpcError) {
                throw new Error(`خطأ في إنشاء أكواد الطلاب: ${rpcError.message}`);
            }

            // الخطوة 6: إظهار رسالة النجاح وإغلاق النافذة
            this.showNotification('تم إنشاء الاختبار بنجاح!', 'success');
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
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="fas fa-save"></i> إنشاء الاختبار وحفظ';
        }
    }

    // Show custom notification
    showNotification(message, type = 'info') {
        // Use global notification function if available
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            this.createCustomNotification(message, type);
        }
    }

    // Create custom notification
    createCustomNotification(message, type = 'info') {
        // Remove any existing notifications
        this.removeAllNotifications();

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `custom-notification ${type}`;
        
        // Get icon based on type
        const iconClass = this.getNotificationIcon(type);
        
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

        // Add to body
        document.body.appendChild(notification);

        // Show notification with animation
        setTimeout(() => {
            notification.classList.add('show', 'slide-in');
        }, 10);

        // Auto remove after duration
        const duration = type === 'error' ? 6000 : type === 'success' ? 4000 : 5000;
        setTimeout(() => {
            this.removeNotification(notification);
        }, duration);

        return notification;
    }

    // Get notification icon
    getNotificationIcon(type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[type] || 'fas fa-info-circle';
    }

    // Remove specific notification
    removeNotification(notification) {
        if (notification && notification.parentNode) {
            notification.classList.add('slide-out');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }

    // Remove all notifications
    removeAllNotifications() {
        const notifications = document.querySelectorAll('.custom-notification');
        notifications.forEach(notification => {
            this.removeNotification(notification);
        });
    }

}

// Initialize quiz creator
let quizCreator;

document.addEventListener('DOMContentLoaded', function() {
    quizCreator = new QuizCreator();
    // Export for global access after initialization
    window.quizCreator = quizCreator;
});
