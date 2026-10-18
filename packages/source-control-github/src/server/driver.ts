import { SourceControlProviderKind } from "@d4research/contracts";
<<<<<<< a40d32fdc0
/**
 * The GitHub driver: repository operations and discovery through `gh` and git, and pull requests
 * through the GitHub REST and GraphQL APIs.
 *
 * @module source-control-github/server/driver
 */
=======
>>>>>>> 0bf265e2ba
import { defineSourceControlDriver } from "@d4research/source-control-core/server/driver";
import * as Effect from "effect/Effect";

import * as GitHubPullRequestProvider from "./GitHubPullRequestProvider.ts";
import * as GitHubSourceControlProvider from "./GitHubSourceControlProvider.ts";

export const driver = defineSourceControlDriver({
  kind: SourceControlProviderKind.make("github"),
  make: Effect.all({
    sourceControl: GitHubSourceControlProvider.make,
    discovery: GitHubSourceControlProvider.makeDiscovery,
    pullRequests: GitHubPullRequestProvider.make,
  }),
});
