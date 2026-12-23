# Focus Timer API

Serve media options and timer preferences to the Focus Timer interface.

**Node.js · Express**

## How it works

`GET /api/config` supplies the available tracks and wallpapers. `GET /api/settings` returns preferences. `POST /api/settings` merges updates into the running process.

## Run locally

Use Node.js 22. The server defaults to port 5000 and accepts a `PORT` override.

```powershell
npm ci
npm start
```

## What to check

Visit `http://localhost:5000/api/health`, then inspect `/api/config` and `/api/settings`. Restart the process and observe the settings reset.

## Scope and limitations

State is shared across clients and is lost on restart. Keep the service local until storage and account separation are implemented.
