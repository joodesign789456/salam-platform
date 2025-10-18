// حقن هيدر موحّد مطابق لهيدر صفحة داشبورد الإدمن
(function(){
    const headerHTML = `
    <header class="premium-header">
        <div class="header-content">
            <div class="header-left">
                <button id="mobileMenuToggle" class="menu-toggle" aria-label="فتح القائمة">
                    <i class="fas fa-bars"></i>
                </button>
                <div class="logo-section">
                    <div class="logo-container">
                        <div class="logo-bg"></div>
                        <div class="logo-icon">
                            <i class="fas fa-infinity"></i>
                        </div>
                    </div>
                    <div class="logo-text-section">
                        <span class="logo-text">مركز القيادة التعليمي</span>
                        <div class="logo-subtitle">لوحة تحكم الإدارة</div>
                    </div>
                </div>
            </div>

            <div class="header-right">
                <div class="control-tools">
                    <button class="tool-btn" title="إشعارات" onclick="showNotifications && showNotifications()">
                        <i class="fas fa-bell"></i>
                        <span class="notification-badge">3</span>
                    </button>
                    <button class="tool-btn" title="إعادة تعيين" onclick="(window.refreshDashboard||window.refreshUsersPage||function(){location.reload();})()">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                    <button class="tool-btn" title="تبديل الوضع" onclick="toggleTheme && toggleTheme()">
                        <i class="fas fa-sun" id="themeIconHeader"></i>
                    </button>
                </div>

                <div class="user-profile">
                    <div class="user-avatar">
                        <img src="https://i.top4top.io/p_3556runai1.jpg" alt="صورة المدير">
                    </div>
                    <div class="user-info">
                        <span class="user-name">محمد سلام</span>
                        <span class="user-role">مدير النظام</span>
                    </div>
                    <div class="user-menu">
                        <button class="user-menu-btn" onclick="toggleUserMenu && toggleUserMenu()">
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="user-dropdown" id="userDropdown">
                            <a href="#" class="dropdown-item"><i class="fas fa-user"></i>الملف الشخصي</a>
                            <a href="#" class="dropdown-item"><i class="fas fa-cog"></i>الإعدادات</a>
                            <a href="#" class="dropdown-item"><i class="fas fa-chart-bar"></i>التقارير</a>
                            <div class="dropdown-divider"></div>
                            <a href="#" class="dropdown-item logout"><i class="fas fa-sign-out-alt"></i>تسجيل الخروج</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </header>`;

    function bindHeaderBehavior(){
        // ربط سلوكيات الهيدر حتى لو لم تتوفر دوال main.js
        const menuBtn = document.getElementById('mobileMenuToggle');
        if (menuBtn) {
            menuBtn.addEventListener('click', function(){
                if (typeof window.toggleMobileMenu === 'function') {
                    window.toggleMobileMenu();
                } else {
                    const sb = document.getElementById('sidebar');
                    if (!sb) return;
                    const isOpen = sb.classList.toggle('mobile-open');
                    sb.classList.toggle('active', isOpen);
                    document.body.style.overflow = isOpen ? 'hidden' : '';
                }
            });
        }

        // تبديل الثيم
        const themeIcon = document.getElementById('themeIconHeader');
        if (themeIcon) {
            // مزامنة الأيقونة مع الثيم الحالي
            const theme = document.body.getAttribute('data-theme') || 'dark';
            themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }

        // قائمة المستخدم
        window.toggleUserMenu = function(){
            const dd = document.getElementById('userDropdown');
            if (!dd) return;
            dd.classList.toggle('show');
        };
        document.addEventListener('click', function(e){
            const dd = document.getElementById('userDropdown');
            if (!dd) return;
            const btn = document.querySelector('.user-menu-btn');
            if (btn && (e.target === btn || btn.contains(e.target))) return;
            if (!dd.contains(e.target)) dd.classList.remove('show');
        });
    }

    function ensureHeader(){
        // احذف أي هيدر قديم ثم أضف الهيدر الموحّد في أعلى <body>
        const existing = document.querySelector('header.premium-header');
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
        document.body.insertAdjacentHTML('afterbegin', headerHTML);
        bindHeaderBehavior();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureHeader);
    } else {
        ensureHeader();
    }
})();


