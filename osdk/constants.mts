export const REPO_FULL_NAME = "cloud-itonami/app-itonami-kobo" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-kobo-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.koboyeastontology" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiKobo" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kobo Yeast Agent Ontology" as const;
export const ONTOLOGY_SUMMARY = "Models the lifecycle of yeast agents (spawn, bud, sporulate, ferment) with charter-gated governance and local-only storage." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "koboYeastOntologyToRepositoryAnchor",
    "fromObject": "KoboAgent",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "koboYeastOntologyToCanonicalParent",
    "fromObject": "KoboAgent",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 1 as const;
export const SDK_PACKAGE_NAME = "@itonami/kobo-yeast-ontology-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "KoboAgent": "entityId",
  "FermentationBatch": "entityId",
  "KoboCharterGate": "entityId",
  "SporulationRecord": "entityId",
  "BuddingEvent": "entityId",
  "KoboGateReceipt": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "spawn-kobo-agent": {
    "objectType": "KoboAgent",
    "primaryKey": "entityId"
  },
  "bud-kobo-agent": {
    "objectType": "KoboAgent",
    "primaryKey": "entityId"
  },
  "sporulate-kobo-agent": {
    "objectType": "SporulationRecord",
    "primaryKey": "entityId"
  },
  "ferment-substrate": {
    "objectType": "FermentationBatch",
    "primaryKey": "entityId"
  },
  "verify-kobo-charter-gate": {
    "objectType": "KoboCharterGate",
    "primaryKey": "entityId"
  },
  "issue-kobo-gate-receipt": {
    "objectType": "KoboGateReceipt",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
