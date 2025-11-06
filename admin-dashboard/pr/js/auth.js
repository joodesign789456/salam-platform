// js/auth.js

// استخدام النسخة المركزية من supabaseClient
// supabaseClient متاح من ملف supabase-client.js

// دالة التحقق من هوية المدير
async function verifyAdmin() {
    console.log("🛡️ [auth.js] بدء التحقق من جلسة المستخدم...");

    const { data: { session }, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("❌ [auth.js] خطأ في جلب الجلسة:", error.message);
        // إعادة التوجيه لصفحة الدخول في حالة وجود خطأ
        window.location.href = '../تسجيل دخول/index.html';
        return;
    }

    if (!session) {
        console.warn("🚪 [auth.js] لا توجد جلسة. المستخدم غير مسجل الدخول.");
        // إعادة التوجيه لصفحة الدخول
        window.location.href = '../تسجيل دخول/index.html';
        return;
    }

    // 3. التحقق من أن المستخدم له دور "admin"
    const userRole = session.user.user_metadata.role || session.user.app_metadata.role;
    
    if (userRole === 'admin') {
        console.log("✅ [auth.js] تم التحقق بنجاح. المستخدم هو مدير.");
        // تحميل اسم المدير
        loadAdminProfile(session.user);
    } else {
        console.error(`🚫 [auth.js] وصول مرفوض. دور المستخدم هو '${userRole}' وليس 'admin'.`);
        // إذا لم يكن مديرًا، قم بتسجيل الخروج وإعادة التوجيه
        await supabaseClient.auth.signOut();
        window.location.href = '../تسجيل دخول/index.html';
    }
}

// دالة لجلب وعرض اسم المدير من جدول profiles
async function loadAdminProfile(user) {
    const userNameElement = document.getElementById('user-profile-name');
    // كدة الكود هيقف بهدوء لو ملقاش العنصر، من غير ما يطلع إيرور أحمر
    if (!userNameElement) {
        console.warn('[auth.js] عنصر (user-profile-name) غير مطلوب في هذه الصفحة.');
        return;
    }

    try {
        // جلب الاسم الكامل من جدول profiles المطابق لـ user.id
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single();

        if (error) {
            // إذا كان الخطأ بسبب عدم العثور على صف، فهذا ليس خطأً حقيقياً
            if (error.code === 'PGRST116') {
                console.warn('[auth.js] لم يتم العثور على ملف شخصي للمستخدم.');
                userNameElement.textContent = 'مدير النظام';
                return;
            }
            throw error;
        }

        if (data && data.full_name) {
            userNameElement.textContent = data.full_name;
            console.log(`[auth.js] تم عرض اسم المستخدم بنجاح: ${data.full_name}`);
        } else {
            userNameElement.textContent = 'مدير النظام';
            console.warn('[auth.js] تم جلب الملف الشخصي ولكن حقل full_name فارغ.');
        }
    } catch (error) {
        console.error('[auth.js] حدث خطأ أثناء جلب بيانات المدير:', error.message);
        userNameElement.textContent = 'مدير النظام'; // اسم احتياطي عند حدوث خطأ
    }
}

// 4. تشغيل دالة التحقق فورًا عند تحميل هذا السكريبت
verifyAdmin();
