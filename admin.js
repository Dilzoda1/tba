document.addEventListener('DOMContentLoaded', () => {
    const CONFIG = window.TECHBRIDGE_CONFIG || {};
    const LOCAL_STORAGE_KEY = 'techbridge_leads_v1';
    const AUTH_KEY = 'techbridge_admin_auth';

    const loginScreen = document.getElementById('login-screen');
    const dashboard = document.getElementById('dashboard');
    const loginForm = document.getElementById('login-form');
    const loginInput = document.getElementById('admin-login');
    const passwordInput = document.getElementById('admin-password');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const refreshBtn = document.getElementById('refresh-btn');
    const exportBtn = document.getElementById('export-btn');
    const themeToggle = document.getElementById('admin-theme-toggle');
    const modeBadge = document.getElementById('storage-mode-badge');

    const searchInput = document.getElementById('search-input');
    const filterBranch = document.getElementById('filter-branch');
    const filterStatus = document.getElementById('filter-status');
    const tbody = document.getElementById('leads-tbody');
    const emptyState = document.getElementById('empty-state');

    const statTotal = document.getElementById('stat-total');
    const statNew = document.getElementById('stat-new');
    const statYakkabog = document.getElementById('stat-yakkabog');
    const statChiroqchi = document.getElementById('stat-chiroqchi');

    let allLeads = [];

    function isSupabaseEnabled() {
        return Boolean(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && CONFIG.supabaseUrl.startsWith('http'));
    }

    // --- Theme ---
    const html = document.documentElement;
    if (localStorage.getItem('color-theme') === 'dark') {
        html.classList.add('dark');
        themeToggle.querySelector('i').className = 'fas fa-sun';
    }
    themeToggle.addEventListener('click', () => {
        html.classList.toggle('dark');
        const isDark = html.classList.contains('dark');
        localStorage.setItem('color-theme', isDark ? 'dark' : 'light');
        themeToggle.querySelector('i').className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    });

    // --- Auth ---
    function showDashboard() {
        loginScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        if (isSupabaseEnabled()) {
            modeBadge.textContent = 'Jonli baza (Supabase)';
            modeBadge.classList.add('live');
        } else {
            modeBadge.textContent = 'Lokal rejim (shu brauzer)';
            modeBadge.classList.remove('live');
        }
        loadLeads();
    }

    if (sessionStorage.getItem(AUTH_KEY) === '1') {
        showDashboard();
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const validLogin = CONFIG.adminLogin || 'admin';
        const validPass = CONFIG.adminPassword || 'techbridge2026';
        if (loginInput.value.trim() === validLogin && passwordInput.value === validPass) {
            sessionStorage.setItem(AUTH_KEY, '1');
            loginError.classList.add('hidden');
            showDashboard();
        } else {
            loginError.classList.remove('hidden');
        }
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem(AUTH_KEY);
        dashboard.classList.add('hidden');
        loginScreen.classList.remove('hidden');
        loginForm.reset();
    });

    // --- Data Layer ---
    async function loadLeads() {
        if (isSupabaseEnabled()) {
            try {
                const table = CONFIG.supabaseTable || 'leads';
                const res = await fetch(`${CONFIG.supabaseUrl.replace(/\/$/, '')}/rest/v1/${table}?select=*&order=created_at.desc`, {
                    headers: {
                        'apikey': CONFIG.supabaseAnonKey,
                        'Authorization': `Bearer ${CONFIG.supabaseAnonKey}`
                    }
                });
                if (!res.ok) throw new Error('Yuklashda xatolik');
                allLeads = await res.json();
            } catch (err) {
                console.error(err);
                allLeads = [];
            }
        } else {
            allLeads = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
        }
        updateStats();
        renderTable();
    }

    async function updateLeadStatus(id, newStatus) {
        if (isSupabaseEnabled()) {
            const table = CONFIG.supabaseTable || 'leads';
            await fetch(`${CONFIG.supabaseUrl.replace(/\/$/, '')}/rest/v1/${table}?id=eq.${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': CONFIG.supabaseAnonKey,
                    'Authorization': `Bearer ${CONFIG.supabaseAnonKey}`
                },
                body: JSON.stringify({ status: newStatus })
            });
        } else {
            allLeads = allLeads.map(l => String(l.id) === String(id) ? { ...l, status: newStatus } : l);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(allLeads));
        }
        allLeads = allLeads.map(l => String(l.id) === String(id) ? { ...l, status: newStatus } : l);
        updateStats();
        renderTable();
    }

    async function deleteLead(id) {
        if (!confirm("Ushbu arizani o'chirmoqchimisiz?")) return;
        if (isSupabaseEnabled()) {
            const table = CONFIG.supabaseTable || 'leads';
            await fetch(`${CONFIG.supabaseUrl.replace(/\/$/, '')}/rest/v1/${table}?id=eq.${id}`, {
                method: 'DELETE',
                headers: {
                    'apikey': CONFIG.supabaseAnonKey,
                    'Authorization': `Bearer ${CONFIG.supabaseAnonKey}`
                }
            });
        } else {
            allLeads = allLeads.filter(l => String(l.id) !== String(id));
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(allLeads));
        }
        allLeads = allLeads.filter(l => String(l.id) !== String(id));
        updateStats();
        renderTable();
    }

    // --- UI Helpers ---
    function updateStats() {
        statTotal.textContent = allLeads.length;
        statNew.textContent = allLeads.filter(l => (l.status || 'new') === 'new').length;
        statYakkabog.textContent = allLeads.filter(l => l.branch_key === 'yakkabog').length;
        statChiroqchi.textContent = allLeads.filter(l => l.branch_key === 'chiroqchi').length;
    }

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }

    function formatDate(iso) {
        if (!iso) return '-';
        try {
            return new Date(iso).toLocaleString('uz-UZ', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch {
            return iso;
        }
    }

    function getFilteredLeads() {
        const q = searchInput.value.trim().toLowerCase();
        const branch = filterBranch.value;
        const status = filterStatus.value;

        return allLeads.filter(l => {
            const matchesBranch = branch === 'all' || l.branch_key === branch;
            const matchesStatus = status === 'all' || (l.status || 'new') === status;
            const matchesQuery = !q ||
                (l.name || '').toLowerCase().includes(q) ||
                (l.phone || '').toLowerCase().includes(q) ||
                (l.course_name || '').toLowerCase().includes(q);
            return matchesBranch && matchesStatus && matchesQuery;
        });
    }

    function renderTable() {
        const list = getFilteredLeads();
        tbody.innerHTML = '';

        if (list.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        list.forEach((lead, idx) => {
            const status = lead.status || 'new';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${idx + 1}</td>
                <td><strong>${escapeHtml(lead.name)}</strong></td>
                <td><a class="phone-link" href="tel:${escapeHtml(lead.phone)}">${escapeHtml(lead.phone)}</a></td>
                <td><span class="branch-pill branch-${escapeHtml(lead.branch_key)}">${escapeHtml(lead.branch_name)}</span></td>
                <td>${escapeHtml(lead.course_name)}</td>
                <td>${formatDate(lead.created_at)}</td>
                <td>
                    <select class="status-select status-${status}" data-id="${lead.id}">
                        <option value="new" ${status === 'new' ? 'selected' : ''}>Yangi</option>
                        <option value="contacted" ${status === 'contacted' ? 'selected' : ''}>Bog'lanildi</option>
                        <option value="enrolled" ${status === 'enrolled' ? 'selected' : ''}>O'qishga yozildi</option>
                        <option value="rejected" ${status === 'rejected' ? 'selected' : ''}>Rad etildi</option>
                    </select>
                </td>
                <td>
                    <button class="delete-btn" data-id="${lead.id}" title="O'chirish"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.status-select').forEach(sel => {
            sel.addEventListener('change', (e) => updateLeadStatus(e.target.dataset.id, e.target.value));
        });
        tbody.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => deleteLead(e.currentTarget.dataset.id));
        });
    }

    // --- Export CSV ---
    exportBtn.addEventListener('click', () => {
        const list = getFilteredLeads();
        if (list.length === 0) return;

        const headers = ['Ism', 'Telefon', 'Filial', 'Kurs', 'Holat', 'Sana'];
        const rows = list.map(l => [
            l.name, l.phone, l.branch_name, l.course_name, l.status || 'new', formatDate(l.created_at)
        ].map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));

        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `techbridge_arizalar_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });

    searchInput.addEventListener('input', renderTable);
    filterBranch.addEventListener('change', renderTable);
    filterStatus.addEventListener('change', renderTable);
    refreshBtn.addEventListener('click', loadLeads);
});
