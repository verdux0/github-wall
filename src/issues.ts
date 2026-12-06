import { toPlainText, truncate } from './text';
import type { SortMode, WallComment } from './types';

/** The subset of a GitHub issue (REST) that the wall uses. */
export interface RawIssue {
  number: number;
  title: string;
  body?: string | null;
  state: string;
  created_at: string;
  pull_request?: unknown;
  user: { login: string; avatar_url: string; type?: string } | null;
  labels: Array<string | { name?: string }>;
  reactions?: { '+1'?: number } | null;
}

export interface FilterOptions {
  labelWall: string;
  labelShow: string;
  labelPin: string;
  sort: SortMode;
  max: number;
  maxChars: number;
}

const NO_RESPONSE = /^_?no response_?$/i;
const DEFAULT_TITLES = [/^💬\s*comentario para el muro$/i, /^💬\s*comment for the wall$/i];

function labelNames(issue: RawIssue): string[] {
  return issue.labels.map((l) => (typeof l === 'string' ? l : l.name ?? '')).map((n) => n.toLowerCase());
}

/**
 * Split an issue-form body into its "### Heading" sections.
 * Returns a map of lower-cased heading -> content.
 */
export function parseFormBody(body: string): Map<string, string> {
  const sections = new Map<string, string>();
  const parts = body.split(/^###\s+/m);
  for (const part of parts.slice(1)) {
    const nl = part.indexOf('\n');
    const heading = (nl === -1 ? part : part.slice(0, nl)).trim().toLowerCase();
    const content = nl === -1 ? '' : part.slice(nl + 1).trim();
    sections.set(heading, NO_RESPONSE.test(content.split('\n')[0]!.trim()) ? '' : content);
  }
  return sections;
}

/** The organisation field is one line: ignore anything appended below it (signatures, separators). */
function firstLine(content: string): string | null {
  const line = content.split('\n').map((l) => l.trim()).find((l) => l !== '') ?? '';
  if (!line || NO_RESPONSE.test(line) || /^-{3,}$/.test(line)) return null;
  return line.replace(/^@/, '').trim() || null;
}

/** Pull the message and the optional organisation out of an issue body. */
export function extractFields(body: string): { message: string; org: string | null } {
  const sections = parseFormBody(body);
  if (sections.size === 0) return { message: body, org: null };
  let message = '';
  let org: string | null = null;
  for (const [heading, content] of sections) {
    if (/organi[sz]a|en nombre|on behalf/.test(heading)) org = firstLine(content);
    else if (!message) message = content;
  }
  return { message, org };
}

/** Keep only approved, open, non-PR wall issues; sort; cap; clean their text. */
export function selectComments(issues: RawIssue[], o: FilterOptions): Array<Omit<WallComment, "avatar"> & { avatarUrl: string }> {
  const wall = o.labelWall.toLowerCase();
  const show = o.labelShow.toLowerCase();
  const pin = o.labelPin.toLowerCase();
  const chosen = issues.filter((i) => {
    if (i.pull_request || i.state !== 'open' || !i.user) return false;
    const names = labelNames(i);
    return names.includes(wall) && names.includes(show);
  });
  const mapped = chosen.map((i) => {
    const { message, org } = extractFields(i.body ?? '');
    const title = DEFAULT_TITLES.some((re) => re.test(i.title.trim())) ? '' : toPlainText(i.title);
    return {
      number: i.number,
      author: i.user!.login,
      avatarUrl: i.user!.avatar_url,
      title: truncate(title, 80),
      message: truncate(toPlainText(message), o.maxChars),
      org: org ? truncate(toPlainText(org), 40) : null,
      createdAt: i.created_at,
      reactions: i.reactions?.['+1'] ?? 0,
      pinned: labelNames(i).includes(pin),
    };
  });
  mapped.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (o.sort === 'top' && a.reactions !== b.reactions) return b.reactions - a.reactions;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
  return mapped.slice(0, o.max);
}
