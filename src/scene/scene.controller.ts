import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { SceneService } from './scene.service.js';

type AuthUser = { id: string };

@Controller()
export class SceneController {
  constructor(private readonly scene: SceneService) {}

  @Public()
  @Get('scene')
  get() {
    return this.scene.get();
  }

  @Get('admin/scene')
  getForAdmin() {
    return this.scene.get();
  }

  @Put('admin/scene')
  save(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.scene.save(Number(user.id), body);
  }
}