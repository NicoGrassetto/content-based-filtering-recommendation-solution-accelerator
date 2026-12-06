targetScope = 'resourceGroup'

@export()
type accessPrincipal = {
  principalId: string
  principalType: 'User' | 'Group' | 'ServicePrincipal'
}

@description('Name of an existing AIServices Foundry account in this resource group. Use Sweden Central for the default model/SKU combination.')
param foundryAccountName string

@description('Name of the GPT-5.2 deployment used for structured document extraction.')
@minLength(1)
@maxLength(64)
param completionDeploymentName string = 'cu-gpt-5-2'

@description('Explicit GPT-5.2 version. Verify availability and retirement before deployment.')
@minLength(1)
param completionModelVersion string = '2025-12-11'

@description('GPT-5.2 Standard capacity units; TPM/RPM conversion and available quota are model-specific. Not a spending cap.')
@minValue(1)
param completionCapacity int = 10

@description('Name of the embedding deployment used by analyzers with labeled examples or embedding requirements.')
@minLength(1)
@maxLength(64)
param embeddingDeploymentName string = 'cu-text-embedding-3-large'

@description('Explicit text-embedding-3-large version. Verify DataZoneStandard availability before deployment.')
@minLength(1)
param embeddingModelVersion string = '1'

@description('Embedding DataZoneStandard capacity units; verify model-specific TPM/RPM and available quota. Not a spending cap.')
@minValue(1)
param embeddingCapacity int = 10

@description('Caller object IDs and types granted Content Understanding Reader at account scope. Managed identities use ServicePrincipal.')
param readers accessPrincipal[] = []

@description('Caller object IDs and types granted Content Understanding Contributor at account scope.')
param contributors accessPrincipal[] = []

@description('Tags applied to the model deployments.')
param tags object = {}

var readerRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '379c52cb-64de-498c-8b5b-c6170d6c49d4')
var contributorRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '59a2dba3-6303-4fd8-9a2e-8cbb4bdda972')

resource account 'Microsoft.CognitiveServices/accounts@2025-06-01' existing = {
  name: foundryAccountName
}

resource completion 'Microsoft.CognitiveServices/accounts/deployments@2025-06-01' = {
  parent: account
  name: completionDeploymentName
  tags: tags
  sku: {
    name: 'Standard'
    capacity: completionCapacity
  }
  properties: {
    model: {
      format: 'OpenAI'
      name: 'gpt-5.2'
      version: completionModelVersion
    }
    raiPolicyName: 'Microsoft.Default'
    versionUpgradeOption: 'OnceCurrentVersionExpired'
  }
}

resource embedding 'Microsoft.CognitiveServices/accounts/deployments@2025-06-01' = {
  parent: account
  name: embeddingDeploymentName
  tags: tags
  sku: {
    name: 'DataZoneStandard'
    capacity: embeddingCapacity
  }
  properties: {
    model: {
      format: 'OpenAI'
      name: 'text-embedding-3-large'
      version: embeddingModelVersion
    }
    versionUpgradeOption: 'OnceCurrentVersionExpired'
  }
  dependsOn: [
    completion
  ]
}

resource readerAssignments 'Microsoft.Authorization/roleAssignments@2022-04-01' = [for principal in readers: {
  name: guid(account.id, principal.principalId, readerRoleId)
  scope: account
  properties: {
    roleDefinitionId: readerRoleId
    principalId: principal.principalId
    principalType: principal.principalType
  }
}]

resource contributorAssignments 'Microsoft.Authorization/roleAssignments@2022-04-01' = [for principal in contributors: {
  name: guid(account.id, principal.principalId, contributorRoleId)
  scope: account
  properties: {
    roleDefinitionId: contributorRoleId
    principalId: principal.principalId
    principalType: principal.principalType
  }
}]

@description('Resource ID of the completion deployment.')
output completionDeploymentId string = completion.id

@description('Resource ID of the embedding deployment.')
output embeddingDeploymentId string = embedding.id

@description('Request-level modelDeployments mapping. This output does not PATCH resource defaults.')
output modelDeployments object = {
  'gpt-5.2': completion.name
  'text-embedding-3-large': embedding.name
  'prebuilt-analyzer-completion': completion.name
  'prebuilt-analyzer-completion-mini': completion.name
  'prebuilt-analyzer-embedding': embedding.name
}