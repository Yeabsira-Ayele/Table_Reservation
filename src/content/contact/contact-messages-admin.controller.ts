import { Body, Controller, Get, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../content-utils.js';
import { UpdateContactMessageStatusDto } from '../dto/contact-message.dto.js';
import { ContactMessagesService } from './contact-messages.service.js';

@Controller('admin/contact-messages')
export class ContactMessagesAdminController {
  constructor(private readonly messages: ContactMessagesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.messages.list(Number(user.id));
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateContactMessageStatusDto,
  ) {
    return this.messages.updateStatus(Number(user.id), id, dto.status);
  }
}
