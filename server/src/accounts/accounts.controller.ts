import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service.js';
import type { SessionData } from '../auth/auth.types.js';
import { KickChannelRewardsService } from '../auth/kick-channel-rewards.service.js';
import {
  parseFirstReactionDrawListLimit,
  parseFirstReactionDrawListPage,
  parseFirstReactionDrawSortField,
  parseFirstReactionDrawSortOrder,
} from '../first-reaction/first-reaction-draw-list.js';
import { FirstReactionService } from '../first-reaction/first-reaction.service.js';
import { parseFirstReactionWidgetStyle } from '../first-reaction/first-reaction-widget-style.js';
import {
  parseGrowingJackpotRoundListLimit,
  parseGrowingJackpotRoundListPage,
  parseGrowingJackpotRoundSortField,
  parseGrowingJackpotRoundSortOrder,
} from '../growing-jackpot/growing-jackpot-round-list.js';
import { GrowingJackpotService } from '../growing-jackpot/growing-jackpot.service.js';
import { MediaInteractiveService } from '../media-interactive/media-interactive.service.js';

type CreateModeratorBody = {
  name?: string;
};

type CreateBonusBuyBody = {
  name?: string;
  start_balance?: string;
  currency_code?: string;
};

type PatchBonusBuyBody = {
  name?: string;
  start_balance?: string;
  currency_code?: string;
};

type CreateBonusBuySlotBody = {
  name?: string;
  provider_name?: string;
  purchase_amount?: string;
};

type PatchBonusBuySlotBody = {
  name?: string;
  provider_name?: string | null;
  purchase_amount?: string;
  win_amount?: string | null;
  status?: 'pending' | 'playing' | 'archived';
};

type PatchBonusBuyWidgetBody = {
  width?: number;
  height?: number;
  preset_id?: number | null;
};

type UpsertBonusBuyWidgetCustomPresetBody = {
  style_settings?: Record<string, unknown>;
};

type CreatePrizeSpinBody = {
  title?: string;
};

type PatchPrizeSpinBody = {
  title?: string;
};

type CreatePrizeSpinSectorBody = {
  label?: string;
  win_percent?: string | number;
  color?: string;
};

type PatchPrizeSpinSectorBody = {
  label?: string;
  win_percent?: string | number;
  color?: string | null;
};

type SpinPrizeSpinBody = {
  participant_nick?: string;
};

type PatchPrizeSpinWidgetBody = {
  width?: number;
  height?: number;
  equalSectorSlices?: boolean;
  showSectorWeightInWinner?: boolean;
};

type CreateChatRollBody = {
  title?: string;
};

type PatchChatRollBody = {
  presentation?: unknown;
  settings_version?: number;
  reset_settings?: boolean;
  title?: string;
  keyword?: string;
  widget_keyword_prefix?: string;
  combine_mode?: string;
  exclude_winner_after_roll?: boolean;
  is_accepting_participants?: boolean;
  reply_in_chat?: boolean;
  winner_response_enabled?: boolean;
  winner_response_seconds?: number;
  hide_people_counts?: boolean;
  show_winner_response_in_reveal?: boolean;
  role_settings?: unknown;
};

type PatchChatRollWidgetBody = {
  width?: number;
  height?: number;
};

type CreateFirstReactionBody = {
  title?: string;
};

type PatchFirstReactionBody = {
  title?: string;
  settings?: Record<string, unknown>;
};

type StartFirstReactionDrawBody = {
  keyword?: string;
};

type PatchFirstReactionDrawFulfillmentBody = {
  fulfillment_status?: 'pending' | 'fulfilled';
};

type PatchFirstReactionWidgetBody = {
  width?: number;
  height?: number;
  preset_id?: number;
};

type UpsertFirstReactionWidgetCustomPresetBody = {
  style_settings?: unknown;
};

type CreateGrowingJackpotBody = {
  title?: string;
};

type PatchGrowingJackpotBody = {
  title?: string;
  settings?: Record<string, unknown>;
};

type PatchGrowingJackpotWidgetBody = {
  width?: number;
  height?: number;
  style?: {
    prizeText?: string;
    prizeTextDim?: string;
    keywordText?: string;
    timerText?: string;
  };
};

@Controller('accounts')
export class AccountsController {
  constructor(
    private readonly authService: AuthService,
    private readonly firstReaction: FirstReactionService,
    private readonly growingJackpot: GrowingJackpotService,
    private readonly mediaInteractive: MediaInteractiveService,
    private readonly kickChannelRewards: KickChannelRewardsService,
  ) {}

