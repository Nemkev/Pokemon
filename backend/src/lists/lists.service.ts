import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateListDto } from './dto/create-list.dto';
import { PokemonList, PokemonListDocument } from './schemas/pokemon-list.schema';

@Injectable()
export class ListsService {
  constructor(
    @InjectModel(PokemonList.name)
    private readonly pokemonListModel: Model<PokemonListDocument>,
  ) {}

  async findAll() {
    try {
      return await this.pokemonListModel.find().sort({ createdAt: -1 }).lean().exec();
    } catch {
      throw new InternalServerErrorException('Unable to load Pokemon lists.');
    }
  }

  async findOne(id: string) {
    try {
      const list = await this.pokemonListModel.findById(id).lean().exec();

      if (!list) {
        throw new NotFoundException('Pokemon list was not found.');
      }

      return list;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Invalid Pokemon list id.');
    }
  }

  async create(createListDto: CreateListDto) {
    try {
      const created = await this.pokemonListModel.create(createListDto);
      return created.toObject();
    } catch {
      throw new InternalServerErrorException('Unable to save Pokemon list.');
    }
  }

  async getDownloadPayload(id: string) {
    try {
      const list = await this.findOne(id);

      return {
        name: list.name,
        pokemons: list.pokemons,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Unable to prepare Pokemon list download.');
    }
  }
}
