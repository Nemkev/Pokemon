import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ListsController } from './lists.controller';
import { ListsService } from './lists.service';
import { PokemonList, PokemonListSchema } from './schemas/pokemon-list.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: PokemonList.name, schema: PokemonListSchema }]),
  ],
  controllers: [ListsController],
  providers: [ListsService],
})
export class ListsModule {}
