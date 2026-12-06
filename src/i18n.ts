import type { Lang } from './types';

const strings = {
  es: {
    title: (user: string) => `Muro de ${user}`,
    empty: 'Aún no hay comentarios. ¡Sé el primero!',
    count: (n: number) => (n === 1 ? '1 comentario' : `${n} comentarios`),
    onBehalf: 'en nombre de',
  },
  en: {
    title: (user: string) => `${user}'s wall`,
    empty: 'No comments yet. Be the first!',
    count: (n: number) => (n === 1 ? '1 comment' : `${n} comments`),
    onBehalf: 'on behalf of',
  },
} as const;

export function t(lang: Lang) {
  return strings[lang] ?? strings.es;
}

export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}
