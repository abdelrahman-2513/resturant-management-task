import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Restaurant } from '../../restaurants/schemas/restaurant.schema';
import { User } from '../../users/schemas/user.schema';

export type UserRestaurantFollowDocument = HydratedDocument<UserRestaurantFollow>;


@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'user_restaurant_follows' })
export class UserRestaurantFollow {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Restaurant.name, required: true, index: true })
  restaurantId!: Types.ObjectId;
}

export const UserRestaurantFollowSchema = SchemaFactory.createForClass(
  UserRestaurantFollow,
);

UserRestaurantFollowSchema.index({ userId: 1, restaurantId: 1 }, { unique: true });
