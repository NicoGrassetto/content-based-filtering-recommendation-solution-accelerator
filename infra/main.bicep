targetScope = 'resourceGroup'

import { firewallRuleType } from 'modules/postgresql-flexible-server.bicep'

@description('Azure region for the deployed resources.')
param location string = resourceGroup().location

@description('Globally unique Azure AI Search service name.')
@minLength(2)
@maxLength(60)
param searchServiceName string = 'srch-${uniqueString(resourceGroup().id)}'

@description('Azure AI Search pricing tier.')
@allowed([
  'basic'
  'standard'
  'standard2'
  'standard3'
])
param searchSku string = 'standard2'

@description('Search replicas. Basic supports at most 3; Standard tiers support at most 12.')
@minValue(1)
@maxValue(12)
param searchReplicaCount int = 3

@description('Search partitions. Supported capacity depends on the tier; Standard S3 HighDensity supports at most 3.')
@allowed([
  1
  2
  3
  4
  6
  12
])
param searchPartitionCount int = 3

@description('HighDensity hosting is supported only with Standard S3 and up to 3 partitions.')
@allowed([
  'Default'
  'HighDensity'
])
param searchHostingMode string = 'Default'

@description('Semantic ranker billing plan; availability depends on the region and tier.')
@allowed([
  'disabled'
  'free'
  'standard'
])
param searchSemanticSearch string = 'standard'

@description('Public endpoint access. Disabled requires separately provisioned private networking.')
@allowed([
  'Enabled'
  'Disabled'
])
param searchPublicNetworkAccess string = 'Enabled'

@description('Chunk index name for the commented Search setup script; not created by Bicep.')
param searchIndexName string = 'item-chunks'

@description('Indexer name for the commented setup script and immediate upload-triggered runs.')
param searchIndexerName string = 'items-indexer'

@description('Fallback indexer schedule as an ISO 8601 duration, with a minimum interval of five minutes.')
param searchIndexerInterval string = 'PT5M'

@description('Semantic chunk length in tokens for the commented Content Understanding skillset.')
@minValue(100)
@maxValue(8000)
param searchChunkTokens int = 500

@description('Tags applied to deployed resources.')
param tags object = {}

@description('Globally unique container registry name: 5-50 alphanumeric characters.')
@minLength(5)
@maxLength(50)
param containerRegistryName string = 'acr${uniqueString(resourceGroup().id)}'

@description('Container registry pricing tier. Private endpoints require Premium.')
@allowed([
  'Basic'
  'Standard'
  'Premium'
])
param containerRegistrySku string = 'Standard'

@description('Container registry public endpoint access. Disabled requires Premium and separately provisioned private networking for image access.')
@allowed([
  'Enabled'
  'Disabled'
])
param containerRegistryPublicNetworkAccess string = 'Enabled'

@description('Name of the shared Foundry account hosting Content Understanding.')
@minLength(2)
@maxLength(64)
param contentUnderstandingName string = 'cu-${uniqueString(resourceGroup().id)}'

@description('Content Understanding region, selected separately from the shared location parameter.')
param contentUnderstandingLocation string = 'swedencentral'

@description('Globally unique DNS-compatible subdomain for the shared Foundry account.')
param contentUnderstandingCustomSubDomainName string = contentUnderstandingName

@description('Content Understanding public endpoint access. Disabled requires separately provisioned private networking and DNS.')
@allowed([
  'Enabled'
  'Disabled'
])
param contentUnderstandingPublicNetworkAccess string = 'Enabled'

@description('Disable API-key authentication on the shared Foundry account.')
param contentUnderstandingDisableLocalAuth bool = true

@description('Allow future Foundry projects on this shared account without creating a project.')
param contentUnderstandingAllowProjectManagement bool = true

@description('Globally unique document storage account name.')
@minLength(3)
@maxLength(24)
param storageAccountName string = 'st${uniqueString(resourceGroup().id)}'

@description('Standard document storage redundancy; verify regional support for zone-redundant options.')
@allowed([
  'Standard_LRS'
  'Standard_ZRS'
  'Standard_GRS'
  'Standard_RAGRS'
  'Standard_GZRS'
  'Standard_RAGZRS'
])
param storageSku string = 'Standard_ZRS'

@description('Source Blob container indexed by the disabled Search setup script.')
@minLength(3)
@maxLength(63)
param storageSourceContainerName string = 'items'