  @Get(':accountId/live-sessions')
  async listLiveSessions(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const user = await this.authService.requireValidSessionUser((req.session as SessionData).user);
    return this.authService.listLiveSessions(accountId, user.id);
  }

  @Get(':accountId/kick/chat/:rollId')
  async getRollMessages(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('rollId', ParseIntPipe) rollId: number,
    @Query('sender') sender: string | undefined,
    @Req() req: Request,
  ) {
    const user = await this.authService.requireValidSessionUser(
      (req.session as SessionData).user,
    );
    return this.authService.getKickChat(accountId, user.id, rollId, sender);
  }

  @Get(':accountId/kick/chat')
  async getKickChat(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getKickChat(accountId, user.id);
  }

  @Get(':accountId/kick/channel')
  async getKickChannel(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getKickChannel(accountId, user.id);
  }

  @Get(':accountId/members')
  async listMembers(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('role') role: string | undefined,
    @Query('status') status: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Query('sortBy') sortBy: string | undefined,
    @Query('sortOrder') sortOrder: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getAccountMembers(
      accountId,
      user.id,
      role,
      status,
      page,
      limit,
      sortBy,
      sortOrder,
    );
  }

  @Post(':accountId/moderators')
  async createModerator(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreateModeratorBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    this.authService.requireAccountContext(user);

    const name = body.name ?? '';
    const result = await this.authService.createModerator(
      accountId,
      user.id,
      name,
    );

    return result;
  }

  @Get(':accountId/members/:memberUserId/invite-link')
  async getInviteLink(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('memberUserId', ParseIntPipe) memberUserId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.getModeratorInviteLink(
      accountId,
      user.id,
      memberUserId,
    );
  }

  @Get(':accountId/bonus-buys')
  async listBonusBuys(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('archived') archived: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.listBonusBuys(
      accountId,
      user.id,
      archived,
      page,
      limit,
    );
  }

  @Get(':accountId/bonus-buys/:bonusBuyId')
  async getBonusBuy(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getBonusBuy(accountId, user.id, bonusBuyId);
  }

  @Post(':accountId/bonus-buys')
  async createBonusBuy(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreateBonusBuyBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    const record = await this.authService.createBonusBuy(
      accountId,
      user.id,
      body.name ?? '',
      body.start_balance ?? '',
      body.currency_code ?? 'USD',
    );

    return record;
  }

  @Patch(':accountId/bonus-buys/:bonusBuyId')
  async patchBonusBuy(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Body() body: PatchBonusBuyBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.updateBonusBuy(
      accountId,
      user.id,
      bonusBuyId,
      body,
    );
  }

