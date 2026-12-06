targetScope = 'resourceGroup'

@export()
type firewallRuleType = {
  @description('Unique firewall rule name (1-80 characters).')
  name: string
  @description('Start IPv4 address for the allowed range.')
  startIpAddress: string
  @description('End IPv4 address for the allowed range.')
  endIpAddress: string
}

@description('Globally unique PostgreSQL server name: 3-63 lowercase letters, digits, or hyphens.')
@minLength(3)
@maxLength(63)
param name string

@description('Azure region for the PostgreSQL Flexible Server.')
param location string = resourceGroup().location

@description('PostgreSQL major engine version.')
@allowed([
  '14'
  '15'
  '16'
  '17'
  '18'
])
param version string = '17'

@description('Compute tier. Burstable does not support High Availability or PgBouncer.')
@allowed([
  'Burstable'
  'GeneralPurpose'
  'MemoryOptimized'
])
param skuTier string = 'GeneralPurpose'

@description('Compute VM size matching the selected tier (for example Standard_D2ds_v5 for GeneralPurpose).')
param skuName string = 'Standard_D2ds_v5'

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
param storageSizeGB int = 32

@description('Automatically expand Premium SSD storage before reaching the read-only threshold.')
@allowed([
  'Enabled'
  'Disabled'
])
param storageAutoGrow string = 'Enabled'

@description('Optional Microsoft Entra object ID for the server administrator. Required for initial Entra-only login.')
param entraAdminObjectId string = ''

@description('Microsoft Entra display name or UPN matching entraAdminObjectId.')
param entraAdminPrincipalName string = ''

@description('Principal type for the optional Microsoft Entra administrator.')
@allowed([
  'Group'
  'User'
  'ServicePrincipal'
])
param entraAdminPrincipalType string = 'Group'

@description('High availability mode. SameZone and ZoneRedundant require GeneralPurpose or MemoryOptimized.')
@allowed([
  'Disabled'
  'SameZone'
  'ZoneRedundant'
])
param highAvailabilityMode string = 'Disabled'

@description('Point-in-time backup retention window in days (7-35).')
@minValue(7)
@maxValue(35)
param backupRetentionDays int = 7

@description('Copy backups to a paired region for regional disaster recovery.')
@allowed([
  'Disabled'
  'Enabled'
])
param geoRedundantBackup string = 'Disabled'

@description('Prevent backups from being deleted or shortened before retention expires.')
@allowed([
  'Disabled'
  'Enabled'
])
param immutableBackup string = 'Disabled'

@description('Public endpoint access. Disabled requires a separately provisioned private endpoint.')
@allowed([
  'Enabled'
  'Disabled'
])
param publicNetworkAccess string = 'Enabled'

@description('Optional IPv4 firewall rules for public access. Empty by default, blocking all public IPs.')
param firewallRules firewallRuleType[] = []

@description('Enable FIPS 140-3 compliant cryptography mode.')
@allowed([
  'Disabled'
  'Enabled'
])
param fipsMode string = 'Disabled'

@description('Initial UTF8 databases to provision on the server.')
param databaseNames string[] = [
  'recommendations'
]

@description('Enforce TLS/SSL on all client connections.')
param requireSecureTransport bool = true

@description('Enable built-in PgBouncer connection pooling on port 6432. Not supported on Burstable.')
param pgBouncerEnabled bool = true

@description('Tags applied to the PostgreSQL Flexible Server.')
param tags object = {}

resource flexibleServer 'Microsoft.DBforPostgreSQL/flexibleServers@2026-10-01' = {
  name: name
  location: location
  tags: tags
  identity: {
    type: 'None'
  }
  sku: {
    name: skuName
    tier: skuTier
  }
  properties: {
    createMode: 'Create'
    version: version
    authConfig: {
      activeDirectoryAuth: 'Enabled'
      passwordAuth: 'Disabled'
      tenantId: tenant().tenantId
    }
    storage: {
      type: 'Premium_LRS'
      storageSizeGB: storageSizeGB
      autoGrow: storageAutoGrow
    }
    backup: {
      backupRetentionDays: backupRetentionDays
      geoRedundantBackup: geoRedundantBackup
      immutableBackup: immutableBackup
    }
    highAvailability: {
      mode: highAvailabilityMode
    }
    maintenanceWindow: {
      customWindow: 'Disabled'
    }
    network: {
      publicNetworkAccess: publicNetworkAccess
    }
    dataEncryption: {
      type: 'SystemManaged'
    }
    fipsMode: fipsMode
  }
}

resource entraAdmin 'Microsoft.DBforPostgreSQL/flexibleServers/administrators@2026-10-01' = if (!empty(entraAdminObjectId)) {
  parent: flexibleServer
  name: empty(entraAdminObjectId) ? '00000000-0000-0000-0000-000000000000' : entraAdminObjectId
  properties: {
    principalName: entraAdminPrincipalName
    principalType: entraAdminPrincipalType
    tenantId: tenant().tenantId
  }
}

// Serialize control-plane child writes against the parent Flexible Server.
resource requireSecureTransportConfig 'Microsoft.DBforPostgreSQL/flexibleServers/configurations@2026-10-01' = {
  parent: flexibleServer
  name: 'require_secure_transport'
  properties: {
    source: 'user-override'
    value: requireSecureTransport ? 'on' : 'off'
  }
  dependsOn: [
    entraAdmin
  ]
}

resource pgBouncerConfig 'Microsoft.DBforPostgreSQL/flexibleServers/configurations@2026-10-01' = {
  parent: flexibleServer
  name: 'pgbouncer.enabled'
  properties: {
    source: 'user-override'
    value: pgBouncerEnabled ? 'true' : 'false'
  }
  dependsOn: [
    requireSecureTransportConfig
  ]
}

@batchSize(1)
resource databases 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2026-10-01' = [
  for dbName in databaseNames: {
    parent: flexibleServer
    name: dbName
    properties: {
      charset: 'UTF8'
      collation: 'en_US.utf8'
    }
    dependsOn: [
      pgBouncerConfig
    ]
  }
]

@batchSize(1)
resource firewallRuleResources 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2026-10-01' = [
  for rule in firewallRules: {
    parent: flexibleServer
    name: rule.name
    properties: {
      startIpAddress: rule.startIpAddress
      endIpAddress: rule.endIpAddress
    }
    dependsOn: [
      databases
    ]
  }
]

@description('Resource ID of the PostgreSQL Flexible Server.')
output resourceId string = flexibleServer.id

@description('Name of the PostgreSQL Flexible Server.')
output serverName string = flexibleServer.name

@description('Fully qualified domain name for PostgreSQL clients.')
output fullyQualifiedDomainName string = flexibleServer.properties.fullyQualifiedDomainName

@description('Initial databases provisioned on the server.')
output databaseNames string[] = databaseNames

@description('Whether built-in PgBouncer connection pooling is enabled (port 6432).')
output pgBouncerEnabled bool = pgBouncerEnabled
