// ===================================
// تهيئة Supabase Client (يجب أن يكون أول شيء)
// ===================================
const supabaseUrl = 'https://bsoztdwiagcdxjcwtabt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb3p0ZHdpYWdjZHhqY3d0YWJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2NzI2NTYsImV4cCI6MjA3NDI0ODY1Nn0.fxEfuLLQLzt0ct6hdo9ZwatGr6Mi35X3Sn14HaiQP7s';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseAnonKey);

// ===================================
// المتغيرات العامة والأساسية
// ===================================
let currentQuiz = null; // سيحتوي على كائن الاختبار الكامل من Supabase
let currentQuizId = null; // لتخزين ID الاختبار المحدد
let currentQuestion = 0;
let userAnswers = {};
let timeLeft = 0;
let timerInterval = null;
let quizStartTime = null;
let isQuizActive = false;
let isVerified = false;
let isBanned = false;

// ===================================
// متغيرات نظام التحديث التلقائي
// ===================================
let autoRefreshInterval = null;
let lastRefreshTime = Date.now();
let refreshInterval = 30000; // 30 ثانية

// ===================================
// متغيرات نظام الحماية المتقدم
// ===================================
let cheatingAttempts = 0;
let warningCount = 0;
let gracePeriodForFullscreen = true;
let hasFullscreenStarted = false;
let hasExamInitialized = false;
let startSuccessTimeoutId = null;
let cheatingWarningTimeoutId = null;
let encouragementScheduleTimeouts = [];
let lastWindowSize = { w: window.innerWidth, h: window.innerHeight };
let envListeners = { blur: null, mouseleave: null, resize: null, copy: null, paste: null };
let lastWarningAt = 0;
const WARNING_COOLDOWN_MS = 10000;
let strikeCooldownUntil = 0;
let hasShownCheatingWarning = false;
let keyboardHelpTimeoutId = null;
let warningTimerInterval = null;
let blurStartTime = 0;
let totalBlurTime = 0;
let blurCount = 0;
let devToolsCheckInterval = null;
let _0x1a2b3c = null;
const IS_MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints || 0) > 1;

// رسائل دينية للتشجيع
const religiousMessages = [
    "قال تعالى: {وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا}",
    "قال تعالى: {وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ}",
    "قال تعالى: {وَاللَّهُ خَيْرٌ حَافِظًا وَهُوَ أَرْحَمُ الرَّاحِمِينَ}",
    "قال تعالى: {وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مِنْ أَمْرِهِ يُسْرًا}",
    "قال تعالى: {وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ}",
    "قال تعالى: {وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ فَرْجًا}",
    "قال تعالى: {وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ قَدْ جَعَلَ اللَّهُ لِكُلِّ شَيْءٍ قَدْرًا}"
];

// ===================================
// نظام الوضع المضيء/المظلم (Theme System)
// ===================================
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const themeIcon = document.getElementById('themeIconHeader');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        themeIcon?.classList.remove('fa-sun');
        themeIcon?.classList.add('fa-moon');
    }
}

// تحميل الثيم فوراً (قبل DOMContentLoaded)
loadTheme();

// ===================================
// دوال تحميل البيانات من الكاش (Cache-First Hydration)
// ===================================
function loadCachedProfile() {
    try {
        const cachedProfile = JSON.parse(localStorage.getItem('user_profile'));
        if (cachedProfile) {
            if (cachedProfile.full_name) {
                const headerUserName = document.getElementById('header-user-name');
                if (headerUserName) headerUserName.textContent = cachedProfile.full_name;
            }
            if (cachedProfile.avatar_url) {
                // 1. جلب الرابط المكيش (اللي ممكن يكون فيه ?t=...)
                const cachedUrl = cachedProfile.avatar_url;

                // 2. تنظيف الرابط (عشان نضمن إننا نضيف مقاسات صح)
                const cleanUrl = cachedUrl.split('?')[0];

                // 3. إنشاء رابط بالمقاس + الصيغة المطلوبة للهيدر (صورة صغيرة)
                const headerAvatarUrl = cleanUrl + '?width=64&height=64&format=webp';

                // 4. تحديث صورة الهيدر
                const headerUserAvatar = document.querySelector('.user-avatar'); // استخدمنا querySelector عشان ده كلاس
                if (headerUserAvatar) headerUserAvatar.src = headerAvatarUrl;
            }
        }
    } catch (error) {
        console.warn('Error loading cached profile:', error);
    }
}

async function loadUserHeaderInfo() {
    try {
        const userInfoString = localStorage.getItem('user_info');
        if (!userInfoString) {
            console.warn('No user info found in localStorage');
            return;
        }

        const userInfo = JSON.parse(userInfoString);
        
        const { data: profileData, error: profileError } = await supabaseClient
            .from('profiles')
            .select('avatar_url, full_name')
            .eq('id', userInfo.id)
            .single();

        const headerUserNameElement = document.getElementById('header-user-name');
        if (headerUserNameElement) {
            if (profileData?.full_name) {
                headerUserNameElement.textContent = profileData.full_name;
            } else {
                const userMetadata = userInfo.user_metadata;
                const displayName = (userMetadata?.first_name && userMetadata?.last_name)
                    ? `${userMetadata.first_name} ${userMetadata.last_name}`
                    : userInfo.email || 'مستخدم';
                headerUserNameElement.textContent = displayName;
            }
        }

        if (profileData?.avatar_url) {
            // 1. جلب الرابط الأساسي من قاعدة البيانات (ده نظيف مفيهوش ?t)
            const baseAvatarUrl = profileData.avatar_url;

            // 2. إنشاء كود كسر الكاش (ضروري عشان لو غير الصورة)
            const cacheBuster = 't=' + new Date().getTime();

            // 3. إنشاء رابط بالمقاس + الصيغة + كسر الكاش للهيدر
            const headerAvatarUrl = baseAvatarUrl + '?width=64&height=64&format=webp&' + cacheBuster;

            // 4. تحديث صورة الهيدر
            const userAvatarElement = document.querySelector('.user-avatar');
            if (userAvatarElement) {
                userAvatarElement.src = headerAvatarUrl;
            }

            // 5. (مهم) تحديث الكاش بالرابط "الوسط" (200x200) عشان المرة الجاية
            const profileAvatarUrl = baseAvatarUrl + '?width=200&height=200&format=webp&' + cacheBuster;
            const cachedProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
            cachedProfile.avatar_url = profileAvatarUrl; // <-- حفظنا الرابط أبو مقاس 200
            if (profileData.full_name) {
                cachedProfile.full_name = profileData.full_name;
            }
            localStorage.setItem('user_profile', JSON.stringify(cachedProfile));
        }
    } catch (error) {
        console.error('Error loading user header info:', error);
    }
}

// ===================================
// 1. تحميل وعرض الاختبارات عند فتح الصفحة
// ===================================
document.addEventListener('DOMContentLoaded', async function () {
    // 1. (فوري) تحميل الكاش لحل "الومضة"
    loadCachedProfile();

    // 2. (فوري) فحص الصلاحية
    const userRole = localStorage.getItem('user_role');
    if (!userRole || userRole !== 'student') {
        console.error('Access Denied: User is not a student. Redirecting to login.');
        window.location.href = '../تسجيل دخول/index.html';
        return;
    }

    // 3. (مهم) حقن الجلسة الآمنة
    try {
        const savedSession = JSON.parse(localStorage.getItem('user_session'));
        if (!savedSession) throw new Error('الجلسة غير موجودة.');
        const { error } = await supabaseClient.auth.setSession(savedSession);
        if (error) throw error;
    } catch (e) {
        console.error('فشل في استعادة الجلسة:', e.message);
        alert('حدث خطأ أثناء استعادة جلستك. يرجى تسجيل الدخول مرة أخرى.');
        window.location.href = '../تسجيل دخول/index.html';
        return;
    }

    // 4. (غير متزامن) تحديث بيانات الهيدر من السيرفر
    loadUserHeaderInfo(); 

    // 5. (غير متزامن) تحميل الاختبارات (الكود الأصلي)
    loadAndDisplayQuizzes();
    
    // 6. ربط الأحداث العامة (الكود الأصلي)
    setupGeneralEventListeners();
    
    // 7. بدء التحديث التلقائي (الكود الأصلي)
    startAutoRefresh();
    
    // 8. تهيئة نظام الفلاتر
    setupFilterEventListeners();
    
    // 9. تهيئة أزرار الهيدر (PRO, الإشعارات, القائمة الجانبية)
    setupHeaderButtons();
    
    // إضافة مستمع زر التحديث اليدوي
    document.getElementById('refreshQuizzesBtn')?.addEventListener('click', function() {
        const btn = this;
        const icon = btn.querySelector('i');
        
        // تأثير الدوران السلس
        if (icon) {
            icon.style.transition = 'transform 0.5s ease';
            icon.style.transform = 'rotate(360deg)';
            setTimeout(() => {
                icon.style.transform = 'rotate(0deg)';
            }, 500);
        }
        
        // تحديث فوري
        loadAndDisplayQuizzes();
        showNotification('success', 'تم التحديث', 'تم تحديث قائمة الاختبارات القصيرة بنجاح.');
    });
});

async function loadAndDisplayQuizzes() {
    const quizzesGrid = document.querySelector('.quizzes-grid');
    const loadingMessage = document.getElementById('loadingMessage');

    try {
        const { data: quizzes, error } = await supabaseClient
            .from('quizzes')
            .select('*')
            .eq('quiz_type', 'short');

        if (error) throw error;

        if (loadingMessage) loadingMessage.style.display = 'none';
        quizzesGrid.innerHTML = '';

        if (quizzes.length === 0) {
            quizzesGrid.innerHTML = `
                <div class="no-quizzes-message">
                    <i class="fas fa-clipboard-list no-quizzes-icon"></i>
                    <h3>لا توجد اختبارات متاحة حالياً</h3>
                    <p>سيتم إضافة اختبارات جديدة قريباً.</p>
                </div>`;
        } else {
            const cardPromises = quizzes.map(quiz => createQuizCard(quiz));
            const cards = await Promise.all(cardPromises);
            cards.forEach(card => quizzesGrid.appendChild(card));
            addQuizEventListeners();
            
            // تحديث وقت آخر تحديث
            lastRefreshTime = Date.now();
        }
    } catch (error) {
        console.error('خطأ في تحميل الاختبارات:', error);
        if (loadingMessage) loadingMessage.style.display = 'none';
            quizzesGrid.innerHTML = `
                <div class="error-message">
                <i class="fas fa-exclamation-triangle error-icon"></i>
                    <h3>حدث خطأ في تحميل الاختبارات</h3>
                    <p>يرجى المحاولة مرة أخرى أو التواصل مع الدعم الفني.</p>
                <button onclick="location.reload()" class="retry-btn">
                        <i class="fas fa-redo"></i>
                        إعادة المحاولة
                    </button>
            </div>`;
    }
}