@description('Deleted-blob/container retention in days, for recovery and Search deletion detection.')
@minValue(1)
@maxValue(365)
param storageSoftDeleteRetentionDays int = 14

@description('Document storage public access. Disabled requires separately provisioned private connectivity.')
@allowed([
  'Enabled'
  'Disabled'
])
param storagePublicNetworkAccess string = 'Enabled'

@description('Deployment name of text-embedding-3-large on the shared Foundry account.')
param foundryEmbeddingDeploymentName string = 'text-embedding-3-large'

@description('Pinned text-embedding-3-large model version.')
param foundryEmbeddingModelVersion string = '1'

@description('Embedding deployment SKU; verify model availability and quota before deployment.')
param foundryEmbeddingSku string = 'Standard'

@description('Embedding deployment rate-limit capacity units.')
@minValue(1)
param foundryEmbeddingCapacity int = 10

@description('Deployment name of the multimodal chat model used for image descriptions.')
param foundryChatDeploymentName string = 'image-descriptions'

@description('Content Understanding-compatible multimodal model for image descriptions.')
param foundryChatModelName string = 'gpt-4.1-mini'

@description('Pinned image-description model version.')
param foundryChatModelVersion string = '2025-04-14'

@description('Chat deployment SKU. GlobalStandard can process requests outside the account region.')
param foundryChatSku string = 'GlobalStandard'

@description('Chat deployment rate-limit capacity units.')
@minValue(1)
param foundryChatCapacity int = 10

@description('Globally unique Basic Service Bus namespace name.')
@minLength(6)
@maxLength(50)
param serviceBusName string = 'sb-${uniqueString(resourceGroup().id)}'

@description('Name of the unpartitioned ingestion queue inside Service Bus.')
@minLength(1)
@maxLength(260)
param serviceBusQueueName string = 'ingestion-jobs'

@description('Disable Service Bus SAS authentication and require Microsoft Entra ID.')
param serviceBusDisableLocalAuth bool = true

@description('Minimum TLS version accepted from Service Bus clients.')
@allowed([
  '1.2'
  '1.3'
])
param serviceBusMinimumTlsVersion string = '1.2'

@description('Service Bus message lifetime as an ISO 8601 duration. Basic supports at most 14 days.')
param serviceBusDefaultMessageTimeToLive string = 'P14D'

@description('Move expired ingestion jobs to the built-in dead-letter queue.')
param serviceBusDeadLetteringOnMessageExpiration bool = true

@description('Service Bus peek-lock duration, up to 5 minutes. Longer processing requires client-side renewal.')
param serviceBusLockDuration string = 'PT1M'

@description('Delivery limit before unsuccessful ingestion messages are dead-lettered.')
@minValue(1)
param serviceBusMaxDeliveryCount int = 10

@description('Total storage limit for the unpartitioned Basic queue, in MB.')
@allowed([
  1024
  2048
  3072
  4096
  5120
])
param serviceBusMaxSizeInMegabytes int = 1024

@description('Allow server-side batching for Service Bus queue operations.')
param serviceBusEnableBatchedOperations bool = true

@description('Desired ingestion queue state.')
@allowed([
  'Active'
  'Disabled'
  'SendDisabled'
  'ReceiveDisabled'
])
param serviceBusQueueStatus string = 'Active'

@description('Globally unique PostgreSQL Flexible Server name: 3-63 lowercase letters, digits, or hyphens.')
@minLength(3)
@maxLength(63)
param postgresServerName string = 'pg-${uniqueString(resourceGroup().id)}'

@description('PostgreSQL major engine version.')
@allowed([
  '14'
  '15'
  '16'
  '17'
  '18'
])
param postgresVersion string = '17'

@description('PostgreSQL compute tier. Burstable does not support High Availability or PgBouncer.')
@allowed([
  'Burstable'
  'GeneralPurpose'
  'MemoryOptimized'
])
param postgresSkuTier string = 'GeneralPurpose'

@description('PostgreSQL compute VM size matching the selected tier.')
param postgresSkuName string = 'Standard_D2ds_v5'

@description('Initial Premium SSD storage size in GiB. Storage can grow later but cannot shrink.')
@allowed([
  32
  64
  128
  256
  512
  1024
  2048
  4096
  8192
  16384
  32768
])
param postgresStorageSizeGB int = 32

@description('Automatically expand PostgreSQL Premium SSD storage before it reaches read-only limits.')
@allowed([
  'Enabled'
  'Disabled'
])
param postgresStorageAutoGrow string = 'Enabled'

