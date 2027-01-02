# JuanOS — Juan Navarrete's Portfolio Desktop

A Windows 95-inspired, mobile-responsive engineering portfolio built with vanilla HTML, CSS, and JavaScript and hosted on GitHub Pages.

## Live site

**[Open JuanOS — Juan Navarrete's Portfolio](https://navarretejuan09-coder.github.io/juan-os/)**

## Explore

- **Professional portfolio:** About, Experience, Projects, Technical Toolkit, Resume, and Contact.
- **Architecture Lab:** an interactive-site case study explaining the Agent Collaboration Engine prototype, including orchestration, deterministic checks, event safety, and human approval.
- **Desktop extras:** Stapley the red stapler assistant, DevWord, Terminal, Tech Trivia, and Achievements.

## Run locally

Requires Node.js 22+ and Python 3.

```bash
npm install
npm test
npx playwright install chromium
npm run test:e2e
python3 -m http.server 4173
```

Open http://localhost:4173.

## Automated quality checks

GitHub Actions runs on pushes and pull requests to `main`:

1. Node's built-in test runner checks inline JavaScript parsing, key markup, Stapley interactions, and unique HTML IDs.
2. Playwright runs desktop Chromium and Pixel 7 mobile-browser checks for navigation, games, Stapley controls, dialogs, and mobile overflow.

## Design principles

- Keep the retro desktop identity while making the professional content immediately accessible.
- Prioritize touch usability and readable mobile dialogs.
- Avoid unnecessary framework and runtime dependencies.
- Distinguish prototype demonstrations from production experience.
