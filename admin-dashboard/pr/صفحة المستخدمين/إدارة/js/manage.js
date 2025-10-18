// إدارة المستخدمين - سلوك الصفحة (Mock Data + تفاعلات أساسية)
(function(){
	const state = {
		allUsers: [],
		filteredUsers: [],
		page: 1,
		pageSize: 10,
		selectedIds: new Set(),
		currentUser: null,
		filters: { q: '', status: '', role: '', sort: 'created_desc' }
	};

	const el = {
		searchInput: document.getElementById('searchInput'),
		statusSelect: document.getElementById('statusSelect'),
		roleSelect: document.getElementById('roleSelect'),
		sortSelect: document.getElementById('sortSelect'),
		clearFilters: document.getElementById('btnClearFilters'),
		saveView: document.getElementById('btnSaveView'),
		// أزرار الهيدر
		headerClearFilters: document.querySelector('.filters-actions #btnClearFilters'),
		headerSaveView: document.querySelector('.filters-actions #btnSaveView'),
		// أزرار أسفل الفلترة
		clearFiltersBottom: document.getElementById('btnClearFiltersBottom'),
		saveViewBottom: document.getElementById('btnSaveViewBottom'),
		activeChips: document.getElementById('activeChips'),
		selectionInfo: document.getElementById('selectionInfo'),
		totalCount: document.getElementById('totalCount'),
		selectAll: document.getElementById('selectAll'),
		tableBody: document.getElementById('usersTbody'),
		pagination: document.getElementById('pagination'),
		emptyState: document.getElementById('emptyState'),
		btnRefresh: document.getElementById('btnRefresh'),
		btnBulkDeleteSelected: document.getElementById('btnBulkDeleteSelected'),
		btnCreateUser: document.getElementById('btnCreateUser'),
		btnBulkInvite: document.getElementById('btnBulkInvite'),
		btnExport: document.getElementById('btnExport'),
		btnBulkDelete: document.getElementById('btnBulkDelete'),
		// Drawer
		drawer: document.getElementById('userDrawer'),
		drawerBackdrop: document.getElementById('drawerBackdrop'),
		drawerTitle: document.getElementById('drawerTitle'),
		drawerContent: document.getElementById('drawerContent'),
		closeDrawer: document.getElementById('closeDrawer')
	};

	function generateMockUsers(count){
		const roles = ['admin','teacher','student'];
		const statuses = ['active','suspended','deleted'];
		const users = [];
		for (let i=1;i<=count;i++){
			const name = `مستخدم ${i}`;
			const email = `user${i}@example.com`;
			const role = roles[Math.floor(Math.random()*roles.length)];
			const status = statuses[Math.floor(Math.random()*statuses.length)];
			const createdAt = Date.now() - Math.floor(Math.random()*3600*24*1000*60);
			users.push({ id: i.toString(), name, email, role, status, createdAt });
		}
		return users;
	}

	function formatDate(ts){
		const d = new Date(ts);
		return d.toLocaleDateString('ar-EG', { year:'numeric', month:'2-digit', day:'2-digit' });
	}

	function applyFilterAndSort(){
		const { q, status, role, sort } = state.filters;
		let result = [...state.allUsers];
		if (q){
			const ql = q.trim().toLowerCase();
			result = result.filter(u =>
				u.name.toLowerCase().includes(ql) ||
				u.email.toLowerCase().includes(ql) ||
				u.id.includes(ql)
			);
		}
		if (status) result = result.filter(u => u.status === status);
		if (role) result = result.filter(u => u.role === role);
		switch (sort){
			case 'created_asc': result.sort((a,b)=> a.createdAt-b.createdAt); break;
			case 'name_asc': result.sort((a,b)=> a.name.localeCompare(b.name,'ar')); break;
			case 'name_desc': result.sort((a,b)=> b.name.localeCompare(a.name,'ar')); break;
			default: result.sort((a,b)=> b.createdAt-a.createdAt);
		}
		state.filteredUsers = result;
		state.page = 1;
		render();
	}

	function paginate(list){
		const start = (state.page-1)*state.pageSize;
		return list.slice(start, start+state.pageSize);
	}

	function renderChips(){
		const chips = [];
		if (state.filters.q) chips.push(chip('بحث', state.filters.q, ()=>{ state.filters.q=''; el.searchInput.value=''; applyFilterAndSort(); }));
		if (state.filters.status) chips.push(chip('الحالة', mapStatus(state.filters.status), ()=>{ state.filters.status=''; el.statusSelect.value=''; applyFilterAndSort(); }));
		if (state.filters.role) chips.push(chip('الدور', mapRole(state.filters.role), ()=>{ state.filters.role=''; el.roleSelect.value=''; applyFilterAndSort(); }));
		if (state.filters.sort && state.filters.sort!=='created_desc') chips.push(chip('ترتيب', mapSort(state.filters.sort), ()=>{ state.filters.sort='created_desc'; el.sortSelect.value='created_desc'; applyFilterAndSort(); }));
		el.activeChips.innerHTML = chips.join('');
		// Rebind chip remove handlers
		el.activeChips.querySelectorAll('button[data-remove]').forEach(btn=>{
			btn.addEventListener('click', function(){
				const key = this.getAttribute('data-remove');
				if (key==='q'){ state.filters.q=''; el.searchInput.value=''; }
				if (key==='status'){ state.filters.status=''; el.statusSelect.value=''; }
				if (key==='role'){ state.filters.role=''; el.roleSelect.value=''; }
				if (key==='sort'){ state.filters.sort='created_desc'; el.sortSelect.value='created_desc'; }
				applyFilterAndSort();
			});
		});
	}

	function chip(label, value){
		return `<span class="chip active">${label}: ${value} <button data-remove="${keyByLabel(label)}" style="background:transparent;border:none;color:inherit;cursor:pointer"><i class="fas fa-times"></i></button></span>`;
	}
	function keyByLabel(label){
		if (label==='بحث') return 'q';
		if (label==='الحالة') return 'status';
		if (label==='الدور') return 'role';
		if (label==='ترتيب') return 'sort';
		return '';
	}

	function mapStatus(s){ return s==='active'?'نشط': s==='suspended'?'معلّق':'محذوف'; }
	function mapRole(r){ return r==='admin'?'مدير': r==='teacher'?'معلم':'طالب'; }
function roleIcon(r){
	if (r==='admin') return '<i class="fas fa-crown"></i>';
	if (r==='teacher') return '<i class="fas fa-chalkboard-teacher"></i>';
	return '<i class="fas fa-user-graduate"></i>';
}
	function mapSort(s){
		return ({created_desc:'الأحدث إضافة', created_asc:'الأقدم إضافة', name_asc:'الاسم A→Z', name_desc:'الاسم Z→A'})[s]||'';
	}

	function renderTable(){
		const list = paginate(state.filteredUsers);
		el.tableBody.innerHTML = list.map(u => rowHtml(u)).join('');
		// Bind row events
		el.tableBody.querySelectorAll('input[type="checkbox"]').forEach(box=>{
			box.addEventListener('change', function(){
				const id = this.getAttribute('data-id');
				if (this.checked) state.selectedIds.add(id); else state.selectedIds.delete(id);
				updateSelectionsInfo();
				refreshSelectAllState();
			});
		});
		el.tableBody.querySelectorAll('[data-action="open"]').forEach(btn=>{
			btn.addEventListener('click', function(){
				const id = this.getAttribute('data-id');
				openDrawer(id);
			});
		});
		el.tableBody.querySelectorAll('[data-action="delete"]').forEach(btn=>{
			btn.addEventListener('click', function(){
				const id = this.getAttribute('data-id');
				confirmDelete(id);
			});
		});
	}

	function rowHtml(u){
		const checked = state.selectedIds.has(u.id)?'checked':'';
		return `<tr>
			<td><input type="checkbox" ${checked} data-id="${u.id}"></td>
			<td>
				<div style="display:flex;align-items:center;gap:10px">
					<div class="user-avatar" title="${u.name}">${u.name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase()}</div>
					<div>
						<div style="font-weight:700">${u.name}</div>
						<div style="font-size:12px;color:var(--dark-text-muted)">#${u.id}</div>
					</div>
				</div>
			</td>
			<td>${u.email}</td>
			<td>
				<span class="role-badge role-${u.role}">
					<span class="role-icon">${roleIcon(u.role)}</span>
					${mapRole(u.role)}
				</span>
			</td>
			<td>
				<span class="status-badge ${u.status}">${mapStatus(u.status)}</span>
			</td>
			<td>${formatDate(u.createdAt)}</td>
			<td>
				<button class="btn-ghost" data-action="open" data-id="${u.id}"><i class="fas fa-eye icon-muted"></i></button>
				<button class="btn-ghost" data-action="delete" data-id="${u.id}"><i class="fas fa-trash icon-muted"></i></button>
			</td>
		</tr>`;
	}

	function renderPagination(){
		const total = state.filteredUsers.length;
		const pages = Math.max(1, Math.ceil(total/state.pageSize));
		let html = '';
		for (let p=1;p<=pages;p++){
			html += `<button class="${p===state.page?'active':''}" data-page="${p}">${p}</button>`;
		}
		el.pagination.innerHTML = html;
		el.pagination.querySelectorAll('button').forEach(btn=>{
			btn.addEventListener('click', function(){
				state.page = Number(this.getAttribute('data-page'));
				render();
			});
		});
	}

	function refreshSelectAllState(){
		const list = paginate(state.filteredUsers);
		const allOnPageIds = new Set(list.map(u=>u.id));
		const allSelected = list.every(u=> state.selectedIds.has(u.id));
		if (el.selectAll){
			el.selectAll.checked = allSelected && list.length>0;
			el.selectAll.indeterminate = !allSelected && Array.from(state.selectedIds).some(id=> allOnPageIds.has(id));
		}
	}

	function updateSelectionsInfo(){
		const selected = state.selectedIds.size;
		el.selectionInfo.textContent = `${selected} محدد`;
		
		// إظهار/إخفاء زر حذف المحدد
		if (selected > 0) {
			el.btnBulkDeleteSelected.style.display = 'inline-flex';
		} else {
			el.btnBulkDeleteSelected.style.display = 'none';
		}
	}

	function render(){
		el.totalCount.textContent = state.filteredUsers.length.toString();
		renderChips();
		renderTable();
		renderPagination();
		refreshSelectAllState();
		updateSelectionsInfo();
		const has = state.filteredUsers.length>0;
		el.emptyState.style.display = has?'none':'block';
	}

	function bindFilters(){
		// فوري: الإدخال في البحث مع Debounce
		let debounceTimer;
		el.searchInput.addEventListener('input', function(){
			clearTimeout(debounceTimer);
			debounceTimer = setTimeout(()=>{
				state.filters.q = el.searchInput.value;
				applyFilterAndSort();
			}, 220);
		});

		// فوري: تغيّر أي اختيار
		el.statusSelect.addEventListener('change', function(){ state.filters.status = this.value; applyFilterAndSort(); });
		el.roleSelect.addEventListener('change', function(){ state.filters.role = this.value; applyFilterAndSort(); });
		el.sortSelect.addEventListener('change', function(){ state.filters.sort = this.value; applyFilterAndSort(); });

		// إعادة التعيين السريع
		el.clearFilters.addEventListener('click', function(){
			el.searchInput.value=''; el.statusSelect.value=''; el.roleSelect.value=''; el.sortSelect.value='created_desc';
			state.filters = { q:'', status:'', role:'', sort:'created_desc' };
			applyFilterAndSort();
			// تأثير بصري للزر
			this.style.transform = 'scale(0.95)';
			setTimeout(() => this.style.transform = '', 150);
		});

		// حفظ العرض الحالي
		el.saveView.addEventListener('click', function(){
			const currentView = {
				filters: { ...state.filters },
				page: state.page,
				pageSize: state.pageSize,
				timestamp: Date.now()
			};
			localStorage.setItem('users-saved-view', JSON.stringify(currentView));
			
			// تأثير بصري للزر
			this.style.transform = 'scale(0.95)';
			setTimeout(() => this.style.transform = '', 150);
			
			// إشعار نجاح
			showNotification('تم حفظ العرض بنجاح', 'success');
		});

		// تفعيل أزرار الهيدر أيضاً
		if (el.headerClearFilters) {
			el.headerClearFilters.addEventListener('click', function(){
				el.searchInput.value=''; el.statusSelect.value=''; el.roleSelect.value=''; el.sortSelect.value='created_desc';
				state.filters = { q:'', status:'', role:'', sort:'created_desc' };
				applyFilterAndSort();
				// تأثير بصري للزر
				this.style.transform = 'scale(0.95)';
				setTimeout(() => this.style.transform = '', 150);
			});
		}

		if (el.headerSaveView) {
			el.headerSaveView.addEventListener('click', function(){
				const currentView = {
					filters: { ...state.filters },
					page: state.page,
					pageSize: state.pageSize,
					timestamp: Date.now()
				};
				localStorage.setItem('users-saved-view', JSON.stringify(currentView));
				
				// تأثير بصري للزر
				this.style.transform = 'scale(0.95)';
				setTimeout(() => this.style.transform = '', 150);
				
				// إشعار نجاح
				showNotification('تم حفظ العرض بنجاح', 'success');
			});
		}

		// تفعيل الأزرار السفلية
		if (el.clearFiltersBottom) {
			el.clearFiltersBottom.addEventListener('click', function(){
				el.searchInput.value=''; el.statusSelect.value=''; el.roleSelect.value=''; el.sortSelect.value='created_desc';
				state.filters = { q:'', status:'', role:'', sort:'created_desc' };
				applyFilterAndSort();
				// تأثير بصري للزر
				this.style.transform = 'scale(0.95)';
				setTimeout(() => this.style.transform = '', 150);
			});
		}

		if (el.saveViewBottom) {
			el.saveViewBottom.addEventListener('click', function(){
				const currentView = {
					filters: { ...state.filters },
					page: state.page,
					pageSize: state.pageSize,
					timestamp: Date.now()
				};
				localStorage.setItem('users-saved-view', JSON.stringify(currentView));
				
				// تأثير بصري للزر
				this.style.transform = 'scale(0.95)';
				setTimeout(() => this.style.transform = '', 150);
				
				// إشعار نجاح
				showNotification('تم حفظ العرض بنجاح', 'success');
			});
		}
	}

	function bindToolbar(){
		el.btnRefresh.addEventListener('click', function(){
			// إضافة أنيميشن الدوران
			const refreshIcon = this.querySelector('i');
			refreshIcon.classList.add('refresh-spinning');
			
			// لمحاكاة التحديث
			state.allUsers = generateMockUsers(57);
			applyFilterAndSort();
			
			// إزالة الأنيميشن بعد 2 ثانية
			setTimeout(() => {
				refreshIcon.classList.remove('refresh-spinning');
			}, 2000);
		});
		
		// زر حذف المحددين
		el.btnBulkDeleteSelected.addEventListener('click', function(){
			const selectedCount = state.selectedIds.size;
			if (selectedCount === 0) return;
			
			if (confirm(`هل تريد حذف ${selectedCount} مستخدم محدد؟`)) {
				// حذف المستخدمين المحددين
				state.allUsers = state.allUsers.filter(user => !state.selectedIds.has(user.id));
				state.selectedIds.clear();
				applyFilterAndSort();
				showNotification(`تم حذف ${selectedCount} مستخدم بنجاح`, 'success');
			}
		});
		el.btnCreateUser.addEventListener('click', function(){
			alert('سيتم إنشاء نموذج إنشاء مستخدم في مهمة لاحقة.');
		});
		el.btnBulkInvite.addEventListener('click', function(){
			alert('دعوات جماعية: قيد التطوير');
		});
		el.btnExport.addEventListener('click', function(){
			const data = JSON.stringify(state.filteredUsers, null, 2);
			const blob = new Blob([data], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url; a.download = 'users-export.json'; a.click(); URL.revokeObjectURL(url);
		});
		el.btnBulkDelete.addEventListener('click', function(){
			if (state.selectedIds.size===0) return alert('لم يتم تحديد أي عناصر');
			if (confirm(`حذف ${state.selectedIds.size} مستخدم؟`)){
				state.allUsers = state.allUsers.filter(u=> !state.selectedIds.has(u.id));
				state.selectedIds.clear();
				applyFilterAndSort();
			}
		});
	}

	function bindSelectAll(){
		if (!el.selectAll) return;
		el.selectAll.addEventListener('change', function(){
			const list = paginate(state.filteredUsers);
			if (this.checked){ list.forEach(u=> state.selectedIds.add(u.id)); }
			else { list.forEach(u=> state.selectedIds.delete(u.id)); }
			renderTable();
			refreshSelectAllState();
			updateSelectionsInfo();
		});
	}

	// Drawer & Tabs
	function openDrawer(id){
		state.currentUser = state.allUsers.find(u=> u.id===id) || null;
		if (!state.currentUser) return;
		el.drawerTitle.textContent = `تفاصيل: ${state.currentUser.name}`;
		setActiveTab('profile');
		
		// ضمان ظهور القائمة فوق كل شيء
		el.drawerBackdrop.style.zIndex = '999999';
		el.drawer.style.zIndex = '999999';
		
		el.drawerBackdrop.classList.add('show');
		el.drawer.classList.add('show');
		el.drawer.setAttribute('aria-hidden','false');
		document.body.style.overflow = 'hidden'; // منع التمرير
		
		// إضافة كلاس للجسم لضمان الأولوية
		document.body.classList.add('drawer-open');
	}
	function closeDrawer(){
		el.drawerBackdrop.classList.remove('show');
		el.drawer.classList.remove('show');
		el.drawer.setAttribute('aria-hidden','true');
		document.body.style.overflow = ''; // إعادة التمرير
		
		// إزالة كلاس الجسم
		document.body.classList.remove('drawer-open');
	}
	function setActiveTab(tab){
		const tabs = el.drawer.querySelectorAll('.drawer-tab');
		tabs.forEach(t=> t.classList.toggle('active', t.getAttribute('data-tab')===tab));
		if (!state.currentUser) return;
		if (tab==='profile'){
			el.drawerContent.innerHTML = profileTabHtml(state.currentUser);
		}else if (tab==='roles'){
			el.drawerContent.innerHTML = rolesTabHtml(state.currentUser);
		}else{
			el.drawerContent.innerHTML = securityTabHtml(state.currentUser);
		}
	}
	function profileTabHtml(u){
		return `
			<div class="drawer-user-info">
				<div class="user-avatar lg">${u.name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase()}</div>
				<div class="drawer-user-details">
					<h3>${u.name}</h3>
					<p>${u.email}</p>
					<div style="margin: 12px 0; display: flex; gap: 8px; flex-wrap: wrap;">
						<span class="role-badge role-${u.role}">
							<span class="role-icon">${roleIcon(u.role)}</span>
							${mapRole(u.role)}
						</span>
						<span class="status-badge ${u.status}">${mapStatus(u.status)}</span>
					</div>
					<div class="drawer-user-stats">
						<div class="stat-item">أضيف في: ${formatDate(u.createdAt)}</div>
						<div class="stat-item">المعرف: #${u.id}</div>
					</div>
				</div>
			</div>
			<div style="display: flex; gap: 12px; margin-top: 24px; flex-wrap: wrap;">
				<button class="drawer-action-btn primary" id="editUserBtn">
					<i class="fas fa-edit"></i> تعديل المستخدم
				</button>
				<button class="drawer-action-btn secondary" id="resetPasswordBtn">
					<i class="fas fa-key"></i> إعادة تعيين كلمة المرور
				</button>
				<button class="drawer-action-btn danger" id="deleteUserBtn">
					<i class="fas fa-trash"></i> حذف المستخدم
				</button>
			</div>
		`;
	}
	function rolesTabHtml(u){
		return `
			<div style="padding: 20px; background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02)); border: 1px solid var(--dark-glass-border); border-radius: 16px; margin-bottom: 20px;">
				<h4 style="font-size: 16px; font-weight: 700; margin-bottom: 12px; color: var(--dark-text-primary);">الدور الحالي</h4>
				<div style="margin: 16px 0;">
					<span class="role-badge role-${u.role}" style="font-size: 14px; padding: 8px 16px;">
						<span class="role-icon">${roleIcon(u.role)}</span>
						${mapRole(u.role)}
					</span>
				</div>
				<p style="color: var(--dark-text-muted); font-size: 14px; margin-bottom: 20px;">إدارة أدوار وصلاحيات المستخدم في النظام</p>
			</div>
			<div style="display: flex; gap: 12px; flex-wrap: wrap;">
				<button class="drawer-action-btn primary" id="promoteBtn">
					<i class="fas fa-arrow-up"></i> ترقية الدور
				</button>
				<button class="drawer-action-btn secondary" id="demoteBtn">
					<i class="fas fa-arrow-down"></i> خفض الدور
				</button>
				<button class="drawer-action-btn secondary" id="managePermissionsBtn">
					<i class="fas fa-shield-alt"></i> إدارة الصلاحيات
				</button>
			</div>
		`;
	}
	function securityTabHtml(){
		return `
			<div style="padding: 20px; background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02)); border: 1px solid var(--dark-glass-border); border-radius: 16px; margin-bottom: 20px;">
				<h4 style="font-size: 16px; font-weight: 700; margin-bottom: 16px; color: var(--dark-text-primary);">معلومات الأمان</h4>
				<div style="display: grid; gap: 12px;">
					<div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px; border: 1px solid var(--dark-glass-border);">
						<span style="color: var(--dark-text-secondary);">آخر تسجيل دخول:</span>
						<span style="color: var(--dark-text-primary); font-weight: 600;">قبل 3 أيام</span>
					</div>
					<div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px; border: 1px solid var(--dark-glass-border);">
						<span style="color: var(--dark-text-secondary);">الجلسات النشطة:</span>
						<span style="color: var(--admin-success); font-weight: 600;">2 جلسة</span>
					</div>
					<div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px; border: 1px solid var(--dark-glass-border);">
						<span style="color: var(--dark-text-secondary);">حالة الحساب:</span>
						<span style="color: var(--admin-success); font-weight: 600;">آمن</span>
					</div>
				</div>
			</div>
			<div style="display: flex; gap: 12px; flex-wrap: wrap;">
				<button class="drawer-action-btn primary" id="resetPwdBtn">
					<i class="fas fa-key"></i> إعادة تعيين كلمة المرور
				</button>
				<button class="drawer-action-btn secondary" id="logoutAllSessionsBtn">
					<i class="fas fa-sign-out-alt"></i> تسجيل خروج من جميع الأجهزة
				</button>
				<button class="drawer-action-btn danger" id="suspendAccountBtn">
					<i class="fas fa-ban"></i> تعليق الحساب
				</button>
			</div>
		`;
	}
	function confirmDelete(id){
		const user = state.allUsers.find(u=>u.id===id);
		if (!user) return;
		if (confirm(`هل تريد حذف ${user.name}؟`)){
			state.allUsers = state.allUsers.filter(u=> u.id!==id);
			if (state.currentUser && state.currentUser.id===id) closeDrawer();
			applyFilterAndSort();
		}
	}

	function bindDrawer(){
		el.closeDrawer.addEventListener('click', closeDrawer);
		el.drawerBackdrop.addEventListener('click', closeDrawer);
		el.drawer.addEventListener('click', function(e){
			if (e.target===el.drawer) closeDrawer();
		});
		el.drawer.querySelectorAll('.drawer-tab').forEach(btn=>{
			btn.addEventListener('click', function(){ setActiveTab(this.getAttribute('data-tab')); });
		});
		// Delegate actions inside drawer content
		el.drawerContent.addEventListener('click', function(e){
			const t = e.target.closest('button');
			if (!t) return;
			
			// تأثير بصري للزر
			t.style.transform = 'scale(0.95)';
			setTimeout(() => t.style.transform = '', 150);
			
			// معالجة الأحداث
			if (t.id==='deleteUserBtn' && state.currentUser){ 
				if (confirm(`هل تريد حذف المستخدم ${state.currentUser.name} نهائياً؟`)) {
					confirmDelete(state.currentUser.id);
					closeDrawer();
				}
			}
			if (t.id==='editUserBtn'){ 
				showNotification('نموذج التعديل قيد التطوير', 'info');
			}
			if (t.id==='resetPasswordBtn' || t.id==='resetPwdBtn'){ 
				showNotification('تم إرسال رابط إعادة تعيين كلمة المرور', 'success');
			}
			if (t.id==='promoteBtn'){ 
				showNotification('تم ترقية الدور بنجاح', 'success');
			}
			if (t.id==='demoteBtn'){ 
				showNotification('تم خفض الدور بنجاح', 'success');
			}
			if (t.id==='managePermissionsBtn'){ 
				showNotification('إدارة الصلاحيات قيد التطوير', 'info');
			}
			if (t.id==='logoutAllSessionsBtn'){ 
				if (confirm('هل تريد تسجيل خروج المستخدم من جميع الأجهزة؟')) {
					showNotification('تم تسجيل الخروج من جميع الأجهزة', 'success');
				}
			}
			if (t.id==='suspendAccountBtn'){ 
				if (confirm('هل تريد تعليق حساب المستخدم؟')) {
					showNotification('تم تعليق الحساب بنجاح', 'success');
				}
			}
		});
	}

	// نظام الإشعارات المبدع - Dashboard Style
	function showNotification(message, type = 'info'){
		console.log('Creating notification:', message, type);
		
		// Remove any existing notifications
		removeAllNotifications();

		// Create notification element
		const notification = document.createElement('div');
		notification.className = `custom-notification ${type}`;
		
		// Get icon based on type
		const iconClass = getNotificationIcon(type);
		
		notification.innerHTML = `
			<div class="notification-icon ${type}">
				<i class="${iconClass}"></i>
			</div>
			<div class="notification-content">
				${message}
			</div>
			<button class="notification-close" onclick="this.parentElement.remove()">
				<i class="fas fa-times"></i>
			</button>
		`;

		// Ensure notification is positioned correctly
		notification.style.position = 'fixed';
		notification.style.top = '30px';
		notification.style.right = '30px';
		notification.style.zIndex = '10001';

		// Add to body
		document.body.appendChild(notification);
		console.log('Notification added to DOM:', notification);

		// Show notification with animation
		setTimeout(() => {
			notification.classList.add('show');
			console.log('Notification shown with animation');
		}, 10);

		// Auto remove after duration
		const duration = type === 'error' ? 6000 : type === 'success' ? 4000 : 5000;
		setTimeout(() => {
			removeNotification(notification);
		}, duration);

		return notification;
	}

	function getNotificationIcon(type) {
		const icons = {
			success: 'fas fa-check-circle',
			error: 'fas fa-exclamation-circle',
			warning: 'fas fa-exclamation-triangle',
			info: 'fas fa-info-circle'
		};
		return icons[type] || icons.info;
	}

	function removeNotification(notification) {
		if (notification && notification.parentNode) {
			notification.classList.remove('show');
			setTimeout(() => {
				if (notification.parentNode) {
					notification.parentNode.removeChild(notification);
				}
			}, 300);
		}
	}

	function removeAllNotifications() {
		const notifications = document.querySelectorAll('.custom-notification');
		notifications.forEach(notification => {
			removeNotification(notification);
		});
	}

	// استعادة العرض المحفوظ
	function loadSavedView(){
		const saved = localStorage.getItem('users-saved-view');
		if (!saved) return;
		
		try {
			const view = JSON.parse(saved);
			// تطبيق الفلاتر المحفوظة
			state.filters = { ...view.filters };
			el.searchInput.value = state.filters.q;
			el.statusSelect.value = state.filters.status;
			el.roleSelect.value = state.filters.role;
			el.sortSelect.value = state.filters.sort;
			
			// تطبيق الصفحة
			state.page = view.page || 1;
			state.pageSize = view.pageSize || 10;
			
			applyFilterAndSort();
			showNotification('تم استعادة العرض المحفوظ', 'success');
		} catch (e) {
			console.warn('خطأ في استعادة العرض المحفوظ:', e);
		}
	}

	function init(){
		state.allUsers = generateMockUsers(57);
		state.filteredUsers = [...state.allUsers];
		bindFilters();
		bindToolbar();
		bindSelectAll();
		bindDrawer();
		render();
		
		// محاولة استعادة العرض المحفوظ
		setTimeout(loadSavedView, 500);
	}

	// دالة اختبار جميع أنواع الإشعارات
	function testAllNotifications() {
		console.log('🧪 Testing all notification types...');
		
		// Test success notification
		setTimeout(() => {
			showNotification('تم اختبار إشعار النجاح!', 'success');
		}, 1000);
		
		// Test error notification
		setTimeout(() => {
			showNotification('تم اختبار إشعار الخطأ!', 'error');
		}, 2000);
		
		// Test warning notification
		setTimeout(() => {
			showNotification('تم اختبار إشعار التحذير!', 'warning');
		}, 3000);
		
		// Test info notification
		setTimeout(() => {
			showNotification('تم اختبار إشعار المعلومات!', 'info');
		}, 4000);
	}

	// جعل دالة الاختبار متاحة عالمياً
	window.testAllNotifications = testAllNotifications;

	if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();


