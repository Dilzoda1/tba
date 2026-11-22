// =============================================================
// TECHBRIDGE SOZLAMALARI (Asosiy sayt va Admin panel uchun)
// =============================================================
window.TECHBRIDGE_CONFIG = {
  // 1. SUPABASE (Barcha telefon va kompyuterlardan sinxron ishlashi uchun)
  // DIQQAT: supabaseUrl oxirida /rest/v1/ BO'LMASIN!
  supabaseUrl: "https://mssdujaoqxwtdldurnjd.supabase.co",
  supabaseAnonKey: "sb_publishable_WCcuQV3qVn895wk92L35VA_4AfKWUDd",
  supabaseTable: "leads",

  // 2. ADMIN PANEL KIRISH MA'LUMOTLARI
  adminLogin: "admin",
  adminPassword: "techbridge2026",

  // 3. TELEGRAM BOT (Ixtiyoriy)
  telegramBotToken: "9133086975:AAFiB6rfAHriRwsqxqy9kzQ5WyjzvUTv0_M",
  telegramDefaultChatId: "8733786462",
  telegramBranchChatIds: {
    yakkabog: "",
    chiroqchi: "",
  },
};
