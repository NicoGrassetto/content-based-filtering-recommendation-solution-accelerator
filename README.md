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
`infra/main.bicep` provisions the hybrid search / vector index service, container
image registry, and a shared Microsoft Foundry account with Content Understanding
model deployments. Dashed components and connections show the proposed design,
not working integrations. Search indexes, Content Understanding custom analyzers,
and the recommendation pipeline still need implementation.

<h2>
  <img src=".github/assets/get-started.png" alt="" width="28" height="28" align="left">
  Get started
</h2>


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

For example, to deploy the full infrastructure with an explicitly named registry
(this also deploys Search, Foundry, and the Content Understanding models):

```bash
az deployment group create \
  --resource-group <resource-group-name> \
  --template-file infra/main.bicep \
  --parameters containerRegistryName=<globally-unique-registry-name>
```

Outputs expose `containerRegistryId`, `containerRegistryName`, and
`containerRegistryLoginServer`. Use the login server hostname when tagging images.
Assign **AcrPull** to application managed identities and **AcrPush** to image
publishers, scoped to the registry. The registry module creates no registry role
assignments, container images, or Container Apps integrations.

Setting `containerRegistryPublicNetworkAccess=Disabled` blocks public image access.
Private image access requires the **Premium** tier plus a separately provisioned
private endpoint and DNS; this template does not provision private networking.
To deploy only the registry without the billable Search service, deploy
`infra/modules/container-registry.bicep` directly with its required `name` parameter.

### Azure Content Understanding infrastructure

Content Understanding is a capability of a **Microsoft Foundry** resource, not a
separate ARM resource. Resource definitions stay in the service modules:
`infra/modules/foundry.bicep` creates the shared account, and
`infra/modules/content-understanding.bicep` adds model deployments and optional
Content Understanding role assignments to that account. `infra/main.bicep`
orchestrates both, alongside the existing Search and Registry modules.

| Resource or setting | Deployment configuration |
| --- | --- |
| Shared Foundry account | `Microsoft.CognitiveServices/accounts`, kind `AIServices`, tier `S0`, Sweden Central |
| Foundry identity | System-assigned identity; no outbound role assignments |
| Completion model | `gpt-5.2`, version `2025-12-11`, deployment `cu-gpt-5-2`, `Standard`, 10 capacity units |
| Embedding model | `text-embedding-3-large`, version `1`, deployment `cu-text-embedding-3-large`, `DataZoneStandard`, 10 capacity units |
| Model lifecycle | Upgrade only when the current version expires (`OnceCurrentVersionExpired`) |
| Throughput | Fixed quota allocations; dynamic throttling disabled, no spillover deployment |
| Content filters | Microsoft's default policy (`Microsoft.Default`) on the completion deployment |
| Authentication | Microsoft Entra ID only; API-key authentication disabled |
| Networking | Public HTTPS endpoint, all IPs allowed, no VNet rules or network bypass; outbound access unrestricted |
| Encryption | Microsoft-managed keys |
| Monitoring | Built-in platform metrics only; no diagnostic settings |
| Caller permissions | Optional account-scoped Content Understanding Reader/Contributor assignments; no assignments by default |

The account enables project management for future use, but **no Foundry project**
is created. No custom analyzers, resource-level model defaults, setup scripts,
customer-owned storage, private endpoints, VNets, DNS zones, Key Vault, Log Analytics,
Application Insights, budget alerts, resource locks, PTU reservations, or application
integrations are added. Existing Search and Registry settings are unchanged.

#### Data residency and retention

The default account stores Content Understanding data at rest in Sweden Central.
GPT-5.2 uses **Standard** processing within the Swedish Azure geography: the regional
availability table lists this combination, but does not list GPT-5.2 for Sweden
Central Data Zone Standard. Embeddings use **EU Data Zone Standard**. Neither model
uses global processing or a global spillover deployment. The Microsoft-defined EU
data zone follows the Azure EU Data Boundary and can include EFTA locations; it is
not restricted to EU member states alone.

Future analyze requests must use these deployments to preserve this boundary;
request-level overrides pointing to other deployments can change it. Standalone
`prebuilt-read` and `prebuilt-layout` requests also have a `processingLocation`
option; future callers must select `dataZone` or `geography`, not `global`.
These templates do not enforce application request behavior.

Content Understanding retains input documents, intermediate representations, and
results in secure service-managed storage for **up to 24 hours**, then deletes them.
Applications can use the Delete Result API for earlier deletion. These templates
do not implement that deletion or a customer document-retention policy. Foundry
model abuse-monitoring terms also apply; disabling diagnostic settings does not
disable Microsoft's service-side monitoring.

#### Parameters, access, and outputs

The main template exposes `foundryAccountName`, `foundryCustomSubDomainName`,
`foundryLocation`, and the shared `tags` parameter. Account/subdomain names default
to `ai-<stable resource-group suffix>`. Use a valid globally unique subdomain for
Entra authentication. `foundryLocation` is independent of the existing `location`
parameter, so changing it does not move Search or Registry. The supported parameter
choices are `swedencentral` and `westeurope`; **verify the selected model versions,
deployment types, and quota before changing region or deploying**. Region support
for Content Understanding does not guarantee model availability or quota.

