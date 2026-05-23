import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import slugify from 'slugify';
import {
  PaginatedResult,
  PaginationQueryDto,
} from '../../common/dto/pagination.dto';
import { Cuisine } from '../../common/enums/cuisine.enum';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import {
  DEFAULT_NEARBY_RADIUS_METERS,
  NearbyRestaurantsQueryDto,
} from './dto/nearby-restaurants.dto';
import { Restaurant, RestaurantDocument } from './schemas/restaurant.schema';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name)
    private readonly restaurantModel: Model<RestaurantDocument>,
  ) {}

  async create(dto: CreateRestaurantDto): Promise<RestaurantDocument> {
    const uniqueName = await this.resolveUniqueName(dto.uniqueName, dto.nameEn);

    const existing = await this.restaurantModel
      .findOne({ uniqueName })
      .lean()
      .exec();

    if (existing) {
      throw new ConflictException(
        `A restaurant with uniqueName "${uniqueName}" already exists.`,
      );
    }

    try {
      return await this.restaurantModel.create({
        nameEn: dto.nameEn,
        nameAr: dto.nameAr,
        uniqueName,
        cuisines: dto.cuisines,
        location: {
          type: 'Point',
          coordinates: [dto.location.longitude, dto.location.latitude],
        },
      });
    } catch (err) {
      if (this.isDuplicateKeyError(err)) {
        throw new ConflictException(
          `A restaurant with uniqueName "${uniqueName}" already exists.`,
        );
      }
      throw err;
    }
  }

  async list(
    pagination: PaginationQueryDto,
    cuisine?: Cuisine,
  ): Promise<PaginatedResult<RestaurantDocument>> {
    const filter: QueryFilter<RestaurantDocument> = {};
    if (cuisine) {
      (filter as Record<string, unknown>).cuisines = cuisine;
    }

    const [items, total] = await Promise.all([
      this.restaurantModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .exec(),
      this.restaurantModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      meta: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.max(1, Math.ceil(total / pagination.limit)),
      },
    };
  }

  /**
   * Look up by Mongo ObjectId when the value looks like one, otherwise treat
   * the value as the unique slug. This keeps one endpoint for both lookups.
   */
  async findByIdOrUniqueName(idOrSlug: string): Promise<RestaurantDocument> {
    const filter: QueryFilter<RestaurantDocument> = Types.ObjectId.isValid(idOrSlug)
      ? ({ _id: new Types.ObjectId(idOrSlug) } as QueryFilter<RestaurantDocument>)
      : ({ uniqueName: idOrSlug.toLowerCase() } as QueryFilter<RestaurantDocument>);

    const restaurant = await this.restaurantModel.findOne(filter).exec();
    if (!restaurant) {
      throw new NotFoundException(`Restaurant "${idOrSlug}" not found`);
    }
    return restaurant;
  }

  /**
   * Geospatial search powered by a 2dsphere index on `location`.
   * Default radius is 1000m to match the assessment requirement.
   */
  async findNearby(query: NearbyRestaurantsQueryDto): Promise<RestaurantDocument[]> {
    const radius = query.radius ?? DEFAULT_NEARBY_RADIUS_METERS;

    return this.restaurantModel
      .find({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [query.longitude, query.latitude],
            },
            $maxDistance: radius,
          },
        },
      })
      .limit(query.limit)
      .exec();
  }

  private async resolveUniqueName(
    provided: string | undefined,
    nameEn: string,
  ): Promise<string> {
    if (provided) {
      return provided.toLowerCase().trim();
    }

    const base = slugify(nameEn, { lower: true, strict: true, trim: true });
    if (!base) {
      throw new ConflictException(
        'Unable to derive uniqueName from nameEn. Please provide uniqueName explicitly.',
      );
    }

    let candidate = base;
    let attempt = 1;
    while (await this.restaurantModel.exists({ uniqueName: candidate })) {
      attempt += 1;
      candidate = `${base}-${attempt}`;
      if (attempt > 50) {
        throw new ConflictException(
          'Unable to derive a unique slug for this restaurant; supply uniqueName explicitly.',
        );
      }
    }
    return candidate;
  }

  private isDuplicateKeyError(err: unknown): boolean {
    return (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    );
  }
}
