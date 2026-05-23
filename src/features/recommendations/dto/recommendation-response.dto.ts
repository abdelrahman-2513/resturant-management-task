import { ApiProperty } from '@nestjs/swagger';
import { Cuisine } from '../../../common/enums/cuisine.enum';

export class RecommendationUserDto {
  @ApiProperty({ description: 'User Mongo ObjectId as string' })
  _id!: string;

  @ApiProperty()
  fullName!: string;

  @ApiProperty({ enum: Cuisine, isArray: true })
  favoriteCuisines!: Cuisine[];
}

export class RecommendationLocationDto {
  @ApiProperty({ example: 'Point' })
  type!: 'Point';

  @ApiProperty({
    type: [Number],
    description: '[longitude, latitude]',
    example: [30.0444, 31.2357],
  })
  coordinates!: [number, number];
}

export class RecommendationRestaurantDto {
  @ApiProperty()
  _id!: string;

  @ApiProperty()
  nameEn!: string;

  @ApiProperty()
  nameAr!: string;

  @ApiProperty()
  uniqueName!: string;

  @ApiProperty({ enum: Cuisine, isArray: true })
  cuisines!: Cuisine[];

  @ApiProperty({ type: RecommendationLocationDto })
  location!: RecommendationLocationDto;
}

export class RecommendationsResponseDto {
  @ApiProperty({
    description: 'Users who share at least one favorite cuisine with the input user.',
    type: [RecommendationUserDto],
  })
  similarUsers!: RecommendationUserDto[];

  @ApiProperty({
    description: 'Distinct restaurants followed by similar users.',
    type: [RecommendationRestaurantDto],
  })
  recommendedRestaurants!: RecommendationRestaurantDto[];
}
