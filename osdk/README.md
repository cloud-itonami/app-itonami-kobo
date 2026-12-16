<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-kobo — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-kobo-v1`
- **Display Name**: Kobo Yeast Agent Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `koboYeastOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `koboYeastOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 1 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `KoboAgent` (PK: `entityId`) — A yeast agent that undergoes lifecycle transitions including spawn, bud, sporulation, and fermentation.
- `FermentationBatch` (PK: `entityId`) — A record of a fermentation event where substrate is converted to ethanol.
- `KoboCharterGate` (PK: `entityId`) — A governance gate that validates whether an agent action is permitted under the charter.
- `SporulationRecord` (PK: `entityId`) — A record of an agent transitioning to dormant spore form.
- `BuddingEvent` (PK: `entityId`) — A record of a parent agent producing a daughter agent through budding.
- `KoboGateReceipt` (PK: `entityId`) — An immutable receipt documenting the outcome of a charter gate evaluation for an action.
