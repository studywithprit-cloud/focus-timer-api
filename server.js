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
    {id:"cozy-bed",name:"Dusk",url:"linear-gradient(130deg,#35284c,#854b58)"},
    {id:"minimal-desk",name:"Slate",url:"linear-gradient(130deg,#213344,#486278)"},
    {id:"neon-city",name:"Neon",url:"linear-gradient(130deg,#210853,#aa347c)"},
    {id:"mountain-calm",name:"Pines",url:"linear-gradient(130deg,#102d35,#45796a)"}
  ],
  tracks: [], // Audio files stay in the browser.
};

const defaults = {
  theme: "dark",
  wallpaperId: "cozy-bed",
  selectedTrackId: "",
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
    selectedTrackId: v => v === "",
    volume: v => Number.isFinite(v) && v >= 0 && v <= 1,
    customDurations: v => v && typeof v === "object" && !Array.isArray(v) &&
      Object.entries(v).every(([k,m]) => Object.hasOwn(defaults.customDurations,k)
        && Number.isInteger(m) && m >= 1 && m <= 180)
  };
  if (!patch || !Object.keys(patch).length || Array.isArray(patch) || !Object.entries(patch).every(([k,v]) =>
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
