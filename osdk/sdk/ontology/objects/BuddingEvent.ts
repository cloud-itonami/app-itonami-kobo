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

export namespace BuddingEvent {
  export type PropertyKeys =
    | 'buddedAt'
    | 'childAgentId'
    | 'childGeneration'
    | 'childName'
    | 'createdAt'
    | 'egressPermitted'
    | 'eventId'
    | 'executionMode'
    | 'governanceStatus'
    | 'parentAgentId'
    | 'parentBudScarsAfter'
    | 'parentStateAfter'
    | 'validationDigest';

  export interface Links {
    readonly childAgent: $SingleLinkAccessor<KoboAgent>;
    readonly parentAgent: $SingleLinkAccessor<KoboAgent>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BuddedAt'
     */
    readonly buddedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChildAgentId'
     */
    readonly childAgentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChildGeneration'
     */
    readonly childGeneration: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChildName'
     */
    readonly childName: $PropType['string'] | undefined;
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
     *   display name: 'EventId'
     */
    readonly eventId: $PropType['string'];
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
     *   display name: 'ParentAgentId'
     */
    readonly parentAgentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParentBudScarsAfter'
     */
    readonly parentBudScarsAfter: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParentStateAfter'
     */
    readonly parentStateAfter: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BuddingEvent, BuddingEvent.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BuddingEvent.Props = keyof BuddingEvent.Props,
  > = $Osdk.Instance<BuddingEvent, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BuddingEvent.Props = keyof BuddingEvent.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BuddingEvent extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'BuddingEvent';
  primaryKeyApiName: 'eventId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: BuddingEvent.ObjectSet;
    props: BuddingEvent.Props;
    linksType: BuddingEvent.Links;
    strictProps: BuddingEvent.StrictProps;
    requiredProps: 'eventId';
    apiName: 'BuddingEvent';
    description: 'Asexual budding reproduction record (budAgent) linking an active parent KoboAgent to a child one generation deeper and incrementing parent bud scars up to BUD_SCAR_LIMIT (20).';
    displayName: 'Budding Event';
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
      childAgent: $ObjectMetadata.Link<KoboAgent, false>;
      parentAgent: $ObjectMetadata.Link<KoboAgent, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'eventId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BuddedAt'
       */
      buddedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChildAgentId'
       */
      childAgentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChildGeneration'
       */
      childGeneration: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChildName'
       */
      childName: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'EventId'
       */
      eventId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
       *   display name: 'ParentAgentId'
       */
      parentAgentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParentBudScarsAfter'
       */
      parentBudScarsAfter: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParentStateAfter'
       */
      parentStateAfter: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.BuddingEvent';
    status: 'ACTIVE';
    titleProperty: 'eventId';
    type: 'object';
    visibility: undefined;
  };
}

export const BuddingEvent = {
  type: 'object',
  apiName: 'BuddingEvent',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'eventId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.BuddingEvent',
  },
} satisfies BuddingEvent & { internalDoNotUseMetadata: { rid: string } } as BuddingEvent;
