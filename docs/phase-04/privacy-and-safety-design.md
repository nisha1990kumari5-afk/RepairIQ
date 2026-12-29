# REPAIRIQ Phase 04 Preflight — Privacy, Image Lifecycle and Safety Design

Date: 2026-12-23
Status: design proposal for owner authorization; no Phase 04 product code added.

## 1. Privacy promise and boundaries

- A browser-local file selection is **not** a server upload. The user may choose a photo through the
  browser's native file picker, but the file must never leave the device through this application.
- No AI, no image analysis, no OCR, no object detection, no cloud processing, no remote upload, no fetch/XHR,
  WebSocket, beacon, analytics, tracking pixel, account, API key or third-party service.
- No image bytes in `localStorage`, `sessionStorage`, IndexedDB, Cache Storage, cookies, URL hash, query
  string, or application data files.
- No unnecessary permission or device access: use a file input only; do **not** add `capture`, camera,
  geolocation, contacts or microphone APIs.
- Explain in plain language beside the picker: the photo stays in this browser tab, is never uploaded,
  saved or analysed, and the user's selections are observations, not a diagnosis.

## 2. Recommended local image lifecycle

1. User activates the labelled "Choose a photo" control. The native picker resolves one file.
2. **Pre-decode checks:** file MIME must be one of `image/jpeg`, `image/png`, `image/webp`; file size must
   be at most **8 MiB**. Reject unsupported/oversized files with a visible status message and focus back
   on the picker. Do not create an object URL for rejected files.
