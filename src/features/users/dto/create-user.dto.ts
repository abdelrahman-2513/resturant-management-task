import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Cuisine } from '../../../common/enums/cuisine.enum';

export class CreateUserDto {
  @ApiProperty({ example: 'Abdelrahman Hassen', minLength: 2, maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @ApiPropertyOptional({
    enum: Cuisine,
    isArray: true,
    maxItems: Object.values(Cuisine).length,
    example: [Cuisine.BURGERS, Cuisine.ITALIAN],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(Object.values(Cuisine).length)
  @ArrayUnique()
  @IsEnum(Cuisine, { each: true })
  favoriteCuisines?: Cuisine[];
}
