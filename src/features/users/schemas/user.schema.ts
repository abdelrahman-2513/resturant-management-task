import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Cuisine } from '../../../common/enums/cuisine.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, required: true, trim: true })
  fullName!: string;

  @Prop({
    type: [String],
    enum: Object.values(Cuisine),
    default: [],
    validate: {
      validator: (v: Cuisine[]) => new Set(v).size === v.length,
      message: 'favoriteCuisines must be unique',
    },
  })
  favoriteCuisines!: Cuisine[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ favoriteCuisines: 1 });
