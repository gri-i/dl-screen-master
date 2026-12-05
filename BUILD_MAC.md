# Building for macOS

## Prerequisites
- macOS 10.13+
- Node.js 18+
- npm

## Steps

1. Clone the repository and checkout this branch:
```bash
git clone https://github.com/gri-i/dl-screen-master.git
cd dl-screen-master
git checkout feat/auto-update
```

2. Install dependencies:
```bash
npm install
```

3. Build and package for macOS:
```bash
npm run package
```

This will create:
- `release/DL_SCREEN MASTER-0.3.3-mac-x64.dmg` - DMG installer for Intel Mac
- `release/DL_SCREEN MASTER-0.3.3-mac-arm64.dmg` - DMG installer for Apple Silicon
- `release/DL_SCREEN MASTER-0.3.3-mac-x64.zip` - ZIP for Intel Mac
- `release/DL_SCREEN MASTER-0.3.3-mac-arm64.zip` - ZIP for Apple Silicon

4. Upload the DMG files to GitHub Release v0.3.3:
```bash
gh release upload v0.3.3 release/DL_SCREEN\ MASTER-0.3.3-mac-*.dmg
```

## Notes
- Both Intel (x64) and Apple Silicon (arm64) versions are built automatically
- Code is fully cross-platform and tested on Windows
- Update system works identically on macOS
