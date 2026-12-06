targetScope = 'resourceGroup'

@description('Existing shared Foundry account created by content-understanding.bicep.')
param accountName string

@description('Search managed identity granted extraction and model-inference access.')
param searchPrincipalId string

@description('Deployment name for text-embedding-3-large.')
param embeddingDeploymentName string = 'text-embedding-3-large'

@description('Pinned embedding model version. Changing embedding versions can require reindexing.')
param embeddingModelVersion string = '1'

@description('Embedding deployment SKU; verify model and regional support before deployment.')
param embeddingSku string = 'Standard'

@description('Embedding rate-limit capacity units. Requires available subscription quota.')
@minValue(1)
param embeddingCapacity int = 10

@description('Deployment name for the image-description chat model.')
param chatDeploymentName string = 'image-descriptions'

@description('Multimodal chat model supported by Content Understanding.')
param chatModelName string = 'gpt-4.1-mini'

@description('Pinned version of the selected chat model.')
param chatModelVersion string = '2025-04-14'

@description('Chat deployment SKU. GlobalStandard can process requests outside the account region.')
param chatSku string = 'GlobalStandard'

@description('Chat rate-limit capacity units. Requires available subscription quota.')
@minValue(1)
param chatCapacity int = 10

resource account 'Microsoft.CognitiveServices/accounts@2026-11-01' existing = {
  name: accountName
}

resource embedding 'Microsoft.CognitiveServices/accounts/deployments@2026-11-01' = {
  parent: account
  name: embeddingDeploymentName
  sku: {
    name: embeddingSku
    capacity: embeddingCapacity
  }
  properties: {
    model: {
      format: 'OpenAI'
      name: 'text-embedding-3-large'
      version: embeddingModelVersion
    }
    versionUpgradeOption: 'NoAutoUpgrade'
  }
}

resource chat 'Microsoft.CognitiveServices/accounts/deployments@2026-11-01' = {
  parent: account
  name: chatDeploymentName
  sku: {
    name: chatSku
    capacity: chatCapacity
  }
  properties: {
    model: {
      format: 'OpenAI'
      name: chatModelName
      version: chatModelVersion
    }
    versionUpgradeOption: 'NoAutoUpgrade'
  }
  // Serialize model deployment writes against the shared account.
  dependsOn: [
    embedding
  ]
}

var cognitiveServicesUserRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', 'a97b65f3-24c7-4388-baec-2e87135dc908')
var openAiUserRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '5e0bd9bd-7b93-4f28-af87-19fc36ad61bd')

resource searchExtractionUser 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(account.id, searchPrincipalId, cognitiveServicesUserRoleId)
  scope: account
  properties: {
    principalId: searchPrincipalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: cognitiveServicesUserRoleId
  }
}

resource searchModelUser 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(account.id, searchPrincipalId, openAiUserRoleId)
  scope: account
  properties: {
    principalId: searchPrincipalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: openAiUserRoleId
  }
}

output embeddingDeploymentName string = embedding.name
output embeddingModelName string = 'text-embedding-3-large'
output embeddingDimensions int = 3072
output chatDeploymentName string = chat.name
output chatModelName string = chatModelName