import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Logger } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { AppModule } from '../src/app.module';
import { Cuisine } from '../src/common/enums/cuisine.enum';
import {
  Restaurant,
  RestaurantDocument,
} from '../src/features/restaurants/schemas/restaurant.schema';
import { User, UserDocument } from '../src/features/users/schemas/user.schema';
import {
  UserRestaurantFollow,
  UserRestaurantFollowDocument,
} from '../src/features/follows/schemas/user-restaurant-follow.schema';

interface RestaurantSeed {
  nameEn: string;
  nameAr: string;
  uniqueName: string;
  cuisines: Cuisine[];
  longitude: number;
  latitude: number;
}

interface UserSeed {
  fullName: string;
  favoriteCuisines: Cuisine[];
}

const RESTAURANT_SEEDS: RestaurantSeed[] = [
  {
    nameEn: 'Sultan Burger',
    nameAr: 'برجر السلطان',
    uniqueName: 'sultan-burger',
    cuisines: [Cuisine.BURGERS, Cuisine.AMERICAN],
    longitude: 31.2357,
    latitude: 30.0444,
  },
  {
    nameEn: 'Tokyo Bites',
    nameAr: 'لقمات طوكيو',
    uniqueName: 'tokyo-bites',
    cuisines: [Cuisine.JAPANESE, Cuisine.ASIAN],
    longitude: 31.2367,
    latitude: 30.0454,
  },
  {
    nameEn: 'Crispy Chick',
    nameAr: 'كرسبي تشيك',
    uniqueName: 'crispy-chick',
    cuisines: [Cuisine.FRIED, Cuisine.AMERICAN],
    longitude: 31.2402,
    latitude: 30.0461,
  },
  {
    nameEn: 'Mama Italia',
    nameAr: 'ماما إيطاليا',
    uniqueName: 'mama-italia',
    cuisines: [Cuisine.ITALIAN, Cuisine.PIZZA],
    longitude: 31.2500,
    latitude: 30.0500,
  },
  {
    nameEn: 'Cairo Grill',
    nameAr: 'مشاوي القاهرة',
    uniqueName: 'cairo-grill',
    cuisines: [Cuisine.ARABIC, Cuisine.MEDITERRANEAN],
    longitude: 31.2380,
    latitude: 30.0470,
  },
];

const USER_SEEDS: UserSeed[] = [
  { fullName: 'Abdelrahman Hassen', favoriteCuisines: [Cuisine.BURGERS, Cuisine.ITALIAN] },
  { fullName: 'Sara Ahmed', favoriteCuisines: [Cuisine.ITALIAN, Cuisine.PIZZA] },
  { fullName: 'Khaled Mahmoud', favoriteCuisines: [Cuisine.BURGERS, Cuisine.AMERICAN] },
  { fullName: 'Layla Hassan', favoriteCuisines: [Cuisine.JAPANESE, Cuisine.ASIAN] },
  { fullName: 'Omar Tarek', favoriteCuisines: [Cuisine.ARABIC] },
];

async function seed(): Promise<void> {
  const logger = new Logger('Seed');

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  const restaurantModel = app.get<Model<RestaurantDocument>>(
    getModelToken(Restaurant.name),
  );
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
  const followModel = app.get<Model<UserRestaurantFollowDocument>>(
    getModelToken(UserRestaurantFollow.name),
  );

  logger.log('Clearing existing seed data...');
  await Promise.all([
    restaurantModel.deleteMany({}),
    userModel.deleteMany({}),
    followModel.deleteMany({}),
  ]);

  logger.log(`Inserting ${RESTAURANT_SEEDS.length} restaurants...`);
  const restaurants = await restaurantModel.insertMany(
    RESTAURANT_SEEDS.map((r) => ({
      nameEn: r.nameEn,
      nameAr: r.nameAr,
      uniqueName: r.uniqueName,
      cuisines: r.cuisines,
      location: { type: 'Point', coordinates: [r.longitude, r.latitude] },
    })),
  );

  logger.log(`Inserting ${USER_SEEDS.length} users...`);
  const users = await userModel.insertMany(USER_SEEDS);

  const byName = new Map(restaurants.map((r) => [r.uniqueName, r._id]));

  const follows: Array<{ userId: Types.ObjectId; restaurantId: Types.ObjectId }> = [
    { userId: users[0]._id, restaurantId: byName.get('sultan-burger')! },
    { userId: users[0]._id, restaurantId: byName.get('mama-italia')! },
    { userId: users[1]._id, restaurantId: byName.get('mama-italia')! },
    { userId: users[1]._id, restaurantId: byName.get('cairo-grill')! },
    { userId: users[2]._id, restaurantId: byName.get('sultan-burger')! },
    { userId: users[2]._id, restaurantId: byName.get('crispy-chick')! },
    { userId: users[3]._id, restaurantId: byName.get('tokyo-bites')! },
    { userId: users[4]._id, restaurantId: byName.get('cairo-grill')! },
  ];

  logger.log(`Inserting ${follows.length} follows...`);
  await followModel.insertMany(follows);

  logger.log('Seed completed successfully.');
  logger.log(`User IDs:\n${users.map((u) => `  ${u.fullName}: ${u._id.toString()}`).join('\n')}`);

  await app.close();
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err);
  process.exit(1);
});
