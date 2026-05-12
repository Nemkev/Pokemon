import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Download,
  Heart,
  Home,
  ListPlus,
  PawPrint,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { ChangeEvent, memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { createList, downloadListFile, getList, getLists, getPokemonCatalogue } from './api';
import type { AppView, ListFile, Pokemon, PokemonList, SelectedPokemon } from './types';

const emptyDraft: ListFile = { name: '', pokemons: [] };
const heroPokemon =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';

export function App() {
  const [view, setView] = useState<AppView>({ name: 'home' });
  const [lists, setLists] = useState<PokemonList[]>([]);
  const [catalogue, setCatalogue] = useState<Pokemon[]>([]);
  const [selected, setSelected] = useState<SelectedPokemon[]>([]);
  const [listName, setListName] = useState('');
  const [activeList, setActiveList] = useState<PokemonList | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const deferredQuery = useDeferredValue(query);

  const totalWeight = useMemo(
    () => selected.reduce((sum, pokemon) => sum + pokemon.weight, 0),
    [selected],
  );
  const speciesCount = useMemo(
    () => new Set(selected.map((pokemon) => pokemon.species)).size,
    [selected],
  );
  const selectedIds = useMemo(
    () => new Set(selected.map((pokemon) => pokemon.pokeApiId)),
    [selected],
  );
  const savedPokemonCount = useMemo(
    () => lists.reduce((sum, list) => sum + list.pokemons.length, 0),
    [lists],
  );
  const recentlyAdded = useMemo(
    () => lists.flatMap((list) => list.pokemons).slice(0, 4),
    [lists],
  );

  const validationMessages = useMemo(() => {
    const messages: string[] = [];

    if (speciesCount < 3) {
      messages.push('Select at least 3 Pokemon of different species.');
    }

    if (totalWeight > 1300) {
      messages.push(`Total weight is ${totalWeight} hg. It must not exceed 1300 hg.`);
    }

    return messages;
  }, [speciesCount, totalWeight]);

  const saveRequirementMessages = useMemo(() => {
    const messages = [...validationMessages];

    if (!listName.trim()) {
      messages.unshift('Enter a list name before saving.');
    }

    return messages;
  }, [listName, validationMessages]);

  const filteredCatalogue = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();

    if (!normalized) {
      return catalogue;
    }

    return catalogue.filter(
      (pokemon) =>
        pokemon.name.includes(normalized) ||
        pokemon.species.includes(normalized) ||
        pokemon.types?.some((type) => type.includes(normalized)),
    );
  }, [catalogue, deferredQuery]);

  const loadLists = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setLists(await getLists());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load lists.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCatalogue = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setCatalogue(await getPokemonCatalogue());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load Pokemon.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadList = useCallback(async (id: string) => {
    setLoading(true);
    setError('');

    try {
      setActiveList(await getList(id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load list.');
    } finally {
      setLoading(false);
    }
  }, []);

  const startCreate = useCallback((draft: ListFile = emptyDraft) => {
    setListName(draft.name);
    setSelected(draft.pokemons.map(toSelectedPokemon));
    setNotice('');
    setError('');
    setView({ name: 'create' });
  }, []);

  const togglePokemon = useCallback((pokemon: Pokemon | SelectedPokemon) => {
    setSelected((current) => {
      const exists = current.some((entry) => entry.pokeApiId === pokemon.pokeApiId);
      return exists
        ? current.filter((entry) => entry.pokeApiId !== pokemon.pokeApiId)
        : [...current, toSelectedPokemon(pokemon)];
    });
  }, []);

  const saveList = useCallback(async () => {
    setError('');
    setNotice('');

    if (saveRequirementMessages.length > 0) {
      setError(saveRequirementMessages.join(' '));
      return;
    }

    try {
      const saved = await createList({
        name: listName.trim(),
        pokemons: selected.map(toSelectedPokemon),
      });
      await loadLists();
      setView({ name: 'detail', id: saved._id });
      setNotice('List saved successfully.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save list.');
    }
  }, [listName, loadLists, saveRequirementMessages, selected]);

  const uploadList = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    try {
      const parsed = JSON.parse(await file.text()) as ListFile;
      if (!parsed.name || !Array.isArray(parsed.pokemons)) {
        throw new Error('The file must contain a name and a pokemons array.');
      }

      startCreate({
        name: parsed.name,
        pokemons: parsed.pokemons.map(toSelectedPokemon),
      });
      setNotice('File loaded. Review the list and save it.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to read this file.');
    }
  }, [startCreate]);

  const closeToast = useCallback(() => {
    setError('');
    setNotice('');
  }, []);

  const openList = useCallback((id: string) => {
    setView({ name: 'detail', id });
  }, []);

  const handleDownload = useCallback(async () => {
    if (!activeList) {
      setError('Unable to download this list right now.');
      return;
    }

    setError('');
    setNotice('');

    try {
      const blob = await downloadListFile(activeList._id);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const fileName =
        `${activeList.name.replace(/[^a-z0-9_-]+/gi, '-').toLowerCase() || 'pokemon-list'}.json`;

      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to download this list.');
    }
  }, [activeList]);

  useEffect(() => {
    void loadLists();
  }, [loadLists]);

  useEffect(() => {
    if (view.name === 'create' && catalogue.length === 0) {
      void loadCatalogue();
    }

    if (view.name === 'detail') {
      void loadList(view.id);
    }
  }, [view, catalogue.length, loadCatalogue, loadList]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView({ name: 'home' })}>
          <span className="brand-mark">
            <PawPrint size={24} />
          </span>
          <span>
            <strong>PokeVault</strong>
            <small>Collect. Validate. Download.</small>
          </span>
        </button>

        <label className="top-search">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.toLowerCase())}
            placeholder="Search Pokemon, species, or types..."
          />
        </label>

        <nav className="nav-pills" aria-label="Main navigation">
          <button className={view.name === 'home' ? 'active' : ''} onClick={() => setView({ name: 'home' })}>
            <Home size={18} />
            Home
          </button>
          <button className={view.name === 'create' ? 'active' : ''} onClick={() => startCreate()}>
            <ListPlus size={18} />
            Build
          </button>
        </nav>
      </header>

      {(error || notice) && (
        <div className={`toast-popup ${error ? 'error' : 'success'}`} role="alert" aria-live="assertive">
          <span className="toast-icon">
            {error ? <AlertCircle size={22} /> : <CheckCircle2 size={22} />}
          </span>
          <p>{error || notice}</p>
          <button
            className="toast-close"
            aria-label="Close message"
            onClick={closeToast}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">PokeAPI collection tool</p>
          <h1>{view.name === 'detail' && activeList ? activeList.name : 'Build Your Pokemon Collection'}</h1>
          <div className="hero-actions">
            <button className="primary-button warm" onClick={() => startCreate()}>
              <Plus size={18} />
              Create New List
            </button>
            <label className="secondary-button light">
              <Upload size={18} />
              Import List
              <input type="file" accept="application/json,.json" onChange={uploadList} hidden />
            </label>
          </div>
        </div>
        <img src={heroPokemon} alt="" className="hero-pokemon" />
      </section>

      <section className="dashboard">
        <aside className="overview-panel">
          <h2>Collection Overview</h2>
          <div className="metric-card amber">
            <span>
              <PawPrint size={24} />
            </span>
            <div>
              <strong>{savedPokemonCount}</strong>
              <small>Total Pokemon</small>
            </div>
          </div>
          <div className="metric-card rose">
            <span>
              <Heart size={24} />
            </span>
            <div>
              <strong>{lists.length}</strong>
              <small>Saved Lists</small>
            </div>
          </div>
          <div className="metric-card blue">
            <span>
              <Users size={24} />
            </span>
            <div>
              <strong>{speciesCount}</strong>
              <small>Selected Species</small>
            </div>
          </div>

          <div className="recent-list">
            <div className="panel-title">
              <h3>Recently Added</h3>
              <button onClick={() => setView({ name: 'home' })}>View all</button>
            </div>
            {recentlyAdded.map((pokemon) => (
              <RecentPokemonRow pokemon={pokemon} key={`${pokemon.pokeApiId}-${pokemon.name}`} />
            ))}
            {recentlyAdded.length === 0 && <p className="muted">No saved Pokemon yet.</p>}
          </div>
        </aside>

        <section className="content-panel">
          {view.name === 'home' && (
            <>
              <div className="content-toolbar">
                <div>
                  <h2>Saved Collections</h2>
                  <p>{loading ? 'Loading collections...' : `${lists.length} saved collections`}</p>
                </div>
                <button className="primary-button" onClick={() => startCreate()}>
                  <Plus size={18} />
                  Create
                </button>
              </div>

              <div className="list-grid">
                {lists.map((list) => (
                  <SavedListCard
                    key={list._id}
                    list={list}
                    onOpen={openList}
                  />
                ))}
              </div>

              {!loading && lists.length === 0 && (
                <div className="empty-state">No collections yet. Create your first Pokemon list.</div>
              )}
            </>
          )}

          {view.name === 'create' && (
            <CreateCollectionView
              catalogue={filteredCatalogue}
              loading={loading}
              listName={listName}
              selected={selected}
              selectedIds={selectedIds}
              totalWeight={totalWeight}
              speciesCount={speciesCount}
              saveRequirementMessages={saveRequirementMessages}
              setListName={setListName}
              saveList={saveList}
              togglePokemon={togglePokemon}
              uploadList={uploadList}
              retryCatalogue={loadCatalogue}
            />
          )}

          {view.name === 'detail' && activeList && (
            <>
              <div className="content-toolbar">
                <button className="ghost-button" onClick={() => setView({ name: 'home' })}>
                  <ArrowLeft size={18} />
                  Back
                </button>
                <button className="primary-button" onClick={() => void handleDownload()}>
                  <Download size={18} />
                  Download JSON
                </button>
              </div>

              <div className="pokemon-grid detail-grid">
                {activeList.pokemons.map((pokemon) => (
                  <ReadonlyPokemonCard pokemon={pokemon} key={pokemon.pokeApiId} />
                ))}
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  );
}

type CreateCollectionViewProps = {
  catalogue: Pokemon[];
  loading: boolean;
  listName: string;
  selected: SelectedPokemon[];
  selectedIds: Set<number>;
  totalWeight: number;
  speciesCount: number;
  saveRequirementMessages: string[];
  setListName: (value: string) => void;
  saveList: () => void;
  togglePokemon: (pokemon: Pokemon | SelectedPokemon) => void;
  uploadList: (event: ChangeEvent<HTMLInputElement>) => void;
  retryCatalogue: () => Promise<void>;
};

const CreateCollectionView = memo(function CreateCollectionView({
  catalogue,
  loading,
  listName,
  selected,
  selectedIds,
  totalWeight,
  speciesCount,
  saveRequirementMessages,
  setListName,
  saveList,
  togglePokemon,
  uploadList,
  retryCatalogue,
}: CreateCollectionViewProps) {
  return (
    <div className="builder-grid">
      <section className="catalogue-panel">
        <div className="content-toolbar">
          <div>
            <h2>Pokemon Catalogue</h2>
            <p>{loading ? 'Loading from PokeAPI...' : `${catalogue.length} Pokemon available`}</p>
          </div>
          <button className="ghost-icon-button" title="Retry catalogue" onClick={() => void retryCatalogue()}>
            <RefreshCw size={18} />
          </button>
        </div>

        {catalogue.length > 0 && (
          <div className="pokemon-grid">
            {catalogue.map((pokemon) => (
              <PokemonCard
                isSelected={selectedIds.has(pokemon.pokeApiId)}
                key={pokemon.pokeApiId}
                onToggle={togglePokemon}
                pokemon={pokemon}
              />
            ))}
          </div>
        )}

        {!loading && catalogue.length === 0 && (
          <div className="empty-state">
            Pokemon could not be loaded right now. Check the backend connection or try again.
            <button className="secondary-button" onClick={() => void retryCatalogue()}>
              <RefreshCw size={18} />
              Retry
            </button>
          </div>
        )}
      </section>

      <aside className="selection-panel">
        <div className="field">
          <label htmlFor="list-name">List name</label>
          <input
            id="list-name"
            className={!listName.trim() ? 'invalid-input' : ''}
            value={listName}
            onChange={(event) => setListName(event.target.value)}
            placeholder="Kanto starters and friends"
          />
        </div>

        <div className="stats">
          <div>
            <span>Species</span>
            <strong>{speciesCount}/3</strong>
          </div>
          <div>
            <span>Weight</span>
            <strong>{totalWeight}/1300 hg</strong>
          </div>
        </div>

        <div className="selected-list">
          {selected.map((pokemon) => (
            <SelectedPokemonRow
              key={pokemon.pokeApiId}
              pokemon={pokemon}
              onToggle={togglePokemon}
            />
          ))}
          {selected.length === 0 && <p>No Pokemon selected.</p>}
        </div>

        <div className={`rule-box ${saveRequirementMessages.length === 0 ? 'valid' : ''}`}>
          {saveRequirementMessages.length === 0 ? (
            <>
              <CheckCircle2 size={18} />
              This list is ready to save.
            </>
          ) : (
            <>
              <AlertCircle size={18} />
              <span>{saveRequirementMessages.join(' ')}</span>
            </>
          )}
        </div>

        <div className="actions">
          <label className="secondary-button">
            <Upload size={18} />
            Upload
            <input type="file" accept="application/json,.json" onChange={uploadList} hidden />
          </label>
          <button className="primary-button" onClick={saveList}>
            Save
          </button>
        </div>
      </aside>
    </div>
  );
});

const SavedListCard = memo(function SavedListCard({
  list,
  onOpen,
}: {
  list: PokemonList;
  onOpen: (id: string) => void;
}) {
  const handleOpen = useCallback(() => onOpen(list._id), [list._id, onOpen]);

  return (
    <button className="list-card animated-card" onClick={handleOpen}>
      <span className="list-icon">
        <Sparkles size={22} />
      </span>
      <strong>{list.name}</strong>
      <small>{list.pokemons.length} Pokemon</small>
      <em>{new Date(list.createdAt).toLocaleString()}</em>
    </button>
  );
});

const PokemonCard = memo(function PokemonCard({
  pokemon,
  isSelected,
  onToggle,
}: {
  pokemon: Pokemon;
  isSelected: boolean;
  onToggle: (pokemon: Pokemon) => void;
}) {
  const typeLabel = useMemo(() => pokemon.types?.map(formatName).join(' / '), [pokemon.types]);
  const handleClick = useCallback(() => onToggle(pokemon), [onToggle, pokemon]);

  return (
    <button
      className={`pokemon-card animated-card ${isSelected ? 'selected' : ''}`}
      onClick={handleClick}
    >
      <span className="favorite-chip">
        <Heart size={16} />
      </span>
      {pokemon.spriteUrl && <img src={pokemon.spriteUrl} alt="" loading="lazy" />}
      <strong>{formatName(pokemon.name)}</strong>
      <span>{pokemon.weight} hg</span>
      <small>{typeLabel}</small>
    </button>
  );
});

const ReadonlyPokemonCard = memo(function ReadonlyPokemonCard({
  pokemon,
}: {
  pokemon: SelectedPokemon;
}) {
  return (
    <div className="pokemon-card readonly animated-card">
      {pokemon.spriteUrl && <img src={pokemon.spriteUrl} alt="" loading="lazy" />}
      <strong>{formatName(pokemon.name)}</strong>
      <span>{pokemon.weight} hg</span>
      <small>{formatName(pokemon.species)}</small>
    </div>
  );
});

const SelectedPokemonRow = memo(function SelectedPokemonRow({
  pokemon,
  onToggle,
}: {
  pokemon: SelectedPokemon;
  onToggle: (pokemon: SelectedPokemon) => void;
}) {
  const handleClick = useCallback(() => onToggle(pokemon), [onToggle, pokemon]);

  return (
    <button onClick={handleClick}>
      {formatName(pokemon.name)}
      <span>{pokemon.weight} hg</span>
    </button>
  );
});

const RecentPokemonRow = memo(function RecentPokemonRow({
  pokemon,
}: {
  pokemon: SelectedPokemon;
}) {
  return (
    <div className="recent-row">
      {pokemon.spriteUrl && <img src={pokemon.spriteUrl} alt="" loading="lazy" />}
      <div>
        <strong>{formatName(pokemon.name)}</strong>
        <small>{pokemon.weight} hg</small>
      </div>
    </div>
  );
});

function toSelectedPokemon(pokemon: Pokemon | SelectedPokemon): SelectedPokemon {
  return {
    pokeApiId: pokemon.pokeApiId,
    name: pokemon.name,
    species: pokemon.species,
    weight: pokemon.weight,
    spriteUrl: pokemon.spriteUrl,
  };
}

function formatName(value: string) {
  return value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}
