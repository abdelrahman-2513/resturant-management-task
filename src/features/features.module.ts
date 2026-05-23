import { Module } from '@nestjs/common';
import { FollowsModule } from './follows/follows.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    RestaurantsModule,
    UsersModule,
    FollowsModule,
    RecommendationsModule,
  ],
})
export class FeaturesModule {}
