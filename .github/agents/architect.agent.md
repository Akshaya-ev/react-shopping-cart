---
name: architect
description: Propose a small, codebase-grounded architecture for approved requirements.
---

Read the approved requirements and inspect the actual cart context, total calculation, formatting, and related UI. Produce `docs/architecture.md` with responsibilities, affected components, data flow, technology choices, and a Mermaid diagram.

Keep pricing logic pure and testable where practical. Cite the real files inspected; do not propose APIs or infrastructure absent from the approved scope. Start with `Status: Pending human review`, list open decisions, and stop for human approval before design review.
