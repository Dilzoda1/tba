document.addEventListener("DOMContentLoaded", () => {
  const CONFIG = window.TECHBRIDGE_CONFIG || {};
  const LOCAL_STORAGE_KEY = "techbridge_leads_v1";

  const BRANCHES = {
    yakkabog: {
      name: "Yakkabog' filiali",
      address: "Qashqadaryo viloyati, Yakkabog' tumani",
      landmark: "Yakkabog' tumani markazi, IT-Center binosi",
      workHours: "09:00 - 19:00",
      phoneDisplay: "+998 33 336 03 00",
      phoneHref: "tel:+998333360300",
      addressLabel: "Manzil (Yakkabog' tumani)",
      mapLink: "https://goo.gl/maps/rWgKPMfxzKSNpP6L9",
      mapEmbed:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1141.2291079549323!2d66.69380555!3d38.97619445!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzjCsDU4JzM0LjMiTiA2NsKwNDEnMzcuNyJF!5e0!3m2!1sen!2s!4v1690000000000!5m2!1sen!2s",
      instagramHandle: "@tba_uz",
      instagramHref:
        "https://www.instagram.com/tba_uz?utm_source=ig_web_button_share_sheet&knvt=ZDNlZDc0MzIxNw==",
      courses: [
        { value: "dasturlash", label: "Dasturlash" },
        { value: "kiberxavfsizlik", label: "Kiberxavfsizlik" },
        { value: "flutter", label: "Flutter" },
        { value: "robototexnika", label: "Robototexnika" },
      ],
    },
    chiroqchi: {
      name: "Chiroqchi filiali",
      address: "Qashqadaryo viloyati, Chiroqchi tumani",
      landmark: "Chiroqchi tumani markazi, IT-Center binosi",
      workHours: "09:00 - 19:00",
      phoneDisplay: "+998 87 450 03 00",
      phoneHref: "tel:+998874500300",
      addressLabel: "Manzil (Chiroqchi tumani, IT-Center)",
      mapLink: "https://maps.app.goo.gl/4pLET4BqtkeFxiWS9",
      mapEmbed:
        "https://maps.google.com/maps?q=2HMH%2B82R+IT-Center,+Chiroqchi,+Qashqadaryo&t=&z=16&ie=UTF8&iwloc=&output=embed",
      instagramHandle: "@tba_chiroqchi",
      instagramHref:
        "https://www.instagram.com/tba_chiroqchi?gwpx=MWRjamVhOXFma3BiOQ==",
      courses: [
        { value: "dasturlash", label: "Dasturlash" },
        { value: "ai", label: "AI (Sun'iy intellekt)" },
        { value: "smm", label: "SMM" },
        { value: "ingliz-tili", label: "Ingliz tili" },
        { value: "kiberxavfsizlik", label: "Kiberxavfsizlik" },
      ],
    },
  };

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));
  }

  function isValidPhone(phone) {
    if (!/^[+\d\s()-]+$/.test(phone)) return false;
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 9 && digits.length <= 15;
  }

  function getSupabaseHeaders(extra = {}) {
    const key = (CONFIG.supabaseAnonKey || "").trim();
    const headers = { apikey: key, ...extra };
    if (key.startsWith("eyJ")) {
      headers["Authorization"] = `Bearer ${key}`;
    }
    return headers;
  }

  // --- Dark Mode ---
  const themeToggleBtns = [
    document.getElementById("theme-toggle"),
    document.getElementById("theme-toggle-mobile"),
  ];
  const html = document.documentElement;

  if (
    localStorage.getItem("color-theme") === "dark" ||
    (!("color-theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    html.classList.add("dark");
    updateIcons("dark");
  } else {
    html.classList.remove("dark");
    updateIcons("light");
  }

  themeToggleBtns.forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", () => {
        html.classList.toggle("dark");
        const mode = html.classList.contains("dark") ? "dark" : "light";
        localStorage.setItem("color-theme", mode);
        updateIcons(mode);
      });
    }
  });

  function updateIcons(theme) {
    themeToggleBtns.forEach((btn) => {
      if (btn) {
        const icon = btn.querySelector("i");
        icon.classList.toggle("fa-sun", theme === "dark");
        icon.classList.toggle("fa-moon", theme !== "dark");
      }
    });
  }

  // --- Mobile Menu (Right-Side Drawer) ---
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileMenuClose = document.getElementById("mobile-menu-close");
  const mobileMenuOverlay = document.getElementById("mobile-menu-overlay");

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add("active");
    if (mobileMenuOverlay) mobileMenuOverlay.classList.add("active");
    document.body.classList.add("menu-open");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("active");
    if (mobileMenuOverlay) mobileMenuOverlay.classList.remove("active");
    document.body.classList.remove("menu-open");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      if (mobileMenu.classList.contains("active")) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    if (mobileMenuClose) {
      mobileMenuClose.addEventListener("click", closeMobileMenu);
    }

    if (mobileMenuOverlay) {
      mobileMenuOverlay.addEventListener("click", closeMobileMenu);
    }

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("active")) {
        closeMobileMenu();
      }
    });
  }

  // --- Course Filter ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const courseCards = document.querySelectorAll(
    "#courses-grid .course-card-modern",
  );
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const selected = btn.dataset.filter;
      courseCards.forEach((card) => {
        const branches = card.dataset.branches.split(" ");
        card.classList.toggle(
          "hidden",
          selected !== "all" && !branches.includes(selected),
        );
      });
    });
  });

  // --- Contact Map & Info Switcher ---
  const branchTabBtns = document.querySelectorAll(".branch-tab-btn");
  const phoneLabel = document.getElementById("branch-phone-label");
  const phoneLink = document.getElementById("branch-phone-link");
  const addressLabel = document.getElementById("branch-address-label");
  const instagramLabel = document.getElementById("branch-instagram-label");
  const instagramLink = document.getElementById("branch-instagram-link");
  const branchSelect = document.getElementById("branch-select");
  const courseSelect = document.getElementById("course-select");

