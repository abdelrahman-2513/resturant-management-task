import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Cuisine } from '../../../common/enums/cuisine.enum';
import { LocationDto } from './location.dto';

export class CreateRestaurantDto {
  @ApiProperty({ example: 'Sultan Burger', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(120)
  nameEn!: string;

  @ApiProperty({ example: 'برجر السلطان', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(120)
  nameAr!: string;

  @ApiProperty({
    example: 'sultan-burger',
    description:
      'URL-friendly unique identifier. Lowercase letters, numbers and dashes only. ' +
      'Auto-generated from nameEn when omitted.',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'uniqueName must be a lowercase slug (a-z, 0-9 and dashes)',
  })
  uniqueName?: string;

  @ApiProperty({
    enum: Cuisine,
    isArray: true,
    minItems: 1,
    maxItems: 3,
    example: [Cuisine.BURGERS, Cuisine.AMERICAN],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  @ArrayUnique()
  @IsEnum(Cuisine, { each: true })
  cuisines!: Cuisine[];

  @ApiProperty({ type: LocationDto })
  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  location!: LocationDto;
}
