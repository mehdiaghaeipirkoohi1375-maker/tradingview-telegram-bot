const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

// 🔹 مقادیر از Environment Variables خونده می‌شن
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;
const SECRET = process.env.SECRET || "";
const TELEGRAM_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;

// تست ساده
app.get("/", (req, res) => {
  res.json({ ok: true, msg: "TradingView → Telegram webhook is running." });
});

// وبهوک برای TradingView
app.post("/webhook", async (req, res) => {
  try {
    const data = req.body || {};

    // اگه SECRET تنظیم کردی، بررسی بشه
    if (SECRET && data.key !== SECRET) {
      return res.status(401).json({ ok: false, error: "Unauthorized: bad key" });
    }

    // متن پیام
    let text = data.message;
    if (!text) {
      const side = (data.side || "").toUpperCase();
      const emoji = side === "LONG" ? "🚀" : side === "SHORT" ? "🔻" : "📊";
      const ticker = data.ticker || "Symbol";
      const interval = data.interval || "-";
      const price = data.price || data.close || "-";

      text = `${emoji} ${side || "SIGNAL"} on ${ticker}\nTF: ${interval}\nPrice: ${price}`;
    }

    // ارسال به تلگرام
    await axios.post(TELEGRAM_URL, { chat_id: CHAT_ID, text });

    res.json({ ok: true });
  } catch (err) {
    console.error("❌ خطا:", err?.response?.data || err.message);
    res.status(500).json({ ok: false, error: "Internal error" });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Webhook server running on port ${PORT}`);
});
