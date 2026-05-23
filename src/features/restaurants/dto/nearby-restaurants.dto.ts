import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

export const DEFAULT_NEARBY_RADIUS_METERS = 1000;

export class NearbyRestaurantsQueryDto {
  @ApiProperty({ example: 31.2357, description: 'Latitude in decimal degrees' })
  @Type(() => Number)
  @IsNumber()
  @IsLatitude()
  latitude!: number;

  @ApiProperty({ example: 30.0444, description: 'Longitude in decimal degrees' })
  @Type(() => Number)
  @IsNumber()
  @IsLongitude()
  longitude!: number;

  @ApiPropertyOptional({
    example: DEFAULT_NEARBY_RADIUS_METERS,
    default: DEFAULT_NEARBY_RADIUS_METERS,
    minimum: 1,
    maximum: 50_000,
    description: 'Search radius in meters (defaults to 1000m as per spec).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50_000)
  radius?: number;

  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit: number = 50;
}
