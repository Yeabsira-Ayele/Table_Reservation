import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SceneService } from './scene.service.js';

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
}