// ===================================
// دالة التحديث التلقائي للاختبارات القصيرة
// ===================================
async function autoRefreshQuizzes() {
    // لا نحدث إذا كان المستخدم في اختبار
    if (isQuizActive || isVerified) {
        console.log('⏸️ تخطي التحديث - المستخدم في اختبار');
        return;
    }
    
    try {
        console.log('🔄 تحديث تلقائي للاختبارات القصيرة...');
        
        const { data: quizzes, error } = await supabaseClient
            .from('quizzes')
            .select('*')
            .eq('quiz_type', 'short');

        if (error) throw error;

        // جلب عدد الأسئلة لكل اختبار
        const quizzesWithQuestions = await Promise.all(
            quizzes.map(async (quiz) => {
                const { data: questions, error: questionsError } = await supabaseClient
                    .from('questions')
                    .select('id')
                    .eq('quiz_id', quiz.id);
                
                if (questionsError) {
                    console.error('خطأ في جلب الأسئلة:', questionsError);
                    return { ...quiz, questions_count: 0 };
                }
                
                return { ...quiz, questions_count: questions.length };
            })
        );
        
        // فحص إذا كان هناك تغييرات
        const quizzesGrid = document.querySelector('.quizzes-grid');
        const currentCards = quizzesGrid.querySelectorAll('.quiz-card');
        const currentCount = currentCards.length;
        const newCount = quizzesWithQuestions.length;
        
        if (currentCount !== newCount) {
            console.log(`📊 تغيير في عدد الاختبارات: ${currentCount} → ${newCount}`);
            
            // إعادة تحميل البطاقات
            quizzesGrid.innerHTML = '';
            
            if (quizzesWithQuestions.length === 0) {
                quizzesGrid.innerHTML = `
                    <div class="no-quizzes-message">
                        <i class="fas fa-clipboard-list no-quizzes-icon"></i>
                        <h3>لا توجد اختبارات قصيرة متاحة حالياً</h3>
                        <p>سيتم إضافة اختبارات جديدة قريباً.</p>
                    </div>`;
            } else {
                const cardPromises = quizzesWithQuestions.map(quiz => createQuizCard(quiz));
                const cards = await Promise.all(cardPromises);
                cards.forEach(card => quizzesGrid.appendChild(card));
                addQuizEventListeners();
            }
            
            // إظهار إشعار بالتحديث
            showNotification('info', 'تم التحديث', `تم تحديث قائمة الاختبارات القصيرة. العدد الحالي: ${newCount} اختبار.`);
        }
        
        lastRefreshTime = Date.now();
        
    } catch (error) {
        console.error('❌ خطأ في التحديث التلقائي:', error);
    }
}

// ===================================
// دالة بدء التحديث التلقائي
// ===================================
function startAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
    
    autoRefreshInterval = setInterval(autoRefreshQuizzes, refreshInterval);
    console.log(`🔄 بدء التحديث التلقائي كل ${refreshInterval / 1000} ثانية`);
}

// ===================================
// دالة إيقاف التحديث التلقائي
// ===================================
function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
        console.log('⏹️ إيقاف التحديث التلقائي');
    }
}

async function createQuizCard(quiz) {
    const card = document.createElement('div');
    card.className = 'quiz-card';

    // جلب عدد الأسئلة للاختبار الحالي
    const { data, error, count } = await supabaseClient
            .from('questions')
        .select('id', { count: 'exact', head: true })
            .eq('quiz_id', quiz.id);
        
    const questionsCount = error ? 0 : count;

    card.innerHTML = `
        <div class="quiz-card-header">
            <div>
                <h3 class="quiz-card-title">${quiz.title}</h3>
                <span class="quiz-card-badge new">جديد</span>
            </div>
        </div>
        <p class="quiz-card-description">${quiz.description || 'اختبار قصير لقياس المعرفة.'}</p>
        <div class="quiz-card-details">
            <div class="quiz-card-detail">
                <i class="fas fa-clock"></i>
                <span>${quiz.time_limit_minutes} دقيقة</span>
            </div>
            <div class="quiz-card-detail">
                <i class="fas fa-question-circle"></i>
                <span>${questionsCount} سؤال</span>
            </div>
            <div class="quiz-card-detail">
                <i class="fas fa-signal"></i>
                <span>متوسط</span>
            </div>
            <div class="quiz-card-detail">
                <i class="fas fa-percentage"></i>
                <span>60% للنجاح</span>
            </div>
        </div>
        <div class="quiz-card-actions">
            <button type="button" class="quiz-card-btn secondary quiz-details-btn" data-quiz-id="${quiz.id}">تفاصيل</button>
            <button type="button" class="quiz-card-btn primary quiz-start-btn" data-quiz-id="${quiz.id}">ابدأ الاختبار</button>
        </div>
    `;
    return card;
}

function addQuizEventListeners() {
    document.querySelectorAll('.quiz-start-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            startQuiz(this.getAttribute('data-quiz-id'));
        });
    });
    document.querySelectorAll('.quiz-details-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            // منطق عرض التفاصيل يمكن إضافته هنا لاحقًا
        });
    });
}

// ===================================
// 2. بدء الاختبار والتحقق من الهوية
// ===================================
function startQuiz(quizId) {
    currentQuizId = quizId;
    document.getElementById('mainContent').style.display = 'none';
    document.querySelector('.luxury-footer').style.display = 'none';
    document.getElementById('verificationScreen').style.display = 'flex';
    document.getElementById('verificationInput').focus();
}

async function verifyIdentity() {
    const verificationInput = document.getElementById('verificationInput');
    const studentCode = verificationInput.value.trim();
    const verifyBtn = document.getElementById('verifyBtn');

    if (!studentCode) {
        if (typeof showNotification === 'function') {
            showNotification('error', 'خطأ في الإدخال', 'الرجاء إدخال رمز التحقق.');
        } else {
            alert('الرجاء إدخال رمز التحقق.');
        }
        return;
    }

    verifyBtn.disabled = true;
    verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';

    try {
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !user) {
            throw new Error('لم يتم العثور على معلومات المستخدم. يرجى تسجيل الدخول مرة أخرى.');
        }

        console.log('التحقق للطالب:', user.id);
        console.log('للاختبار:', currentQuizId);
        console.log('باستخدام الكود:', studentCode);

        const { data: codeData, error: codeError } = await supabaseClient
            .from('student_quiz_codes')
            .select('id')
            .eq('student_id', user.id)
            .eq('quiz_id', currentQuizId)
            .eq('access_code', studentCode);

        if (codeError) {
            throw new Error('حدث خطأ أثناء التواصل مع قاعدة البيانات.');
        }

        if (codeData.length === 0) {
            throw new Error('رمز التحقق غير صحيح أو لا يخص هذا الاختبار.');
        } else if (codeData.length > 1) {
            console.warn('تحذير: تم العثور على أكواد مكررة للطالب في نفس الاختبار.');
        }

        console.log('تم التحقق من الكود بنجاح.');

        const { data: quizData, error: quizError } = await supabaseClient
            .from('quizzes')
            .select('*, questions(*)')
            .eq('id', currentQuizId)
            .single();
            
        if (quizError || !quizData) {
            throw new Error('لم نتمكن من جلب بيانات الاختبار بعد التحقق.');
        }

        // ==== السطر الجديد الذي تمت إضافته للتحقق ====
        console.log('تم جلب بيانات الاختبار:', quizData);
        // ===========================================

        currentQuiz = quizData; 
        isVerified = true;
        document.getElementById('verificationScreen').style.display = 'none';
        verificationInput.value = '';
        showInstructions();

    } catch (error) {
        console.error("خطأ أثناء التحقق:", error);
        if (typeof showNotification === 'function') {
            showNotification('error', 'فشل التحقق', error.message);
        } else {
            alert(error.message);
        }
    } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = 'تحقق';
    }
}


// ===================================
// 3. عرض التعليمات وبدء الاختبار الفعلي
// ===================================
function showInstructions() {
    if (!currentQuiz || !currentQuiz.questions) {
        // حماية إضافية في حال عدم وجود أسئلة
        alert('حدث خطأ: الاختبار الذي تم جلبه لا يحتوي على أسئلة. يرجى مراجعة الأدمن.');
        location.reload(); // إعادة تحميل الصفحة
        return;
    }
    document.getElementById('instructionsTitle').textContent = `تعليمات: ${currentQuiz.title}`;
    document.getElementById('instructionsDuration').textContent = `المدة: ${currentQuiz.time_limit_minutes} دقيقة`;
    document.getElementById('instructionsQuestions').textContent = `عدد الأسئلة: ${currentQuiz.questions.length}`;
    document.getElementById('instructionsScreen').style.display = 'flex';
}

function startActualQuiz() {
    // عرض طبقة الأمان أولاً مثل النهائيات، ثم نُكمل بدء الاختبار
    showSafetyOverlay(function(){
        startActualQuizCore();
    });
}

// النواة الفعلية لبدء الاختبار (منقولة من المنطق السابق)
function startActualQuizCore() {
    if (!currentQuiz || !isVerified || !currentQuiz.questions || currentQuiz.questions.length === 0) {
        alert('لا يمكن بدء الاختبار لعدم وجود أسئلة.');
        return;
    }
    if (isBanned) {
        showBanModal();
        return;
    }
    
    // إيقاف التحديث التلقائي عند بدء الاختبار
    stopAutoRefresh();
    
    // محاذاة مع النهائيات: تأخير تفعيل الحماية وبداية المؤقت حتى الدخول لملء الشاشة
    gracePeriodForFullscreen = true;
    setTimeout(() => { gracePeriodForFullscreen = false; }, 4000);

    document.getElementById('instructionsScreen').style.display = 'none';
    hasExamInitialized = false;
    enterFullscreen();
}

