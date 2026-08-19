# Changelog

## Unpublished

### 🛠 Breaking changes

_This section is empty._

### 🎉 New features

- Added PassGenau, a free app that records the equipment someone owns and checks whether it fits together, across cameras and lenses, PC components, watches and clothes, and tools. It works offline, keeps the inventory on the device and needs no account.
- Added the rule engine: a domain-agnostic contract of `Gear` (a category plus attributes) and `Rule` (a comparison of two of them), so every Themenwelt plugs in without touching the engine or the interface. Each verdict names the property that was checked, the reason and the next step.
- Added purchase suggestions that run the same rules against the built-in catalog, drop everything that conflicts and sort the rest into extensions, upgrades, alternatives and replacements, measured against gear that actually works in the setup.
- Added manual entry for gear the catalog does not cover, with a per-category form built from the same field definitions the rules read.
- Added a curated catalog covering the freely available market, with every entry marked as new in retail, end of line or second hand, and a market filter that narrows the list to currently stocked gear.
- Added style worlds for clothing, so that pieces from distant worlds are flagged while neighbouring ones mix without comment. Clothing is represented as archetypes because the market is too large to catalogue exhaustively.
- Added a daily catalog agent that searches the web for gear the catalog is missing, writes against a specification derived from the domain definitions, and corrects itself from the validation errors its proposal tool hands back. A scheduled workflow runs it, validates the result, type-checks it and runs the tests before anything is committed.
- Added the Neuheiten section: entries added after the baseline carry the day they were added, show a "neu!" mark for three weeks and appear in their own tab together with an article that files them into their Themenwelt.
- Added a self-contained preview page that bundles the real engine and catalog, so the app can be shown and tried without installing anything.

### 🐛 Bug fixes

_This section is empty._

### ⚠️ Notices

- Catalog prices are rough street prices for orientation only; there is no price comparison and no retailer integration. Specifications are curated by hand and should be checked against the manufacturer before a purchase, especially where millimetres decide.

### 💡 Others

- Added tests for the engine, every Themenwelt's rules, catalog integrity, the search, the generated-data validators and the agent loop, the latter against a stubbed client so no tokens are spent.
- Added `catalog:simulate`, which plays a whole daily run — proposal, rejection, self-correction, article, merge, write — with only the model scripted, so the pipeline can be verified without an API key. The daily run itself moved into one function that the CLI, the workflow and the simulation all share, so a green simulation says something about the real run rather than about a copy of it.
- Added linting with `oxlint` and formatting with Prettier, using the same rules and settings as the rest of the repository.
