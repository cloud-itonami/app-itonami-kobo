import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace sporulateKoboAgent {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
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
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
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
    isDormant: {
      displayName: 'IsDormant';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceAgentId: {
      displayName: 'SourceAgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sporeViability: {
      displayName: 'SporeViability';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    sporulatedAt: {
      displayName: 'SporulatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Transitions an agent to dormant spore form and records the sporulation event.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isDormant?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceAgentId: ActionParam.PrimitiveType<'string'>;

    readonly sporeViability: ActionParam.PrimitiveType<'double'>;

    readonly sporulatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Transitions an agent to dormant spore form and records the sporulation event.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: sporulateKoboAgent.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<sporulateKoboAgent.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Transitions an agent to dormant spore form and records the sporulation event.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isDormant]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} sourceAgentId
 * @param {ActionParam.PrimitiveType<"double">} sporeViability
 * @param {ActionParam.PrimitiveType<"timestamp">} sporulatedAt
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface sporulateKoboAgent extends ActionDefinition<sporulateKoboAgent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'sporulateKoboAgent';
    description: 'Transitions an agent to dormant spore form and records the sporulation event.';
    displayName: 'Sporulate Kobo Agent';
    modifiedEntities: {
      SporulationRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: sporulateKoboAgent.ParamsDefinition;
    rid: 'ri.action.sporulate-kobo-agent';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'sporulate-kobo-agent';

    signatures: sporulateKoboAgent.Signatures;
  };
  apiName: 'sporulateKoboAgent';
  type: 'action';
  unsanitizedApiName: 'sporulate-kobo-agent';
  osdkMetadata: typeof $osdkMetadata;
}

export const sporulateKoboAgent: sporulateKoboAgent = {
  apiName: 'sporulateKoboAgent',
  type: 'action',
  unsanitizedApiName: 'sporulate-kobo-agent',
  osdkMetadata: $osdkMetadata,
};
