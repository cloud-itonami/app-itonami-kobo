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
    agentId: {
      displayName: 'AgentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    budScarsAtSporulation: {
      displayName: 'BudScarsAtSporulation';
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
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    previousState: {
      displayName: 'PreviousState';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    reason: {
      displayName: 'Reason';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recordId: {
      displayName: 'RecordId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    resultingState: {
      displayName: 'ResultingState';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sporulatedAt: {
      displayName: 'SporulatedAt';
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

    readonly budScarsAtSporulation: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly previousState: ActionParam.PrimitiveType<'string'>;

    readonly reason: ActionParam.PrimitiveType<'string'>;

    readonly recordId: ActionParam.PrimitiveType<'string'>;

    readonly resultingState: ActionParam.PrimitiveType<'string'>;

    readonly sporulatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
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
 *
 * @param {ActionParam.PrimitiveType<"string">} agentId
 * @param {ActionParam.PrimitiveType<"integer">} budScarsAtSporulation
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} previousState
 * @param {ActionParam.PrimitiveType<"string">} reason
 * @param {ActionParam.PrimitiveType<"string">} recordId
 * @param {ActionParam.PrimitiveType<"string">} resultingState
 * @param {ActionParam.PrimitiveType<"timestamp">} sporulatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface sporulateKoboAgent extends ActionDefinition<sporulateKoboAgent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'sporulateKoboAgent';
    description: '';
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
