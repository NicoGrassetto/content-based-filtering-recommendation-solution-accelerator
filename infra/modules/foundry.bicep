targetScope = 'resourceGroup'

@description('Foundry account name: 2-64 letters, digits, periods, underscores, or hyphens; start with a letter or digit.')
@minLength(2)
@maxLength(64)
param name string

@description('Azure region for the shared Foundry account. Content Understanding and selected model SKUs must be available here.')
@allowed([
  'swedencentral'
  'westeurope'
])
param location string = 'swedencentral'

@description('Globally unique custom subdomain for Entra authentication: 2-64 letters, digits, or hyphens; start and end with a letter or digit.')
@minLength(2)
@maxLength(64)
param customSubDomainName string = name

@description('Tags applied to the shared Foundry account.')
param tags object = {}

resource account 'Microsoft.CognitiveServices/accounts@2025-06-01' = {
  name: name
  location: location
  tags: tags
  kind: 'AIServices'
  sku: {
    name: 'S0'
  }
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    customSubDomainName: customSubDomainName
    allowProjectManagement: true
    disableLocalAuth: true
    publicNetworkAccess: 'Enabled'
    networkAcls: {
      defaultAction: 'Allow'
      bypass: 'None'
      ipRules: []
      virtualNetworkRules: []
    }
    restrictOutboundNetworkAccess: false
    dynamicThrottlingEnabled: false
    encryption: {
      keySource: 'Microsoft.CognitiveServices'
    }
  }
}

@description('Resource ID of the shared Foundry account.')
output resourceId string = account.id

@description('Name of the shared Foundry account.')
output accountName string = account.name

@description('Data-plane endpoint for Content Understanding requests.')
output endpoint string = account.properties.endpoint

@description('Principal ID of the Foundry identity, for outbound access; this does not grant callers access.')
output principalId string = account.identity.principalId