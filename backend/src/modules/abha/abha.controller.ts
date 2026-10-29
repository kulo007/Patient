import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AbhaService } from './abha.service.js';
import {
  LinkOtpDto,
  LinkVerifyDto,
  CreateAadhaarOtpDto,
  CreateVerifyOtpDto,
  CreateMobileDto,
  CreateAddressDto,
} from './dto/abha.dto.js';

@Controller('abha')
export class AbhaController {
  constructor(private readonly abhaService: AbhaService) {}

  // ─── Flow A: Link Existing ABHA ───────────────────────────────────────────

  @Post('link/otp')
  @HttpCode(HttpStatus.OK)
  async requestLinkOtp(@Request() req: any, @Body() dto: LinkOtpDto) {
    return this.abhaService.requestLinkOtp(req.user.sub, dto);
  }

  @Post('link/verify')
  @HttpCode(HttpStatus.OK)
  async verifyLinkOtp(@Request() req: any, @Body() dto: LinkVerifyDto) {
    return this.abhaService.verifyLinkOtp(req.user.sub, dto, req.ip);
  }

  // ─── Flow B: Create New ABHA ──────────────────────────────────────────────

  @Post('create/aadhaar-otp')
  @HttpCode(HttpStatus.OK)
  async requestCreateAadhaarOtp(
    @Request() req: any,
    @Body() dto: CreateAadhaarOtpDto,
  ) {
    return this.abhaService.requestCreateAadhaarOtp(
      req.user.sub,
      dto,
      req.ip,
    );
  }

  @Post('create/verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyCreateOtp(
    @Request() req: any,
    @Body() dto: CreateVerifyOtpDto,
  ) {
    return this.abhaService.verifyCreateOtp(req.user.sub, dto);
  }

  @Post('create/mobile')
  @HttpCode(HttpStatus.OK)
  async saveCreateMobile(
    @Request() req: any,
    @Body() dto: CreateMobileDto,
  ) {
    return this.abhaService.saveCreateMobile(req.user.sub, dto);
  }

  @Get('create/address-suggestions')
  async getAddressSuggestions(
    @Request() req: any,
    @Query('txnId') txnId: string,
  ) {
    return this.abhaService.getAddressSuggestions(req.user.sub, txnId);
  }

  @Post('create/address')
  @HttpCode(HttpStatus.OK)
  async createAddress(
    @Request() req: any,
    @Body() dto: CreateAddressDto,
  ) {
    return this.abhaService.createAddress(req.user.sub, dto, req.ip);
  }

  // ─── Profile, Unlink, Skip ────────────────────────────────────────────────

  @Get('me')
  async getMe(@Request() req: any) {
    return this.abhaService.getMe(req.user.sub);
  }

  @Delete('me')
  @HttpCode(HttpStatus.OK)
  async unlinkMe(@Request() req: any) {
    return this.abhaService.unlinkMe(req.user.sub);
  }

  @Post('skip')
  @HttpCode(HttpStatus.OK)
  async skip(@Request() req: any) {
    return this.abhaService.skip(req.user.sub);
  }
}
