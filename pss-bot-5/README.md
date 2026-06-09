# PSS Bot – Chrome Extension

Automates **Destination** and **Flight Series** creation in your Passenger Service System (PSS).

---

## 📦 Installation

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer Mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `pss-bot-5` folder
5. The PSS Bot icon will appear in your toolbar

---

## 🚀 Usage

### Create a Destination
1. Navigate to the **Destinations** page in your PSS
2. Click the PSS Bot extension icon
3. Fill in:
   - **Code** (e.g. `ZRH`) — required
   - **Name** (e.g. `Zurich`) — required
   - **Time Zone** — critical for flight duration calculation
   - **Baggage** (kg, default `20`; set `0` to use class/fare override)
   - **Min Booking Interval** (hours, default `2–4`)
4. Click **↗ Create Destination**
5. The bot fills and submits the form — watch the step tracker

### Create a Flight Series
1. Navigate to the **Fly Series / Flights** page in your PSS
2. Click the PSS Bot icon → switch to **⚡ Flight Series** tab
3. Fill in:
   - **Flight Number** (IATA format, e.g. `DS945`)
   - **Activity**: Active / Inactive
   - **Visibility**: Website, Agents, OCS Network (multi-select)
   - **Service Load / Aircraft** (e.g. `Air 320`)
   - **Flight Type**: Direct / Via / Multileg
   - **Origin & Destination** codes
   - **Departure & Arrival** times (local)
   - **Date Range** (max 366 days recommended)
   - **Operating Days** (click to toggle)
   - **Classes** with seat counts (e.g. `A → 120`, `Z → 20`)
4. Click **⚡ Create Flight Series**
5. The bot fills all fields, saves, and attempts to navigate to the AVL screen

---

## ⚙️ Customization (for your specific PSS)

The bot uses **generic CSS selectors** to find form fields. If your PSS uses custom field names, update `content.js`:

```js
// In handleCreateDestination():
await fillField('[name="YOUR_FIELD_NAME"]', p.code);

// In handleCreateFlight():
await fillField('[name="YOUR_FIELD_NAME"]', p.flightNum);
```

### How to find the right selectors
1. Open your PSS in Chrome
2. Right-click a field → **Inspect**
3. Note the `name` or `id` attribute
4. Update the selector in `content.js`

---

## 🗂️ Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension configuration |
| `popup.html` | The UI popup |
| `popup.js` | Form logic, validation, step animation |
| `content.js` | Injected into PSS page, fills/submits forms |
| `icons/` | Extension icons (add 16×16, 48×48, 128×128 PNGs) |

---

## ⚠️ Notes

- The bot sends messages from the popup to the content script via `chrome.runtime`. Both must be active on the same PSS tab.
- Values are saved to `chrome.storage.local` after each successful creation.
- If the PSS uses React/Vue/Angular, the bot uses native value setters to trigger change detection.
- **Max flight series**: Keep date ranges under 366 days (366 individual flights) to avoid system limitations.
