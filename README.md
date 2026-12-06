# Content-Based Filtering Recommendation Solution Accelerator
Job matching, real estate user-offer, 

online learning-to-rank system

Keep the job embeddings stable for candidate retrieval, then learn a personalized scoring layer from clicks, applications, dismissals, and impressions.
<h2>
  <img src=".github/assets/solution-overview.png" alt="" width="28" height="28" align="left">
  Solution Overview
</h2>

### Solution architecture

Open the editable [job recommendation architecture diagram](docs/job-recommendation-architecture.drawio)
in draw.io / diagrams.net. It uses provider-neutral names for the online
recommendation flow, asynchronous ingestion pipeline, and supporting infrastructure.
The Search service, container image registry, shared Foundry account hosting
Content Understanding, embedding and image-description deployments, document Blob
Storage, Service Bus namespace with an ingestion queue, and Azure Database for
PostgreSQL Flexible Server are defined in `infra/main.bicep`. Defining these
resources does not deploy them.
The diagram remains conceptual: dashed components and connections show the proposed
design, not working integrations. The new document-ingestion path is
**Blob Storage -> Search indexer -> Content Understanding -> embeddings -> chunk index**,
without Service Bus or a custom OCR worker. Service Bus is retained unchanged for
other future workflows. Search configuration, uploads, and candidate retrieval are
fully commented out by request; the `/jobs` and `/profiles` routes still return
501, while the local in-memory `/api/v1` endpoints are documented in
[docs/API.md](docs/API.md).

<h2>
  <img src=".github/assets/get-started.png" alt="" width="28" height="28" align="left">
  Get started
</h2>


### Demo job data

Historical LinkedIn job-posting data is stored under `data/` (`postings.csv`,
`jobs/`, `companies/`, and `mappings/`), with `data/postings.csv` tracked via
Git LFS. See [data/README.md](data/README.md) for provenance, licensing, and
checkout details. This data is not yet connected to the mocked frontend or API.

### React frontend

The `frontend/` folder contains a standalone React and TypeScript
recommendation interface styled after the reference, using the system font
stack. It includes three tabs sharing the same master-detail layout with
domain-specific fields and filters: **Jobs**, **Shop** (fashion/clothes), and
**Cart** (supermarket groceries).
Listings, products, and match explanations are mocked; no backend or Azure
services are required. Search, filters, and item selection work locally per tab.
State resets when the page reloads.

With Node.js 22 or later installed:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for the focused interaction
tests, `npm run build` to create `frontend/dist/`, and `npm run preview` to preview
the production build. On narrow screens, select a listing to open its details and
use **Back to jobs** to return to the results.

### Azure Content Understanding infrastructure

`infra/modules/content-understanding.bicep` creates a shared Microsoft Foundry
account (`Microsoft.CognitiveServices/accounts`, kind `AIServices`, SKU `S0`)
using ARM API version `2026-11-01`. Content Understanding is a capability of this
account, not a separate ARM resource. Future Foundry projects and model deployments
reuse this account rather than create a duplicate in `foundry.bicep`.

The selected configuration uses **Sweden Central**, a system-assigned managed
identity, **Microsoft Entra ID-only authentication**, and Microsoft-managed
encryption keys. Project management is enabled, but no project is created.
Public access is enabled with firewall default action `Allow`, no IP or VNet
allowlist, and no trusted-services bypass. Authenticated clients can reach the
endpoint from any IP. Outbound access is unrestricted.

The main template exposes these parameters:

| Parameter | Default |
| --- | --- |
| `contentUnderstandingName` | Stable `cu-<resource-group-derived-suffix>` name |
| `contentUnderstandingLocation` | `swedencentral`, independently of `location` |
| `contentUnderstandingCustomSubDomainName` | Same as the account name |
| `contentUnderstandingPublicNetworkAccess` | `Enabled` |
| `contentUnderstandingDisableLocalAuth` | `true` |
| `contentUnderstandingAllowProjectManagement` | `true` |
| `tags` | `{}`, shared with the other resources |

