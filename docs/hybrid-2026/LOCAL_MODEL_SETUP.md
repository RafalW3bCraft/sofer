# On-device model setup and evidence

The UI invokes `initializeDeviceModel()` only from an explicit button gesture. The current Firebase guide limits the web on-device path to supported Chrome desktop browsers (Chrome 139+) and single-turn text generation; mobile, Firefox, and other browsers must not be described as supported local inference. Model download can take time and requires browser storage and device capacity.

1. Use a current supported Chrome desktop build and enable the Chrome Prompt API/local model feature as directed by the current Firebase hybrid guide.
2. Configure a Firebase web app and valid App Check for the environment.
3. Open a lesson, click **Prepare on-device model**, and wait for the UI to report ready.
4. Ask a short tutor question. Record the response's actual `inferenceSource`; the selected mode alone is not evidence of on-device execution.
5. Repeat with an Arabic input, including diacritics, prefixes/suffixes and a short sentence. Preserve the exact prompt, output, browser/device details, model availability result, and observed inference source in `EVIDENCE.md`.

On November 27, the available Chromium 156.0.8078.4 reported readiness but returned an explicit echo-only implementation message. This is **not a real model download or inference result**. Compact prompt/output constraints avoid the observed input overflow; validation rejected the echo response. Browser support now rejects headless/unbranded Chromium, routes hybrid preferences to cloud there, and refuses device-only without uploading. Verify actual Nano on supported branded Google Chrome. See [evidence](EVIDENCE.md).

Chrome's [Prompt API documentation](https://developer.chrome.com/docs/ai/prompt-api) distinguishes context overflow from service quotas. Sofer now displays a separate input-limit message. Do not present any test double or echo API as real device inference.

Official guide: https://firebase.google.com/docs/ai-logic/hybrid/web/get-started
