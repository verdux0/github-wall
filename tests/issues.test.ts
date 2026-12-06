import { describe, expect, it } from 'vitest';
import { extractFields, selectComments } from '../src/issues';
import { issue } from './fixtures';

const opts = { labelWall: 'muro', labelShow: 'aprobado', labelPin: 'destacado', sort: 'recent' as const, max: 5, maxChars: 280 };

describe('extractFields', () => {
  it('reads the message and organisation from an issue form', () => {
    expect(extractFields('### Tu mensaje\n\nHola\n\n### Firmo en nombre de (organización)\n\n@AcmeCorp')).toEqual({ message: 'Hola', org: 'AcmeCorp' });
  });
  it('treats _No response_ as empty', () => {
    expect(extractFields('### Tu mensaje\n\nHola\n\n### Firmo en nombre de (organización)\n\n_No response_').org).toBeNull();
  });
  it('falls back to the whole body when it is not a form', () => {
    expect(extractFields('texto libre')).toEqual({ message: 'texto libre', org: null });
  });
});

describe('selectComments', () => {
  it('only keeps open, approved wall issues that are not PRs', () => {
    const out = selectComments(
      [
        issue({ number: 1 }),
        issue({ number: 2, labels: ['muro'] }),
        issue({ number: 3, state: 'closed' }),
        issue({ number: 4, pull_request: {} }),
        issue({ number: 5, labels: ['aprobado'] }),
        issue({ number: 6, user: null }),
        issue({ number: 7, labels: [{ name: 'Muro' }, { name: 'APROBADO' }] }),
      ],
      opts,
    );
    expect(out.map((c) => c.number).sort()).toEqual([1, 7]);
  });
  it('respects max and sorts newest first, pinned on top', () => {
    const issues = Array.from({ length: 12 }, (_, i) => issue({ number: 100 + i, created_at: new Date(Date.UTC(2026, 0, i + 1)).toISOString() }));
    issues[0]!.labels = ['muro', 'aprobado', 'destacado'];
    const out = selectComments(issues, opts);
    expect(out).toHaveLength(5);
    expect(out[0]!.number).toBe(100);
    expect(out.slice(1).map((c) => c.number)).toEqual([111, 110, 109, 108]);
  });
  it('sorts by thumbs-up when sort=top', () => {
    const out = selectComments(
      [issue({ number: 1, reactions: { '+1': 1 } }), issue({ number: 2, reactions: { '+1': 9 } }), issue({ number: 3, reactions: { '+1': 4 } })],
      { ...opts, sort: 'top' },
    );
    expect(out.map((c) => c.number)).toEqual([2, 3, 1]);
  });
  it('cleans and caps the message', () => {
    const [c] = selectComments([issue({ message: '**hola** ' + 'a'.repeat(400) })], opts);
    expect(c!.message.startsWith('hola a')).toBe(true);
    expect(Array.from(c!.message).length).toBe(280);
  });
  it('hides the default form title', () => {
    const [c] = selectComments([issue({ title: '💬 Comentario para el muro' })], opts);
    expect(c!.title).toBe('');
  });
});
