import { Prisma } from '@prisma/client';

// Prisma solo acepta objetos simples en los campos JSON. Los DTO que arma NestJS son
// instancias de clase (y pueden traer campos undefined), así que se convierten antes de guardar.
export function aJson(valor: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(valor ?? {})) as Prisma.InputJsonValue;
}
