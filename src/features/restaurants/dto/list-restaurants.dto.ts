import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';
import { Cuisine } from '../../../common/enums/cuisine.enum';

export class ListRestaurantsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: Cuisine,
    description: 'Filter restaurants that include this cuisine.',
  })
  @IsOptional()
  @IsEnum(Cuisine)
  cuisine?: Cuisine;
}