// ===================================
// 4. منطق داخل شاشة الاختبار
// ===================================
function loadQuestion() {
    const question = currentQuiz.questions[currentQuestion];
    if (!question) {
        console.error(`لا يمكن تحميل السؤال رقم ${currentQuestion}. البيانات غير موجودة.`);
        alert('حدث خطأ في تحميل السؤال الحالي.');
        return;
    }
    document.getElementById('questionNumber').textContent = `السؤال ${currentQuestion + 1}`;
    document.getElementById('questionText').textContent = question.question_text;
    document.getElementById('questionCounter').textContent = `${currentQuestion + 1} / ${currentQuiz.questions.length}`;

    const progress = ((currentQuestion + 1) / currentQuiz.questions.length) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;

    const answersContainer = document.getElementById('answersContainer');
    answersContainer.innerHTML = '';

    // عرض صورة السؤال الرئيسية إن وُجدت (حاوية منفصلة عن الاختيارات)
    const imageContainer = document.getElementById('question-image-container');
    if (imageContainer) {
        imageContainer.innerHTML = '';
        if (question.image_url) {
            const img = document.createElement('img');
            img.src = question.image_url;
            img.alt = 'صورة توضيحية للسؤال';
            img.className = 'question-image';
            img.style.cursor = 'pointer';
            img.addEventListener('click', function(){ zoomImage(question.image_url); });
            imageContainer.appendChild(img);
        }
    }

    // finals-style rendering with image support and 2 modes
    const hasImageForQuestion = !!question.image_url;
    const optionsAreTextOnly = Array.isArray(question.options) && question.options.every(opt => typeof opt === 'string' || (opt && opt.type === 'text'));
    const useShortStyle = !hasImageForQuestion && optionsAreTextOnly;

    if (useShortStyle) {
        // Classic short-quiz style (radio labels)
        question.options.forEach((opt, index) => {
            const label = document.createElement('label');
            label.className = 'answer-option';
            const textContent = typeof opt === 'string' ? opt : (opt && opt.content ? opt.content : '');
            label.innerHTML = `
                <div class="answer-letter">${['أ','ب','ج','د'][index]}</div>
                <input type="radio" name="answer" value="${index}">
                <span class="answer-label">${textContent}</span>
            `;
            answersContainer.appendChild(label);
        });

        // restore previous selection
        if (userAnswers[currentQuestion] !== undefined) {
            const selectedInput = document.querySelector(`input[name="answer"][value="${userAnswers[currentQuestion]}"]`);
            if (selectedInput) {
                selectedInput.checked = true;
                selectedInput.closest('.answer-option')?.classList.add('selected');
            }
        }

        // selection events
        document.querySelectorAll('.answer-option').forEach(label => {
            label.addEventListener('click', function () {
                const radio = this.querySelector('input[type="radio"]');
                if (!radio) return;
                radio.checked = true;
                userAnswers[currentQuestion] = parseInt(radio.value, 10);
                document.querySelectorAll('.answer-option').forEach(opt => opt.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
    } else {
        // Finals-style choice cards with optional images and confirm button
        (question.options || []).forEach((choice, index) => {
            const choiceElement = document.createElement('div');
            choiceElement.className = 'choice-container';
            choiceElement.dataset.index = index;

            let choiceContent = '';
            if (typeof choice === 'string' || (choice && choice.type === 'text')) {
                const textVal = typeof choice === 'string' ? choice : (choice.content || '');
                choiceContent = `
                    <div class="choice-content">
                        <div class="answer-letter">${['أ', 'ب', 'ج', 'د'][index]}</div>
                        <span class="answer-label">${textVal}</span>
                    </div>
                `;
            } else if (choice && choice.type === 'image') {
                choiceElement.classList.add('image-choice');
                const src = choice.content || '';
                choiceContent = `
                    <div class="choice-content">
                        <div class="answer-letter">${['أ', 'ب', 'ج', 'د'][index]}</div>
                        <img src="${src}" alt="الاختيار ${index + 1}" class="choice-image" onclick="zoomImage('${src}')">
                    </div>
                `;
            }

            choiceContent += `
                <button class="select-answer-btn" onclick="selectAnswer(${index})">
                    <i class="fas fa-check"></i>
                    اختر الإجابة
                </button>
            `;

            choiceElement.innerHTML = choiceContent;
            answersContainer.appendChild(choiceElement);
        });

        // restore previous selection
        if (userAnswers[currentQuestion] !== undefined) {
            const selectedContainer = document.querySelector(`.choice-container[data-index="${userAnswers[currentQuestion]}"]`);
            if (selectedContainer) {
                selectedContainer.classList.add('selected');
            }
        }
    }

    updateNavigationButtons();
}

// finals-style select handler
function selectAnswer(index) {
    document.querySelectorAll('.choice-container').forEach(container => container.classList.remove('selected'));
    const selectedContainer = document.querySelector(`.choice-container[data-index="${index}"]`);
    if (selectedContainer) {
        selectedContainer.classList.add('selected');
    }
    userAnswers[currentQuestion] = index;
}

// finals-style image zoom overlay
function zoomImage(imageSrc) {
    const overlay = document.createElement('div');
    overlay.className = 'image-zoom-overlay';
    overlay.style.cssText = `
        position: absolute; top:0; left:0; width:100%; height:100%;
        background: rgba(0,0,0,0.95); backdrop-filter: blur(15px);
        z-index: 999999999; display:flex; align-items:center; justify-content:center; cursor:pointer;`;

    const imageContainer = document.createElement('div');
    imageContainer.style.cssText = `position:relative; max-width:98%; max-height:98%; display:flex; align-items:center; justify-content:center; z-index:999999999;`;

    const img = document.createElement('img');
    img.src = imageSrc;
    img.style.cssText = `max-width:100%; max-height:100%; width:auto; height:auto; min-width:80vw; min-height:60vh; border-radius:15px; box-shadow:0 25px 80px rgba(0,0,0,0.7); cursor:default; z-index:999999999; object-fit:contain;`;

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.style.cssText = `position:absolute; top:-20px; right:-20px; width:50px; height:50px; background:linear-gradient(135deg,#FFD700,#FFA500); color:#000; border:none; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:bold; box-shadow:0 8px 25px rgba(255,215,0,0.5); transition:all 0.3s ease; z-index:999999999;`;

    imageContainer.appendChild(img);
    imageContainer.appendChild(closeBtn);
    overlay.appendChild(imageContainer);

    const examContainer = document.getElementById('examScreen');
    if (examContainer) examContainer.appendChild(overlay); else document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target === closeBtn || e.target.closest('button')) {
            overlay.remove();
        }
    });
    const handleEscape = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', handleEscape); } };
    document.addEventListener('keydown', handleEscape);
}

function updateNavigationButtons() {
    document.getElementById('prevBtn').disabled = currentQuestion === 0;
    const isLastQuestion = currentQuestion === currentQuiz.questions.length - 1;
    document.getElementById('nextBtn').style.display = isLastQuestion ? 'none' : 'flex';
    document.getElementById('submitBtn').style.display = isLastQuestion ? 'flex' : 'none';
}

function nextQuestion() {
    if (currentQuestion < currentQuiz.questions.length - 1) {
        currentQuestion++;
        loadQuestion();
    }
}

function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        document.getElementById('timeDisplay').textContent = "00:00";
        submitQuiz();
        return;
    }
    timeLeft--;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timeDisplay').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ===================================
// 5. إنهاء الاختبار وعرض النتائج
// ===================================
function submitQuiz() {
    // لا تسمح بالتسليم إذا كان الطالب محظورًا
    if (isBanned) {
        // إظهار نافذة الحظر إن لم تكن ظاهرة
        const existing = document.getElementById('banModal');
        if (!existing) showBanModal();
        return;
    }
    // إيقاف الحماية أولاً
    isQuizActive = false;
    
    // إيقاف العد التنازلي للتحذير إذا كان يعمل
    if (warningTimerInterval) {
        clearInterval(warningTimerInterval);
        warningTimerInterval = null;
    }
    
    // إخفاء شاشة التحذير إذا كانت ظاهرة
    const warningScreen = document.getElementById('warningScreen');
    if (warningScreen && warningScreen.style.display === 'flex') {
        warningScreen.style.display = 'none';
        warningScreen.classList.remove('active');
    }
    
    // إيقاف المؤقت الرئيسي
    clearInterval(timerInterval);
    
    // الخروج من وضع الشاشة الكاملة
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => {
            console.log('Error exiting fullscreen:', err);
        });
    }
    
    // حساب النتائج وعرضها
    const results = calculateResults();
    showResults(results);
    
    // إعادة بدء التحديث التلقائي بعد انتهاء الاختبار
    startAutoRefresh();
}

function calculateResults() {
    let correctCount = 0;
    currentQuiz.questions.forEach((question, index) => {
        if (userAnswers[index] === question.correct_option) {
            correctCount++;
        }
    });

    const score = Math.round((correctCount / currentQuiz.questions.length) * 100);
    return { correct: correctCount, score: score, total: currentQuiz.questions.length };
}

async function showResults(results) {
    if (isBanned) {
        // ممنوع عرض النتائج عند الحظر
        const examScreen = document.getElementById('examScreen');
        if (examScreen) examScreen.style.display = 'none';
        const existing = document.getElementById('banModal');
        if (!existing) showBanModal();
        return;
    }
    
    // --- START OF CODE TO ADD ---
    try {
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !user) throw new Error("User not found, cannot save score.");

        const attemptData = {
            user_id: user.id,
            quiz_id: currentQuizId, // <--- ID الاختبار الحالي
            score: results.score,   // <--- النسبة المئوية
            xp_earned: results.score // <--- نقاط الخبرة (هنستخدم نفس النسبة)
        };

        const { error: insertError } = await supabaseClient
            .from('quiz_attempts')
            .insert([attemptData]);

        if (insertError) {
            throw insertError;
        }
        
        console.log('تم حفظ محاولة الاختبار بنجاح!');

    } catch (error) {
        console.error('Error saving quiz attempt:', error.message);
        // إظهار إشعار للطالب
        showNotification('error', 'خطأ في الحفظ', 'حدث خطأ أثناء حفظ نتيجتك. يرجى إبلاغ المشرف.');
    }
    // --- END OF CODE TO ADD ---
    
    document.getElementById('examScreen').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'flex';
    
    // تحديث التفاصيل الجديدة
    document.getElementById('totalQuestions').textContent = results.total;
    
    // حساب الوقت المستغرق
    const timeSpent = calculateTimeSpent();
    document.getElementById('timeSpent').textContent = timeSpent;
    
    // تحديث تاريخ التسليم
    const submitDate = new Date().toLocaleDateString('ar-EG');
    document.getElementById('submitDate').textContent = submitDate;
    
    // حالة التصحيح
    document.getElementById('gradingStatus').textContent = 'في انتظار التصحيح';
}

