export type CountryId = "rs";
export type PackId = "serbia";
export type StageId = "before" | "arrival" | "residence" | "life";
export type PersonRole = "dad" | "lena" | "ivan" | "family" | "pair";
export type ViewerId = "dad" | "lena" | "ivan" | "guest";
export type VnzhStatus =
  | "collecting"
  | "booked"
  | "submitted"
  | "waiting"
  | "granted"
  | "card";

export const COUNTRY_ID: CountryId = "rs";
export const PACK_ID: PackId = "serbia";
export const VIEWERS: ViewerId[] = ["dad", "lena", "ivan"];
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
