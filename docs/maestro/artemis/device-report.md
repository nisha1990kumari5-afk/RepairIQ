# Device Report (2026-12-20)

## Result: BLOCKED — no physical Android device detected
- `adb devices -l` (SDK platform-tools): empty list, polled repeatedly
  over ~90s after user agreed to connect a phone (2026-12-20 ~11:59 IST).
- `artemis doctor`: "Device / Emulator — No Device Found. ADB is ready…"
- User was asked (connect-now / none / emulator) and chose "connect now";
  device still did not enumerate. Possible causes (for the human to check):
  cable is charge-only, USB debugging off, authorization prompt not
  tapped on phone, or phone not yet plugged in.

## Exact steps to unblock (human, on the phone)
1. Settings → About phone → tap Build number 7× (Developer options).
2. Developer options → USB debugging ON.
3. Plug in a data USB cable; on the phone tap "Allow" on the
   "Allow USB debugging?" RSA prompt for this PC.
4. Verify: `adb devices -l` shows the device as `device` (not `unauthorized`).
5. Then (agent): `npm run dev` in RepairIQ (port 5173),
   `adb reverse tcp:5173 tcp:5173`, open Chrome on phone to
   `http://localhost:5173/#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide`.

## Privacy boundaries observed
No helper APK installed, no accessibility settings changed, no personal
apps/data accessed. ARTEMIS accessibility helper: NOT INSTALLED (would
need explicit user confirmation per brief §7 — none given yet, and no device).

## Device info
None — no device attached. Android version/resolution/storage: NOT RUN.
Emulator: not used as substitute (per brief §7).
