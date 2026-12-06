targetScope = 'resourceGroup'

@description('Foundry account name: 2-64 characters, starting with a letter or digit.')
@minLength(2)
@maxLength(64)
param name string

@description('Content Understanding region. Must be supported by the service independently of other resources.')
param location string = 'swedencentral'

@description('Globally unique DNS-compatible subdomain for token-based authentication. Defaults to the account name.')
param customSubDomainName string = name

@description('Public endpoint access. Disabled requires separately provisioned private networking and DNS.')
@allowed([
  'Enabled'
  'Disabled'
])
param publicNetworkAccess string = 'Enabled'

@description('Disable account API keys and require Microsoft Entra ID authentication. Callers require data-plane role assignments.')
param disableLocalAuth bool = true

@description('Enable Foundry project management on the shared account. This does not create a project.')
param allowProjectManagement bool = true

@description('Tags applied to the shared Foundry account.')
param tags object = {}

resource account 'Microsoft.CognitiveServices/accounts@2026-11-01' = {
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
    allowProjectManagement: allowProjectManagement
    disableLocalAuth: disableLocalAuth
    publicNetworkAccess: publicNetworkAccess
    networkAcls: {
      defaultAction: 'Allow'
      bypass: 'None'
      ipRules: []
      virtualNetworkRules: []
    }
    restrictOutboundNetworkAccess: false
    allowedFqdnList: []
    encryption: {
      keySource: 'Microsoft.CognitiveServices'
    }
  }
}

@description('Resource ID of the shared Foundry account, for future projects and model deployments.')
output resourceId string = account.id

@description('Name of the shared Foundry account.')
output accountName string = account.name

@description('Data-plane endpoint of the account hosting Content Understanding.')
output endpoint string = account.properties.endpoint

@description('Foundry resource endpoint used to attach Content Understanding to a Search skillset.')
output servicesEndpoint string = 'https://${customSubDomainName}.services.ai.azure.com'

@description('System-assigned identity principal ID, for outbound access to other Azure resources.')
output principalId string = account.identity.principalId