3. **Local preview:** create exactly one `URL.createObjectURL(file)` and assign it to a single `<img>`
   (`decoding="async"`, alt describing it as the user's locally displayed photo). This is a browser-local
   blob URL; no request is sent. Do not display or store the file name or path. Do not use
   `FileReader`, canvas, `createImageBitmap`, a worker, or a re-encoder.
4. **Decode validation:** use `img.onload` / `img.onerror`. On error, revoke the URL, clear `src`, hide the
   preview and show a non-blaming message ("could not be read; may be damaged or unsupported").
   On load, reject images whose `naturalWidth * naturalHeight` exceeds **16,000,000 pixels** (16 MP).
   Then reveal Remove and the observations; clear `input.value` so the same file can be selected again.
5. **No retained File in app state:** after the object URL is created the code keeps only the URL string
   needed for revocation. Do not put the `File` or image data in router/UI state or URL state.
6. **Replace/remove/leave (schema requires a real dispose, not just revoke):** before selecting a
   replacement, on Remove, and whenever the route stops being `/photo`, call a single dispose that:
   `URL.revokeObjectURL(activeUrl)`, removes `src`, clears the preview/result/observation DOM, resets the
   file input, cancels/ignores stale `onload`/`onerror` callbacks and drops handler references. Navigation
   to any other route (Back/Forward, canonicalization) must invoke it from the shared router cleanup.
   **Prototype gap:** the tested prototype only revoked the URL on route leave and left a revoked `src`
   and hidden observation result inside `#problem-view`; a future implementation must fix and DOM-test this.
   Document unload releases remaining memory; decide/test a `pagehide` policy if byte budget permits (it was
   omitted from the slim prototype).
7. **One photo at a time:** never accumulate image elements or URLs; only the latest valid selection exists.

### Size-limit basis (not a safety guarantee)

- **8 MiB file cap:** avoids copying very large files into browser-managed blob storage and covers typical
  phone photos. It is a product memory guard, not a security boundary.
- **16 MP decoded-pixel cap:** 16,000,000 pixels × 4 bytes RGBA ≈ **64 MB** raw bitmap at one
  decode; this is a practical upper bound for older/mid-range mobile browser memory. A typical 12 MP phone
  photo is ~48 MB raw RGBA and is allowed. The browser may still decode before the post-load dimension
  check; the check limits display retention, not decoder peak memory. No claim is made that oversized or
  malicious images cannot affect the tab. Users can choose a smaller photo; the app never edits or re-encodes.

## 3. Format support and error handling

| Input | Expected handling | Evidence / limitation |
|---|---|---|
| JPEG/PNG/WebP | Accepted after MIME + size + decode + pixel checks; preview shown; Remove available | Tested in prototype smoke with 1×1 PNG; final implementation needs real multi-megapixel fixture tests |
| Unsupported MIME (e.g. text) | Visible error; no URL created; picker refocused | Prototype smoke PASS |
| SVG / GIF / HEIC | Rejected by allowlist in this scope | SVG is excluded as a scriptable/active format; GIF animation and memory cost; HEIC is not universally decodable in browsers. iOS may convert HEIC to JPEG in the picker, but that must be tested; do not claim HEIC support. |
| Corrupted image with allowed MIME | `img.onerror` → error message, revoked URL, preview hidden | Prototype smoke PASS |
| File > 8 MiB | Rejected before creating URL | Prototype smoke PASS |
| Image > 16 MP but <= 8 MiB | Rejected after load; URL revoked; error shown | Not exercised with a real >16 MP fixture in preflight; required in final tests |
| MIME spoofing / malicious bytes | Browser decoder is the only parser; image is not inserted as HTML/SVG; no `innerHTML`; no script execution path in raster `<img>` | Client checks do **not** prove a file is safe. Decoder/zero-day risk cannot be eliminated client-side; do not state that validated images are "safe". |

### EXIF and metadata

The application does not parse EXIF/GPS/XMP, does not display metadata, does not upload or persist it, and
does not re-encode the image. Modern browsers may apply EXIF orientation automatically to the displayed
image; that is browser behaviour and needs real-device confirmation. Because the original local file stays
on the device and is not uploaded, metadata exposure is limited to the user's own browser; no third-party
sharing occurs. Do not add a "remove metadata" claim without actually re-encoding, which this scope avoids.

## 4. Threat and failure analysis

| Threat / failure | Mitigation in proposed design | Residual risk / honesty |
|---|---|---|
| Remote image leak | No fetch/XHR/beacon/WebSocket; only blob URL from local file; no analytics; network test must capture all requests | Browser extensions or compromised browser/network remain outside app control; tests verify app requests only |
| Persistent image residue | No localStorage/sessionStorage/IndexedDB/cache; URL revoked on remove/replace/route leave; dispose must clear `src`/DOM (prototype gap: route leave revoked only) | Browser memory/swap is OS-managed; no secure-erase claim |
| Local file path leakage | Never render `file.name` or path; alt text is generic; no download link | Browser's native picker UI may show the path to the user; app does not copy it |
| Malicious or malformed file | Raster allowlist, no SVG, no innerHTML, browser decoder errors handled, revoked URL | Decoder vulnerability / decompression bomb / pixel-flood not fully preventable client-side; no "safe file" claim |
| Oversized file / tab memory exhaustion | 8 MiB pre-check, 16 MP post-load check, one image, no canvas copies, revoke | Peak decoder allocation occurs before the pixel check; low-memory devices may still struggle; test real photos |
| XSS/script injection via filename or type | All strings rendered with `textContent`; filename not displayed; no raw HTML | Existing app avoids innerHTML; keep that invariant |
| Wrong or misleading diagnosis | UI says "your observation — not a diagnosis"; no AI; outcomes reuse existing pending wording; no confirmed-diagnosis language | Human-selected observation can still be mistaken; labels must stay explicit |
| Unsafe next step | Hazards map to stop/escalation outcomes with no guide link; "none/not sure" opens the guided flow at its safety question; photo page never injects answer IDs or links directly to a guide | Stop copy itself remains PENDING_VERIFICATION until human sign-off |
| Leak through back/forward/history | Photo bytes/URL are never in the hash, query, history state or storage; observations are not persisted | The browser history still records the `/photo` route string, but no image data or observation data |
| Object URL not revoked | Single dispose called before replace, on Remove and on leaving `/photo`; strengthened smoke tracks create/revoke and request/storage hooks; **prototype did not clear `src`/hidden DOM on route leave** | Page crash/forced kill cannot run JS cleanup; browser process teardown handles it; DOM-clear test required |

## 5. Safety and escalation design

Photo Assistance must not weaken `Rules.md`, the guide or Phase 03 safety rules. The photo cannot establish
that a device is safe, and the application must not claim it independently detected anything. Every
selection is phrased as the user's observation. Do not ask the user to open, move, bend, press, puncture,
scrape or otherwise manipulate a potentially hazardous component to obtain a better photograph; this safety
sentence is visible beside the picker, not collapsed.

Always-visible safety fallback (binding requirement if this workflow is ever revisited): hazard stop
guidance and the bare guided-questions entry must be visible on the Photo page **regardless of whether a
photo loads**. Rejected, oversized or unreadable files must not hide safety escalation behind a successful
decode. The prototype hid choices and the diagnostic link until `onload`; do not promote that behaviour.
The hazard label must explicitly name heat, swelling, smoke, sparks and burning smell. Copy must say a
photo cannot establish that a device is safe. All new privacy/error/draft/observation/uncertainty copy
requires source and pending-verification records; do not claim it reuses existing copy where it does not.

### Observation-to-action mapping (only for `p-iphone13-port`, flow `diag-iphone13-charging`)

| User-selected observation (self-reported) | Immediate UI outcome | Guide link? | Escalation / safety text source |
|---|---|---|---|
| Heat, swelling, smoke, sparks or burning smell | Reuse existing `stop` outcome: "Stop - do not continue"; stop and unplug only if safe; qualified service; stop if not sure | **No** | Existing pending `diagnostics.js` outcome `stop`, derived from pending guide safety notes; do not add diagnosis |
| Damaged cable/adapter (fraying, cracks, bent prongs) | Reuse existing `damaged` stop outcome: stop, do not use damaged accessories, use known-good cable/adapter or service | **No** | Existing pending `diagnostics.js` outcome `damaged` |
| Bent/wet/blocked port or corrosion-like marks | Reuse existing `port` stop outcome: stop, port may need service; never insert tools or liquid into a wet port | **No** | Existing pending `diagnostics.js` outcome `port` |
| No visible damage / not sure | "Not enough information"; photo cannot confirm fault; primary link goes to the existing `diagnose` entry (not an outcome or guide) | Via diagnostic flow only | Existing diagnostic safety question is first; engine validates every answer path |

Additional rules:

- No answer injection: photo assistance must not build a trail such as `/diagnose/n/n/...` or bypass the
  flow's first safety question. The prototype only links to the bare `diagnose` entry for uncertain/no
  visible damage.
- No direct guide links from photo observations. Guide access remains through existing diagnostic
  outcomes/guide route and existing problem page. Do not create arbitrary guide mappings.
- Do not imply a photograph can confirm safety or a fault. Explicit copy: "Your observation — not a
  diagnosis"; "A photo cannot confirm the fault"; "Draft — not human-verified."
- Hazard wording must stay visible and accessible: no `<details>`, tabs, collapsed section, tooltip-only
  warning or colour-only signal. Stop outcome uses the existing text label plus danger tint; do not rely on
  colour.
- Unsupported problems: only `/photo` deep links for problems without a flow canonicalize to the problem
  page and show one honest sentence ("No photo-based checks are available for this problem") with existing
  recovery links. Do not promise future "yet" coverage without a content source/byte plan. No fake
  observation options, no arbitrary guide/diagnostic mapping, no dead end.
- The existing guide and diagnostic flow remain `PENDING_VERIFICATION`. Photo Assistance does not promote
  them. New observation labels, privacy copy, "do not manipulate" safety line, limitation copy and any
  fallback text are new REPAIRIQ-authored content and require their own traceability and human verification
  records (`docs/content/photo-source-record.md`, `docs/content/photo-verification-register.md`) before
  they can be described as verified. Agents must not invent reviewer names/dates or flip statuses.

## 6. Accessibility and mobile interaction requirements

- Route focus moves to the Photo check `h1`; h1 identifies the problem context via back link/breadcrumb.
- The file input has a persistent visible label; it is keyboard reachable, has a visible focus ring, and is
  not hidden behind an unlabeled icon. Do not use `capture`. Touch target >= 44 px.
- Privacy copy is connected with `aria-describedby` and is visible, not sr-only only.
- Preview `<img>` has meaningful generic alt; filename is not announced or shown.
- Error text must follow the existing diagnostic convention: `role="alert"`, linked to the fieldset/control
  via `aria-describedby`, focus returns to the input, and repeated identical errors are still announced.
  The prototype used a polite `role="status"` without associating the error with the refocused input and
  repeated errors could go unannounced; that is a defect, not an accepted pattern.
- Result context: the focused result heading must reference its body and "not a diagnosis" context (e.g.
  `aria-describedby`), use an appropriate heading level, and persist a live announcement; a bare focused
  "Stop - do not continue" is insufficient. Observation buttons need a group label and selected/pressed
  state, or use the existing native radio/fieldset convention.
- Picker focus styling should use `:focus-visible` convention; forced-colors must add a visible boundary
  and focus ring for the hidden-input/label picker. Short landscape must not hide choices under the 60vh
  preview; ensure scroll/focus and `scroll-margin-top` for focused outcomes. The prototype did not meet
  these.
- Remove is a native button, visible after load, returns focus to the picker, and announces removal. A
  text fallback to guided questions must remain visible before/without a photo. Route heading/skip-link and
  `#problem-view` `aria-labelledby` contracts must be updated or preserved.
- No new animation; reduced-motion and forced-colors behaviour relies on existing tokens/rules; add
  explicit forced-colors boundary checks for photo controls.
- Mobile-first layout: preview bounded by `max-width:100%`, `max-height:60vh`; no horizontal overflow at
  320/390/768/844×390/1024/1440; no generic uploader chrome; use Industrial Editorial panels/buttons.
- Real screen-reader, physical-device, zoom and High Contrast checks remain NOT RUN and must be listed as
  conditions, never claimed passed.

## 7. Known privacy/safety limitations to carry forward

- 8 MiB / 16 MP limits are heuristics, not proof against decoder attacks or memory exhaustion.
- `file.type` is only a UX allowlist and can be spoofed; browser decoding is the real gate, and raster
  decoders are not risk-free.
- Pixel check occurs after browser decode; peak memory may exceed the displayed-size estimate.
- No metadata re-encoding/removal; no claim of metadata sanitisation.
- EXIF orientation is browser-dependent until tested on iOS Safari/Android Chrome.
- Only one problem has source-backed observations; 32 problems intentionally have no photo check.
- All new photo copy and reused safety wording remain pending human verification.
