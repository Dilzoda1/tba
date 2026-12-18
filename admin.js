window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    window.location.reload();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const CONFIG = window.TECHBRIDGE_CONFIG || {};

  const loginScreen = document.getElementById("login-screen");
  const dashboard = document.getElementById("dashboard");
  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("admin-email");
  const passwordInput = document.getElementById("admin-password");
  const loginSubmitBtn = document.getElementById("login-submit-btn");
  const loginError = document.getElementById("login-error");
  const logoutBtn = document.getElementById("logout-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const exportBtn = document.getElementById("export-btn");
  const themeToggle = document.getElementById("admin-theme-toggle");
  const modeBadge = document.getElementById("storage-mode-badge");
  const adminError = document.getElementById("admin-error");
  const adminErrorText = document.getElementById("admin-error-text");

  const searchInput = document.getElementById("search-input");
  const filterBranch = document.getElementById("filter-branch");
  const filterStatus = document.getElementById("filter-status");
  const tbody = document.getElementById("leads-tbody");
  const emptyState = document.getElementById("empty-state");

  const statTotal = document.getElementById("stat-total");
  const statNew = document.getElementById("stat-new");
  const statYakkabog = document.getElementById("stat-yakkabog");
  const statChiroqchi = document.getElementById("stat-chiroqchi");

  let allLeads = [];
  let currentAccessToken = "";
  let currentUserEmail = "";

  function getBaseUrl() {
    return (CONFIG.supabaseUrl || "").trim().replace(/\/$/, "");
  }

  function isSupabaseEnabled() {
    return Boolean(
      getBaseUrl().startsWith("http") && (CONFIG.supabaseAnonKey || "").trim(),
    );
  }

  function getAuthHeaders(extra = {}) {
    return {
      apikey: (CONFIG.supabaseAnonKey || "").trim(),
      Authorization: `Bearer ${currentAccessToken}`,
      ...extra,
    };
  }

  function showError(message) {
    if (!adminError || !adminErrorText) return;
    adminErrorText.textContent = message;
    adminError.classList.remove("hidden");
  }

  function clearError() {
    if (!adminError) return;
    adminError.classList.add("hidden");
    if (adminErrorText) adminErrorText.textContent = "";
  }

  function showLoginError(message) {
    if (!loginError) return;
    loginError.textContent = message;
    loginError.classList.remove("hidden");
  }

  function forceLogout(reason) {
    currentAccessToken = "";
    currentUserEmail = "";
    allLeads = [];
    dashboard.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    clearError();
    if (reason) {
      showLoginError(reason);
    }
  }

  // --- Theme ---
  const html = document.documentElement;
  if (
    localStorage.getItem("color-theme") === "dark" ||
    (!("color-theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    html.classList.add("dark");
    themeToggle.querySelector("i").className = "fas fa-sun";
  }
  themeToggle.addEventListener("click", () => {
    html.classList.toggle("dark");
    const isDark = html.classList.contains("dark");
    localStorage.setItem("color-theme", isDark ? "dark" : "light");
    themeToggle.querySelector("i").className = isDark
      ? "fas fa-sun"
      : "fas fa-moon";
  });

  // --- Auth ---
  function showDashboard() {
    loginScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");
    modeBadge.textContent = currentUserEmail
      ? `Himoyalangan (${currentUserEmail})`
      : "Supabase Auth";
    modeBadge.classList.add("live");
    loadLeads();
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.add("hidden");

    if (!isSupabaseEnabled()) {
      showLoginError("config.js faylida Supabase URL va kaliti sozlanmagan.");
      return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const originalText = loginSubmitBtn.textContent;
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = "Tekshirilmoqda...";

    try {
      const res = await fetch(
        `${getBaseUrl()}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: (CONFIG.supabaseAnonKey || "").trim(),
          },
          body: JSON.stringify({ email, password }),
        },
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.access_token) {
        throw new Error(
          data.error_description || data.msg || "Email yoki parol noto'g'ri!",
        );
      }

      currentAccessToken = data.access_token;
      currentUserEmail = data.user?.email || email;
      loginForm.reset();
      showDashboard();
    } catch (err) {
      console.error(err);
      const isNetworkErr = err instanceof TypeError;
      showLoginError(
        isNetworkErr
          ? "Supabase serveriga ulanib bo'lmadi. Internet yoki config.js dagi URL ni tekshiring."
          : "Email yoki parol noto'g'ri!",
      );
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = originalText;
    }
  });

  logoutBtn.addEventListener("click", async () => {
    if (currentAccessToken && isSupabaseEnabled()) {
      try {
        await fetch(`${getBaseUrl()}/auth/v1/logout`, {
          method: "POST",
          headers: getAuthHeaders(),
        });
      } catch {
        // Tarmoq xatosi bo'lsa ham sessiyani yopamiz
      }
    }
    loginForm.reset();
    loginError.classList.add("hidden");
    forceLogout();
  });

  // --- Data Layer ---
  async function loadLeads() {
    clearError();
    try {
      const table = CONFIG.supabaseTable || "leads";
      const res = await fetch(
        `${getBaseUrl()}/rest/v1/${table}?select=*&order=created_at.desc`,
        { headers: getAuthHeaders() },
      );

      if (res.status === 401 || res.status === 403) {
        forceLogout("Sessiya muddati tugadi. Iltimos, qaytadan kiring.");
        return;
      }

      if (!res.ok) {
        const details = await res.text();
        throw new Error(`Server xatosi (${res.status}): ${details}`);
      }

      allLeads = await res.json();
    } catch (err) {
      console.error(err);
      allLeads = [];
      showError(
        "Arizalarni yuklashda xatolik yuz berdi. Internet aloqasi va RLS qoidalarini tekshiring.",
      );
    }
    updateStats();
    renderTable();
  }

  async function updateLeadStatus(id, newStatus) {
    clearError();
    try {
      const table = CONFIG.supabaseTable || "leads";
      const res = await fetch(
        `${getBaseUrl()}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: getAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (res.status === 401 || res.status === 403) {
        forceLogout("Sessiya muddati tugadi. Iltimos, qaytadan kiring.");
        return;
      }

      if (!res.ok) {
        throw new Error(`Holatni yangilab bo'lmadi (${res.status})`);
      }

      allLeads = allLeads.map((l) =>
        String(l.id) === String(id) ? { ...l, status: newStatus } : l,
      );
      updateStats();
      renderTable();
    } catch (err) {
      console.error(err);
      showError("Holatni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.");
      renderTable();
    }
  }

  async function deleteLead(id) {
    if (!confirm("Ushbu arizani o'chirmoqchimisiz?")) return;
    clearError();
    try {
      const table = CONFIG.supabaseTable || "leads";
      const res = await fetch(
        `${getBaseUrl()}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        },
      );

      if (res.status === 401 || res.status === 403) {
        forceLogout("Sessiya muddati tugadi. Iltimos, qaytadan kiring.");
        return;
      }

      if (!res.ok) {
        throw new Error(`O'chirishda xatolik (${res.status})`);
      }

      allLeads = allLeads.filter((l) => String(l.id) !== String(id));
      updateStats();
      renderTable();
    } catch (err) {
      console.error(err);
      showError("Arizani o'chirishda xatolik yuz berdi. Qayta urinib ko'ring.");
    }
  }

  // --- UI Helpers ---
  function updateStats() {
    statTotal.textContent = allLeads.length;
    statNew.textContent = allLeads.filter(
      (l) => (l.status || "new") === "new",
    ).length;
    statYakkabog.textContent = allLeads.filter(
      (l) => l.branch_key === "yakkabog",
    ).length;
    statChiroqchi.textContent = allLeads.filter(
      (l) => l.branch_key === "chiroqchi",
    ).length;
  }

  function escapeHtml(str) {
    return String(str || "").replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    );
  }

  function formatDate(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("uz-UZ", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  function getFilteredLeads() {
    const q = searchInput.value.trim().toLowerCase();
    const branch = filterBranch.value;
    const status = filterStatus.value;

    return allLeads.filter((l) => {
      const matchesBranch = branch === "all" || l.branch_key === branch;
      const matchesStatus = status === "all" || (l.status || "new") === status;
      const matchesQuery =
        !q ||
        (l.name || "").toLowerCase().includes(q) ||
        (l.phone || "").toLowerCase().includes(q) ||
        (l.course_name || "").toLowerCase().includes(q);
      return matchesBranch && matchesStatus && matchesQuery;
    });
  }

  function renderTable() {
    const list = getFilteredLeads();
    tbody.innerHTML = "";

    if (list.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    list.forEach((lead, idx) => {
      const status = lead.status || "new";
      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>${idx + 1}</td>
                <td><strong>${escapeHtml(lead.name)}</strong></td>
                <td><a class="phone-link" href="tel:${escapeHtml(lead.phone)}">${escapeHtml(lead.phone)}</a></td>
                <td><span class="branch-pill branch-${escapeHtml(lead.branch_key)}">${escapeHtml(lead.branch_name)}</span></td>
                <td>${escapeHtml(lead.course_name)}</td>
                <td>${formatDate(lead.created_at)}</td>
                <td>
                    <select class="status-select status-${escapeHtml(status)}" data-id="${escapeHtml(lead.id)}">
                        <option value="new" ${status === "new" ? "selected" : ""}>Yangi</option>
                        <option value="contacted" ${status === "contacted" ? "selected" : ""}>Bog'lanildi</option>
                        <option value="enrolled" ${status === "enrolled" ? "selected" : ""}>O'qishga yozildi</option>
                        <option value="rejected" ${status === "rejected" ? "selected" : ""}>Rad etildi</option>
                    </select>
                </td>
                <td>
                    <button class="delete-btn" data-id="${escapeHtml(lead.id)}" title="O'chirish"><i class="fas fa-trash"></i></button>
                </td>
            `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".status-select").forEach((sel) => {
      sel.addEventListener("change", (e) =>
        updateLeadStatus(e.target.dataset.id, e.target.value),
      );
    });
    tbody.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", (e) =>
        deleteLead(e.currentTarget.dataset.id),
      );
    });
  }

  // --- Export CSV ---
  exportBtn.addEventListener("click", () => {
    const list = getFilteredLeads();
    if (list.length === 0) return;

    const headers = ["Ism", "Telefon", "Filial", "Kurs", "Holat", "Sana"];
    const rows = list.map((l) =>
      [
        l.name,
        l.phone,
        l.branch_name,
        l.course_name,
        l.status || "new",
        formatDate(l.created_at),
      ]
        .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
        .join(","),
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `techbridge_arizalar_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  searchInput.addEventListener("input", renderTable);
  filterBranch.addEventListener("change", renderTable);
  filterStatus.addEventListener("change", renderTable);
  refreshBtn.addEventListener("click", loadLeads);
});
