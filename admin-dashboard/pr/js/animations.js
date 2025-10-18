// Premium Admin Dashboard - Animations JavaScript

// === Animation Configuration ===
const animationConfig = {
    duration: 300,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    stagger: 100,
    threshold: 0.1
};

// === Animation Classes ===
const animationClasses = {
    fadeIn: 'animate-fade-in',
    slideInRight: 'animate-slide-in-right',
    slideInLeft: 'animate-slide-in-left',
    slideInUp: 'animate-slide-in-up',
    slideInDown: 'animate-slide-in-down',
    scaleIn: 'animate-scale-in',
    bounce: 'animate-bounce',
    pulse: 'animate-pulse',
    rotate: 'animate-rotate',
    shake: 'animate-shake',
    glow: 'animate-glow',
    float: 'animate-float',
    wobble: 'animate-wobble'
};

// === Initialize Animations ===
document.addEventListener('DOMContentLoaded', function() {
    initializeAnimations();
    setupScrollAnimations();
    setupHoverAnimations();
    setupClickAnimations();
    setupPageTransitions();
});

// === Main Animation Initialization ===
function initializeAnimations() {
    console.log('🎬 Initializing Animations...');
    
    // Animate elements on load
    animateOnLoad();
    
    // Setup intersection observer for scroll animations
    setupIntersectionObserver();
    
    // Setup staggered animations
    setupStaggeredAnimations();
    
    console.log('✅ Animations initialized');
}

// === Load Animations ===
function animateOnLoad() {
    // Animate header elements
    animateHeaderElements();
    
    // Animate sidebar elements
    animateSidebarElements();
    
    // Animate main content
    animateMainContent();
    
    // Animate cards with stagger
    animateCardsStaggered();
}

function animateHeaderElements() {
    const headerElements = document.querySelectorAll('.logo-section, .control-tools, .user-section');
    
    headerElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            element.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

function animateSidebarElements() {
    const sidebarElements = document.querySelectorAll('.nav-section, .system-status');
    
    sidebarElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateX(30px)';
        
        setTimeout(() => {
            element.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
            element.style.opacity = '1';
            element.style.transform = 'translateX(0)';
        }, index * 150);
    });
}

function animateMainContent() {
    const mainElements = document.querySelectorAll('.dashboard-header, .quick-actions-section, .stats-section, .charts-section, .activity-section');
    
    mainElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

function animateCardsStaggered() {
    const cards = document.querySelectorAll('.card, .quick-action-card, .stat-card, .activity-item');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px) scale(0.95)';
        
        setTimeout(() => {
            card.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
        }, index * 50);
    });
}

// === Scroll Animations ===
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateElementOnScroll(entry.target);
            }
        });
    }, {
        threshold: animationConfig.threshold,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe elements for scroll animations
    const scrollElements = document.querySelectorAll('.card, .quick-action-card, .stat-card, .chart-container, .activity-item');
    scrollElements.forEach(element => {
        observer.observe(element);
    });
}

function animateElementOnScroll(element) {
    // Add animation class based on element type
    if (element.classList.contains('card')) {
        element.classList.add(animationClasses.scaleIn);
    } else if (element.classList.contains('quick-action-card')) {
        element.classList.add(animationClasses.slideInUp);
    } else if (element.classList.contains('stat-card')) {
        element.classList.add(animationClasses.fadeIn);
    } else if (element.classList.contains('chart-container')) {
        element.classList.add(animationClasses.slideInUp);
    } else if (element.classList.contains('activity-item')) {
        element.classList.add(animationClasses.slideInRight);
    }
    
    // Remove observer after animation
    element.style.opacity = '1';
    element.style.transform = 'translateY(0) scale(1)';
}

// === Hover Animations ===
function setupHoverAnimations() {
    // Card hover animations
    const cards = document.querySelectorAll('.card, .quick-action-card, .stat-card');
    cards.forEach(card => {
        setupCardHoverAnimation(card);
    });
    
    // Button hover animations
    const buttons = document.querySelectorAll('.action-btn, .nav-link, .card-action-btn');
    buttons.forEach(button => {
        setupButtonHoverAnimation(button);
    });
    
    // Icon hover animations
    const icons = document.querySelectorAll('.nav-icon, .action-icon, .stat-icon');
    icons.forEach(icon => {
        setupIconHoverAnimation(icon);
    });
}

function setupCardHoverAnimation(card) {
    // تقليل تأثيرات hover للكروت لتكون أكثر اعتدالاً
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
        this.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
}

function setupButtonHoverAnimation(button) {
    // إزالة التأثيرات المفرطة على الأزرار
    // الأزرار ستحتفظ بتأثيرات CSS الأساسية فقط
    return;
}

function setupIconHoverAnimation(icon) {
    // إزالة التأثيرات المفرطة على الأيقونات
    // الأيقونات ستحتفظ بتأثيرات CSS الأساسية فقط
    return;
}

// === Click Animations ===
function setupClickAnimations() {
    // Button click animations
    const buttons = document.querySelectorAll('button, .nav-link, .quick-action-card');
    buttons.forEach(button => {
        setupClickAnimation(button);
    });
    
    // Card click animations
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        setupCardClickAnimation(card);
    });
}

