const express = require("express");
const cors    = require("cors");
const axios   = require("axios");
const app     = express();

app.use(cors({
  origin: ["https://sodo-games.vercel.app", "https://sodo-games-4oqll7dop-fisehatsion.vercel.app", "http://localhost:3000"],
  methods: ["GET","POST"],
}));
app.use(express.json());

const CHAPA_SECRET = process.env.CHAPA_SECRET || "CHASECK_TEST-SiUFhhXthjPUXZRMHfnY3SL5EqbzbKlF";
const CHAPA_URL    = "https://api.chapa.co/v1";

// ── Initialize payment ────────────────────────────────────────────────────────
app.post("/api/pay", async (req, res) => {
  const { userId, userName, gameId, amount, callbackUrl } = req.body;
  const txRef = `game-${gameId}-${userId}-${Date.now()}`;
  try {
    const resp = await axios.post(`${CHAPA_URL}/transaction/initialize`, {
      amount:        String(amount),
      currency:      "ETB",
      email:         `player${userId.replace(/[^a-zA-Z0-9]/g,"")}@gmail.com`,
      first_name:    userName || "Player",
      last_name:     "Sodo",
      tx_ref:        txRef,
      callback_url:  callbackUrl || "https://sodo-games.vercel.app",
      return_url:    callbackUrl || "https://sodo-games.vercel.app",
      customization: { title: "Sodo Game Zone", description: `Entry fee for ${gameId}` },
    }, { headers: { Authorization: `Bearer ${CHAPA_SECRET}` } });

    res.json({ success: true, checkoutUrl: resp.data.data.checkout_url, txRef });
  } catch (e) {
    res.status(500).json({ success: false, error: e.response?.data || e.message });
  }
});

// ── Verify payment ────────────────────────────────────────────────────────────
app.get("/api/verify/:txRef", async (req, res) => {
  try {
    const resp = await axios.get(`${CHAPA_URL}/transaction/verify/${req.params.txRef}`, {
      headers: { Authorization: `Bearer ${CHAPA_SECRET}` }
    });
    const status = resp.data.data?.status;
    res.json({ success: true, paid: status === "success", status });
  } catch (e) {
    res.status(500).json({ success: false, error: e.response?.data || e.message });
  }
});

app.listen(4000, () => console.log("Chapa server running on port 4000"));
