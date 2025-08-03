import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserPayload } from '../../models/payload/user.payload';
import { UserDocument } from '../../models/schema/user.schema';
import { AdminGuard } from '../auth/guards/admin.guard';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { UserService } from './user.service';
@Controller({
  path: 'users',
  version: '1',
})
@ApiTags('Users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(JwtAccessGuard, AdminGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('page') page: number,
    @Query('limit') limit: number,
  ): Promise<{
    result: UserPayload[];
    metadata: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }> {
    return this.userService.findAll(page ? +page : 1, limit ? +limit : 10);
  }

  @Get(':id')
  @UseGuards(JwtAccessGuard, AdminGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', required: true, description: 'User ID' })
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 200, description: 'User found successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('id') id: string): Promise<UserDocument | null> {
    return this.userService.findOneById(id);
  }

  @Delete(':id')
  @UseGuards(JwtAccessGuard, AdminGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', required: true, description: 'User ID' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 204, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.userService.deleteUser(id);
  }
}
