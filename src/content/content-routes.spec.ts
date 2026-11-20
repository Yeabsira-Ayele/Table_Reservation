import 'reflect-metadata';
import { AdminController } from '../admin/admin.controller.js';
import { AuthController } from '../auth/auth.controller.js';
import { HealthController } from '../health.controller.js';
import { LayoutController } from '../layout/layout.controller.js';
import { ReservationsController } from '../reservations/reservations.controller.js';
import { SceneController } from '../scene/scene.controller.js';
import { TablesController } from '../tables/tables.controller.js';
import { ChefsController } from './chefs/chefs.controller.js';
import { FoodController } from './food/food.controller.js';
import { HoursController } from './hours/hours.controller.js';
import { ProfileController } from './profile/profile.controller.js';
import { PublicContentController } from './public/public-content.controller.js';
import { TestimonialsController } from './testimonials/testimonials.controller.js';
import { UploadsController } from './uploads/uploads.controller.js';
import { ContactMessagesAdminController } from './contact/contact-messages-admin.controller.js';
import { ContactMessagesController } from './contact/contact-messages.controller.js';

const VERBS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'ALL', 'OPTIONS', 'HEAD'];
type Route = { key: string; handler: Function; method: string; path: string };

function routesOf(ctrl: Function): Route[] {
  const base = String(Reflect.getMetadata('path', ctrl) ?? '').replace(/^\/|\/$/g, '');
  return Object.getOwnPropertyNames(ctrl.prototype)
    .filter((n) => n !== 'constructor')
    .map((n) => ctrl.prototype[n] as Function)
    .filter((h) => Reflect.getMetadata('method', h) !== undefined)
    .map((h) => {
      const verb = VERBS[Reflect.getMetadata('method', h)] ?? String(Reflect.getMetadata('method', h));
      const sub = String(Reflect.getMetadata('path', h) ?? '').replace(/^\/|\/$/g, '');
      const path = '/' + [base, sub].filter(Boolean).join('/');
      return { key: `${verb} ${path}`, handler: h, method: verb, path };
    });
}

const isPublic = (h: Function, ctrl: Function) =>
  (Reflect.getMetadata('authentication:route', h)?.public ??
    Reflect.getMetadata('authentication:route', ctrl)?.public) === true;

const ADMIN_CONTROLLERS = [UploadsController, FoodController, ProfileController, HoursController, ChefsController, TestimonialsController, ContactMessagesAdminController];

describe('content routes', () => {
  it('every admin content route requires sign-in (none is @Public)', () => {
    for (const c of ADMIN_CONTROLLERS) {
      const routes = routesOf(c);
      expect(routes.length).toBeGreaterThan(0);
      for (const r of routes) {
        expect(r.path.startsWith('/admin/'), r.key).toBe(true);
        expect(isPublic(r.handler, c), r.key).toBe(false);
      }
    }
  });

  it('exposes exactly the requested admin endpoints', () => {
    const got = ADMIN_CONTROLLERS.flatMap(routesOf).map((r) => r.key).sort();
    expect(got).toEqual(
      [
        'POST /admin/uploads/images',
        'GET /admin/food-categories', 'POST /admin/food-categories', 'PATCH /admin/food-categories/:id', 'DELETE /admin/food-categories/:id',
        'GET /admin/food-items', 'POST /admin/food-items', 'PATCH /admin/food-items/:id', 'DELETE /admin/food-items/:id', 'PATCH /admin/food-items/:id/availability',
        'GET /admin/restaurant-profile', 'PUT /admin/restaurant-profile',
        'GET /admin/opening-hours', 'PUT /admin/opening-hours',
        'GET /admin/chefs', 'POST /admin/chefs', 'PATCH /admin/chefs/:id', 'DELETE /admin/chefs/:id', 'PATCH /admin/chefs/:id/status',
        'GET /admin/testimonials', 'POST /admin/testimonials', 'PATCH /admin/testimonials/:id', 'DELETE /admin/testimonials/:id', 'PATCH /admin/testimonials/:id/publish',
        'GET /admin/contact-messages', 'PATCH /admin/contact-messages/:id/status',
      ].sort(),
    );
  });

  it('public routes are @Public, read-only, and exactly the six requested', () => {
    const routes = routesOf(PublicContentController);
    expect(routes.map((r) => r.key).sort()).toEqual(
      ['GET /food-categories', 'GET /food-items', 'GET /restaurant-profile', 'GET /opening-hours', 'GET /chefs', 'GET /testimonials'].sort(),
    );
    for (const r of routes) expect(isPublic(r.handler, PublicContentController), r.key).toBe(true);
  });

  it('allows only public message submission and keeps admin message routes protected', () => {
    const publicRoutes = routesOf(ContactMessagesController);
    expect(publicRoutes.map((r) => r.key)).toEqual(['POST /contact-messages']);
    expect(isPublic(publicRoutes[0].handler, ContactMessagesController)).toBe(true);

    const adminRoutes = routesOf(ContactMessagesAdminController);
    expect(adminRoutes.map((r) => r.key).sort()).toEqual([
      'GET /admin/contact-messages',
      'PATCH /admin/contact-messages/:id/status',
    ]);
    for (const route of adminRoutes) {
      expect(isPublic(route.handler, ContactMessagesAdminController)).toBe(false);
    }
  });

  it('does not duplicate any route already served by the app', () => {
    const all = [
      AdminController, AuthController, HealthController, LayoutController, ReservationsController,
      SceneController, TablesController, ...ADMIN_CONTROLLERS, PublicContentController, ContactMessagesController,
    ].flatMap(routesOf).map((r) => r.key);
    const dupes = all.filter((k, i) => all.indexOf(k) !== i);
    expect(dupes).toEqual([]);
  });
});
