<p align="center">
  <img src="assets/decido-logo.png" alt="Decido — location pin with a plate and checkmark" width="560" />
</p>

<h1 align="center">Decido</h1>
<p align="center"><strong>Less time deciding. More time eating.</strong></p>
<p align="center">A university-focused prototype for finding your next food, drink or dessert nearby.</p>

## Why I Built Decido

My friends and I kept asking each other, “What should we eat?” We had different budgets and cravings, and it took a while to agree on where to go. I started building Decido in Google AI Studio to see if a few simple choices could help us decide.

## How to Use Decido

1. Select **Try Decido as a Guest** to start without an account. Use Google sign-in if you want to sync your saved choices.
2. Pick **Food**, **Drink**, or **Dessert**. Set the most you want to spend in RM, then pick a craving and select **Find a Suggestion**.
3. Check the listed price and shop. Open **Why This Pick** for the reason, or select **Show Another Option** to see the next match.
4. Select **Save This Choice** to keep it in **History**. **Spending** adds up the listed prices of your saved choices.

<table>
  <tr>
    <td valign="top"><img src="docs/screenshots/choose.jpg" width="240" alt="Decido mobile screen for choose a category"></td>
    <td valign="middle"><strong>1. Choose a Category</strong><br>Pick Food, Drink, or Dessert to start.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/budget.jpg" width="240" alt="Decido mobile screen for set your budget"></td>
    <td valign="middle"><strong>2. Set Your Budget</strong><br>Enter the most you want to spend on one item, or tap a preset.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/craving.jpg" width="240" alt="Decido mobile screen for pick a craving"></td>
    <td valign="middle"><strong>3. Pick a Craving</strong><br>Choose what you feel like, or leave it on Anything. Tap Find a Suggestion to see a match.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/suggestion.jpg" width="240" alt="Decido mobile suggestion for Plain Wantan Noodles showing the listed price, shop hours, and save button"></td>
    <td valign="middle"><strong>4. Review Your Suggestion</strong><br>Check the listed price and shop hours. Save the choice or ask for another match.</td>
  </tr>
</table>

Decido is a student prototype for UTAR Sungai Long. The [campus directory](docs/CAMPUS-DIRECTORY.md) starts with six items from two branches. Suggestions depend on published delivery schedules and the current time in Malaysia. Check walk-in hours, prices and stock with the shop before heading out. I’d like to bring Decido to other campuses once the Sungai Long directory and decision flow work well.

## Phones, Tablets and Desktops

Decido adapts to phones, tablets, and desktops, with a centred layout on wider screens and bottom navigation on smaller ones. The numbered steps and larger touch targets help on phones, where there’s less room to work.

## Test Site

Open the **[Decido private preview](https://decido-preview.fancyjade4.chatgpt.site)** with the ChatGPT account that owns it. Choose **Try Decido as a Guest** to try the decision flow without creating a Decido account. The [older public demo](https://decido-test.urbanrain4.chatgpt.site) is an earlier build. See the [testing guide](docs/TESTING.md) for phone checks and bug reports.

## Running the project

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local address printed in the terminal (normally http://localhost:3000).

Guest mode, the numbered decision flow and the description shortcut work without a Gemini key. The shortcut recognises simple words locally and asks you to review the result. Suggestions use the bundled campus directory. You can check the restaurant’s location through its Google Maps link without an API key.

To enable the optional map preview, copy `.env.example` to `.env.local`, set `VITE_GOOGLE_MAPS_API_KEY` to your browser-restricted Google Maps key, and restart the development server. Without a key, suggestions still have Google Maps search links. Never put private Gemini or service-account keys in browser environment variables.

Account sign-in and cloud history use the dedicated Firebase project `decido-e81d4` and its `(default)` Firestore database, configured in `firebase-applet-config.json`. Google sign-in is enabled for the private preview domain. Cross-device history sync still needs an end-to-end test. To use your own project, replace that configuration, enable the required sign-in providers, allow your deployment domain, and deploy the repository's Firestore rules to the configured database. A failed sign-in does not create an account session; guest mode is a separate choice.

Firestore rules give each signed-in user access to their own history. Firebase project administrators can access synced records.

History and settings are separated by account in this browser. Guest data stays on this device. Account history syncs to Firestore; settings remain local to the browser and account. Unsynced saves and removals are kept locally for retry. Browser storage is not encrypted, so use your own device for personal history. Old shared prototype storage is left untouched but is not automatically assigned to an account.

```sh
npm run lint
npm test
npm run build
npm run test:browser
```

The browser checks use Playwright. Run `npx playwright install chromium` once, or set `DECIDO_BROWSER_PATH` to an installed Chrome/Edge executable. Browser tests start the local development server automatically. Set `DECIDO_TEST_PORT` to use another port. To check the WebKit engine, run `npx playwright install webkit`, then set `DECIDO_TEST_BROWSER=webkit` before running the browser suite.

See [the review notes](docs/REVIEW.md) for the fixes, validation and remaining checks before a public launch.

## Feedback and contributions

If you’re testing Decido, I’d like to hear what you were looking for, where you were, and what happened. If Issues are enabled, include:

- What you were trying to find and the campus or area involved.
- Your approximate budget and relevant preferences.
- What happened and what would have made the decision easier.

For a bug report, include steps to reproduce it and screenshots where helpful. Remove personal information and credentials before posting. For a substantial contribution, discuss the proposed change with the maintainer first.

## Version history

See [CHANGELOG.md](CHANGELOG.md) for what’s changed. Updates stay under **Unreleased** until I tag a release.

## Brand assets

The Decido logo is in [`assets/decido-logo.png`](assets/decido-logo.png). Its location pin represents nearby discovery, the plate represents food, and the checkmark represents reaching a decision.

Decido is an independent student project. Mentioning UTAR Sungai Long identifies the initial campus focus and does not imply university endorsement or affiliation.

## Permissions and licensing

Decido is a personal portfolio project shared for viewing and reference. No general open-source license is granted for the author's original contributions.

Except where permitted by applicable law, GitHub’s terms, or an applicable existing license, please obtain the author's permission before reusing, modifying or redistributing those contributions.

Third-party code and dependencies remain subject to their respective licenses.

