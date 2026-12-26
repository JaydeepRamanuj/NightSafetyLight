export const cleanPhone = (raw = "") => {
  const digits = raw.replace(/[^\d]/g, "");
  return raw.trim().startsWith("+") ? `+${digits}` : digits;
};

// iOS and Android disagree on the separator before the message body.
export const smsUrl = (phone, body, platform) =>
  `sms:${cleanPhone(phone)}${platform === "ios" ? "&" : "?"}body=${encodeURIComponent(body)}`;

export const telUrl = (phone) => `tel:${cleanPhone(phone)}`;

export const locationMessage = ({ urgent, coords }) => {
  const opening = urgent ? "I need help. Please call me now." : "Walking alone at night, so sharing where I am.";
  if (!coords) return `${opening} (My phone couldn't get a location.)`;
  const { latitude, longitude, accuracy } = coords;
  const near = accuracy ? ` (within about ${Math.max(1, Math.round(accuracy))} m)` : "";
  return `${opening} https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}${near}`;
};

// nightsafety://cross, nightsafety://sos, nightsafety://call
export const actionFromUrl = (url) => {
  const action = /^nightsafety:\/\/\/?(cross|sos|call)\b/i.exec(url ?? "")?.[1];
  return action ? action.toLowerCase() : null;
};
