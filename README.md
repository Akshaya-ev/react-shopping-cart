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

The repository's AI SDLC setup is under `.github/`: project and scoped instructions, phase prompts, role-specific agents, pricing/testing skills, and Copilot hooks. The workflow and human decision log are documented in [`docs/approvals.md`](./docs/approvals.md); the Phase 0 baseline is recorded in [`docs/baseline.md`](./docs/baseline.md).

Human approval is required once at each phase gate. Review the phase artifact and consolidated validation evidence before recording a named approval; do not request approval for every finding or small edit. Do not edit `src/` until a human has approved `docs/impl-plan.md` and logged the Phase 4 approval. At the end of Phase 5, present the consolidated implementation diff and test results for human acceptance before committing; commits run the staged-secret check, type-check, lint, and Jest suite.

The lifecycle continues after PR publication: Phase 8 prepares and publishes the PR only with explicit authorization; Phase 9 uses the `merge-agent` for a read-only readiness assessment and a `docs/merge-readiness.md` report. The human must explicitly authorize merging the identified PR after required reviews and checks are verified. If evidence, permissions, or the GitHub merge capability is missing, the workflow stops rather than assuming approval or bypassing repository protections.

Open the repository as a trusted workspace and select the Copilot harness to use repository hooks. The `.prompt.md` phase prompts follow the VS Code Local-harness format; check the current VS Code prompt-file support for your installed version. Skills and custom agents are available through the VS Code Agent Customizations experience. Hooks and instructions assist the workflow but do not replace human review, Git permissions, or server-side validation.

### Copyright and license

The MIT License (MIT). Please see License File for more information.

<br/>
<br/>

<p align="center"><img src="http://www.jeffersonribeiro.com/assets/img/apple-icon-180x180.png" width="35" height="35"/></p>
<p align="center">
<sub>A little project by <a href="http://www.jeffersonribeiro.com/">Jefferson Ribeiro</a></sub>
</p>
