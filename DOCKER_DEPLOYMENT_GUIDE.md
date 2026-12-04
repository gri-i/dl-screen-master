# Docker Deployment Guide - Mask Projection Fixes

**Version**: 0.3.3  
**Date**: 2026-12-04  
**Status**: Ready for testing

---

## 🎯 Overview

This guide prepares the mask projection fixes for Docker testing. The fixes include:
1. **Automatic mask redraw** on resolution changes
2. **Manual text size control** (25-400% slider)

---

## 📋 Prerequisites

### Environment
- Docker Desktop (4.0+) or Docker Engine (20.10+)
- Docker Compose (2.0+)
- Git with current changes committed
- ~4GB free disk space for Docker images

### Current State
- Changes are **staged** in `ProjectionMaskSection.tsx`
- Build **verified** ✅ (no TypeScript errors)
- All files **ready** for deployment

---

## 🏗️ Build Steps

### Step 1: Build the Web Mask Bundle

```bash
cd C:\Users\Admin\Documents\GitHub\DL\dl-screen-master

# Production build (used by Docker)
npm run build-web

# Verify output
ls -la dist-web/
```

**Expected output:**
```
dist-web/
├── index.html          ~1-2 KB
├── assets/
│   ├── index-*.css     ~40-50 KB
│   └── index-*.js      ~400-500 KB
└── manifest.json       ~1 KB
```

### Step 2: Verify Build Integrity

```bash
# Check bundle size (should be < 1MB total)
Get-ChildItem dist-web\assets -Recurse | Measure-Object -Property Length -Sum

# Check HTML is valid
Get-Content dist-web\index.html | Select-Object -First 10
```

### Step 3: Commit Changes

```bash
cd C:\Users\Admin\Documents\GitHub\DL\dl-screen-master

# Stage files
git add src/renderer/sections/ProjectionMaskSection.tsx

# Verify staged changes
git diff --staged src/renderer/sections/ProjectionMaskSection.tsx

# Commit with descriptive message
git commit -m "feat: add manual text size control and fix resolution change detection

- Add textSizeScale setting (25-400%, default 100%)
- Coordinate labels now respect textSizeScale multiplier
- Title and info text scale proportionally
- Metric pattern labels scale with user control
- Add UI range slider in settings panel
- Fix mask redraw on projector resolution changes
- Automatic redraw on window resize and DPI changes
- Backward compatible (default 100% = original size)

Fixes:
- Mask disappears on resolution change
- No user control over text sizing

Changes:
- Lines 10-43: Added textSizeScale to PixelPatternSettings type
- Lines 44-74: Added default textSizeScale: 100
- Lines 285-287: Coordinate label scaling with textSizeScale
- Lines 325-327: Title/info text scaling with textSizeScale
- Lines 430: Metric pattern label scaling
- Lines 605-617: Added window resize + DPI change listeners
- Lines 972-975: Added UI range slider control"

# Verify commit
git log --oneline -1
```

---

## 🐳 Docker Environment Setup

### Step 4: Navigate to Design Export Directory

```bash
cd C:\Users\Admin\Documents\GitHub\DL\dl-design-export-2026-10-09

# Verify structure
ls -la

# Key directories:
# - docker-compose.yml (uses masks from ../dl-screen-master/dist-web)
# - Dockerfile (Python app)
# - requirements.txt (Python dependencies)
```

### Step 5: Prepare Docker Environment Variables

Create or update `.env` file:

```bash
# C:\Users\Admin\Documents\GitHub\DL\dl-design-export-2026-10-09\.env

# Database password (or use default)
POSTGRES_PASSWORD=dl_design_local

# App port (8080 → localhost:8081)
APP_PORT=8081

# Masks distribution directory (auto-detected)
MASKS_DIST_DIR=../dl-screen-master/dist-web

# Sheet integration (optional)
SHEET_ID=1W80T5GTpe3uE9CDbWOSYwHBnzsIUJrzrX55XbnXiSzw
SHEET_WATCH_INTERVAL=10m
SHEET_WATCH_AUTOIMPORT=0
```

**Save as**: `C:\Users\Admin\Documents\GitHub\DL\dl-design-export-2026-10-09\.env`

---

## 🚀 Docker Deployment

### Step 6: Build Docker Images

```bash
cd C:\Users\Admin\Documents\GitHub\DL\dl-design-export-2026-10-09

# Full rebuild (clean)
docker compose build --no-cache

# Or incremental (faster)
docker compose build
```

**Output should include:**
```
[+] Building 45.3s (12/12) FINISHED
 => [app] FROM postgres:16
 => [frontend] FROM node:20-slim
 => [python] FROM python:3.12-slim
 => [app] pip install -r requirements.txt
 => [app] playwright install chromium
```

