import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { BuddingEvent } from './BuddingEvent.js';
import type { FermentationBatch } from './FermentationBatch.js';
import type { SporulationRecord } from './SporulationRecord.js';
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

export namespace KoboAgent {
  export type PropertyKeys =
    | 'agentId'
    | 'agentRkey'
    | 'agentState'
    | 'agentUri'
    | 'budScars'
    | 'childrenCount'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'fermentedTotal'
    | 'generation'
    | 'governanceStatus'
    | 'localOnlyStorageKey'
    | 'name'
    | 'parentId'
    | 'producedTotal'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly birthBuddingEvents: BuddingEvent.ObjectSet;
    readonly buddingEvents: BuddingEvent.ObjectSet;
    readonly fermentationBatches: FermentationBatch.ObjectSet;
    readonly sporulationRecords: SporulationRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AgentId'
     */
    readonly agentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'AgentRkey'
     */
    readonly agentRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AgentState'
     */
    readonly agentState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AgentUri'
     */
    readonly agentUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BudScars'
     */
    readonly budScars: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChildrenCount'
     */
    readonly childrenCount: $PropType['integer'] | undefined;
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
     *   display name: 'FermentedTotal'
     */
    readonly fermentedTotal: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Generation'
     */
    readonly generation: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalOnlyStorageKey'
     */
    readonly localOnlyStorageKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Name'
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParentId'
     */
    readonly parentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProducedTotal'
     */
    readonly producedTotal: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KoboAgent, KoboAgent.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KoboAgent.Props = keyof KoboAgent.Props,
  > = $Osdk.Instance<KoboAgent, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KoboAgent.Props = keyof KoboAgent.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KoboAgent extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KoboAgent';
  primaryKeyApiName: 'agentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KoboAgent.ObjectSet;
    props: KoboAgent.Props;
    linksType: KoboAgent.Links;
    strictProps: KoboAgent.StrictProps;
    requiredProps: 'agentId';
    apiName: 'KoboAgent';
    description: 'Individual yeast-lifecycle agent (cloud.itonami.apps.kobo.agent) supporting spawn, replicative budding up to BUD_SCAR_LIMIT (20), sporulation dormancy, and substrate fermentation (0.51 yield).';
    displayName: 'Kobo Agent';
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
      birthBuddingEvents: $ObjectMetadata.Link<BuddingEvent, true>;
      buddingEvents: $ObjectMetadata.Link<BuddingEvent, true>;
      fermentationBatches: $ObjectMetadata.Link<FermentationBatch, true>;
      sporulationRecords: $ObjectMetadata.Link<SporulationRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'agentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AgentId'
       */
      agentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AgentRkey'
       */
      agentRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AgentState'
       */
      agentState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AgentUri'
       */
      agentUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BudScars'
       */
      budScars: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChildrenCount'
       */
      childrenCount: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'FermentedTotal'
       */
      fermentedTotal: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Generation'
       */
      generation: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalOnlyStorageKey'
       */
      localOnlyStorageKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Name'
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParentId'
       */
      parentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProducedTotal'
       */
      producedTotal: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KoboAgent';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const KoboAgent = {
  type: 'object',
  apiName: 'KoboAgent',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'agentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KoboAgent',
  },
} satisfies KoboAgent & { internalDoNotUseMetadata: { rid: string } } as KoboAgent;
