targetScope = 'resourceGroup'

@description('Globally unique Basic Service Bus namespace name: 6-50 letters, digits, or hyphens; start with a letter and end with a letter or digit.')
@minLength(6)
@maxLength(50)
param name string

@description('Azure region for the namespace.')
param location string = resourceGroup().location

@description('Name of the ingestion queue within the namespace.')
@minLength(1)
@maxLength(260)
param queueName string = 'ingestion-jobs'

@description('Disable SAS authentication and require Microsoft Entra ID. Senders and receivers need separately configured RBAC.')
param disableLocalAuth bool = true

@description('Minimum client TLS version. TLS 1.0 and 1.1 are no longer supported.')
@allowed([
  '1.2'
  '1.3'
])
param minimumTlsVersion string = '1.2'

@description('Default and maximum message lifetime as an ISO 8601 duration. Basic supports at most 14 days.')
param defaultMessageTimeToLive string = 'P14D'

@description('Move expired messages to the built-in dead-letter queue instead of dropping them.')
param deadLetteringOnMessageExpiration bool = true

@description('Peek-lock reservation as an ISO 8601 duration, up to 5 minutes. Longer processing requires client-side lock renewal.')
param lockDuration string = 'PT1M'

@description('Delivery limit before unsuccessful messages are automatically dead-lettered. This does not configure retry delays.')
@minValue(1)
param maxDeliveryCount int = 10

@description('Total storage limit for the unpartitioned Basic queue, in MB. Individual messages are limited to 256 KB by the service.')
@allowed([
  1024
  2048
  3072
  4096
  5120
])
param maxSizeInMegabytes int = 1024

@description('Allow server-side batching for efficiency. This does not enable Basic-tier transactions.')
param enableBatchedOperations bool = true

@description('Desired queue state. Lifecycle states such as Creating or Deleting are not configurable here.')
@allowed([
  'Active'
  'Disabled'
  'SendDisabled'
  'ReceiveDisabled'
])
param queueStatus string = 'Active'

@description('Tags applied to the namespace. Service Bus queues do not support resource tags.')
param tags object = {}

resource serviceBusNamespace 'Microsoft.ServiceBus/namespaces@2026-01-01' = {
  name: name
  location: location
  tags: tags
  sku: {
    name: 'Basic'
    tier: 'Basic'
  }
  identity: {
    type: 'None'
  }
  properties: {
    disableLocalAuth: disableLocalAuth
    minimumTlsVersion: minimumTlsVersion
    publicNetworkAccess: 'Enabled'
  }
}

resource ingestionQueue 'Microsoft.ServiceBus/namespaces/queues@2026-01-01' = {
  parent: serviceBusNamespace
  name: queueName
  properties: {
    defaultMessageTimeToLive: defaultMessageTimeToLive
    deadLetteringOnMessageExpiration: deadLetteringOnMessageExpiration
    lockDuration: lockDuration
    maxDeliveryCount: maxDeliveryCount
    maxSizeInMegabytes: maxSizeInMegabytes
    enableBatchedOperations: enableBatchedOperations
    enableExpress: false
    enablePartitioning: false
    requiresDuplicateDetection: false
    requiresSession: false
    status: queueStatus
  }
}

@description('Resource ID of the Basic Service Bus namespace.')
output resourceId string = serviceBusNamespace.id

@description('Name of the Service Bus namespace.')
output namespaceName string = serviceBusNamespace.name

@description('Namespace service endpoint returned by Azure, without credentials.')
output endpoint string = serviceBusNamespace.properties.serviceBusEndpoint

@description('Resource ID of the ingestion queue, for queue-scoped role assignments.')
output queueResourceId string = ingestionQueue.id

@description('Name of the ingestion queue.')
output ingestionQueueName string = ingestionQueue.name
