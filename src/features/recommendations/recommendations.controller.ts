import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { RecommendationsResponseDto } from './dto/recommendation-response.dto';
import { RecommendationsService } from './recommendations.service';

@ApiTags('Recommendations')
@Controller('users/:userId/recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get restaurant recommendations for a user',
    description:
      'Step 1 – find users sharing at least one favorite cuisine. ' +
      'Step 2 – aggregate the distinct restaurants those users follow. ' +
      'Step 3 – return both lists. Implemented as a single MongoDB aggregation pipeline.',
  })
  @ApiParam({ name: 'userId', description: 'User Mongo ObjectId' })
  @ApiOkResponse({
    description: 'Similar users and their followed restaurants.',
    type: RecommendationsResponseDto,
  })
  recommend(
    @Param('userId') userId: string,
  ): Promise<RecommendationsResponseDto> {
    return this.recommendationsService.getRecommendationsForUser(
      userId,
    );
  }
}