Account names must satisfy the [ARM naming constraints](https://learn.microsoft.com/azure/templates/microsoft.cognitiveservices/2026-11-01/accounts).
The custom subdomain must also be globally unique and DNS-compatible; an otherwise
valid account name containing underscores or periods cannot simply be reused as
a subdomain. Select a [supported Content Understanding region](https://learn.microsoft.com/azure/ai-services/content-understanding/language-region-support).
Setting public access to `Disabled` requires separately provisioned private
connectivity and DNS; this module does not create them.

Outputs expose `contentUnderstandingId`, `contentUnderstandingName`,
`contentUnderstandingEndpoint`, `contentUnderstandingServicesEndpoint`, and
`contentUnderstandingPrincipalId`. The services endpoint uses
`https://<custom-subdomain>.services.ai.azure.com` for Search skillset attachment.
The
principal ID belongs to the account's outbound identity, not an application
caller. The main deployment grants Search's identity **Cognitive Services User**
and **Cognitive Services OpenAI User** on this shared account through `foundry.bicep`.
Other callers need separately assigned permissions. Assign the appropriate
[Content Understanding data-plane role](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/secure-communications)
to each caller: Reader includes analysis, Contributor includes analyzer
creation/update, and Owner includes deletion. Keys are neither output nor stored.

This module is **account infrastructure only**, not a working analysis pipeline.
[Generative operations require supported Foundry model deployments](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/models-deployments);
the main deployment now defines an embedding model and an image-description chat
model on the shared account. Custom analyzers and model alias/default mappings
for standalone Content Understanding calls remain deferred. The commented Search
skillset selects the image-description deployment directly; it does not configure
standalone analyzer defaults. No automatic hook is configured.

The selected configuration adds no private endpoint, diagnostics, management lock,
customer-owned storage link, AML workspace link, multiregion routing, agent network
injection, RAI monitor, or private CA trust sources. Associated/default projects,
dynamic throttling, stored-completions controls, and A365 logging are omitted,
leaving their service defaults unchanged. Generic fields for other Cognitive
Services APIs and restore/migration settings are not used for this new account.

To provision only this account, deploy `infra/modules/content-understanding.bicep`
directly with its required `name` parameter. Deploying `infra/main.bicep` provisions
the account alongside Search, Container Registry, Service Bus, document storage,
and model deployments. Actual deployment and subsequent usage can incur charges.

### Document storage and Foundry models

`infra/modules/storage-account.bicep` defines a Standard StorageV2 account with a
private `items` container, Hot access tier, HTTPS/TLS 1.2, Microsoft-managed
encryption, and Microsoft Entra authentication. Shared-key and anonymous Blob
access are disabled. Public networking is enabled without an IP allowlist;
authenticated access still requires RBAC. Search receives **Storage Blob Data
Reader** scoped only to the source container. No application upload identity is
created or granted access.

Blob and container soft delete default to 14 days. Blob versioning is deliberately
disabled because [Search native soft-delete detection](https://learn.microsoft.com/azure/search/search-how-to-index-azure-blob-changed-deleted)
does not support it. The commented data source includes deletion detection from
its first run. The indexer must process deleted blobs before retention expires;
monitor outages and do not delete the whole container to remove individual items.
The LinkedIn dataset under `data/` is stored in the repository (with
`data/postings.csv` tracked via Git LFS), not uploaded content or additional
Azure containers. It replaces the old `infra/data/jobs` and `infra/data/items`
demo folders.

`infra/modules/foundry.bicep` references the existing shared account and defines:

| Deployment | Model/version | SKU | Capacity |
| --- | --- | --- | --- |
| `text-embedding-3-large` | `text-embedding-3-large`, `1` | `Standard` | `10` |
| `image-descriptions` | `gpt-4.1-mini`, `2025-04-14` | `GlobalStandard` | `10` |

Embedding vectors use the full **3,072 dimensions** consistently in the commented
index and skill. Model versions use `NoAutoUpgrade` to avoid unplanned changes;
operators must plan upgrades before retirement and reindex when embedding
compatibility changes. `GlobalStandard` chat processing can occur outside Sweden
Central. Capacity units set model-specific rate limits, not a fixed monthly price.
Verify [model regional/SKU availability](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability),
retirement dates, and subscription quota before deployment; no live checks or
deployments were performed.

New main-template parameters are:

| Parameter | Default |
| --- | --- |
| `storageAccountName` | Stable `st<resource-group-derived-suffix>` name |
| `storageSku` | `Standard_ZRS` |
| `storageSourceContainerName` | `items` |
| `storageSoftDeleteRetentionDays` | `14` |
| `storagePublicNetworkAccess` | `Enabled` |
| `foundryEmbeddingDeploymentName` / `foundryEmbeddingModelVersion` | `text-embedding-3-large` / `1` |
| `foundryEmbeddingSku` / `foundryEmbeddingCapacity` | `Standard` / `10` |
| `foundryChatDeploymentName` | `image-descriptions` |
| `foundryChatModelName` / `foundryChatModelVersion` | `gpt-4.1-mini` / `2025-04-14` |
| `foundryChatSku` / `foundryChatCapacity` | `GlobalStandard` / `10` |
| `searchIndexName` / `searchIndexerName` | `item-chunks` / `items-indexer` |
| `searchIndexerInterval` / `searchChunkTokens` | `PT5M` / `500` |

Storage uses the shared `location`; ZRS requires support in that region.
Changing model names also requires selecting a compatible version and SKU.
The Search-object parameters are output for the disabled setup script; Bicep
does not create Search data-plane objects. Deployment requires permissions to
create the resource-scoped role assignments.

### Disabled Search ingestion and API integration

Every implementation line in these blocks is commented out:

| File | Prepared behavior, not currently active |
| --- | --- |
| `infra/hooks/configure-search.py` | Idempotent PUTs for the chunk index, keyless Blob data source, Content Understanding/embedding skillset, projections, and scheduled indexer |
| `src/index.py` | Blob uploads with item metadata, immediate indexer-run requests, and hybrid chunk retrieval |
| `src/engine.py` | Overfetch chunks, keep the best chunk per item, and return distinct job candidates |
| `src/app.py` | Replacement upload and recommendation handlers; existing 501 routes remain active |

The pipeline follows the [Content Understanding walkthrough](https://learn.microsoft.com/azure/search/search-how-to-semantic-chunking-content-understanding)
using Search REST API `2026-10-01`. It uses semantic chunks, image descriptions,
page metadata, and one-to-many index projections. `parent_id` tracks the source
document for Search; the separate `item_id` identifies the business item across
its chunks or multiple documents. Images are described in chunk text, but no
knowledge store is configured to persist/serve the extracted image bytes.

The disabled upload handler accepts multipart `POST /jobs` with a client-provided
UUID `item_id` and `document`. It streams the file into
`items/jobs/<item-id>/<filename>`, writes `item_id` and `item_type=job` Blob
metadata, and requests an indexer run **after** storage succeeds. It rejects
unsupported formats, empty files, and files above 16 MiB; duplicate source paths
return 409 rather than overwrite a document. A 202 response means **stored,
indexing pending**, never OCR/indexing complete. Unexpected trigger failures
return an explicit error identifying the already-persisted upload.

An [on-demand indexer run](https://learn.microsoft.com/azure/search/search-howto-run-reset-indexers)
avoids waiting for the next scheduled sweep, but is not an instant-completion
guarantee. Search permits only one execution per indexer. If already running,
the handler reports that state and the five-minute schedule catches pending
changes. Multitenant scheduling, extraction, embeddings, throttling, and document
complexity add latency; the Content Understanding skill also has an eight-minute
analysis polling window. Monitor indexer errors/warnings and representative chunks.
There is no per-item completion-status endpoint yet.

Candidate retrieval uses `GET /jobs/recommendations?profile_text=...&limit=10`.
This is a hybrid-search baseline, not the personalized learning-to-rank system.
Overfetching can still return fewer unique jobs than requested.

Before future activation, uncomment the Azure packages in root `requirements.txt`,
install them, and configure these application variables from deployment outputs:

| Application variable | Deployment output |
| --- | --- |
| `BLOB_ACCOUNT_URL` | `storageBlobEndpoint` |
| `BLOB_CONTAINER` | `storageSourceContainerName` |
| `SEARCH_ENDPOINT` | `searchEndpoint` |
| `SEARCH_INDEX_NAME` | `searchIndexName` |
| `SEARCH_INDEXER_NAME` | `searchIndexerName` |

The runtime identity needs **Storage Blob Data Contributor** on the source
container, **Search Index Data Reader** for queries, and **Search Service
Contributor** for the on-demand indexer operation. The setup identity needs
**Search Service Contributor**. These application/setup grants are not created
because no App Service or deployment identity is configured yet. The Search
service's outbound identity grants are separate.

After authorizing data-plane configuration, the setup script expects `--outputs`
to point to a JSON file containing the main deployment's `properties.outputs`
object, with each output's `value`. Uncommenting and running it creates the
indexer, which starts billable ingestion immediately. Repeat execution updates
objects without resetting the indexer; schema changes and reprocessing existing
documents need a deliberate migration/reset plan. Its directory alone does not
execute it: there is no `azure.yaml` or automatic lifecycle hook.

When enabling the API block, **replace** the corresponding existing 501 handlers;
do not register duplicate routes by merely uncommenting additional handlers.
Until activation, no Azure SDK clients, uploads, Search queries, or indexer runs
are executed by the application.

### Azure Service Bus infrastructure

`infra/modules/service-bus.bicep` defines a **Basic** namespace and one durable,
unpartitioned `ingestion-jobs` queue using ARM API version `2026-01-01`. Think
of the namespace as the post office and the queue as its jobs inbox. Both are
management-plane resource definitions: this change adds no send/receive code,
message inspection, data-plane setup script, or automatic hook.

The namespace uses the shared `location` and `tags` parameters. Public access is
enabled without a network allowlist; clients must still authenticate and be
authorized. SAS authentication is disabled by default, so callers use Microsoft
Entra ID. The namespace has no managed identity of its own and uses
Microsoft-managed encryption keys.

The main template exposes the selected defaults:

| Parameter | Default | Meaning |
| --- | --- | --- |
| `serviceBusName` | Stable `sb-<resource-group-derived-suffix>` name | Globally unique post office name |
| `serviceBusQueueName` | `ingestion-jobs` | Inbox name within the namespace |
| `serviceBusDisableLocalAuth` | `true` | Use identity badges, not SAS keys |
| `serviceBusMinimumTlsVersion` | `1.2` | Minimum secure connection version; also permits TLS 1.3 |
| `serviceBusDefaultMessageTimeToLive` | `P14D` | Jobs can wait at most 14 days, Basic's maximum TTL |
| `serviceBusDeadLetteringOnMessageExpiration` | `true` | Put expired jobs in the needs-attention inbox rather than drop them |
| `serviceBusLockDuration` | `PT1M` | Reserve a job for one worker for one minute |
| `serviceBusMaxDeliveryCount` | `10` | Delivery limit before an unsuccessful job is dead-lettered |
| `serviceBusMaxSizeInMegabytes` | `1024` | Total inbox storage limit: 1 GB, not individual message size |
| `serviceBusEnableBatchedOperations` | `true` | Allow the server to group work for efficiency |
| `serviceBusQueueStatus` | `Active` | Allow both sending and receiving |

The Basic tier is intentionally fixed in this module. Queue partitioning,
express mode, duplicate detection, and sessions are disabled. Basic does not
support topics, duplicate detection, sessions, or forwarding. The selected
unpartitioned queue supports storage sizes of 1024, 2048, 3072, 4096, or 5120 MB.
Individual Basic messages are limited to 256 KB including their properties;
future senders should submit small item IDs or Blob references, not large documents.
See the [tier comparison](https://azure.microsoft.com/pricing/details/service-bus/)
and [service quotas](https://learn.microsoft.com/azure/service-bus-messaging/service-bus-quotas).

The [queue ARM reference](https://learn.microsoft.com/azure/templates/microsoft.servicebus/2026-01-01/namespaces/queues)
accepts ISO 8601 durations: `P14D` means 14 days and `PT1M` means one minute.
Lock durations cannot exceed five minutes; a future worker must renew its lock
for longer processing, settle messages, and tolerate repeated delivery.
`maxDeliveryCount` is not a retry delay or an application retry policy.
The dead-letter queue is built in, not a separately created resource. Its
messages do not expire automatically and require later operational handling.
Automatic queue deletion, forwarding destinations, duplicate-detection history,
the Premium-only message-size override, and queue user metadata are omitted.

The [namespace ARM reference](https://learn.microsoft.com/azure/templates/microsoft.servicebus/2026-01-01/namespaces)
also exposes advanced fields that are intentionally omitted: dedicated capacity,
Premium partitioning, customer-managed/infrastructure encryption, geo-replication,
confidential compute, alternate name, IP-address type, and private endpoint
connections. No network rule set, private endpoint, SAS authorization rule, RBAC
assignment, diagnostics, or management lock is added. The deprecated
`zoneRedundant` switch is omitted; Azure automatically provides availability-zone
redundancy in [supported regions](https://learn.microsoft.com/azure/reliability/reliability-service-bus),
including Basic. Azure lifecycle states are not configurable queue states here.

Outputs expose `serviceBusId`, `serviceBusName`, `serviceBusEndpoint`,
`serviceBusQueueId`, and `serviceBusQueueName`, without keys or connection strings.
Future applications need separately configured **Azure Service Bus Data Sender**
or **Azure Service Bus Data Receiver** roles, preferably scoped to the queue.
Creating the namespace's own identity would not give a worker permission to use it.
No worker or ingestion integration is implemented by these templates.

To provision only Service Bus, deploy `infra/modules/service-bus.bicep` directly
with its required `name` parameter. Deploying `infra/main.bicep` includes it with
the other billable infrastructure.

### Azure Database for PostgreSQL infrastructure

`infra/modules/postgresql-flexible-server.bicep` defines an **Azure Database for
PostgreSQL Flexible Server** using ARM API version `2026-10-01`, wired into
`infra/main.bicep`. It uses the shared `location` and `tags` parameters and
configures **Microsoft Entra ID-only authentication** (`passwordAuth: Disabled`)
with no local administrator login or stored password.

The main template exposes the selected defaults:

| Parameter | Default | Meaning |
| --- | --- | --- |
| `postgresServerName` | Stable `pg-<resource-group-derived-suffix>` name | Globally unique server hostname prefix |
| `postgresVersion` | `17` | PostgreSQL major version (`14`–`18`) |
| `postgresSkuTier` / `postgresSkuName` | `GeneralPurpose` / `Standard_D2ds_v5` | 2 vCores, 8 GiB RAM |
| `postgresStorageSizeGB` / `postgresStorageAutoGrow` | `32` / `Enabled` | `Premium_LRS` SSD; can grow later, cannot shrink |
| `postgresEntraAdminObjectId` / `postgresEntraAdminPrincipalName` / `postgresEntraAdminPrincipalType` | `''` / `''` / `Group` | Optional Entra ID server administrator |
| `postgresHighAvailabilityMode` | `Disabled` | Single-zone standby (`SameZone`) or `ZoneRedundant` optional |
| `postgresBackupRetentionDays` | `7` | Point-in-time restore window (7–35 days) |
| `postgresGeoRedundantBackup` / `postgresImmutableBackup` | `Disabled` / `Disabled` | Regional backup copy and WORM backup lock |
| `postgresPublicNetworkAccess` / `postgresFirewallRules` | `Enabled` / `[]` | Public endpoint with zero allowed IPs by default |
| `postgresFipsMode` | `Disabled` | FIPS 140-3 mode |
| `postgresDatabaseNames` | `['recommendations']` | Initial `UTF8` / `en_US.utf8` database(s) |
| `postgresRequireSecureTransport` / `postgresPgBouncerEnabled` | `true` / `true` | Enforce TLS/SSL and enable built-in PgBouncer (port 6432) |

Because password authentication is disabled, provide `postgresEntraAdminObjectId`
and `postgresEntraAdminPrincipalName` (typically an Entra ID Group) when deploying
so an administrator can connect with an Entra access token and create application
database roles (`pgaadauth_create_principal_with_oid`). Public access defaults to
`Enabled` with an empty firewall rule list, blocking all external IPs until
explicit IPv4 ranges are passed.

Storage uses `Premium_LRS` with `SystemManaged` disk encryption and Azure-managed
maintenance windows (`customWindow: Disabled`). The server has no managed
identity of its own (`identity.type: None`). Switching to `Burstable` requires
disabling PgBouncer and High Availability. Auto-grow tuning overrides, custom
storage performance tiers, Elastic Clusters, read replicas, VNet delegation,
Private Endpoints, `azure.extensions`, diagnostics, and management locks are
omitted.

Outputs expose `postgresServerId`, `postgresServerName`, `postgresFqdn`,
`postgresDatabaseNames`, and `postgresPgBouncerEnabled`. Use port `6432` for
pooled application connections via PgBouncer and port `5432` for direct
administrative or schema-migration connections. No schemas, tables, database
roles, or live deployments are executed by these templates.

To provision only PostgreSQL, deploy `infra/modules/postgresql-flexible-server.bicep`
directly with its required `name` parameter. Deploying `infra/main.bicep` includes
it alongside the other billable resources.

### Azure Container Registry infrastructure

The registry defaults to the **Standard** tier with public network access enabled.
The admin account and anonymous pulls are disabled; use Microsoft Entra ID
authentication, including managed identities for applications, rather than shared
admin credentials.

Authorization uses registry-wide RBAC (`LegacyRegistryPermissions`), not
repository-level ABAC. ARM-audience authentication tokens remain accepted for
compatibility with Azure tooling, and image export is enabled. Trusted Azure
services and ACR Tasks cannot bypass network restrictions. There is no IP
allowlist; authenticated clients can reach the public endpoint from any IP.

The registry uses Microsoft-managed encryption keys and has no managed identity of
its own. Dedicated data endpoints, automatic untagged-manifest retention,
quarantine, and legacy Docker Content Trust policies are not enabled. The template
omits the legacy `zoneRedundancy` setting: Azure provides automatic zone redundancy
for all tiers in [supported regions](https://learn.microsoft.com/azure/container-registry/zone-redundancy).
No geo-replicas, diagnostic settings, webhooks, build Tasks, repository tokens, or
artifact-cache rules are provisioned.

The main template accepts `containerRegistryName`, `containerRegistrySku`
(`Basic`, `Standard`, or `Premium`), and `containerRegistryPublicNetworkAccess`
(`Enabled` or `Disabled`). The registry also uses the shared `location` and `tags`
parameters. Names must be globally unique and contain 5-50 alphanumeric characters;
if omitted, a stable name is derived from the resource group ID.

For example, to deploy all configured infrastructure with an explicitly named registry:

```bash
az deployment group create \
  --resource-group <resource-group-name> \
  --template-file infra/main.bicep \
  --parameters containerRegistryName=<globally-unique-registry-name>
```

Outputs expose `containerRegistryId`, `containerRegistryName`, and
`containerRegistryLoginServer`. Use the login server hostname when tagging images.
Assign **AcrPull** to application managed identities and **AcrPush** to image
publishers, scoped to the registry. No role assignments, container images, or
Container Apps integrations are created by these templates.

Setting `containerRegistryPublicNetworkAccess=Disabled` blocks public image access.
Private image access requires the **Premium** tier plus a separately provisioned
private endpoint and DNS; this template does not provision private networking.
To deploy only the registry without the billable Search service, deploy
`infra/modules/container-registry.bicep` directly with its required `name` parameter.

<h2>
  <img src=".github/assets/business-scenario.png" alt="" width="28" height="28" align="left">
  Business scenario
</h2>

<h2>
  <img src=".github/assets/supporting-documentation.png" alt="" width="28" height="28" align="left">
  Supporting documentation
</h2>



## Responsible AI Transparency FAQ
Please refer to [Transparency FAQ](./docs/TRANSPARENCY_FAQ.md) for responsible AI transparency details of this solution accelerator.

## Disclaimers

To the extent that the Software includes components or code used in or derived from Microsoft products or services, including without limitation Microsoft Azure Services (collectively, “Microsoft Products and Services”), you must also comply with the Product Terms applicable to such Microsoft Products and Services. You acknowledge and agree that the license governing the Software does not grant you a license or other right to use Microsoft Products and Services. Nothing in the license or this ReadMe file will serve to supersede, amend, terminate or modify any terms in the Product Terms for any Microsoft Products and Services.

You must also comply with all domestic and international export laws and regulations that apply to the Software, which include restrictions on destinations, end users, and end use. For further information on export restrictions, visit https://aka.ms/exporting.

You acknowledge that the Software and Microsoft Products and Services (1) are not designed, intended or made available as a medical device(s), and (2) are not designed or intended to be a substitute for professional medical advice, diagnosis, treatment, or judgment and should not be used to replace or as a substitute for professional medical advice, diagnosis, treatment, or judgment. Customer is solely responsible for displaying and/or obtaining appropriate consents, warnings, disclaimers, and acknowledgements to end users of Customer’s implementation of the Online Services.

You acknowledge the Software is not subject to SOC 1 and SOC 2 compliance audits. No Microsoft technology, nor any of its component technologies, including the Software, is intended or made available as a substitute for the professional advice, opinion, or judgement of a certified financial services professional. Do not use the Software to replace, substitute, or provide professional financial advice or judgment.

BY ACCESSING OR USING THE SOFTWARE, YOU ACKNOWLEDGE THAT THE SOFTWARE IS NOT DESIGNED OR INTENDED TO SUPPORT ANY USE IN WHICH A SERVICE INTERRUPTION, DEFECT, ERROR, OR OTHER FAILURE OF THE SOFTWARE COULD RESULT IN THE DEATH OR SERIOUS BODILY INJURY OF ANY PERSON OR IN PHYSICAL OR ENVIRONMENTAL DAMAGE (COLLECTIVELY, “HIGH-RISK USE”), AND THAT YOU WILL ENSURE THAT, IN THE EVENT OF ANY INTERRUPTION, DEFECT, ERROR, OR OTHER FAILURE OF THE SOFTWARE, THE SAFETY OF PEOPLE, PROPERTY, AND THE ENVIRONMENT ARE NOT REDUCED BELOW A LEVEL THAT IS REASONABLY, APPROPRIATE, AND LEGAL, WHETHER IN GENERAL OR IN A SPECIFIC INDUSTRY. BY ACCESSING THE SOFTWARE, YOU FURTHER ACKNOWLEDGE THAT YOUR HIGH-RISK USE OF THE SOFTWARE IS AT YOUR OWN RISK.