// حساب الوقت المستغرق
function calculateTimeSpent() {
    if (!quizStartTime) return 'غير محدد';
    
    const endTime = Date.now();
    const totalTime = endTime - quizStartTime;
    const minutes = Math.floor(totalTime / 60000);
    const seconds = Math.floor((totalTime % 60000) / 1000);
    
    if (minutes > 0) {
        return `${minutes} دقيقة و ${seconds} ثانية`;
    } else {
        return `${seconds} ثانية`;
    }
}

// ===================================
// 6. ربط الأحداث العامة
// ===================================
function setupGeneralEventListeners() {
    document.getElementById('verifyBtn')?.addEventListener('click', verifyIdentity);
    document.getElementById('startActualQuizBtn')?.addEventListener('click', startActualQuiz);
    document.getElementById('prevBtn')?.addEventListener('click', previousQuestion);
    document.getElementById('nextBtn')?.addEventListener('click', nextQuestion);
    document.getElementById('submitBtn')?.addEventListener('click', submitQuiz);
    
    // معالج الأحداث للعودة للاختبار
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-action="return-to-quiz"]') || e.target.id === 'returnToQuizBtn') {
            returnToQuiz();
        }
    });
    
    // معالج الأحداث للعودة للرئيسية
    document.getElementById('exitBtn')?.addEventListener('click', function() {
        // الخروج من وضع الشاشة الكاملة إذا كان نشطاً
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(err => {
                console.log('Error exiting fullscreen:', err);
            });
        }
        
        // إعادة بدء التحديث التلقائي قبل العودة للصفحة الرئيسية
        startAutoRefresh();
        
        // Hard reload للعودة للصفحة الرئيسية مع مسح cache
        window.location.href = window.location.href + '?t=' + Date.now();
    });
}

// ===================================
// 7. الدوال المساعدة (تبقى كما هي)
// ===================================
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

// ===================================
// 9. نظام الحماية المتقدم
// ===================================

// طبقة الأمان قبل البدء (مطابقة لنهائيات مع تبسيط للنص)
function showSafetyOverlay(onDone) {
    try {
        const existing = document.getElementById('safetyOverlay');
        if (existing) existing.remove();
        const overlay = document.createElement('div');
        overlay.id = 'safetyOverlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:radial-gradient(1200px 600px at 80% -10%, rgba(55,65,81,0.25), transparent 60%), radial-gradient(1200px 600px at 20% 110%, rgba(55,65,81,0.25), transparent 60%), linear-gradient(180deg, rgba(10,12,20,0.96), rgba(10,12,20,0.94));color:#fff;display:flex;align-items:center;justify-content:center;z-index:10000000;font-family:inherit;backdrop-filter:blur(10px);';
        const box = document.createElement('div');
        box.style.cssText = 'max-width:880px;margin:0 16px;background:linear-gradient(180deg, rgba(26,31,54,0.86), rgba(23,28,48,0.88));border:1px solid rgba(245,158,11,0.25);border-radius:16px;padding:32px;box-shadow:0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset;text-align:initial;backdrop-filter:blur(8px);';
        const title = document.createElement('div');
        title.style.cssText = 'font-size:26px;font-weight:900;margin-bottom:18px;color:#fff;display:flex;align-items:center;gap:12px;letter-spacing:0.3px;';
        title.innerHTML = '<i class="fas fa-shield-alt" style="background:linear-gradient(135deg,#f59e0b,#fbbf24);-webkit-background-clip:text;background-clip:text;color:transparent;"></i>'+
            '<span style="background:linear-gradient(135deg,#fde68a,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;">تنبيه أمني قبل بدء الاختبار القصير</span>';
        const msg = document.createElement('div');
        msg.style.cssText = 'font-size:17px;line-height:2.1;margin-bottom:16px;color:#e5e7eb;';
        msg.innerHTML = `
            <div>سيتم تطبيق نظام حماية متقدم خلال الاختبار. يُحظر تماماً:</div>
            <div style="display:flex;flex-direction:column;gap:18px;margin:25px 0;">
                <div style="display:flex;align-items:flex-start;gap:15px;">
                    <i class="fas fa-expand-arrows-alt" style="color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;"></i>
                    <div>الخروج من وضع ملء الشاشة</div>
                </div>
                <div style="display:flex;align-items:flex-start;gap:15px;">
                    <i class="fas fa-keyboard" style="color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;"></i>
                    <div>استخدام الاختصارات المحظورة</div>
                </div>
                <div style="display:flex;align-items:flex-start;gap:15px;">
                    <i class="fas fa-user-secret" style="color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;"></i>
                    <div>أي محاولة غش سيتم تسجيلها</div>
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;margin-top:25px;padding:12px;background-color: rgba(245, 158, 11, 0.1); border-radius: 8px; color: #fbbf24; font-weight: 600;">
                <i class="fas fa-exclamation-triangle"></i>
                <div>قد يؤدي ذلك للحظر المباشر وإبلاغ المسؤولين.</div>
            </div>
        `;
        const actionWrap = document.createElement('div');
        actionWrap.style.cssText = 'display:flex;justify-content:center;margin-top:12px;';
        const startBtn = document.createElement('button');
        startBtn.id = 'safetyStartBtn';
        startBtn.type = 'button';
        startBtn.style.cssText = 'background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#0b1020;border:none;border-radius:10px;padding:12px 22px;font-weight:900;cursor:pointer;box-shadow:0 10px 25px rgba(245,158,11,0.35);transition:transform .15s ease, box-shadow .2s ease;';
        startBtn.textContent = 'ابدأ الاختبار الآن';
        actionWrap.appendChild(startBtn);
        box.appendChild(title);
        box.appendChild(msg);
        box.appendChild(actionWrap);
        overlay.appendChild(box);
        document.body.appendChild(overlay);

        startBtn.addEventListener('mouseenter', function(){ startBtn.style.transform = 'translateY(-2px) scale(1.02)'; startBtn.style.boxShadow = '0 14px 30px rgba(245,158,11,0.45)'; });
        startBtn.addEventListener('mouseleave', function(){ startBtn.style.transform = 'translateY(0) scale(1)'; startBtn.style.boxShadow = '0 10px 25px rgba(245,158,11,0.35)'; });
        startBtn.addEventListener('click', function () {
            overlay.remove();
            if (typeof onDone === 'function') onDone();
        });
    } catch (_) {
        if (typeof onDone === 'function') onDone();
    }
}

// تحسين دعم الشاشة الكاملة
function enterFullscreen() {
    const elem = document.getElementById('examScreen');
    if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => {
            console.log(`Error: ${err.message}`);
            showNotification('warning', 'تنبيه', 'لم نتمكن من الدخول في وضع الشاشة الكاملة.');
        });
    } else if (elem.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }

    // إضافة مستمعي أحداث للشاشة الكاملة
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
}

function handleFullscreenChange() {
    console.log(`EVENT: handleFullscreenChange | isFullscreen: ${!!document.fullscreenElement} | Time: ${Date.now()}`);
    const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
    
    // إغلاق الثغرة الأمنية: إنهاء فترة السماح فورًا عند نجاح الدخول لملء الشاشة
    if (isFullscreen) {
        console.log('Fullscreen has been successfully activated. Grace period is now OFF.');
        gracePeriodForFullscreen = false;
    }
    
    if (isFullscreen) {
        fixFullscreenZIndex();
        if (!hasFullscreenStarted) hasFullscreenStarted = true;
        
        // إظهار تحذير الغش الذكي بعد العودة لملء الشاشة إن وجدت محاولات
        if (cheatingAttempts > 0) {
            if (cheatingWarningTimeoutId) { clearTimeout(cheatingWarningTimeoutId); }
            cheatingWarningTimeoutId = setTimeout(() => { showCheatingWarning(); }, 1000);
        }
        
        if (!hasExamInitialized) {
            // تهيئة الامتحان الآن بعد الدخول لملء الشاشة
            if (!currentQuiz || !currentQuiz.questions || currentQuiz.questions.length === 0) {
                alert('لا يمكن بدء الاختبار لعدم وجود أسئلة.');
                return;
            }
            hasExamInitialized = true;
            isQuizActive = true;
            quizStartTime = Date.now();
            currentQuestion = 0;
            userAnswers = {};
            timeLeft = currentQuiz.time_limit_minutes * 60;
            warningCount = 0;
            cheatingAttempts = 0;
            hasShownCheatingWarning = false;

            const examScreen = document.getElementById('examScreen');
            if (examScreen) examScreen.style.display = 'flex';

            // --- Start of new watermark code ---
            const watermarkContainer = document.createElement('div');
            watermarkContainer.id = 'examWatermark';
            examScreen.appendChild(watermarkContainer);

            function updateWatermark() {
                if (!isQuizActive) {
                    if (watermarkContainer) watermarkContainer.innerHTML = '';
                    return;
                }
                const studentName = document.getElementById('studentName')?.textContent || 'طالب';
                const examId = document.getElementById('examId')?.textContent || 'QUIZ';
                const now = new Date();
                const timestamp = now.toLocaleDateString('ar-EG') + ' ' + now.toLocaleTimeString('ar-EG');
                const watermarkText = `${studentName} - ${examId} - ${timestamp}`;

                let patternHTML = '';
                for (let i = 0; i < 50; i++) {
                     patternHTML += `<div class="watermark-item">${watermarkText}</div>`;
                }
                watermarkContainer.innerHTML = patternHTML;
            }

            updateWatermark(); // Initial call only - no interval

            const examTitle = document.getElementById('examTitle');
            if (examTitle) examTitle.textContent = `الاختبار القصير: ${currentQuiz.title}`;
            const examIdEl = document.getElementById('examId');
            if (examIdEl) examIdEl.textContent = `EXM-${currentQuiz.id}`;

            // تأكد أن نافذة الكتالوج داخل عنصر ملء الشاشة
            try {
                const examScreenEl = document.getElementById('examScreen');
                const catalogModalEl = document.getElementById('catalogModal');
                if (examScreenEl && catalogModalEl && !examScreenEl.contains(catalogModalEl)) {
                    examScreenEl.appendChild(catalogModalEl);
                }
            } catch (_) {}

            // إظهار زر الكتالوج إن وجد
            const catalogBtn = document.getElementById('catalogFooterBtn');
            if (catalogBtn) catalogBtn.style.display = 'inline-flex';

            loadQuestion();
            enableQuizProtection();
            startTimer();
            if (!IS_MOBILE) {
                setTimeout(startDevToolsCheck, 3000);
                setTimeout(startDevToolsTrap, 3000);
            }

            // رسالة بدء خفيفة (يمكن إزالتها لو لا ترغب)
            startSuccessTimeoutId = setTimeout(() => { try { showNotification('success', 'بدء الاختبار', 'حظاً موفقاً!'); } catch(_){} }, 0);
            scheduleReligiousEncouragements();
        }
    } else {
        if (isQuizActive && !gracePeriodForFullscreen) {
            // لا نحاول الدخول تلقائياً لملء الشاشة بدون تفاعل المستخدم
            // نُبقي شاشة التحذير مع زر العودة الذي يستدعي ملء الشاشة عند الضغط
            const help = document.getElementById('questionsFallback');
            if (help) help.classList.remove('active');
            const notificationSystem = document.getElementById('notificationSystem');
            if (notificationSystem) notificationSystem.innerHTML = '';
            // لا تُظهر تحذيراً جديداً إذا كنا داخل فترة التهدئة لنفس الحادثة
            const nowTs = Date.now();
            if (nowTs >= strikeCooldownUntil) {
                showWarning('الخروج من وضع ملء الشاشة ممنوع أثناء الاختبار.');
            } else {
                // أعِد فقط ساعة العدّ التنازلي التحذيرية إن كانت الشاشة مخفية
                const ws = document.getElementById('warningScreen');
                if (ws && ws.style.display !== 'flex') {
                    showWarning('الخروج من وضع ملء الشاشة ممنوع أثناء الامتحان.');
                }
            }
            const catalogBtn = document.getElementById('catalogFooterBtn');
            if (catalogBtn) catalogBtn.style.display = 'none';
            if (cheatingWarningTimeoutId) { clearTimeout(cheatingWarningTimeoutId); cheatingWarningTimeoutId = null; }
        }
    }
}

