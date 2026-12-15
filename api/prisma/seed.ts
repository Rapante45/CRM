// Datos iniciales: etapas del pipeline y un catálogo de ejemplo.
// Ejecutar con:  npm run db:seed
import { PrismaClient, Etapa, LineaServicio, TipoItem } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const etapas: { etapa: Etapa; orden: number; probabilidad: number }[] = [
    { etapa: 'NUEVA', orden: 1, probabilidad: 10 },
    { etapa: 'CALIFICADA', orden: 2, probabilidad: 25 },
    { etapa: 'COTIZADO', orden: 3, probabilidad: 50 },
    { etapa: 'NEGOCIACION', orden: 4, probabilidad: 75 },
    { etapa: 'GANADA', orden: 5, probabilidad: 100 },
    { etapa: 'PERDIDA', orden: 6, probabilidad: 0 },
  ];
  for (const e of etapas) {
    await prisma.etapaConfig.upsert({ where: { etapa: e.etapa }, update: e, create: e });
  }

  // Catálogo de ejemplo (precios de prueba, cambiar por los reales)
  const items: { codigo: string; nombre: string; tipo: TipoItem; linea: LineaServicio; marca?: string; precio: number }[] = [
    { codigo: 'CEN-UCM6302', nombre: 'Central telefónica IP UCM6302', tipo: 'PRODUCTO', linea: 'CENTRALES', marca: 'Grandstream', precio: 4850 },
    { codigo: 'TEL-GRP2602', nombre: 'Teléfono IP GRP2602', tipo: 'PRODUCTO', linea: 'CENTRALES', marca: 'Grandstream', precio: 525 },
    { codigo: 'CAM-B4MP', nombre: 'Cámara IP tipo bala 4 MP', tipo: 'PRODUCTO', linea: 'VIDEOVIGILANCIA', precio: 690 },
    { codigo: 'VID-NVR16', nombre: 'Grabador NVR 16 canales', tipo: 'PRODUCTO', linea: 'VIDEOVIGILANCIA', precio: 2400 },
    { codigo: 'WIF-AP6', nombre: 'Access point WiFi 6 empresarial', tipo: 'PRODUCTO', linea: 'WIFI', precio: 1350 },
    { codigo: 'SRV-CAB6', nombre: 'Punto de red Cat 6 certificado', tipo: 'SERVICIO', linea: 'CABLEADO', precio: 375 },
    { codigo: 'SRV-INST', nombre: 'Instalación y configuración', tipo: 'SERVICIO', linea: 'NETWORKING', precio: 3500 },
  ];
  for (const i of items) {
    await prisma.item.upsert({ where: { codigo: i.codigo }, update: {}, create: i });
  }

  console.log('Datos iniciales cargados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
