import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace budKoboAgent {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    buddedAt: {
      displayName: 'BuddedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    childAgentId: {
      displayName: 'ChildAgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    childGeneration: {
      displayName: 'ChildGeneration';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    childName: {
      displayName: 'ChildName';
      multiplicity: false;
      nullable: false;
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
    eventId: {
      displayName: 'EventId';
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
    parentAgentId: {
      displayName: 'ParentAgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    parentBudScarsAfter: {
      displayName: 'ParentBudScarsAfter';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    parentStateAfter: {
      displayName: 'ParentStateAfter';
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
  };

  export interface Params {
    readonly buddedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly childAgentId: ActionParam.PrimitiveType<'string'>;

    readonly childGeneration: ActionParam.PrimitiveType<'integer'>;

    readonly childName: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly eventId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly parentAgentId: ActionParam.PrimitiveType<'string'>;

    readonly parentBudScarsAfter: ActionParam.PrimitiveType<'integer'>;

    readonly parentStateAfter: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: budKoboAgent.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<budKoboAgent.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"timestamp">} buddedAt
 * @param {ActionParam.PrimitiveType<"string">} childAgentId
 * @param {ActionParam.PrimitiveType<"integer">} childGeneration
 * @param {ActionParam.PrimitiveType<"string">} childName
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} eventId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} parentAgentId
 * @param {ActionParam.PrimitiveType<"integer">} parentBudScarsAfter
 * @param {ActionParam.PrimitiveType<"string">} parentStateAfter
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface budKoboAgent extends ActionDefinition<budKoboAgent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'budKoboAgent';
    description: '';
    displayName: 'Bud Kobo Agent';
    modifiedEntities: {
      BuddingEvent: {
        created: true;
        modified: false;
      };
    };
    parameters: budKoboAgent.ParamsDefinition;
    rid: 'ri.action.bud-kobo-agent';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'bud-kobo-agent';

    signatures: budKoboAgent.Signatures;
  };
  apiName: 'budKoboAgent';
  type: 'action';
  unsanitizedApiName: 'bud-kobo-agent';
  osdkMetadata: typeof $osdkMetadata;
}

export const budKoboAgent: budKoboAgent = {
  apiName: 'budKoboAgent',
  type: 'action',
  unsanitizedApiName: 'bud-kobo-agent',
  osdkMetadata: $osdkMetadata,
};
