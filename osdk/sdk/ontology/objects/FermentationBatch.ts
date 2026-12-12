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

export namespace FermentationBatch {
  export type PropertyKeys =
    | 'agentId'
    | 'agentTotalProducedAfter'
    | 'amount'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'fermentedAt'
    | 'fermentId'
    | 'fermentRkey'
    | 'fermentUri'
    | 'governanceStatus'
    | 'product'
    | 'substrate'
    | 'validationDigest'
    | 'yieldRate';

  export interface Links {
    readonly fermentingAgent: $SingleLinkAccessor<KoboAgent>;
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
     *   display name: 'AgentTotalProducedAfter'
     */
    readonly agentTotalProducedAfter: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Amount'
     */
    readonly amount: $PropType['double'] | undefined;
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
     *   display name: 'FermentedAt'
     */
    readonly fermentedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentId'
     */
    readonly fermentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FermentRkey'
     */
    readonly fermentRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentUri'
     */
    readonly fermentUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Product'
     */
    readonly product: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Substrate'
     */
    readonly substrate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'YieldRate'
     */
    readonly yieldRate: $PropType['double'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FermentationBatch, FermentationBatch.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationBatch.Props = keyof FermentationBatch.Props,
  > = $Osdk.Instance<FermentationBatch, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationBatch.Props = keyof FermentationBatch.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FermentationBatch extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'FermentationBatch';
  primaryKeyApiName: 'fermentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: FermentationBatch.ObjectSet;
    props: FermentationBatch.Props;
    linksType: FermentationBatch.Links;
    strictProps: FermentationBatch.StrictProps;
    requiredProps: 'fermentId';
    apiName: 'FermentationBatch';
    description: 'Substrate fermentation batch (cloud.itonami.apps.kobo.fermentation) converting substrate into product at YIELD 0.51 by active or senescent agents (spores refused).';
    displayName: 'Fermentation Batch';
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
      fermentingAgent: $ObjectMetadata.Link<KoboAgent, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'fermentId';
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
       *   display name: 'AgentTotalProducedAfter'
       */
      agentTotalProducedAfter: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Amount'
       */
      amount: $PropertyDef<'double', 'nullable', 'single'>;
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
       *   display name: 'FermentedAt'
       */
      fermentedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentId'
       */
      fermentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentRkey'
       */
      fermentRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentUri'
       */
      fermentUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Product'
       */
      product: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Substrate'
       */
      substrate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'YieldRate'
       */
      yieldRate: $PropertyDef<'double', 'nullable', 'single'>;
    };
    rid: 'ri.FermentationBatch';
    status: 'ACTIVE';
    titleProperty: 'fermentId';
    type: 'object';
    visibility: undefined;
  };
}

export const FermentationBatch = {
  type: 'object',
  apiName: 'FermentationBatch',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'fermentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.FermentationBatch',
  },
} satisfies FermentationBatch & { internalDoNotUseMetadata: { rid: string } } as FermentationBatch;
