import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Cuisine } from '../../../common/enums/cuisine.enum';

export type RestaurantDocument = HydratedDocument<Restaurant>;

/**
 * GeoJSON Point: MongoDB requires `type: 'Point'` and `[longitude, latitude]`
 * coordinates for `$near` / `$geoWithin` queries against a 2dsphere index.
 */
@Schema({ _id: false })
export class GeoPoint {
  @Prop({ type: String, enum: ['Point'], default: 'Point', required: true })
  type!: 'Point';

  @Prop({ type: [Number], required: true })
  coordinates!: [number, number];
}

export const GeoPointSchema = SchemaFactory.createForClass(GeoPoint);

@Schema({ timestamps: true, collection: 'restaurants' })
export class Restaurant {
  @Prop({ type: String, required: true, trim: true })
  nameEn!: string;

  @Prop({ type: String, required: true, trim: true })
  nameAr!: string;

  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  uniqueName!: string;

  @Prop({
    type: [String],
    enum: Object.values(Cuisine),
    required: true,
    validate: [
      {
        validator: (v: Cuisine[]) => Array.isArray(v) && v.length >= 1 && v.length <= 3,
        message: 'A restaurant must have between 1 and 3 cuisines',
      },
      {
        validator: (v: Cuisine[]) => new Set(v).size === v.length,
        message: 'Cuisines must be unique',
      },
    ],
  })
  cuisines!: Cuisine[];

  @Prop({ type: GeoPointSchema, required: true })
  location!: GeoPoint;
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

RestaurantSchema.index({ location: '2dsphere' });
RestaurantSchema.index({ cuisines: 1 });
