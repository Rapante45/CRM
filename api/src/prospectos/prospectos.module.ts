import { Module } from '@nestjs/common';
import { ProspectosController } from './prospectos.controller';
import { ProspectosService } from './prospectos.service';
import { WebProspectosController } from './web.controller';

@Module({
  controllers: [ProspectosController, WebProspectosController],
  providers: [ProspectosService],
})
export class ProspectosModule {}
