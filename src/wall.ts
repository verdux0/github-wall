import { fetchAvatar } from './avatars';
import type { Config } from './config';
import { t } from './i18n';
import { selectComments, type RawIssue } from './issues';
import { render } from './render';
import { resolveTheme } from './themes';
import type { WallComment } from './types';

export interface BuildDeps {
  avatar: (url: string) => Promise<string | null>;
}

/** Pure-ish core: issues + config -> SVG string. Network only through deps.avatar. */
export async function buildWall(issues: RawIssue[], owner: string, cfg: Config, deps: BuildDeps = { avatar: fetchAvatar }): Promise<{ svg: string; count: number }> {
  const selected = selectComments(issues, cfg);
  const needAvatars = !cfg.hideAvatars || cfg.template === 'compact';
  const comments: WallComment[] = await Promise.all(
    selected.map(async ({ avatarUrl, ...c }) => ({ ...c, avatar: needAvatars ? await deps.avatar(avatarUrl) : null })),
  );
  const svg = render(comments, {
    owner,
    template: cfg.template,
    theme: resolveTheme(cfg.theme, cfg.colors),
    width: cfg.width,
    title: cfg.title ?? t(cfg.lang).title(owner),
    hideBorder: cfg.hideBorder,
    hideAvatars: cfg.hideAvatars,
    hideTitle: cfg.hideTitle,
    lang: cfg.lang,
  });
  return { svg, count: comments.length };
}
