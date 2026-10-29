import { Module } from '@nestjs/common';
import { SceneController } from './scene.controller.js';
import { SceneService } from './scene.service.js';

// PrismaModule is global in most Nest apps; if yours is not, add it to `imports` here.
@Module({ controllers: [SceneController], providers: [SceneService] })
export class SceneModule {}
