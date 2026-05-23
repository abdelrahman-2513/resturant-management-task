import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Restaurant,
  RestaurantDocument,
} from '../restaurants/schemas/restaurant.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateFollowDto } from './dto/create-follow.dto';
import {
  UserRestaurantFollow,
  UserRestaurantFollowDocument,
} from './schemas/user-restaurant-follow.schema';

@Injectable()
export class FollowsService {
  constructor(
    @InjectModel(UserRestaurantFollow.name)
    private readonly followModel: Model<UserRestaurantFollowDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Restaurant.name)
    private readonly restaurantModel: Model<RestaurantDocument>,
  ) {}

  async follow(dto: CreateFollowDto): Promise<UserRestaurantFollowDocument> {
    const userId = new Types.ObjectId(dto.userId);
    const restaurantId = new Types.ObjectId(dto.restaurantId);

    await this.ensureUserAndRestaurantExist(userId, restaurantId);

    try {
      return await this.followModel.create({ userId, restaurantId });
    } catch (err) {
      if (this.isDuplicateKeyError(err)) {
        throw new ConflictException('User already follows this restaurant');
      }
      throw err;
    }
  }

  async unfollow(userId: string, restaurantId: string): Promise<{ message: string }> {
    const result = await this.followModel
      .deleteOne({
        userId: new Types.ObjectId(userId),
        restaurantId: new Types.ObjectId(restaurantId),
      })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Follow relationship not found');
    }
    return { message: 'Unfollowed successfully' };
  }

  async listFollowedRestaurants(userId: string): Promise<RestaurantDocument[]> {
    const userObjectId = new Types.ObjectId(userId);
    await this.ensureUserExists(userObjectId);

    const follows = await this.followModel
      .find({ userId: userObjectId })
      .populate<{ restaurantId: RestaurantDocument }>('restaurantId')
      .lean()
      .exec();

    return follows
      .map((f) => f.restaurantId)
      .filter((r): r is RestaurantDocument => Boolean(r));
  }

  async listRestaurantFollowers(restaurantId: string): Promise<UserDocument[]> {
    const restaurantObjectId = new Types.ObjectId(restaurantId);
    await this.ensureRestaurantExists(restaurantObjectId);

    const follows = await this.followModel
      .find({ restaurantId: restaurantObjectId })
      .populate<{ userId: UserDocument }>('userId')
      .lean()
      .exec();

    return follows
      .map((f) => f.userId)
      .filter((u): u is UserDocument => Boolean(u));
  }

  private async ensureUserAndRestaurantExist(
    userId: Types.ObjectId,
    restaurantId: Types.ObjectId,
  ): Promise<void> {
    const [userExists, restaurantExists] = await Promise.all([
      this.userModel.exists({ _id: userId }),
      this.restaurantModel.exists({ _id: restaurantId }),
    ]);
    if (!userExists) {
      throw new NotFoundException(`User "${userId.toString()}" not found`);
    }
    if (!restaurantExists) {
      throw new NotFoundException(
        `Restaurant "${restaurantId.toString()}" not found`,
      );
    }
  }

  private async ensureUserExists(userId: Types.ObjectId): Promise<void> {
    const exists = await this.userModel.exists({ _id: userId });
    if (!exists) {
      throw new NotFoundException(`User "${userId.toString()}" not found`);
    }
  }

  private async ensureRestaurantExists(
    restaurantId: Types.ObjectId,
  ): Promise<void> {
    const exists = await this.restaurantModel.exists({ _id: restaurantId });
    if (!exists) {
      throw new NotFoundException(
        `Restaurant "${restaurantId.toString()}" not found`,
      );
    }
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
