/** Download an avatar and return it as a data: URI, or null on failure. */
export async function fetchAvatar(url: string, size = 80, timeoutMs = 10_000): Promise<string | null> {
  try {
    const u = new URL(url);
    u.searchParams.set('s', String(size));
    const res = await fetch(u, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    const type = (res.headers.get('content-type') ?? 'image/png').split(';')[0]!.trim();
    if (!type.startsWith('image/')) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 200_000) return null;
    return `data:${type};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}
