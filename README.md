# TiffinTrack — static prototype

Plain HTML / CSS / Bootstrap version of the TiffinTrack UI for sharing without a Django backend.

## Pages

| File | Description |
|------|-------------|
| `index.html` | Home — browse kitchens |
| `kitchen.html` | Kitchen detail (Amma's Kitchen) |
| `profile/index.html` | Dashboard + today's deliveries |
| `profile/schedule.html` | Future meal cancellations |
| `profile/info.html` | Account info |
| `profile/wallet.html` | Wallet ledger |
| `profile/subscriptions.html` | Manage subscriptions |
| `profile/skips.html` | Skip history |
| `profile/preferences.html` | Preferences |

## Preview locally

```bash
cd prototype
python3 -m http.server 8080
```

Open http://127.0.0.1:8080/

## Host on GitHub Pages

1. Create a new GitHub repository (or use an existing one).
2. Push **this `prototype` folder’s contents** as the repo root (or keep them in a `/docs` folder).
3. On GitHub: **Settings → Pages → Source**: deploy from `main` / root (or `/docs`).
4. Share the Pages URL (e.g. `https://YOUR_USER.github.io/REPO_NAME/`).

### Quick push (contents as repo root)

```bash
cd prototype
git init
git add .
git commit -m "Add TiffinTrack static prototype"
git branch -M main
git remote add origin git@github.com:YOUR_USER/YOUR_REPO.git
git push -u origin main
```

Then enable GitHub Pages for the `main` branch.

## Notes

- No backend — cancels/subscribes are confirm-dialog demos only.
- Today’s deliveries and schedule cut-offs use the browser clock in **Asia/Kolkata (IST)**.
- Styles match the Django app (`css/app.css` + Bootstrap 5.3 CDN).
