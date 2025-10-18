// وظائف التحكم في واجهة المستخدم

// تبديل القائمة الجانبية
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const mainContent = document.getElementById('mainContent');

    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');

    // على الشاشات الكبيرة، لا نحتاج للتعتيم
    if (window.innerWidth >= 1024) {
        overlay.classList.remove('active');
    }
}

// إظهار/إخفاء النافذة المنبثقة للأسئلة
function toggleQuestionsModal() {
    const modal = document.getElementById('questionsModal');
    if (modal) {
        modal.classList.add('active');
        renderQuestionsModal(); // عرض الأسئلة عند فتح النافذة
    }
}

// إغلاق النافذة المنبثقة للأسئلة
function closeQuestionsModal() {
    const modal = document.getElementById('questionsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// تبديل الوضع المظلم/المضيء
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const themeIcon = document.getElementById('themeIconHeader');

    if (themeIcon) {
        if (document.body.classList.contains('light-mode')) {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            localStorage.setItem('theme', 'light');
        } else {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            localStorage.setItem('theme', 'dark');
        }
    }
}

// إظهار الإشعارات
function showNotification(type, title, message) {
    let notificationSystem = document.getElementById('notificationSystem');
    if (!notificationSystem) {
        notificationSystem = document.createElement('div');
        notificationSystem.id = 'notificationSystem';
        document.body.appendChild(notificationSystem);
    }
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;

    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };

    notification.innerHTML = `
        <div class="notification-header">
            <i class="${iconMap[type]} notification-icon"></i>
            <span class="notification-title">${title}</span>
        </div>
        <div class="notification-message">${message}</div>
    `;

    notificationSystem.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// إظهار رسائل التشجيع
function showEncouragement() {
    const messages = [
        'أحسنت! استمر في التقدم',
        'ممتاز! واصل الجهود',
        'رائع! أنت تتفوق',
        'مذهل! أداء رائع',
        'مبهر! أداء رائع'
    ];

    const message = messages[Math.floor(Math.random() * messages.length)];
    const encouragementElement = document.getElementById('encouragementMessage');
    document.getElementById('encouragementText').textContent = message;
    encouragementElement.style.display = 'block';

    setTimeout(() => {
        encouragementElement.style.display = 'none';
    }, 3000);
}

// إظهار/إخفاء مساعدة لوحة المفاتيح
function showKeyboardHelp() {
    const help = document.getElementById('questionsFallback');
    if (help) {
        help.classList.toggle('active');
        setTimeout(() => {
            help.classList.remove('active');
        }, 5000);
    }
    return true;
}

// فتح نافذة PRO
function showProModal() {
    document.getElementById('proModal').style.display = 'flex';
}

// إغلاق نافذة PRO
function closeProModal() {
    document.getElementById('proModal').style.display = 'none';
}

// الترقية إلى PRO
function upgradeToPro() {
    closeProModal();
    alert('جاري تحويلك إلى صفحة الدفع...');
}

// دوال للقائمة الجانبية الموحدة
function navigateTo(url) {
    window.location.href = url;
}

function selectCourse(element, courseId) {
    alert('تم اختيار مسار: ' + courseId);
}

function showTool(toolId) {
    alert('صفحة ' + toolId + ' قيد التطوير.');
}

// إظهار تفاصيل الاختبار
function showQuizDetails(quizId) {
    const quiz = getDecodedQuizzesData()[quizId];
    if (!quiz) return;

    alert(`تفاصيل اختبار ${quiz.title}:\n\nالمدة: ${quiz.duration} دقيقة\nعدد الأسئلة: ${quiz.questions.length}`);
}

// عرض الأسئلة في النافذة المنبثقة
function renderQuestionsModal() {
    // التحقق من وجود العناصر اللازمة
    const grid = document.getElementById('questionsGrid');
    if (!grid || !currentQuiz || !getDecodedQuizzesData()[currentQuiz]) {
        return;
    }

    const quiz = getDecodedQuizzesData()[currentQuiz];
    grid.innerHTML = '';

    quiz.questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';

        // إضافة حالة السؤال
        if (userAnswers[index] !== undefined) {
            card.classList.add('answered');
        } else {
            card.classList.add('unanswered');
        }

        if (index === currentQuestion) {
            card.classList.add('current');
        }

        // إنشاء محتوى بطاقة السؤال
        card.innerHTML = `
            <div class="question-card-header">
                <div class="question-card-number">السؤال ${question.id}</div>
                <div class="question-card-status"></div>
            </div>
            <div class="question-card-text">${question.text}</div>
        `;

        // إضافة حدث النقر
        card.addEventListener('click', function () {
            jumpToQuestion(index);
            closeQuestionsModal();
        });

        grid.appendChild(card);
    });
}

// الانتقال إلى سؤال معين
function jumpToQuestion(index) {
    if (currentQuiz && getDecodedQuizzesData()[currentQuiz] && index >= 0 && index < getDecodedQuizzesData()[currentQuiz].questions.length) {
        currentQuestion = index;
        loadQuestion();
    }
}

// وظائف نقلت من app.js (واجهة فقط)
function shareCertificate() {
    console.log('مشاركة الشهادة');
    showNotification('info', 'مشاركة', 'جاري إعداد خيارات المشاركة...');
}

function resetApp() {
    if (confirm('هل أنت متأكد من أنك تريد إعادة تعيين التطبيق؟')) {
        localStorage.clear();
        window.location.reload();
    }
}

function openSocialLink(platform) {
    console.log('فتح رابط', platform);
    // يمكن إضافة روابط فعلية هنا
}

function showNotifications() {
    console.log('عرض الإشعارات');
}

function filterQuizzes() {
    const subject = document.getElementById('subjectFilter').value;
    const level = document.getElementById('levelFilter').value;
    const duration = document.getElementById('durationFilter').value;
    const status = document.getElementById('statusFilter').value;

    console.log('تصفية الاختبارات:', { subject, level, duration, status });
}