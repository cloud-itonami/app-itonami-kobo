import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import {
  BUD_SCAR_LIMIT,
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  KOBO_CHARTER_GATES,
  KOBO_STORAGE_KEY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
  YIELD,
} from "./constants.mts";
import { runInspect, runValidate } from "./cli.mts";
import {
  $Objects,
  agentRkey,
  agentUri,
  assertSafeEndpoint,
  budKoboAgent,
  computeActionDigest,
  computeFermentationProduct,
  createKoboOsdkRuntime,
  fermentRkey,
  fermentUri,
  getSchemaSummary,
  recordFermentation,
  roundProduct,
  spawnKoboAgent,
  sporulateKoboAgent,
  verifyDomainLifecycleParity,
  verifyKoboCharterGate,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

describe("Kobo Palantir OSDK Ontology & Runtime", () => {
  it("matches generated ontology metadata and deterministic SDK manifest", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologyApiName: string;
      ontologySha256: string;
      ontologyMetadataSha256: string;
      sdkTreeSha256: string;
      sdkSha256: string;
      fileCount: number;
      files: Array<{ path: string; sha256: string }>;
    };
    const schema = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(schema.ontologyNamespace, ONTOLOGY_NAMESPACE);
    assert.equal(manifest.fileCount, manifest.files.length);
    assert.equal(manifest.fileCount, 19);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkSha256, /^[0-9a-f]{64}$/);

    assert.equal(schema.interfaces.length, 1);
    assert.deepEqual(schema.interfaces, ["KoboGovernedArtifact"]);
    assert.equal(schema.objectTypes.length, 6);
    assert.equal(schema.linkTypes.length, 5);
    assert.equal(schema.directedLinkCount, 10);
    assert.equal(schema.actionTypes.length, 5);
    assert.equal(schema.charterGates.length, 7);
    assert.deepEqual(
      schema.charterGates.map((g) => g.code),
      [...KOBO_CHARTER_GATES],
    );
    assert.equal(schema.adrs.greenCross, GREEN_CROSS_ADR);
    assert.equal(schema.adrs.credentialCards, CREDENTIAL_CARDS_ADR);
    assert.equal(schema.greenCrossPolicy.reservedYataversePort, RESERVED_YATAVERSE_PORT);
    assert.equal(schema.greenCrossPolicy.port8788Touched, false);
  });

  it("loads seeded yeast-lifecycle objects and traverses all 5 OSDK links via pivotTo", async () => {
    const runtime = createKoboOsdkRuntime({ repoRoot });
    assert.equal(runtime.repoArtifacts.errors.length, 0);

    const agents = await runtime.client($Objects.KoboAgent).fetchPage({ $pageSize: 20 });
    assert.equal(agents.data.length, 3);

    // 1. koboAgentToBuddingEvent (buddingEvents <-> parentAgent)
    const parentBuds = await runtime
      .client($Objects.KoboAgent)
      .where({ agentId: { $eq: "agent-kobo-seed-root" } })
      .pivotTo("buddingEvents")
      .fetchPage({ $pageSize: 20 });
    assert.equal(parentBuds.data.length, 1);
    assert.equal(parentBuds.data[0].eventId, "bud-kobo-seed-001");

    const backParent = await runtime
      .client($Objects.BuddingEvent)
      .where({ eventId: { $eq: "bud-kobo-seed-001" } })
      .pivotTo("parentAgent")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backParent.data.length, 1);
    assert.equal(backParent.data[0].agentId, "agent-kobo-seed-root");

    // 2. koboChildToBuddingEvent (birthBuddingEvents <-> childAgent)
    const childBirths = await runtime
      .client($Objects.KoboAgent)
      .where({ agentId: { $eq: "agent-kobo-seed-child" } })
      .pivotTo("birthBuddingEvents")
      .fetchPage({ $pageSize: 20 });
    assert.equal(childBirths.data.length, 1);
    assert.equal(childBirths.data[0].eventId, "bud-kobo-seed-001");

    const backChild = await runtime
      .client($Objects.BuddingEvent)
      .where({ eventId: { $eq: "bud-kobo-seed-001" } })
      .pivotTo("childAgent")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backChild.data.length, 1);
    assert.equal(backChild.data[0].agentId, "agent-kobo-seed-child");

    // 3. koboAgentToFermentationBatch (fermentationBatches <-> fermentingAgent)
    const rootFerments = await runtime
      .client($Objects.KoboAgent)
      .where({ agentId: { $eq: "agent-kobo-seed-root" } })
      .pivotTo("fermentationBatches")
      .fetchPage({ $pageSize: 20 });
    assert.equal(rootFerments.data.length, 1);
    assert.equal(rootFerments.data[0].fermentId, "ferment-kobo-seed-001");

    const backFermenter = await runtime
      .client($Objects.FermentationBatch)
      .where({ fermentId: { $eq: "ferment-kobo-seed-001" } })
      .pivotTo("fermentingAgent")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backFermenter.data.length, 1);
    assert.equal(backFermenter.data[0].agentId, "agent-kobo-seed-root");

    // 4. koboAgentToSporulationRecord (sporulationRecords <-> sporulatedAgent)
    const sporeRecords = await runtime
      .client($Objects.KoboAgent)
      .where({ agentId: { $eq: "agent-kobo-seed-spore" } })
      .pivotTo("sporulationRecords")
      .fetchPage({ $pageSize: 20 });
    assert.equal(sporeRecords.data.length, 1);
    assert.equal(sporeRecords.data[0].recordId, "sporulate-kobo-seed-001");

    const backSpore = await runtime
      .client($Objects.SporulationRecord)
      .where({ recordId: { $eq: "sporulate-kobo-seed-001" } })
      .pivotTo("sporulatedAgent")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backSpore.data.length, 1);
    assert.equal(backSpore.data[0].agentId, "agent-kobo-seed-spore");

    // 5. koboCharterGateToReceipt (gateReceipts <-> charterGate)
    const linkedReceipts = await runtime
      .client($Objects.KoboCharterGate)
      .where({ gateId: { $eq: "gate-kobo-kb1" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedReceipts.data.length, 1);

    const backGate = await runtime
      .client($Objects.KoboGateReceipt)
      .where({ receiptId: { $eq: "receipt-kobo-kb1" } })
      .pivotTo("charterGate")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backGate.data.length, 1);
    assert.equal(backGate.data[0].gateCode, "KB1");
  });

  it("executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE across all 5 actions", async () => {
    const runtime = createKoboOsdkRuntime({ repoRoot });
    const now = "2026-12-12T06:00:00.000Z";

    // 1. spawnKoboAgent
    const founderId = "agent-c52-founder";
    const spawnCore = {
      agentId: founderId,
      agentUri: agentUri(founderId),
      agentRkey: agentRkey(founderId),
      name: "Cycle52 Founder",
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const spawnDigest = computeActionDigest("spawn-kobo-agent", spawnCore);
    const spawnVal = await runtime
      .client(spawnKoboAgent)
      .applyAction(
        { ...spawnCore, executionMode: "VALIDATE_ONLY", validationDigest: spawnDigest },
        { $validateOnly: true },
      );
    assert.equal(spawnVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(spawnDigest), true);

    await runtime
      .client(spawnKoboAgent)
      .applyAction(
        { ...spawnCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: spawnDigest },
        { $returnEdits: true },
      );

    // 2. budKoboAgent (creates child at generation 1 and increments founder budScars to 1)
    const childId = "agent-c52-child-1";
    const budCore = {
      eventId: "bud-c52-001",
      parentAgentId: founderId,
      childAgentId: childId,
      childName: "Cycle52 Child 1",
      childGeneration: 1,
      parentBudScarsAfter: 1,
      parentStateAfter: "active" as const,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      buddedAt: now,
      createdAt: now,
    };
    const budDigest = computeActionDigest("bud-kobo-agent", budCore);
    const budVal = await runtime
      .client(budKoboAgent)
      .applyAction(
        { ...budCore, executionMode: "VALIDATE_ONLY", validationDigest: budDigest },
        { $validateOnly: true },
      );
    assert.equal(budVal.result, "VALID");

    await runtime
      .client(budKoboAgent)
      .applyAction(
        { ...budCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: budDigest },
        { $returnEdits: true },
      );

    const createdChild = await runtime.client($Objects.KoboAgent).fetchOne(childId);
    assert.equal(createdChild.generation, 1);
    assert.equal(createdChild.parentId, founderId);

    // 3. recordFermentation (substrate amount 10 * YIELD 0.51 = 5.1)
    const fermId = "ferment-c52-001";
    const expectedProduct = computeFermentationProduct(10);
    assert.equal(expectedProduct, 5.1);
    const fermCore = {
      fermentId: fermId,
      fermentUri: fermentUri(fermId),
      fermentRkey: fermentRkey(fermId),
      agentId: founderId,
      substrate: "glucose",
      amount: 10,
      yieldRate: YIELD,
      product: expectedProduct,
      agentTotalProducedAfter: expectedProduct,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      fermentedAt: now,
      createdAt: now,
    };
    const fermDigest = computeActionDigest("record-fermentation", fermCore);
    const fermVal = await runtime
      .client(recordFermentation)
      .applyAction(
        { ...fermCore, executionMode: "VALIDATE_ONLY", validationDigest: fermDigest },
        { $validateOnly: true },
      );
    assert.equal(fermVal.result, "VALID");

    await runtime
      .client(recordFermentation)
      .applyAction(
        { ...fermCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: fermDigest },
        { $returnEdits: true },
      );

    const afterFermFounder = await runtime.client($Objects.KoboAgent).fetchOne(founderId);
    assert.equal(afterFermFounder.fermentedTotal, 10);
    assert.equal(afterFermFounder.producedTotal, 5.1);

    // 4. sporulateKoboAgent (transitions child from active -> spore)
    const sporCore = {
      recordId: "sporulate-c52-001",
      agentId: childId,
      previousState: "active" as const,
      resultingState: "spore" as const,
      budScarsAtSporulation: 0,
      reason: "thermal-stress-dormancy",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      sporulatedAt: now,
      createdAt: now,
    };
    const sporDigest = computeActionDigest("sporulate-kobo-agent", sporCore);
    const sporVal = await runtime
      .client(sporulateKoboAgent)
      .applyAction(
        { ...sporCore, executionMode: "VALIDATE_ONLY", validationDigest: sporDigest },
        { $validateOnly: true },
      );
    assert.equal(sporVal.result, "VALID");

    await runtime
      .client(sporulateKoboAgent)
      .applyAction(
        { ...sporCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: sporDigest },
        { $returnEdits: true },
      );

    const dormChild = await runtime.client($Objects.KoboAgent).fetchOne(childId);
    assert.equal(dormChild.agentState, "spore");

    // 5. verifyKoboCharterGate (emits linked KoboGateReceipt)
    const gateCore = {
      gateId: "gate-c52-kb5",
      gateCode: "KB5" as const,
      gateTitle: "Replicative Aging & Metabolic Invariants",
      adrReference: "AWAI-3079",
      invariantSummary:
        "Verified BUD_SCAR_LIMIT === 20, YIELD === 0.51, senescent refusal, and spore dormancy.",
      verdict: "passed" as const,
      failureReason: "",
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      evaluatedAt: now,
    };
    const gateDigest = computeActionDigest("verify-kobo-charter-gate", gateCore);
    const gateVal = await runtime
      .client(verifyKoboCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
        { $validateOnly: true },
      );
    assert.equal(gateVal.result, "VALID");

    await runtime
      .client(verifyKoboCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
        { $returnEdits: true },
      );

    const emittedReceipts = await runtime
      .client($Objects.KoboCharterGate)
      .where({ gateId: { $eq: "gate-c52-kb5" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 10 });
    assert.equal(emittedReceipts.data.length, 1);
    assert.equal(emittedReceipts.data[0].dryRunDigest, gateDigest);
  });

  it("fails closed when VALIDATE_AND_EXECUTE skips VALIDATE_ONLY admission", async () => {
    const runtime = createKoboOsdkRuntime({ repoRoot });
    const now = "2026-12-12T02:00:00.000Z";
    const aid = "agent-skip-validate";
    const core = {
      agentId: aid,
      agentUri: agentUri(aid),
      agentRkey: agentRkey(aid),
      name: "Unvalidated Yeast",
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const digest = computeActionDigest("spawn-kobo-agent", core);
    await assert.rejects(
      async () =>
        runtime
          .client(spawnKoboAgent)
          .applyAction(
            { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: digest },
            { $returnEdits: true },
          ),
      /ActionValidationError|INVALID|MISSING_VALIDATE_ONLY_TICKET/i,
    );
    assert.equal(runtime.getSnapshot().objects.KoboAgent[aid], undefined);
  });

  it("enforces KB5 replicative aging at 20 bud scars, spore dormancy, and 0.51 fermentation yield", async () => {
    const runtime = createKoboOsdkRuntime({ repoRoot });
    const now = "2026-12-12T03:00:00.000Z";

    // Spawn an agent and bud it BUD_SCAR_LIMIT (20) times until it becomes senescent
    const parentId = "agent-aging-parent";
    const spawnCore = {
      agentId: parentId,
      agentUri: agentUri(parentId),
      agentRkey: agentRkey(parentId),
      name: "Aging Mother",
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const spawnDigest = computeActionDigest("spawn-kobo-agent", spawnCore);
    await runtime
      .client(spawnKoboAgent)
      .applyAction(
        { ...spawnCore, executionMode: "VALIDATE_ONLY", validationDigest: spawnDigest },
        { $validateOnly: true },
      );
    await runtime
      .client(spawnKoboAgent)
      .applyAction(
        { ...spawnCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: spawnDigest },
        { $returnEdits: true },
      );

    for (let i = 1; i <= BUD_SCAR_LIMIT; i += 1) {
      const parentStateAfter = i >= BUD_SCAR_LIMIT ? ("senescent" as const) : ("active" as const);
      const budCore = {
        eventId: `bud-aging-${i}`,
        parentAgentId: parentId,
        childAgentId: `agent-aging-child-${i}`,
        childName: `Aging Child ${i}`,
        childGeneration: 1,
        parentBudScarsAfter: i,
        parentStateAfter,
        egressPermitted: false,
        governanceStatus: "recorded" as const,
        buddedAt: now,
        createdAt: now,
      };
      const budDigest = computeActionDigest("bud-kobo-agent", budCore);
      const val = await runtime
        .client(budKoboAgent)
        .applyAction(
          { ...budCore, executionMode: "VALIDATE_ONLY", validationDigest: budDigest },
          { $validateOnly: true },
        );
      assert.equal(val.result, "VALID");
      await runtime
        .client(budKoboAgent)
        .applyAction(
          { ...budCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: budDigest },
          { $returnEdits: true },
        );
    }

    const agedParent = await runtime.client($Objects.KoboAgent).fetchOne(parentId);
    assert.equal(agedParent.budScars, BUD_SCAR_LIMIT);
    assert.equal(agedParent.agentState, "senescent");

    // 21st bud from senescent parent MUST fail closed
    const lateBudCore = {
      eventId: "bud-aging-21",
      parentAgentId: parentId,
      childAgentId: "agent-aging-child-21",
      childName: "Late Child",
      childGeneration: 1,
      parentBudScarsAfter: 21,
      parentStateAfter: "senescent" as const,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      buddedAt: now,
      createdAt: now,
    };
    const lateBudVal = await runtime
      .client(budKoboAgent)
      .applyAction(
        {
          ...lateBudCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("bud-kobo-agent", lateBudCore),
        },
        { $validateOnly: true },
      );
    assert.equal(lateBudVal.result, "INVALID");
    assert.ok(
      lateBudVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_PARENT_IS_SENESCENT"),
      ),
    );

    // Senescent parent CANNOT sporulate
    const senSporCore = {
      recordId: "sporulate-senescent",
      agentId: parentId,
      previousState: "active" as const,
      resultingState: "spore" as const,
      budScarsAtSporulation: BUD_SCAR_LIMIT,
      reason: "attempt",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      sporulatedAt: now,
      createdAt: now,
    };
    const senSporVal = await runtime
      .client(sporulateKoboAgent)
      .applyAction(
        {
          ...senSporCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("sporulate-kobo-agent", senSporCore),
        },
        { $validateOnly: true },
      );
    assert.equal(senSporVal.result, "INVALID");
    assert.ok(
      senSporVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_ONLY_ACTIVE_AGENTS_SPORULATE"),
      ),
    );

    // Senescent parent CAN ferment (two batches: 10 -> 5.1, 2 -> 1.02, cumulative 6.12)
    const senFerm1Id = "ferment-senescent-1";
    const senFerm1Core = {
      fermentId: senFerm1Id,
      fermentUri: fermentUri(senFerm1Id),
      fermentRkey: fermentRkey(senFerm1Id),
      agentId: parentId,
      substrate: "glucose",
      amount: 10,
      yieldRate: YIELD,
      product: 5.1,
      agentTotalProducedAfter: 5.1,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      fermentedAt: now,
      createdAt: now,
    };
    const sf1Digest = computeActionDigest("record-fermentation", senFerm1Core);
    assert.equal(
      (
        await runtime
          .client(recordFermentation)
          .applyAction(
            { ...senFerm1Core, executionMode: "VALIDATE_ONLY", validationDigest: sf1Digest },
            { $validateOnly: true },
          )
      ).result,
      "VALID",
    );
    await runtime
      .client(recordFermentation)
      .applyAction(
        { ...senFerm1Core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: sf1Digest },
        { $returnEdits: true },
      );

    const senFerm2Id = "ferment-senescent-2";
    const senFerm2Core = {
      fermentId: senFerm2Id,
      fermentUri: fermentUri(senFerm2Id),
      fermentRkey: fermentRkey(senFerm2Id),
      agentId: parentId,
      substrate: "glucose",
      amount: 2,
      yieldRate: YIELD,
      product: roundProduct(2 * YIELD),
      agentTotalProducedAfter: 6.12,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      fermentedAt: now,
      createdAt: now,
    };
    const sf2Digest = computeActionDigest("record-fermentation", senFerm2Core);
    assert.equal(
      (
        await runtime
          .client(recordFermentation)
          .applyAction(
            { ...senFerm2Core, executionMode: "VALIDATE_ONLY", validationDigest: sf2Digest },
            { $validateOnly: true },
          )
      ).result,
      "VALID",
    );
    await runtime
      .client(recordFermentation)
      .applyAction(
        { ...senFerm2Core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: sf2Digest },
        { $returnEdits: true },
      );

    const afterFermParent = await runtime.client($Objects.KoboAgent).fetchOne(parentId);
    assert.equal(afterFermParent.fermentedTotal, 12);
    assert.equal(afterFermParent.producedTotal, 6.12);

    // Dormant spore refuses both budding AND fermentation
    const sporeBudCore = {
      eventId: "bud-from-spore",
      parentAgentId: "agent-kobo-seed-spore",
      childAgentId: "agent-from-spore",
      childName: "Impossible Child",
      childGeneration: 1,
      parentBudScarsAfter: 1,
      parentStateAfter: "active" as const,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      buddedAt: now,
      createdAt: now,
    };
    const sporeBudVal = await runtime
      .client(budKoboAgent)
      .applyAction(
        {
          ...sporeBudCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("bud-kobo-agent", sporeBudCore),
        },
        { $validateOnly: true },
      );
    assert.equal(sporeBudVal.result, "INVALID");
    assert.ok(
      sporeBudVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_PARENT_IS_SPORE"),
      ),
    );

    const sporeFermId = "ferment-from-spore";
    const sporeFermCore = {
      fermentId: sporeFermId,
      fermentUri: fermentUri(sporeFermId),
      fermentRkey: fermentRkey(sporeFermId),
      agentId: "agent-kobo-seed-spore",
      substrate: "glucose",
      amount: 10,
      yieldRate: YIELD,
      product: 5.1,
      agentTotalProducedAfter: 5.1,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      fermentedAt: now,
      createdAt: now,
    };
    const sporeFermVal = await runtime
      .client(recordFermentation)
      .applyAction(
        {
          ...sporeFermCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-fermentation", sporeFermCore),
        },
        { $validateOnly: true },
      );
    assert.equal(sporeFermVal.result, "INVALID");
    assert.ok(
      sporeFermVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_SPORES_ARE_DORMANT"),
      ),
    );

    // Wrong yield / non-positive amount / forged product fail closed
    const badFermId = "ferment-bad-yield";
    const badFermCore = {
      fermentId: badFermId,
      fermentUri: fermentUri(badFermId),
      fermentRkey: fermentRkey(badFermId),
      agentId: "agent-kobo-seed-child",
      substrate: "glucose",
      amount: -5,
      yieldRate: 0.99,
      product: 100,
      agentTotalProducedAfter: 100,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      fermentedAt: now,
      createdAt: now,
    };
    const badFermVal = await runtime
      .client(recordFermentation)
      .applyAction(
        {
          ...badFermCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-fermentation", badFermCore),
        },
        { $validateOnly: true },
      );
    assert.equal(badFermVal.result, "INVALID");
    assert.ok(
      badFermVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_AMOUNT_MUST_BE_POSITIVE"),
      ),
    );
    assert.ok(
      badFermVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB5_YIELD_RATE_MISMATCH"),
      ),
    );
  });

  it("enforces KB2 (ADR-2608130100 egress), KB3 (ADR-0093 secrets), and KB4 (Port 8788 / scope) fail-closed", async () => {
    assert.throws(
      () => assertSafeEndpoint("http://127.0.0.1:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://localhost:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://host.lima.internal:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://api.gftd.co.jp"),
      /SCOPE_VIOLATION_GFTD_HOST/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://external.example.com"),
      /ADR_2608130100_EGRESS_DENIED/,
    );

    const runtime = createKoboOsdkRuntime({ repoRoot });
    const now = "2026-12-12T04:00:00.000Z";

    // KB2: egressPermitted=true rejected
    const egressId = "agent-egress-blocked";
    const egressCore = {
      agentId: egressId,
      agentUri: agentUri(egressId),
      agentRkey: agentRkey(egressId),
      name: "Egress Attempt",
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: true,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const egressVal = await runtime
      .client(spawnKoboAgent)
      .applyAction(
        {
          ...egressCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("spawn-kobo-agent", egressCore),
        },
        { $validateOnly: true },
      );
    assert.equal(egressVal.result, "INVALID");
    assert.ok(
      egressVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB2_ADR_2608130100_EGRESS_FORBIDDEN"),
      ),
    );

    // KB3: secret token leak rejected
    const syntheticToken = ["ghp", "1234567890abcdefghij1234567890"].join("_");
    const leakId = "agent-secret-leak";
    const leakCore = {
      agentId: leakId,
      agentUri: agentUri(leakId),
      agentRkey: agentRkey(leakId),
      name: `leaked-${syntheticToken}`,
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const leakVal = await runtime
      .client(spawnKoboAgent)
      .applyAction(
        {
          ...leakCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("spawn-kobo-agent", leakCore),
        },
        { $validateOnly: true },
      );
    assert.equal(leakVal.result, "INVALID");
    assert.ok(
      leakVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB3_ADR_0093_CREDENTIAL_LEAK"),
      ),
    );

    // KB4: port 8788 reference rejected
    const portId = "agent-port-8788";
    const portCore = {
      agentId: portId,
      agentUri: agentUri(portId),
      agentRkey: agentRkey(portId),
      name: "http://127.0.0.1:8788/api/v2/ontologies",
      generation: 0,
      parentId: "",
      agentState: "active" as const,
      budScars: 0,
      childrenCount: 0,
      fermentedTotal: 0,
      producedTotal: 0,
      localOnlyStorageKey: KOBO_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const portVal = await runtime
      .client(spawnKoboAgent)
      .applyAction(
        {
          ...portCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("spawn-kobo-agent", portCore),
        },
        { $validateOnly: true },
      );
    assert.equal(portVal.result, "INVALID");
    assert.ok(
      portVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KB4_PORT_8788_ISOLATION_VIOLATION"),
      ),
    );
  });

  it("verifies domain lifecycle parity and runs CLI validate and inspect cleanly", async () => {
    const parity = await verifyDomainLifecycleParity(repoRoot);
    assert.equal(parity.distAvailable, true);
    assert.equal(parity.parity, true);
    assert.equal(parity.budScarLimit, BUD_SCAR_LIMIT);
    assert.equal(parity.yieldRate, YIELD);

    const valOut = await runValidate();
    assert.equal(valOut.ok, true);
    assert.equal(valOut.counts.koboAgents, 3);
    assert.equal(valOut.counts.buddingEvents, 1);
    assert.equal(valOut.counts.fermentationBatches, 1);
    assert.equal(valOut.counts.sporulationRecords, 1);
    assert.equal(valOut.counts.koboCharterGates, 7);
    assert.equal(valOut.counts.koboGateReceipts, 7);
    assert.equal(valOut.domainParity.parity, true);
    assert.equal(valOut.guardrails.port8788Touched, false);
    assert.equal(valOut.repoInvariants.vendorPinsValid, true);
    assert.equal(valOut.repoInvariants.strictCspValid, true);
    assert.equal(valOut.repoInvariants.textNodeUiValid, true);
    assert.equal(valOut.repoInvariants.androidNoInternetValid, true);
    assert.equal(valOut.repoInvariants.allCharterGatesPassed, true);

    const inspectOut = await runInspect();
    assert.equal(inspectOut.ok, true);
    assert.equal(inspectOut.lifecycle.agents.length, 3);
    assert.equal(inspectOut.lifecycle.buddingEvents.length, 1);
    assert.equal(inspectOut.lifecycle.fermentationBatches.length, 1);
    assert.equal(inspectOut.lifecycle.sporulationRecords.length, 1);
    assert.equal(inspectOut.charterGates.length, 7);
  });
});
