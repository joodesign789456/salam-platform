// users.js - VIP Users module (initial wiring with mock data)

// State
let usersState = {
    page: 1,
    pageSize: 20,
    total: 0,
    sort: 'created_desc',
    filters: { query: '', role: 'all', status: 'all' },
    selectedIds: new Set(),
    currentTab: 'all',
};

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
    await ensureAdmin();
    bindEvents();
    await loadUsers();
});

async function ensureAdmin() {
    if (typeof verifyAdmin === 'function') {
        await verifyAdmin();
    }
}

function bindEvents() {
    const searchInput = document.getElementById('searchInput');
    const roleFilter = document.getElementById('roleFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortOrder = document.getElementById('sortOrder');
    const selectAll = document.getElementById('selectAll');

    if (searchInput) searchInput.addEventListener('input', debounce(() => { usersState.filters.query = searchInput.value.trim(); applyFilters(); }, 400));
    if (roleFilter) roleFilter.addEventListener('change', () => { usersState.filters.role = roleFilter.value; applyFilters(); });
    if (statusFilter) statusFilter.addEventListener('change', () => { usersState.filters.status = statusFilter.value; applyFilters(); });
    if (sortOrder) sortOrder.addEventListener('change', () => { usersState.sort = sortOrder.value; loadUsers(); });
    if (selectAll) selectAll.addEventListener('change', (e) => toggleSelectAll(e.target.checked));

    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // أزرار الفلاتر الإضافية
    const quickChips = document.querySelectorAll('.chip');
    quickChips.forEach(chip => {
        chip.addEventListener('click', () => {
            quickChips.forEach(c=>c.classList.remove('active'));
            chip.classList.add('active');
            const text = chip.textContent.trim();
            if (text === 'الكل') { usersState.currentTab = 'all'; }
            if (text === 'نشطون') { usersState.currentTab = 'active'; }
            if (text === 'VIP') { usersState.currentTab = 'vip'; }
            if (text === 'طلاب') { usersState.currentTab = 'students'; }
            if (text === 'معلمون') { usersState.currentTab = 'instructors'; }
            applyFilters();
        });
    });
}

function switchTab(tab) {
    usersState.currentTab = tab;
    document.querySelectorAll('.tab-button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    usersState.page = 1;
    loadUsers();
}

async function applyFilters() {
    usersState.page = 1;
    await loadUsers();
}

function resetFilters(){
    const searchInput = document.getElementById('searchInput');
    const roleFilter = document.getElementById('roleFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortOrder = document.getElementById('sortOrder');
    if (searchInput) searchInput.value = '';
    if (roleFilter) roleFilter.value = 'all';
    if (statusFilter) statusFilter.value = 'all';
    if (sortOrder) sortOrder.value = 'created_desc';
    usersState.filters = { query: '', role: 'all', status: 'all' };
    usersState.currentTab = 'all';
    document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
    const first = document.querySelector('.chip'); if (first) first.classList.add('active');
    loadUsers();
}

function saveView(){ info('سيتم حفظ العرض الحالي لاحقاً مع اسم وإمكانية المشاركة'); }

async function loadUsers() {
    // Temporary: mock data until Supabase wired
    const mock = generateMockUsers(57);
    let rows = mock;

    // tab filter
    if (usersState.currentTab === 'active') rows = rows.filter(u => u.status === 'active');
    if (usersState.currentTab === 'vip') rows = rows.filter(u => u.tags.includes('VIP'));
    if (usersState.currentTab === 'instructors') rows = rows.filter(u => u.roles.includes('instructor'));
    if (usersState.currentTab === 'students') rows = rows.filter(u => u.roles.includes('student'));

    // search
    if (usersState.filters.query) {
        const q = usersState.filters.query.toLowerCase();
        rows = rows.filter(u => (u.full_name||'').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q));
    }

    // role/status filters
    if (usersState.filters.role !== 'all') rows = rows.filter(u => u.roles.includes(usersState.filters.role));
    if (usersState.filters.status !== 'all') rows = rows.filter(u => u.status === usersState.filters.status);

    // sort
    if (usersState.sort === 'created_desc') rows.sort((a,b)=> b.created_at - a.created_at);
    if (usersState.sort === 'created_asc') rows.sort((a,b)=> a.created_at - b.created_at);
    if (usersState.sort === 'active_desc') rows.sort((a,b)=> (b.last_active_at||0) - (a.last_active_at||0));

    // pagination
    usersState.total = rows.length;
    const start = (usersState.page - 1) * usersState.pageSize;
    const pageRows = rows.slice(start, start + usersState.pageSize);

    renderTable(pageRows);
    renderPagination();
}

function renderTable(rows) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    usersState.selectedIds.clear();
    updateSelectedCount();

    const empty = document.getElementById('usersEmptyState');
    if (!rows || rows.length === 0) {
        if (empty) empty.style.display = 'block';
        return;
    } else {
        if (empty) empty.style.display = 'none';
    }

    rows.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="checkbox" data-id="${u.id}"></td>
            <td>${escapeHtml(u.full_name)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td>${u.roles.map(r=>`<span class="role-badge">${r}</span>`).join('')}</td>
            <td><span class="status-badge ${u.status}">${statusLabel(u.status)}</span></td>
            <td>${formatDateTime(u.last_active_at)}</td>
            <td>${u.courses_count}</td>
            <td>${u.tests_count}</td>
            <td>${u.certificates_count}</td>
            <td><button class="action-btn" onclick="openUserDrawer('${u.id}')"><i class="fas fa-id-card"></i></button></td>
        `;
        tr.querySelector('input[type="checkbox"]').addEventListener('change', (e)=> toggleSelect(u.id, e.target.checked));
        tbody.appendChild(tr);
    });
}

function renderPagination() {
    const container = document.getElementById('pagination');
    if (!container) return;
    container.innerHTML = '';
    const totalPages = Math.max(1, Math.ceil(usersState.total / usersState.pageSize));
    const button = (p, label=p) => {
        const b = document.createElement('button');
        b.textContent = label;
        if (p === usersState.page) b.classList.add('active');
        b.addEventListener('click', ()=>{ usersState.page = p; loadUsers(); });
        return b;
    };
    container.appendChild(button(Math.max(1, usersState.page-1), '‹'));
    for (let p = 1; p <= totalPages; p++) container.appendChild(button(p));
    container.appendChild(button(Math.min(totalPages, usersState.page+1), '›'));
}

function toggleSelectAll(checked) {
    document.querySelectorAll('#usersTableBody input[type="checkbox"]').forEach(cb => {
        cb.checked = checked; 
        const id = cb.getAttribute('data-id');
        toggleSelect(id, checked, false);
    });
    updateSelectedCount();
}

function toggleSelect(id, checked, updateCount = true) {
    if (checked) usersState.selectedIds.add(id); else usersState.selectedIds.delete(id);
    if (updateCount) updateSelectedCount();
}

function updateSelectedCount() {
    const el = document.getElementById('selectedCount');
    if (el) el.textContent = usersState.selectedIds.size;
}

// Bulk actions (stubs)
function bulkChangeRole(){ info('سيتم دعم تغيير الدور جماعياً بعد ربط Supabase'); }
function bulkChangeStatus(){ info('سيتم دعم تغيير الحالة جماعياً بعد ربط Supabase'); }
function bulkAddTag(){ info('سيتم دعم إضافة Tag جماعياً بعد ربط Supabase'); }
function bulkSoftDelete(){ info('سيتم دعم الحذف الناعم جماعياً بعد ربط Supabase'); }
function openInviteModal(){ info('معالج الدعوات سيُضاف لاحقاً'); }
function openImportWizard(){ info('معالج الاستيراد سيُضاف لاحقاً'); }
function exportUsers(){ info('التصدير حسب الفلاتر سيُضاف لاحقاً'); }
function openSegments(){ info('Segments الذكية ستُضاف لاحقاً'); }

// Drawer
function openUserDrawer(userId){
    const drawer = document.getElementById('userDrawer');
    const content = document.getElementById('drawerContent');
    const name = document.getElementById('drawerUserName');
    name.textContent = 'ملف المستخدم #' + userId;
    content.innerHTML = '<p>سيتم تحميل تفاصيل المستخدم من قاعدة البيانات...</p>';
    drawer.classList.add('show');
}
function closeUserDrawer(){ document.getElementById('userDrawer').classList.remove('show'); }

// Helpers
function statusLabel(s){ return s==='active'?'نشط': s==='suspended'?'معلق': 'محذوف'; }
function formatDateTime(ts){ if(!ts) return '-'; const d = new Date(ts); return d.toLocaleString('ar-EG'); }
function escapeHtml(str){ return (str||'').replace(/[&<>"]+/g, s=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[s])); }
function debounce(fn,ms){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; }

function info(msg){ if (typeof createCustomNotification === 'function') { createCustomNotification(msg, 'info'); } else { alert(msg); } }

// Mock
function generateMockUsers(n){
    const rolesPool = [['student'], ['instructor'], ['student','VIP'], ['student','instructor'], ['admin']];
    const statuses = ['active','suspended','deleted'];
    const arr = [];
    for (let i=1;i<=n;i++){
        const roles = rolesPool[i % rolesPool.length];
        const status = statuses[i % statuses.length];
        arr.push({
            id: 'U'+String(i).padStart(4,'0'),
            full_name: `مستخدم ${i}`,
            email: `user${i}@example.com`,
            roles,
            status,
            tags: roles.includes('VIP')?['VIP']:[],
            created_at: Date.now() - i*86400000,
            last_active_at: i % 3 === 0 ? Date.now() - (i*3600000) : null,
            courses_count: (i*3)%12,
            tests_count: (i*5)%20,
            certificates_count: (i*2)%7,
        });
    }
    return arr;
}


