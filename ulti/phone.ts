export const AU_MOBILE_PATTERN = /^04[0-9]{8}$/;

/** Turns "+61 412 345 678", "0061412345678" or "0412-345-678" into "0412345678". */
export const normalizeAuMobile = (input: string): string =>
  input.replace(/[^0-9]/g, "").replace(/^(?:0061|61)0?(?=4)/, "0");
