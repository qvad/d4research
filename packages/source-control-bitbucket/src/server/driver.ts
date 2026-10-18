import { SourceControlProviderKind } from "@d4research/contracts";
<<<<<<< a40d32fdc0
/**
 * The Bitbucket Cloud driver: repository operations, discovery, and pull requests through the
 * Bitbucket REST API.
 *
 * @module source-control-bitbucket/server/driver
 */
=======
>>>>>>> 0bf265e2ba
import { defineSourceControlDriver } from "@d4research/source-control-core/server/driver";
import * as Effect from "effect/Effect";

import * as BitbucketPullRequestProvider from "./BitbucketPullRequestProvider.ts";
import * as BitbucketSourceControlProvider from "./BitbucketSourceControlProvider.ts";

export const driver = defineSourceControlDriver({
  kind: SourceControlProviderKind.make("bitbucket"),
  make: Effect.all({
    sourceControl: BitbucketSourceControlProvider.make,
    discovery: BitbucketSourceControlProvider.makeDiscovery,
    pullRequests: BitbucketPullRequestProvider.make,
  }),
});
