const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000" }));
app.use(express.json({limit:"8kb"}));

const appConfig = {
  timerPresets: {
    focus: 50 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  },
  themes: ["dark", "light", "pastel"],
  wallpapers: [
    {
      id: "cozy-bed",
      name: "Cozy Study Bed",
      url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1920&q=80",
    },
    {
      id: "minimal-desk",
      name: "Minimal Desk",
      url: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1920&q=80",
    },
    {
      id: "neon-city",
      name: "Neon Night",
      url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1920&q=80",
    },
    {
      id: "mountain-calm",
      name: "Mountain Calm",
      url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80",
    },
  ],
  tracks: [
    {
      id: "rainy-lofi",
      title: "Rainy Lofi",
      artist: "Mell-owo",
      url: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8f9af0700.mp3?filename=lofi-study-112191.mp3",
    },
    {
      id: "night-library",
      title: "Night Library",
      artist: "Youtubetronic",
      url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_0f2f3f57f9.mp3?filename=lofi-chill-medium-version-159456.mp3",
    },
    {
      id: "focus-flow",
      title: "Focus Flow",
      artist: "Aylex",
      url: "https://cdn.pixabay.com/download/audio/2022/08/02/audio_f52fcf2648.mp3?filename=lofi-study-112191.mp3",
    },
  ],
};

const defaults = {
  theme: "dark",
  wallpaperId: "cozy-bed",
  selectedTrackId: "rainy-lofi",
  volume: 0.35,
  customDurations: {
    focus: 50,
    shortBreak: 5,
    longBreak: 15,
  },
};

app.get("/api/config", (_req, res) => {
  res.json(appConfig);
});

const { randomUUID } = require("node:crypto");
const sessions = new Map();

function sessionId(req) {
  return /(?:^|; *)focusId=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.cookie || "")?.[1];
}

app.use("/api/settings", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get("/api/settings", (req, res) => {
  res.json(sessions.get(sessionId(req)) || defaults);
});

app.post("/api/settings", (req, res) => {
  const patch = req.body;
  const valid = {
    theme: v => appConfig.themes.includes(v),
    wallpaperId: v => appConfig.wallpapers.some(w => w.id === v),
    selectedTrackId: v => appConfig.tracks.some(t => t.id === v),
    volume: v => Number.isFinite(v) && v >= 0 && v <= 1,
    customDurations: v => v && typeof v === "object" && !Array.isArray(v) &&
      Object.entries(v).every(([k,m]) => Object.hasOwn(defaults.customDurations,k)
        && Number.isInteger(m) && m >= 1 && m <= 180)
  };
  if (!patch || Array.isArray(patch) || !Object.entries(patch).every(([k,v]) =>
      Object.hasOwn(valid,k) && valid[k](v))) {
    return res.status(400).json({error:"Invalid timer preferences"});
  }
  let id = sessionId(req);
  if (!sessions.has(id)) {
    id = randomUUID();
    res.cookie("focusId", id, { httpOnly:true, sameSite:"lax", path:"/api/settings" });
  }
  const old = sessions.get(id) || defaults;
  const settings = {...old, ...patch, customDurations:{...old.customDurations,...patch.customDurations}};
  sessions.delete(id);
  sessions.set(id, settings);
  if (sessions.size > 1000) sessions.delete(sessions.keys().next().value);
  res.json({ok:true, settings});
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

module.exports = app;
if (require.main === module) app.listen(PORT, () => {
  console.log(`Pomodoro API running on http://localhost:${PORT}`);
});
