export const REPO_FULL_NAME = "cloud-itonami/app-itonami-kobo" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-kobo-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.kobo" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiKobo" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kobo Yeast Agent Lifecycle Ontology" as const;

export const KOBO_ACTOR_DID = "did:web:kobo.itonami.cloud" as const;
export const KOBO_ACTOR_ID = "kobo" as const;
export const KOBO_ACTOR_NANOID = "k0b0y501" as const;
export const KOBO_ACTOR_AVATAR = "酵" as const;
export const KOBO_APP_ID = "cloud.itonami.kobo" as const;
export const KOBO_STORE_ID = "network.itonami.kobo" as const;
export const KOBO_STORAGE_KEY = "itonami.kobo.v1" as const;

export const AGENT_STATES = ["active", "senescent", "spore"] as const;
export type AgentState = (typeof AGENT_STATES)[number];

export const BUD_SCAR_LIMIT = 20 as const;
/** Product per unit of substrate (glucose -> ethanol is about 0.51 by mass). */
export const YIELD = 0.51 as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const KOBO_CHARTER_GATES = ["KB1", "KB2", "KB3", "KB4", "KB5", "KB6", "KB7"] as const;
export type KoboCharterGateCode = (typeof KOBO_CHARTER_GATES)[number];

export const KOBO_CHARTER_GATE_RULES: Record<
  KoboCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  KB1: {
    title: "Zero-.sh/.mjs & pnpm@10.17.1 Lockfile Hygiene",
    adr: "AWAI-4352",
    invariant:
      "Zero tracked .sh or .mjs files, zero legacy npm/yarn/bun lockfiles, packageManager pinned to pnpm@10.17.1, pnpm-lock.yaml present, and osdk/sdk/dist excluded from version control.",
  },
  KB2: {
    title: "Green-Cross Security Local-Only Zero-Egress Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "Fail-closed ADR-2608130100 policy: egressPermitted=false, descriptor operations: [] and workers: [], localStorage storageKey itonami.kobo.v1, read-only allow-awai-host-info capability, and zero Android INTERNET permission.",
  },
  KB3: {
    title: "Credential Cards Keystore Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "ADR-0093 keystore-only policy: secrets, tokens, private keys, and passphrases never appear in OSDK objects, action parameters, prompts, or receipts.",
  },
  KB4: {
    title: "Port 8788 Yataverse OSDK Server Isolation",
    adr: "AWAI-4352",
    invariant:
      "Reserved Yataverse OSDK port 8788 is never contacted or bound (port8788Touched=false), and *.gftd.* hosts and excluded orgs/repos fail closed.",
  },
  KB5: {
    title: "Replicative Aging & Metabolic Invariants",
    adr: "AWAI-3079",
    invariant:
      "BUD_SCAR_LIMIT === 20 transitions budding parent to senescent and refuses further budding; YIELD === 0.51 computes rounded fermentation product; spores are dormant and refuse both budding and fermentation.",
  },
  KB6: {
    title: "Vendor PINS.json Digest Verification & Text-Node CSP UI Integrity",
    adr: "AWAI-3079",
    invariant:
      "All vendor/PINS.json SHA-256 digests match, strict CSP is enforced in HTML and Tauri v3 config, static host-info.js avoids Tauri IPC, and src/ui/app.js constructs DOM exclusively via text nodes.",
  },
  KB7: {
    title: "Dual-Host Deterministic OSDK SDK Parity",
    adr: "AWAI-4352",
    invariant:
      "Byte-for-byte deterministic OSDK ontology, metadata, SDK sources, and sdk-manifest.json digests across 21mbp macOS and Awai VM Linux aarch64.",
  },
};

export const KOBO_EXPECTED_COLLECTIONS = [
  "cloud.itonami.apps.kobo.agent",
  "cloud.itonami.apps.kobo.fermentation",
] as const;

export const KOBO_EXPECTED_CSP_PREFIX =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost" as const;
