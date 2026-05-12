export type PokeApiListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<{ name: string; url: string }>;
};

export type PokeApiPokemonResponse = {
  id: number;
  name: string;
  weight: number;
  species: { name: string };
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
  types: Array<{ type: { name: string } }>;
};

export type CatalogPokemon = {
  pokeApiId: number;
  name: string;
  species: string;
  weight: number;
  spriteUrl: string | null;
  types: string[];
};

export type PokemonCatalogueResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: CatalogPokemon[];
};
