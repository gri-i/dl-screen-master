# Quick Start: Using the Update System

## For Developers

### 1. Add to Your App UI
```tsx
import { UpdaterNotification } from '@renderer/components/UpdaterNotification';

function App() {
  return (
    <div>
      {/* Your content */}
      <UpdaterNotification lang={lang} />
    </div>
  );
}
```

That's it! The notification will automatically appear when updates are available.

### 2. Manual Update Check (Optional)
```tsx
// Trigger manual check
await window.updater.check('ru'); // or 'en' for English

// Listen to events
const unsubscribe = window.updater.onUpdateAvailable((data) => {
  console.log(`Update ${data.version} available!`);
});

// Don't forget to unsubscribe
unsubscribe();
```

## For Release Management

### Create Update Release on GitHub

1. **Update version** in `package.json`:
   ```json
   "version": "0.3.3"
   ```

2. **Configure GitHub username** in `package.json`:
   ```json
   "publish": {
     "provider": "github",
     "owner": "YOUR_GITHUB_USERNAME",
     "repo": "YOUR_REPO_NAME"
   }
   ```

3. **Build and package**:
   ```bash
   npm run build
   npm run package
   ```
   This creates installer in `release/` folder

4. **Create GitHub Release**:
   - Go to your GitHub repo
   - Click "Releases" → "Create new release"
   - Set tag to: `v0.3.3` (must match package.json version)
   - Add title and description
   - Upload the `.exe` file from `release/` folder
   - Publish!

5. **Auto-publish** (optional):
   ```bash
   $env:GH_TOKEN = "your_token"
   npm run package
   ```
   This will automatically upload to the Release you create

## How Users Experience It

1. **User launches app**
2. **After 10 seconds**: Background check for updates
3. **If update exists**: 
   - Notification appears: "Update Available - Version X.X.X"
   - Download starts automatically in background
4. **During download**:
   - Progress bar shows percentage
5. **After download**:
   - Green notification: "Update Ready"
   - "Restart Now" button appears
6. **User can**:
   - Click "Restart Now" → app updates and restarts
   - Click "Later" → continue working, update on next restart

## Update Check Schedule

- **Startup**: First check after 10 seconds
- **Ongoing**: Every 60 minutes automatically
- **Manual**: Any time via `window.updater.check(lang)`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "No new updates" shows | Make sure GitHub Release version matches package.json version |
| ".exe not found" error | Upload installer file to GitHub Release |
| Download fails | Check GitHub token permissions or network |
| Old version still runs | User might need to restart app after update |

## Languages Supported

- 🇷🇺 Russian (default)
- 🇬🇧 English

Pass the language to `UpdaterNotification`:
```tsx
<UpdaterNotification lang={'en'} />
```

## Files Reference

| File | Purpose |
|------|---------|
| `src/main/updater.ts` | Core update logic |
| `src/renderer/components/UpdaterNotification.tsx` | UI notifications |
| `src/main/preload.ts` | Exposes API to renderer |
| `package.json` | GitHub config + version |
| `UPDATER.md` | Full documentation |

---

**That's it!** Your update system is ready. Just add the `UpdaterNotification` component to your UI and users will get automatic updates.
