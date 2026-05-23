import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { ListRestaurantsQueryDto } from './dto/list-restaurants.dto';
import { NearbyRestaurantsQueryDto } from './dto/nearby-restaurants.dto';
import { RestaurantsService } from './restaurants.service';

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new restaurant' })
  @ApiCreatedResponse({ description: 'Restaurant created successfully.' })
  create(@Body() dto: CreateRestaurantDto) {
    return this.restaurantsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List restaurants with optional cuisine filter and pagination',
  })
  @ApiOkResponse({ description: 'Paginated list of restaurants.' })
  list(@Query() query: ListRestaurantsQueryDto) {
    return this.restaurantsService.list(query, query.cuisine);
  }

  @Get('nearby')
  @ApiOperation({
    summary: 'Find restaurants within a radius (default 1KM) of a coordinate',
    description:
      'Powered by MongoDB $near against a 2dsphere index on the location field.',
  })
  @ApiOkResponse({ description: 'Restaurants ordered by distance.' })
  nearby(@Query() query: NearbyRestaurantsQueryDto) {
    return this.restaurantsService.findNearby(query);
  }

  @Get(':idOrUniqueName')
  @ApiOperation({ summary: 'Get restaurant by Mongo ObjectId or unique slug' })
  @ApiParam({
    name: 'idOrUniqueName',
    description: 'Restaurant Mongo ObjectId or uniqueName slug.',
    example: 'sultan-burger',
  })
  @ApiOkResponse({ description: 'Restaurant detail.' })
  getOne(@Param('idOrUniqueName') idOrUniqueName: string) {
    return this.restaurantsService.findByIdOrUniqueName(idOrUniqueName);
  }
}
