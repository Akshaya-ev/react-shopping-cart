## 🛍️ Simple ecommerce cart application [![CircleCI](https://circleci.com/gh/jeffersonRibeiro/react-shopping-cart.svg?style=svg)](https://circleci.com/gh/jeffersonRibeiro/react-shopping-cart)

<p align="center">

  <img src="./readme-banner.png">
</p>

## Basic Overview - [Live Demo](https://react-shopping-cart-67954.firebaseapp.com/)

<p align="left">

  <img src="./work-in-the-netherlands.png" width="380" height="90">
</p>

✈️ [Follow Jeremy Akeze](https://www.linkedin.com/in/jeremy-akeze-9542b396/)

This simple shopping cart prototype shows how React with Typescript, React hooks, react Context and Styled Components can be used to build a friendly user experience with instant visual updates and scaleable code in ecommerce applications.

#### Features

- Add and remove products from the floating cart using Context Api
- Filter products by available sizes using Context Api
- Responsive design

<!--
## Getting started

Try playing with the code on CodeSandbox :)

[![Edit app](https://codesandbox.io/static/img/play-codesandbox.svg)](https://codesandbox.io/s/74rykw70qq)
 -->

## Build/Run

#### Requirements

- Node.js
- NPM

```javascript

/* First, Install the needed packages */
npm install

/* Then start the React app */
npm start

/* To run the tests */
npm run test

```

## AI SDLC workflow

The repository's AI SDLC setup is under `.github/`: project and scoped instructions, phase-specific skills, role-specific agents, pricing/testing skills, and Copilot hooks. Local Git and GitHub PR MCP setup is documented in [`docs/mcp-setup.md`](./docs/mcp-setup.md). The workflow and human decision log are documented in [`docs/approvals.md`](./docs/approvals.md); the Phase 0 baseline is recorded in [`docs/baseline.md`](./docs/baseline.md).

Human approval is required once at each phase gate. Review the phase artifact and consolidated validation evidence before recording a named approval; do not request approval for every finding or small edit. Do not edit `src/` until a human has approved `docs/impl-plan.md` and logged the Phase 4 approval. At the end of Phase 5, present the consolidated implementation diff and test results for human acceptance before committing; commits run the staged-secret check, type-check, lint, and Jest suite.

The lifecycle continues after PR publication: Phase 8 drafts and publishes the PR through the configured local GitHub MCP only after approval of the exact PR details; Phase 9 uses the read-only `merge-agent` and Actions MCP to assess live readiness and prepare a `docs/merge-readiness.md` report. The human must separately authorize merging the exact PR and method after required reviews, checks, permissions, and blockers are verified. The PAT is loaded from ignored `.env` by the local launcher and is never placed in tracked configuration. The workflow never enables auto-merge or bypasses repository protections.

Open the repository as a trusted workspace and select the Copilot harness to use repository hooks. Phase-specific skills and custom agents are available through the VS Code Agent Customizations experience. Invoke the skill for the phase you are performing; skills and hooks assist the workflow but do not replace human review, Git permissions, or server-side validation.

### Copyright and license

The MIT License (MIT). Please see License File for more information.

<br/>
<br/>

<p align="center"><img src="http://www.jeffersonribeiro.com/assets/img/apple-icon-180x180.png" width="35" height="35"/></p>
<p align="center">
<sub>A little project by <a href="http://www.jeffersonribeiro.com/">Jefferson Ribeiro</a></sub>
</p>
