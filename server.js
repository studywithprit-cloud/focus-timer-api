const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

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

let userSettings = {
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

app.get("/api/settings", (_req, res) => {
  res.json(userSettings);
});

app.post("/api/settings", (req, res) => {
  userSettings = {
    ...userSettings,
    ...req.body,
    customDurations: {
      ...userSettings.customDurations,
      ...(req.body.customDurations || {}),
    },
  };

  res.json({ ok: true, settings: userSettings });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Pomodoro API running on http://localhost:${PORT}`);
});
