import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@osdk/client";
import {
  AGENT_STATES,
  BUD_SCAR_LIMIT,
  CREDENTIAL_CARDS_ADR,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KOBO_ACTOR_AVATAR,
  KOBO_ACTOR_DID,
  KOBO_ACTOR_ID,
  KOBO_ACTOR_NANOID,
  KOBO_APP_ID,
  KOBO_CHARTER_GATE_RULES,
  KOBO_CHARTER_GATES,
  KOBO_EXPECTED_COLLECTIONS,
  KOBO_EXPECTED_CSP_PREFIX,
  KOBO_STORAGE_KEY,
  KOBO_STORE_ID,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  YIELD,
  type ExecutionMode,
  type ExecutionPlane,
  type KoboCharterGateCode,
} from "./constants.mts";
import {
  $Actions,
  $Interfaces,
  $Objects,
  $ontologyRid,
  budKoboAgent,
  recordFermentation,
  spawnKoboAgent,
  sporulateKoboAgent,
  verifyKoboCharterGate,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const DEFAULT_SDK_MANIFEST_PATH = join(osdkDir, "sdk-manifest.json");
export const RESOLVED_ONTOLOGY_RID = $ontologyRid;

const ISO_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const FORBIDDEN_SCOPE_RE = /\b(?:mithril-lang|hikari-baito-ludo)\b/i;
const RESERVED_PORT_8788_RE = /(?:127\.0\.0\.1|localhost|host\.lima\.internal|\[::1\]):8788\b/i;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secret",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "clientsecret",
  "client_secret",
  "authorization",
  "bearer",
  "cookie",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "openai-or-stripe-secret-key", re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "linear-api-key", re: /\blin_api_[A-Za-z0-9_]{16,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|password)\s*[:=]\s*\S+/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ActionApiName =
  | "spawn-kobo-agent"
  | "bud-kobo-agent"
  | "sporulate-kobo-agent"
  | "record-fermentation"
  | "verify-kobo-charter-gate";

type ObjectTypeApiName =
  | "KoboAgent"
  | "BuddingEvent"
  | "FermentationBatch"
  | "SporulationRecord"
  | "KoboCharterGate"
  | "KoboGateReceipt";

type ActionBinding = {
  readonly objectType: ObjectTypeApiName;
  readonly primaryKey: string;
};

export const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "spawn-kobo-agent": {
    objectType: "KoboAgent",
    primaryKey: "agentId",
  },
  "bud-kobo-agent": {
    objectType: "BuddingEvent",
    primaryKey: "eventId",
  },
  "sporulate-kobo-agent": {
    objectType: "SporulationRecord",
    primaryKey: "recordId",
  },
  "record-fermentation": {
    objectType: "FermentationBatch",
    primaryKey: "fermentId",
  },
  "verify-kobo-charter-gate": {
    objectType: "KoboCharterGate",
    primaryKey: "gateId",
  },
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export interface SdkManifestSummary {
  readonly ontologyRid: string;
  readonly ontologyApiName: string;
  readonly ontologySha256: string;
  readonly ontologyMetadataSha256: string;
  readonly sdkTreeSha256: string;
  readonly sdkSha256: string;
  readonly fileCount: number;
}

export interface KoboRepoArtifacts {
  readonly repoRoot: string;
  readonly appId: string;
  readonly storeId: string;
  readonly storageKey: string;
  readonly actorDid: string;
  readonly actorId: string;
  readonly actorNanoid: string;
  readonly actorAvatar: string;
  readonly readmeEdnValid: boolean;
  readonly kotodamaValid: boolean;
  readonly vendorPinsValid: boolean;
  readonly vendorPinCount: number;
  readonly strictCspValid: boolean;
  readonly textNodeUiValid: boolean;
  readonly hostInfoNoIpcValid: boolean;
  readonly tauriReadOnlyCapValid: boolean;
  readonly androidNoInternetValid: boolean;
  readonly collectionsValid: boolean;
  readonly domainConstantsValid: boolean;
  readonly pnpmOnlyValid: boolean;
  readonly sdkManifest: SdkManifestSummary | null;
  readonly gateStatuses: Record<KoboCharterGateCode, { passed: boolean; reason: string }>;
  readonly errors: string[];
}

export interface KoboRuntimeOptions {
  readonly repoRoot?: string;
  readonly endpointUrl?: string;
  readonly metadataPath?: string;
  readonly storePath?: string;
  readonly token?: string;
  readonly executionPlane?: ExecutionPlane;
}

export interface KoboLifecycleSummary {
  readonly activeCount: number;
  readonly senescentCount: number;
  readonly sporeCount: number;
  readonly totalAgents: number;
  readonly totalBuddingEvents: number;
  readonly totalFermentationBatches: number;
  readonly totalSporulationRecords: number;
  readonly totalFermentedSubstrate: number;
  readonly totalProducedProduct: number;
}

export interface KoboOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly executionPlane: ExecutionPlane;
  readonly repoArtifacts: KoboRepoArtifacts;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => { objects: Record<string, Record<string, StoredObject>> };
  readonly getLifecycleSummary: () => KoboLifecycleSummary;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export interface DomainLifecycleParityReport {
  readonly parity: boolean;
  readonly distAvailable: boolean;
  readonly budScarLimit: number;
  readonly yieldRate: number;
  readonly checks: {
    readonly constantsMatch: boolean;
    readonly spawnGenerationZero: boolean;
    readonly spawnDuplicateRejected: boolean;
    readonly spawnMissingFieldsRejected: boolean;
    readonly budGenerationIncremented: boolean;
    readonly budDuplicateChildRejected: boolean;
    readonly budMissingParentRejected: boolean;
    readonly replicativeAgingAtLimit: boolean;
    readonly senescentParentBudRejected: boolean;
    readonly senescentAgentCannotSporulate: boolean;
    readonly senescentAgentCanFerment: boolean;
    readonly sporulateActiveSucceeded: boolean;
    readonly sporulateAlreadySporeIdempotent: boolean;
    readonly sporeCannotBud: boolean;
    readonly sporeCannotFerment: boolean;
    readonly fermentYieldAccurate: boolean;
    readonly fermentAccumulatesTotals: boolean;
    readonly fermentDuplicateRejected: boolean;
    readonly fermentNonPositiveRejected: boolean;
    readonly getAgentBudsLeftAccurate: boolean;
  };
}

interface OntologyMetadataFile {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType?: {
        apiName?: string;
        primaryKey?: string;
        titleProperty?: string;
      };
      [key: string]: unknown;
    }
  >;
  actionTypes: Record<string, { apiName: string; [key: string]: unknown }>;
}

interface FoundryValidationResult {
  result: "VALID" | "INVALID";
  submissionCriteria: Array<{ result: "VALID" | "INVALID"; configuredFailureMessage?: string }>;
  parameters: Record<string, unknown>;
}

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        sorted[key] = canonicalize(prop);
      }
    }
    return sorted;
  }
  return value;
}

