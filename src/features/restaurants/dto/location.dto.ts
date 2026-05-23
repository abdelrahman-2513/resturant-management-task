import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber } from 'class-validator';

export class LocationDto {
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
}
