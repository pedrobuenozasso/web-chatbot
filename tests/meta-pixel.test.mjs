import assert from "node:assert/strict";
import test from "node:test";
import { createCommercialLeadTracker, trackMetaPixelEvent } from "../app/lib/meta-pixel.ts";
import { detectUiLanguage } from "../app/lib/ui-i18n.ts";

test("as sete URLs de campanha determinam o idioma do chatbot", () => {
  const campaignLanguages = { "pt-BR": "pt-BR", "pt-PT": "pt-PT", it: "it", em: "en", de: "de", fr: "fr", es: "es" };
  for (const [forcedLanguage, expected] of Object.entries(campaignLanguages)) {
    assert.equal(detectUiLanguage({ forcedLanguage, languages: ["pt-BR"] }), expected, forcedLanguage);
  }
  assert.equal(detectUiLanguage({ forcedLanguage: "en", languages: ["pt-BR"] }), "en");
});

test("os dois destinos registram Lead e cliques repetidos na triagem contam uma vez", (t) => {
  const calls = [];
  globalThis.window = { fbq: (...args) => calls.push(args) };
  t.after(() => { delete globalThis.window; });

  const track = createCommercialLeadTracker();
  trackMetaPixelEvent("Contact", { content_name: "Chatbot conversation started" });
  assert.deepEqual(calls.map(([, event]) => event), ["Contact"]);

  track("whatsapp", "first-triage");
  track("whatsapp", "first-triage");
  track("meeting", "first-triage");
  track("meeting", "second-triage");
  track("whatsapp", "second-triage");

  assert.deepEqual(calls.slice(1), [
    ["track", "Lead", { content_name: "Chatbot WhatsApp sales handoff", destination: "whatsapp" }],
    ["track", "Lead", { content_name: "Chatbot meeting click", destination: "meeting" }],
  ]);
});

test("um clique sem Pixel disponível permite o próximo e deduplica sem protocolo", (t) => {
  globalThis.window = {};
  t.after(() => { delete globalThis.window; });

  const track = createCommercialLeadTracker();
  track("meeting");
  const calls = [];
  globalThis.window.fbq = (...args) => calls.push(args);
  track("meeting");
  track("whatsapp", null);
  assert.deepEqual(calls, [["track", "Lead", { content_name: "Chatbot meeting click", destination: "meeting" }]]);
});
