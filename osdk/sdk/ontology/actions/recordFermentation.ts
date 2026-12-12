import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordFermentation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    agentId: {
      displayName: 'AgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    agentTotalProducedAfter: {
      displayName: 'AgentTotalProducedAfter';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    amount: {
      displayName: 'Amount';
      multiplicity: false;
      nullable: false;
      type: 'double';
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
    fermentedAt: {
      displayName: 'FermentedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    fermentId: {
      displayName: 'FermentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    fermentRkey: {
      displayName: 'FermentRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    fermentUri: {
      displayName: 'FermentUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    product: {
      displayName: 'Product';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    substrate: {
      displayName: 'Substrate';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    yieldRate: {
      displayName: 'YieldRate';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
  };

  export interface Params {
    readonly agentId: ActionParam.PrimitiveType<'string'>;

    readonly agentTotalProducedAfter: ActionParam.PrimitiveType<'double'>;

    readonly amount: ActionParam.PrimitiveType<'double'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fermentedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly fermentId: ActionParam.PrimitiveType<'string'>;

    readonly fermentRkey: ActionParam.PrimitiveType<'string'>;

    readonly fermentUri: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly product: ActionParam.PrimitiveType<'double'>;

    readonly substrate: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly yieldRate: ActionParam.PrimitiveType<'double'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordFermentation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordFermentation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} agentId
 * @param {ActionParam.PrimitiveType<"double">} agentTotalProducedAfter
 * @param {ActionParam.PrimitiveType<"double">} amount
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"timestamp">} fermentedAt
 * @param {ActionParam.PrimitiveType<"string">} fermentId
 * @param {ActionParam.PrimitiveType<"string">} fermentRkey
 * @param {ActionParam.PrimitiveType<"string">} fermentUri
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} product
 * @param {ActionParam.PrimitiveType<"string">} substrate
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"double">} yieldRate
 */
export interface recordFermentation extends ActionDefinition<recordFermentation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordFermentation';
    description: '';
    displayName: 'Record Fermentation';
    modifiedEntities: {
      FermentationBatch: {
        created: true;
        modified: false;
      };
    };
    parameters: recordFermentation.ParamsDefinition;
    rid: 'ri.action.record-fermentation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-fermentation';

    signatures: recordFermentation.Signatures;
  };
  apiName: 'recordFermentation';
  type: 'action';
  unsanitizedApiName: 'record-fermentation';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordFermentation: recordFermentation = {
  apiName: 'recordFermentation',
  type: 'action',
  unsanitizedApiName: 'record-fermentation',
  osdkMetadata: $osdkMetadata,
};
