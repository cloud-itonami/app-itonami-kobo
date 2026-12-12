import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KoboAgent } from './KoboAgent.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace SporulationRecord {
  export type PropertyKeys =
    | 'agentId'
    | 'budScarsAtSporulation'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'previousState'
    | 'reason'
    | 'recordId'
    | 'resultingState'
    | 'sporulatedAt'
    | 'validationDigest';

  export interface Links {
    readonly sporulatedAgent: $SingleLinkAccessor<KoboAgent>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AgentId'
     */
    readonly agentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BudScarsAtSporulation'
     */
    readonly budScarsAtSporulation: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PreviousState'
     */
    readonly previousState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Reason'
     */
    readonly reason: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordId'
     */
    readonly recordId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ResultingState'
     */
    readonly resultingState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SporulatedAt'
     */
    readonly sporulatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SporulationRecord, SporulationRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SporulationRecord.Props = keyof SporulationRecord.Props,
  > = $Osdk.Instance<SporulationRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SporulationRecord.Props = keyof SporulationRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SporulationRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SporulationRecord';
  primaryKeyApiName: 'recordId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SporulationRecord.ObjectSet;
    props: SporulationRecord.Props;
    linksType: SporulationRecord.Links;
    strictProps: SporulationRecord.StrictProps;
    requiredProps: 'recordId';
    apiName: 'SporulationRecord';
    description: 'Dormancy transition record (sporulate) transitioning an active KoboAgent into a dormant spore that refuses budding and fermentation.';
    displayName: 'Sporulation Record';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      KoboGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      KoboGovernedArtifact: {};
    };
    links: {
      sporulatedAgent: $ObjectMetadata.Link<KoboAgent, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'recordId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AgentId'
       */
      agentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BudScarsAtSporulation'
       */
      budScarsAtSporulation: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PreviousState'
       */
      previousState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Reason'
       */
      reason: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordId'
       */
      recordId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResultingState'
       */
      resultingState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SporulatedAt'
       */
      sporulatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.SporulationRecord';
    status: 'ACTIVE';
    titleProperty: 'recordId';
    type: 'object';
    visibility: undefined;
  };
}

export const SporulationRecord = {
  type: 'object',
  apiName: 'SporulationRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'recordId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SporulationRecord',
  },
} satisfies SporulationRecord & { internalDoNotUseMetadata: { rid: string } } as SporulationRecord;
