import { Controller, Get, Param, Post, Request } from '@nestjs/common';
import { HospitalsService } from './hospitals.service.js';
import { Public } from '../../common/decorators/public.decorator.js';

@Controller('hospitals')
export class HospitalsController {
  constructor(private readonly hospitals: HospitalsService) {}

  @Public()
  @Get()
  listActive() {
    return this.hospitals.listActive();
  }

  @Post(':hospitalId/membership-requests')
  requestMembership(@Request() req: { user: { sub: string } }, @Param('hospitalId') hospitalId: string) {
    return this.hospitals.requestMembership(req.user.sub, hospitalId);
  }

  @Get('me/memberships')
  getMyMemberships(@Request() req: { user: { sub: string } }) {
    return this.hospitals.listMyMemberships(req.user.sub);
  }
}
