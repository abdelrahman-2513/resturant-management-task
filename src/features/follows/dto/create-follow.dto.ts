import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class CreateFollowDto {
  @ApiProperty({ description: 'User Mongo ObjectId' })
  @IsString()
  @IsNotEmpty()
  @IsMongoId()
  userId!: string;

  @ApiProperty({ description: 'Restaurant Mongo ObjectId' })
  @IsString()
  @IsNotEmpty()
  @IsMongoId()
  restaurantId!: string;
}