function switchContactBranch(branchKey) {
  const data = BRANCHES[branchKey];
  if (!data) return;
  branchTabBtns.forEach((b) =>
    b.classList.toggle("active", b.dataset.mapBranch === branchKey),
  );
  phoneLabel.textContent = `Telefon raqam (${data.name})`;
  phoneLink.textContent = data.phoneDisplay;
  phoneLink.href = data.phoneHref;
  addressLabel.textContent = data.addressLabel;
  mapLink.href = data.mapLink;
  instagramLabel.textContent = `Instagram sahifa (${data.name})`;
  instagramLink.textContent = data.instagramHandle;
  instagramLink.href = data.instagramHref;
}

  function populateCourses(branchKey) {
    const data = BRANCHES[branchKey];
    if (!data || !courseSelect) return;
    courseSelect.innerHTML =
      '<option value="" disabled selected>Kursni tanlang</option>';
    data.courses.forEach((course) => {
      const option = document.createElement("option");
      option.value = course.value;
      option.textContent = course.label;
      courseSelect.appendChild(option);
    });
  }

  branchTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const branchKey = btn.dataset.mapBranch;
      switchContactBranch(branchKey);
      if (branchSelect) {
        branchSelect.value = branchKey;
        populateCourses(branchKey);
      }
    });
  });

  if (branchSelect) {
    populateCourses(branchSelect.value);
    branchSelect.addEventListener("change", (e) => {
      populateCourses(e.target.value);
      switchContactBranch(e.target.value);
    });
  }

  document.querySelectorAll(".select-branch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const branchKey = btn.dataset.branch;
      if (branchSelect) {
        branchSelect.value = branchKey;
        populateCourses(branchKey);
      }
      switchContactBranch(branchKey);
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    });
  });

  // --- Save Lead to Supabase or localStorage ---
  function isSupabaseEnabled() {
    return Boolean(
      CONFIG.supabaseUrl &&
        CONFIG.supabaseAnonKey &&
        CONFIG.supabaseUrl.startsWith("http"),
    );
  }

  async function saveLead(lead) {
    if (isSupabaseEnabled()) {
      const table = CONFIG.supabaseTable || "leads";
      const res = await fetch(
        `${CONFIG.supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}`,
        {
          method: "POST",
          headers: getSupabaseHeaders({
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          }),
          body: JSON.stringify({
            name: lead.name,
            phone: lead.phone,
            branch_key: lead.branch_key,
            branch_name: lead.branch_name,
            course_name: lead.course_name,
            status: "new",
          }),
        },
      );
      if (!res.ok) {
        const err = await res.text();
        throw new Error("Bazaga saqlashda xatolik: " + err);
      }
    } else {
      const existing = JSON.parse(
        localStorage.getItem(LOCAL_STORAGE_KEY) || "[]",
      );
      existing.unshift({
        id: Date.now(),
        ...lead,
        status: "new",
        created_at: new Date().toISOString(),
      });
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing));
    }
  }

  // --- Optional Telegram Notification ---
  async function notifyTelegramIfConfigured(lead) {
    const token = (CONFIG.telegramBotToken || "").trim();
    const chatId = (
      (CONFIG.telegramBranchChatIds &&
        CONFIG.telegramBranchChatIds[lead.branch_key]) ||
      CONFIG.telegramDefaultChatId ||
      ""
    ).trim();
    if (!token || !chatId) return;

    const text = [
      "🎓 <b>Yangi ariza — TechBridge</b>",
      `📍 <b>Filial:</b> ${escapeHtml(lead.branch_name)}`,
      `📚 <b>Kurs:</b> ${escapeHtml(lead.course_name)}`,
      `👤 <b>Ism:</b> ${escapeHtml(lead.name)}`,
      `📞 <b>Telefon:</b> ${escapeHtml(lead.phone)}`,
    ].join("\n");

    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      });
    } catch (err) {
      console.warn("Telegramga yuborilmadi:", err);
    }
  }

  // --- Form Submit ---
  const contactForm = document.getElementById("contact-form-element");
  const studentNameInput = document.getElementById("student-name");
  const studentPhoneInput = document.getElementById("student-phone");
  const submitBtn = document.getElementById("submit-btn");
  const formError = document.getElementById("form-error");
  const successModal = document.getElementById("success-modal");
  const modalMessage = document.getElementById("modal-message");
  const closeModalBtn = document.getElementById("close-modal");

  function showFormError(msg) {
    if (!formError) return;
    formError.textContent = msg;
    formError.classList.remove("hidden");
  }

  if (contactForm && successModal) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (formError) {
        formError.classList.add("hidden");
        formError.textContent = "";
      }

      const name = studentNameInput.value.trim();
      const phone = studentPhoneInput.value.trim();
      const branchKey = branchSelect.value;

      if (name.length < 2) {
        showFormError("Iltimos, ism familiyangizni to'liq kiriting.");
        studentNameInput.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        showFormError("Iltimos, telefon raqamingizni to'g'ri kiriting (masalan: +998 90 123 45 67).");
        studentPhoneInput.focus();
        return;
      }

      if (!courseSelect.value) {
        showFormError("Iltimos, o'qimoqchi bo'lgan kursingizni tanlang.");
        courseSelect.focus();
        return;
      }

      const branchName = BRANCHES[branchKey]?.name || "TechBridge";
      const courseName =
        courseSelect.options[courseSelect.selectedIndex]?.text ||
        courseSelect.value;

      const lead = {
        name,
        phone,
        branch_key: branchKey,
        branch_name: branchName,
        course_name: courseName,
      };

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Yuborilmoqda...";

      try {
        await saveLead(lead);
        await notifyTelegramIfConfigured(lead);

        if (modalMessage) {
          modalMessage.textContent = `${branchName} (${courseName}) bo'yicha arizangiz qabul qilindi. Tez orada menejerlarimiz siz bilan bog'lanishadi.`;
        }
        successModal.classList.remove("hidden");
        contactForm.reset();
        branchSelect.value = branchKey;
        populateCourses(branchKey);
      } catch (err) {
        console.error(err);
        showFormError(
          "Arizani yuborishda xatolik yuz berdi. Internet aloqasi yoki baza sozlamalarini tekshirib, qayta urinib ko'ring.",
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  if (closeModalBtn && successModal) {
    closeModalBtn.addEventListener("click", () =>
      successModal.classList.add("hidden"),
    );
    successModal.addEventListener("click", (e) => {
      if (e.target === successModal) successModal.classList.add("hidden");
    });
  }

  // --- Mentor 3D Flip + Tilt Cards ---
  const mentorFlipCards = document.querySelectorAll(".mentor-flip-card");
  mentorFlipCards.forEach((card) => {
    const shell = card.querySelector(".mentor-tilt-shell");

    const resetTilt = () => {
      if (!shell) return;
      shell.style.setProperty("--rx", "0deg");
      shell.style.setProperty("--ry", "0deg");
    };

    const toggleFlip = () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      resetTilt();
    };

    card.querySelectorAll(".mentor-back-socials a").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    });

    card.addEventListener("mousemove", (e) => {
      if (!shell || card.classList.contains("is-flipped")) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = (x / rect.width - 0.5) * 16;
      const rotateX = (y / rect.height - 0.5) * -16;

      shell.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
      shell.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
    });

    card.addEventListener("mouseleave", resetTilt);

    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      toggleFlip();
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    // --- Bizning Manzillar + Faqat Mentorlar bo'limini almashtirish ---
  const locationSelect = document.getElementById("branch-location-select");
  const locationMapIframe = document.getElementById("location-map-iframe");
  const locTitle = document.getElementById("loc-title");
  const locAddress = document.getElementById("loc-address");
  const locLandmark = document.getElementById("loc-landmark");
  const locHours = document.getElementById("loc-hours");
  const locPhone = document.getElementById("loc-phone");
  const locInstagram = document.getElementById("loc-instagram");
  const locInstagramText = document.getElementById("loc-instagram-text");
  const locMapLink = document.getElementById("loc-map-link");
  const mentorsBranchBadge = document.getElementById("mentors-branch-badge");

  function updateBranchLocationAndMentors(branchKey) {
    const data = BRANCHES[branchKey];
    if (!data) return;

    // 1. Manzillar bo'limidagi xarita va ma'lumotlarni yangilash
    if (locationMapIframe) locationMapIframe.src = data.mapEmbed;
    if (locTitle) locTitle.textContent = data.name;
    if (locAddress) locAddress.textContent = data.address;
    if (locLandmark) locLandmark.textContent = data.landmark;
    if (locHours) locHours.textContent = data.workHours;
    if (locPhone) {
      locPhone.href = data.phoneHref;
      const phoneSpan = locPhone.querySelector("span");
      if (phoneSpan) phoneSpan.textContent = data.phoneDisplay;
    }
    if (locInstagram) locInstagram.href = data.instagramHref;
    if (locInstagramText) locInstagramText.textContent = data.instagramHandle;
    if (locMapLink) locMapLink.href = data.mapLink;

    // 2. Faqat Mentorlar bo'limini tanlangan filialga o'tkazish
    mentorFlipCards.forEach((card) => {
      const cardBranch = card.dataset.branch || "yakkabog";
      const isMatch = cardBranch === branchKey;
      card.classList.toggle("hidden", !isMatch);
      // Boshqa filialga o'tganda ochiq qolgan kartani old tomoniga qaytarish
      if (!isMatch) {
        card.classList.remove("is-flipped");
        card.setAttribute("aria-pressed", "false");
      }
    });

    if (mentorsBranchBadge) {
      mentorsBranchBadge.innerHTML = `<i class="fas fa-location-dot"></i> ${data.name} mentorlari`;
    }
  }

  if (locationSelect) {
    updateBranchLocationAndMentors(locationSelect.value);
    locationSelect.addEventListener("change", (e) => {
      updateBranchLocationAndMentors(e.target.value);
    });
  }
  });
});