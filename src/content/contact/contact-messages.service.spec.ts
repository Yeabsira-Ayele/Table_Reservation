import { NotFoundException } from '@nestjs/common';
import { ContactMessageStatus } from '@prisma/client';
import { ContactMessagesService } from './contact-messages.service.js';

function build() {
  const tx = {
    contactMessage: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    contactMessage: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn(async (work: (client: typeof tx) => unknown) => work(tx)),
  };
  const access = { assertCanManage: vi.fn().mockResolvedValue(undefined) };
  return { service: new ContactMessagesService(prisma as never, access as never), prisma, tx, access };
}

describe('ContactMessagesService', () => {
  it('stores the submitted message and returns only its receipt', async () => {
    const { service, prisma } = build();
    const receipt = { id: '74d917bd-2907-4e88-85ae-fd8f01f01f73', createdAt: new Date() };
    prisma.contactMessage.create.mockResolvedValue(receipt);

    await expect(service.create({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'A question',
    })).resolves.toBe(receipt);

    expect(prisma.contactMessage.create).toHaveBeenCalledWith({
      data: { name: 'Ada Lovelace', email: 'ada@example.com', message: 'A question' },
      select: { id: true, createdAt: true },
    });
  });

  it('lists newest messages first', async () => {
    const { service, prisma, access } = build();
    prisma.contactMessage.findMany.mockResolvedValue([]);

    await service.list(7);

    expect(prisma.contactMessage.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    });
    expect(access.assertCanManage).toHaveBeenCalledWith(7);
  });

  it('updates status and records an audit entry', async () => {
    const { service, tx, access } = build();
    const updated = { id: '74d917bd-2907-4e88-85ae-fd8f01f01f73', status: ContactMessageStatus.read };
    tx.contactMessage.findUnique.mockResolvedValue({
      id: updated.id,
      status: ContactMessageStatus.unread,
    });
    tx.contactMessage.update.mockResolvedValue(updated);

    await expect(service.updateStatus(7, updated.id, ContactMessageStatus.read)).resolves.toBe(updated);

    expect(tx.contactMessage.update).toHaveBeenCalledWith({
      where: { id: updated.id },
      data: { status: ContactMessageStatus.read },
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: {
        admin_id: 7,
        action: 'contact_message.status',
        entity: 'ContactMessage',
        entity_id: updated.id,
        diff: { before: ContactMessageStatus.unread, after: ContactMessageStatus.read },
      },
    });
    expect(access.assertCanManage).toHaveBeenCalledWith(7);
  });

  it('rejects status changes for missing messages', async () => {
    const { service, tx } = build();
    tx.contactMessage.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(7, '74d917bd-2907-4e88-85ae-fd8f01f01f73', ContactMessageStatus.read),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(tx.contactMessage.update).not.toHaveBeenCalled();
  });
});
