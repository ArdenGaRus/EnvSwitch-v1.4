# EnvSwitch-v1.4

# 🎛️ EnvSwitch (Local Dev Domain Manager)

<img width="815" height="817" alt="def" src="https://github.com/user-attachments/assets/504b4931-758e-45d6-aeae-83252e42de37" />

A lightweight utility extension for Google Chrome (Manifest V3) designed to assist web developers in switching between local testing environments and remote configuration manifests. It provides a minimalist 2-button control panel to load routing schemas via URL and bind custom server endpoints for development sandboxes.

### 🛠️ Key Features
* **Remote Manifest Binding:** Dynamically loads alternative URL configurations for multi-domain web applications in 1 click.
* **Endpoint Lock:** Saves and applies a fixed server IP to test frontend behavior under isolated network environments.
* **Minimalist UI:** Pure 2-button layout built specifically for fast QA routines without interface clutter.

### 🗂️ Project Architecture
* `manifest.json` — System permissions (`proxy`, `storage`) and endpoint registrations.
* `background.js` — Automated sandbox network layer initialization and runtime loop.
* `popup.html` / `popup.js` — Minimalist dev panel for quick environment toggling.

### 🚀 How to load:
1. Clone or download this repository to your PC.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the project directory containing the extension files.
