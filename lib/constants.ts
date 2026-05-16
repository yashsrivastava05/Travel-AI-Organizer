import { Status } from "./db";

export const statusLabels: Record<Status, string> = {
  need_to_buy: "Need to Buy",
  missing_essentials: "Missing Essentials",
  already_have: "Already Have",
  packed: "Packed",
  optional: "Optional",
};