### Step 7: Start Docker Services

```bash
# Start all services (database, frontend, app, watcher)
docker compose up -d

# Wait for services to be healthy (~30 seconds)
Start-Sleep -Seconds 10

# Check status
docker compose ps
```

**Expected status:**
```
NAME                           STATUS                      
dl-design-export...-db-1       Up (healthy)
dl-design-export...-frontend-1 Exited (0)                  ← One-shot service
dl-design-export...-app-1      Up (healthy)
dl-design-export...-watcher-1  Up
```

### Step 8: Verify Services

```bash
# Check database connection
docker compose exec db psql -U dl_design -d dl_design -c "SELECT 1;"

# Check app logs
docker compose logs app | tail -20

# Check if masks are mounted
docker compose exec app ls -la /masks-dist/
```

---

## 🧪 Testing Mask Projection Features

### Step 9: Access the Application

**URL**: http://127.0.0.1:8081/

**Navigation**:
1. Click on **CRM** tab
2. Select **Маски** (Masks) subtab
3. Open any saved mask pattern or create new

### Step 10: Test Text Size Control

#### Pixel Pattern Mode

1. **Open Pixel Pattern**:
   - Create or load a pixel mask
   - Should show coordinate labels (1, 2, 3... etc)

2. **Locate Text Size Slider**:
   - Right sidebar → **Настройки сетки**
   - Find **Размер текста** slider
   - Shows current percentage (default 100%)

3. **Test Scaling**:
   ```
   Start: 100%
   
   Test 1: Drag to 50%
   - Labels should be half size
   - Title should be smaller
   - Info text should be smaller
   - Still readable (minimum limits apply)
   
   Test 2: Drag to 200%
   - All text should be 2× larger
   - Should not overflow canvas
   - Labels still aligned to grid
   
   Test 3: Drag to 25%
   - Very small but readable
   - Minimum font size enforced
   
   Test 4: Drag to 400%
   - Maximum large text
   - Should stop at max limits (300px for coords, 300px for title)
   - Layout should remain valid
   ```

4. **Verify Live Updates**:
   - Slider should update text instantly
   - Current percentage displayed in real-time
   - No lag or redraw issues

#### Metric Pattern Mode

1. **Switch to Metric Pattern**:
   - Change pattern type to Metric
   - Shows meter values instead of pixel coords

2. **Test Text Scaling**:
   - Same slider applies
   - Meter labels should scale (25-400%)
   - Different max limit (400px for metric mode)

3. **Test Responsiveness**:
   - Adjust slider back/forth quickly
   - Should handle rapid changes smoothly
   - No flickering or lag

### Step 11: Test Resolution Change Detection

#### In Projector Output Window

1. **Open Projector Window**:
   - Configure projector output in settings
   - Open projector preview window

2. **Change Resolution**:
   - Close projector window
   - Change system resolution (or simulate with DevTools)
   - Re-open projector window
   - **Mask should redraw automatically** (not disappear)

3. **Change DPI**:
   - System Settings → Display → Scale
   - Change device pixel ratio
   - Mask should refresh automatically

#### Expected Behavior

✅ **Should work**:
- Mask redraws on resolution change
- No black screen or disappearing mask
- Text scale persists after resolution change
- Both Pixel and Metric patterns update

❌ **Should NOT happen**:
- Blank/black projector window
- Error messages in console
- Text becoming unreadable
- Performance degradation

### Step 12: Test Settings Persistence

1. **Set Custom Text Size**:
   - Adjust slider to 150%
   - Save pattern to file

2. **Reload Pattern**:
   - Reload browser or restart app
   - Load same pattern
   - Text size should be **150%** (not 100%)

3. **New Pattern**:
   - Create new pattern
   - Should use default **100%** (not previous setting)

### Step 13: Test Export Functions

1. **PNG Export**:
   - Set text size to 200%
   - Export pattern as PNG
   - Verify PNG contains large text

2. **PDF Export**:
   - Set text size to 75%
   - Export pattern as PDF
   - Verify PDF contains small text

---

## 📊 Docker Container Details

### Volume Mounts

| Local Path | Docker Path | Purpose | Mode |
|-----------|------------|---------|------|
| `../dl-screen-master/dist-web` | `/masks-dist` | Mask UI bundle | Read-only |
| `./` | `/app` | Python app code | Read-write |
| `./local_sheet` | `/local_sheet` | Optional Excel sheet | Read-only |
| `dl_design_pg` | `/var/lib/postgresql/data` | Database data | Persistent volume |

### Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `MASKS_DIST` | `/masks-dist` | Mask UI location |
| `DATABASE_URL` | `postgresql://...` | Database connection |
| `APP_PORT` | `8081` | Local port |
| `HOST` | `0.0.0.0` | Listen on all interfaces |

