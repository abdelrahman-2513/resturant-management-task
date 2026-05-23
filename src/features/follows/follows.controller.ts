import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateFollowDto } from './dto/create-follow.dto';
import { FollowsService } from './follows.service';

@ApiTags('Follows')
@Controller()
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post('follows')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Follow a restaurant' })
  @ApiCreatedResponse({ description: 'Follow created.' })
  follow(@Body() dto: CreateFollowDto) {
    return this.followsService.follow(dto);
  }

  @Delete('follows/:userId/:restaurantId')
  @ApiOperation({ summary: 'Unfollow a restaurant' })
  @ApiParam({ name: 'userId' })
  @ApiParam({ name: 'restaurantId' })
  @ApiOkResponse({ description: 'Follow removed.' })
  unfollow(
    @Param('userId') userId: string,
    @Param('restaurantId') restaurantId: string,
  ) {
    return this.followsService.unfollow(userId, restaurantId);
  }

  @Get('users/:userId/followed-restaurants')
  @ApiOperation({ summary: 'List restaurants a user follows' })
  @ApiParam({ name: 'userId' })
  @ApiOkResponse({ description: 'List of restaurants the user follows.' })
  followedRestaurants(@Param('userId') userId: string) {
    return this.followsService.listFollowedRestaurants(userId);
  }

  @Get('restaurants/:restaurantId/followers')
  @ApiOperation({ summary: 'List users following a restaurant' })
  @ApiParam({ name: 'restaurantId' })
  @ApiOkResponse({ description: 'List of users following the restaurant.' })
  restaurantFollowers(
    @Param('restaurantId') restaurantId: string,
  ) {
    return this.followsService.listRestaurantFollowers(restaurantId.toString());
  }
}
