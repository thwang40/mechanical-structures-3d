// Shared by the app and scripts/export-tts-manifest.mjs so MP3 text == spoken text.
export const mechText = (m, lang) => [m.name[lang] + ".", m.summary[lang], ...m.facts.map((f) => f[lang])].join(" ");
export const partText = (p, lang) => [p.name[lang] + ".", p.fn[lang], ...p.facts.map((f) => f[lang])].join(" ");
export const stepText = (s, lang) => s.title[lang] + ". " + s.text[lang];
