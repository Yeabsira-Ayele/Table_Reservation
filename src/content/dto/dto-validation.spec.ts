import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateFoodCategoryDto, CreateFoodItemDto, UpdateFoodItemDto, FoodAvailabilityDto } from './food.dto.js';
import { CreateChefDto, UpdateChefDto } from './chef.dto.js';
import { CreateTestimonialDto, UpdateTestimonialDto } from './testimonial.dto.js';
import { UpdateRestaurantProfileDto } from './restaurant-profile.dto.js';
import { UpdateOpeningHoursDto } from './opening-hours.dto.js';
import { UploadImageDto } from '../uploads/uploads.controller.js';

// Same options as main.ts
const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const run = <T>(metatype: new () => T, body: unknown) => pipe.transform(body, { type: 'body', metatype });
const bad = (metatype: new () => unknown, body: unknown) =>
  expect(run(metatype, body)).rejects.toBeInstanceOf(BadRequestException);

const days = (over: Record<number, object> = {}) =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({ day_of_week: d, is_closed: false, open_time: '12:00', close_time: '21:00', ...over[d] }));

describe('food DTOs', () => {
  it('accepts a valid item and converts numeric strings', async () => {
    const dto = await run(CreateFoodItemDto, { category_id: '2', name: 'Tibs', price: '12.50', photo_url: 'https://res.cloudinary.com/x/a.jpg' });
    expect(dto.category_id).toBe(2);
    expect(dto.price).toBe(12.5);
  });
  it.each([
    ['negative price', { price: -1 }],
    ['3 decimal places', { price: 1.234 }],
    ['price missing', { price: undefined }],
    ['non-numeric price', { price: 'abc' }],
    ['bad category id', { category_id: 0 }],
    ['empty name', { name: '' }],
    ['http photo', { photo_url: 'http://insecure.example/a.jpg' }],
    ['javascript: photo', { photo_url: 'javascript:alert(1)' }],
    ['unknown field', { role: 'owner' }],
  ])('rejects %s', async (_n, over) => {
    await bad(CreateFoodItemDto, { category_id: 1, name: 'X', price: 5, ...over });
  });
  it('update: null clears the photo, but name/price cannot be null', async () => {
    await expect(run(UpdateFoodItemDto, { photo_url: null })).resolves.toBeTruthy();
    await bad(UpdateFoodItemDto, { name: null });
    await bad(UpdateFoodItemDto, { price: null });
  });
  it('category name and availability', async () => {
    await bad(CreateFoodCategoryDto, {});
    await bad(CreateFoodCategoryDto, { name: 'x'.repeat(51) });
    await bad(CreateFoodCategoryDto, { name: 'Drinks', description: 'not allowed' }); // categories are name-only
    await bad(FoodAvailabilityDto, { is_available: 'yes' });
    await expect(run(FoodAvailabilityDto, { is_available: false })).resolves.toBeTruthy();
  });
});

describe('chef / testimonial DTOs', () => {
  it('validates chefs', async () => {
    await expect(run(CreateChefDto, { name: 'Abebe', sort_order: '3' })).resolves.toMatchObject({ sort_order: 3 });
    await bad(CreateChefDto, { name: '' });
    await bad(CreateChefDto, { name: 'A', sort_order: -1 });
    await bad(UpdateChefDto, { is_active: 'true-ish' });
  });
  it('validates testimonials', async () => {
    await expect(run(CreateTestimonialDto, { customer_name: 'Sara', description: 'Lovely' })).resolves.toBeTruthy();
    await bad(CreateTestimonialDto, { customer_name: 'Sara' });
    await bad(CreateTestimonialDto, { customer_name: 'Sara', description: 'x'.repeat(2001) });
    await bad(UpdateTestimonialDto, { description: null });
  });
});

describe('restaurant profile DTO', () => {
  it('accepts a full profile', async () => {
    await expect(
      run(UpdateRestaurantProfileDto, { name: 'Cafe', email: 'hi@cafe.com', phone: '+251 911 000 000', latitude: 9.03, longitude: 38.74 }),
    ).resolves.toBeTruthy();
  });
  it.each([
    ['bad email', { email: 'nope' }],
    ['bad phone', { phone: 'call me' }],
    ['latitude out of range', { latitude: 91, longitude: 0 }],
    ['longitude out of range', { latitude: 0, longitude: 181 }],
    ['http logo', { logo_url: 'http://x/a.png' }],
  ])('rejects %s', async (_n, over) => {
    await bad(UpdateRestaurantProfileDto, { name: 'Cafe', ...over });
  });
  it('requires a name', async () => {
    await bad(UpdateRestaurantProfileDto, { address: 'x' });
  });
});

describe('opening hours DTO', () => {
  it('accepts a full week including closed days', async () => {
    await expect(run(UpdateOpeningHoursDto, { days: days({ 1: { is_closed: true, open_time: undefined, close_time: undefined } }) })).resolves.toBeTruthy();
  });
  it('rejects an incomplete week, bad days and bad times', async () => {
    await bad(UpdateOpeningHoursDto, { days: days().slice(0, 6) });
    await bad(UpdateOpeningHoursDto, { days: days({ 2: { day_of_week: 7 } }) });
    await bad(UpdateOpeningHoursDto, { days: days({ 2: { open_time: '25:00' } }) });
    await bad(UpdateOpeningHoursDto, { days: days({ 2: { close_time: '9pm' } }) });
    await bad(UpdateOpeningHoursDto, { days: days({ 2: { open_time: undefined } }) }); // open day needs times
  });
  it('rejects database-generated ids on updates', async () => {
    await bad(UpdateOpeningHoursDto, {
      days: days().map((day) => ({ ...day, id: day.day_of_week + 1 })),
    });
  });
});

describe('upload DTO', () => {
  it('only allows the known folders', async () => {
    await expect(run(UploadImageDto, { folder: 'food' })).resolves.toBeTruthy();
    await bad(UploadImageDto, { folder: '../../etc' });
    await bad(UploadImageDto, {});
  });
});
