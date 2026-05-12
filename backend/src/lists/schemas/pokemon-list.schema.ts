import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PokemonListDocument = HydratedDocument<PokemonList>;

@Schema({ _id: false })
export class SelectedPokemon {
  @Prop({ required: true })
  pokeApiId: number;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  species: string;

  @Prop({ required: true })
  weight: number;

  @Prop()
  spriteUrl?: string;
}

const SelectedPokemonSchema = SchemaFactory.createForClass(SelectedPokemon);

@Schema({ timestamps: true })
export class PokemonList {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, type: [SelectedPokemonSchema] })
  pokemons: SelectedPokemon[];
}

export const PokemonListSchema = SchemaFactory.createForClass(PokemonList);
