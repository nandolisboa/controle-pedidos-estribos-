import { describe, expect, it } from 'bun:test';
import { appendToastNotice } from './src/appendToastNotice';

type Notice = { id: string; title: string; body: string };

// Compatibility oracle: the previous inline App.pushNotice update.
function legacyAppend(previous: Notice[], notice: Notice): Notice[] {
  return [...previous.slice(-2), notice];
}

const notice = (id: string): Notice => ({ id, title: `Notice ${id}`, body: `Body ${id}` });

describe('appendToastNotice', () => {
  it('preserves the previous inline queue behavior on synthetic notices', () => {
    const cases: Notice[][] = [
      [],
      [notice('a')],
      [notice('a'), notice('b')],
      [notice('a'), notice('b'), notice('c')],
      [notice('a'), notice('b'), notice('c'), notice('d')],
    ];

    for (const previous of cases) {
      const incoming = notice('new');
      expect(appendToastNotice(previous, incoming)).toEqual(legacyAppend(previous, incoming));
    }
  });

  it('keeps only the two previous newest notices before appending', () => {
    const result = appendToastNotice([notice('old'), notice('older'), notice('newer')], notice('incoming'));
    expect(result.map((entry) => entry.id)).toEqual(['older', 'newer', 'incoming']);
  });

  it('does not mutate the previous queue', () => {
    const previous = [notice('first'), notice('second'), notice('third')];
    const before = [...previous];

    appendToastNotice(previous, notice('incoming'));

    expect(previous).toEqual(before);
  });
});
