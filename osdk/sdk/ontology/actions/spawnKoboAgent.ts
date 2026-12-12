import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace spawnKoboAgent {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    agentId: {
      displayName: 'AgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    agentRkey: {
      displayName: 'AgentRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    agentState: {
      displayName: 'AgentState';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    agentUri: {
      displayName: 'AgentUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    budScars: {
      displayName: 'BudScars';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    childrenCount: {
      displayName: 'ChildrenCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    fermentedTotal: {
      displayName: 'FermentedTotal';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    generation: {
      displayName: 'Generation';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    localOnlyStorageKey: {
      displayName: 'LocalOnlyStorageKey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    name: {
      displayName: 'Name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    parentId: {
      displayName: 'ParentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    producedTotal: {
      displayName: 'ProducedTotal';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly agentId: ActionParam.PrimitiveType<'string'>;

    readonly agentRkey: ActionParam.PrimitiveType<'string'>;

    readonly agentState: ActionParam.PrimitiveType<'string'>;

    readonly agentUri: ActionParam.PrimitiveType<'string'>;

    readonly budScars: ActionParam.PrimitiveType<'integer'>;

    readonly childrenCount: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fermentedTotal: ActionParam.PrimitiveType<'double'>;

    readonly generation: ActionParam.PrimitiveType<'integer'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly localOnlyStorageKey: ActionParam.PrimitiveType<'string'>;

    readonly name: ActionParam.PrimitiveType<'string'>;

    readonly parentId: ActionParam.PrimitiveType<'string'>;

    readonly producedTotal: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: spawnKoboAgent.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<spawnKoboAgent.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} agentId
 * @param {ActionParam.PrimitiveType<"string">} agentRkey
 * @param {ActionParam.PrimitiveType<"string">} agentState
 * @param {ActionParam.PrimitiveType<"string">} agentUri
 * @param {ActionParam.PrimitiveType<"integer">} budScars
 * @param {ActionParam.PrimitiveType<"integer">} childrenCount
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"double">} fermentedTotal
 * @param {ActionParam.PrimitiveType<"integer">} generation
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} localOnlyStorageKey
 * @param {ActionParam.PrimitiveType<"string">} name
 * @param {ActionParam.PrimitiveType<"string">} parentId
 * @param {ActionParam.PrimitiveType<"double">} producedTotal
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface spawnKoboAgent extends ActionDefinition<spawnKoboAgent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'spawnKoboAgent';
    description: '';
    displayName: 'Spawn Kobo Agent';
    modifiedEntities: {
      KoboAgent: {
        created: true;
        modified: false;
      };
    };
    parameters: spawnKoboAgent.ParamsDefinition;
    rid: 'ri.action.spawn-kobo-agent';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'spawn-kobo-agent';

    signatures: spawnKoboAgent.Signatures;
  };
  apiName: 'spawnKoboAgent';
  type: 'action';
  unsanitizedApiName: 'spawn-kobo-agent';
  osdkMetadata: typeof $osdkMetadata;
}

export const spawnKoboAgent: spawnKoboAgent = {
  apiName: 'spawnKoboAgent',
  type: 'action',
  unsanitizedApiName: 'spawn-kobo-agent',
  osdkMetadata: $osdkMetadata,
};
