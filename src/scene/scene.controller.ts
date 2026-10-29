import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { SceneService } from './scene.service.js';

type AuthUser = { id: string };

// Same pattern as LayoutController: the global guard checks sign-in, the service checks the role.
@Controller()
export class SceneController {
  constructor(private readonly scene: SceneService) {}

  /** GET /scene: public, read by the customer-facing 3D view. */
  @Public()
  @Get('scene')
  get() {
    return this.scene.get();
  }

  /** GET /admin/scene: same data, for the admin editor (signed in). */
  @Get('admin/scene')
  getForAdmin() {
    return this.scene.get();
  }

  /** PUT /admin/scene: save the layout. Body: { base_version, objects, floor, parts }. Owners and admins only. */
  @Put('admin/scene')
  save(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.scene.save(Number(user.id), body);
  }
}
