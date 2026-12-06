import type { RawIssue } from '../src/issues';

let n = 0;
export function issue(p: Partial<RawIssue> & { login?: string; message?: string; org?: string; labels?: RawIssue['labels'] } = {}): RawIssue {
  n++;
  const message = p.message ?? `Comentario número ${n}`;
  const body = p.body ?? `### Tu mensaje\n\n${message}\n\n### Firmo en nombre de (organización)\n\n${p.org ?? '_No response_'}`;
  return {
    number: p.number ?? n,
    title: p.title ?? `Título ${n}`,
    body,
    state: p.state ?? 'open',
    created_at: p.created_at ?? new Date(Date.UTC(2026, 10, n % 28 + 1)).toISOString(),
    pull_request: p.pull_request,
    user: p.user === undefined ? { login: p.login ?? `user${n}`, avatar_url: `https://avatars.githubusercontent.com/u/${n}?v=4` } : p.user,
    labels: p.labels ?? ['muro', 'aprobado'],
    reactions: p.reactions ?? { '+1': 0 },
  };
}

export const sample: RawIssue[] = [
  issue({ login: 'octocat', title: 'Gran trabajo con circuitek', message: 'Me encantan tus proyectos, sobre todo cómo documentas cada repo. ¡Sigue así! 🚀', created_at: '2026-12-01T10:00:00Z' }),
  issue({ login: 'acme-hr', title: 'Buen compañero', message: 'Trabajamos juntos en un proyecto y siempre entregó a tiempo, con código limpio y tests. Lo recomendamos sin dudas.', org: 'AcmeCorp', created_at: '2026-11-28T10:00:00Z' }),
  issue({ login: 'dev-maria', title: '', message: 'Gracias por ayudarme con el deploy de Laravel 🙌', created_at: '2026-11-20T10:00:00Z' }),
  issue({ login: 'un-usuario-con-un-nombre-muy-largo', title: 'Un título bastante largo para comprobar que se recorta bien sin salirse de la tarjeta', message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit.', created_at: '2026-11-15T10:00:00Z' }),
  issue({ login: 'tester', title: '<script>alert(1)</script>', message: 'Ataque & prueba <b>negrita</b> "comillas" \'simples\'', created_at: '2026-11-10T10:00:00Z' }),
];
