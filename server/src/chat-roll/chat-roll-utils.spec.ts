import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CHAT_ROLL_ROLE_SETTINGS,
  canJoinChatRollWithRoles,
  pickChatRollWinners,
} from './chat-roll-utils.js';

describe('canJoinChatRollWithRoles', () => {
  it('allows when user has an enabled role', () => {
    expect(
      canJoinChatRollWithRoles(['viewer'], DEFAULT_CHAT_ROLL_ROLE_SETTINGS),
    ).toBe(true);
    expect(
      canJoinChatRollWithRoles(
        ['paid_subscriber'],
        DEFAULT_CHAT_ROLL_ROLE_SETTINGS,
      ),
    ).toBe(false);
  });

  it('rejects when user roles are all disabled in session', () => {
    const roles = {
      ...DEFAULT_CHAT_ROLL_ROLE_SETTINGS,
      viewer: { enabled: false, weight: 1 },
      paid_subscriber: { enabled: false, weight: 2 },
    };
    expect(canJoinChatRollWithRoles(['viewer'], roles)).toBe(false);
    expect(canJoinChatRollWithRoles(['moderator'], roles)).toBe(false);
  });

  it('rejects unknown role ids with no enabled match', () => {
    const roles = {
      ...DEFAULT_CHAT_ROLL_ROLE_SETTINGS,
      viewer: { enabled: false, weight: 1 },
    };
    expect(canJoinChatRollWithRoles(['unknown_badge'], roles)).toBe(false);
  });
});

describe('pickChatRollWinners', () => {
  const roles = DEFAULT_CHAT_ROLL_ROLE_SETTINGS;
  const entrants = [
    { id: 1, roleIds: ['viewer'] },
    { id: 2, roleIds: ['vip'] },
    { id: 3, roleIds: ['viewer'] },
  ];
  it('uses each eligible participant at most once and skips zero weight roles', () => {
    const winners = pickChatRollWinners(entrants, roles, 'highest', 2);
    expect(winners.map((p) => p.id).sort()).toEqual([1, 3]);
    expect(entrants).toHaveLength(3);
  });
  it('rejects a partial result when positive weights run out', () => {
    expect(() => pickChatRollWinners(entrants, roles, 'sum', 3)).toThrow(
      'NO_ELIGIBLE_PARTICIPANTS',
    );
  });
  it.each([0, 1.5, 101])('rejects invalid group size %s', (count) => {
    expect(() =>
      pickChatRollWinners(entrants, roles, 'highest', count),
    ).toThrow('INVALID_WINNER_COUNT');
  });
});
