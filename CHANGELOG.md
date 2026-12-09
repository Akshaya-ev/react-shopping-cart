# Changelog

## Unreleased

- Add cart promo codes (`SAVE10`, `FLAT5`, `FREESHIP`) and an itemized pricing breakdown that updates with cart changes. Checkout confirmation and installment hints use the final total. Pricing remains client-side; server-side revalidation is future work.
- Add a Docker-backed GitHub MCP launcher with narrowly scoped PR and read-only Actions tools, preserving separate human approval gates for PR publication and merge.