@description('Optional Microsoft Entra object ID for the PostgreSQL administrator. Supply with postgresEntraAdminPrincipalName for initial Entra-only login.')
param postgresEntraAdminObjectId string = ''

@description('Microsoft Entra display name or UPN matching postgresEntraAdminObjectId.')
param postgresEntraAdminPrincipalName string = ''

@description('Principal type for the optional PostgreSQL Microsoft Entra administrator.')
@allowed([
  'Group'
  'User'
  'ServicePrincipal'
])
param postgresEntraAdminPrincipalType string = 'Group'

@description('PostgreSQL high availability mode.')
@allowed([
  'Disabled'
  'SameZone'
  'ZoneRedundant'
])
param postgresHighAvailabilityMode string = 'Disabled'

@description('PostgreSQL automated backup retention in days (7-35).')
@minValue(7)
@maxValue(35)
param postgresBackupRetentionDays int = 7

@description('Enable geo-redundant PostgreSQL backups in a paired region.')
@allowed([
  'Disabled'
  'Enabled'
])
param postgresGeoRedundantBackup string = 'Disabled'

@description('Enable immutable write-once PostgreSQL backups.')
@allowed([
  'Disabled'
  'Enabled'
])
param postgresImmutableBackup string = 'Disabled'

@description('PostgreSQL public endpoint access. Disabled requires a separately provisioned private endpoint.')
@allowed([
  'Enabled'
  'Disabled'
])
param postgresPublicNetworkAccess string = 'Enabled'

@description('Optional IPv4 firewall rules for PostgreSQL public access. Empty by default, blocking all public IPs.')
param postgresFirewallRules firewallRuleType[] = []

@description('Enable FIPS 140-3 mode on PostgreSQL.')
@allowed([
  'Disabled'
  'Enabled'
])
param postgresFipsMode string = 'Disabled'

@description('Initial UTF8 databases provisioned on PostgreSQL.')
param postgresDatabaseNames string[] = [
  'recommendations'
]

@description('Enforce TLS/SSL on all PostgreSQL client connections.')
param postgresRequireSecureTransport bool = true

@description('Enable built-in PgBouncer connection pooling on port 6432.')
param postgresPgBouncerEnabled bool = true

module containerRegistry 'modules/container-registry.bicep' = {
  name: 'container-registry'
  params: {
    name: containerRegistryName
    location: location
    sku: containerRegistrySku
    publicNetworkAccess: containerRegistryPublicNetworkAccess
    tags: tags
  }
}

module search 'modules/search.bicep' = {
  name: 'search'
  params: {
    name: searchServiceName
    location: location
    sku: searchSku
    replicaCount: searchReplicaCount
    partitionCount: searchPartitionCount
    hostingMode: searchHostingMode
    semanticSearch: searchSemanticSearch
    publicNetworkAccess: searchPublicNetworkAccess
    tags: tags
  }
}

module contentUnderstanding 'modules/content-understanding.bicep' = {
  name: 'content-understanding'
  params: {
    name: contentUnderstandingName
    location: contentUnderstandingLocation
    customSubDomainName: contentUnderstandingCustomSubDomainName
    publicNetworkAccess: contentUnderstandingPublicNetworkAccess
    disableLocalAuth: contentUnderstandingDisableLocalAuth
    allowProjectManagement: contentUnderstandingAllowProjectManagement
    tags: tags
  }
}

module storage 'modules/storage-account.bicep' = {
  name: 'document-storage'
  params: {
    name: storageAccountName
    location: location
    sku: storageSku
    sourceContainerName: storageSourceContainerName
    softDeleteRetentionDays: storageSoftDeleteRetentionDays
    publicNetworkAccess: storagePublicNetworkAccess
    searchPrincipalId: search.outputs.principalId
    tags: tags
  }
}

module foundry 'modules/foundry.bicep' = {
  name: 'foundry-models'
  params: {
    accountName: contentUnderstanding.outputs.accountName
    searchPrincipalId: search.outputs.principalId
    embeddingDeploymentName: foundryEmbeddingDeploymentName
    embeddingModelVersion: foundryEmbeddingModelVersion
    embeddingSku: foundryEmbeddingSku
    embeddingCapacity: foundryEmbeddingCapacity
    chatDeploymentName: foundryChatDeploymentName
    chatModelName: foundryChatModelName
    chatModelVersion: foundryChatModelVersion
    chatSku: foundryChatSku
    chatCapacity: foundryChatCapacity
  }
}

