import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { CreateContactMessageDto } from '../dto/contact-message.dto.js';
import { ContactMessagesService } from './contact-messages.service.js';

@Controller('contact-messages')
export class ContactMessagesController {
  constructor(private readonly messages: ContactMessagesService) {}

  @Public()
  @Post()
  create(@Body() dto: CreateContactMessageDto) {
    return this.messages.create(dto);
  }
}
