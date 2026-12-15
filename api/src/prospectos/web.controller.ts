import { Body, Controller, HttpCode, HttpException, HttpStatus, Ip, Post } from '@nestjs/common';
import { Publico } from '../auth/decoradores';
import { ProspectoWebDto } from './dto/prospecto.dto';
import { ProspectosService } from './prospectos.service';

const VENTANA_MS = 15 * 60 * 1000; // 15 minutos
const MAXIMO_POR_VENTANA = 5;

// POST /api/public/prospectos  →  lo llama el formulario "Solicitar info" del sitio web (RF-09)
// Protecciones: campo trampa para bots, límite de envíos por IP y validación de datos.
@Publico()
@Controller('public/prospectos')
export class WebProspectosController {
  private envios = new Map<string, number[]>();

  constructor(private readonly prospectos: ProspectosService) {}

  @Post()
  @HttpCode(201)
  async recibir(@Body() dto: ProspectoWebDto, @Ip() ip: string) {
    // Bot: se le responde "ok" para que no sepa que fue detectado, pero no se guarda nada
    if (dto.company && dto.company.trim() !== '') return { ok: true };

    this.limitar(ip);
    await this.prospectos.crearDesdeWeb(dto);
    return { ok: true, mensaje: '¡Gracias! Un asesor te contactará pronto.' };
  }

  private limitar(ip: string) {
    const ahora = Date.now();
    const recientes = (this.envios.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
    if (recientes.length >= MAXIMO_POR_VENTANA) {
      throw new HttpException('Demasiadas solicitudes. Intenta de nuevo en unos minutos.', HttpStatus.TOO_MANY_REQUESTS);
    }
    recientes.push(ahora);
    this.envios.set(ip, recientes);
  }
}