module serviceBus 'modules/service-bus.bicep' = {
  name: 'service-bus'
  params: {
    name: serviceBusName
    location: location
    queueName: serviceBusQueueName
    disableLocalAuth: serviceBusDisableLocalAuth
    minimumTlsVersion: serviceBusMinimumTlsVersion
    defaultMessageTimeToLive: serviceBusDefaultMessageTimeToLive
    deadLetteringOnMessageExpiration: serviceBusDeadLetteringOnMessageExpiration
    lockDuration: serviceBusLockDuration
    maxDeliveryCount: serviceBusMaxDeliveryCount
    maxSizeInMegabytes: serviceBusMaxSizeInMegabytes
    enableBatchedOperations: serviceBusEnableBatchedOperations
    queueStatus: serviceBusQueueStatus
    tags: tags
  }
}

module postgres 'modules/postgresql-flexible-server.bicep' = {
  name: 'postgresql-flexible-server'
  params: {
    name: postgresServerName
    location: location
    version: postgresVersion
    skuTier: postgresSkuTier
    skuName: postgresSkuName
    storageSizeGB: postgresStorageSizeGB
    storageAutoGrow: postgresStorageAutoGrow
    entraAdminObjectId: postgresEntraAdminObjectId
    entraAdminPrincipalName: postgresEntraAdminPrincipalName
    entraAdminPrincipalType: postgresEntraAdminPrincipalType
    highAvailabilityMode: postgresHighAvailabilityMode
    backupRetentionDays: postgresBackupRetentionDays
    geoRedundantBackup: postgresGeoRedundantBackup
    immutableBackup: postgresImmutableBackup
    publicNetworkAccess: postgresPublicNetworkAccess
    firewallRules: postgresFirewallRules
    fipsMode: postgresFipsMode
    databaseNames: postgresDatabaseNames
    requireSecureTransport: postgresRequireSecureTransport
    pgBouncerEnabled: postgresPgBouncerEnabled
    tags: tags
  }
}

output searchServiceId string = search.outputs.resourceId
output searchServiceName string = search.outputs.serviceName
output searchEndpoint string = search.outputs.endpoint
output searchPrincipalId string = search.outputs.principalId
output searchIndexName string = searchIndexName
output searchIndexerName string = searchIndexerName
output searchIndexerInterval string = searchIndexerInterval
output searchChunkTokens int = searchChunkTokens

output containerRegistryId string = containerRegistry.outputs.resourceId
output containerRegistryName string = containerRegistry.outputs.registryName
output containerRegistryLoginServer string = containerRegistry.outputs.loginServer

output contentUnderstandingId string = contentUnderstanding.outputs.resourceId
output contentUnderstandingName string = contentUnderstanding.outputs.accountName
output contentUnderstandingEndpoint string = contentUnderstanding.outputs.endpoint
output contentUnderstandingPrincipalId string = contentUnderstanding.outputs.principalId
output contentUnderstandingServicesEndpoint string = contentUnderstanding.outputs.servicesEndpoint

output storageAccountId string = storage.outputs.resourceId
output storageAccountName string = storage.outputs.accountName
output storageBlobEndpoint string = storage.outputs.blobEndpoint
output storageSourceContainerName string = storage.outputs.sourceContainerName
output storageSourceContainerId string = storage.outputs.sourceContainerId

output foundryEmbeddingDeploymentName string = foundry.outputs.embeddingDeploymentName
output foundryEmbeddingModelName string = foundry.outputs.embeddingModelName
output foundryEmbeddingDimensions int = foundry.outputs.embeddingDimensions
output foundryChatDeploymentName string = foundry.outputs.chatDeploymentName
output foundryChatModelName string = foundry.outputs.chatModelName

output serviceBusId string = serviceBus.outputs.resourceId
output serviceBusName string = serviceBus.outputs.namespaceName
output serviceBusEndpoint string = serviceBus.outputs.endpoint
output serviceBusQueueId string = serviceBus.outputs.queueResourceId
output serviceBusQueueName string = serviceBus.outputs.ingestionQueueName

output postgresServerId string = postgres.outputs.resourceId
output postgresServerName string = postgres.outputs.serverName
output postgresFqdn string = postgres.outputs.fullyQualifiedDomainName
output postgresDatabaseNames string[] = postgres.outputs.databaseNames
output postgresPgBouncerEnabled bool = postgres.outputs.pgBouncerEnabled