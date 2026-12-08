type MetaPixelEvent = "Contact" | "Lead";
type MetaPixelParameters = Record<string, string>;

declare global {
  interface Window {
    fbq?: (...arguments_: unknown[]) => void;
  }
}

export function trackMetaPixelEvent(eventName: MetaPixelEvent, parameters: MetaPixelParameters) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return false;
  window.fbq("track", eventName, parameters);
  return true;
}

export function createCommercialLeadTracker() {
  const trackedTriages = new Set<string | null>();

  return (destination: "whatsapp" | "meeting", protocol?: string | null) => {
    const triage = protocol || null;
    if (trackedTriages.has(triage)) return;

    const tracked = trackMetaPixelEvent("Lead", {
      content_name: destination === "whatsapp" ? "Chatbot WhatsApp sales handoff" : "Chatbot meeting click",
      destination,
    });
    if (tracked) trackedTriages.add(triage);
  };
}