function fixFullscreenZIndex() {
    const style = document.createElement('style');
    style.innerHTML = `
        :fullscreen { z-index: 99998 !important; }
        :fullscreen .questions-modal { z-index: 999999 !important; }
        :fullscreen #catalogModal { z-index: 999999 !important; }
        :fullscreen #cheatingWarningOverlay { z-index: 1000001 !important; }
        :fullscreen #paletteBtn { z-index: 1000000 !important; }
        :-webkit-full-screen { z-index: 99998 !important; }
        :-webkit-full-screen .questions-modal { z-index: 999999 !important; }
        :-webkit-full-screen #catalogModal { z-index: 999999 !important; }
        :-webkit-full-screen #cheatingWarningOverlay { z-index: 1000001 !important; }
        :-webkit-full-screen #paletteBtn { z-index: 1000000 !important; }
    `;
    document.head.appendChild(style);
}

// جدولة تذكيرات لطيفة أثناء الامتحان (مماثلة للنهائيات)
function scheduleReligiousEncouragements() {
    encouragementScheduleTimeouts.forEach(id => clearTimeout(id));
    encouragementScheduleTimeouts = [];
    const times = [60000, 60000 + 180000, 60000 + 180000 + 240000];
    times.forEach(ms => {
        const id = setTimeout(() => {
            if (!isQuizActive) return;
            const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
            if (!isFs) return;
            const msg = religiousMessages[Math.floor(Math.random() * religiousMessages.length)];
            showNotification('info', 'تذكير طيب', msg);
        }, ms);
        encouragementScheduleTimeouts.push(id);
    });
}

// نافذة تحذير الغش (مثل النهائيات)
function showCheatingWarning() {
    // داخل ملء الشاشة فقط
    const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
    if (!isFullscreen) return;
    const old = document.getElementById('cheatingWarningOverlay');
    if (old) old.remove();
    const overlay = document.createElement('div');
    overlay.id = 'cheatingWarningOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(10px);z-index:10000000;display:flex;align-items:center;justify-content:center;font-family:inherit;';
    const box = document.createElement('div');
    box.style.cssText = 'max-width:500px;margin:0 20px;background:linear-gradient(180deg, rgba(26,31,54,0.95), rgba(15,23,42,0.98));border:2px solid #ef4444;border-radius:16px;padding:32px;box-shadow:0 20px 60px rgba(0,0,0,0.7);text-align:center;backdrop-filter:blur(8px);';
    const icon = document.createElement('div');
    icon.style.cssText = 'font-size:48px;color:#ef4444;margin-bottom:20px;';
    icon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
    const title = document.createElement('div');
    title.style.cssText = 'font-size:24px;font-weight:900;color:#fff;margin-bottom:16px;';
    title.textContent = 'تحذير أمني';
    const msg = document.createElement('div');
    msg.style.cssText = 'font-size:16px;line-height:1.8;color:#e5e7eb;margin-bottom:24px;';
    // رسالة مختلفة حسب عدد المحاولات (مطابقة لنهائيات)
    let messageText = '';
    if (cheatingAttempts === 1) {
        messageText = '<div style="margin-bottom:16px;">تم رصد محاولة للخروج من وضع الاختبار أو استخدام أدوات محظورة.</div><div style="background:rgba(245,158,11,0.1);padding:12px;border-radius:8px;color:#fbbf24;font-weight:600;"><i class="fas fa-exclamation-triangle" style="margin-left:8px;"></i> تحذير أول: تكرار هذا الفعل سيؤدي لإبلاغ المدرس المسؤول.</div>';
    } else if (cheatingAttempts === 2) {
        messageText = '<div style="margin-bottom:16px;">تم رصد محاولة ثانية للخروج من وضع الاختبار أو استخدام أدوات محظورة.</div><div style="background:rgba(239,68,68,0.1);padding:12px;border-radius:8px;color:#fca5a5;font-weight:600;"><i class="fas fa-exclamation-circle" style="margin-left:8px;"></i> تحذير أخير: تكرار هذا الفعل مرة أخرى سيؤدي لحظرك فوراً.</div>';
    } else {
        messageText = '<div style="margin-bottom:16px;">تم رصد محاولة متكررة للخروج من وضع الاختبار أو استخدام أدوات محظورة.</div><div style="background:rgba(239,68,68,0.2);padding:12px;border-radius:8px;color:#ef4444;font-weight:600;"><i class="fas fa-ban" style="margin-left:8px;"></i> تم تجاوز الحد المسموح. سيتم إرسال تقرير للمدرس المسؤول.</div>';
    }
    msg.innerHTML = messageText;
    const ok = document.createElement('button');
    ok.style.cssText = 'background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#0b1020;border:none;border-radius:10px;padding:12px 24px;font-weight:900;cursor:pointer;box-shadow:0 10px 25px rgba(245,158,11,0.35);transition:transform .15s ease, box-shadow .2s ease;font-size:16px;';
    ok.textContent = 'موافق - أكمل الاختبار';
    ok.addEventListener('click', function(){ overlay.remove(); });
    box.appendChild(icon); box.appendChild(title); box.appendChild(msg); box.appendChild(ok);
    overlay.appendChild(box);
    const examScreenEl = document.getElementById('examScreen');
    if (examScreenEl) examScreenEl.appendChild(overlay); else document.body.appendChild(overlay);
}

// ===================================
// 10. دوال نظام الحماية المتقدم
// ===================================

// تفعيل حماية الاختبار - مطابق للاختبارات النهائية
function enableQuizProtection() {
    // finals-style: unified shortcut prevention and essential guards
    document.addEventListener('keydown', preventShortcuts);
    document.addEventListener('contextmenu', function(e){ if (isQuizActive) e.preventDefault(); }, { passive: false });
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleWindowResize);
    // optional: legacy copy/paste/drag protections
    document.addEventListener('copy', preventCopy);
    document.addEventListener('paste', preventPaste);
    document.addEventListener('cut', preventCut);
    document.addEventListener('dragstart', preventDrag);
    document.addEventListener('drop', preventDrop);
    if (!IS_MOBILE) { startDevToolsDetection(); }
}

// معالجة الضغط على المفاتيح
// finals-style keyboard guard
function preventShortcuts(e) {
    if (!isQuizActive) return;
    if (e.key === 'q') return; // allow catalog toggle parity if used
    const isForbiddenKey = e.key === 'PrintScreen' || 
        (e.ctrlKey && e.shiftKey && e.key === 'S') ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.shiftKey && e.key === 'C') ||
        (e.ctrlKey && e.shiftKey && e.key === 'J') ||
        (e.ctrlKey && e.key === 'u') ||
        (e.ctrlKey && e.key === 's') ||
        (e.ctrlKey && e.key === 'p') ||
        (e.ctrlKey && e.key === 'a') ||
        (e.ctrlKey && e.key === 'c') ||
        (e.ctrlKey && e.key === 'v') ||
        (e.ctrlKey && e.key === 'x') ||
        (e.ctrlKey && e.key === 'z') ||
        (e.ctrlKey && e.key === 'y') ||
        (e.ctrlKey && e.key === 'f') ||
        (e.ctrlKey && e.key === 'h') ||
        (e.ctrlKey && e.key === 'g') ||
        (e.ctrlKey && e.key === 'r') ||
        (e.ctrlKey && e.key === 'w') ||
        (e.ctrlKey && e.key === 't') ||
        (e.ctrlKey && e.key === 'n') ||
        (e.altKey && e.key === 'Tab') ||
        (e.altKey && e.key === 'F4') ||
        (e.key === 'F12') ||
        (e.key === 'F5') ||
        (e.key === 'F11') ||
        (e.metaKey && e.key === 's') ||
        (e.metaKey && e.key === 'c') ||
        (e.metaKey && e.key === 'v') ||
        (e.metaKey && e.key === 'a') ||
        (e.metaKey && e.key === 'z');
    if (isForbiddenKey) {
        e.preventDefault();
        e.stopPropagation();
        // use warning screen logic like finals
        showWarning();
        recordCheatingAttempt('forbidden_key', e.key);
        return false;
    }
}

