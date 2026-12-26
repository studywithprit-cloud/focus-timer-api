# Focus Timer API

Serve media options and timer preferences to the Focus Timer interface.

**Node.js · Express**

## How it works

`GET /api/config` supplies the gradient wallpapers and an empty track list. `GET /api/settings` returns preferences. `POST /api/settings` merges updates into the running process.

## Run locally

Use Node.js 22. The server defaults to port 5000 and accepts a `PORT` override.

```powershell
npm ci
npm start
```

## What to check

Visit `http://localhost:5000/api/health`, then inspect `/api/config` and `/api/settings`. Restart the process and observe the settings reset.

## Storage and limits

Preferences use an HTTP-only session cookie on the same origin. The API keeps the last 1,000 updated sessions in memory. Restarting it clears preferences. Durations range from 1 to 180 whole minutes. Use synthetic settings for local testing.

Run node --test on Node 22 to check validation and session isolation.

## Local checks

Start node server.js on port 5000 and run the web client with npm start. The config provides CSS gradients and an empty tracks array. Audio stays on the device.
