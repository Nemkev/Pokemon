export type SelectedPokemon = {
  pokeApiId: number;
  name: string;
  species: string;
  weight: number;
  spriteUrl?: string | null;
};

export type Pokemon = SelectedPokemon & {
  types?: string[];
};

export type PokemonList = {
  _id: string;
  name: string;
  pokemons: SelectedPokemon[];
  createdAt: string;
  updatedAt: string;
};

export type ListFile = {
  name: string;
  pokemons: SelectedPokemon[];
};

export type AppView =
  | { name: 'home' }
  | { name: 'create' }
  | { name: 'detail'; id: string };

export type PokemonCatalogueResponse = {
  results: Pokemon[];
};