// معالجة رفع المفاتيح
function handleKeyUp(e) {
    if (!isQuizActive) return;
    
    // كشف محاولات فتح أدوات المطور
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        recordCheatingAttempt('devtools_attempt', 'F12_or_Ctrl+Shift+I');
    }
}

// منع القائمة السياقية
function preventContextMenu(e) {
    if (isQuizActive) {
        e.preventDefault();
        recordCheatingAttempt('right_click', 'context_menu');
        return false;
    }
}

// منع النسخ
function preventCopy(e) {
    if (isQuizActive) {
        e.preventDefault();
        recordCheatingAttempt('copy_attempt', 'copy');
        return false;
    }
}

// منع اللصق
function preventPaste(e) {
    if (isQuizActive) {
        e.preventDefault();
        recordCheatingAttempt('paste_attempt', 'paste');
        return false;
    }
}

// منع القطع
function preventCut(e) {
    if (isQuizActive) {
        e.preventDefault();
        recordCheatingAttempt('cut_attempt', 'cut');
        return false;
    }
}

// منع السحب
function preventDrag(e) {
    if (isQuizActive) {
        e.preventDefault();
        return false;
    }
}

// منع الإفلات
function preventDrop(e) {
    if (isQuizActive) {
        e.preventDefault();
        return false;
    }
}

// معالجة محاولة الخروج
function handleBeforeUnload(e) {
    if (isQuizActive) {
        e.preventDefault();
        e.returnValue = 'هل أنت متأكد من الخروج؟ سيتم إنهاء الاختبار.';
        recordCheatingAttempt('exit_attempt', 'beforeunload');
        return e.returnValue;
    }
}

// معالجة فقدان التركيز - مطابق للاختبارات النهائية
function handleWindowBlur() {
    console.log(`%cEVENT: handleBlur | Time: ${Date.now()}`, 'color: #ffcc00;');
    if (isQuizActive && !gracePeriodForFullscreen) {
        blurStartTime = Date.now(); // تسجيل وقت الخروج
        blurCount++; // زيادة عدد مرات الخروج
        const examContent = document.querySelector('.exam-content');
        if (examContent) examContent.classList.add('obscured');
        showWarning('غير مسموح بمغادرة نافذة الامتحان.');
    }
}

// معالجة استعادة التركيز - مطابق للاختبارات النهائية
function handleFocus() {
    if (isQuizActive && blurStartTime > 0) {
        const blurDuration = Date.now() - blurStartTime;
        totalBlurTime += blurDuration;
        
        // إذا تجاوزت المدة 5 ثواني (5000ms) - تحذير شديد
        if (blurDuration > 5000) {
            const remainingTime = Math.max(0, 10 - Math.round(totalBlurTime/1000));
            showWarning(`تم اكتشاف خروج لمدة ${Math.round(blurDuration/1000)} ثانية. الوقت المتبقي قبل الحظر: ${remainingTime} ثانية.`);
        }
        
        const examContent = document.querySelector('.exam-content');
        if (examContent) examContent.classList.remove('obscured');
        blurStartTime = 0; // إعادة تعيين وقت الخروج
    }
}

// معالجة تغيير الرؤية - مطابق للاختبارات النهائية
function handleVisibilityChange() {
    console.log(`%cEVENT: handleVisibilityChange | document.hidden: ${document.hidden} | Time: ${Date.now()}`, 'color: #ffcc00;');
    if (isQuizActive) {
        if (document.hidden) {
            // فقط قم بإيقاف المؤقت وأطلق التحذير إذا لم نكن في فترة السماح
            if (!gracePeriodForFullscreen) {
                showWarning('تم فقدان التركيز على نافذة الامتحان.');
            }
            clearInterval(timerInterval);
        } else {
            // استأنف المؤقت دائمًا عند العودة للنافذة
            startTimer();
        }
    }
}

// معالجة خروج الماوس - مطابق للاختبارات النهائية
function handleMouseLeave() {
    if (isQuizActive && !gracePeriodForFullscreen) showWarning('مؤشر الماوس غادر نافذة الامتحان.');
}

// معالجة تغيير حجم النافذة
function handleWindowResize() {
    if (isQuizActive) {
        const isFullscreen = !!(
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement
        );
        
        if (!isFullscreen && !gracePeriodForFullscreen) {
            recordCheatingAttempt('resize_attempt', 'window_resize');
        }
    }
}

// تسجيل محاولة الغش
function recordCheatingAttempt(type, details) {
    cheatingAttempts++;
    console.log(`Cheating attempt recorded: ${type} - ${details} (Attempt #${cheatingAttempts})`);
    // لا نقوم بالحظر مباشرة من محاولات الغش وحدها؛ نعتمد على عداد التحذير الموحد
    showWarning(`تحذير: ${cheatingAttempts}/3 - ${getWarningMessage(type)}`);
}

// الحصول على رسالة التحذير
function getWarningMessage(type) {
    const messages = {
        'forbidden_key': 'استخدام مفاتيح محظورة',
        'devtools_attempt': 'محاولة فتح أدوات المطور',
        'right_click': 'النقر بالزر الأيمن',
        'copy_attempt': 'محاولة النسخ',
        'paste_attempt': 'محاولة اللصق',
        'cut_attempt': 'محاولة القطع',
        'exit_attempt': 'محاولة الخروج من الاختبار',
        'window_blur': 'فقدان التركيز على النافذة',
        'resize_attempt': 'تغيير حجم النافذة'
    };
    return messages[type] || 'مخالفة أمنية';
}

// كشف أدوات المطور
function startDevToolsDetection() {
    let devtools = false;
    const threshold = 160;
    
    setInterval(() => {
        if (window.outerHeight - window.innerHeight > threshold || 
            window.outerWidth - window.innerWidth > threshold) {
            if (!devtools) {
                devtools = true;
                recordCheatingAttempt('devtools_detected', 'devtools_opened');
            }
        } else {
            devtools = false;
        }
    }, 500);
}

// بدء فحص أدوات المطور
function startDevToolsCheck() {
    if (IS_MOBILE) return;
    
    let devtools = false;
    const threshold = 160;
    
    setInterval(() => {
    if (!isQuizActive) return;
        
        if (window.outerHeight - window.innerHeight > threshold || 
            window.outerWidth - window.innerWidth > threshold) {
            if (!devtools) {
                devtools = true;
                recordCheatingAttempt('devtools_detected', 'devtools_opened');
        }
    } else {
            devtools = false;
        }
    }, 500);
}

// فخ أدوات المطور
function startDevToolsTrap() {
    if (IS_MOBILE) return;
    
    let devtools = false;
    const threshold = 160;
    
    setInterval(() => {
        if (!isQuizActive) return;
        
        if (window.outerHeight - window.innerHeight > threshold || 
            window.outerWidth - window.innerWidth > threshold) {
            if (!devtools) {
                devtools = true;
                recordCheatingAttempt('devtools_trap', 'devtools_trapped');
            }
        } else {
            devtools = false;
        }
    }, 1000);
}

// إظهار تحذير - مطابق للاختبارات النهائية
function showWarning(message) {
    console.error(`%c!!! WARNING TRIGGERED !!! Message: ${message || 'No message'} | Time: ${Date.now()}`, 'font-size: 14px; background: #ff0000; color: #ffffff;');
    if (!isQuizActive) return;
    // finals-like immediate checks
    if (typeof totalBlurTime === 'number' && totalBlurTime > 10000) {
        const ws = document.getElementById('warningScreen');
        if (ws) { ws.style.display = 'none'; ws.classList.remove('active'); }
        banStudent();
        return;
    }
    const warningScreen = document.getElementById('warningScreen');
    const timerEl = document.getElementById('warningTimer');
    const msgEl = document.getElementById('warningMessage');
    if (!warningScreen || !timerEl) return;
    if (message && msgEl) msgEl.textContent = message;
    const isVisible = warningScreen.style.display === 'flex';
    // إذا كانت الشاشة ظاهرة بالفعل: لا تمس المؤقت إن كان يعمل، وإن كان متوقفًا فأعد تشغيله
    if (isVisible) {
        if (warningTimerInterval) {
            return; // المؤقت يعمل بالفعل
        }
        // أعد تشغيل المؤقت من القيمة الحالية أو من 10 كاحتياطي
        let current = 10;
        const spanExisting = timerEl.querySelector('.value');
        if (spanExisting && spanExisting.textContent) {
            const n = parseInt(spanExisting.textContent, 10);
            if (!isNaN(n)) current = n;
        } else if (timerEl.textContent) {
            const n = parseInt(timerEl.textContent, 10);
            if (!isNaN(n)) current = n;
        }
        let warningTime = current;
        warningTimerInterval = setInterval(function () {
            if (!isQuizActive) { clearInterval(warningTimerInterval); warningTimerInterval = null; return; }
            warningTime--;
            const span = timerEl.querySelector('.value');
            if (span) span.textContent = warningTime; else timerEl.textContent = warningTime;
            if (warningTime <= 0) {
                clearInterval(warningTimerInterval);
                warningTimerInterval = null;
                if (isQuizActive) {
                    warningScreen.style.display = 'none';
                    warningScreen.classList.remove('active');
                }
            }
        }, 1000);
        return;
    }
    // بدء تحذير جديد: أوقف أي مؤقت سابق قبل البدء
    if (warningTimerInterval) { clearInterval(warningTimerInterval); warningTimerInterval = null; }
    // تبريد لمنع العد المزدوج لنفس الحادثة
    const nowTs = Date.now();
    if (typeof lastWarningAt === 'number' && nowTs - lastWarningAt < 3000) {
        return;
    }
    lastWarningAt = nowTs;
    // زيادة عداد التحذير فقط (لا نزيد محاولات الغش هنا لتفادي الحظر المبكر)
    warningCount++;
    if (warningCount >= 3) {
        banStudent();
        return;
    }
    warningScreen.style.display = 'flex';
    warningScreen.classList.add('active');
    // countdown without auto fullscreen re-entry
    let warningTime = 10;
    let valueSpan = timerEl.querySelector('.value');
    if (!valueSpan) { valueSpan = document.createElement('span'); valueSpan.className = 'value'; timerEl.innerHTML = ''; timerEl.appendChild(valueSpan); }
    valueSpan.textContent = warningTime;
    warningTimerInterval = setInterval(function () {
        if (!isQuizActive) { clearInterval(warningTimerInterval); warningTimerInterval = null; return; }
        // لا نجمد المؤقت عند فقدان التركيز؛ يبقى عقابي
        warningTime--;
        const span = timerEl.querySelector('.value');
        if (span) span.textContent = warningTime; else timerEl.textContent = warningTime;
        if (warningTime <= 0) {
            clearInterval(warningTimerInterval);
            warningTimerInterval = null;
            if (isQuizActive) {
                warningScreen.style.display = 'none';
                warningScreen.classList.remove('active');
            }
        }
    }, 1000);
}

