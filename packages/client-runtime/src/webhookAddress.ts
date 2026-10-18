import type { ScheduledTaskWebhookEndpoint } from "@d4research/contracts";
import { isLocalLoopbackHost } from "@d4research/shared/hostClassification";

<<<<<<< a40d32fdc0
/**
 * Where a sender can call a webhook task, as a client shows it. A supplied
 * URL takes precedence; otherwise the path is resolved against the address
 * this client uses to reach the environment.
 */
=======
>>>>>>> 0bf265e2ba
export interface WebhookAddress {
  readonly address: string;
  readonly copyable: boolean;
<<<<<<< a40d32fdc0
  /** One line on who can reach `address`; null for a server-supplied URL. */
=======
>>>>>>> 0bf265e2ba
  readonly note: string | null;
}

export function webhookAddress(
  endpoint: ScheduledTaskWebhookEndpoint,
  httpBaseUrl: string | null,
): WebhookAddress {
  if (endpoint.url !== null) {
    return { address: endpoint.url, copyable: true, note: null };
  }
  if (httpBaseUrl === null) {
    return {
      address: endpoint.path,
      copyable: false,
      note: "Connect to this environment to resolve its webhook address.",
    };
  }
  const url = new URL(endpoint.path, httpBaseUrl);
  return {
    address: url.href,
    copyable: true,
    note: isLocalLoopbackHost(url.hostname)
      ? "Only this computer can call this address. Use a reachable HTTPS proxy for cloud services."
      : "Works wherever this environment's address is reachable, for example over Tailscale or your own proxy.",
  };
}
