import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KOBO_CHARTER_GATES,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import {
  $Objects,
  createKoboOsdkRuntime,
  getSchemaSummary,
  verifyDomainLifecycleParity,
} from "./runtime.mts";

function parseArgs(argv: readonly string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const [command = "validate", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { command, flags };
}

export async function runValidate() {
  const runtime = createKoboOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const agents = await runtime.client($Objects.KoboAgent).fetchPage({ $pageSize: 50 });
  const buddingEvents = await runtime.client($Objects.BuddingEvent).fetchPage({ $pageSize: 50 });
  const fermentationBatches = await runtime
    .client($Objects.FermentationBatch)
    .fetchPage({ $pageSize: 50 });
  const sporulationRecords = await runtime
    .client($Objects.SporulationRecord)
    .fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.KoboCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.KoboGateReceipt).fetchPage({ $pageSize: 50 });

  const allGatesPassed =
    gates.data.length === KOBO_CHARTER_GATES.length &&
    gates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const lifecycleSummary = runtime.getLifecycleSummary();
  const parityCheck = await verifyDomainLifecycleParity(artifacts.repoRoot);
  const domainParityOk = parityCheck.distAvailable ? parityCheck.parity : false;

  const ok =
    artifacts.errors.length === 0 &&
    agents.data.length >= 3 &&
    buddingEvents.data.length >= 1 &&
    fermentationBatches.data.length >= 1 &&
    sporulationRecords.data.length >= 1 &&
    gates.data.length === KOBO_CHARTER_GATES.length &&
    receipts.data.length === KOBO_CHARTER_GATES.length &&
    lifecycleSummary.totalAgents === agents.data.length &&
    allGatesPassed &&
    domainParityOk;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      koboAgents: agents.data.length,
      buddingEvents: buddingEvents.data.length,
      fermentationBatches: fermentationBatches.data.length,
      sporulationRecords: sporulationRecords.data.length,
      koboCharterGates: gates.data.length,
      koboGateReceipts: receipts.data.length,
    },
    lifecycleSummary,
    domainParity: {
      distAvailable: parityCheck.distAvailable,
      parity: domainParityOk,
      budScarLimit: parityCheck.budScarLimit,
      yieldRate: parityCheck.yieldRate,
      checks: parityCheck.checks,
    },
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      readmeEdnValid: artifacts.readmeEdnValid,
      kotodamaValid: artifacts.kotodamaValid,
      vendorPinsValid: artifacts.vendorPinsValid,
      vendorPinCount: artifacts.vendorPinCount,
      strictCspValid: artifacts.strictCspValid,
      textNodeUiValid: artifacts.textNodeUiValid,
      hostInfoNoIpcValid: artifacts.hostInfoNoIpcValid,
      tauriReadOnlyCapValid: artifacts.tauriReadOnlyCapValid,
      androidNoInternetValid: artifacts.androidNoInternetValid,
      collectionsValid: artifacts.collectionsValid,
      domainConstantsValid: artifacts.domainConstantsValid,
      pnpmOnlyValid: artifacts.pnpmOnlyValid,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runInspect() {
  const runtime = createKoboOsdkRuntime();
  const snapshot = runtime.getSnapshot();
  const agents = Object.values(snapshot.objects.KoboAgent).map((a) => ({
    agentId: a.agentId,
    name: a.name,
    generation: a.generation,
    parentId: a.parentId,
    agentState: a.agentState,
    budScars: a.budScars,
    fermentedTotal: a.fermentedTotal,
    producedTotal: a.producedTotal,
  }));
  const buddingEvents = Object.values(snapshot.objects.BuddingEvent).map((b) => ({
    eventId: b.eventId,
    parentAgentId: b.parentAgentId,
    childAgentId: b.childAgentId,
    childGeneration: b.childGeneration,
    parentBudScarsAfter: b.parentBudScarsAfter,
    parentStateAfter: b.parentStateAfter,
  }));
  const fermentationBatches = Object.values(snapshot.objects.FermentationBatch).map((f) => ({
    fermentId: f.fermentId,
    agentId: f.agentId,
    substrate: f.substrate,
    amount: f.amount,
    yieldRate: f.yieldRate,
    product: f.product,
  }));
  const sporulationRecords = Object.values(snapshot.objects.SporulationRecord).map((s) => ({
    recordId: s.recordId,
    agentId: s.agentId,
    previousState: s.previousState,
    resultingState: s.resultingState,
    budScarsAtSporulation: s.budScarsAtSporulation,
  }));
  const gates = Object.values(snapshot.objects.KoboCharterGate).map((g) => ({
    gateCode: g.gateCode,
    verdict: g.verdict,
    adrReference: g.adrReference,
  }));

  return {
    ok: runtime.repoArtifacts.errors.length === 0,
    command: "inspect",
    executionPlane: runtime.executionPlane,
    ontology: getSchemaSummary(),
    lifecycle: {
      summary: runtime.getLifecycleSummary(),
      agents,
      buddingEvents,
      fermentationBatches,
      sporulationRecords,
    },
    charterGates: gates,
    sdkManifest: runtime.repoArtifacts.sdkManifest,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "inspect") {
    output = await runInspect();
  } else {
    console.error(`Unknown command: ${command}. Expected validate | inspect`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