// حظر الطالب - مطابق للاختبارات النهائية بالضبط
function banStudent() {
    console.log(`%cSTUDENT BANNED | Total blur time: ${totalBlurTime}ms | Blur count: ${blurCount}`, 'color: #ff0000;');
    
    // وضع علامة الحظر
    isBanned = true;
    // إيقاف الامتحان
    isQuizActive = false;
    clearInterval(timerInterval);
    
    // إيقاف عداد التحذير إن وُجد
    if (warningTimerInterval) {
        clearInterval(warningTimerInterval);
        warningTimerInterval = null;
    }
    
    // إخفاء جميع شاشات الامتحان
    const examScreen = document.getElementById('examScreen');
    if (examScreen) examScreen.style.display = 'none';
    const warningScreen = document.getElementById('warningScreen');
    if (warningScreen) { warningScreen.style.display = 'none'; warningScreen.classList.remove('active'); }
    const instructionsScreen = document.getElementById('instructionsScreen');
    if (instructionsScreen) instructionsScreen.style.display = 'none';
    
    // الخروج من وضع ملء الشاشة فورًا
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
    
    // إظهار نافذة الحظر
    showBanModal();
    
    // إرسال تقرير للمسؤولين (يمكن تطويره لاحقاً)
    reportToAdmin();
}

// دالة إظهار نافذة الحظر - تصميم شركة تقنية (مطابق للاختبارات النهائية)
function showBanModal() {
    // إنشاء overlay نظيف (تصميم Google/Microsoft)
    const banOverlay = document.createElement('div');
    banOverlay.id = 'banModal';
    banOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(8px);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Tajawal', sans-serif;
    `;

    // إنشاء محتوى النافذة (تصميم نظيف وحديث)
    const banContent = document.createElement('div');
    banContent.style.cssText = `
        background: #ffffff;
        border-radius: 16px;
        padding: 48px;
        max-width: 520px;
        width: 90%;
        text-align: center;
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05);
        animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;

    banContent.innerHTML = `
        <div style="margin-bottom: 32px;">
            <div style="
                width: 80px;
                height: 80px;
                background: #fef2f2;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 24px;
                border: 1px solid #fecaca;
            ">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </div>
            <h1 style="
                color: #111827;
                font-size: 24px;
                font-weight: 600;
                margin: 0 0 16px 0;
                line-height: 1.3;
            ">
                تم منعك من دخول الامتحان
            </h1>
        </div>
        
        <div style="
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 32px;
            text-align: right;
        ">
            <p style="
                color: #374151;
                font-size: 16px;
                margin: 0;
                line-height: 1.6;
            ">
                لقد تم منعك من دخول الامتحان لأنك لم تستوفي شروط سياسة الأمان المطلوبة
            </p>
        </div>
        
        <div style="
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 32px;
        ">
            <p style="
                color: #dc2626;
                font-size: 14px;
                margin: 0;
                text-align: center;
                font-weight: 500;
            ">
                سيتم إبلاغ المشرفين بذلك التصرف
            </p>
        </div>
        
        <button id="banModalOkBtn" style="
            background: #dc2626;
            color: white;
            border: none;
            padding: 12px 32px;
            font-size: 16px;
            font-weight: 500;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-family: 'Tajawal', sans-serif;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        " onmouseover="this.style.background='#b91c1c'; this.style.transform='translateY(-1px)'" onmouseout="this.style.background='#dc2626'; this.style.transform='translateY(0)'">
            موافق - فهمت
        </button>
    `;

    banOverlay.appendChild(banContent);
    document.body.appendChild(banOverlay);

    // إضافة CSS للأنيميشن
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: scale(0.95) translateY(-20px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }
    `;
    document.head.appendChild(style);

    // عند الموافقة: أخفِ شاشة الامتحان وأظهر المحتوى الرئيسي والفوتر ثم أغلق النافذة
    document.getElementById('banModalOkBtn').addEventListener('click', () => {
        try { document.getElementById('banModalOkBtn').blur(); } catch(_) {}
        try {
            const examEl = document.getElementById('examScreen');
            if (examEl) examEl.style.display = 'none';
            const main = document.getElementById('mainContent');
            if (main) main.style.display = 'block';
            const footer = document.querySelector('.luxury-footer');
            if (footer) footer.style.display = 'block';
        } catch(_) {}
        try { document.body.removeChild(banOverlay); } catch(_) {}
        try { document.head.removeChild(style); } catch(_) {}
        // إعادة بدء التحديث التلقائي قبل إعادة تحميل الصفحة
        startAutoRefresh();
        // تحديث كامل للصفحة لضمان إعادة تهيئة جميع الأكواد
        setTimeout(() => { window.location.reload(); }, 100);
    });
}

// إرسال تقرير للمسؤولين
function reportToAdmin() {
    const report = {
        studentId: localStorage.getItem('studentId') || 'غير محدد',
        studentName: localStorage.getItem('studentName') || 'غير محدد',
        quizId: currentQuizId,
        quizTitle: currentQuiz ? currentQuiz.title : 'غير محدد',
        violations: cheatingAttempts,
        warnings: warningCount,
        totalBlurTime: totalBlurTime,
        blurCount: blurCount,
        timestamp: new Date().toISOString()
    };
    
    console.log('REPORT TO ADMIN:', report);
    // هنا يمكن إرسال التقرير للخادم
}

// العودة للاختبار - مطابق للاختبارات النهائية
function returnToQuiz() {
    const warningScreen = document.getElementById('warningScreen');
    if (warningScreen) {
        warningScreen.style.display = 'none';
        warningScreen.classList.remove('active');
    }
    // عند الحظر لا عودة للاختبار
    if (isBanned) {
        const existing = document.getElementById('banModal');
        if (!existing) showBanModal();
        return;
    }
    // العودة لملء الشاشة بدلاً من إغلاق التحذير فقط
    if (isQuizActive) {
        enterFullscreen();
    }
}

// إنهاء الاختبار
function endQuiz() {
    isQuizActive = false;
    
    // إزالة مستمعي الأحداث
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
    document.removeEventListener('contextmenu', preventContextMenu);
    document.removeEventListener('copy', preventCopy);
    document.removeEventListener('paste', preventPaste);
    document.removeEventListener('cut', preventCut);
    document.removeEventListener('dragstart', preventDrag);
    document.removeEventListener('drop', preventDrop);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    window.removeEventListener('blur', handleWindowBlur);
    window.removeEventListener('resize', handleWindowResize);
    
    // إخفاء شاشة التحذير تلقائياً عند انتهاء الامتحان
    const warningScreen = document.getElementById('warningScreen');
    if (warningScreen) {
        warningScreen.style.display = 'none';
        warningScreen.classList.remove('active');
    }
    
    // إيقاف العد التنازلي للتحذير
    if (warningTimerInterval) {
        clearInterval(warningTimerInterval);
        warningTimerInterval = null;
    }
    
    // إخفاء شاشة الاختبار دائمًا، وحظر أي تفاعل إن كان محظورًا
    const examScreen = document.getElementById('examScreen');
    if (examScreen) examScreen.style.display = 'none';
    if (isBanned) {
        // عند الحظر لا تظهر شاشة النتائج، بل نافذة الحظر فقط
        const resultsScreen = document.getElementById('resultsScreen');
        if (resultsScreen) resultsScreen.style.display = 'none';
        const existing = document.getElementById('banModal');
        if (!existing) showBanModal();
        return;
    }
    
    // إظهار رسالة للطالب الغشاش بدلاً من واجهة الدرجات
    showCheaterMessage();
}

// إظهار رسالة للطالب الغشاش
function showCheaterMessage() {
    // إنشاء شاشة رسالة الغشاش
    const cheaterScreen = document.createElement('div');
    cheaterScreen.id = 'cheaterScreen';
    cheaterScreen.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100000;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    `;
    
    const messageBox = document.createElement('div');
    messageBox.style.cssText = `
        background: linear-gradient(135deg, #1f2937, #374151);
        border: 2px solid #ef4444;
        border-radius: 20px;
        padding: 40px;
        text-align: center;
        max-width: 500px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    `;
    
    const icon = document.createElement('div');
    icon.style.cssText = `
        font-size: 64px;
        color: #ef4444;
        margin-bottom: 20px;
    `;
    icon.innerHTML = '<i class="fas fa-ban"></i>';
    
    const title = document.createElement('h2');
    title.style.cssText = `
        color: #ef4444;
        font-size: 28px;
        font-weight: bold;
        margin-bottom: 20px;
    `;
    title.textContent = 'تم إنهاء الاختبار';
    
    const message = document.createElement('div');
    message.style.cssText = `
        color: #e5e7eb;
        font-size: 18px;
        line-height: 1.6;
        margin-bottom: 30px;
    `;
    message.innerHTML = `
        <p>تم اكتشاف محاولات متعددة للغش أثناء الاختبار.</p>
        <p style="color: #fbbf24; font-weight: bold; margin-top: 15px;">
            سيتم إرسال تقرير مفصل للمشرفين المسؤولين عن تصحيح درجاتك.
        </p>
        <p style="color: #9ca3af; font-size: 16px; margin-top: 15px;">
            يرجى التواصل مع المشرفين للحصول على معلومات إضافية.
        </p>
    `;
    
    const okButton = document.createElement('button');
    okButton.style.cssText = `
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        border: none;
        border-radius: 10px;
        padding: 15px 30px;
        font-size: 18px;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.2s ease;
    `;
    okButton.textContent = 'موافق';
    okButton.addEventListener('click', function() {
        // إعادة بدء التحديث التلقائي قبل العودة للصفحة الرئيسية
        startAutoRefresh();
        
        // Hard reload للعودة للصفحة الرئيسية مع مسح cache
        window.location.href = window.location.href + '?t=' + Date.now();
    });
    
    okButton.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
    });
    
    okButton.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
    
    messageBox.appendChild(icon);
    messageBox.appendChild(title);
    messageBox.appendChild(message);
    messageBox.appendChild(okButton);
    cheaterScreen.appendChild(messageBox);
    
    document.body.appendChild(cheaterScreen);
}

