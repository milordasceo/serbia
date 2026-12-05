export type CountryId = "rs";
export type PackId = "serbia";
export type StageId = "before" | "arrival" | "residence" | "life";
export type PersonRole = "you" | "group" | "child";
export type ViewerId = "you" | "guest";
export type Household = "solo" | "couple" | "child";
/** home = still before the flight. there = already in Serbia. */
export type Place = "home" | "there";
export type VnzhStatus =
  | "collecting"
  | "booked"
  | "submitted"
  | "waiting"
  | "granted"
  | "card";

export const COUNTRY_ID: CountryId = "rs";
export const PACK_ID: PackId = "serbia";
export const VIEWERS: ViewerId[] = ["you"];
export const HOUSEHOLDS: Household[] = ["solo", "couple", "child"];
export type CityId = "belgrade" | "novi-sad" | "other";
export type VnzhBasis = "ip" | "family" | "other";

export const VNZH_FLOW: VnzhStatus[] = [
  "collecting",
  "booked",
  "submitted",
  "waiting",
  "granted",
  "card",
];
export const VNZH_BASIS: VnzhBasis[] = ["ip", "family", "other"];
export const CITIES: CityId[] = ["belgrade", "novi-sad", "other"];
