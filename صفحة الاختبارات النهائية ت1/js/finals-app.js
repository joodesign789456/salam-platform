(function () {
    // جميع منطق الامتحان والحماية داخل IIFE

    // ===================================
    // تهيئة Supabase Client (يجب أن يكون أول شيء)
    // ===================================
    const supabaseUrl = 'https://bsoztdwiagcdxjcwtabt.supabase.co';
    const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb3p0ZHdpYWdjZHhqY3d0YWJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2NzI2NTYsImV4cCI6MjA3NDI0ODY1Nn0.fxEfuLLQLzt0ct6hdo9ZwatGr6Mi35X3Sn14HaiQP7s';
    const supabaseClient = supabase.createClient(supabaseUrl, supabaseAnonKey);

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
                    
                    // تحديث اسم الطالب في شاشة الامتحان
                    const studentName = document.getElementById('studentName');
                    if (studentName) studentName.textContent = cachedProfile.full_name;
                    
                    // تحديث اسم الطالب في الشهادة
                    const certificateStudentName = document.getElementById('certificateStudentName');
                    if (certificateStudentName) certificateStudentName.textContent = cachedProfile.full_name;
                }
                if (cachedProfile.avatar_url) {
                    // 1. جلب الرابط المكيش (اللي ممكن يكون فيه ?t=...)
                    const cachedUrl = cachedProfile.avatar_url;

                    // 2. تنظيف الرابط (عشان نضمن إننا نضيف مقاسات صح)
                    const cleanUrl = cachedUrl.split('?')[0];

                    // 3. إنشاء رابط بالمقاس + الصيغة المطلوبة للهيدر (صورة صغيرة)
                    const headerAvatarUrl = cleanUrl + '?width=64&height=64&format=webp';

                    // 4. تحديث صورة الهيدر
                    const headerUserAvatar = document.querySelector('.user-avatar');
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
            let displayName = '';
            
            if (headerUserNameElement) {
                if (profileData?.full_name) {
                    displayName = profileData.full_name;
                    headerUserNameElement.textContent = displayName;
                } else {
                    const userMetadata = userInfo.user_metadata;
                    displayName = (userMetadata?.first_name && userMetadata?.last_name)
                        ? `${userMetadata.first_name} ${userMetadata.last_name}`
                        : userInfo.email || 'مستخدم';
                    headerUserNameElement.textContent = displayName;
                }
            }

            // تحديث اسم الطالب في شاشة الامتحان
            if (displayName) {
                const studentName = document.getElementById('studentName');
                if (studentName) studentName.textContent = displayName;
                
                // تحديث اسم الطالب في الشهادة
                const certificateStudentName = document.getElementById('certificateStudentName');
                if (certificateStudentName) certificateStudentName.textContent = displayName;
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

    let currentFinal = null;
    let currentQuestion = 0;
    let userAnswers = {};
    let timeLeft = 0;
    let timerInterval = null;
    let warningCount = 0;
    let isFinalActive = false;
    let isVerified = false;
    let finalStartTime = null;
    let lastWindowSize = { w: window.innerWidth, h: window.innerHeight };
    let envListeners = { blur: null, mouseleave: null, resize: null, copy: null, paste: null };
    let gracePeriodForFullscreen = false;
    let hasFullscreenStarted = false;
    let hasExamInitialized = false;
    let lastWarningAt = 0;
    // زمن التهدئة بين الضربات لنفس الحادثة حتى لا تُحتسب ضربات متعددة لنفس الخروج
    const WARNING_COOLDOWN_MS = 10000;
    let strikeCooldownUntil = 0;
    let cheatingAttempts = 0;
    let hasShownCheatingWarning = false;
    let keyboardHelpTimeoutId = null;
    let cheatingWarningTimeoutId = null;
    let startSuccessTimeoutId = null;
    let encouragementScheduleTimeouts = [];
    let blurStartTime = 0;
    let totalBlurTime = 0;
    let blurCount = 0;
    let isBanned = false;
    
    // متغيرات التحديث التلقائي
    let autoRefreshInterval = null;
    let lastRefreshTime = Date.now();
    let refreshInterval = 30000; // 30 ثانية
    const religiousMessages = [
        'اذكر الله وتوكل عليه، ستُفتح لك أبواب الفهم.',
        'اللهم لا سهل إلا ما جعلته سهلاً، ويسّر لي أمري.',
        'استعن بالله ولا تعجز، خطوة بخطوة تصل.',
        'حافظ على هدوئك، النية الصادقة تعين على الإتقان.',
        'تذكّر: مَن جدّ وجد، ومن زرع حصد. استمر!',
        'لا تقلق من الخطأ، التعلّم نعمة، وقل: رب زدني علماً.',
        'وقتك بركة، رتّبه واحتسب الأجر في سعيك.',
        'أحسن الظن بالله، النجاح رزقٌ يُؤخذ بالأسباب.',
        'النظام والتركيز عبادة حين تُبتغى بها مرضاة الله.',
        'سرّ التوفيق: دعاء الوالدين والعمل بجد.'
    ];
    let warningTimerInterval = null;
    let currentQuiz = null; // متغير لتخزين بيانات الاختبار من Supabase

    // دالة تحميل وعرض الاختبارات النهائية من Supabase
    async function loadAndDisplayFinals() {
        const finalsGrid = document.querySelector('.finals-grid');
        const loadingMessage = document.getElementById('loadingMessage');

        try {
            const { data: quizzes, error } = await supabaseClient
                .from('quizzes')
                .select('*')
                .eq('quiz_type', 'final');

            if (error) throw error;

            if (loadingMessage) loadingMessage.style.display = 'none';
            finalsGrid.innerHTML = '';

            if (quizzes.length === 0) {
                finalsGrid.innerHTML = `
                    <div class="no-quizzes-message">
                        <i class="fas fa-clipboard-list no-quizzes-icon"></i>
                        <h3>لا توجد اختبارات نهائية متاحة حالياً</h3>
                        <p>سيتم إضافة اختبارات جديدة قريباً.</p>
                    </div>`;
            } else {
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

                const cards = quizzesWithQuestions.map(quiz => createFinalCard(quiz));
                cards.forEach(card => finalsGrid.appendChild(card));
                addFinalEventListeners();
                
                // تحديث وقت آخر تحديث
                lastRefreshTime = Date.now();
            }
        } catch (error) {
            console.error('خطأ في تحميل الاختبارات النهائية:', error);
            if (loadingMessage) loadingMessage.style.display = 'none';
            finalsGrid.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle error-icon"></i>
                    <h3>حدث خطأ في تحميل الاختبارات النهائية</h3>
                    <p>يرجى المحاولة مرة أخرى أو التواصل مع الدعم الفني.</p>
                    <button onclick="location.reload()" class="retry-btn">
                        <i class="fas fa-redo"></i>
                        إعادة المحاولة
                    </button>
                </div>`;
        }
    }
    
    // دالة التحديث التلقائي للاختبارات
    async function autoRefreshFinals() {
        // لا نحدث إذا كان المستخدم في امتحان
        if (isFinalActive || isVerified) {
            console.log('⏸️ تخطي التحديث - المستخدم في امتحان');
            return;
        }
        
        try {
            console.log('🔄 تحديث تلقائي للاختبارات...');
            
            const { data: quizzes, error } = await supabaseClient
                .from('quizzes')
                .select('*')
                .eq('quiz_type', 'final');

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
            const finalsGrid = document.querySelector('.finals-grid');
            const currentCards = finalsGrid.querySelectorAll('.final-card');
            const currentCount = currentCards.length;
            const newCount = quizzesWithQuestions.length;
            
            if (currentCount !== newCount) {
                console.log(`📊 تغيير في عدد الاختبارات: ${currentCount} → ${newCount}`);
                
                // إعادة تحميل البطاقات
                finalsGrid.innerHTML = '';
                
                if (quizzesWithQuestions.length === 0) {
                    finalsGrid.innerHTML = `
                        <div class="no-quizzes-message">
                            <i class="fas fa-clipboard-list no-quizzes-icon"></i>
                            <h3>لا توجد اختبارات نهائية متاحة حالياً</h3>
                            <p>سيتم إضافة اختبارات جديدة قريباً.</p>
                        </div>`;
                } else {
                    const cards = quizzesWithQuestions.map(quiz => createFinalCard(quiz));
                    cards.forEach(card => finalsGrid.appendChild(card));
                    addFinalEventListeners();
                }
                
                // إظهار إشعار بالتحديث
                showNotification('info', 'تم التحديث', `تم تحديث قائمة الاختبارات. العدد الحالي: ${newCount} اختبار.`);
            }
            
            lastRefreshTime = Date.now();
            
        } catch (error) {
            console.error('❌ خطأ في التحديث التلقائي:', error);
        }
    }
    
    // دالة بدء التحديث التلقائي
    function startAutoRefresh() {
        if (autoRefreshInterval) {
            clearInterval(autoRefreshInterval);
        }
        
        autoRefreshInterval = setInterval(autoRefreshFinals, refreshInterval);
        console.log(`🔄 بدء التحديث التلقائي كل ${refreshInterval / 1000} ثانية`);
    }
    
    // دالة إيقاف التحديث التلقائي
    function stopAutoRefresh() {
        if (autoRefreshInterval) {
            clearInterval(autoRefreshInterval);
            autoRefreshInterval = null;
            console.log('⏹️ إيقاف التحديث التلقائي');
        }
    }

    // دالة إنشاء بطاقة اختبار نهائي
    function createFinalCard(quiz) {
        const card = document.createElement('div');
        card.className = 'final-card';
        
        // تحديد نوع البطاقة بناءً على البيانات
        let badgeClass = 'optional';
        let badgeText = 'اختياري';
        
        // فحص إذا كان الاختبار جديد (تم إنشاؤه خلال آخر 7 أيام)
        const isNew = quiz.created_at && (Date.now() - new Date(quiz.created_at).getTime()) < (7 * 24 * 60 * 60 * 1000);
        
        if (isNew) {
            badgeClass = 'new';
            badgeText = 'جديد';
        } else if (quiz.is_required) {
            badgeClass = 'required';
            badgeText = 'إجباري';
        } else if (quiz.is_important) {
            badgeClass = 'important';
            badgeText = 'مهم';
        } else if (quiz.is_popular) {
            badgeClass = 'popular';
            badgeText = 'شائع';
        }

        // تحديد مستوى الصعوبة
        let difficultyText = 'متوسط';
        if (quiz.difficulty_level === 'easy') difficultyText = 'سهل';
        else if (quiz.difficulty_level === 'hard') difficultyText = 'صعب';
        else if (quiz.difficulty_level === 'advanced') difficultyText = 'متقدم';

        card.innerHTML = `
            <div class="final-header">
                <div>
                    <h3 class="final-title">${quiz.title}</h3>
                    <span class="final-badge ${badgeClass}">${badgeText}</span>
                </div>
            </div>
            <p class="final-description">${quiz.description || 'اختبار نهائي شامل'}</p>
            <div class="final-details">
                <div class="final-detail">
                    <i class="fas fa-clock"></i>
                    <span>${quiz.time_limit_minutes} دقيقة</span>
                </div>
                <div class="final-detail">
                    <i class="fas fa-question-circle"></i>
                    <span>${quiz.questions_count} سؤال</span>
                </div>
                <div class="final-detail">
                    <i class="fas fa-signal"></i>
                    <span>${difficultyText}</span>
                </div>
                <div class="final-detail">
                    <i class="fas fa-percentage"></i>
                    <span>${quiz.passing_score || 70}% للنجاح</span>
                </div>
            </div>
            <div class="final-actions">
                <button type="button" class="final-btn secondary" data-action="final-details" data-final-id="${quiz.id}">تفاصيل</button>
                <button type="button" class="final-btn primary" data-action="start-final" data-final-id="${quiz.id}">ابدأ الاختبار</button>
            </div>
        `;
        
        return card;
    }

    // دالة إضافة مستمعي الأحداث للبطاقات
    function addFinalEventListeners() {
        document.querySelectorAll('[data-action="start-final"]').forEach(btn => {
            btn.addEventListener('click', function() {
                const finalId = this.getAttribute('data-final-id');
                startFinal(finalId);
            });
        });
        
        document.querySelectorAll('[data-action="final-details"]').forEach(btn => {
            btn.addEventListener('click', function() {
                const finalId = this.getAttribute('data-final-id');
                showFinalDetails(finalId);
            });
        });
    }

    // دالة عرض تفاصيل الاختبار
    function showFinalDetails(finalId) {
        // يمكن إضافة منطق عرض التفاصيل هنا لاحقاً
        console.log('عرض تفاصيل الاختبار:', finalId);
    }

    function startFinal(finalId) {
        currentFinal = finalId;
        
        document.getElementById('mainContent').style.display = 'none';
        document.querySelector('.luxury-footer').style.display = 'none';
        document.getElementById('verificationScreen').style.display = 'flex';
        document.getElementById('verificationInput').focus();
    }

    async function verifyIdentity() {
        const input = document.getElementById('verificationInput').value.trim();
        if (!input) {
            showNotification('error', 'خطأ', 'يرجى إدخال كود الوصول');
            return;
        }

        try {
            // 1. جلب بيانات المستخدم المسجل دخوله
            const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
            if (userError || !user) {
                showNotification('error', 'خطأ', 'يرجى تسجيل الدخول أولاً');
                return;
            }

            // 2. التحقق من صلاحية كود الوصول للطالب والاختبار المحدد
            const { data: accessCodeData, error: accessError } = await supabaseClient
                .from('student_quiz_codes')
                .select('id')
                .eq('student_id', user.id)
                .eq('quiz_id', currentFinal)
                .eq('access_code', input)
                .single();

            if (accessError || !accessCodeData) {
                showNotification('error', 'خطأ', 'كود الوصول غير صحيح أو غير صالح لهذا الاختبار');
                document.getElementById('verificationInput').value = '';
                document.getElementById('verificationInput').focus();
                return;
            }

            console.log('✅ تم التحقق من كود الوصول بنجاح.');

            // 3. جلب بيانات الاختبار الأساسية (بدون الأسئلة)
            const { data: quizDetails, error: quizError } = await supabaseClient
                .from('quizzes')
                .select('*')
                .eq('id', currentFinal)
                .eq('quiz_type', 'final')
                .single();

            if (quizError || !quizDetails) {
                showNotification('error', 'خطأ فادح', 'لم يتم العثور على بيانات الاختبار. تواصل مع الدعم.');
                console.error('خطأ جلب الاختبار:', quizError);
                return;
            }

            console.log('✅ تم جلب بيانات الاختبار الأساسية:', quizDetails);

            // 4. جلب الأسئلة المرتبطة بالاختبار بشكل منفصل
            // الكود الصحيح لجلب الأسئلة مع رابط الصورة
            const { data: questionsData, error: questionsError } = await supabaseClient
                .from('questions')
                .select('*, image_url') // نتأكد من طلب كل الأعمدة + رابط الصورة
                .eq('quiz_id', currentFinal) // نبحث عن كل الأسئلة التابعة للاختبار الحالي
                .order('id', { ascending: true });

            if (questionsError) {
                showNotification('error', 'خطأ فادح', 'فشل تحميل أسئلة الاختبار. تواصل مع الدعم.');
                console.error('خطأ جلب الأسئلة:', questionsError);
                return;
            }

            if (!questionsData || questionsData.length === 0) {
                showNotification('warning', 'تنبيه', 'هذا الاختبار لا يحتوي على أسئلة بعد.');
                console.warn('لا توجد أسئلة للاختبار رقم:', currentFinal);
                // لا نوقف العملية، قد يرغب الأدمن في اختبار الواجهة
            }

            console.log(`✅ تم جلب ${questionsData.length} سؤال بنجاح.`);

            // 5. دمج بيانات الاختبار مع الأسئلة وتخزينها
            currentQuiz = { ...quizDetails, questions: questionsData };
            isVerified = true;
            
            console.log('🚀 بيانات الاختبار النهائية جاهزة:', currentQuiz);

            // 6. الانتقال إلى شاشة التعليمات
            document.getElementById('verificationScreen').style.display = 'none';
            document.getElementById('verificationInput').value = '';
            showInstructions(currentQuiz);
            
        } catch (error) {
            console.error('حدث خطأ غير متوقع في التحقق من الهوية:', error);
            showNotification('error', 'خطأ عام', 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
        }
    }

    function showInstructions(quiz) {
        if (!quiz) return;

        document.getElementById('instructionsTitle').textContent = `تعليمات الاختبار: ${quiz.title}`;
        document.getElementById('instructionsDuration').textContent = `مدة الاختبار: ${quiz.time_limit_minutes} دقيقة`;
        document.getElementById('instructionsQuestions').textContent = `عدد الأسئلة: ${quiz.questions.length} سؤال`;
        document.getElementById('instructionsPassingScore').textContent = `درجة النجاح: ${quiz.passing_score || 70}%`;
        document.getElementById('instructionsScreen').style.display = 'flex';
    }

    function startActualFinal() {
        if (!currentQuiz || !isVerified) return;
        
        // فحص إذا كان الطالب محظور
        if (isBanned) {
            showNotification('error', 'تم منعك من الامتحان', 'لقد تم منعك من دخول هذا الامتحان بسبب انتهاك قواعد الأمان.');
            return;
        }
        
        // إيقاف التحديث التلقائي عند بدء الامتحان
        stopAutoRefresh();
        
        showSafetyOverlay(function () {
            console.log('%c--- EXAM SEQUENCE STARTED ---', 'color: #00ff00; font-size: 16px;');
            // إلغاء فترة التهدئة عند البدء لاحتساب أي خروج فوراً كمخالفة
            gracePeriodForFullscreen = false;
            hasExamInitialized = false;

            // أخفِ شاشة التعليمات وأظهر طبقة الأمان فقط (تمت بالفعل)
            document.getElementById('instructionsScreen').style.display = 'none';

            // لا نُفعّل الحماية ولا نبدأ العداد قبل تأكيد ملء الشاشة
            enterFullscreen();
            // سيتم الإكمال داخل handleFullscreenChange عند الدخول
        });
    }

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
                '<span style="background:linear-gradient(135deg,#fde68a,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;">تنبيه أمني قبل بدء الاختبار</span>';
            const msg = document.createElement('div');
            msg.style.cssText = 'font-size:17px;line-height:2.1;margin-bottom:16px;color:#e5e7eb;';
            msg.innerHTML = `
                <div>سيتم تطبيق نظام حماية متقدم خلال الاختبار. يُحظر تماماً:</div>
                <div style="display:flex;flex-direction:column;gap:18px;margin:25px 0;">
                    <div style="display:flex;align-items:flex-start;gap:15px;">
                        <i class=\"fas fa-expand-arrows-alt\" style=\"color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;\"></i>
                        <div>الخروج من وضع ملء الشاشة</div>
                    </div>
                    <div style="display:flex;align-items:flex-start;gap:15px;">
                        <i class=\"fas fa-window-restore\" style=\"color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;\"></i>
                        <div>فتح تبويب/نافذة جديدة أو تبديل التطبيقات</div>
                    </div>
                    <div style="display:flex;align-items:flex-start;gap:15px;">
                        <i class=\"fas fa-columns\" style=\"color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;\"></i>
                        <div>تقسيم الشاشة أو إخفاء نافذة الاختبار</div>
                    </div>
                    <div style="display:flex;align-items:flex-start;gap:15px;">
                        <i class=\"fas fa-keyboard\" style=\"color: var(--accent-light, #fbbf24); font-size:18px; margin-top:5px; width:20px;\"></i>
                        <div>استخدام اختصارات محظورة أو أدوات المطور</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:10px;margin-top:25px;padding:12px;background-color: rgba(239, 68, 68, 0.1); border-radius: 8px; color: #fca5a5; font-weight: 600;">
                    <i class=\"fas fa-exclamation-triangle\"></i>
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

    function loadQuestion() {
        console.log('loadQuestion called, currentQuiz:', currentQuiz);
        console.log('currentQuestion:', currentQuestion);
        
        // فحص الحظر
        if (isBanned) {
            console.log('❌ الطالب محظور - منع تحميل الأسئلة');
            return;
        }
        
        if (!currentQuiz) {
            console.error('currentQuiz is null!');
            return;
        }
        if (!currentQuiz.questions || !currentQuiz.questions.length) {
            console.error('No questions found in currentQuiz:', currentQuiz);
            return;
        }
        const question = currentQuiz.questions[currentQuestion];
        console.log('Loading question:', question);

        document.getElementById('questionNumber').innerHTML = `<i class="fas fa-graduation-cap"></i> السؤال ${currentQuestion + 1}`;
        document.getElementById('questionText').textContent = question.question_text;
        document.getElementById('questionCounter').textContent = `${currentQuestion + 1} / ${currentQuiz.questions.length}`;
        document.getElementById('questionProgress').textContent = `${Math.round(((currentQuestion + 1) / currentQuiz.questions.length) * 100)}% مكتمل`;

        // عرض صورة السؤال إذا كانت موجودة
        const imageContainer = document.getElementById('question-image-container');
        imageContainer.innerHTML = ''; // إفراغ الحاوية أولاً

        // التحقق مما إذا كان السؤال يحتوي على رابط صورة
        if (question.image_url) {
            // إنشاء عنصر الصورة وإضافته للحاوية
            const img = document.createElement('img');
            img.src = question.image_url;
            img.alt = 'صورة توضيحية للسؤال';
            img.className = 'question-image';
            imageContainer.appendChild(img);
        }

        const progress = ((currentQuestion + 1) / currentQuiz.questions.length) * 100;
        document.getElementById('progressBar').style.width = `${progress}%`;

        const answersContainer = document.getElementById('answersContainer');
        answersContainer.innerHTML = '';

        // استخدام تصميم الاختبارات القصيرة إذا لم توجد صورة للسؤال وكانت كل الخيارات نصية
        const useShortStyle = (!question.image_url) && Array.isArray(question.options) && question.options.every(opt => opt.type === 'text');

        if (useShortStyle) {
            // نمط الاختبارات القصيرة: label.answer-option + radio
            question.options.forEach((opt, index) => {
                const label = document.createElement('label');
                label.className = 'answer-option';
                label.innerHTML = `
                    <div class="answer-letter">${['أ','ب','ج','د'][index]}</div>
                    <input type="radio" name="answer" value="${index}">
                    <span class="answer-label">${opt.content}</span>
                `;
                answersContainer.appendChild(label);
            });

            // استعادة التحديد السابق إن وجد
            if (userAnswers[currentQuestion] !== undefined) {
                const selectedInput = document.querySelector(`input[name="answer"][value="${userAnswers[currentQuestion]}"]`);
                if (selectedInput) {
                    selectedInput.checked = true;
                    selectedInput.closest('.answer-option')?.classList.add('selected');
                }
            }

            // أحداث الاختيار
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
            // النمط الأصلي للاختبارات النهائية
            question.options.forEach((choice, index) => {
                const choiceElement = document.createElement('div');
                choiceElement.className = 'choice-container';
                choiceElement.dataset.index = index;

                let choiceContent = '';
                if (choice.type === 'text') {
                    choiceContent = `
                        <div class="choice-content">
                            <div class="answer-letter">${['أ', 'ب', 'ج', 'د'][index]}</div>
                            <span class="answer-label">${choice.content}</span>
                        </div>
                    `;
                } else if (choice.type === 'image') {
                    choiceElement.classList.add('image-choice');
                    choiceContent = `
                        <div class="choice-content">
                            <div class="answer-letter">${['أ', 'ب', 'ج', 'د'][index]}</div>
                            <img src="${choice.content}" alt="الاختيار ${index + 1}" class="choice-image" onclick="zoomImage('${choice.content}')">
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

            // تحديد الإجابة المختارة مسبقاً للنمط الأصلي
            if (userAnswers[currentQuestion] !== undefined) {
                const selectedContainer = document.querySelector(`.choice-container[data-index="${userAnswers[currentQuestion]}"]`);
                if (selectedContainer) {
                    selectedContainer.classList.add('selected');
                }
            }
        }

        updateNavigationButtons();
        renderQuestionsModal();
    }

    // دالة تحديد الإجابة
    function selectAnswer(index) {
        // إزالة التحديد من جميع الحاويات
        document.querySelectorAll('.choice-container').forEach(container => container.classList.remove('selected'));
        
        // تحديد الحاوية المختارة
        const selectedContainer = document.querySelector(`.choice-container[data-index="${index}"]`);
        if (selectedContainer) {
            selectedContainer.classList.add('selected');
        }
        
        // حفظ الإجابة
        userAnswers[currentQuestion] = index;
    }

    // دالة تكبير الصور - محسنة للعمل في وضع ملء الشاشة
    function zoomImage(imageSrc) {
        // إنشاء overlay لتكبير الصورة مع z-index عالي جداً
        const overlay = document.createElement('div');
        overlay.className = 'image-zoom-overlay';
        overlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            backdrop-filter: blur(15px);
            z-index: 999999999;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        `;

        const imageContainer = document.createElement('div');
        imageContainer.style.cssText = `
            position: relative;
            max-width: 98%;
            max-height: 98%;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 999999999;
        `;

        const img = document.createElement('img');
        img.src = imageSrc;
        img.style.cssText = `
            max-width: 100%;
            max-height: 100%;
            width: auto;
            height: auto;
            min-width: 80vw;
            min-height: 60vh;
            border-radius: 15px;
            box-shadow: 0 25px 80px rgba(0, 0, 0, 0.7);
            cursor: default;
            z-index: 999999999;
            object-fit: contain;
        `;

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        closeBtn.style.cssText = `
            position: absolute;
            top: -20px;
            right: -20px;
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: bold;
            box-shadow: 0 8px 25px rgba(255, 215, 0, 0.5);
            transition: all 0.3s ease;
            z-index: 999999999;
        `;

        const instructionText = document.createElement('div');
        instructionText.innerHTML = 'اضغط في أي مكان أو اضغط Escape للإغلاق';
        instructionText.style.cssText = `
            position: absolute;
            bottom: -40px;
            left: 50%;
            transform: translateX(-50%);
            color: rgba(255, 255, 255, 0.8);
            font-size: 14px;
            font-family: 'Cairo', sans-serif;
            text-align: center;
            z-index: 999999999;
        `;

        closeBtn.addEventListener('mouseenter', () => {
            closeBtn.style.background = 'linear-gradient(135deg, #FFA500, #FFD700)';
            closeBtn.style.transform = 'scale(1.1)';
        });

        closeBtn.addEventListener('mouseleave', () => {
            closeBtn.style.background = 'linear-gradient(135deg, #FFD700, #FFA500)';
            closeBtn.style.transform = 'scale(1)';
        });

        imageContainer.appendChild(img);
        imageContainer.appendChild(closeBtn);
        imageContainer.appendChild(instructionText);
        overlay.appendChild(imageContainer);
        
        // إضافة المودال داخل الحاوية الرئيسية للامتحان
        const examContainer = document.getElementById('examScreen');
        if (examContainer) {
            examContainer.appendChild(overlay);
        } else {
            // كحل احتياطي، إضافة إلى body
            document.body.appendChild(overlay);
        }

        // إغلاق عند النقر على الخلفية أو زر الإغلاق
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target === closeBtn || e.target.closest('button')) {
                overlay.remove();
            }
        });

        // إغلاق بمفتاح Escape
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                overlay.remove();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);

        // التأكد من أن المودال يظهر فوق كل شيء
        setTimeout(() => {
            overlay.style.zIndex = '999999999';
            imageContainer.style.zIndex = '999999999';
            img.style.zIndex = '999999999';
            closeBtn.style.zIndex = '999999999';
            instructionText.style.zIndex = '999999999';
        }, 10);
    }

    function updateNavigationButtons() {
        if (!currentQuiz) return;
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');

        prevBtn.disabled = currentQuestion === 0;

        if (currentQuestion === currentQuiz.questions.length - 1) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'flex';
        } else {
            nextBtn.style.display = 'flex';
            submitBtn.style.display = 'none';
        }
    }

    function nextQuestion() {
        if (!currentQuiz) return;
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

    let lastTimerTickTs = null;
    function startTimer() {
        console.log('startTimer called, timeLeft:', timeLeft);
        if (timerInterval) clearInterval(timerInterval);
        // إعادة ضبط مرجع الزمن لضمان دقة العدّ حتى مع التوقف المؤقت
        lastTimerTickTs = Date.now();
        timerInterval = setInterval(updateTimer, 1000);
        console.log('Timer started, interval:', timerInterval);
    }

    function updateTimer() {
        // خصم الوقت بناءً على الزمن الحقيقي المنقضي لتفادي توقف/عدم دقة المؤقت
        const nowTs = Date.now();
        if (typeof lastTimerTickTs === 'number') {
            const elapsedSec = Math.max(0, Math.floor((nowTs - lastTimerTickTs) / 1000));
            if (elapsedSec > 0) {
                timeLeft = Math.max(0, timeLeft - elapsedSec);
                lastTimerTickTs = nowTs;
            }
        } else {
            lastTimerTickTs = nowTs;
        }
        console.log('updateTimer called, timeLeft:', timeLeft);
        if (timeLeft <= 0) {
            console.log('Time is up! Submitting final...');
            clearInterval(timerInterval);
            // العودة لملء الشاشة قبل إنهاء الامتحان
            if (isFinalActive && !document.fullscreenElement) {
                enterFullscreen();
                setTimeout(() => {
                    submitFinal();
                }, 1000);
                return;
            }
            submitFinal();
            return;
        }

        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        console.log('Updating time display:', timeDisplay);
        const timeDisplayElement = document.getElementById('timeDisplay');
        if (timeDisplayElement) {
            timeDisplayElement.textContent = timeDisplay;
        } else {
            console.error('timeDisplay element not found!');
        }

        // تم إزالة إشعار "تبقّى 5 دقائق" وأي تحذير بصري متعلق به بناءً على طلب العميل
        const timerElement = document.getElementById('examTimer');
        if (timerElement && timerElement.classList.contains('warning')) {
            timerElement.classList.remove('warning');
        }
    }

    function submitFinal() {
        stopDevToolsCheck();
        stopDevToolsTrap();
        if (!isFinalActive) return;
        
        // فحص إذا كان الطالب محظور
        if (isBanned) {
            showNotification('error', 'تم منعك من الامتحان', 'لا يمكنك تسليم الامتحان لأنك محظور.');
            return;
        }

        isFinalActive = false;
        clearInterval(timerInterval);
        
        // إيقاف عداد التحذير
        if (warningTimerInterval) {
            clearInterval(warningTimerInterval);
            warningTimerInterval = null;
        }

        if (document.fullscreenElement) {
            document.exitFullscreen();
        }

        const results = calculateResults();
        showResults(results);
        disableFinalProtection();
        submitFinalToServer(results);
    }
    
    // دالة حظر الطالب - مثل الاختبارات القصيرة
    function banStudent() {
        console.log(`%cSTUDENT BANNED | Warning count: ${warningCount} | Total blur time: ${totalBlurTime}ms`, 'color: #ff0000;');
        
        // وضع علامة الحظر
        isBanned = true;
        
        // إيقاف الامتحان
        isFinalActive = false;
        clearInterval(timerInterval);
        
        // إيقاف عداد التحذير
        if (warningTimerInterval) {
            clearInterval(warningTimerInterval);
            warningTimerInterval = null;
        }
        
        // إيقاف جميع المؤقتات
        encouragementScheduleTimeouts.forEach(timeout => clearTimeout(timeout));
        encouragementScheduleTimeouts = [];
        
        // إيقاف الحماية
        disableFinalProtection();
        
        // الخروج من وضع ملء الشاشة فوراً
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(err => {
                console.log('خطأ في الخروج من ملء الشاشة:', err);
            });
        }
        
        // إخفاء جميع شاشات الامتحان
        const examScreen = document.getElementById('examScreen');
        if (examScreen) {
            examScreen.style.display = 'none';
        }
        
        const warningScreen = document.getElementById('warningScreen');
        if (warningScreen) {
            warningScreen.style.display = 'none';
            warningScreen.classList.remove('active');
        }
        
        const instructionsScreen = document.getElementById('instructionsScreen');
        if (instructionsScreen) {
            instructionsScreen.style.display = 'none';
        }
        
        // إرسال تقرير للمسؤولين
        reportToAdmin();
        
        // إظهار نافذة الحظر مباشرةً بدون الاعتماد على أحداث ملء الشاشة
        // نستخدم setTimeout صغير لضمان تحديث DOM بعد إخفاء الشاشات
        setTimeout(() => {
            // تجنّب تكرار النوافذ إذا كانت موجودة
            if (!document.getElementById('banModal')) {
                showBanModal();
            }
        }, 50);
        
        // عدم إعادة التوجيه تلقائياً؛ ينتظر الطالب الضغط على زر "فهمت" في نافذة الحظر
    }
    
    // دالة إظهار نافذة الحظر العادية (للـ F11 والماوس)
    function showNormalBanModal() {
        // إخفاء شاشة التحذير
        const warningScreen = document.getElementById('warningScreen');
        if (warningScreen) {
            warningScreen.style.display = 'none';
            warningScreen.classList.remove('active');
        }
        
        // إيقاف عداد التحذير
        if (warningTimerInterval) {
            clearInterval(warningTimerInterval);
            warningTimerInterval = null;
        }
        
        // إنشاء نافذة الحظر العادية
        const banOverlay = document.createElement('div');
        banOverlay.id = 'normalBanModal';
        banOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            backdrop-filter: blur(8px);
            z-index: 9999999;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Tajawal', sans-serif;
            pointer-events: auto;
        `;

        const banContent = document.createElement('div');
        banContent.style.cssText = `
            background: linear-gradient(180deg, rgba(26,31,54,0.95), rgba(15,23,42,0.98));
            border: 2px solid #ef4444;
            border-radius: 16px;
            padding: 32px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.7);
            backdrop-filter: blur(8px);
        `;

        banContent.innerHTML = `
            <div style="margin-bottom: 24px;">
                <div style="
                    width: 64px;
                    height: 64px;
                    background: rgba(239, 68, 68, 0.1);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 16px;
                    border: 2px solid #ef4444;
                ">
                    <i class="fas fa-ban" style="font-size: 24px; color: #ef4444;"></i>
                </div>
                <h1 style="
                    color: #fff;
                    font-size: 20px;
                    font-weight: 700;
                    margin: 0 0 12px 0;
                ">
                    تم منعك من الامتحان
                </h1>
            </div>
            
            <div style="
                background: rgba(239, 68, 68, 0.1);
                border: 1px solid #ef4444;
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 24px;
                text-align: right;
            ">
                <p style="
                    color: #fca5a5;
                    font-size: 14px;
                    margin: 0;
                    line-height: 1.6;
                ">
                    تم منعك من الامتحان بسبب انتهاك قواعد الأمان. سيتم إبلاغ المشرفين المسؤولين.
                </p>
            </div>
            
            <button id="normalBanOkBtn" style="
                background: linear-gradient(135deg, #ef4444, #dc2626);
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                font-family: 'Tajawal', sans-serif;
            ">
                فهمت
            </button>
        `;

        banOverlay.appendChild(banContent);
        document.body.appendChild(banOverlay);

        // التأكد من أن النافذة تظهر
        setTimeout(() => {
            banOverlay.style.display = 'flex';
        }, 100);

        // إضافة تأثير hover للزر
        const okBtn = document.getElementById('normalBanOkBtn');
        okBtn.addEventListener('mouseenter', () => {
            okBtn.style.background = 'linear-gradient(135deg, #dc2626, #b91c1c)';
            okBtn.style.transform = 'translateY(-1px)';
        });
        okBtn.addEventListener('mouseleave', () => {
            okBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
            okBtn.style.transform = 'translateY(0)';
        });

        // إضافة حدث النقر
        okBtn.addEventListener('click', () => {
            console.log('تم النقر على زر فهمت');
            banOverlay.remove();
            // العودة لصفحة الاختبارات النهائية
            window.location.href = '../صفحة الاختبارات النهائية ت1/index.html';
        });
        
        // إضافة معالج إضافي للتأكد من عمل الزر
        okBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            console.log('تم النقر على زر فهمت (touch)');
            banOverlay.remove();
            window.location.href = '../صفحة الاختبارات النهائية ت1/index.html';
        });
        
        // إضافة تأثير النقر
        okBtn.addEventListener('mousedown', () => {
            okBtn.style.transform = 'translateY(1px)';
        });
        okBtn.addEventListener('mouseup', () => {
            okBtn.style.transform = 'translateY(0)';
        });
        
        // إضافة معالج للـ overlay نفسه
        banOverlay.addEventListener('click', (e) => {
            if (e.target === banOverlay) {
                console.log('تم النقر على الخلفية');
                banOverlay.remove();
                window.location.href = '../صفحة الاختبارات النهائية ت1/index.html';
            }
        });
    }
    
    // دالة إظهار نافذة الحظر - تصميم مثل الاختبارات القصيرة
    function showBanModal() {
        // إنشاء overlay نظيف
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

        // إنشاء محتوى النافذة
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
                border-radius: 8px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                font-family: 'Tajawal', sans-serif;
            ">
                فهمت
            </button>
        `;

        banOverlay.appendChild(banContent);
        document.body.appendChild(banOverlay);

        // إضافة تأثير hover للزر
        const okBtn = document.getElementById('banModalOkBtn');
        okBtn.addEventListener('mouseenter', () => {
            okBtn.style.background = '#b91c1c';
            okBtn.style.transform = 'translateY(-1px)';
        });
        okBtn.addEventListener('mouseleave', () => {
            okBtn.style.background = '#dc2626';
            okBtn.style.transform = 'translateY(0)';
        });

        // إضافة حدث النقر
        okBtn.addEventListener('click', () => {
            banOverlay.remove();
            // العودة لصفحة الاختبارات النهائية
            window.location.href = '../صفحة الاختبارات النهائية ت1/index.html';
        });
    }
    
    // دالة إرسال تقرير للمسؤولين
    function reportToAdmin() {
        const isBlurBan = typeof totalBlurTime === 'number' && totalBlurTime > 10000;
        const report = {
            studentId: localStorage.getItem('studentId') || 'غير محدد',
            studentName: localStorage.getItem('studentName') || 'غير محدد',
            finalId: currentFinal,
            finalTitle: currentQuiz ? currentQuiz.title : 'غير محدد',
            violations: warningCount,
            // إخفاء التفاصيل الحساسة عن الطرف الأمامي فقط
            banType: isBlurBan ? 'blur_exit' : 'normal_violation',
            totalBlurTime: '[HIDDEN]',
            blurCount: '[HIDDEN]',
            timestamp: new Date().toISOString()
        };
        
        console.log('تقرير الحظر للمسؤولين:', report);
        // يمكن إرسال التقرير للخادم هنا لاحقاً
    }

    function calculateResults() {
        if (!currentQuiz) return { correct: 0, wrong: 0, score: 0, total: 0 };
        let correctCount = 0;

        currentQuiz.questions.forEach((question, index) => {
            if (userAnswers[index] === question.correct_answer_index) {
                correctCount++;
            }
        });

        const wrongCount = currentQuiz.questions.length - correctCount;
        const score = Math.round((correctCount / currentQuiz.questions.length) * 100);
        const passed = score >= (currentQuiz.passing_score || 70);
        const timeSpent = Date.now() - finalStartTime;
        const minutes = Math.floor(timeSpent / 60000);
        const seconds = Math.floor((timeSpent % 60000) / 1000);

        let level = 'راسب';
        if (score >= 90) level = 'ممتاز';
        else if (score >= 80) level = 'جيد جداً';
        else if (score >= 70) level = 'جيد';

        return {
            correct: correctCount,
            wrong: wrongCount,
            score,
            passed,
            level,
            timeSpent: `${minutes} دقيقة و ${seconds} ثانية`
        };
    }

    function showResults(results) {
        // إخفاء تفاصيل التصحيح - مثل الاختبارات القصيرة
        document.getElementById('correctAnswers').textContent = '—';
        document.getElementById('wrongAnswers').textContent = '—';
        document.getElementById('resultsScore').textContent = '—';
        document.getElementById('timeSpent').textContent = results.timeSpent;
        document.getElementById('passingScoreResult').textContent = `${currentQuiz.passing_score || 70}%`;
        document.getElementById('levelResult').textContent = 'في انتظار التصحيح';

        const resultsIcon = document.getElementById('resultsIcon');
        const resultsTitle = document.getElementById('resultsTitle');
        const resultsMessage = document.getElementById('resultsMessage');
        const certificateBtn = document.getElementById('certificateBtn');

        // رسالة موحدة صارمة بدون كشف تفاصيل النظام
        resultsIcon.className = 'results-icon pending';
        resultsIcon.innerHTML = '<i class="fas fa-clock"></i>';
        resultsTitle.textContent = 'تم إنهاء الامتحان';
        resultsMessage.textContent = 'تم إيقاف محاولتك لمخالفة قواعد الأمان الخاصة بالامتحان.';
        certificateBtn.style.display = 'none';

        document.getElementById('examScreen').style.display = 'none';
        document.getElementById('resultsScreen').style.display = 'flex';
    }

    function submitFinalToServer(results) {
        console.log('إرسال نتائج الاختبار النهائي للخادم:', results);
    }

    function showCertificate() {
        if (!currentQuiz) return;
        document.getElementById('certificateExamInfo').innerHTML = `بنجاحه في امتحان <strong>${currentQuiz.title}</strong> بدرجة <strong>${document.getElementById('resultsScore').textContent}</strong>`;
        document.getElementById('resultsScreen').style.display = 'none';
        document.getElementById('certificateScreen').style.display = 'flex';
    }

    function hideCertificate() {
        document.getElementById('certificateScreen').style.display = 'none';
        document.getElementById('resultsScreen').style.display = 'flex';
    }

    function downloadCertificate() {
        showNotification('info', 'جاري التحميل', 'جاري تحميل شهادتك...');
    }

    function shareCertificate() {
        showNotification('info', 'مشاركة', 'تم نسخ رابط المشاركة!');
    }

    function reviewFinal() {
        alert('سيتم نقلك إلى صفحة مراجعة الإجابات التفصيلية');
    }

    function returnToFinal() {
        const warningScreen = document.getElementById('warningScreen');
        if (warningScreen) {
            warningScreen.style.display = 'none';
            warningScreen.classList.remove('active');
        }
        
        // إيقاف عداد التحذير
        if (warningTimerInterval) {
            clearInterval(warningTimerInterval);
            warningTimerInterval = null;
        }
        
        // تفعيل فترة السماح لتجنب التحذيرات الإضافية
        gracePeriodForFullscreen = true;
        setTimeout(() => { gracePeriodForFullscreen = false; }, 3000);
        
        // العودة لملء الشاشة أولاً
        if (isFinalActive) {
            enterFullscreen();
        }
    }

    function exitFinal() {
        if (confirm('هل أنت متأكد من أنك تريد العودة للصفحة الرئيسية؟')) {
            document.getElementById('resultsScreen').style.display = 'none';
            document.getElementById('certificateScreen').style.display = 'none';
            document.getElementById('examScreen').style.display = 'none';
            document.getElementById('instructionsScreen').style.display = 'none';
            document.getElementById('verificationScreen').style.display = 'none';
            document.getElementById('mainContent').style.display = 'block';
            document.querySelector('.luxury-footer').style.display = 'block';

            currentFinal = null;
            currentQuestion = 0;
            userAnswers = {};
            isFinalActive = false;
            isVerified = false;
            
            // إعادة بدء التحديث التلقائي
            startAutoRefresh();

            window.location.reload();
        }
    }

    // دوال نظام الحماية والإشعارات
    function showNotification(type, title, message) {
        const notificationSystem = document.getElementById('notificationSystem');
        if (!notificationSystem) return;
        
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

    function enterFullscreen() {
        const elem = document.getElementById('examScreen');
        if (elem.requestFullscreen) {
            elem.requestFullscreen().catch(err => {
                console.log(`Error: ${err.message}`);
                showNotification('info', 'تنبيه', 'يرجى السماح بملء الشاشة لبدء الاختبار.');
            });
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    }

    function handleFullscreenChange() {
        console.log(`EVENT: handleFullscreenChange | isFullscreen: ${!!document.fullscreenElement} | Time: ${Date.now()}`);
        const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
        
        // إلغاء فترة السماح بالكامل: أي خروج بعد الدخول يُعد مخالفة
        if (isFullscreen) {
            gracePeriodForFullscreen = false;
        }
        
        // فحص الحظر قبل بدء الامتحان
        if (isBanned) {
            console.log('❌ الطالب محظور - منع بدء الامتحان');
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(err => {
                    console.log('خطأ في الخروج من ملء الشاشة:', err);
                });
            }
            // إظهار نافذة الحظر البيضاء الحديثة
            showBanModal();
            return;
        }
        
        if (isFullscreen) {
            if (!hasExamInitialized) {
                // تهيئة الامتحان الآن بعد الدخول لملء الشاشة
                hasExamInitialized = true;
                isFinalActive = true;
                finalStartTime = Date.now();
                currentQuestion = 0;
                userAnswers = {};
                timeLeft = currentQuiz.time_limit_minutes * 60;
                warningCount = 0;
                cheatingAttempts = 0;
                hasShownCheatingWarning = false;

                const examScreen = document.getElementById('examScreen');
                if (examScreen) examScreen.style.display = 'flex';

                const examTitle = document.getElementById('examTitle');
                if (examTitle) examTitle.textContent = `الامتحان النهائي: ${currentQuiz.title}`;
                
                const examId = document.getElementById('examId');
                if (examId) examId.textContent = `EXM-${currentFinal}`; // استخدام ID الاختبار مباشرة

                loadQuestion();
                // تفعيل الحماية بعد فترة سماح قصيرة جداً لضمان اكتمال ملء الشاشة
                setTimeout(() => { enableFinalProtection(); }, 300);
                // ضبط مرجع الزمن قبل بدء المؤقت لضمان الدقة
                lastTimerTickTs = Date.now();
                startTimer();
                scheduleReligiousEncouragements(); // جدولة الرسائل التشجيعية
                // تم إلغاء إشعار بدء الاختبار بناءً على طلب العميل
            } else if (isFinalActive) {
                // إذا كان الامتحان نشط بالفعل، استأنف العداد
                if (timerInterval === null) {
                    // تحديث مرجع الزمن للاستئناف بدقة بعد العودة للتركيز/ملء الشاشة
                    lastTimerTickTs = Date.now();
                    startTimer();
                }
                
                // إظهار تحذير الغش بعد العودة لملء الشاشة إذا كان هناك محاولات غش
                if (cheatingAttempts > 0) {
                    if (cheatingWarningTimeoutId) { clearTimeout(cheatingWarningTimeoutId); }
                    cheatingWarningTimeoutId = setTimeout(() => { showCheatingWarning(); }, 1000);
                }
            }
        } else {
            // إذا خرج المستخدم من وضع ملء الشاشة أثناء الاختبار النشط
            if (isFinalActive && !gracePeriodForFullscreen) {
                showWarning('الخروج من وضع ملء الشاشة ممنوع أثناء الاختبار.');
            }
        }
    }

    function enableFinalProtection() {
        document.addEventListener('contextmenu', preventDefault);
        document.addEventListener('keydown', preventShortcuts);
        window.addEventListener('beforeunload', preventExit);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        envListeners.blur = handleBlur;
        envListeners.mouseleave = handleMouseLeave;
        envListeners.resize = handleResize;
        window.addEventListener('blur', envListeners.blur);
        document.addEventListener('mouseleave', envListeners.mouseleave);
        window.addEventListener('resize', envListeners.resize);
        window.addEventListener('focus', handleFocus);
    }

    function disableFinalProtection() {
        document.removeEventListener('contextmenu', preventDefault);
        document.removeEventListener('keydown', preventShortcuts);
        window.removeEventListener('beforeunload', preventExit);
        document.removeEventListener('visibilitychange', handleVisibilityChange);

        if (envListeners.blur) window.removeEventListener('blur', envListeners.blur);
        if (envListeners.mouseleave) document.removeEventListener('mouseleave', envListeners.mouseleave);
        if (envListeners.resize) window.removeEventListener('resize', envListeners.resize);
        window.removeEventListener('focus', handleFocus);
    }

    function preventDefault(e) {
        if (isFinalActive) e.preventDefault();
    }

    function preventShortcuts(e) {
        if (!isFinalActive) return;
        
        if (e.key === 'q') return;
        
        // فحص المفاتيح المحظورة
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
            
            // فحص إذا كانت شاشة التحذير ظاهرة بالفعل
            const warningScreen = document.getElementById('warningScreen');
            if (warningScreen && warningScreen.style.display === 'flex') {
                console.log('تحذير موجود بالفعل - تجاهل الضربة');
                return false;
            }
            
            // فحص cooldown للضربات المتتالية
            const now = Date.now();
            if (now - lastWarningAt < 3000) { // 3 ثواني cooldown للضربات المتتالية
                console.log('تم تجاهل الضربة المتتالية بسبب cooldown');
                return false;
            }
            
            lastWarningAt = now;
            showWarning();
            return false;
        }
    }

    function preventExit(e) {
        if (isFinalActive) {
            e.preventDefault();
            e.returnValue = '';
            showWarning();
        }
    }

    function handleVisibilityChange() {
        console.log(`%cEVENT: handleVisibilityChange | document.hidden: ${document.hidden} | Time: ${Date.now()}`, 'color: #ffcc00;');
        if (isFinalActive) {
            if (document.hidden) {
                if (!gracePeriodForFullscreen) {
                    showWarning('تم فقدان التركيز على نافذة الامتحان.');
                }
                // لا نوقف المؤقت عند فقدان التركيز – الوقت يستمر كعقوبة
            } else {
                // استئناف المؤقت فقط إذا كان متوقفاً
                if (timerInterval === null) {
                    lastTimerTickTs = Date.now();
                    startTimer();
                }
            }
        }
    }

    function handleBlur() {
        console.log(`%cEVENT: handleBlur | Time: ${Date.now()}`, 'color: #ffcc00;');
        if (isFinalActive && !gracePeriodForFullscreen) {
            blurStartTime = Date.now(); // تسجيل وقت الخروج
            blurCount++; // زيادة عدد مرات الخروج
            document.querySelector('.exam-content').classList.add('obscured');
            showWarning('غير مسموح بمغادرة نافذة الامتحان.');
        }
    }

    function handleFocus() {
        console.log(`%cEVENT: handleFocus | Time: ${Date.now()}`, 'color: #00ccff;');
        if (isFinalActive) {
            // تجاهل التحذيرات أثناء فترة السماح
            if (gracePeriodForFullscreen) {
                console.log('تجاهل handleFocus بسبب فترة السماح');
                return;
            }
            
            // حساب مدة الخروج
            if (blurStartTime > 0) {
                const blurDuration = Date.now() - blurStartTime;
                totalBlurTime += blurDuration;
                
                // إذا تجاوزت المدة 10 ثواني (10000ms) - حظر نهائي
                if (blurDuration > 10000) {
                    const ws = document.getElementById('warningScreen');
                    if (ws) { ws.style.display = 'none'; ws.classList.remove('active'); }
                    banStudent();
                    return;
                }
                
                // إذا تجاوزت المدة 5 ثواني (5000ms) - تحذير شديد
                if (blurDuration > 5000) {
                    const remainingTime = Math.max(0, 10 - Math.round(totalBlurTime/1000));
                    showWarning(`تم اكتشاف خروج لمدة ${Math.round(blurDuration/1000)} ثانية. الوقت المتبقي قبل الحظر: ${remainingTime} ثانية.`);
                }
            }
            
            document.querySelector('.exam-content').classList.remove('obscured');
            blurStartTime = 0; // إعادة تعيين وقت الخروج
            // لا تعيد تشغيل المؤقت هنا؛ المؤقت لا يتوقف أصلاً الآن
        }
    }

    function handleMouseLeave() {
        if (isFinalActive && !gracePeriodForFullscreen) showWarning('مؤشر الماوس غادر نافذة الامتحان.');
    }

    function handleResize() {
        if (!isFinalActive || gracePeriodForFullscreen) return;
        const dw = Math.abs(window.innerWidth - lastWindowSize.w);
        const dh = Math.abs(window.innerHeight - lastWindowSize.h);
        const significant = dw > 200 || dh > 200; // زيادة الحد الأدنى لتجنب التحذيرات الخاطئة
        if (significant) {
            showWarning('تم رصد تغيير كبير في أبعاد النافذة.');
        }
        lastWindowSize = { w: window.innerWidth, h: window.innerHeight };
    }

    function showWarning(message) {
        console.error(`%c!!! WARNING TRIGGERED !!! Message: ${message || 'No message'} | Time: ${Date.now()}`, 'font-size: 14px; background: #ff0000; color: #ffffff;');
        if (!isFinalActive) return;

        // فحص إذا كان الحظر بسبب الخروج من التبويب لأكثر من 10 ثواني
        if (typeof totalBlurTime === 'number' && totalBlurTime > 10000) {
            const ws = document.getElementById('warningScreen');
            if (ws) { ws.style.display = 'none'; ws.classList.remove('active'); }
            banStudent();
            return;
        }

        // فحص إذا كانت شاشة التحذير ظاهرة بالفعل - لا نزيد العدادات
        const warningScreen = document.getElementById('warningScreen');
        if (warningScreen && warningScreen.style.display === 'flex') {
            console.log('تحذير موجود بالفعل - لا نزيد العدادات');
            return;
        }

        // لا نوقف العداد الرئيسي عند ظهور التحذير للحفاظ على استمرار الوقت

        if (warningTimerInterval) { 
            clearInterval(warningTimerInterval); 
            warningTimerInterval = null; 
        }

        const timerEl = document.getElementById('warningTimer');
        const msgEl = document.querySelector('#warningScreen .warning-message');
        
        if (!warningScreen || !timerEl) return;

        // إعادة تعيين العناصر إلى حالتها الأصلية قبل عرضها
        timerEl.style.display = 'block';
        // ضمان وجود عنصر داخلي لعرض القيمة ليتم تمركزه مطلقًا
        let valueSpan = timerEl.querySelector('.value');
        if (!valueSpan) {
            valueSpan = document.createElement('span');
            valueSpan.className = 'value';
            // إفراغ المحتوى الحالي ونقله إلى span
            while (timerEl.firstChild) { timerEl.removeChild(timerEl.firstChild); }
            timerEl.appendChild(valueSpan);
        }
        if (msgEl) msgEl.innerHTML = `
            تم اكتشاف محاولة للخروج من نافذة الامتحان أو فتح تبويب جديد أو استخدام أدوات غير مصرح بها. هذا يعتبر مخالفة جسيمة لأوامن الامتحان وسيتم تسجيلها في ملفك الأكاديمي.
        `;
        const returnBtn = document.querySelector('[data-action="return-to-final"]');
        if (returnBtn) returnBtn.textContent = 'العودة إلى الامتحان';

        if (message && msgEl) {
            msgEl.textContent = message;
        }

        warningScreen.style.display = 'flex';
        warningScreen.classList.add('active');

        // زيادة العدادات فقط إذا لم تكن الشاشة ظاهرة من قبل
        warningCount++;
        cheatingAttempts++;
        
        console.log(`التحذير الحالي: ${warningCount} من 3`);
        
        // فحص الحظر بعد زيادة العدادات
        if (warningCount >= 3) {
            banStudent();
            return;
        }

        let warningTime = 10;
        valueSpan.textContent = warningTime;

        warningTimerInterval = setInterval(function () {
            if (!isFinalActive) { 
                clearInterval(warningTimerInterval); 
                warningTimerInterval = null;
                return; 
            }
            
            warningTime--;
            // تحديث القيمة داخل الـ span المتمركز
            const span = timerEl.querySelector('.value');
            if (span) {
                span.textContent = warningTime;
            } else {
                timerEl.textContent = warningTime;
            }

            if (warningTime <= 0) {
                clearInterval(warningTimerInterval);
                warningTimerInterval = null;
                if (isFinalActive) {
                    // إغلاق شاشة التحذير فقط، وترك العودة إلى ملء الشاشة لنقر المستخدم (إيماءة)
                    const ws = document.getElementById('warningScreen');
                    if (ws) { ws.style.display = 'none'; ws.classList.remove('active'); }
                    // حافظ على العداد يعمل؛ لا تقم بطلب ملء الشاشة تلقائياً لتجنب خطأ الإذن
                }
            }
        }, 1000);
    }

    // نافذة تحذير الغش الذكية (مثل الاختبارات القصيرة مع تحسينات)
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
        
        // رسالة ذكية حسب عدد المحاولات المتبقية
        let messageText = '';
        const remainingWarnings = 3 - warningCount;
        
        if (warningCount === 1) {
            messageText = '<div style="margin-bottom:16px;">تم رصد محاولة للخروج من وضع الامتحان أو استخدام أدوات محظورة.</div><div style="background:rgba(245,158,11,0.1);padding:12px;border-radius:8px;color:#fbbf24;font-weight:600;"><i class="fas fa-exclamation-triangle" style="margin-left:8px;"></i> تحذير أول: تكرار هذا الفعل سيؤدي لإبلاغ المشرفين المسؤولين.</div>';
        } else if (warningCount === 2) {
            messageText = '<div style="margin-bottom:16px;">تم رصد محاولة ثانية للخروج من وضع الامتحان أو استخدام أدوات محظورة.</div><div style="background:rgba(239,68,68,0.1);padding:12px;border-radius:8px;color:#fca5a5;font-weight:600;"><i class="fas fa-exclamation-circle" style="margin-left:8px;"></i> <strong>تحذير أخير: إذا كررت هذا الفعل مجدداً سيتم حظرك نهائياً ولن تتمكن من الدخول إلى الامتحان.</strong></div>';
        } else {
            messageText = '<div style="margin-bottom:16px;">تم رصد محاولة متكررة للخروج من وضع الامتحان أو استخدام أدوات محظورة.</div><div style="background:rgba(239,68,68,0.2);padding:12px;border-radius:8px;color:#ef4444;font-weight:600;"><i class="fas fa-ban" style="margin-left:8px;"></i> تم تجاوز الحد المسموح. سيتم إرسال تقرير للمشرفين المسؤولين.</div>';
        }
        
        msg.innerHTML = messageText;
        
        const ok = document.createElement('button');
        ok.style.cssText = 'background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#0b1020;border:none;border-radius:10px;padding:12px 24px;font-weight:900;cursor:pointer;box-shadow:0 10px 25px rgba(245,158,11,0.35);transition:transform .15s ease, box-shadow .2s ease;font-size:16px;';
        ok.textContent = 'موافق - أكمل الامتحان';
        
        ok.addEventListener('click', function(){ 
            overlay.remove(); 
        });
        
        // إضافة تأثيرات hover للزر
        ok.addEventListener('mouseenter', function() {
            ok.style.transform = 'translateY(-2px) scale(1.02)';
            ok.style.boxShadow = '0 14px 30px rgba(245,158,11,0.45)';
        });
        ok.addEventListener('mouseleave', function() {
            ok.style.transform = 'translateY(0) scale(1)';
            ok.style.boxShadow = '0 10px 25px rgba(245,158,11,0.35)';
        });
        
        box.appendChild(icon); 
        box.appendChild(title); 
        box.appendChild(msg); 
        box.appendChild(ok);
        overlay.appendChild(box);
        
        const examScreenEl = document.getElementById('examScreen');
        if (examScreenEl) examScreenEl.appendChild(overlay); 
        else document.body.appendChild(overlay);
    }

    // دالة جدولة الرسائل التشجيعية
    function scheduleReligiousEncouragements() {
        // مسح أي جدولة سابقة
        encouragementScheduleTimeouts.forEach(timeout => clearTimeout(timeout));
        encouragementScheduleTimeouts = [];
        
        // جدولة رسائل تشجيعية كل 5 دقائق
        const encouragementInterval = 5 * 60 * 1000; // 5 دقائق
        
        for (let i = 1; i <= 10; i++) { // 10 رسائل على مدار 50 دقيقة
            const timeout = setTimeout(() => {
                if (isFinalActive && !document.hidden) {
                    const randomMessage = religiousMessages[Math.floor(Math.random() * religiousMessages.length)];
                    showNotification('info', 'رسالة تشجيعية', randomMessage);
                }
            }, encouragementInterval * i);
            
            encouragementScheduleTimeouts.push(timeout);
        }
    }

    function renderQuestionsModal() {
        if (!currentQuiz) return;
        const grid = document.getElementById('questionsGrid');
        if (!grid) return;
        grid.innerHTML = '';
        currentQuiz.questions.forEach((question, index) => {
            const card = document.createElement('div');
            card.className = 'question-card';
            if (userAnswers[index] !== undefined) card.classList.add('answered'); else card.classList.add('unanswered');
            if (index === currentQuestion) card.classList.add('current');
            card.innerHTML = `
                        <div class="question-card-header">
                            <div class="question-card-number">السؤال ${index + 1}</div>
                            <div class="question-card-status"></div>
                        </div>
                        <div class="question-card-text">${question.question_text}</div>
                    `;
            card.addEventListener('click', function () { jumpToQuestion(index); closeQuestionsModal(); });
            grid.appendChild(card);
        });
    }

    function jumpToQuestion(index) { 
        currentQuestion = index; 
        loadQuestion(); 
    }

    function closeQuestionsModal() {
        const modal = document.getElementById('questionsModal');
        if (modal) modal.classList.remove('active');
    }

    function stopDevToolsCheck() {
        // Placeholder for dev tools check
    }

    function stopDevToolsTrap() {
        // Placeholder for dev tools trap
    }

    // دوال إضافية مطلوبة للأزرار
    function toggleQuestionsModal() {
        const modal = document.getElementById('questionsModal');
        if (modal) {
            modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
        }
    }

    function closeQuestionsModal() {
        const modal = document.getElementById('questionsModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // تهيئة الصفحة عند التحميل
    document.addEventListener('DOMContentLoaded', async function() {
        // 1. (فوري) تحميل الكاش لحل "الومضة"
        loadCachedProfile();

        // 2. (فوري) فحص الصلاحية (مهم جداً)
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

        // 5. تحميل الوضع المحفوظ (Theme)
        const savedTheme = localStorage.getItem('theme');
        const themeIcon = document.getElementById('themeIconHeader');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            themeIcon?.classList.remove('fa-sun');
            themeIcon?.classList.add('fa-moon');
        }

        // 6. (غير متزامن) تحميل الاختبارات (الكود الأصلي)
        loadAndDisplayFinals();
        
        // 7. بدء التحديث التلقائي (الكود الأصلي)
        startAutoRefresh();

        // 8. تهيئة أزرار الهيدر (PRO, القائمة المنسدلة)
        setupHeaderButtons();

        // 9. فحص رسائل الحظر من URL
        checkBanMessage();
        
        // إضافة مستمع زر التحديث اليدوي
        document.getElementById('headerRefreshBtn')?.addEventListener('click', function() {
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
            loadAndDisplayFinals();
            showNotification('success', 'تم التحديث', 'تم تحديث قائمة الاختبارات النهائية بنجاح.');
        });
        
        // إضافة معالج زر تبديل الوضع المظلم/المضيء
        document.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', function() {
            const body = document.body;
            const themeIcon = document.getElementById('themeIconHeader');
            if (body.classList.contains('light-mode')) {
                body.classList.remove('light-mode');
                themeIcon?.classList.remove('fa-moon');
                themeIcon?.classList.add('fa-sun');
                localStorage.setItem('theme', 'dark');
            } else {
                body.classList.add('light-mode');
                themeIcon?.classList.remove('fa-sun');
                themeIcon?.classList.add('fa-moon');
                localStorage.setItem('theme', 'light');
            }
        });
        
        // إضافة مستمعات الأحداث لجميع الأزرار
        document.querySelector('[data-action="verify-identity"]')?.addEventListener('click', verifyIdentity);
        document.querySelector('[data-action="start-actual-final"]')?.addEventListener('click', startActualFinal);
        document.querySelector('[data-action="prev-question"]')?.addEventListener('click', previousQuestion);
        document.querySelector('[data-action="next-question"]')?.addEventListener('click', nextQuestion);
        document.querySelector('[data-action="submit-final"]')?.addEventListener('click', submitFinal);
        document.querySelector('[data-action="toggle-questions-modal"]')?.addEventListener('click', toggleQuestionsModal);
        document.querySelector('[data-action="close-questions-modal"]')?.addEventListener('click', closeQuestionsModal);
        document.querySelector('[data-action="review-final"]')?.addEventListener('click', function() { 
            showResults({ score: 0, total: 0, correct: 0, wrong: 0, percentage: 0 }); 
        });
        document.querySelector('[data-action="show-certificate"]')?.addEventListener('click', showCertificate);
        document.querySelector('[data-action="exit-final"]')?.addEventListener('click', exitFinal);
        document.querySelector('[data-action="download-certificate"]')?.addEventListener('click', downloadCertificate);
        document.querySelector('[data-action="hide-certificate"]')?.addEventListener('click', hideCertificate);
        document.querySelector('[data-action="return-to-final"]')?.addEventListener('click', function() {
            returnToFinal();
        });
    });

    // تصدير الدوال المطلوبة للاستخدام العام
    window.startFinal = startFinal;
    window.verifyIdentity = verifyIdentity;
    window.startActualFinal = startActualFinal;
    window.showFinalDetails = showFinalDetails;
    window.nextQuestion = nextQuestion;
    window.previousQuestion = previousQuestion;
    window.submitFinal = submitFinal;
    window.showCertificate = showCertificate;
    window.hideCertificate = hideCertificate;
    window.downloadCertificate = downloadCertificate;
    window.shareCertificate = shareCertificate;
    window.reviewFinal = reviewFinal;
    window.exitFinal = exitFinal;
    window.selectAnswer = selectAnswer;
    window.zoomImage = zoomImage;

    // ===================================
    // تهيئة أزرار الهيدر (Header Buttons)
    // ===================================
    function setupHeaderButtons() {
        // ربط زر PRO
        const proButton = document.getElementById('proButton');
        const proModal = document.getElementById('proModal');
        if (proButton && proModal) {
            proButton.addEventListener('click', () => {
                proModal.classList.add('active');
                proModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
            proModal.addEventListener('click', (e) => {
                if (e.target === proModal) {
                    proModal.classList.remove('active');
                    proModal.style.display = 'none';
                    document.body.style.overflow = '';
                }
            });
            const closeBtn = proModal.querySelector('.pro-modal-close');
            closeBtn?.addEventListener('click', () => {
                proModal.classList.remove('active');
                proModal.style.display = 'none';
                document.body.style.overflow = '';
            });
            proModal.querySelectorAll('.pro-plan-button').forEach(button => {
                button.addEventListener('click', function () {
                    proModal.classList.remove('active');
                    proModal.style.display = 'none';
                    document.body.style.overflow = '';
                });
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
                toggleUserMenu();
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

    function toggleUserMenu() {
        const dropdown = document.getElementById('userDropdown');
        const overlay = document.getElementById('pageOverlay');
        if (!dropdown || !overlay) return;

        const isOpening = !dropdown.classList.contains('user-dropdown-show');

        if (isOpening) {
            dropdown.style.left = '';
            dropdown.style.right = '';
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
            dropdown.classList.remove('user-dropdown-show');
            overlay.classList.remove('active');
        }
    }

    // Export functions globally for onclick handlers
    window.toggleUserMenu = toggleUserMenu;

    // ===================================
    // فحص وإظهار رسائل الحظر (Ban Messages)
    // ===================================
    function checkBanMessage() {
        const urlParams = new URLSearchParams(window.location.search);
        const banned = urlParams.get('banned');

        if (banned) {
            // إزالة المعاملات من URL
            window.history.replaceState({}, document.title, window.location.pathname);

            if (banned === 'blur') {
                const time = urlParams.get('time');
                const blurSeconds = Math.round(parseInt(time) / 1000);
                showBanMessage('blur', blurSeconds);
            } else if (banned === 'normal') {
                const warnings = urlParams.get('warnings');
                showBanMessage('normal', warnings);
            }
        }
    }

    function showBanMessage(type, data) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            backdrop-filter: blur(8px);
            z-index: 9999999;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Tajawal', sans-serif;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: linear-gradient(180deg, rgba(26,31,54,0.95), rgba(15,23,42,0.98));
            border: 2px solid #ef4444;
            border-radius: 16px;
            padding: 32px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.7);
            backdrop-filter: blur(8px);
        `;

        let message = '';
        if (type === 'blur') {
            message = `
                <div style="margin-bottom: 24px;">
                    <div style="
                        width: 64px;
                        height: 64px;
                        background: rgba(239, 68, 68, 0.1);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 16px;
                        border: 2px solid #ef4444;
                    ">
                        <i class="fas fa-ban" style="font-size: 24px; color: #ef4444;"></i>
                    </div>
                    <h1 style="
                        color: #fff;
                        font-size: 20px;
                        font-weight: 700;
                        margin: 0 0 12px 0;
                    ">
                        تم منعك من الامتحان
                    </h1>
                </div>

                <div style="
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid #ef4444;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 24px;
                    text-align: right;
                ">
                    <p style="
                        color: #fca5a5;
                        font-size: 14px;
                        margin: 0;
                        line-height: 1.6;
                    ">
                        تم منعك من الامتحان بسبب الخروج من التبويب لمدة ${data} ثانية. سيتم إبلاغ المشرفين المسؤولين.
                    </p>
                </div>
            `;
        } else {
            message = `
                <div style="margin-bottom: 24px;">
                    <div style="
                        width: 64px;
                        height: 64px;
                        background: rgba(239, 68, 68, 0.1);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 16px;
                        border: 2px solid #ef4444;
                    ">
                        <i class="fas fa-ban" style="font-size: 24px; color: #ef4444;"></i>
                    </div>
                    <h1 style="
                        color: #fff;
                        font-size: 20px;
                        font-weight: 700;
                        margin: 0 0 12px 0;
                    ">
                        تم منعك من الامتحان
                    </h1>
                </div>

                <div style="
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid #ef4444;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 24px;
                    text-align: right;
                ">
                    <p style="
                        color: #fca5a5;
                        font-size: 14px;
                        margin: 0;
                        line-height: 1.6;
                    ">
                        تم منعك من الامتحان بسبب انتهاك قواعد الأمان (${data} تحذيرات). سيتم إبلاغ المشرفين المسؤولين.
                    </p>
                </div>
            `;
        }

        content.innerHTML = message + `
            <button id="banOkBtn" style="
                background: linear-gradient(135deg, #ef4444, #dc2626);
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                font-family: 'Tajawal', sans-serif;
            ">
                فهمت
            </button>
        `;

        overlay.appendChild(content);
        document.body.appendChild(overlay);

        // إضافة معالج النقر
        const okBtn = document.getElementById('banOkBtn');
        okBtn.addEventListener('click', () => {
            overlay.remove();
            // إعادة تحميل الصفحة
            window.location.reload();
        });

        // إضافة تأثيرات hover
        okBtn.addEventListener('mouseenter', () => {
            okBtn.style.background = 'linear-gradient(135deg, #dc2626, #b91c1c)';
            okBtn.style.transform = 'translateY(-1px)';
        });
        okBtn.addEventListener('mouseleave', () => {
            okBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
            okBtn.style.transform = 'translateY(0)';
        });
    }
})();