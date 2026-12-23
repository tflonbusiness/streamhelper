import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { DatabaseService } from '../database/database.service.js';
import { KickChannelService } from './kick-channel.service.js';
import { KickEventsService } from '../kick-chat/kick-events.service.js';
import { KickOAuthService } from './kick-oauth.service.js';
import { activeTrialSubscriptionFixture } from '../subscriptions/account-subscription-fixtures.js';

describe('AuthService', () => {
  let service: AuthService;
  let hasActiveCredentials: ReturnType<typeof vi.fn>;
  let findUserById: ReturnType<typeof vi.fn>;
  let getPrimaryMembership: ReturnType<typeof vi.fn>;
  let revokeModeratorPermanently: ReturnType<typeof vi.fn>;
  let getPrimaryKickChannel: ReturnType<typeof vi.fn>;
  let database: DatabaseService;

  beforeEach(async () => {
    hasActiveCredentials = vi.fn();
    findUserById = vi.fn();
    getPrimaryMembership = vi.fn();
    revokeModeratorPermanently = vi.fn();
    getPrimaryKickChannel = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: DatabaseService,
          useValue: {
            hasActiveCredentials,
            findUserById,
            getPrimaryMembership,
            getPrimaryKickChannel,
            listRecentKickMessages: vi.fn(),
            accountHasSubscriptionAccess: vi.fn(),
            provisionOwnerFromKick: vi.fn(),
            findCredentialByProvider: vi.fn(),
            findAccessLinkUserIdByToken: vi.fn(),
            createModeratorWithAccessLink: vi.fn(),
            revokeModeratorPermanently,
            listAccountMembers: vi.fn(),
            hasActiveMembership: vi.fn(),
          },
        },
        {
          provide: KickOAuthService,
          useValue: {
            exchangeCodeForProfile: vi.fn(),
          },
        },
        {
          provide: KickChannelService,
          useValue: {
            getChannelForAccount: vi.fn(),
          },
        },
        {
          provide: KickEventsService,
          useValue: {
            subscribeToChatMessages: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);
    database = module.get(DatabaseService);
  });

  it('only reads chat for a member’s linked Kick channel', async () => {
    vi.mocked(database.hasActiveMembership).mockResolvedValue(true);
    vi.mocked(database.accountHasSubscriptionAccess).mockResolvedValue(true);
    getPrimaryKickChannel.mockResolvedValue({ channelId: '44', channelSlug: 'test' });
    vi.mocked(database.listRecentKickMessages).mockResolvedValue([]);
    await expect(service.getKickChat(10, 1)).resolves.toEqual({
      slug: 'test', isMock: false, messages: [],
    });
    expect(getPrimaryKickChannel).toHaveBeenCalledWith(10);
    expect(database.listRecentKickMessages).toHaveBeenCalledWith('44');
  });

  it('denies access to another account’s chat before reading messages', async () => {
    vi.mocked(database.hasActiveMembership).mockResolvedValue(false);
    await expect(service.getKickChat(10, 2)).rejects.toThrow(ForbiddenException);
    expect(database.listRecentKickMessages).not.toHaveBeenCalled();
  });

  it('establishSessionForUserId returns user with account context', async () => {
    hasActiveCredentials.mockResolvedValue(true);
    findUserById.mockResolvedValue({ id: 1, name: 'demo_streamer' });
    const subscription = activeTrialSubscriptionFixture({
      endsAt: '2030-01-01T00:00:00.000Z',
    });
    getPrimaryMembership.mockResolvedValue({
      accountId: 10,
      ucid: '550e8400-e29b-41d4-a716-446655440000',
      name: 'demo_streamer',
      role: 'owner',
      subscriptionPlan: 'free',
      subscription,
    });
    getPrimaryKickChannel.mockResolvedValue({
      channelId: 'channel-mock',
      channelSlug: 'kick_user_mock',
    });

    await expect(service.establishSessionForUserId(1)).resolves.toEqual({
      id: 1,
      name: 'demo_streamer',
      accountId: 10,
      accountUcid: '550e8400-e29b-41d4-a716-446655440000',
      accountName: 'demo_streamer',
      role: 'owner',
      subscriptionPlan: 'free',
      subscription,
      channelSlug: 'kick_user_mock',
    });
  });

  it('establishSessionForUserId rejects revoked credentials', async () => {
    hasActiveCredentials.mockResolvedValue(false);

    await expect(service.establishSessionForUserId(1)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('revokeModerator rejects non-owner callers', async () => {
    revokeModeratorPermanently.mockRejectedValue(new Error('FORBIDDEN'));

    await expect(service.revokeModerator(10, 3, 99)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });
});
