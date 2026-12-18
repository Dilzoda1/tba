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

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Faqat POST so'rov qabul qilinadi" });
  }

  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  if (!token) {
    return res.status(500).json({ error: "Bot tokeni serverda sozlanmagan" });
  }

  const { name, phone, branch_key, branch_name, course_name } = req.body || {};
  if (!name || !phone) {
    return res.status(400).json({ error: "Ism va telefon majburiy" });
  }

  const branchChats = {
    yakkabog: (process.env.TELEGRAM_YAKKABOG_CHAT_ID || "").trim(),
    chiroqchi: (process.env.TELEGRAM_CHIROQCHI_CHAT_ID || "").trim(),
  };

  const chatId =
    branchChats[branch_key] ||
    (process.env.TELEGRAM_DEFAULT_CHAT_ID || "").trim();

  if (!chatId) {
    return res.status(500).json({ error: "Chat ID serverda sozlanmagan" });
  }

  const text = [
    "🎓 <b>Yangi ariza — TechBridge</b>",
    `📍 <b>Filial:</b> ${escapeHtml(branch_name || branch_key)}`,
    `📚 <b>Kurs:</b> ${escapeHtml(course_name)}`,
    `👤 <b>Ism:</b> ${escapeHtml(name)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(phone)}`,
  ].join("\n");

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      },
    );

    if (!tgRes.ok) {
      const details = await tgRes.text();
      return res.status(502).json({ error: "Telegram xatosi", details });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "Server xatosi" });
  }
};