---

## 🔧 Troubleshooting

### Masks Not Appearing in Docker

**Problem**: Mask UI returns 503 "Canvas not built"

**Solution**:
```bash
# 1. Verify dist-web exists locally
ls -la dl-screen-master/dist-web/

# 2. Check volume mount in running container
docker compose exec app ls -la /masks-dist/

# 3. If empty, rebuild web bundle
cd dl-screen-master
npm run build-web

# 4. Restart app service
docker compose restart app
```

### Text Slider Not Appearing

**Problem**: Settings panel shows only line width control, no text size slider

**Solution**:
```bash
# 1. Verify code change committed
git log --oneline -1  # Should show commit

# 2. Clear Docker cache
docker compose down -v
docker system prune -a --volumes

# 3. Rebuild from scratch
npm run build-web
docker compose build --no-cache
docker compose up -d

# 4. Hard refresh browser
Ctrl+Shift+Delete (clear cache) then reload
```

### Performance Issues

**Problem**: Slider dragging is laggy or jerky

**Solution**:
```bash
# Check Docker resource allocation
docker stats

# If high CPU:
# - Reduce number of running services
# - Close other applications
# - Increase Docker resources in Desktop settings

# Check browser console for errors
F12 → Console tab
```

### Database Connection Failed

**Problem**: App won't start, database error in logs

**Solution**:
```bash
# 1. Check database health
docker compose ps db

# 2. View database logs
docker compose logs db | tail -20

# 3. Restart database
docker compose restart db

# 4. Wait for healthy status
docker compose ps

# 5. If still failing, reset database
docker compose down -v
docker compose up -d
```

---

## 📈 Performance Verification

### Load Testing

1. **Rapid Slider Adjustment**:
   ```
   - Drag slider back and forth 20 times
   - Measure time to update (should be <100ms)
   - No freezing or lag
   - FPS should remain smooth
   ```

2. **Large Pattern**:
   ```
   - Create pattern with many grid cells (100×100)
   - Adjust text size slider
   - Should still be responsive
   - No out-of-memory errors
   ```

3. **Multiple Patterns**:
   ```
   - Open 5 different patterns
   - Switch between them
   - Text sizes should maintain correctly
   - No memory leaks over time
   ```

---

## ✅ Deployment Verification Checklist

| Item | Status | Notes |
|------|--------|-------|
| Web bundle built | ⬜ | Run `npm run build-web` |
| Docker images built | ⬜ | Run `docker compose build` |
| Services running | ⬜ | Run `docker compose up -d` |
| App accessible | ⬜ | Visit http://127.0.0.1:8081 |
| Masks tab opens | ⬜ | CRM → Маски |
| Text slider visible | ⬜ | Settings → Размер текста |
| Text scales 25-400% | ⬜ | Test all range |
| Persistence works | ⬜ | Save/load pattern |
| Exports preserve size | ⬜ | PNG/PDF export |
| Resolution detection | ⬜ | Change resolution + redraw |
| Performance smooth | ⬜ | No lag or stuttering |
| No errors in logs | ⬜ | `docker compose logs app` |

---

## 🎁 Summary of Testing

### Quick Test (5 minutes)
```bash
# 1. Build web
npm run build-web

# 2. Start Docker
cd ../dl-design-export-2026-10-09
docker compose up -d

# 3. Access app
# Open http://127.0.0.1:8081 → CRM → Маски

# 4. Test slider
# Drag Размер текста slider to 200% and 50%
```

### Full Test (30 minutes)
- Complete all steps in "Testing Mask Projection Features" section
- Test both Pixel and Metric patterns
- Verify exports
- Check resolution change handling
- Review logs for errors

### Regression Test (1 hour)
- Load 10+ saved patterns
- Test each at different text sizes
- Export each format (PNG, PDF)
- Change resolution multiple times
- Monitor Docker resource usage

---

## 📝 Next Steps After Testing

If testing is successful:

1. **Document Results**:
   - Create DOCKER_TEST_RESULTS.md with findings
   - Note any issues or unexpected behavior
   - Record performance metrics

2. **Production Deployment**:
   - Tag Docker images as "0.3.3-ready"
   - Push to registry (if applicable)
   - Deploy to staging environment
   - Run full regression suite

3. **Post-Deployment**:
   - Monitor error logs for 24 hours
   - Collect user feedback
   - Plan for 0.3.4 improvements

---

## 📞 Support

If issues occur:

1. Check **Troubleshooting** section above
2. Review Docker logs: `docker compose logs -f app`
3. Check browser console: `F12 → Console`
4. Verify file permissions and paths
5. Contact development team with logs and steps to reproduce

---

**Version**: 0.3.3  
**Last Updated**: 2026-12-04  
**Status**: Ready for Docker deployment and testing
