import * as NodeAssert from "node:assert/strict";

import { describe, it } from "vite-plus/test";

import {
  DEFAULT_RESEARCH_DELEGATE_CYCLE_REPEAT_LIMIT,
  DEFAULT_RESEARCH_DELEGATE_INACTIVITY_TIMEOUT_MILLIS,
  DEFAULT_RESEARCH_DELEGATE_TIMEOUT_MILLIS,
  resolveResearchDelegateCycleRepeatLimit,
  resolveResearchDelegateInactivityTimeoutMillis,
  resolveResearchDelegateMcpTimeoutSeconds,
  resolveResearchDelegateTimeoutMillis,
} from "./researchDelegateTiming.ts";

describe("research delegate timing", () => {
  it("keeps the MCP caller alive beyond the default delegated-turn deadline", () => {
    NodeAssert.equal(resolveResearchDelegateTimeoutMillis({}), 7_200_000);
    NodeAssert.equal(resolveResearchDelegateMcpTimeoutSeconds({}), 7_260);
  });

  it("uses a sliding inactivity deadline and bounded cycle detector", () => {
    NodeAssert.equal(
      resolveResearchDelegateInactivityTimeoutMillis({}),
      DEFAULT_RESEARCH_DELEGATE_INACTIVITY_TIMEOUT_MILLIS,
    );
    NodeAssert.equal(
      resolveResearchDelegateCycleRepeatLimit({}),
      DEFAULT_RESEARCH_DELEGATE_CYCLE_REPEAT_LIMIT,
    );
    NodeAssert.equal(
      resolveResearchDelegateInactivityTimeoutMillis({
        T3_RESEARCH_DELEGATE_INACTIVITY_TIMEOUT_MS: "120001",
      }),
      120_001,
    );
    NodeAssert.equal(
      resolveResearchDelegateCycleRepeatLimit({
        T3_RESEARCH_DELEGATE_CYCLE_REPEAT_LIMIT: "8",
      }),
      8,
    );
  });

  it("derives the caller timeout from an operator deadline override", () => {
    const environment = { T3_RESEARCH_DELEGATE_TIMEOUT_MS: "600001" };

    NodeAssert.equal(resolveResearchDelegateTimeoutMillis(environment), 600_001);
    NodeAssert.equal(resolveResearchDelegateMcpTimeoutSeconds(environment), 661);
  });

  it("does not let invalid overrides remove the bounded default", () => {
    for (const value of ["", "0", "-1", "not-a-number"]) {
      NodeAssert.equal(
        resolveResearchDelegateTimeoutMillis({ T3_RESEARCH_DELEGATE_TIMEOUT_MS: value }),
        DEFAULT_RESEARCH_DELEGATE_TIMEOUT_MILLIS,
      );
      NodeAssert.equal(
        resolveResearchDelegateInactivityTimeoutMillis({
          T3_RESEARCH_DELEGATE_INACTIVITY_TIMEOUT_MS: value,
        }),
        DEFAULT_RESEARCH_DELEGATE_INACTIVITY_TIMEOUT_MILLIS,
      );
      NodeAssert.equal(
        resolveResearchDelegateCycleRepeatLimit({
          T3_RESEARCH_DELEGATE_CYCLE_REPEAT_LIMIT: value,
        }),
        DEFAULT_RESEARCH_DELEGATE_CYCLE_REPEAT_LIMIT,
      );
    }
  });
});
