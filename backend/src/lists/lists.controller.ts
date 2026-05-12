import { Body, Controller, Get, Header, Param, Post, Res, UsePipes } from '@nestjs/common';
import { Response } from 'express';
import { MongoIdPipe } from '../common/pipes/mongo-id.pipe';
import { CreateListDto } from './dto/create-list.dto';
import { ListsService } from './lists.service';
import { PokemonListRulesPipe } from './pipes/pokemon-list-rules.pipe';

@Controller('lists')
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get()
  findAll() {
    return this.listsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', MongoIdPipe) id: string) {
    return this.listsService.findOne(id);
  }

  @Post()
  @UsePipes(PokemonListRulesPipe)
  create(@Body() createListDto: CreateListDto) {
    return this.listsService.create(createListDto);
  }

  @Get(':id/download')
  @Header('Content-Type', 'application/json')
  async download(@Param('id', MongoIdPipe) id: string, @Res() response: Response) {
    const payload = await this.listsService.getDownloadPayload(id);
    const fileName = `${payload.name.replace(/[^a-z0-9_-]+/gi, '-').toLowerCase() || 'pokemon-list'}.json`;

    response.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    response.send(JSON.stringify(payload, null, 2));
  }
}
