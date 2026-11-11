import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';

describe('ReservationsController', () => {
  let controller: ReservationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservationsController],
      providers: [{ provide: ReservationsService, useValue: {} }],
    }).compile();

    controller = module.get<ReservationsController>(ReservationsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns seated guest counts for a date without reservation details', async () => {
    const date = '2099-01-01';
    const counts = { 'table-id': 2 };
    const service = {
      seatedGuests: vi.fn(async () => counts),
    };
    const testModule: TestingModule = await Test.createTestingModule({
      controllers: [ReservationsController],
      providers: [{ provide: ReservationsService, useValue: service }],
    }).compile();
    const endpoint = testModule.get<ReservationsController>(ReservationsController);

    await expect(endpoint.seatedGuests({ date })).resolves.toBe(counts);
    expect(service.seatedGuests).toHaveBeenCalledWith(date);
  });
});
