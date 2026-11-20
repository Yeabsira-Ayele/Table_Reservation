import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  CreateContactMessageDto,
  UpdateContactMessageStatusDto,
} from '../dto/contact-message.dto.js';

describe('contact message DTO validation', () => {
  it('trims and accepts valid message fields', async () => {
    const dto = plainToInstance(CreateContactMessageDto, {
      name: '  Ada Lovelace  ',
      email: ' ada@example.com ',
      message: '  Hello there  ',
    });

    expect(dto).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello there',
    });
    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects blank and malformed fields after trimming', async () => {
    const dto = plainToInstance(CreateContactMessageDto, {
      name: '   ',
      email: 'not-an-email',
      message: ' \n ',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property).sort()).toEqual(['email', 'message', 'name']);
  });

  it('rejects unknown message statuses', async () => {
    const dto = plainToInstance(UpdateContactMessageStatusDto, { status: 'pending' });
    await expect(validate(dto)).resolves.toHaveLength(1);
  });
});
