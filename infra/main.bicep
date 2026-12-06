targetScope = 'resourceGroup'

import { accessPrincipal } from 'modules/content-understanding.bicep'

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

@description('Name of the shared AIServices Foundry account.')
@minLength(2)
@maxLength(64)
param foundryAccountName string = 'ai-${uniqueString(resourceGroup().id)}'

@description('Globally unique Foundry custom subdomain for Entra authentication.')
@minLength(2)
@maxLength(64)
param foundryCustomSubDomainName string = foundryAccountName

@description('Foundry region, independent of Search and Registry. Verify model/SKU availability when changing it.')
@allowed([
  'swedencentral'
  'westeurope'
])
param foundryLocation string = 'swedencentral'

@description('Name of the GPT-5.2 deployment for Content Understanding.')
@minLength(1)
@maxLength(64)
param contentUnderstandingCompletionDeploymentName string = 'cu-gpt-5-2'

@description('GPT-5.2 version; verify Standard availability and retirement in the Foundry region.')
@minLength(1)
param contentUnderstandingCompletionModelVersion string = '2025-12-11'

@description('GPT-5.2 capacity units. TPM/RPM conversion is model-specific; not a spending cap.')
@minValue(1)
param contentUnderstandingCompletionCapacity int = 10

@description('Name of the text-embedding-3-large deployment for Content Understanding.')
@minLength(1)
@maxLength(64)
param contentUnderstandingEmbeddingDeploymentName string = 'cu-text-embedding-3-large'

@description('text-embedding-3-large version; verify DataZoneStandard availability in the Foundry region.')
@minLength(1)
param contentUnderstandingEmbeddingModelVersion string = '1'

@description('Embedding capacity units. TPM/RPM conversion is model-specific; not a spending cap.')
@minValue(1)
param contentUnderstandingEmbeddingCapacity int = 10

@description('Caller object IDs and types granted account-scoped Content Understanding Reader.')
param contentUnderstandingReaders accessPrincipal[] = []

@description('Caller object IDs and types granted account-scoped Content Understanding Contributor.')
param contentUnderstandingContributors accessPrincipal[] = []

module foundry 'modules/foundry.bicep' = {
  name: 'foundry'
  params: {
    name: foundryAccountName
    location: foundryLocation
    customSubDomainName: foundryCustomSubDomainName
    tags: tags
  }
}

module contentUnderstanding 'modules/content-understanding.bicep' = {
  name: 'content-understanding'
  params: {
    foundryAccountName: foundry.outputs.accountName
    completionDeploymentName: contentUnderstandingCompletionDeploymentName
    completionModelVersion: contentUnderstandingCompletionModelVersion
    completionCapacity: contentUnderstandingCompletionCapacity
    embeddingDeploymentName: contentUnderstandingEmbeddingDeploymentName
    embeddingModelVersion: contentUnderstandingEmbeddingModelVersion
    embeddingCapacity: contentUnderstandingEmbeddingCapacity
    readers: contentUnderstandingReaders
    contributors: contentUnderstandingContributors
    tags: tags
  }
}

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

output searchServiceId string = search.outputs.resourceId
output searchServiceName string = search.outputs.serviceName
output searchEndpoint string = search.outputs.endpoint
output searchPrincipalId string = search.outputs.principalId

output containerRegistryId string = containerRegistry.outputs.resourceId
output containerRegistryName string = containerRegistry.outputs.registryName
output containerRegistryLoginServer string = containerRegistry.outputs.loginServer

output foundryAccountId string = foundry.outputs.resourceId
output foundryAccountName string = foundry.outputs.accountName
output foundryEndpoint string = foundry.outputs.endpoint
output foundryPrincipalId string = foundry.outputs.principalId

output contentUnderstandingCompletionDeploymentId string = contentUnderstanding.outputs.completionDeploymentId
output contentUnderstandingEmbeddingDeploymentId string = contentUnderstanding.outputs.embeddingDeploymentId
output contentUnderstandingModelDeployments object = contentUnderstanding.outputs.modelDeployments