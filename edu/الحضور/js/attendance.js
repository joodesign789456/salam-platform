// Attendance Page Specific JavaScript

// بيانات مبدئية (يمكن لاحقاً استبدالها بمصدر بيانات فعلي)
const studentsMock = [
    { code: 501, id: 'stu-501', name: 'محمد أحمد' },
    { code: 502, id: 'stu-502', name: 'فاطمة علي' },
    { code: 503, id: 'stu-503', name: 'يوسف خالد' },
    { code: 504, id: 'stu-504', name: 'مريم حسن' },
    { code: 505, id: 'stu-505', name: 'سارة محمود' }
];

function getMonthKey(){
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
}
function storageKey(studentId){ return `att:${studentId}:${getMonthKey()}`; }
function readAttendance(studentId){ try{ return JSON.parse(localStorage.getItem(storageKey(studentId))||'{}'); }catch{ return {}; } }
function writeAttendance(studentId, map){ localStorage.setItem(storageKey(studentId), JSON.stringify(map)); }

let filteredStudents = [...studentsMock];

function filterStudents(){
    const input = document.getElementById('codeInput');
    const results = document.getElementById('searchResults');
    const value = (input.value || '').trim();
    if(value === ''){
        filteredStudents = [...studentsMock];
        results.textContent = '';
    } else {
        filteredStudents = studentsMock.filter(s => String(s.code).startsWith(value));
        if(filteredStudents.length === 1){
            const s = filteredStudents[0];
            results.innerHTML = `تم العثور: <button class="action-btn" onclick="openAttendanceFor('${s.id}',${s.code},'${s.name}')">${s.name}</button>`;
        } else if(filteredStudents.length === 0){
            results.innerHTML = '<div class="no-results">لا يوجد طلاب مطابقون</div>';
        } else {
            results.textContent = '';
        }
    }
    renderStudentsTable();
}

function setQuickCode(v){
    const input = document.getElementById('codeInput');
    input.value = v;
    filterStudents();
}