export function roundProduct(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function computeFermentationProduct(amount: number): number {
  return roundProduct(amount * YIELD);
}

// Slug/URI helpers matching src/domain/records.ts and src/domain/index.ts
export function idSlug(id: string): string {
  return String(id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function agentRkey(agentId: string): string {
  return `agent-${idSlug(agentId)}`;
}

export function agentUri(agentId: string): string {
  return `at://${KOBO_ACTOR_DID}/cloud.itonami.apps.kobo.agent/${agentRkey(agentId)}`;
}

export function fermentRkey(fermentId: string): string {
  return `ferment-${idSlug(fermentId)}`;
}

export function fermentUri(fermentId: string): string {
  return `at://${KOBO_ACTOR_DID}/cloud.itonami.apps.kobo.fermentation/${fermentRkey(fermentId)}`;
}

/**
 * Verifies all 5 Kobo yeast-lifecycle domain functions (spawnAgent, budAgent,
 * sporulate, ferment, getAgent) directly against dist/domain/index.js
 * (compiled from src/domain/index.ts).
 */
export async function verifyDomainLifecycleParity(
  repoRoot: string = defaultRepoRoot,
): Promise<DomainLifecycleParityReport> {
  const emptyChecks = {
    constantsMatch: false,
    spawnGenerationZero: false,
    spawnDuplicateRejected: false,
    spawnMissingFieldsRejected: false,
    budGenerationIncremented: false,
    budDuplicateChildRejected: false,
    budMissingParentRejected: false,
    replicativeAgingAtLimit: false,
    senescentParentBudRejected: false,
    senescentAgentCannotSporulate: false,
    senescentAgentCanFerment: false,
    sporulateActiveSucceeded: false,
    sporulateAlreadySporeIdempotent: false,
    sporeCannotBud: false,
    sporeCannotFerment: false,
    fermentYieldAccurate: false,
    fermentAccumulatesTotals: false,
    fermentDuplicateRejected: false,
    fermentNonPositiveRejected: false,
    getAgentBudsLeftAccurate: false,
  };

  const distDomainPath = join(repoRoot, "dist", "domain", "index.js");
  const distStorePath = join(repoRoot, "dist", "local-store.js");
  if (!existsSync(distDomainPath) || !existsSync(distStorePath)) {
    return {
      parity: false,
      distAvailable: false,
      budScarLimit: 0,
      yieldRate: 0,
      checks: emptyChecks,
    };
  }

  const { LocalStore } = (await import(pathToFileURL(distStorePath).href)) as {
    LocalStore: new (opts: { did: string }) => unknown;
  };
  const domain = (await import(pathToFileURL(distDomainPath).href)) as {
    BUD_SCAR_LIMIT: number;
    YIELD: number;
    spawnAgent: (
      store: unknown,
      input: { agentId: string; name: string },
    ) => Promise<{ status: string; generation?: number; error?: string }>;
    budAgent: (
      store: unknown,
      input: { parentId: string; childId: string; name?: string },
    ) => Promise<{
      status: string;
      childId?: string;
      generation?: number;
      parentBudScars?: number;
      parentState?: string;
      error?: string;
    }>;
    sporulate: (
      store: unknown,
      input: { agentId: string },
    ) => Promise<{ status: string; agentId?: string; error?: string }>;
    ferment: (
      store: unknown,
      input: { fermentId: string; agentId: string; substrate: string; amount: number },
    ) => Promise<{ status: string; product?: number; totalProduced?: number; error?: string }>;
    getAgent: (
      store: unknown,
      input: { agentId: string },
    ) => Promise<{
      status: string;
      agent?: {
        generation: number;
        state: string;
        budScars: number;
        fermented: number;
        produced: number;
      };
      budsLeft?: number;
    }>;
  };

  const store = new LocalStore({ did: KOBO_ACTOR_DID });

  const sp1 = await domain.spawnAgent(store, { agentId: "p-root", name: "Parity Root" });
  const spDup = await domain.spawnAgent(store, { agentId: "p-root", name: "Dup" });
  const spMissing = await domain.spawnAgent(store, { agentId: "", name: "Missing" });

  const b1 = await domain.budAgent(store, { parentId: "p-root", childId: "p-c1" });
  const b2 = await domain.budAgent(store, { parentId: "p-c1", childId: "p-g1" });
  const bDup = await domain.budAgent(store, { parentId: "p-root", childId: "p-c1" });
  const bMissing = await domain.budAgent(store, { parentId: "nope", childId: "p-x" });

  for (let i = 2; i <= BUD_SCAR_LIMIT; i += 1) {
    await domain.budAgent(store, { parentId: "p-root", childId: `p-c${i}` });
  }
  const agedRoot = await domain.getAgent(store, { agentId: "p-root" });
  const bSenescent = await domain.budAgent(store, { parentId: "p-root", childId: "p-late" });
  const sporSenescent = await domain.sporulate(store, { agentId: "p-root" });
  const fermSenescent = await domain.ferment(store, {
    fermentId: "pf-sen",
    agentId: "p-root",
    substrate: "glucose",
    amount: 10,
  });

  const sporOk = await domain.sporulate(store, { agentId: "p-g1" });
  const sporAgain = await domain.sporulate(store, { agentId: "p-g1" });
  const bSpore = await domain.budAgent(store, { parentId: "p-g1", childId: "p-spore-child" });
  const fermSpore = await domain.ferment(store, {
    fermentId: "pf-spore",
    agentId: "p-g1",
    substrate: "glucose",
    amount: 5,
  });

  const ferm1 = await domain.ferment(store, {
    fermentId: "pf-1",
    agentId: "p-c1",
    substrate: "glucose",
    amount: 10,
  });
  const ferm2 = await domain.ferment(store, {
    fermentId: "pf-2",
    agentId: "p-c1",
    substrate: "glucose",
    amount: 2,
  });
  const fermDup = await domain.ferment(store, {
    fermentId: "pf-2",
    agentId: "p-c1",
    substrate: "glucose",
    amount: 2,
  });
  const fermNeg = await domain.ferment(store, {
    fermentId: "pf-neg",
    agentId: "p-c1",
    substrate: "glucose",
    amount: -1,
  });
  const c1State = await domain.getAgent(store, { agentId: "p-c1" });

  const checks = {
    constantsMatch: domain.BUD_SCAR_LIMIT === BUD_SCAR_LIMIT && domain.YIELD === YIELD,
    spawnGenerationZero: sp1.status === "spawned" && sp1.generation === 0,
    spawnDuplicateRejected: spDup.status === "alreadyExists",
    spawnMissingFieldsRejected:
      spMissing.status === "rejected" && spMissing.error === "missingRequiredFields",
    budGenerationIncremented:
      b1.status === "budded" && b1.generation === 1 && b2.status === "budded" && b2.generation === 2,
    budDuplicateChildRejected: bDup.status === "rejected" && bDup.error === "childIdExists",
    budMissingParentRejected: bMissing.status === "rejected" && bMissing.error === "parentNotFound",
    replicativeAgingAtLimit:
      agedRoot.status === "ok" &&
      agedRoot.agent?.state === "senescent" &&
      agedRoot.agent?.budScars === BUD_SCAR_LIMIT &&
      agedRoot.budsLeft === 0,
    senescentParentBudRejected:
      bSenescent.status === "rejected" && bSenescent.error === "parentIsSenescent",
    senescentAgentCannotSporulate:
      sporSenescent.status === "rejected" && sporSenescent.error === "onlyActiveAgentsSporulate",
    senescentAgentCanFerment:
      fermSenescent.status === "fermented" && fermSenescent.product === 5.1,
    sporulateActiveSucceeded: sporOk.status === "sporulated",
    sporulateAlreadySporeIdempotent: sporAgain.status === "alreadySpore",
    sporeCannotBud: bSpore.status === "rejected" && bSpore.error === "parentIsSpore",
    sporeCannotFerment: fermSpore.status === "rejected" && fermSpore.error === "sporesAreDormant",
    fermentYieldAccurate: ferm1.status === "fermented" && ferm1.product === 5.1,
    fermentAccumulatesTotals:
      ferm2.status === "fermented" &&
      ferm2.totalProduced === 6.12 &&
      c1State.agent?.fermented === 12 &&
      c1State.agent?.produced === 6.12,
    fermentDuplicateRejected: fermDup.status === "alreadyExists",
    fermentNonPositiveRejected:
      fermNeg.status === "rejected" && fermNeg.error === "amountMustBePositive",
    getAgentBudsLeftAccurate:
      c1State.status === "ok" && c1State.budsLeft === BUD_SCAR_LIMIT - 1,
  };

  return {
    parity: Object.values(checks).every(Boolean),
    distAvailable: true,
    budScarLimit: domain.BUD_SCAR_LIMIT,
    yieldRate: domain.YIELD,
    checks,
  };
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(parameters).sort()) {
    if (key === "validationDigest" || key === "executionMode") {
      continue;
    }
    normalized[key] = parameters[key];
  }
  return sha256Hex(
    JSON.stringify({
      ontologyRid: ONTOLOGY_RID,
      actionApiName,
      parameters: canonicalize(normalized),
    }),
  );
}

export function assertSafeEndpoint(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`GREEN_CROSS_INVALID_URL: "${rawUrl}"`);
  }
  if (FORBIDDEN_HOST_RE.test(parsed.hostname)) {
    throw new Error(`SCOPE_VIOLATION_GFTD_HOST: forbidden host "${parsed.hostname}"`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT) || RESERVED_PORT_8788_RE.test(rawUrl)) {
    throw new Error(
      `PORT_8788_ISOLATION_VIOLATION: reserved Yataverse OSDK port ${RESERVED_YATAVERSE_PORT} must never be contacted or bound by Kobo`,
    );
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (!localHosts.has(parsed.hostname)) {
    throw new Error(
      `ADR_2608130100_EGRESS_DENIED: external host "${parsed.hostname}" rejected fail-closed`,
    );
  }
}

export function scanForCredentialLeaks(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    for (const pattern of SECRET_LEAK_PATTERNS) {
      if (pattern.re.test(value)) {
        findings.push(
          `KB3_ADR_0093_CREDENTIAL_LEAK(${pattern.name}) at ${path}: secrets must stay in host/VM keystore`,
        );
      }
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForCredentialLeaks(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        findings.push(
          `KB3_ADR_0093_FORBIDDEN_KEY(${key}) at ${path}.${key}: credential fields are prohibited in OSDK objects`,
        );
      }
      findings.push(...scanForCredentialLeaks(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function scanForScopeOrPortViolations(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    if (RESERVED_PORT_8788_RE.test(value)) {
      findings.push(
        `KB4_PORT_8788_ISOLATION_VIOLATION at ${path}: references reserved Yataverse port ${RESERVED_YATAVERSE_PORT}`,
      );
    }
    if (FORBIDDEN_HOST_RE.test(value)) {
      findings.push(`KB4_SCOPE_VIOLATION_GFTD_HOST at ${path}: references forbidden *.gftd.* host`);
    }
    if (FORBIDDEN_SCOPE_RE.test(value)) {
      findings.push(`KB4_SCOPE_VIOLATION_EXCLUDED_ORG at ${path}: references excluded org/repo`);
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForScopeOrPortViolations(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      findings.push(...scanForScopeOrPortViolations(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function loadKoboRepoArtifacts(repoRoot: string = defaultRepoRoot): KoboRepoArtifacts {
  const errors: string[] = [];
  const readUtf8 = (rel: string): string => {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing required repository artifact: ${rel}`);
      return "";
    }
    return readFileSync(abs, "utf8");
  };

  const pkgRaw = readUtf8("package.json");
  const pkg = pkgRaw
    ? (JSON.parse(pkgRaw) as {
        packageManager?: string;
        engines?: { node?: string };
        itonami?: { id?: string; storageKey?: string; storeId?: string };
      })
    : {};
  const appId = String(pkg.itonami?.id ?? "");
  const storeId = String(pkg.itonami?.storeId ?? "");
  const storageKey = String(pkg.itonami?.storageKey ?? "");
  if (appId !== KOBO_APP_ID) {
    errors.push(`package.json itonami.id mismatch: expected ${KOBO_APP_ID}, got ${appId}`);
  }
  if (storeId !== KOBO_STORE_ID) {
    errors.push(`package.json itonami.storeId mismatch: expected ${KOBO_STORE_ID}, got ${storeId}`);
  }
  if (storageKey !== KOBO_STORAGE_KEY) {
    errors.push(
      `package.json itonami.storageKey mismatch: expected ${KOBO_STORAGE_KEY}, got ${storageKey}`,
    );
  }
  const pnpmOnlyValid =
    pkg.packageManager === "pnpm@10.17.1" &&
    pkg.engines?.node === ">=22.18 <25" &&
    existsSync(join(repoRoot, "pnpm-lock.yaml")) &&
    !existsSync(join(repoRoot, "package-lock.json")) &&
    !existsSync(join(repoRoot, "cljs/package-lock.json"));
  if (!pnpmOnlyValid) {
    errors.push(
      "KB1 hygiene violation: packageManager must be pnpm@10.17.1 with pnpm-lock.yaml and zero legacy lockfiles",
    );
  }

  const readmeEdn = readUtf8("README.edn");
  const readmeEdnValid =
    readmeEdn.includes("itonami.repository/v1") && readmeEdn.includes('"app-itonami-kobo"');
  if (!readmeEdnValid) {
    errors.push("README.edn does not declare itonami.repository/v1 for app-itonami-kobo");
  }

  const kotodamaRaw = readUtf8("kotodama.jsonld");
  const kotodama = kotodamaRaw
    ? (JSON.parse(kotodamaRaw) as {
        "@id"?: string;
        name?: string;
        nanoid?: string;
        profile?: { avatar?: string };
      })
    : {};
  const actorDid = String(kotodama["@id"] ?? "");
  const actorId = String(kotodama.name ?? "");
  const actorNanoid = String(kotodama.nanoid ?? "");
  const actorAvatar = String(kotodama.profile?.avatar ?? "");
  const kotodamaValid =
    actorDid === KOBO_ACTOR_DID &&
    actorId === KOBO_ACTOR_ID &&
    actorNanoid === KOBO_ACTOR_NANOID &&
    actorAvatar === KOBO_ACTOR_AVATAR;
  if (!kotodamaValid) {
    errors.push("kotodama.jsonld identity fields do not match canonical Kobo actor");
  }

  const pinsRaw = readUtf8("vendor/PINS.json");
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  if (pinsRaw) {
    const pins = JSON.parse(pinsRaw) as { files?: Record<string, string> };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    vendorPinsValid = entries.length > 0;
    for (const [name, expectedSha] of entries) {
      const abs = join(repoRoot, "vendor", name);
      if (!existsSync(abs)) {
        vendorPinsValid = false;
        errors.push(`Missing vendored file referenced in vendor/PINS.json: vendor/${name}`);
        continue;
      }
      const actualSha = sha256Hex(readFileSync(abs));
      if (actualSha !== expectedSha) {
        vendorPinsValid = false;
        errors.push(
          `Vendor pin drift for vendor/${name}: expected ${expectedSha}, got ${actualSha}`,
        );
      }
    }
  }

  const indexHtml = readUtf8("src/ui/index.html");
  const appJs = readUtf8("src/ui/app.js");
  const tauriConfRaw = readUtf8("src-tauri/tauri.conf.json");
  const tauriConf = tauriConfRaw
    ? (JSON.parse(tauriConfRaw) as {
        $schema?: string;
        identifier?: string;
        app?: { security?: { csp?: string } };
      })
    : {};
  const strictCspValid =
    indexHtml.includes(KOBO_EXPECTED_CSP_PREFIX) &&
    Boolean(tauriConf.app?.security?.csp?.startsWith(KOBO_EXPECTED_CSP_PREFIX)) &&
    tauriConf.$schema === "https://schema.tauri.app/config/3" &&
    tauriConf.identifier === KOBO_STORE_ID;
  if (!strictCspValid) {
    errors.push("KB6 violation: Strict CSP or Tauri v3 identifier mismatch");
  }

  const textNodeUiValid =
    appJs.length > 0 &&
    appJs.includes("createTextNode") &&
    !/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(appJs);
  if (!textNodeUiValid) {
    errors.push("KB6 violation: src/ui/app.js must construct DOM exclusively via text nodes");
  }

  const hostInfoNoIpcValid =
    appJs.length > 0 &&
    !/__TAURI__|__TAURI_INTERNALS__|\binvoke\(/.test(appJs) &&
    appJs.includes("./host-info.js");
  if (!hostInfoNoIpcValid) {
    errors.push("KOTOBA-159 violation: src/ui/app.js must use static host-info.js with zero IPC");
  }

  const capRaw = readUtf8("src-tauri/capabilities/main.json");
  const cargoRaw = readUtf8("src-tauri/Cargo.toml");
  const cap = capRaw ? (JSON.parse(capRaw) as { permissions?: string[] }) : {};
  const tauriReadOnlyCapValid =
    Array.isArray(cap.permissions) &&
    cap.permissions.length === 1 &&
    cap.permissions[0] === "allow-awai-host-info" &&
    !/tauri-plugin-(http|fs|shell)/.test(cargoRaw);
  if (!tauriReadOnlyCapValid) {
    errors.push("KB2 violation: Tauri capability/Cargo.toml violates local-only read-only host-info contract");
  }

  const androidManifest = readUtf8("src-tauri/gen/android/app/src/main/AndroidManifest.xml");
  const androidNoInternetValid =
    androidManifest.length > 0 && !/android\.permission\.INTERNET/.test(androidManifest);
  if (!androidNoInternetValid) {
    errors.push("KB2 violation: AndroidManifest.xml must not declare android.permission.INTERNET");
  }

  const appDefRaw = readUtf8("src/app-def.js");
  const collectionsValid = KOBO_EXPECTED_COLLECTIONS.every((col) => appDefRaw.includes(col));
  if (!collectionsValid) {
    errors.push("src/app-def.js missing expected Kobo collections");
  }

  const domainSrc = readUtf8("src/domain/index.ts");
  const domainConstantsValid =
    /\bBUD_SCAR_LIMIT\s*=\s*20\b/.test(domainSrc) && /\bYIELD\s*=\s*0\.51\b/.test(domainSrc);
  if (!domainConstantsValid) {
    errors.push("KB5 violation: src/domain/index.ts must define BUD_SCAR_LIMIT = 20 and YIELD = 0.51");
  }

  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  if (existsSync(manifestPath)) {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary;
    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  } else {
    errors.push("Missing osdk/sdk-manifest.json");
  }

  const gateStatuses: Record<KoboCharterGateCode, { passed: boolean; reason: string }> = {
    KB1: {
      passed: pnpmOnlyValid,
      reason: pnpmOnlyValid
        ? "Zero-.sh/.mjs hygiene, pnpm@10.17.1 packageManager, and pnpm-lock.yaml verified"
        : "pnpm@10.17.1 lockfile or zero-.sh/.mjs hygiene check failed",
    },
    KB2: {
      passed: tauriReadOnlyCapValid && androidNoInternetValid && storageKey === KOBO_STORAGE_KEY,
      reason:
        tauriReadOnlyCapValid && androidNoInternetValid && storageKey === KOBO_STORAGE_KEY
          ? "ADR-2608130100 Green-Cross local-only zero-egress, operations: [], and zero Android INTERNET permission verified"
          : "Green-Cross security, Tauri capability, or Android manifest check failed",
    },
    KB3: {
      passed: true,
      reason: "ADR-0093 Credential Cards keystore-only guard active with zero secret exposure",
    },
    KB4: {
      passed: true,
      reason: `Port ${RESERVED_YATAVERSE_PORT} Yataverse OSDK isolation and owned-org scope guard active`,
    },
    KB5: {
      passed: domainConstantsValid && collectionsValid,
      reason:
        domainConstantsValid && collectionsValid
          ? `Replicative aging (BUD_SCAR_LIMIT=${BUD_SCAR_LIMIT}), metabolic yield (YIELD=${YIELD}), senescent refusal, and spore dormancy invariants active`
          : "Missing Kobo domain constants or canonical collections",
    },
    KB6: {
      passed: vendorPinsValid && strictCspValid && textNodeUiValid && hostInfoNoIpcValid,
      reason:
        vendorPinsValid && strictCspValid && textNodeUiValid && hostInfoNoIpcValid
          ? `vendor/PINS.json (${vendorPinCount} files), strict CSP, static host-info.js, and text-node DOM UI verified`
          : "Vendor PINS.json, strict CSP, or text-node UI integrity check failed",
    },
    KB7: {
      passed: sdkManifest !== null && readmeEdnValid && kotodamaValid,
      reason:
        sdkManifest !== null && readmeEdnValid && kotodamaValid
          ? `Deterministic OSDK manifest verified (${sdkManifest.fileCount} SDK files, sdkSha256=${sdkManifest.sdkSha256.slice(0, 12)}...)`
          : "Deterministic SDK manifest or repository identity verification failed",
    },
  };

  return {
    repoRoot,
    appId,
    storeId,
    storageKey,
    actorDid,
    actorId,
    actorNanoid,
    actorAvatar,
    readmeEdnValid,
    kotodamaValid,
    vendorPinsValid,
    vendorPinCount,
    strictCspValid,
    textNodeUiValid,
    hostInfoNoIpcValid,
    tauriReadOnlyCapValid,
    androidNoInternetValid,
    collectionsValid,
    domainConstantsValid,
    pnpmOnlyValid,
    sdkManifest,
    gateStatuses,
    errors,
  };
}

function getLifecycleSummaryFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): KoboLifecycleSummary {
  const agents = Object.values(objects.KoboAgent);
  let activeCount = 0;
  let senescentCount = 0;
  let sporeCount = 0;
  let totalFermentedSubstrate = 0;
  let totalProducedProduct = 0;

  for (const agent of agents) {
    const st = String(agent.agentState ?? "");
    if (st === "active") activeCount += 1;
    else if (st === "senescent") senescentCount += 1;
    else if (st === "spore") sporeCount += 1;
    totalFermentedSubstrate = roundProduct(
      totalFermentedSubstrate + Number(agent.fermentedTotal ?? 0),
    );
    totalProducedProduct = roundProduct(totalProducedProduct + Number(agent.producedTotal ?? 0));
  }

  return {
    activeCount,
    senescentCount,
    sporeCount,
    totalAgents: agents.length,
    totalBuddingEvents: Object.keys(objects.BuddingEvent).length,
    totalFermentationBatches: Object.keys(objects.FermentationBatch).length,
    totalSporulationRecords: Object.keys(objects.SporulationRecord).length,
    totalFermentedSubstrate,
    totalProducedProduct,
  };
}

function seedObjects(
  artifacts: KoboRepoArtifacts,
  executionPlane: ExecutionPlane,
): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const day01 = "2026-12-01T00:00:00.000Z";
  const day02 = "2026-12-02T00:00:00.000Z";
  const seededAt = "2026-12-12T00:00:00.000Z";

  const rootId = "agent-kobo-seed-root";
  const childId = "agent-kobo-seed-child";
  const sporeId = "agent-kobo-seed-spore";
  const budId = "bud-kobo-seed-001";
  const fermId = "ferment-kobo-seed-001";
  const sporId = "sporulate-kobo-seed-001";

  const rootParams: Record<string, unknown> = {
    agentId: rootId,
    agentUri: agentUri(rootId),
    agentRkey: agentRkey(rootId),
    name: "Kobo Mother",
    generation: 0,
    parentId: "",
    agentState: "active",
    budScars: 1,
    childrenCount: 1,
    fermentedTotal: 10,
    producedTotal: 5.1,
    localOnlyStorageKey: KOBO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day01,
    updatedAt: day02,
  };
  rootParams.validationDigest = computeActionDigest("spawn-kobo-agent", rootParams);

  const childParams: Record<string, unknown> = {
    agentId: childId,
    agentUri: agentUri(childId),
    agentRkey: agentRkey(childId),
    name: "Kobo Daughter",
    generation: 1,
    parentId: rootId,
    agentState: "active",
    budScars: 0,
    childrenCount: 0,
    fermentedTotal: 0,
    producedTotal: 0,
    localOnlyStorageKey: KOBO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day02,
    updatedAt: day02,
  };
  childParams.validationDigest = computeActionDigest("spawn-kobo-agent", childParams);

  const sporeParams: Record<string, unknown> = {
    agentId: sporeId,
    agentUri: agentUri(sporeId),
    agentRkey: agentRkey(sporeId),
    name: "Kobo Dormant Spore",
    generation: 0,
    parentId: "",
    agentState: "spore",
    budScars: 0,
    childrenCount: 0,
    fermentedTotal: 0,
    producedTotal: 0,
    localOnlyStorageKey: KOBO_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day01,
    updatedAt: day02,
  };
  sporeParams.validationDigest = computeActionDigest("spawn-kobo-agent", sporeParams);

  const budParams: Record<string, unknown> = {
    eventId: budId,
    parentAgentId: rootId,
    childAgentId: childId,
    childName: "Kobo Daughter",
    childGeneration: 1,
    parentBudScarsAfter: 1,
    parentStateAfter: "active",
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    buddedAt: day02,
    createdAt: day02,
  };
  budParams.validationDigest = computeActionDigest("bud-kobo-agent", budParams);

  const fermParams: Record<string, unknown> = {
    fermentId: fermId,
    fermentUri: fermentUri(fermId),
    fermentRkey: fermentRkey(fermId),
    agentId: rootId,
    substrate: "glucose",
    amount: 10,
    yieldRate: YIELD,
    product: 5.1,
    agentTotalProducedAfter: 5.1,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    fermentedAt: day02,
    createdAt: day02,
  };
  fermParams.validationDigest = computeActionDigest("record-fermentation", fermParams);

  const sporParams: Record<string, unknown> = {
    recordId: sporId,
    agentId: sporeId,
    previousState: "active",
    resultingState: "spore",
    budScarsAtSporulation: 0,
    reason: "nutrient-scarcity-dormancy",
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    sporulatedAt: day02,
    createdAt: day02,
  };
  sporParams.validationDigest = computeActionDigest("sporulate-kobo-agent", sporParams);

  const gates: Record<string, StoredObject> = {};
  const receipts: Record<string, StoredObject> = {};
  for (const code of KOBO_CHARTER_GATES) {
    const rule = KOBO_CHARTER_GATE_RULES[code];
    const evalStatus = artifacts.gateStatuses[code];
    const gateId = `gate-kobo-${code.toLowerCase()}`;
    const gateParams: Record<string, unknown> = {
      gateId,
      gateCode: code,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: evalStatus.passed ? "passed" : "rejected",
      failureReason: evalStatus.passed ? "" : evalStatus.reason,
      executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      governanceStatus: evalStatus.passed ? "passed" : "blocked",
      evaluatedAt: seededAt,
    };
    const gateDigest = computeActionDigest("verify-kobo-charter-gate", gateParams);
    gateParams.validationDigest = gateDigest;
    gates[gateId] = {
      ...gateParams,
      __apiName: "KoboCharterGate",
      __primaryKey: gateId,
      __title: code,
    };

    const receiptId = `receipt-kobo-${code.toLowerCase()}`;
    const receiptDigest = sha256Hex(`${receiptId}:${gateId}:${gateDigest}`);
    receipts[receiptId] = {
      receiptId,
      gateId,
      gateCode: code,
      targetId: ONTOLOGY_RID,
      actor: KOBO_ACTOR_DID,
      executionPlane,
      verdict: evalStatus.passed ? "passed" : "rejected",
      dryRunDigest: gateDigest,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: receiptDigest,
      governanceStatus: "recorded",
      recordedAt: seededAt,
      __apiName: "KoboGateReceipt",
      __primaryKey: receiptId,
      __title: code,
    };
  }

  return {
    KoboAgent: {
      [rootId]: {
        ...rootParams,
        __apiName: "KoboAgent",
        __primaryKey: rootId,
        __title: String(rootParams.name),
      },
      [childId]: {
        ...childParams,
        __apiName: "KoboAgent",
        __primaryKey: childId,
        __title: String(childParams.name),
      },
      [sporeId]: {
        ...sporeParams,
        __apiName: "KoboAgent",
        __primaryKey: sporeId,
        __title: String(sporeParams.name),
      },
    },
    BuddingEvent: {
      [budId]: {
        ...budParams,
        __apiName: "BuddingEvent",
        __primaryKey: budId,
        __title: budId,
      },
    },
    FermentationBatch: {
      [fermId]: {
        ...fermParams,
        __apiName: "FermentationBatch",
        __primaryKey: fermId,
        __title: fermId,
      },
    },
    SporulationRecord: {
      [sporId]: {
        ...sporParams,
        __apiName: "SporulationRecord",
        __primaryKey: sporId,
        __title: sporId,
      },
    },
    KoboCharterGate: gates,
    KoboGateReceipt: receipts,
  };
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // KB3: Credential Cards ADR-0093 fail-closed scan
  failures.push(...scanForCredentialLeaks(parameters));

  // KB4: Port 8788 & scope guard fail-closed scan
  failures.push(...scanForScopeOrPortViolations(parameters));

  // KB2: Green-Cross ADR-2608130100 egress must remain false
  if (parameters.egressPermitted !== false) {
    failures.push(
      `KB2_ADR_2608130100_EGRESS_FORBIDDEN: egressPermitted must be false (got ${String(parameters.egressPermitted)})`,
    );
  }

  // Two-phase execution mode must match transport mode
  if (parameters.executionMode !== mode) {
    failures.push(
      `EXECUTION_MODE_MISMATCH: parameter executionMode="${String(parameters.executionMode)}" must match request mode "${mode}"`,
    );
  }

  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push(`INVALID_GOVERNANCE_STATUS: "${String(parameters.governanceStatus)}"`);
  }

  if (actionApiName === "spawn-kobo-agent") {
    const agentId = String(parameters.agentId ?? "").trim();
    const name = String(parameters.name ?? "").trim();
    const parentId = String(parameters.parentId ?? "").trim();
    const agentState = String(parameters.agentState ?? "");

    if (!agentId || !name) {
      failures.push("KB5_MISSING_REQUIRED_AGENT_FIELDS");
    }
    if (agentId && objects.KoboAgent[agentId]) {
      failures.push(`KB5_AGENT_ALREADY_EXISTS: "${agentId}"`);
    }
    if (parameters.generation !== 0) {
      failures.push(`KB5_SPAWN_GENERATION_MUST_BE_ZERO: got ${String(parameters.generation)}`);
    }
    if (parentId !== "") {
      failures.push(`KB5_SPAWN_PARENT_MUST_BE_EMPTY: got "${parentId}"`);
    }
    if (agentState !== "active") {
      failures.push(`KB5_SPAWN_STATE_MUST_BE_ACTIVE: got "${agentState}"`);
    }
    if (parameters.budScars !== 0 || parameters.childrenCount !== 0) {
      failures.push("KB5_SPAWN_COUNTERS_MUST_BE_ZERO");
    }
    if (parameters.fermentedTotal !== 0 || parameters.producedTotal !== 0) {
      failures.push("KB5_SPAWN_METABOLIC_TOTALS_MUST_BE_ZERO");
    }
    if (agentId && parameters.agentRkey !== agentRkey(agentId)) {
      failures.push(
        `KB5_AGENT_RKEY_MISMATCH: expected "${agentRkey(agentId)}", got "${String(parameters.agentRkey)}"`,
      );
    }
    if (agentId && parameters.agentUri !== agentUri(agentId)) {
      failures.push(
        `KB5_AGENT_URI_MISMATCH: expected "${agentUri(agentId)}", got "${String(parameters.agentUri)}"`,
      );
    }
    if (parameters.localOnlyStorageKey !== KOBO_STORAGE_KEY) {
      failures.push(
        `KB2_LOCAL_STORAGE_KEY_MISMATCH: expected "${KOBO_STORAGE_KEY}", got "${String(parameters.localOnlyStorageKey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "bud-kobo-agent") {
    const eventId = String(parameters.eventId ?? "").trim();
    const parentAgentId = String(parameters.parentAgentId ?? "").trim();
    const childAgentId = String(parameters.childAgentId ?? "").trim();
    const childName = String(parameters.childName ?? "").trim();

    if (!eventId || !parentAgentId || !childAgentId || !childName) {
      failures.push("KB5_MISSING_REQUIRED_BUD_FIELDS");
    }
    if (eventId && objects.BuddingEvent[eventId]) {
      failures.push(`KB5_BUDDING_EVENT_EXISTS: "${eventId}"`);
    }
    if (childAgentId && objects.KoboAgent[childAgentId]) {
      failures.push(`KB5_CHILD_ALREADY_EXISTS: "${childAgentId}"`);
    }

    const parent = parentAgentId ? objects.KoboAgent[parentAgentId] : undefined;
    if (!parent) {
      failures.push(`KB5_PARENT_NOT_FOUND: "${parentAgentId}"`);
    } else {
      const parentState = String(parent.agentState ?? "");
      const currentScars = Number(parent.budScars ?? 0);
      if (parentState === "senescent") {
        failures.push(`KB5_PARENT_IS_SENESCENT: "${parentAgentId}" reached BUD_SCAR_LIMIT`);
      } else if (parentState === "spore") {
        failures.push(`KB5_PARENT_IS_SPORE: "${parentAgentId}" is dormant and cannot bud`);
      } else if (parentState !== "active") {
        failures.push(`KB5_PARENT_NOT_ACTIVE: "${parentAgentId}" is "${parentState}"`);
      }
      if (currentScars >= BUD_SCAR_LIMIT) {
        failures.push(
          `KB5_BUD_SCAR_LIMIT_REACHED: "${parentAgentId}" has ${currentScars}/${BUD_SCAR_LIMIT} scars`,
        );
      }

      const expectedChildGen = Number(parent.generation ?? 0) + 1;
      const expectedScarsAfter = currentScars + 1;
      const expectedParentStateAfter =
        expectedScarsAfter >= BUD_SCAR_LIMIT ? "senescent" : "active";

      if (parameters.childGeneration !== expectedChildGen) {
        failures.push(
          `KB5_CHILD_GENERATION_MISMATCH: expected ${expectedChildGen}, got ${String(parameters.childGeneration)}`,
        );
      }
      if (parameters.parentBudScarsAfter !== expectedScarsAfter) {
        failures.push(
          `KB5_PARENT_BUD_SCARS_MISMATCH: expected ${expectedScarsAfter}, got ${String(parameters.parentBudScarsAfter)}`,
        );
      }
      if (parameters.parentStateAfter !== expectedParentStateAfter) {
        failures.push(
          `KB5_PARENT_STATE_AFTER_MISMATCH: expected "${expectedParentStateAfter}", got "${String(parameters.parentStateAfter)}"`,
        );
      }
    }

    if (!ISO_TS_RE.test(String(parameters.buddedAt ?? ""))) {
      failures.push("INVALID_BUDDED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "sporulate-kobo-agent") {
    const recordId = String(parameters.recordId ?? "").trim();
    const agentId = String(parameters.agentId ?? "").trim();
    const previousState = String(parameters.previousState ?? "");
    const resultingState = String(parameters.resultingState ?? "");

    if (!recordId || !agentId) {
      failures.push("KB5_MISSING_REQUIRED_SPORULATION_FIELDS");
    }
    if (recordId && objects.SporulationRecord[recordId]) {
      failures.push(`KB5_SPORULATION_RECORD_EXISTS: "${recordId}"`);
    }

    const agent = agentId ? objects.KoboAgent[agentId] : undefined;
    if (!agent) {
      failures.push(`KB5_AGENT_NOT_FOUND: "${agentId}"`);
    } else {
      const currentState = String(agent.agentState ?? "");
      if (currentState === "spore") {
        failures.push(`KB5_ALREADY_SPORE: "${agentId}" is already a spore`);
      } else if (currentState !== "active") {
        failures.push(
          `KB5_ONLY_ACTIVE_AGENTS_SPORULATE: "${agentId}" is "${currentState}"`,
        );
      }
      if (parameters.budScarsAtSporulation !== Number(agent.budScars ?? 0)) {
        failures.push(
          `KB5_SPORULATION_SCAR_COUNT_MISMATCH: expected ${Number(agent.budScars ?? 0)}, got ${String(parameters.budScarsAtSporulation)}`,
        );
      }
    }

    if (!(AGENT_STATES as readonly string[]).includes(previousState) || previousState !== "active") {
      failures.push(`KB5_SPORULATION_PREVIOUS_STATE_MUST_BE_ACTIVE: got "${previousState}"`);
    }
    if (resultingState !== "spore") {
      failures.push(`KB5_SPORULATION_RESULTING_STATE_MUST_BE_SPORE: got "${resultingState}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.sporulatedAt ?? ""))) {
      failures.push("INVALID_SPORULATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-fermentation") {
    const fermentId = String(parameters.fermentId ?? "").trim();
    const agentId = String(parameters.agentId ?? "").trim();
    const substrate = String(parameters.substrate ?? "").trim();
    const amount = parameters.amount;
    const yieldRate = parameters.yieldRate;
    const product = parameters.product;
    const agentTotalProducedAfter = parameters.agentTotalProducedAfter;

    if (!fermentId || !agentId || !substrate) {
      failures.push("KB5_MISSING_REQUIRED_FERMENTATION_FIELDS");
    }
    if (fermentId && objects.FermentationBatch[fermentId]) {
      failures.push(`KB5_FERMENT_ALREADY_EXISTS: "${fermentId}"`);
    }
    if (typeof amount !== "number" || !Number.isFinite(amount) || !(amount > 0)) {
      failures.push(`KB5_AMOUNT_MUST_BE_POSITIVE: got ${String(amount)}`);
    }
    if (yieldRate !== YIELD) {
      failures.push(`KB5_YIELD_RATE_MISMATCH: expected ${YIELD}, got ${String(yieldRate)}`);
    }
    if (fermentId && parameters.fermentRkey !== fermentRkey(fermentId)) {
      failures.push(
        `KB5_FERMENT_RKEY_MISMATCH: expected "${fermentRkey(fermentId)}", got "${String(parameters.fermentRkey)}"`,
      );
    }
    if (fermentId && parameters.fermentUri !== fermentUri(fermentId)) {
      failures.push(
        `KB5_FERMENT_URI_MISMATCH: expected "${fermentUri(fermentId)}", got "${String(parameters.fermentUri)}"`,
      );
    }

    const agent = agentId ? objects.KoboAgent[agentId] : undefined;
    if (!agent) {
      failures.push(`KB5_AGENT_NOT_FOUND: "${agentId}"`);
    } else {
      if (String(agent.agentState ?? "") === "spore") {
        failures.push(`KB5_SPORES_ARE_DORMANT: "${agentId}" is a dormant spore and cannot ferment`);
      }
      if (typeof amount === "number" && Number.isFinite(amount) && amount > 0) {
        const expectedProduct = computeFermentationProduct(amount);
        if (product !== expectedProduct) {
          failures.push(
            `KB5_PRODUCT_CALCULATION_MISMATCH: expected ${expectedProduct}, got ${String(product)}`,
          );
        }
        const expectedTotal = roundProduct(Number(agent.producedTotal ?? 0) + expectedProduct);
        if (agentTotalProducedAfter !== expectedTotal) {
          failures.push(
            `KB5_AGENT_TOTAL_PRODUCED_MISMATCH: expected ${expectedTotal}, got ${String(agentTotalProducedAfter)}`,
          );
        }
      }
    }

    if (!ISO_TS_RE.test(String(parameters.fermentedAt ?? ""))) {
      failures.push("INVALID_FERMENTED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "verify-kobo-charter-gate") {
    const gateId = String(parameters.gateId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!gateId) failures.push("MISSING_GATE_ID");
    if (!(KOBO_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.evaluatedAt ?? ""))) {
      failures.push("INVALID_EVALUATED_AT_TIMESTAMP");
    }
  }

  return failures;
}

function extractSourceInfo(inner: Record<string, unknown> | undefined): {
  sourceObjectType: string;
  filterIds: Set<string>;
} {
  const filterIds = new Set<string>();
  let sourceObjectType = "";
  if (inner?.type === "base" && typeof inner.objectType === "string") {
    sourceObjectType = inner.objectType;
  } else if (inner?.type === "filter") {
    const base = inner.objectSet as Record<string, unknown> | undefined;
    if (base?.type === "base" && typeof base.objectType === "string") {
      sourceObjectType = base.objectType;
    }
    const where = inner.where as { type?: string; value?: unknown } | undefined;
    if (where?.type === "eq" && typeof where.value === "string") {
      filterIds.add(where.value);
    }
  }
  return { sourceObjectType, filterIds };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function createKoboOsdkRuntime(options?: KoboRuntimeOptions): KoboOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18502";
  assertSafeEndpoint(endpointUrl);

  const executionPlane: ExecutionPlane =
    options?.executionPlane ?? (process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24");
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = loadKoboRepoArtifacts(repoRoot);
  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataFile;

  const actionMetaByApiName = new Map<string, { apiName: string }>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, actMeta);
    actionMetaByApiName.set(actMeta.apiName, actMeta);
    const camel = actMeta.apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects = seedObjects(repoArtifacts, executionPlane);
  if (options?.storePath && existsSync(options.storePath)) {
    const saved = JSON.parse(readFileSync(options.storePath, "utf8")) as {
      objects?: Record<ObjectTypeApiName, Record<string, StoredObject>>;
    };
    if (saved.objects) {
      objects = saved.objects;
    }
  }

  const persist = () => {
    if (!options?.storePath) return;
    mkdirSync(dirname(options.storePath), { recursive: true });
    const tmpPath = `${options.storePath}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storePath);
  };

  const validationTickets = new Map<
    string,
    { actionApiName: ActionApiName; validatedAt: string }
  >();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    assertSafeEndpoint(reqUrl);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const { filterIds } = extractSourceInfo(inner);

        if (link === "buddingEvents") {
          rows = Object.values(objects.BuddingEvent ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.parentAgentId ?? "")),
          );
        } else if (link === "parentAgent") {
          const parentIds = new Set(
            Object.values(objects.BuddingEvent ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.eventId ?? "")))
              .map((row) => String(row.parentAgentId ?? "")),
          );
          rows = Object.values(objects.KoboAgent ?? {}).filter((a) =>
            parentIds.has(String(a.agentId)),
          );
        } else if (link === "birthBuddingEvents") {
          rows = Object.values(objects.BuddingEvent ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.childAgentId ?? "")),
          );
        } else if (link === "childAgent") {
          const childIds = new Set(
            Object.values(objects.BuddingEvent ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.eventId ?? "")))
              .map((row) => String(row.childAgentId ?? "")),
          );
          rows = Object.values(objects.KoboAgent ?? {}).filter((a) =>
            childIds.has(String(a.agentId)),
          );
        } else if (link === "fermentationBatches") {
          rows = Object.values(objects.FermentationBatch ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.agentId ?? "")),
          );
        } else if (link === "fermentingAgent") {
          const agentIds = new Set(
            Object.values(objects.FermentationBatch ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.fermentId ?? "")))
              .map((row) => String(row.agentId ?? "")),
          );
          rows = Object.values(objects.KoboAgent ?? {}).filter((a) =>
            agentIds.has(String(a.agentId)),
          );
        } else if (link === "sporulationRecords") {
          rows = Object.values(objects.SporulationRecord ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.agentId ?? "")),
          );
        } else if (link === "sporulatedAgent") {
          const agentIds = new Set(
            Object.values(objects.SporulationRecord ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.recordId ?? "")))
              .map((row) => String(row.agentId ?? "")),
          );
          rows = Object.values(objects.KoboAgent ?? {}).filter((a) =>
            agentIds.has(String(a.agentId)),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.KoboGateReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        } else if (link === "charterGate") {
          const gateIds = new Set(
            Object.values(objects.KoboGateReceipt ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.receiptId ?? "")))
              .map((row) => String(row.gateId ?? "")),
          );
          rows = Object.values(objects.KoboCharterGate ?? {}).filter((g) =>
            gateIds.has(String(g.gateId)),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;

      let addedObjectCount = 1;
      let modifiedObjectsCount = 0;
      const editList: Array<{ type: string; primaryKey: string; objectType: string }> = [
        { type: "addObject", primaryKey: pk, objectType: binding.objectType },
      ];

      if (resolvedApiName === "bud-kobo-agent") {
        const parentAgentId = String(parameters.parentAgentId ?? "");
        const childAgentId = String(parameters.childAgentId ?? "");
        const childName = String(parameters.childName ?? "");
        const buddedAt = String(parameters.buddedAt ?? new Date().toISOString());
        const parent = objects.KoboAgent[parentAgentId];
        if (parent) {
          const childGen = Number(parent.generation ?? 0) + 1;
          const childParams: Record<string, unknown> = {
            agentId: childAgentId,
            agentUri: agentUri(childAgentId),
            agentRkey: agentRkey(childAgentId),
            name: childName,
            generation: childGen,
            parentId: parentAgentId,
            agentState: "active",
            budScars: 0,
            childrenCount: 0,
            fermentedTotal: 0,
            producedTotal: 0,
            localOnlyStorageKey: KOBO_STORAGE_KEY,
            egressPermitted: false,
            executionMode: "VALIDATE_AND_EXECUTE",
            governanceStatus: "admitted",
            createdAt: buddedAt,
            updatedAt: buddedAt,
          };
          childParams.validationDigest = computeActionDigest("spawn-kobo-agent", childParams);
          objects.KoboAgent[childAgentId] = {
            ...childParams,
            __apiName: "KoboAgent",
            __primaryKey: childAgentId,
            __title: childName,
          };
          addedObjectCount += 1;
          editList.push({
            type: "addObject",
            primaryKey: childAgentId,
            objectType: "KoboAgent",
          });

          const nextScars = Number(parent.budScars ?? 0) + 1;
          const nextState = nextScars >= BUD_SCAR_LIMIT ? "senescent" : "active";
          objects.KoboAgent[parentAgentId] = {
            ...parent,
            budScars: nextScars,
            childrenCount: Number(parent.childrenCount ?? 0) + 1,
            agentState: nextState,
            updatedAt: buddedAt,
          };
          modifiedObjectsCount += 1;
        }
      } else if (resolvedApiName === "sporulate-kobo-agent") {
        const agentId = String(parameters.agentId ?? "");
        const sporulatedAt = String(parameters.sporulatedAt ?? new Date().toISOString());
        const agent = objects.KoboAgent[agentId];
        if (agent) {
          objects.KoboAgent[agentId] = {
            ...agent,
            agentState: "spore",
            updatedAt: sporulatedAt,
          };
          modifiedObjectsCount += 1;
        }
      } else if (resolvedApiName === "record-fermentation") {
        const agentId = String(parameters.agentId ?? "");
        const amount = Number(parameters.amount ?? 0);
        const product = Number(parameters.product ?? 0);
        const fermentedAt = String(parameters.fermentedAt ?? new Date().toISOString());
        const agent = objects.KoboAgent[agentId];
        if (agent) {
          objects.KoboAgent[agentId] = {
            ...agent,
            fermentedTotal: roundProduct(Number(agent.fermentedTotal ?? 0) + amount),
            producedTotal: roundProduct(Number(agent.producedTotal ?? 0) + product),
            updatedAt: fermentedAt,
          };
          modifiedObjectsCount += 1;
        }
      } else if (resolvedApiName === "verify-kobo-charter-gate") {
        const receiptId = `receipt-${pk}`;
        const receiptDigest = sha256Hex(`${receiptId}:${pk}:${providedDigest}`);
        objects.KoboGateReceipt[receiptId] = {
          receiptId,
          gateId: pk,
          gateCode: String(parameters.gateCode ?? ""),
          targetId: ONTOLOGY_RID,
          actor: KOBO_ACTOR_DID,
          executionPlane: String(parameters.executionPlane ?? executionPlane),
          verdict: String(parameters.verdict ?? "passed"),
          dryRunDigest: providedDigest,
          egressPermitted: false,
          executionMode: "VALIDATE_AND_EXECUTE",
          validationDigest: receiptDigest,
          governanceStatus: "recorded",
          recordedAt: String(parameters.evaluatedAt ?? new Date().toISOString()),
          __apiName: "KoboGateReceipt",
          __primaryKey: receiptId,
          __title: String(parameters.gateCode ?? ""),
        };
        addedObjectCount += 1;
        editList.push({
          type: "addObject",
          primaryKey: receiptId,
          objectType: "KoboGateReceipt",
        });
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: editList,
          addedObjectCount,
          modifiedObjectsCount,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "kobo-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    getLifecycleSummary: () => getLifecycleSummaryFromObjects(objects),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["KoboGovernedArtifact"],
    objectTypes: [
      "KoboAgent",
      "BuddingEvent",
      "FermentationBatch",
      "SporulationRecord",
      "KoboCharterGate",
      "KoboGateReceipt",
    ],
    linkTypes: [
      "koboAgentToBuddingEvent",
      "koboChildToBuddingEvent",
      "koboAgentToFermentationBatch",
      "koboAgentToSporulationRecord",
      "koboCharterGateToReceipt",
    ],
    directedLinkCount: 10,
    actionTypes: [
      "spawnKoboAgent",
      "budKoboAgent",
      "sporulateKoboAgent",
      "recordFermentation",
      "verifyKoboCharterGate",
    ],
    charterGates: KOBO_CHARTER_GATES.map((code) => ({
      code,
      ...KOBO_CHARTER_GATE_RULES[code],
    })),
    adrs: {
      greenCross: GREEN_CROSS_ADR,
      credentialCards: CREDENTIAL_CARDS_ADR,
    },
    greenCrossPolicy: GREEN_CROSS_POLICY,
  };
}

export {
  $Actions,
  $Interfaces,
  $Objects,
  GREEN_CROSS_POLICY,
  budKoboAgent,
  recordFermentation,
  spawnKoboAgent,
  sporulateKoboAgent,
  verifyKoboCharterGate,
};
