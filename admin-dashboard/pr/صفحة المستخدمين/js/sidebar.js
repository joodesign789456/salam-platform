// حقن قائمة موحدة لقسم المستخدمين + تمييز الصفحة النشطة تلقائياً
(function(){
    function buildSidebar(current){
        return `
            <div class="sidebar-content">
                <nav class="sidebar-nav">
                    <!-- القسم الرئيسي -->
                    <div class="nav-section">
                        <div class="nav-section-header"><h3>الرئيسية</h3><div class="nav-section-indicator"></div></div>
                        <ul class="nav-list">
                            ${item('الصفحة الرئيسية','../صفحة داشبورد الادمن/index.html','fas fa-tachometer-alt', current==='dashboard')}
                            ${item('صفحة المستخدمين','../صفحة المستخدمين/index.html','fas fa-users', current==='users')}
                            ${item('صفحة الاختبارات','../صفحة الاختبارات/tests.html','fas fa-clipboard-check', current==='tests')}
                        </ul>
                    </div>

                    <!-- إدارة المستخدمين -->
                    <div class="nav-section">
                        <div class="nav-section-header"><h3>إدارة المستخدمين</h3><div class="nav-section-indicator"></div></div>
                        <ul class="nav-list">
                            ${item('إدارة المستخدمين','../إدارة/index.html','fas fa-users-cog', current==='manage')}
                            ${item('الأدوار والصلاحيات','../الأدوار-والصلاحيات/index.html','fas fa-shield-alt', current==='roles')}
                        </ul>
                    </div>

                    <!-- قريباً -->
                    <div class="nav-section">
                        <div class="nav-section-header"><h3>قريباً</h3><div class="nav-section-indicator"></div></div>
                        <ul class="nav-list">
                            ${item('السجل','../السجل/index.html','fas fa-history', current==='audit')}
                            ${item('الإعدادات','../الإعدادات/index.html','fas fa-cog', current==='settings')}
                        </ul>
                    </div>
                </nav>
                <div class="system-status-card">
                    <div class="status-item"><span>الخادم الرئيسي</span><span class="status-text"><span class="status-dot-small"></span>متصل</span></div>
                </div>
            </div>
        `;
    }
    function item(text, href, icon, active){
        return `<li class="nav-item ${active?'active':''}"><a class="nav-link" href="${href}"><i class="${icon} nav-icon"></i><span class="nav-text">${text}</span></a></li>`;
    }

    function detectCurrentPage(){
        const p = window.location.pathname;
        
        // القسم الرئيسي
        if (p.includes('/صفحة داشبورد الادمن/')) return 'dashboard';
        if (p.endsWith('/صفحة المستخدمين/index.html') || /\/صفحة%20المستخدمين\/?$/.test(p)) return 'users';
        if (p.includes('/صفحة الاختبارات/')) return 'tests';
        
        // إدارة المستخدمين
        if (p.includes('/إدارة/')) return 'manage';
        if (p.includes('/الأدوار-والصلاحيات/')) return 'roles';
        
        // قريباً
        if (p.includes('/السجل/')) return 'audit';
        if (p.includes('/الإعدادات/')) return 'settings';
        
        // كشف إضافي للمسارات النسبية
        if (p.includes('الإعدادات')) return 'settings';
        if (p.includes('السجل')) return 'audit';
        if (p.includes('إدارة')) return 'manage';
        if (p.includes('الأدوار')) return 'roles';
        
        return 'users'; // افتراضياً صفحة المستخدمين
    }

    document.addEventListener('DOMContentLoaded', function(){
        const aside = document.getElementById('sidebar');
        if (!aside) return;
        aside.innerHTML = buildSidebar(detectCurrentPage());
    });
})();


