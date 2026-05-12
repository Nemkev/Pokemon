import { PIPES_METADATA } from '@nestjs/common/constants';
import { CreateListDto } from './dto/create-list.dto';
import { ListsController } from './lists.controller';
import { ListsService } from './lists.service';
import { PokemonListRulesPipe } from './pipes/pokemon-list-rules.pipe';

const validPayload: CreateListDto = {
  name: 'Valid team',
  pokemons: [
    { pokeApiId: 1, name: 'bulbasaur', species: 'bulbasaur', weight: 69 },
    { pokeApiId: 4, name: 'charmander', species: 'charmander', weight: 85 },
    { pokeApiId: 7, name: 'squirtle', species: 'squirtle', weight: 90 },
  ],
};

describe('ListsController', () => {
  const listsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    getDownloadPayload: jest.fn(),
  } as unknown as jest.Mocked<ListsService>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('attaches PokemonListRulesPipe to POST /lists before service.create runs', () => {
    const pipes = Reflect.getMetadata(PIPES_METADATA, ListsController.prototype.create);

    expect(pipes).toContain(PokemonListRulesPipe);
  });

  it('calls service.create with already validated data', async () => {
    const controller = new ListsController(listsService);
    listsService.create.mockResolvedValue(validPayload as Awaited<ReturnType<ListsService['create']>>);

    await expect(controller.create(validPayload)).resolves.toMatchObject(validPayload);

    expect(listsService.create).toHaveBeenCalledWith(validPayload);
  });
});
