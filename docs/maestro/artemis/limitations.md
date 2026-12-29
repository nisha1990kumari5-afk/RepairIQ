# ARTEMIS Pilot — Limitations (2026-12-20)

1. **No physical device enumerated** — `adb devices` empty after user
   agreed to connect; pilot journey BLOCKED. Steps to unblock:
   device-report.md.
2. **₹0 model blocker** — ARTEMIS operator grounding requires Gemini
   Robotics ER (cloud). Local Ollama models on this machine
   (`qwen3.5:0.8b`, `qwen-local-improved`) are not pulled/configured as
   `llama3.2-vision` and cannot be assumed ER-equivalent. No API key
   created; no paid/cloud call made. Deterministic ADB/UIAutomator
   (`--type adb`/`xml`) path not attempted without a device.
3. **MCP client mismatch** — ARTEMIS installer supports claude/cursor/
   vscode/etc., not OpenCode (this session's agent). Installed + verified
   for Claude; OpenCode cannot consume it. Claude restart not performed.
4. **adb not on PATH** — SDK platform-tools path used explicitly;
   ARTEMIS device-controller still failed to reach adb endpoint in probe
   (daemon lifecycle under harness). With a device attached this needs
   re-verification.
5. **scrcpy not installed** — needed only for mirroring/recording paths;
   screenshots via ARTEMIS should not require it, unproven either way.
6. **Not a substitute gates**: TalkBack human test, Lighthouse, axe-core,
   and human content verification remain separately NOT RUN/pending.
   ARTEMIS success (when it runs) will not satisfy any of them.
7. Telemetry: none observed; traces local under Documents\artemis\traces.
   Desktop-notify env flag exists in generated config.
