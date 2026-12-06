import { describe, expect, test } from 'bun:test';
import { removeToastNotice } from './src/removeToastNotice';

type Notice = { id: string; title: string };

const formerAppFilter = (notices: Notice[], toastId: string) =>
  notices.filter((notice) => notice.id !== toastId);

describe('removeToastNotice', () => {
  test('matches the former filter behavior and removes every matching id', () => {
    const cases: Array<[Notice[], string]> = [
      [[], 'missing'],
      [[{ id: 'a', title: 'first' }], 'missing'],
      [
        [
          { id: 'a', title: 'first' },
          { id: 'b', title: 'middle' },
          { id: 'a', title: 'duplicate id' },
          { id: 'c', title: 'last' },
        ],
        'a',
      ],
      [[{ id: 'a', title: 'first' }, { id: 'b', title: 'second' }], 'b'],
    ];

    for (const [notices, toastId] of cases) {
      expect(removeToastNotice(notices, toastId)).toEqual(formerAppFilter(notices, toastId));
    }
  });

  test('returns a new ordered list without mutating the prior toast state', () => {
    const current: Notice[] = [
      { id: 'first', title: 'first' },
      { id: 'dismissed', title: 'dismissed' },
      { id: 'last', title: 'last' },
    ];
    const next = removeToastNotice(current, 'dismissed');

    expect(next).toEqual([
      { id: 'first', title: 'first' },
      { id: 'last', title: 'last' },
    ]);
    expect(next).not.toBe(current);
    expect(current).toEqual([
      { id: 'first', title: 'first' },
      { id: 'dismissed', title: 'dismissed' },
      { id: 'last', title: 'last' },
    ]);
  });
});
