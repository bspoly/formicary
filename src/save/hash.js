// A content hash of the world, for determinism checks and save checksums. It walks the plain-data
// tree in a fixed order. `cache` and functions are skipped: they are derived, not state.

const SKIP_KEYS = new Set(['cache', 'tripLog', 'dirty']);

function mix(h, v) {
  h = Math.imul(h ^ v, 16777619);
  return h ^ (h >>> 15);
}

function hashBytes(h, bytes) {
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619);
  return h ^ (h >>> 13);
}

function hashValue(h, v) {
  if (v === null || v === undefined) return mix(h, 7);
  switch (typeof v) {
    case 'number': {
      const buf = new Float64Array(1);
      buf[0] = v;
      return hashBytes(h, new Uint8Array(buf.buffer));
    }
    case 'boolean':
      return mix(h, v ? 11 : 13);
    case 'string': {
      for (let i = 0; i < v.length; i++) h = mix(h, v.charCodeAt(i));
      return h;
    }
    case 'function':
      return h;
    default:
      break;
  }
  if (ArrayBuffer.isView(v))
    return hashBytes(h, new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
  if (Array.isArray(v)) {
    h = mix(h, v.length);
    for (const item of v) h = hashValue(h, item);
    return h;
  }
  const keys = Object.keys(v).sort();
  for (const k of keys) {
    // A key holding undefined and a missing key are the same state.
    if (SKIP_KEYS.has(k) || v[k] === undefined) continue;
    for (let i = 0; i < k.length; i++) h = mix(h, k.charCodeAt(i));
    h = hashValue(h, v[k]);
  }
  return h;
}

/** Returns an unsigned 32-bit hash of the world's state. */
export function hashWorld(world) {
  return hashValue(0x811c9dc5, world) >>> 0;
}
