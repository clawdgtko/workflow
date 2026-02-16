---
name: desktop-control
description: Control the desktop environment via screenshots, mouse clicks, keyboard input, and window management. Use when needing to interact with GUI applications, take screenshots, click on screen elements, type text, or manage windows. Requires xdotool, gnome-screenshot or imagemagick, and wmctrl.
---

# Desktop Control

Control the Linux desktop environment programmatically using xdotool and related utilities.

## Prerequisites

Required packages (already installed on this system):
- `xdotool` - mouse/keyboard automation
- `gnome-screenshot` or `imagemagick` (import command) - screenshots
- `wmctrl` - window management

## Available Scripts

### Screenshot
```bash
scripts/screenshot.sh [output_path] [options]
```
Options:
- `--window` - capture active window only
- `--area` - select area interactively
- `--delay N` - wait N seconds before capture

### Mouse Control

**Move mouse:**
```bash
scripts/mouse_move.sh <x> <y> [--relative]
```

**Click:**
```bash
scripts/mouse_click.sh [x] [y] [--button left|right|middle] [--delay N]
```
If x/y not provided, clicks at current position.

**Get position:**
```bash
scripts/get_mouse_position.sh [--format json]
```

### Keyboard Control

**Type text:**
```bash
scripts/type_text.sh "text to type" [--delay N] [--window window_id]
```

**Press key:**
```bash
scripts/key_press.sh <key> [--window window_id] [--delay N]
```
Special keys: Return, Escape, Tab, space, F1-F12
Combinations: ctrl+c, ctrl+v, alt+Tab, etc.

### Window Management

**List windows:**
```bash
scripts/list_windows.sh [--active] [--format json|plain]
```

**Focus window:**
```bash
scripts/window_focus.sh <window_id_or_name>
```

## Common Workflows

### Click on a specific screen location
```bash
scripts/mouse_move.sh 100 200
scripts/mouse_click.sh
```

### Type text into a specific window
```bash
scripts/window_focus.sh "Firefox"
scripts/type_text.sh "Hello World"
```

### Take screenshot and save
```bash
scripts/screenshot.sh /tmp/capture.png --window
```

### Press keyboard shortcut
```bash
scripts/key_press.sh ctrl+s  # Save
scripts/key_press.sh alt+Tab  # Switch window
```

## Safety Notes

- Always use `--delay` when user needs time to prepare
- Screenshots saved to `/tmp/` by default
- Window focus may fail if window doesn't exist
- Mouse coordinates are absolute (0,0 = top-left of screen)
