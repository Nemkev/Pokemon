import type { ListFile, PokemonCatalogueResponse, PokemonList } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

function getApiErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return 'The server is unavailable right now. Please try again in a moment.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong while contacting the server.';
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const message = Array.isArray(body?.message)
        ? body.message.join(' ')
        : body?.message || 'Request failed.';
      throw new Error(message);
    }

    return (await response.json()) as T;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getPokemonCatalogue() {
  const data = await request<PokemonCatalogueResponse>('/pokemon?limit=151&offset=0');
  return data.results;
}

export function getLists() {
  return request<PokemonList[]>('/lists');
}

export function getList(id: string) {
  return request<PokemonList>(`/lists/${id}`);
}

export function createList(payload: ListFile) {
  return request<PokemonList>('/lists', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function downloadListFile(id: string) {
  try {
    const response = await fetch(`${API_URL}/lists/${id}/download`);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const message = Array.isArray(body?.message)
        ? body.message.join(' ')
        : body?.message || 'Unable to download this list.';
      throw new Error(message);
    }

    return await response.blob();
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
