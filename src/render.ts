import type { RenderOptions, WallComment } from './types';
import { renderList } from './templates/list';
import { renderCards } from './templates/cards';
import { renderBubbles } from './templates/bubbles';
import { renderCompact } from './templates/compact';

export const templateNames = ['list', 'cards', 'bubbles', 'compact'] as const;

export function render(comments: WallComment[], options: RenderOptions): string {
  switch (options.template) {
    case 'cards':
      return renderCards(comments, options);
    case 'bubbles':
      return renderBubbles(comments, options);
    case 'compact':
      return renderCompact(comments, options);
    case 'list':
    default:
      return renderList(comments, options);
  }
}
