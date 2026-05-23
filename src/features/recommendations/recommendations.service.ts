import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserRestaurantFollow } from '../follows/schemas/user-restaurant-follow.schema';
import { Restaurant } from '../restaurants/schemas/restaurant.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import {
  RecommendationRestaurantDto,
  RecommendationUserDto,
  RecommendationsResponseDto,
} from './dto/recommendation-response.dto';

interface AggregationResult {
  similarUsers: RecommendationUserDto[];
  recommendedRestaurants: RecommendationRestaurantDto[];
}

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Recommend restaurants for a user using a single MongoDB aggregation
   * pipeline that:
   *   Step 1 – finds OTHER users who share at least one favorite cuisine
   *   Step 2 – aggregates the distinct restaurants those users follow
   *   Step 3 – returns both lists in one response
   */
  async getRecommendationsForUser(
    userId: string,
  ): Promise<RecommendationsResponseDto> {
    const userObjectId = new Types.ObjectId(userId);

    const userExists = await this.userModel.exists({ _id: userObjectId });
    if (!userExists) {
      throw new NotFoundException(`User "${userId}" not found`);
    }

    const followsCollection = this.collectionName(UserRestaurantFollow.name, 'user_restaurant_follows');
    const restaurantsCollection = this.collectionName(Restaurant.name, 'restaurants');
    const usersCollection = this.collectionName(User.name, 'users');

    const results = await this.userModel
      .aggregate<AggregationResult>([
        { $match: { _id: userObjectId } },

        {
          $lookup: {
            from: usersCollection,
            let: { myCuisines: '$favoriteCuisines', myId: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $ne: ['$_id', '$$myId'] },
                      {
                        $gt: [
                          {
                            $size: {
                              $setIntersection: [
                                { $ifNull: ['$favoriteCuisines', []] },
                                { $ifNull: ['$$myCuisines', []] },
                              ],
                            },
                          },
                          0,
                        ],
                      },
                    ],
                  },
                },
              },
              {
                $project: {
                  _id: 1,
                  fullName: 1,
                  favoriteCuisines: 1,
                },
              },
            ],
            as: 'similarUsers',
          },
        },

        {
          $lookup: {
            from: followsCollection,
            let: { similarUserIds: '$similarUsers._id' },
            pipeline: [
              {
                $match: {
                  $expr: { $in: ['$userId', '$$similarUserIds'] },
                },
              },
              { $group: { _id: '$restaurantId' } },
              {
                $lookup: {
                  from: restaurantsCollection,
                  localField: '_id',
                  foreignField: '_id',
                  as: 'restaurant',
                },
              },
              { $unwind: '$restaurant' },
              { $replaceRoot: { newRoot: '$restaurant' } },
              {
                $project: {
                  _id: 1,
                  nameEn: 1,
                  nameAr: 1,
                  uniqueName: 1,
                  cuisines: 1,
                  location: 1,
                },
              },
            ],
            as: 'recommendedRestaurants',
          },
        },

        {
          $project: {
            _id: 0,
            similarUsers: 1,
            recommendedRestaurants: 1,
          },
        },
      ])
      .exec();

    const first = results[0];
    return {
      similarUsers: first?.similarUsers ?? [],
      recommendedRestaurants: first?.recommendedRestaurants ?? [],
    };
  }

  private collectionName(modelName: string, fallback: string): string {
    return this.userModel.db.models[modelName]?.collection?.name ?? fallback;
  }
}
