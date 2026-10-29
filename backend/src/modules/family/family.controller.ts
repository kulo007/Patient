import { Controller, Get, Post, Body, Request } from '@nestjs/common';
import { FamilyService } from './family.service.js';
import { AddFamilyMemberDto } from './dto/family.dto.js';

@Controller('family')
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get('members')
  async getMembers(@Request() req: any) {
    return this.familyService.getMembers(req.user.sub);
  }

  @Post('members')
  async addMember(@Request() req: any, @Body() body: AddFamilyMemberDto) {
    return this.familyService.addMember(req.user.sub, body);
  }
}
