import { BadGatewayException, Injectable } from '@nestjs/common';
import {
  CatalogPokemon,
  PokeApiListResponse,
  PokeApiPokemonResponse,
  PokemonCatalogueResponse,
} from './types';

@Injectable()
export class PokemonService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';
  private readonly batchSize = 12;

  async findAll({
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  }): Promise<PokemonCatalogueResponse> {
    const safeLimit = Math.min(Math.max(limit, 1), 151);
    const safeOffset = Math.max(offset, 0);

    try {
      const list = await this.fetchJson<PokeApiListResponse>(
        `${this.baseUrl}/pokemon?limit=${safeLimit}&offset=${safeOffset}`,
      );
      const pokemons = await this.fetchPokemonBatch(list.results.map((item) => item.url));

      return {
        count: list.count,
        next: list.next,
        previous: list.previous,
        results: pokemons,
      };
    } catch (error) {
      if (error instanceof BadGatewayException) {
        throw error;
      }

      throw new BadGatewayException('Unable to build Pokemon catalogue from PokeAPI.');
    }
  }

  private async fetchPokemon(url: string): Promise<CatalogPokemon> {
    const pokemon = await this.fetchJson<PokeApiPokemonResponse>(url);

    return {
      pokeApiId: pokemon.id,
      name: pokemon.name,
      species: pokemon.species.name,
      weight: pokemon.weight,
      spriteUrl:
        pokemon.sprites.other?.['official-artwork']?.front_default ??
        pokemon.sprites.front_default,
      types: pokemon.types.map((entry) => entry.type.name),
    };
  }

  private async fetchPokemonBatch(urls: string[]): Promise<CatalogPokemon[]> {
    const pokemons: CatalogPokemon[] = [];

    for (let index = 0; index < urls.length; index += this.batchSize) {
      const batch = urls.slice(index, index + this.batchSize);
      const results = await Promise.allSettled(batch.map(async (url) => this.fetchPokemon(url)));

      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          pokemons.push(result.value);
        }
      });
    }

    if (pokemons.length === 0) {
      throw new BadGatewayException('Unable to retrieve Pokemon data from PokeAPI.');
    }

    return pokemons;
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const attempts = 2;

    try {
      for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
          const response = await fetch(url);

          if (!response.ok) {
            throw new BadGatewayException('PokeAPI returned an unsuccessful response.');
          }

          return (await response.json()) as T;
        } catch (error) {
          if (attempt === attempts) {
            throw error;
          }
        }
      }
    } catch (error) {
      if (error instanceof BadGatewayException) {
        throw error;
      }

      throw new BadGatewayException('Unable to retrieve Pokemon data from PokeAPI.');
    }

    throw new BadGatewayException('Unable to retrieve Pokemon data from PokeAPI.');
  }
}
