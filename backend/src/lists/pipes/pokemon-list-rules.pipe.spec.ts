import { BadRequestException } from '@nestjs/common';
import { CreateListDto } from '../dto/create-list.dto';
import { PokemonListRulesPipe } from './pokemon-list-rules.pipe';

const validList: CreateListDto = {
  name: 'Valid team',
  pokemons: [
    { pokeApiId: 1, name: 'bulbasaur', species: 'bulbasaur', weight: 69 },
    { pokeApiId: 4, name: 'charmander', species: 'charmander', weight: 85 },
    { pokeApiId: 7, name: 'squirtle', species: 'squirtle', weight: 90 },
  ],
};

describe('PokemonListRulesPipe', () => {
  const pipe = new PokemonListRulesPipe();

  it('returns the payload when all list rules pass', () => {
    expect(pipe.transform(validList)).toBe(validList);
  });

  it('rejects lists with fewer than 3 different species', () => {
    expect(() =>
      pipe.transform({
        ...validList,
        pokemons: [
          { pokeApiId: 1, name: 'bulbasaur', species: 'bulbasaur', weight: 69 },
          { pokeApiId: 2, name: 'ivysaur', species: 'bulbasaur', weight: 130 },
          { pokeApiId: 3, name: 'venusaur', species: 'bulbasaur', weight: 1000 },
        ],
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects lists above the total weight limit', () => {
    try {
      pipe.transform({
        ...validList,
        pokemons: [
          { pokeApiId: 3, name: 'venusaur', species: 'venusaur', weight: 1000 },
          { pokeApiId: 6, name: 'charizard', species: 'charizard', weight: 905 },
          { pokeApiId: 9, name: 'blastoise', species: 'blastoise', weight: 855 },
        ],
      });
      fail('Expected pipe to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).getResponse()).toMatchObject({
        message: ['Total weight is 2760 hectograms. It must not exceed 1300 hectograms.'],
      });
    }
  });

  it('returns all rule messages together', () => {
    try {
      pipe.transform({
        ...validList,
        pokemons: [
          { pokeApiId: 3, name: 'venusaur', species: 'venusaur', weight: 1000 },
          { pokeApiId: 4, name: 'charmander', species: 'venusaur', weight: 500 },
        ],
      });
      fail('Expected pipe to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).getResponse()).toMatchObject({
        message: [
          'Select at least 3 Pokemon of different species.',
          'Total weight is 1500 hectograms. It must not exceed 1300 hectograms.',
        ],
      });
    }
  });
});
