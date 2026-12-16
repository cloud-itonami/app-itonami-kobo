import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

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

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objKoboAgent = defineObject({
  apiName: "KoboAgent",
  displayName: "Kobo Agent",
  pluralDisplayName: "Kobo Agents",
  description: "A yeast agent that undergoes lifecycle transitions including spawn, bud, sporulation, and fermentation.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    generation: int(),
    budCount: int(),
    agentState: str(),
    spawnedAt: ts(),
    isViable: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFermentationBatch = defineObject({
  apiName: "FermentationBatch",
  displayName: "Fermentation Batch",
  pluralDisplayName: "Fermentation Batchs",
  description: "A record of a fermentation event where substrate is converted to ethanol.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    substrateMass: dbl(),
    ethanolProduced: dbl(),
    fermentedAt: ts(),
    isComplete: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKoboCharterGate = defineObject({
  apiName: "KoboCharterGate",
  displayName: "Kobo Charter Gate",
  pluralDisplayName: "Kobo Charter Gates",
  description: "A governance gate that validates whether an agent action is permitted under the charter.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gateVerdict: str(),
    evaluatedAt: ts(),
    isBinding: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSporulationRecord = defineObject({
  apiName: "SporulationRecord",
  displayName: "Sporulation Record",
  pluralDisplayName: "Sporulation Records",
  description: "A record of an agent transitioning to dormant spore form.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    sourceAgentId: str(),
    sporulatedAt: ts(),
    sporeViability: dbl(),
    isDormant: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objBuddingEvent = defineObject({
  apiName: "BuddingEvent",
  displayName: "Budding Event",
  pluralDisplayName: "Budding Events",
  description: "A record of a parent agent producing a daughter agent through budding.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    parentAgentId: str(),
    daughterAgentId: str(),
    buddedAt: ts(),
    daughterGeneration: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKoboGateReceipt = defineObject({
  apiName: "KoboGateReceipt",
  displayName: "Kobo Gate Receipt",
  pluralDisplayName: "Kobo Gate Receipts",
  description: "An immutable receipt documenting the outcome of a charter gate evaluation for an action.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    actionName: str(),
    receiptIssuedAt: ts(),
    isExecuted: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkKoboAgentBuddedEvent = defineLink({
  apiName: "koboAgentBuddedEvent",
  one: {
    object: objKoboAgent,
    metadata: {
      apiName: "buddingEvents",
      displayName: "buddingEvents",
      pluralDisplayName: "buddingEvents",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBuddingEvent,
    metadata: {
      apiName: "parentAgent",
      displayName: "parentAgent",
      pluralDisplayName: "parentAgent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkKoboAgentFermentationBatch = defineLink({
  apiName: "koboAgentFermentationBatch",
  one: {
    object: objKoboAgent,
    metadata: {
      apiName: "fermentationBatches",
      displayName: "fermentationBatches",
      pluralDisplayName: "fermentationBatches",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFermentationBatch,
    metadata: {
      apiName: "fermentingAgent",
      displayName: "fermentingAgent",
      pluralDisplayName: "fermentingAgent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkKoboAgentSporulationRecord = defineLink({
  apiName: "koboAgentSporulationRecord",
  one: {
    object: objKoboAgent,
    metadata: {
      apiName: "sporulationRecords",
      displayName: "sporulationRecords",
      pluralDisplayName: "sporulationRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSporulationRecord,
    metadata: {
      apiName: "sourceAgent",
      displayName: "sourceAgent",
      pluralDisplayName: "sourceAgent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkKoboCharterGateGateReceipt = defineLink({
  apiName: "koboCharterGateGateReceipt",
  one: {
    object: objKoboCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "gateReceipts",
      pluralDisplayName: "gateReceipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKoboGateReceipt,
    metadata: {
      apiName: "governingGate",
      displayName: "governingGate",
      pluralDisplayName: "governingGate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkKoboGateReceiptKoboAgent = defineLink({
  apiName: "koboGateReceiptKoboAgent",
  one: {
    object: objKoboGateReceipt,
    metadata: {
      apiName: "gatedAgents",
      displayName: "gatedAgents",
      pluralDisplayName: "gatedAgents",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKoboAgent,
    metadata: {
      apiName: "receipt",
      displayName: "receipt",
      pluralDisplayName: "receipt",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "koboYeastOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "koboYeastOntologyGovernedRecords",
      displayName: "koboYeastOntologyGovernedRecords",
      pluralDisplayName: "koboYeastOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKoboAgent,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "koboYeastOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "koboYeastOntologyDomainItems",
      displayName: "koboYeastOntologyDomainItems",
      pluralDisplayName: "koboYeastOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKoboAgent,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionSpawnKoboAgent = defineCreateObjectAction({
  objectType: objKoboAgent,
  apiName: "spawn-kobo-agent",
  displayName: "Spawn Kobo Agent",
  description: "Creates a new yeast agent at generation 0 with active state and zero bud count.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    generation: reqInt(),
    budCount: reqInt(),
    agentState: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionBudKoboAgent = defineCreateObjectAction({
  objectType: objKoboAgent,
  apiName: "bud-kobo-agent",
  displayName: "Bud Kobo Agent",
  description: "Produces a daughter agent from a viable parent; increments bud count and marks parent senescent at 20 scars.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    generation: reqInt(),
    budCount: reqInt(),
    agentState: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSporulateKoboAgent = defineCreateObjectAction({
  objectType: objSporulationRecord,
  apiName: "sporulate-kobo-agent",
  displayName: "Sporulate Kobo Agent",
  description: "Transitions an agent to dormant spore form and records the sporulation event.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    sourceAgentId: reqStr(),
    sporulatedAt: reqTs(),
    sporeViability: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionFermentSubstrate = defineCreateObjectAction({
  objectType: objFermentationBatch,
  apiName: "ferment-substrate",
  displayName: "Ferment Substrate",
  description: "Records a fermentation event converting glucose substrate to ethanol at 0.51 mass ratio.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    substrateMass: reqDbl(),
    ethanolProduced: reqDbl(),
    fermentedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyKoboCharterGate = defineCreateObjectAction({
  objectType: objKoboCharterGate,
  apiName: "verify-kobo-charter-gate",
  displayName: "Verify Kobo Charter Gate",
  description: "Evaluates whether a proposed agent action is permitted under the charter and issues a verdict.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    gateVerdict: reqStr(),
    evaluatedAt: reqTs(),
    isBinding: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionIssueKoboGateReceipt = defineCreateObjectAction({
  objectType: objKoboGateReceipt,
  apiName: "issue-kobo-gate-receipt",
  displayName: "Issue Kobo Gate Receipt",
  description: "Issues an immutable receipt documenting the outcome of a charter gate evaluation.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    actionName: reqStr(),
    receiptIssuedAt: reqTs(),
    isExecuted: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
