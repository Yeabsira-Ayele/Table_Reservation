import { Prisma } from '@prisma/client';
import { toJson } from '../admin/admin.service.js';

export type AuthUser = { id: string };

export const isPrismaError = (e: unknown, code: string): boolean =>
  e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

// Writes one AUDIT_LOG row inside the caller's transaction (same convention as AdminService).
export function audit(
  tx: Prisma.TransactionClient,
  adminId: number,
  action: string,
  entity: string,
  entityId: number | null,
  diff: unknown,
) {
  return tx.auditLog.create({
    data: {
      admin_id: adminId,
      action,
      entity,
      entity_id: entityId === null ? null : String(entityId),
      diff: toJson(diff),
    },
  });
}

// Decimal columns become plain "12.50" strings so the JSON never loses precision.
export const money = (value: Prisma.Decimal | string | number) =>
  new Prisma.Decimal(value).toFixed(2);
