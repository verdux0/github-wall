export type TemplateName = 'list' | 'cards' | 'bubbles' | 'compact';
export type SortMode = 'recent' | 'top';
export type Lang = 'es' | 'en';

export interface Theme {
  bg: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
}

/** A wall comment, already filtered and ready to draw. */
export interface WallComment {
  number: number;
  author: string;
  /** data: URI with the avatar embedded, or null to draw an initial instead. */
  avatar: string | null;
  title: string;
  message: string;
  org: string | null;
  createdAt: string;
  reactions: number;
  pinned: boolean;
}

export interface RenderOptions {
  owner: string;
  template: TemplateName;
  theme: Theme;
  width: number;
  title: string;
  hideBorder: boolean;
  hideAvatars: boolean;
  hideTitle: boolean;
  lang: Lang;
}
