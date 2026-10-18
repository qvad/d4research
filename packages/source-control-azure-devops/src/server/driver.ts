import { SourceControlProviderKind } from "@d4research/contracts";
<<<<<<< a40d32fdc0
/**
 * The Azure DevOps driver: repository operations, discovery, and pull requests through `az`.
 *
 * @module source-control-azure-devops/server/driver
 */
=======
>>>>>>> 0bf265e2ba
import { defineSourceControlDriver } from "@d4research/source-control-core/server/driver";
import * as Effect from "effect/Effect";

import * as AzureDevOpsPullRequestProvider from "./AzureDevOpsPullRequestProvider.ts";
import * as AzureDevOpsSourceControlProvider from "./AzureDevOpsSourceControlProvider.ts";

export const driver = defineSourceControlDriver({
  kind: SourceControlProviderKind.make("azure-devops"),
  make: Effect.all({
    sourceControl: AzureDevOpsSourceControlProvider.make,
    discovery: Effect.succeed(AzureDevOpsSourceControlProvider.discovery),
    pullRequests: AzureDevOpsPullRequestProvider.make,
  }),
});
