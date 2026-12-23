import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { MediaInteractiveService } from './media-interactive.service.js';

@Controller('media-interactive')
export class MediaInteractiveController {
  constructor(private readonly mediaInteractive: MediaInteractiveService) {}

  @Get('widget/:ucid')
  async getPublicWidget(@Param('ucid') ucid: string, @Headers('x-streamhelper-overlay') client?: string) {
    return this.mediaInteractive.getPublicWidgetByUcid(ucid,
      client === 'obs' || client === 'preview' ? client : undefined);
  }

  @Post('widget/:ucid/unavailable')
  async unavailable(@Param('ucid') ucid: string, @Body() body: { itemId: number }) {
    return this.mediaInteractive.recoverYandexPlayback(ucid, body?.itemId);
  }

  @Post('widget/:ucid/complete')
  async completeCurrent(
    @Param('ucid') ucid: string,
    @Body() body: { itemId: number; failed?: boolean; provider?: 'yandex' | 'youtube' },
  ) {
    return this.mediaInteractive.completePlaybackByUcid(ucid, body?.itemId, body?.failed === true, body?.provider);
  }
}
