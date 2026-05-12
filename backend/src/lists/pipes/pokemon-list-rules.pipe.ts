import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { CreateListDto } from '../dto/create-list.dto';

@Injectable()
export class PokemonListRulesPipe implements PipeTransform<CreateListDto, CreateListDto> {
  transform(value: CreateListDto): CreateListDto {
    const species = new Set(value.pokemons.map((pokemon) => pokemon.species.toLowerCase()));
    const totalWeight = value.pokemons.reduce((sum, pokemon) => sum + pokemon.weight, 0);
    const messages: string[] = [];

    if (species.size < 3) {
      messages.push('Select at least 3 Pokemon of different species.');
    }

    if (totalWeight > 1300) {
      messages.push(
        `Total weight is ${totalWeight} hectograms. It must not exceed 1300 hectograms.`,
      );
    }

    if (messages.length > 0) {
      throw new BadRequestException(messages);
    }

    return value;
  }
}