function renderStudentsTable(){
    const body = document.getElementById('studentsTableBody');
    const total = document.getElementById('totalCountStudents');
    total.textContent = filteredStudents.length;
    
    if (filteredStudents.length === 0) {
        // Show empty state when no students match the search
        body.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    <div class="empty-state-content">
                        <i class="fas fa-users-slash empty-state-icon"></i>
                        <h3>لا يوجد طلاب مطابقون</h3>
                        <p>حاول تعديل معايير البحث الخاصة بك</p>
                    </div>
                </td>
            </tr>`;
    } else {
        body.innerHTML = filteredStudents.map((s,idx)=>{
            const initials = (s.name || '').trim().charAt(0).toUpperCase();
            return `
            <tr>
                <td>${idx+1}</td>
                <td>
                    <div class="user-cell" style="display:flex;align-items:center;gap:10px;">
                        <div class="user-avatar">${initials}</div>
                        <div class="meta">
                            <strong>${s.name}</strong>
                        </div>
                    </div>
                </td>
                <td>${s.code}</td>
                <td>
                    <div class="action-buttons"> 
                        <button class="action-btn avatar-like" title="فتح لوحة حضور اليوم" onclick="openAttendanceFor('${s.id}',${s.code},'${s.name}')"><i class="fas fa-calendar-check"></i> فتح اليوم</button>
                        <button class="action-btn avatar-like" title="نسخ كود الطالب" onclick="navigator.clipboard.writeText('${s.code}')"><i class="fas fa-copy"></i> نسخ الكود</button>
                    </div>
                </td>
            </tr>`;
        }).join('');
    }
}

function openAttendanceFor(studentId, code, name){
    const modal = document.getElementById('attendanceModal');
    const label = document.getElementById('modalStudentName');
    label.textContent = `حضور الطالب: ${name} • كود ${code}`;
    modal.classList.add('active');
    renderAttendanceDaysInModal(studentId);
}

function closeModal(){
    const modal = document.getElementById('attendanceModal');
    modal.classList.remove('active');
}

// Export closeModal function to global scope
window.closeModal = closeModal;

function renderAttendanceDaysInModal(studentId, forceCloseToday=false){
    window.__currentStudentId = studentId;
    const daysGrid = document.getElementById('modalDaysGrid');
    const monthLabel = document.getElementById('monthLabel');
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const daysInMonth = new Date(year, month+1, 0).getDate();
    
    // Set month label text
    if (monthLabel) {
        monthLabel.textContent = `شهر ${month+1} سنة ${year}`;
    }

    const statusMap = readAttendance(studentId);
    if (daysGrid) {
        daysGrid.innerHTML = '';
    }
    
    for(let d=1; d<=daysInMonth; d++){
        const isPast = d < today || (forceCloseToday && d === today);
        const isToday = d === today && !forceCloseToday;
        const saved = statusMap[String(d)];

        const cell = document.createElement('div');
        cell.className = 'day-cell' + (isToday ? ' today' : (isPast ? ' past' : ''));

        const title = document.createElement('div');
        title.className = 'day-header';
        title.innerHTML = `<span>اليوم ${d}</span>` + (isPast ? '<span class="state">مقفول</span>' : (isToday ? '<span class="state">مفتوح</span>' : '<span class="state">قادِم</span>'));
        cell.appendChild(title);

        const btns = document.createElement('div');
        btns.className = 'chip-actions';

        function statusBadge(text, iconClass, className){
            const b = document.createElement('div');
            b.className = 'status-badge-large ' + className;
            b.innerHTML = `<i class="${iconClass}"></i> ${text}`;
            return b;
        }

        if(isToday){
            // Create enhanced attendance buttons
            const presentBtn = document.createElement('button');
            presentBtn.className = 'attendance-btn present';
            presentBtn.innerHTML = '<i class="fas fa-check-circle"></i> حاضر';
            presentBtn.onclick = () => {
                statusMap[String(d)] = 'present';
                writeAttendance(studentId, statusMap);
                renderAttendanceDaysInModal(studentId);
            };

            const lateBtn = document.createElement('button');
            lateBtn.className = 'attendance-btn late';
            lateBtn.innerHTML = '<i class="fas fa-clock"></i> متأخر';
            lateBtn.onclick = () => {
                statusMap[String(d)] = 'late';
                writeAttendance(studentId, statusMap);
                renderAttendanceDaysInModal(studentId);
            };

            const absentBtn = document.createElement('button');
            absentBtn.className = 'attendance-btn absent';
            absentBtn.innerHTML = '<i class="fas fa-times-circle"></i> غائب';
            absentBtn.onclick = () => {
                statusMap[String(d)] = 'absent';
                writeAttendance(studentId, statusMap);
                renderAttendanceDaysInModal(studentId);
            };

            btns.appendChild(presentBtn);
            btns.appendChild(lateBtn);
            btns.appendChild(absentBtn);
        } else if(isPast){
            // Show status badge for past days
            let b;
            if(saved === 'present') {
                b = statusBadge('حاضر', 'fas fa-check-circle', 'present');
            } else if(saved === 'late') {
                b = statusBadge('متأخر', 'fas fa-clock', 'late');
            } else if(saved === 'absent') {
                b = statusBadge('غائب', 'fas fa-times-circle', 'absent');
            } else {
                b = statusBadge('—', 'fas fa-minus', 'none');
            }
            btns.appendChild(b);
        } else {
            // Future days
            const future = statusBadge('—', 'fas fa-minus', 'none');
            btns.appendChild(future);
        }

        cell.appendChild(btns);
        if (daysGrid) {
            daysGrid.appendChild(cell);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderStudentsTable();
});

function closeDayNow(){
    // يحاكي إغلاق اليوم الحالي: يتعامل اليوم كأنه أصبح من الماضي
    // بإعادة الرسم لن تُعرض أزرار اليوم ويظهر كمقفول
    renderAttendanceDays(window.__currentStudentId, true);
}

function renderAttendanceDays(studentId, forceCloseToday=false){
    window.__currentStudentId = studentId;
    const daysGrid = document.getElementById('daysGrid');
    const monthLabel = document.getElementById('monthLabel');
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const daysInMonth = new Date(year, month+1, 0).getDate();
    monthLabel.textContent = `${month+1}/${year}`;

    const statusMap = readAttendance(studentId);
    daysGrid.innerHTML = '';
    for(let d=1; d<=daysInMonth; d++){
        const isPast = d < today || (forceCloseToday && d === today);
        const isToday = d === today && !forceCloseToday;
        const saved = statusMap[String(d)];

        const cell = document.createElement('div');
        cell.className = 'day-cell' + (isToday ? ' today' : (isPast ? ' past' : ''));

        const title = document.createElement('div');
        title.className = 'day-header';
        title.innerHTML = `<span>اليوم ${d}</span>` + (isPast ? '<span class="state">مقفول</span>' : (isToday ? '<span class="state">مفتوح</span>' : '<span class="state">قادِم</span>'));
        cell.appendChild(title);

        const btns = document.createElement('div');
        btns.className = 'chip-actions';

        function statusBadge(text, iconClass, className){
            const b = document.createElement('div');
            b.className = 'status-badge-large ' + className;
            b.innerHTML = `<i class="${iconClass}"></i> ${text}`;
            return b;
        }

        if(isToday){
            // Create enhanced attendance buttons
            const presentBtn = document.createElement('button');
            presentBtn.className = 'attendance-btn present';
            presentBtn.innerHTML = '<i class="fas fa-check-circle"></i> حاضر';
            presentBtn.onclick = () => {
                statusMap[String(d)] = 'present';
                writeAttendance(studentId, statusMap);
                renderAttendanceDays(studentId);
            };

            const lateBtn = document.createElement('button');
            lateBtn.className = 'attendance-btn late';
            lateBtn.innerHTML = '<i class="fas fa-clock"></i> متأخر';
            lateBtn.onclick = () => {
                statusMap[String(d)] = 'late';
                writeAttendance(studentId, statusMap);
                renderAttendanceDays(studentId);
            };

            const absentBtn = document.createElement('button');
            absentBtn.className = 'attendance-btn absent';
            absentBtn.innerHTML = '<i class="fas fa-times-circle"></i> غائب';
            absentBtn.onclick = () => {
                statusMap[String(d)] = 'absent';
                writeAttendance(studentId, statusMap);
                renderAttendanceDays(studentId);
            };

            btns.appendChild(presentBtn);
            btns.appendChild(lateBtn);
            btns.appendChild(absentBtn);
        } else if(isPast){
            // Show status badge for past days
            let b;
            if(saved === 'present') {
                b = statusBadge('حاضر', 'fas fa-check-circle', 'present');
            } else if(saved === 'late') {
                b = statusBadge('متأخر', 'fas fa-clock', 'late');
            } else if(saved === 'absent') {
                b = statusBadge('غائب', 'fas fa-times-circle', 'absent');
            } else {
                b = statusBadge('—', 'fas fa-minus', 'none');
            }
            btns.appendChild(b);
        } else {
            // Future days
            const future = statusBadge('—', 'fas fa-minus', 'none');
            btns.appendChild(future);
        }

        cell.appendChild(btns);
        daysGrid.appendChild(cell);
    }
}

// Export attendance modal functions
window.openAttendanceFor = openAttendanceFor;
window.closeAttendanceModal = closeModal;