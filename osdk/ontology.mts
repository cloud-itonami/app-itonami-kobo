import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  AGENT_STATES,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  KOBO_CHARTER_GATES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredDbl = () => ({ customParameterType: "double" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

// 1 Interface: KoboGovernedArtifact
export const koboGovernedArtifact = defineInterface({
  apiName: "KoboGovernedArtifact",
  displayName: "Kobo Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-kobo (Kobo Yeast Agent Lifecycle) objects governed under charter gates KB1-KB7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: koboGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: KoboAgent (cloud.itonami.apps.kobo.agent)
export const koboAgent = defineObject({
  apiName: "KoboAgent",
  displayName: "Kobo Agent",
  pluralDisplayName: "Kobo Agents",
  description:
    "Individual yeast-lifecycle agent (cloud.itonami.apps.kobo.agent) supporting spawn, replicative budding up to BUD_SCAR_LIMIT (20), sporulation dormancy, and substrate fermentation (0.51 yield).",
  primaryKeyPropertyApiName: "agentId",
  titlePropertyApiName: "name",
  implementsInterfaces: interfaceMapping,
  properties: {
    agentId: str(),
    agentUri: str(),
    agentRkey: str(),
    name: str(),
    generation: int(),
    parentId: str(),
    agentState: str(),
    budScars: int(),
    childrenCount: int(),
    fermentedTotal: dbl(),
    producedTotal: dbl(),
    localOnlyStorageKey: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 2/6: BuddingEvent (budAgent)
export const buddingEvent = defineObject({
  apiName: "BuddingEvent",
  displayName: "Budding Event",
  pluralDisplayName: "Budding Events",
  description:
    "Asexual budding reproduction record (budAgent) linking an active parent KoboAgent to a child one generation deeper and incrementing parent bud scars up to BUD_SCAR_LIMIT (20).",
  primaryKeyPropertyApiName: "eventId",
  titlePropertyApiName: "eventId",
  implementsInterfaces: interfaceMapping,
  properties: {
    eventId: str(),
    parentAgentId: str(),
    childAgentId: str(),
    childName: str(),
    childGeneration: int(),
    parentBudScarsAfter: int(),
    parentStateAfter: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    buddedAt: ts(),
    createdAt: ts(),
  },
});

// 3/6: FermentationBatch (cloud.itonami.apps.kobo.fermentation)
export const fermentationBatch = defineObject({
  apiName: "FermentationBatch",
  displayName: "Fermentation Batch",
  pluralDisplayName: "Fermentation Batches",
  description:
    "Substrate fermentation batch (cloud.itonami.apps.kobo.fermentation) converting substrate into product at YIELD 0.51 by active or senescent agents (spores refused).",
  primaryKeyPropertyApiName: "fermentId",
  titlePropertyApiName: "fermentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    fermentId: str(),
    fermentUri: str(),
    fermentRkey: str(),
    agentId: str(),
    substrate: str(),
    amount: dbl(),
    yieldRate: dbl(),
    product: dbl(),
    agentTotalProducedAfter: dbl(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    fermentedAt: ts(),
    createdAt: ts(),
  },
});

// 4/6: SporulationRecord (sporulate)
export const sporulationRecord = defineObject({
  apiName: "SporulationRecord",
  displayName: "Sporulation Record",
  pluralDisplayName: "Sporulation Records",
  description:
    "Dormancy transition record (sporulate) transitioning an active KoboAgent into a dormant spore that refuses budding and fermentation.",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "recordId",
  implementsInterfaces: interfaceMapping,
  properties: {
    recordId: str(),
    agentId: str(),
    previousState: str(),
    resultingState: str(),
    budScarsAtSporulation: int(),
    reason: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    sporulatedAt: ts(),
    createdAt: ts(),
  },
});

// 5/6: KoboCharterGate (KB1-KB7)
export const koboCharterGate = defineObject({
  apiName: "KoboCharterGate",
  displayName: "Kobo Charter Gate",
  pluralDisplayName: "Kobo Charter Gates",
  description:
    "Fail-closed Kobo charter gate (KB1-KB7) enforcing zero-.sh/.mjs hygiene, ADR-2608130100 Green-Cross zero-egress, ADR-0093 Credential Cards, port 8788 isolation, replicative aging & metabolic invariants, vendor pins & CSP UI integrity, and dual-host deterministic SDK parity.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: KoboGateReceipt
export const koboGateReceipt = defineObject({
  apiName: "KoboGateReceipt",
  displayName: "Kobo Gate Receipt",
  pluralDisplayName: "Kobo Gate Receipts",
  description:
    "Verifiable admission and execution receipt for a Kobo charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    targetId: str(),
    actor: str(),
    executionPlane: str(),
    verdict: str(),
    dryRunDigest: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// 5 LinkTypes (10 directed links)
export const linkKoboAgentToBuddingEvent = defineLink({
  apiName: "koboAgentToBuddingEvent",
  one: {
    object: koboAgent,
    metadata: {
      apiName: "buddingEvents",
      displayName: "Budding Event",
      pluralDisplayName: "Budding Events",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: buddingEvent,
    metadata: {
      apiName: "parentAgent",
      displayName: "Parent Kobo Agent",
      pluralDisplayName: "Parent Kobo Agents",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "parentAgentId",
});

export const linkKoboChildToBuddingEvent = defineLink({
  apiName: "koboChildToBuddingEvent",
  one: {
    object: koboAgent,
    metadata: {
      apiName: "birthBuddingEvents",
      displayName: "Birth Budding Event",
      pluralDisplayName: "Birth Budding Events",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: buddingEvent,
    metadata: {
      apiName: "childAgent",
      displayName: "Child Kobo Agent",
      pluralDisplayName: "Child Kobo Agents",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "childAgentId",
});

export const linkKoboAgentToFermentationBatch = defineLink({
  apiName: "koboAgentToFermentationBatch",
  one: {
    object: koboAgent,
    metadata: {
      apiName: "fermentationBatches",
      displayName: "Fermentation Batch",
      pluralDisplayName: "Fermentation Batches",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: fermentationBatch,
    metadata: {
      apiName: "fermentingAgent",
      displayName: "Fermenting Kobo Agent",
      pluralDisplayName: "Fermenting Kobo Agents",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "agentId",
});

export const linkKoboAgentToSporulationRecord = defineLink({
  apiName: "koboAgentToSporulationRecord",
  one: {
    object: koboAgent,
    metadata: {
      apiName: "sporulationRecords",
      displayName: "Sporulation Record",
      pluralDisplayName: "Sporulation Records",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: sporulationRecord,
    metadata: {
      apiName: "sporulatedAgent",
      displayName: "Sporulated Kobo Agent",
      pluralDisplayName: "Sporulated Kobo Agents",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "agentId",
});

export const linkKoboCharterGateToReceipt = defineLink({
  apiName: "koboCharterGateToReceipt",
  one: {
    object: koboCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Kobo Gate Receipt",
      pluralDisplayName: "Kobo Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: koboGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Kobo Charter Gate",
      pluralDisplayName: "Kobo Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// 5 ActionTypes (all enforcing VALIDATE_ONLY -> VALIDATE_AND_EXECUTE with SHA-256 ticket binding)
export const actionSpawnKoboAgent = defineCreateObjectAction({
  objectType: koboAgent,
  apiName: "spawn-kobo-agent",
  displayName: "Spawn Kobo Agent",
  status: "active",
  parameterConfiguration: {
    agentId: requiredStr(),
    agentUri: requiredStr(),
    agentRkey: requiredStr(),
    name: requiredStr(),
    generation: requiredInt(),
    parentId: requiredStr(),
    agentState: requiredChoice(AGENT_STATES),
    budScars: requiredInt(),
    childrenCount: requiredInt(),
    fermentedTotal: requiredDbl(),
    producedTotal: requiredDbl(),
    localOnlyStorageKey: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionBudKoboAgent = defineCreateObjectAction({
  objectType: buddingEvent,
  apiName: "bud-kobo-agent",
  displayName: "Bud Kobo Agent",
  status: "active",
  parameterConfiguration: {
    eventId: requiredStr(),
    parentAgentId: requiredStr(),
    childAgentId: requiredStr(),
    childName: requiredStr(),
    childGeneration: requiredInt(),
    parentBudScarsAfter: requiredInt(),
    parentStateAfter: requiredChoice(AGENT_STATES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    buddedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionSporulateKoboAgent = defineCreateObjectAction({
  objectType: sporulationRecord,
  apiName: "sporulate-kobo-agent",
  displayName: "Sporulate Kobo Agent",
  status: "active",
  parameterConfiguration: {
    recordId: requiredStr(),
    agentId: requiredStr(),
    previousState: requiredChoice(AGENT_STATES),
    resultingState: requiredChoice(AGENT_STATES),
    budScarsAtSporulation: requiredInt(),
    reason: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    sporulatedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordFermentation = defineCreateObjectAction({
  objectType: fermentationBatch,
  apiName: "record-fermentation",
  displayName: "Record Fermentation",
  status: "active",
  parameterConfiguration: {
    fermentId: requiredStr(),
    fermentUri: requiredStr(),
    fermentRkey: requiredStr(),
    agentId: requiredStr(),
    substrate: requiredStr(),
    amount: requiredDbl(),
    yieldRate: requiredDbl(),
    product: requiredDbl(),
    agentTotalProducedAfter: requiredDbl(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    fermentedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionVerifyKoboCharterGate = defineCreateObjectAction({
  objectType: koboCharterGate,
  apiName: "verify-kobo-charter-gate",
  displayName: "Verify Kobo Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    gateCode: requiredChoice(KOBO_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});