  @Get(':accountId/bonus-buy-widget')
  async getBonusBuyWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getBonusBuyWidget(accountId, user.id);
  }

  @Patch(':accountId/bonus-buy-widget')
  async patchBonusBuyWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: PatchBonusBuyWidgetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.patchBonusBuyWidget(accountId, user.id, body);
  }

  @Get(':accountId/bonus-buy-widget-presets')
  async listBonusBuyWidgetPresets(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.listBonusBuyWidgetPresets(accountId, user.id);
  }

  @Put(':accountId/bonus-buy-widget-presets/custom')
  async upsertBonusBuyWidgetCustomPreset(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: UpsertBonusBuyWidgetCustomPresetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.upsertBonusBuyWidgetCustomPreset(
      accountId,
      user.id,
      body,
    );
  }

  @Delete(':accountId/bonus-buy-widget-presets/custom')
  @HttpCode(204)
  async deleteBonusBuyWidgetCustomPreset(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.authService.deleteBonusBuyWidgetCustomPreset(accountId, user.id);
  }

  @Get(':accountId/bonus-buys/:bonusBuyId/slots')
  async listBonusBuySlots(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.listBonusBuySlots(accountId, user.id, bonusBuyId);
  }

  @Put(':accountId/bonus-buys/:bonusBuyId/slots/reorder')
  async reorderBonusBuySlots(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Body() body: { slot_ids?: number[] },
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.reorderBonusBuySlots(
      accountId,
      user.id,
      bonusBuyId,
      body.slot_ids ?? [],
    );
  }

  @Post(':accountId/bonus-buys/:bonusBuyId/slots')
  async createBonusBuySlot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Body() body: CreateBonusBuySlotBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.createBonusBuySlot(
      accountId,
      user.id,
      bonusBuyId,
      body.name ?? '',
      body.provider_name,
      body.purchase_amount ?? '',
    );
  }

  @Patch(':accountId/bonus-buys/:bonusBuyId/slots/:slotId')
  async patchBonusBuySlot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Param('slotId', ParseIntPipe) slotId: number,
    @Body() body: PatchBonusBuySlotBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.patchBonusBuySlot(
      accountId,
      user.id,
      bonusBuyId,
      slotId,
      body,
    );
  }

  @Delete(':accountId/bonus-buys/:bonusBuyId/slots/:slotId')
  @HttpCode(204)
  async archiveBonusBuySlot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Param('slotId', ParseIntPipe) slotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveBonusBuySlot(
      accountId,
      user.id,
      bonusBuyId,
      slotId,
    );
  }

  @Post(':accountId/bonus-buys/:bonusBuyId/go-live')
  async goLiveBonusBuy(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.goLiveBonusBuy(accountId, user.id, bonusBuyId);
  }

  @Post(':accountId/bonus-buys/:bonusBuyId/end')
  async endBonusBuy(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('bonusBuyId', ParseIntPipe) bonusBuyId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.endBonusBuy(accountId, user.id, bonusBuyId);
  }

  @Get(':accountId/prize-spins')
  async listPrizeSpins(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('archived') archived: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.listPrizeSpins(
      accountId,
      user.id,
      archived,
      page,
      limit,
    );
  }

  @Get(':accountId/prize-spins/:prizeSpinId')
  async getPrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getPrizeSpin(accountId, user.id, prizeSpinId);
  }

  @Post(':accountId/prize-spins')
  async createPrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreatePrizeSpinBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.createPrizeSpin(
      accountId,
      user.id,
      body.title ?? '',
    );
  }

  @Patch(':accountId/prize-spins/:prizeSpinId')
  async patchPrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Body() body: PatchPrizeSpinBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.patchPrizeSpin(
      accountId,
      user.id,
      prizeSpinId,
      body,
    );
  }

  @Delete(':accountId/prize-spins/:prizeSpinId')
  @HttpCode(204)
  async archivePrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archivePrizeSpin(accountId, user.id, prizeSpinId);
  }

  @Post(':accountId/prize-spins/:prizeSpinId/go-live')
  async goLivePrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.goLivePrizeSpin(accountId, user.id, prizeSpinId);
  }

  @Post(':accountId/prize-spins/:prizeSpinId/copy')
  @HttpCode(201)
  async copyPrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Body() body: CreatePrizeSpinBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.copyPrizeSpin(
      accountId,
      user.id,
      prizeSpinId,
      body.title ?? '',
    );
  }

  @Get(':accountId/prize-spins/:prizeSpinId/sectors')
  async listPrizeSpinSectors(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.listPrizeSpinSectors(
      accountId,
      user.id,
      prizeSpinId,
    );
  }

  @Post(':accountId/prize-spins/:prizeSpinId/sectors')
  async createPrizeSpinSector(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Body() body: CreatePrizeSpinSectorBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.createPrizeSpinSector(
      accountId,
      user.id,
      prizeSpinId,
      body.label ?? '',
      body.win_percent?.toString() ?? '',
      body.color,
    );
  }

  @Post(':accountId/prize-spins/:prizeSpinId/sectors/distribute-equally')
  async distributePrizeSpinSectorsEqually(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.distributePrizeSpinSectorsEqually(
      accountId,
      user.id,
      prizeSpinId,
    );
  }

  @Patch(':accountId/prize-spins/:prizeSpinId/sectors/:sectorId')
  async patchPrizeSpinSector(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Param('sectorId', ParseIntPipe) sectorId: number,
    @Body() body: PatchPrizeSpinSectorBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.patchPrizeSpinSector(
      accountId,
      user.id,
      prizeSpinId,
      sectorId,
      body,
    );
  }

  @Delete(':accountId/prize-spins/:prizeSpinId/sectors/:sectorId')
  @HttpCode(204)
  async archivePrizeSpinSector(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Param('sectorId', ParseIntPipe) sectorId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archivePrizeSpinSector(
      accountId,
      user.id,
      prizeSpinId,
      sectorId,
    );
  }

  @Get(':accountId/prize-spins/:prizeSpinId/wins')
  async listPrizeSpinWins(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.listPrizeSpinWins(accountId, user.id, prizeSpinId);
  }

  @Delete(':accountId/prize-spins/:prizeSpinId/wins')
  @HttpCode(204)
  async archiveAllPrizeSpinWins(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveAllPrizeSpinWins(
      accountId,
      user.id,
      prizeSpinId,
    );
  }

  @Delete(':accountId/prize-spins/:prizeSpinId/wins/:winId')
  @HttpCode(204)
  async archivePrizeSpinWin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Param('winId', ParseIntPipe) winId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archivePrizeSpinWin(
      accountId,
      user.id,
      prizeSpinId,
      winId,
    );
  }

  @Post(':accountId/prize-spins/:prizeSpinId/spin')
  async spinPrizeSpin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('prizeSpinId', ParseIntPipe) prizeSpinId: number,
    @Body() body: SpinPrizeSpinBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.spinPrizeSpin(
      accountId,
      user.id,
      prizeSpinId,
      body.participant_nick ?? '',
    );
  }

  @Get(':accountId/prize-spin-widget')
  async getPrizeSpinWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getPrizeSpinWidget(accountId, user.id);
  }

  @Patch(':accountId/prize-spin-widget')
  async patchPrizeSpinWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: PatchPrizeSpinWidgetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.patchPrizeSpinWidget(accountId, user.id, body);
  }

  @Get(':accountId/chat-rolls')
  async listChatRolls(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('archived') archived: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.listChatRolls(
      accountId,
      user.id,
      archived,
      page,
      limit,
    );
  }

  @Get(':accountId/chat-rolls/:chatRollId')
  async getChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getChatRoll(accountId, user.id, chatRollId);
  }

  @Post(':accountId/chat-rolls')
  async createChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreateChatRollBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.createChatRoll(
      accountId,
      user.id,
      body.title ?? '',
    );
  }

  @Patch(':accountId/chat-rolls/:chatRollId')
  async patchChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Body() body: PatchChatRollBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.patchChatRoll(
      accountId,
      user.id,
      chatRollId,
      body,
    );
  }

  @Delete(':accountId/chat-rolls/:chatRollId')
  @HttpCode(204)
  async archiveChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveChatRoll(accountId, user.id, chatRollId);
  }

  @Post(':accountId/chat-rolls/:chatRollId/go-live')
  async goLiveChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.goLiveChatRoll(accountId, user.id, chatRollId);
  }

  @Post(':accountId/chat-rolls/:chatRollId/deactivate')
  async deactivateChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.deactivateChatRoll(accountId, user.id, chatRollId);
  }

  @Get(':accountId/chat-rolls/:chatRollId/participants')
  async listChatRollParticipants(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.listChatRollParticipants(
      accountId,
      user.id,
      chatRollId,
    );
  }

  @Delete(':accountId/chat-rolls/:chatRollId/participants')
  @HttpCode(204)
  async archiveAllChatRollParticipants(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveAllChatRollParticipants(
      accountId,
      user.id,
      chatRollId,
    );
  }

  @Delete(':accountId/chat-rolls/:chatRollId/participants/:participantId')
  @HttpCode(204)
  async archiveChatRollParticipant(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Param('participantId', ParseIntPipe) participantId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveChatRollParticipant(
      accountId,
      user.id,
      chatRollId,
      participantId,
    );
  }

  @Get(':accountId/chat-rolls/:chatRollId/wins')
  async listChatRollWins(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.listChatRollWins(accountId, user.id, chatRollId);
  }

  @Delete(':accountId/chat-rolls/:chatRollId/wins')
  @HttpCode(204)
  async archiveAllChatRollWins(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveAllChatRollWins(
      accountId,
      user.id,
      chatRollId,
    );
  }

  @Delete(':accountId/chat-rolls/:chatRollId/wins/:winId')
  @HttpCode(204)
  async archiveChatRollWin(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Param('winId', ParseIntPipe) winId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.archiveChatRollWin(
      accountId,
      user.id,
      chatRollId,
      winId,
    );
  }

  @Post(':accountId/chat-rolls/:chatRollId/roll')
  async rollChatRoll(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('chatRollId', ParseIntPipe) chatRollId: number,
    @Req() req: Request,
    @Body() body?: { count?: number },
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    return this.authService.rollChatRoll(
      accountId,
      user.id,
      chatRollId,
      body?.count,
    );
  }

  @Get(':accountId/chat-roll-widget')
  async getChatRollWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.getChatRollWidget(accountId, user.id);
  }

  @Patch(':accountId/chat-roll-widget')
  async patchChatRollWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: PatchChatRollWidgetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.authService.patchChatRollWidget(accountId, user.id, body);
  }

  @Get(':accountId/first-reactions')
  async listFirstReactions(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('archived') archived: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const archivedFilter =
      archived === 'true' || archived === 'all' ? archived : 'false';
    const pageNum = Math.max(1, Number.parseInt(page ?? '1', 10) || 1);
    const limitNum = Math.min(
      50,
      Math.max(1, Number.parseInt(limit ?? '20', 10) || 20),
    );
    return this.firstReaction.listSessions(
      accountId,
      user.id,
      archivedFilter,
      pageNum,
      limitNum,
    );
  }

  @Get(':accountId/first-reactions/:firstReactionId')
  async getFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.getSession(accountId, user.id, firstReactionId);
  }

  @Post(':accountId/first-reactions')
  async createFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreateFirstReactionBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.createSession(
      accountId,
      user.id,
      body.title ?? '',
    );
  }

  @Patch(':accountId/first-reactions/:firstReactionId')
  async patchFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Body() body: PatchFirstReactionBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.patchSession(
      accountId,
      user.id,
      firstReactionId,
      body,
    );
  }

  @Delete(':accountId/first-reactions/:firstReactionId')
  @HttpCode(204)
  async archiveFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.firstReaction.archiveSession(
      accountId,
      user.id,
      firstReactionId,
    );
  }

  @Post(':accountId/first-reactions/:firstReactionId/go-live')
  async goLiveFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.goLive(accountId, user.id, firstReactionId);
  }

  @Post(':accountId/first-reactions/:firstReactionId/deactivate')
  async deactivateFirstReaction(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.deactivate(accountId, user.id, firstReactionId);
  }

  @Get(':accountId/first-reactions/:firstReactionId/draws')
  async listFirstReactionDraws(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Query('sortBy') sortBy: string | undefined,
    @Query('sortOrder') sortOrder: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.listDraws(
      accountId,
      user.id,
      firstReactionId,
      parseFirstReactionDrawListPage(page),
      parseFirstReactionDrawListLimit(limit),
      parseFirstReactionDrawSortField(sortBy),
      parseFirstReactionDrawSortOrder(sortOrder),
    );
  }

  @Post(':accountId/first-reactions/:firstReactionId/draws/start')
  async startFirstReactionDraw(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Body() body: StartFirstReactionDrawBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.startDraw(
      accountId,
      user.id,
      firstReactionId,
      body,
    );
  }

  @Post(':accountId/first-reactions/:firstReactionId/draws/:drawId/stop')
  async stopFirstReactionDraw(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Param('drawId', ParseIntPipe) drawId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.stopDraw(
      accountId,
      user.id,
      firstReactionId,
      drawId,
    );
  }

  @Delete(':accountId/first-reactions/:firstReactionId/draws')
  @HttpCode(204)
  async archiveAllFirstReactionDraws(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.firstReaction.archiveAllDraws(
      accountId,
      user.id,
      firstReactionId,
    );
  }

  @Delete(':accountId/first-reactions/:firstReactionId/draws/:drawId')
  @HttpCode(204)
  async archiveFirstReactionDraw(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Param('drawId', ParseIntPipe) drawId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.firstReaction.archiveDraw(
      accountId,
      user.id,
      firstReactionId,
      drawId,
    );
  }

  @Patch(':accountId/first-reactions/:firstReactionId/draws/:drawId/fulfillment')
  async patchFirstReactionDrawFulfillment(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('firstReactionId', ParseIntPipe) firstReactionId: number,
    @Param('drawId', ParseIntPipe) drawId: number,
    @Body() body: PatchFirstReactionDrawFulfillmentBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const status = body.fulfillment_status ?? 'fulfilled';
    return this.firstReaction.patchDrawFulfillment(
      accountId,
      user.id,
      firstReactionId,
      drawId,
      status,
    );
  }

  @Get(':accountId/first-reaction-widget')
  async getFirstReactionWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.getWidget(accountId, user.id);
  }

  @Patch(':accountId/first-reaction-widget')
  async patchFirstReactionWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: PatchFirstReactionWidgetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.patchWidget(accountId, user.id, {
      width: body.width,
      height: body.height,
      presetId: body.preset_id,
    });
  }

  @Get(':accountId/first-reaction-widget-presets')
  async listFirstReactionWidgetPresets(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.firstReaction.listWidgetPresets(accountId, user.id);
  }

  @Put(':accountId/first-reaction-widget-presets/custom')
  async upsertFirstReactionWidgetCustomPreset(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: UpsertFirstReactionWidgetCustomPresetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    if (body.style_settings === undefined) {
      throw new BadRequestException('Style settings are required');
    }
    return this.firstReaction.upsertWidgetCustomPreset(
      accountId,
      user.id,
      parseFirstReactionWidgetStyle(body.style_settings),
    );
  }

  @Get(':accountId/media-interactive/kick-rewards')
  async listMediaInteractiveKickRewards(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.kickChannelRewards.listRewardsForAccount(accountId, user.id);
  }

  @Get(':accountId/media-interactive/settings')
  async getMediaInteractiveSettings(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.mediaInteractive.getSettings(accountId, user.id);
  }

  @Patch(':accountId/media-interactive/settings')
  async patchMediaInteractiveSettings(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.mediaInteractive.patchSettings(accountId, user.id, {
      musicProvider: body.music_provider as 'youtube' | 'yandex' | undefined,
      youtubeFallback: body.youtube_fallback as boolean | undefined,
      volume: body.volume as number | undefined,
      showVideo: body.show_video as boolean | undefined,
      overlayWidth: body.overlay_width as number | undefined,
      overlayHeight: body.overlay_height as number | undefined,
      audioOverlayWidth: body.audio_overlay_width as number | undefined,
      backupCutover: body.backup_cutover as
        | 'immediate'
        | 'finish_current_track'
        | undefined,
      maxViewerTrackDurationSeconds: body.max_viewer_track_duration_seconds as
        | number
        | undefined,
      viewerPlaylistsEnabled: body.viewer_playlists_enabled as
        | boolean
        | undefined,
      maxPlaylistTracks: body.max_playlist_tracks as number | undefined,
      kickRewardIds: body.kick_reward_ids as string[] | undefined,
    });
  }

  @Get(':accountId/media-interactive/queue')
  async listYoutubeQueue(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('list') list: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const listKind = list === 'backup' ? 'backup' : 'queue';
    const items = await this.mediaInteractive.listItems(
      accountId,
      user.id,
      listKind,
    );
    const playback = await this.mediaInteractive.getPlaybackState(
      accountId,
      user.id,
    );
    return { items, playback };
  }

  @Post(':accountId/media-interactive/staff-enqueue')
  async staffEnqueueMedia(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: { url?: string; list_kind?: string },
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const items = await this.mediaInteractive.staffEnqueue(accountId, user.id, {
      url: body.url ?? '',
      listKind: body.list_kind === 'backup' ? 'backup' : 'queue',
    });
    return { items };
  }

  @Post(':accountId/media-interactive/items/:itemId/confirm')
  async confirmMediaOrder(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() body: { url?: string },
    @Req() req: Request,
  ) {
    const user = await this.authService.requireValidSessionUser((req.session as SessionData).user);
    return this.mediaInteractive.confirmTrack(accountId, user.id, itemId, body.url ?? '');
  }

  @Put(':accountId/media-interactive/reorder')
  async reorderYoutube(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: { list_kind?: string; ordered_ids?: number[] },
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const listKind = body.list_kind === 'backup' ? 'backup' : 'queue';
    const items = await this.mediaInteractive.reorderItems(
      accountId,
      user.id,
      listKind,
      body.ordered_ids ?? [],
    );
    return { items };
  }

  @Delete(':accountId/media-interactive/items/:itemId')
  @HttpCode(204)
  async removeYoutubeItem(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.mediaInteractive.removeItem(accountId, user.id, itemId);
  }

  @Post(':accountId/media-interactive/pause')
  async pauseYoutube(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: { paused?: boolean },
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.mediaInteractive.pause(accountId, user.id, Boolean(body.paused));
    return { ok: true };
  }

  @Post(':accountId/media-interactive/skip')
  async skipYoutube(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.mediaInteractive.skip(accountId, user.id);
    return { ok: true };
  }

  @Get(':accountId/media-interactive/burned-points')
  async getYoutubeBurnedPoints(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.mediaInteractive.getBurnedPoints(accountId, user.id);
  }

  @Get(':accountId/media-interactive/rejected-orders')
  async getYoutubeRejectedOrders(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.mediaInteractive.getRejectedOrders(accountId, user.id);
  }

  @Delete(':accountId/members/:memberUserId')
  async revokeMember(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('memberUserId', ParseIntPipe) memberUserId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);

    await this.authService.revokeModerator(accountId, user.id, memberUserId);
    return { ok: true };
  }

  @Get(':accountId/growing-jackpots')
  async listGrowingJackpots(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Query('archived') archived: string | undefined,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const archivedFilter =
      archived === 'true' || archived === 'all' ? archived : 'false';
    const pageNum = Math.max(1, Number.parseInt(page ?? '1', 10) || 1);
    const limitNum = Math.min(
      50,
      Math.max(1, Number.parseInt(limit ?? '20', 10) || 20),
    );
    return this.growingJackpot.listSessions(
      accountId,
      user.id,
      archivedFilter,
      pageNum,
      limitNum,
    );
  }

  @Get(':accountId/growing-jackpots/:growingJackpotId')
  async getGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.getSession(accountId, user.id, growingJackpotId);
  }

  @Post(':accountId/growing-jackpots')
  async createGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: CreateGrowingJackpotBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    const title = body.title?.trim() ?? 'Growing Jackpot';
    return this.growingJackpot.createSession(accountId, user.id, title);
  }

  @Patch(':accountId/growing-jackpots/:growingJackpotId')
  async patchGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Body() body: PatchGrowingJackpotBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.patchSession(
      accountId,
      user.id,
      growingJackpotId,
      body,
    );
  }

  @Delete(':accountId/growing-jackpots/:growingJackpotId')
  @HttpCode(204)
  async archiveGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.growingJackpot.archiveSession(
      accountId,
      user.id,
      growingJackpotId,
    );
  }

  @Post(':accountId/growing-jackpots/:growingJackpotId/go-live')
  async goLiveGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.goLive(accountId, user.id, growingJackpotId);
  }

  @Post(':accountId/growing-jackpots/:growingJackpotId/deactivate')
  async deactivateGrowingJackpot(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.deactivate(accountId, user.id, growingJackpotId);
  }

  @Get(':accountId/growing-jackpots/:growingJackpotId/rounds')
  async listGrowingJackpotRounds(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Query('page') page: string | undefined,
    @Query('limit') limit: string | undefined,
    @Query('sortBy') sortBy: string | undefined,
    @Query('sortOrder') sortOrder: string | undefined,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.listRounds(
      accountId,
      user.id,
      growingJackpotId,
      parseGrowingJackpotRoundListPage(page),
      parseGrowingJackpotRoundListLimit(limit),
      parseGrowingJackpotRoundSortField(sortBy),
      parseGrowingJackpotRoundSortOrder(sortOrder),
    );
  }

  @Post(':accountId/growing-jackpots/:growingJackpotId/rounds/start')
  async startGrowingJackpotRound(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.startRound(accountId, user.id, growingJackpotId);
  }

  @Post(':accountId/growing-jackpots/:growingJackpotId/rounds/:roundId/stop')
  async stopGrowingJackpotRound(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Param('roundId', ParseIntPipe) roundId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.stopRound(
      accountId,
      user.id,
      growingJackpotId,
      roundId,
    );
  }

  @Delete(':accountId/growing-jackpots/:growingJackpotId/rounds')
  @HttpCode(204)
  async archiveAllGrowingJackpotRounds(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.growingJackpot.archiveAllRounds(
      accountId,
      user.id,
      growingJackpotId,
    );
  }

  @Delete(':accountId/growing-jackpots/:growingJackpotId/rounds/:roundId')
  @HttpCode(204)
  async archiveGrowingJackpotRound(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Param('growingJackpotId', ParseIntPipe) growingJackpotId: number,
    @Param('roundId', ParseIntPipe) roundId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    await this.growingJackpot.archiveRound(
      accountId,
      user.id,
      growingJackpotId,
      roundId,
    );
  }

  @Get(':accountId/growing-jackpot-widget')
  async getGrowingJackpotWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.getWidget(accountId, user.id);
  }

  @Patch(':accountId/growing-jackpot-widget')
  async patchGrowingJackpotWidget(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() body: PatchGrowingJackpotWidgetBody,
    @Req() req: Request,
  ) {
    const session = req.session as SessionData;
    const user = await this.authService.requireValidSessionUser(session.user);
    return this.growingJackpot.patchWidget(accountId, user.id, body);
  }
}
