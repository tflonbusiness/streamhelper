import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { CHAT_ROLL_WIDGET_KEYWORD_PREFIX_DEFAULT } from './../src/chat-roll/chat-roll-widget.constants.js';
import { DEFAULT_CHAT_ROLL_ROLE_SETTINGS } from './../src/chat-roll/chat-roll-utils.js';
import { DatabaseService } from './../src/database/database.service.js';
import {
  activeTrialSubscriptionFixture,
  subscriptionDatabaseMocks,
} from '../src/subscriptions/account-subscription-fixtures.js';

describe('Chat roll create (e2e)', () => {
  let app: INestApplication<App>;
  let previousMockEnv: string | undefined;
  const membership = {
    accountId: 10,
    name: 'demo_streamer',
    role: 'owner' as const,
    subscriptionPlan: 'free',
    ucid: '550e8400-e29b-41d4-a716-446655440000',
    subscription: activeTrialSubscriptionFixture(),
  };
  let previous: Record<string, unknown> | undefined;
  let preferences: Record<string, unknown> | undefined;
  let hasLive: boolean;

  beforeEach(async () => {
    previousMockEnv = process.env.KICK_OAUTH_MOCK;
    process.env.KICK_OAUTH_MOCK = 'true';
    previous = undefined;
    preferences = undefined;
    hasLive = false;

    // Exercise the real create transaction and row mapping, mocking only SQL I/O.
    const database = new DatabaseService();
    const client = {
      release() {},
      async query(sql: string, params: unknown[] = []) {
        if (sql.includes('SELECT EXISTS')) {
          return { rows: [{ has_live: hasLive }] };
        }
        if (sql.includes('FROM chat_roll_preferences')) {
          expect(params).toEqual([10, 1]);
          return { rows: preferences ? [{ settings: preferences }] : [] };
        }
        if (sql.includes('FROM chat_roll')) {
          expect(params).toEqual([10]);
          expect(sql).toMatch(
            /WHERE account_id = \$1\s+ORDER BY created_at DESC, id DESC\s+LIMIT 1/,
          );
          return { rows: previous ? [previous] : [] };
        }
        const insert = sql.match(/INSERT INTO chat_roll\s*\(([^)]+)\)/);
        if (!insert) return { rows: [] };

        const columns = insert[1].split(',').map((column) => column.trim());
        const row = Object.fromEntries(
          columns.map((column, i) => [column, params[i]]),
        );
        return {
          rows: [
            {
              id: 2,
              created_at: new Date(),
              created_by_name: membership.name,
              is_accepting_participants: true,
              ...row,
              role_settings: JSON.parse(row.role_settings as string),
              presentation: JSON.parse(row.presentation as string),
            },
          ],
        };
      },
    };
    Object.assign(database, { pool: { connect: async () => client } });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        onModuleInit: async () => undefined,
        onModuleDestroy: async () => undefined,
        hasActiveCredentials: async () => true,
        findUserById: async (userId: number) =>
          userId === 1 ? { id: 1, name: 'demo_streamer' } : null,
        provisionOwnerFromKick: async () => ({ userId: 1, membership }),
        findCredentialByProvider: async () => ({ userId: 1, isActive: true }),
        getPrimaryKickChannel: async () => ({ channelSlug: membership.name }),
        getPrimaryMembership: async (userId: number) =>
          userId === 1 ? membership : null,
        hasActiveMembership: async (accountId: number, userId: number) =>
          accountId === 10 && userId === 1,
        createChatRoll: database.createChatRoll.bind(database),
        rollChatRoll: async (
          accountId: number,
          rollId: number,
          userId: number,
          count: number,
        ) => {
          expect([accountId, rollId, userId]).toEqual([10, 2, 1]);
          return Array.from({ length: count }, (_, index) => ({
            id: index + 1,
            chatRollId: rollId,
            participantId: index + 20,
            displayName: 'viewer' + index,
            createdAt: new Date(),
          }));
        },
        ...subscriptionDatabaseMocks,
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.use(
      session({
        secret: 'test-secret',
        resave: false,
        saveUninitialized: false,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (previousMockEnv === undefined) {
      delete process.env.KICK_OAUTH_MOCK;
    } else {
      process.env.KICK_OAUTH_MOCK = previousMockEnv;
    }
  });

  async function loginOwner(agent: request.SuperAgentTest) {
    await agent
      .get('/auth/oauth/kick/callback?code=mock-kick-code')
      .expect(302)
      .expect('Location', /\/dashboard$/);
  }

  it('supports single and batch draws and rejects out-of-range counts', async () => {
    const agent = request.agent(app.getHttpServer());
    await loginOwner(agent);
    const path = '/accounts/10/chat-rolls/2/roll';
    await agent
      .post(path)
      .expect(201)
      .expect(({ body }) => expect(body.displayName).toBe('viewer0'));
    await agent
      .post(path)
      .send({ count: 3 })
      .expect(201)
      .expect(({ body }) => expect(body.wins).toHaveLength(3));
    for (const count of [0, 2.7, '4', 101])
      await agent.post(path).send({ count }).expect(400);
  });

  it('creates the first session as live', async () => {
    const agent = request.agent(app.getHttpServer());
    await loginOwner(agent);

    await agent
      .post('/accounts/10/chat-rolls')
      .send({ title: 'Friday roll' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.status).toBe('live');
        expect(body.title).toBe('Friday roll');
        expect(body.keyword).toBe('!roll');
        expect(body.widgetKeywordPrefix).toBe(
          CHAT_ROLL_WIDGET_KEYWORD_PREFIX_DEFAULT,
        );
        expect(body.winnerResponseSeconds).toBe(25);
        expect(body.hidePeopleCounts).toBe(false);
        expect(body.roleSettings).toEqual(DEFAULT_CHAT_ROLL_ROLE_SETTINGS);
      });
  });

  it('prefers the caller’s settings over a newer session and keeps the new draw independent', async () => {
    previous = { keyword: '!other' };
    const presentation = {
      sound: false,
      animate: false,
      filter: 'vip',
      compact: true,
      columns: [29, 39],
      chatVisible: false,
      split: 43,
    };
    preferences = {
      keyword: '!my',
      presentation,
      is_accepting_participants: false,
      hide_people_counts: true,
      winner_response_seconds: 55,
    };
    const agent = request.agent(app.getHttpServer());
    await loginOwner(agent);
    const { body } = await agent
      .post('/accounts/10/chat-rolls')
      .send({ title: 'New draw' })
      .expect(201);
    expect(body).toMatchObject({
      title: 'New draw',
      status: 'live',
      keyword: '!my',
      isAcceptingParticipants: false,
      hidePeopleCounts: true,
      winnerResponseSeconds: 55,
      presentation,
      settingsVersion: 0,
    });
  });

  it('creates off_air when another session is already live', async () => {
    hasLive = true;
    const agent = request.agent(app.getHttpServer());
    await loginOwner(agent);

    await agent
      .post('/accounts/10/chat-rolls')
      .send({ title: 'Second roll' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.status).toBe('off_air');
        expect(body.title).toBe('Second roll');
      });
  });

  it('copies saved settings without copying the previous draw state', async () => {
    const roleSettings = {
      ...DEFAULT_CHAT_ROLL_ROLE_SETTINGS,
      vip: { enabled: true, weight: 3.7 },
      viewer: { enabled: false, weight: 0.5 },
    };
    previous = {
      keyword: '!join',
      widget_keyword_prefix: 'Code',
      combine_mode: 'sum',
      exclude_winner_after_roll: false,
      reply_in_chat: true,
      winner_response_enabled: false,
      winner_response_seconds: 87,
      show_winner_response_in_reveal: false,
      hide_people_counts: true,
      role_settings: roleSettings,
      is_accepting_participants: false,
      status: 'archived',
    };

    const agent = request.agent(app.getHttpServer());
    await loginOwner(agent);
    const { body } = await agent
      .post('/accounts/10/chat-rolls')
      .send({ title: 'Next draw' })
      .expect(201);

    expect(body).toMatchObject({
      title: 'Next draw',
      status: 'live',
      isAcceptingParticipants: false,
      keyword: '!join',
      widgetKeywordPrefix: 'Code',
      combineMode: 'sum',
      excludeWinnerAfterRoll: false,
      replyInChat: true,
      winnerResponseEnabled: false,
      winnerResponseSeconds: 87,
      showWinnerResponseInReveal: false,
      hidePeopleCounts: true,
      roleSettings,
    });
  });
});