function setupClickAnimation(element) {
    // إزالة تأثيرات النقر المفرطة
    // العناصر ستحتفظ بتأثيرات CSS الأساسية فقط
    return;
}

function setupCardClickAnimation(card) {
    // إزالة تأثيرات النقر المفرطة على الكروت
    // الكروت ستحتفظ بتأثيرات CSS الأساسية فقط
    return;
}

function createRippleEffect(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// === Page Transitions ===
function setupPageTransitions() {
    // Handle navigation transitions
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            transitionToPage(targetId);
        });
    });
}

function transitionToPage(pageId) {
    const mainContent = document.querySelector('.main-content');
    
    // Add exit animation
    mainContent.style.opacity = '0';
    mainContent.style.transform = 'translateY(20px)';
    mainContent.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
    
    setTimeout(() => {
        // Load new content (simulated)
        loadPageContent(pageId);
        
        // Add enter animation
        mainContent.style.opacity = '1';
        mainContent.style.transform = 'translateY(0)';
    }, animationConfig.duration);
}

function loadPageContent(pageId) {
    // This would typically load new content
    console.log(`Loading page: ${pageId}`);
}

// === Staggered Animations ===
function setupStaggeredAnimations() {
    // Animate statistics cards with stagger
    const statCards = document.querySelectorAll('.stat-card');
    animateWithStagger(statCards, animationClasses.scaleIn, 100);
    
    // Animate quick action cards with stagger
    const quickActionCards = document.querySelectorAll('.quick-action-card');
    animateWithStagger(quickActionCards, animationClasses.slideInUp, 150);
    
    // Animate activity items with stagger
    const activityItems = document.querySelectorAll('.activity-item');
    animateWithStagger(activityItems, animationClasses.slideInRight, 200);
}

function animateWithStagger(elements, animationClass, delay) {
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.classList.add(animationClass);
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * delay);
    });
}

// === Intersection Observer ===
function setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe elements
    const elements = document.querySelectorAll('.card, .quick-action-card, .stat-card');
    elements.forEach(element => {
        observer.observe(element);
    });
}

// === Loading Animations ===
function showLoadingAnimation(element) {
    element.classList.add('loading');
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    
    // Add loading overlay
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.innerHTML = '<div class="loading-spinner"></div>';
    element.appendChild(overlay);
}

function hideLoadingAnimation(element) {
    element.classList.remove('loading');
    const overlay = element.querySelector('.loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// === Success Animations ===
function showSuccessAnimation(element) {
    element.classList.add('success');
    element.style.borderColor = 'var(--secondary-500)';
    element.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.3)';
    
    // Add success icon
    const icon = document.createElement('i');
    icon.className = 'fas fa-check-circle success-icon';
    icon.style.color = 'var(--secondary-500)';
    icon.style.position = 'absolute';
    icon.style.top = '10px';
    icon.style.right = '10px';
    icon.style.fontSize = '20px';
    element.appendChild(icon);
    
    setTimeout(() => {
        element.classList.remove('success');
        element.style.borderColor = '';
        element.style.boxShadow = '';
        icon.remove();
    }, 3000);
}

// === Error Animations ===
function showErrorAnimation(element) {
    element.classList.add('error');
    element.style.borderColor = 'var(--error-500)';
    element.style.boxShadow = '0 0 20px rgba(244, 63, 94, 0.3)';
    
    // Add shake animation
    element.classList.add(animationClasses.shake);
    
    setTimeout(() => {
        element.classList.remove('error');
        element.classList.remove(animationClasses.shake);
        element.style.borderColor = '';
        element.style.boxShadow = '';
    }, 1000);
}

// === Chart Animations ===
function animateChart(chartElement) {
    chartElement.style.opacity = '0';
    chartElement.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        chartElement.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
        chartElement.style.opacity = '1';
        chartElement.style.transform = 'scale(1)';
    }, 200);
}

// === Notification Animations ===
function animateNotification(notification) {
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    
    setTimeout(() => {
        notification.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
}

// === Modal Animations ===
function animateModal(modal) {
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.9) translateY(-20px)';
    
    setTimeout(() => {
        modal.style.transition = `all ${animationConfig.duration}ms ${animationConfig.easing}`;
        modal.style.opacity = '1';
        modal.style.transform = 'scale(1) translateY(0)';
    }, 100);
}

// === Utility Functions ===
function addAnimationClass(element, className, duration = 1000) {
    element.classList.add(className);
    
    setTimeout(() => {
        element.classList.remove(className);
    }, duration);
}

function removeAnimationClass(element, className) {
    element.classList.remove(className);
}

// === Export Functions ===
window.showLoadingAnimation = showLoadingAnimation;
window.hideLoadingAnimation = hideLoadingAnimation;
window.showSuccessAnimation = showSuccessAnimation;
window.showErrorAnimation = showErrorAnimation;
window.animateChart = animateChart;
window.animateNotification = animateNotification;
window.animateModal = animateModal;
window.addAnimationClass = addAnimationClass;
window.removeAnimationClass = removeAnimationClass;

