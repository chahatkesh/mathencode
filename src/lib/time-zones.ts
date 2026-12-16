export function isKnownTimeZone(value: string) {
  const zone = value.trim();
  if (!zone || zone.length > 80) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone }).format();
    return true;
  } catch {
    return false;
  }
}

export function browserTimeZone() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return zone && isKnownTimeZone(zone) ? zone : "";
  } catch {
    return "";
  }
}

export function timeZoneOptions() {
  const intl = Intl as typeof Intl & {
    supportedValuesOf?: (key: "timeZone") => string[];
  };
  const zones =
    typeof intl.supportedValuesOf === "function"
      ? intl.supportedValuesOf("timeZone")
      : ["UTC"];
  return zones.filter((zone) => isKnownTimeZone(zone));
}
