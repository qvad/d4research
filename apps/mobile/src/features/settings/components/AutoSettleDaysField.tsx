import {
  MAX_SIDEBAR_AUTO_SETTLE_AFTER_DAYS,
  MIN_SIDEBAR_AUTO_SETTLE_AFTER_DAYS,
} from "@d4research/contracts";
<<<<<<< a40d32fdc0
=======
import type { ComponentProps } from "react";
import { NumberField } from "../../../components/ui/NumberField";
>>>>>>> 0bf265e2ba

export type AutoSettleDaysFieldProps = Pick<
  ComponentProps<typeof NumberField>,
  "value" | "onValueChange" | "disabled"
>;

export function AutoSettleDaysField(props: AutoSettleDaysFieldProps) {
  return (
    <NumberField
      {...props}
      min={MIN_SIDEBAR_AUTO_SETTLE_AFTER_DAYS}
      max={MAX_SIDEBAR_AUTO_SETTLE_AFTER_DAYS}
      label="Days before auto-settle"
      formatValue={(value) => `${value} ${value === 1 ? "day" : "days"}`}
    />
  );
}
