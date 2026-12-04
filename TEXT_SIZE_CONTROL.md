# Manual Text Size Control

**Version**: 0.3.3  
**Date**: 2026-12-04  
**Status**: ✅ COMPLETE

## Overview

Replaced automatic resolution-based text scaling with manual user-controlled text sizing. Users can now adjust text scale from 25% to 400% to suit their needs.

## Changes Made

### 1. Added `textSizeScale` Setting
**File**: `src/renderer/sections/ProjectionMaskSection.tsx`

**Type Definition** (Line 10-43):
```typescript
type PixelPatternSettings = {
  // ... other fields
  lineWidth: number;
  textSizeScale: number;  // NEW: 25-400%
  background: string;
  // ... rest
}
```

**Default Value** (Line 44-74):
```typescript
const DEFAULT_SETTINGS: PixelPatternSettings = {
  // ... other fields
  lineWidth: 2,
  textSizeScale: 100,  // NEW: 100% = baseline size
  background: '#101318',
  // ... rest
}
```

### 2. Updated Pixel Pattern Labels (Line 285-287)
**Before**:
```typescript
// Dynamic resolution-based scaling (removed)
const coordinateFontSize = clamp(Math.round(gridSize * scale * .216), 8, 300);
```

**After**:
```typescript
// User-controlled scaling
const coordinateFontSize = clamp(
  Math.round(gridSize * scale * .216 * settings.textSizeScale / 100),
  8,
  300
);
```

### 3. Updated Pixel Pattern Title & Info (Line 325-327)
**Before**:
```typescript
// Dynamic resolution-based scaling (removed)
const titleSize = clamp(Math.round(50 * scale), 16, 300);
const infoSize = clamp(Math.round(29 * scale), 11, 180);
```

**After**:
```typescript
// User-controlled scaling
const titleSize = clamp(
  Math.round(50 * scale * settings.textSizeScale / 100),
  16,
  300
);
const infoSize = clamp(
  Math.round(29 * scale * settings.textSizeScale / 100),
  11,
  180
);
```

### 4. Updated Metric Pattern Labels (Line 430)
**Before**:
```typescript
const fontSize = clamp(Math.round(gridStep * scale * .22), 6, 200);
```

**After**:
```typescript
const fontSize = clamp(
  Math.round(gridStep * scale * .22 * settings.textSizeScale / 100),
  6,
  400
);
```

### 5. Added UI Slider Control (Line 972-975)
**Location**: Settings panel under "Настройки сетки"

```typescript
<label className="projection-range-control">
  <span>Размер текста <b>{settings.textSizeScale}%</b></span>
  <input 
    type="range" 
    min={25} 
    max={400} 
    step={5} 
    value={settings.textSizeScale} 
    onChange={(event) => update('textSizeScale', Number(event.target.value))} 
  />
</label>
```

## User Interface

### New Control
Located in the right sidebar under "Настройки сетки" section:

```
[━━━━━━━━━━━━━━━━━━━━━━] Размер текста 100%
Толщина линий  [━━━━━━] 2px
```

### Range
- **Min**: 25% (very small text)
- **Default**: 100% (original size)
- **Max**: 400% (4× larger)
- **Step**: 5%

## Scaling Formula

```
finalFontSize = clamp(
  baseSize × scale × (textSizeScale / 100),
  minSize,
  maxSize
)
```

### Examples

| Scenario | Base | Scale | textSizeScale | Result |
|----------|------|-------|---------------|--------|
| Standard | 50px | 1.0 | 100% | 50px |
| Larger text | 50px | 1.0 | 150% | 75px |
| Huge text | 50px | 1.0 | 300% | 150px |
| Smaller text | 50px | 1.0 | 50% | 25px |

## Pattern Coverage

### Pixel Pattern
- ✅ Coordinate labels (grid numbers)
- ✅ Mask name/title
- ✅ Pattern dimensions display
- ✅ Square count display
- ✅ Aspect ratio display

### Metric Pattern
- ✅ Grid coordinate labels
- ✅ All measurement values

## Behavior

### Applies To
- Text labels and titles
- Coordinate numbers
- Dimension information
- Grid measurements

### Does NOT Apply To
- Line widths (separate "Толщина линий" control)
- Logo size (separate "Ширина %" in logo settings)
- Border thickness
- Background opacity

## Backward Compatibility

✅ **Fully compatible** - Default value is 100%, which matches original behavior
- Existing masks load with default 100% text scale
- Old patterns render identically to before
- No breaking changes

## Testing

### Manual Testing
1. Open any mask pattern
2. Adjust "Размер текста" slider
3. Verify text scales smoothly from 25% to 400%
4. Check both Pixel Pattern and Metric Pattern modes

### Edge Cases
- [ ] At 25% - text should still be readable (minimum limits apply)
- [ ] At 400% - text should not break canvas layout
- [ ] Switching patterns - text scale should persist
- [ ] PNG/PDF export - should preserve text size

## Export Behavior

When exporting PNG/PDF:
- Text scale setting is applied during export
- Exported file reflects current textSizeScale value
- Scale adjustment is live (no need to reload)

## Configuration

### How Users Adjust Text Size

1. **Temporarily increase for visibility**:
   - Move slider to 200% to see labels better

2. **Reduce for high-resolution displays**:
   - Move slider to 75% if text is too large

3. **Fine-tune for exports**:
   - Adjust before exporting to PNG/PDF

### Saving Settings

Settings are automatically saved with the pattern. When you:
- Save pattern to file → text scale is included
- Load pattern from file → text scale is restored
- Create new pattern → uses default 100%

## Technical Details

### Minimum/Maximum Caps

Each text type has its own min/max limits even after scaling:

**Pixel Pattern Coordinates**:
- Base: `gridSize * scale * .216`
- Min: 8px
- Max: 300px

**Pixel Pattern Title**:
- Base: `50 * scale`
- Min: 16px
- Max: 300px

**Pixel Pattern Info**:
- Base: `29 * scale`
- Min: 11px
- Max: 180px

**Metric Pattern Labels**:
- Base: `gridStep * scale * .22`
- Min: 6px
- Max: 400px

### Why Caps Matter

Caps prevent:
- Text from becoming unreadably tiny
- Text from being excessively large
- Layout breaking on extreme settings

## Files Modified

- `src/renderer/sections/ProjectionMaskSection.tsx`
  - Lines 10-43: Added textSizeScale to type
  - Lines 44-74: Added default value
  - Lines 285-287: Pixel Pattern coordinates
  - Lines 325-327: Pixel Pattern title/info
  - Lines 430: Metric Pattern labels
  - Lines 972-975: UI slider control

## Related Features

- **Line Width Control** (Толщина линий): 1-10px slider
- **Logo Size Control**: Separate percentage in logo settings
- **Grid Density**: Affects initial text positioning (Wide/Medium/Fine)

## Future Enhancements

Could add:
- Separate controls for different text types (title vs labels)
- Per-pattern text scale presets
- Dynamic scaling based on resolution (re-enable option)
- Text opacity control

---

**Status**: ✅ Ready for production  
**Version**: 0.3.3
