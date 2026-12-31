// Reads an invite. How it is written: rust/crates/vamos-core/src/invite.rs in the app.

/** { kind: "contact", from } or { kind: "channel", title, from }, or null if it is damaged. */
export function read(code) {
  // The app writes at most 31 keys and two names.
  if (!/^[A-Za-z0-9_-]{40,8000}$/.test(code)) return null;
  try {
    const raw = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    return parse(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

function parse(bytes) {
  let at = 0;
  const take = (count) => {
    if (at + count > bytes.length) throw new Error("cut");
    return bytes.subarray(at, (at += count));
  };
  const text = () => {
    let size = 0, shift = 0, byte;
    do {
      if (shift > 14) throw new Error("too long");
      byte = take(1)[0];
      size |= (byte & 0x7f) << shift;
      shift += 7;
    } while (byte & 0x80);
    return new TextDecoder(size & 1 ? "utf-8" : "windows-1251", { fatal: true }).decode(take(size >> 1));
  };
  const person = (devices) => {
    if (!devices) throw new Error("nobody");
    take(32 * devices);
    return text();
  };
  const isEnd = () => at === bytes.length || (at === bytes.length - 1 && bytes[at] === 0);

  const head = take(1)[0];
  const [channel, pass, textId, devices] = [head & 0x80, head & 0x40, head & 0x20, head & 0x1f];
  if (!channel) {
    if (pass || textId) return null;
    const from = person(devices);
    return isEnd() ? { kind: "contact", from } : null;
  }
  if (textId) text(); else take(16);
  if (pass) take(6);
  const title = text();
  const from = person(devices);
  while (!isEnd()) person(take(1)[0]);
  return { kind: "channel", title, from };
}