Model names and deployment types are fixed to the agreed configuration. Deployment
names, versions, and capacity units are configurable through:

| Main parameter | Default |
| --- | --- |
| `contentUnderstandingCompletionDeploymentName` | `cu-gpt-5-2` |
| `contentUnderstandingCompletionModelVersion` | `2025-12-11` |
| `contentUnderstandingCompletionCapacity` | `10` |
| `contentUnderstandingEmbeddingDeploymentName` | `cu-text-embedding-3-large` |
| `contentUnderstandingEmbeddingModelVersion` | `1` |
| `contentUnderstandingEmbeddingCapacity` | `10` |

Use distinct completion and embedding deployment names. Model versions are pinned
initially, but expiry-triggered upgrades can change extraction behavior. Review the
model retirement schedule and evaluate extraction quality when upgrading.

`contentUnderstandingReaders` and `contentUnderstandingContributors` accept arrays
of objects with `principalId` (the Entra **object ID**, not an application/client ID)
and `principalType` (`User`, `Group`, or `ServicePrincipal`). Managed identities use
`ServicePrincipal`. For example, a deployment parameter value is:

```json
{
  "contentUnderstandingReaders": {
    "value": [
      {
        "principalId": "<application-managed-identity-object-id>",
        "principalType": "ServicePrincipal"
      }
    ]
  }
}
```

Reader permits analysis and reading/listing analyzers. Contributor additionally
permits analyzer creation and updates, but not deletion, role management, or key
listing. Assign each principal once per role list. Empty lists grant nobody access:
the account's own managed identity does not authorize application callers.
Deployers need resource/model deployment permissions and, when supplying role
assignments, `Microsoft.Authorization/roleAssignments/write` at the relevant scope.
Role assignments can take time to propagate.

Outputs expose `foundryAccountId`, `foundryAccountName`, `foundryEndpoint`,
`foundryPrincipalId`, both Content Understanding deployment IDs, and
`contentUnderstandingModelDeployments`. No credentials are output.

#### Request-level model configuration

**Resource defaults are deliberately left unconfigured.** Future callers must pass
the `contentUnderstandingModelDeployments` output as the `modelDeployments` property
of each analyze request. With the default deployment names, that property is:

```json
{
  "modelDeployments": {
    "gpt-5.2": "cu-gpt-5-2",
    "text-embedding-3-large": "cu-text-embedding-3-large",
    "prebuilt-analyzer-completion": "cu-gpt-5-2",
    "prebuilt-analyzer-completion-mini": "cu-gpt-5-2",
    "prebuilt-analyzer-embedding": "cu-text-embedding-3-large"
  }
}
```

Both completion aliases share one deployment; no separate mini model is created.
Check the target analyzer's `supportedModels` before selecting it. For custom CV
and job extraction, field schemas and analyzers still need to be defined and
created through the data-plane API. Use **GA API version `2025-11-01`** for those
future requests. Bicep uses the separate ARM API version `2025-06-01`.

#### Deployment and costs

To deploy only Foundry and its models without Search or Registry, run the two
modules in order against the same resource group:

```powershell
az deployment group create `
  --resource-group <resource-group-name> `
  --template-file infra\modules\foundry.bicep `
  --parameters name=<globally-unique-foundry-name> location=swedencentral

az deployment group create `
  --resource-group <resource-group-name> `
  --template-file infra\modules\content-understanding.bicep `
  --parameters foundryAccountName=<globally-unique-foundry-name>
```

The second module references an existing account; it does not change that account's
authentication, encryption, or networking. To provision the full solution, use
`infra\main.bicep` instead. The resource group must already exist. These commands
create Azure resources when explicitly run; no deployment is performed by editing
the templates.

Model capacity allocates quota, not a monthly spending limit or reserved throughput.
TPM/RPM conversion is model-specific: verify it and available subscription quota
using Azure's live model metadata. Insufficient quota or unsupported combinations
must be resolved before deployment; there is no automatic global fallback.
Pay-as-you-go analysis can incur Content Understanding page/contextualization
charges and separate completion/embedding token charges. The main template also
deploys the existing billable Search and Registry services. No budget or spending
cap is configured.
ARM deployments are not transactional: a model deployment failure can leave other
successfully created resources in place and billable.

Documentation used for these choices:
[resource creation](https://learn.microsoft.com/azure/ai-services/content-understanding/how-to/create-multi-service-resource),
[models and mappings](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/models-deployments),
[region availability](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability),
[deployment types](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types),
[security and roles](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/secure-communications),
[data privacy and retention](https://learn.microsoft.com/azure/foundry/responsible-ai/content-understanding/data-privacy),
and [pricing](https://learn.microsoft.com/azure/ai-services/content-understanding/pricing-explainer).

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
