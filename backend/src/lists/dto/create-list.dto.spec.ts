import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateListDto } from './create-list.dto';

const metadata: ArgumentMetadata = {
  type: 'body',
  metatype: CreateListDto,
  data: '',
};

describe('CreateListDto validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  it('accepts and trims a valid payload', async () => {
    const result = await pipe.transform(
      {
        name: '  Starters  ',
        pokemons: [
          {
            pokeApiId: 1,
            name: '  bulbasaur  ',
            species: '  bulbasaur  ',
            weight: 69,
            spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
          },
        ],
      },
      metadata,
    );

    expect(result).toMatchObject({
      name: 'Starters',
      pokemons: [{ name: 'bulbasaur', species: 'bulbasaur' }],
    });
  });

  it('rejects unknown incoming Pokemon properties like types', async () => {
    await expect(
      pipe.transform(
        {
          name: 'Invalid payload',
          pokemons: [
            {
              pokeApiId: 1,
              name: 'bulbasaur',
              species: 'bulbasaur',
              weight: 69,
              types: ['grass', 'poison'],
            },
          ],
        },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects payloads where pokemons is not an array', async () => {
    await expect(
      pipe.transform(
        {
          name: 'Invalid payload',
          pokemons: { pokeApiId: 1 },
        },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
