// Course Creator for Admin Dashboard
class CourseCreator {
    constructor() {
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
            console.log('✅ Supabase connected successfully for Course Creator');
        } else {
            console.error('❌ Supabase is not loaded');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Create Course Button - Multiple selectors for different button types
        const createCourseBtn1 = document.querySelector('[onclick="openModal(\'addCourse\')"]');
        const createCourseBtn2 = document.querySelector('.quick-action-card:nth-child(1) .action-btn');
        const createCourseBtn3 = document.querySelector('button[onclick*="addCourse"]');
        
        const createCourseButtons = [createCourseBtn1, createCourseBtn2, createCourseBtn3].filter(Boolean);
        
        createCourseButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showCreateCourseModal();
            });
        });

        // Close Modal Button
        const closeCourseModal = document.getElementById('closeCourseModal');
        if (closeCourseModal) {
            closeCourseModal.addEventListener('click', () => this.hideCreateCourseModal());
        }

        // Cancel Buttons
        const cancelCourseBtn = document.getElementById('cancelCourseBtn');
        const cancelVideoBtn = document.getElementById('cancelVideoBtn');
        
        if (cancelCourseBtn) {
            cancelCourseBtn.addEventListener('click', () => this.hideCreateCourseModal());
        }
        
        if (cancelVideoBtn) {
            cancelVideoBtn.addEventListener('click', () => this.hideCreateCourseModal());
        }

        // Tab Navigation
        this.setupTabNavigation();

        // Form Submissions
        const createCourseForm = document.getElementById('createCourseForm');
        const addVideoForm = document.getElementById('addVideoForm');
        
        if (createCourseForm) {
            createCourseForm.addEventListener('submit', (e) => this.submitCourse(e));
        }
        
        if (addVideoForm) {
            addVideoForm.addEventListener('submit', (e) => this.submitVideo(e));
        }

        // Load courses for video dropdown
        this.loadCoursesForVideoDropdown();
    }

    // Setup tab navigation
    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');
                
                // Remove active class from all buttons and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Add active class to clicked button and corresponding content
                button.classList.add('active');
                const targetContent = document.getElementById(`${targetTab}-tab`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    // Show create course modal
    showCreateCourseModal() {
        const modal = document.getElementById('createCourseModal');
        if (modal) {
            // Ensure modal is on top
            modal.style.display = 'flex';
            modal.style.zIndex = '1060';
            document.body.style.overflow = 'hidden';
            
            // Reset forms
            this.resetForms();
            
            // Load courses for video dropdown
            this.loadCoursesForVideoDropdown();
            
            // Switch to first tab
            this.switchToTab('add-course');
            
            // Animate in
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
        }
    }

    // Switch to specific tab
    switchToTab(tabName) {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        // Remove active class from all buttons and contents
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to target button and content
        const targetButton = document.querySelector(`[data-tab="${tabName}"]`);
        const targetContent = document.getElementById(`${tabName}-tab`);
        
        if (targetButton) targetButton.classList.add('active');
        if (targetContent) targetContent.classList.add('active');
    }

    // Hide create course modal
    hideCreateCourseModal() {
        const modal = document.getElementById('createCourseModal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }, 300);
        }
    }

    // Reset forms
    resetForms() {
        const createCourseForm = document.getElementById('createCourseForm');
        const addVideoForm = document.getElementById('addVideoForm');
        
        if (createCourseForm) {
            createCourseForm.reset();
        }
        
        if (addVideoForm) {
            addVideoForm.reset();
        }
    }

    // Load courses for video dropdown
    async loadCoursesForVideoDropdown() {
        const videoCourseSelect = document.getElementById('videoCourseSelect');
        if (!videoCourseSelect || !this.supabaseClient) return;

        videoCourseSelect.disabled = true;
        videoCourseSelect.innerHTML = '<option value="">جاري تحميل الكورسات...</option>';

        try {
            const { data: courses, error } = await this.supabaseClient
                .from('courses')
                .select('id, title')
                .order('title', { ascending: true });

            if (error) {
                console.error('Error fetching courses:', error);
                videoCourseSelect.innerHTML = '<option value="">خطأ في تحميل الكورسات</option>';
                return;
            }

            videoCourseSelect.innerHTML = '<option value="">-- اختر الكورس --</option>';
            courses.forEach(course => {
                const option = document.createElement('option');
                option.value = course.id;
                option.textContent = course.title;
                videoCourseSelect.appendChild(option);
            });

            videoCourseSelect.disabled = false;
        } catch (error) {
            console.error('Error loading courses:', error);
            videoCourseSelect.innerHTML = '<option value="">خطأ في تحميل الكورسات</option>';
        }
    }

    // Submit course form
    async submitCourse(event) {
        event.preventDefault();
        
        const submitButton = document.getElementById('submitCourseBtn');
        if (!submitButton || !this.supabaseClient) return;

        // Disable button and show loading
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';

        try {
            // الحصول على بيانات المستخدم الحالي (المدرس)
            const { data: { user }, error: userError } = await this.supabaseClient.auth.getUser();

            // التحقق من وجود المستخدم
            if (userError || !user) {
                console.error('Error getting current user:', userError);
                this.showNotification('لا يمكن تحديد المدرس الحالي. يرجى تسجيل الدخول مرة أخرى.', 'error');
                return;
            }

            // Get form data
            const courseData = {
                title: document.getElementById('courseTitle').value,
                description: document.getElementById('courseDescription').value,
                video_url: document.getElementById('courseVideoUrl').value,
                image_url: document.getElementById('courseImageUrl').value,
                course_type: document.getElementById('courseType').value,
                teacher_id: user.id // إضافة معرف المدرس إلى بيانات الكورس
            };

            // Validate required fields
            if (!courseData.title || !courseData.course_type) {
                this.showNotification('الرجاء ملء جميع الحقول المطلوبة', 'error');
                return;
            }

            // Validate video URL format if provided
            if (courseData.video_url && !this.isValidYouTubeUrl(courseData.video_url)) {
                this.showNotification('رابط الفيديو غير صحيح. يجب أن يكون رابط YouTube صالح', 'error');
                return;
            }

            // Validate image URL format if provided
            if (courseData.image_url && !this.isValidUrl(courseData.image_url)) {
                this.showNotification('رابط الصورة غير صحيح', 'error');
                return;
            }

            // Insert course into database
            const { data, error } = await this.supabaseClient
                .from('courses')
                .insert([courseData]);

            if (error) {
                console.error('Error adding course:', error);
                this.showNotification(`حدث خطأ: ${error.message}`, 'error');
            } else {
                console.log('Course added successfully:', data);
                this.showNotification('تم إضافة الكورس بنجاح!', 'success');
                this.resetForms();
                
                // Reload courses dropdown
                this.loadCoursesForVideoDropdown();
            }
        } catch (error) {
            console.error('Error submitting course:', error);
            this.showNotification('حدث خطأ غير متوقع', 'error');
        } finally {
            // Re-enable button
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="fas fa-save"></i> حفظ الكورس';
        }
    }

    // Submit video form
    async submitVideo(event) {
        event.preventDefault();
        
        const submitButton = document.getElementById('submitVideoBtn');
        if (!submitButton || !this.supabaseClient) return;

        // Disable button and show loading
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';

        try {
            // Get form data
            const videoData = {
                course_id: document.getElementById('videoCourseSelect').value,
                title: document.getElementById('videoTitle').value,
                description: document.getElementById('videoDescription').value,
                video_url: document.getElementById('videoUrl').value,
                duration_in_minutes: (parseInt(document.getElementById('videoDurationHours').value, 10) || 0) * 60 + 
                                   (parseInt(document.getElementById('videoDurationMinutes').value, 10) || 0)
            };

            // Validate required fields
            if (!videoData.course_id || !videoData.title || !videoData.video_url) {
                this.showNotification('الرجاء ملء جميع الحقول المطلوبة', 'error');
                return;
            }

            // Validate video URL format
            if (!this.isValidYouTubeUrl(videoData.video_url)) {
                this.showNotification('رابط الفيديو غير صحيح. يجب أن يكون رابط YouTube صالح', 'error');
                return;
            }

            // Insert video into database
            const { data, error } = await this.supabaseClient
                .from('lessons')
                .insert([videoData]);

            if (error) {
                console.error('Error adding video:', error);
                this.showNotification(`حدث خطأ: ${error.message}`, 'error');
            } else {
                console.log('Video added successfully:', data);
                this.showNotification('تم إضافة الفيديو بنجاح!', 'success');
                this.resetForms();
            }
        } catch (error) {
            console.error('Error submitting video:', error);
            this.showNotification('حدث خطأ غير متوقع', 'error');
        } finally {
            // Re-enable button
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="fas fa-video"></i> إضافة الفيديو';
        }
    }

    // Validate YouTube URL
    isValidYouTubeUrl(url) {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
        return youtubeRegex.test(url);
    }

    // Validate general URL
    isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Use global notification function if available
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            console.log(`Notification: ${message} (${type})`);
        }
    }
}

// Initialize course creator
let courseCreator;

document.addEventListener('DOMContentLoaded', function() {
    courseCreator = new CourseCreator();
    // Export for global access after initialization
    window.courseCreator = courseCreator;
});
