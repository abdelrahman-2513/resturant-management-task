import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { UsersModule } from '../users/users.module';
import { FollowsController } from './follows.controller';
import { FollowsService } from './follows.service';
import {
  UserRestaurantFollow,
  UserRestaurantFollowSchema,
} from './schemas/user-restaurant-follow.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserRestaurantFollow.name, schema: UserRestaurantFollowSchema },
    ]),
    UsersModule,
    RestaurantsModule,
  ],
  controllers: [FollowsController],
  providers: [FollowsService],
  exports: [FollowsService, MongooseModule],
})
export class FollowsModule {}