// ===================================
// 11. إضافة CSS للعلامة المائية
// ===================================
function addWatermarkCSS() {
    const style = document.createElement('style');
    style.innerHTML = `
        /* --- Anti-Cheating Watermark - مطابق للاختبارات النهائية --- */
        #examWatermark {
            position: absolute;
            inset: 0;
            z-index: 1000; /* Must be above content, but below modals */
            overflow: hidden;
            pointer-events: none;
            display: flex;
            flex-wrap: wrap;
            justify-content: space-around;
            align-content: space-around;
            opacity: 0.12; /* Lowered opacity */
        }

        .watermark-item {
            color: var(--text-muted);
            font-size: clamp(0.8rem, 1.5vw, 1rem);
            font-weight: 600;
            transform: rotate(-30deg) scale(1.1);
            padding: 50px;
            white-space: nowrap;
        }
    `;
    document.head.appendChild(style);
}

// إضافة CSS عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    addWatermarkCSS();
});

// ===================================
// نظام الفلاتر للاختبارات
// ===================================
const activeFilters = {
    subject: 'all',
    level: 'all',
    duration: 'all',
    status: 'all'
};

// DOM Elements للفلاتر
let subjectFilter, levelFilter, durationFilter, statusFilter, quizCards;

function setupFilterEventListeners() {
    // تهيئة العناصر
    subjectFilter = document.getElementById('subjectFilter');
    levelFilter = document.getElementById('levelFilter');
    durationFilter = document.getElementById('durationFilter');
    statusFilter = document.getElementById('statusFilter');
    quizCards = document.querySelectorAll('.quiz-card');

    // ربط الفلاتر المنسدلة
    subjectFilter?.addEventListener('change', applyAllFilters);
    levelFilter?.addEventListener('change', applyAllFilters);
    durationFilter?.addEventListener('change', applyAllFilters);
    statusFilter?.addEventListener('change', applyAllFilters);

    // تطبيق الفلاتر المبدئية
    applyAllFilters();
}

// الدالة المركزية لتطبيق كل الفلاتر
function applyAllFilters() {
    // تحديث كائن الفلاتر
    updateActiveFilters();

    let visibleCount = 0;

    // المرور على كل اختبار وتطبيق منطق الفلترة
    quizCards.forEach(card => {
        const cardData = {
            subject: card.dataset.subject || '',
            level: card.dataset.level || '',
            duration: card.dataset.duration || '',
            status: card.dataset.status || ''
        };

        let shouldShow = true;

        // التحقق من المادة
        if (activeFilters.subject !== 'all' && activeFilters.subject !== cardData.subject) {
            shouldShow = false;
        }
        // التحقق من المستوى
        if (activeFilters.level !== 'all' && activeFilters.level !== cardData.level) {
            shouldShow = false;
        }
        // التحقق من المدة
        if (activeFilters.duration !== 'all' && activeFilters.duration !== cardData.duration) {
            shouldShow = false;
        }
        // التحقق من الحالة
        if (activeFilters.status !== 'all' && activeFilters.status !== cardData.status) {
            shouldShow = false;
        }

        // إظهار أو إخفاء الاختبار
        if (shouldShow) {
            card.classList.remove('hidden');
            card.classList.add('visible');
            visibleCount++;
        } else {
            card.classList.remove('visible');
            card.classList.add('hidden');
        }
    });

    // عرض رسالة جميلة عند الفلترة
    showFilterNotification(visibleCount);
}

// دالة مساعدة لتحديث كائن الفلاتر
function updateActiveFilters() {
    activeFilters.subject = subjectFilter?.value || 'all';
    activeFilters.level = levelFilter?.value || 'all';
    activeFilters.duration = durationFilter?.value || 'all';
    activeFilters.status = statusFilter?.value || 'all';
}

// دالة لعرض رسائل الفلترة الجميلة
function showFilterNotification(visibleCount) {
    const totalCount = quizCards.length;
    
    let message = '';
    let icon = 'fas fa-filter';
    let type = 'info';
    
    // تحديد الرسالة حسب الفلاتر النشطة
    if (activeFilters.subject !== 'all' || activeFilters.level !== 'all' || 
        activeFilters.duration !== 'all' || activeFilters.status !== 'all') {
        
        const filterTexts = [];
        
        if (activeFilters.subject !== 'all') {
            const subjectTexts = {
                'physics': 'الفيزياء',
                'chemistry': 'الكيمياء',
                'biology': 'الأحياء',
                'mathematics': 'الرياضيات'
            };
            filterTexts.push(subjectTexts[activeFilters.subject] || activeFilters.subject);
        }
        
        if (activeFilters.level !== 'all') {
            const levelTexts = {
                'beginner': 'مبتدئ',
                'intermediate': 'متوسط',
                'advanced': 'متقدم'
            };
            filterTexts.push(levelTexts[activeFilters.level] || activeFilters.level);
        }
        
        if (activeFilters.duration !== 'all') {
            const durationTexts = {
                'short': 'أقل من 10 دقائق',
                'medium': '10-30 دقيقة',
                'long': 'أكثر من 30 دقيقة'
            };
            filterTexts.push(durationTexts[activeFilters.duration] || activeFilters.duration);
        }
        
        if (activeFilters.status !== 'all') {
            const statusTexts = {
                'available': 'متاح',
                'in-progress': 'قيد التقدم',
                'completed': 'مكتمل'
            };
            filterTexts.push(statusTexts[activeFilters.status] || activeFilters.status);
        }
        
        if (visibleCount > 0) {
            message = `تم العثور على ${visibleCount} اختبار من ${totalCount} بناءً على: ${filterTexts.join(' • ')}`;
            icon = 'fas fa-search';
            type = 'success';
        } else {
            message = `لم يتم العثور على اختبارات تطابق: ${filterTexts.join(' • ')}`;
            icon = 'fas fa-exclamation-triangle';
            type = 'error';
        }
    } else {
        message = `عرض جميع الاختبارات (${totalCount} اختبار)`;
        icon = 'fas fa-list';
        type = 'info';
    }
    
    // تم إزالة الإشعارات القديمة
}

// ===================================
// تهيئة أزرار الهيدر (Header Buttons)
// ===================================
function setupHeaderButtons() {
    // فتح نافذة PRO
    const proButton = document.getElementById('proButton');
    const proModal = document.getElementById('proModal');
    if (proButton && proModal) {
        proButton.addEventListener('click', () => {
            proModal.classList.add('active');
        });
        // إغلاق عند الضغط خارج المحتوى
        proModal.addEventListener('click', (e) => {
            if (e.target === proModal) {
                proModal.classList.remove('active');
            }
        });
        // أزرار الإغلاق والاختيار
        const closeBtn = proModal.querySelector('.pro-modal-close');
        closeBtn?.addEventListener('click', () => proModal.classList.remove('active'));
        proModal.querySelectorAll('.pro-plan-button').forEach(button => {
            button.addEventListener('click', function () {
                const plan = this.closest('.pro-plan').querySelector('.pro-plan-name')?.textContent?.trim();
                const price = this.closest('.pro-plan').querySelector('.new-price')?.textContent?.trim() || this.closest('.pro-plan').querySelector('.pro-plan-price')?.textContent?.trim();
                alert(`تم اختيار باقة ${plan} بسعر ${price} جنيه مصري`);
                proModal.classList.remove('active');
            });
        });
    }

    // تبديل القائمة الجانبية
    function toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');
        const mainContent = document.getElementById('mainContent');
        
        if (sidebar && overlay && mainContent) {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            mainContent.classList.toggle('sidebar-open');
        }
    }
    
    // إغلاق القائمة عند النقر على التغميق
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            toggleSidebar();
        });
    }
    
    // زر القائمة للموبايل
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            toggleSidebar();
        });
    }

    // زر الإشعارات
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', () => {
            window.location.href = '../صفحة الإشعارات/index.html';
        });
    }

    // ربط القائمة المنسدلة للمستخدم
    setupUserMenu();
}

function setupUserMenu() {
    const userSection = document.querySelector('.user-section');
    if (userSection) {
        userSection.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleUserMenu(event);
        });
    }
    
    document.addEventListener('click', function (event) {
        const userDropdown = document.getElementById('userDropdown');
        const overlay = document.getElementById('pageOverlay');
        if (!userDropdown || !overlay) return;
        
        const isClickInsideDropdown = userDropdown.contains(event.target);
        const isClickInsideProfileTrigger = userSection && userSection.contains(event.target);

        if (userDropdown.classList.contains('user-dropdown-show') && !isClickInsideDropdown && !isClickInsideProfileTrigger) {
            userDropdown.classList.remove('user-dropdown-show');
            overlay.classList.remove('active');
        }
    });
}

function toggleUserMenu(event) {
    if (event) { event.stopPropagation(); }
    const dropdown = document.getElementById('userDropdown');
    const overlay = document.getElementById('pageOverlay');
    if (!dropdown || !overlay) return;

    const isOpening = !dropdown.classList.contains('user-dropdown-show');

    if (isOpening) {
        // Reset styles FIRST
        dropdown.style.left = '';
        dropdown.style.right = '';

        // Add show class and overlay active class
        dropdown.classList.add('user-dropdown-show');
        overlay.classList.add('active');

        // Then calculate position
        setTimeout(() => {
            const rect = dropdown.getBoundingClientRect();
            const viewportWidth = window.innerWidth;

            if (rect.left < 0) {
                dropdown.style.left = '0px';
                dropdown.style.right = 'auto';
            } else if (rect.right > viewportWidth) {
                dropdown.style.right = '0px';
                dropdown.style.left = 'auto';
            }
        }, 0);
    } else {
        // Just remove classes if closing via trigger
        dropdown.classList.remove('user-dropdown-show');
        overlay.classList.remove('active');
    }
}

// Export for onclick handlers
window.toggleUserMenu = toggleUserMenu;