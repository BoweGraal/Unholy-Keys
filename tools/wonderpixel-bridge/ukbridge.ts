// The Unholy Keys bridge: WonderPixel opened inside the Unholy Keys art studio (art-studio.html, wpOpen) as
// wonderpixel/index.html?uk=1 in a frame on the same site. Off everywhere else.
//
//   us -> studio  {uk:"wp-ready"}                         when the editor is up
//   studio -> us  {uk:"wp-open", name, png: ArrayBuffer}  opens it as a tab (WonderPixel.tsx calls ukOpener)
//   us -> studio  {uk:"wp-publish", name, frames: Px[], durations, tags}   Export › Send to Unholy Keys
//   studio -> us  {uk:"wp-done", ok, msg}                 shown as a toast-like note
//
// Frames go over as plain {width, height, data: RGBA} (every frame flattened, visible layers), so the game reads
// them without decoding anything. Messages from any other window or site are ignored.
import { setPixelPublisher } from "../wonderland/publishhook";

type Opener = (name: string, bytes: Uint8Array) => void;
let opener: Opener | null = null;
const waiting: { name: string; bytes: Uint8Array }[] = [];

export const ukActive = (): boolean => {
  try {
    return window.parent !== window && new URLSearchParams(location.search).get("uk") === "1";
  } catch {
    return false;
  }
};

const toStudio = (m: unknown) => window.parent.postMessage(m, location.origin);

function note(text: string, bad: boolean) {
  const d = document.createElement("div");
  d.textContent = text;
  d.style.cssText = `position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;padding:10px 16px;border-radius:8px;font:600 14px system-ui,sans-serif;color:#fff;background:${bad ? "#b3261e" : "#2e7d32"};box-shadow:0 4px 16px #0008`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 3500);
}

/** WonderPixel.tsx registers how to open a picture as a tab; anything that came before it opens now. Returns the cleanup. */
export function ukOpener(fn: Opener): () => void {
  opener = fn;
  waiting.splice(0).forEach((w) => fn(w.name, w.bytes));
  return () => {
    if (opener === fn) opener = null;
  };
}

export function startUkBridge(): void {
  if (!ukActive()) return;
  setPixelPublisher(
    (doc) => toStudio({ uk: "wp-publish", name: doc.name, frames: doc.frames.map((f) => ({ width: f.width, height: f.height, data: f.data })), durations: doc.durations, tags: doc.tags }),
    { label: "Send to Unholy Keys", hint: "Back to the art studio (8 frames of 20×22 or one 160×22 strip for hair)" },
  );
  addEventListener("message", (e: MessageEvent) => {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    const m = (e.data ?? {}) as { uk?: string; name?: string; png?: ArrayBuffer; ok?: boolean; msg?: string };
    if (m.uk === "wp-open" && m.png instanceof ArrayBuffer) {
      const name = String(m.name || "unholy-keys.png").replace(/[\\/]/g, "_");
      const bytes = new Uint8Array(m.png);
      if (opener) opener(name, bytes);
      else waiting.push({ name, bytes });
    } else if (m.uk === "wp-done") note(String(m.msg ?? (m.ok ? "Sent" : "Not sent")), !m.ok);
  });
  toStudio({ uk: "wp-ready" });
}
