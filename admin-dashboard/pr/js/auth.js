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
        // إذا كان المستخدم مديرًا، لا تفعل شيئًا واسمح للصفحة بالتحميل
    } else {
        console.error(`🚫 [auth.js] وصول مرفوض. دور المستخدم هو '${userRole}' وليس 'admin'.`);
        // إذا لم يكن مديرًا، قم بتسجيل الخروج وإعادة التوجيه
        await supabaseClient.auth.signOut();
        window.location.href = '../تسجيل دخول/index.html';
    }
}

// 4. تشغيل دالة التحقق فورًا عند تحميل هذا السكريبت
verifyAdmin();
