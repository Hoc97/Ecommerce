import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDocument } from '../../models/schema/user.schema';
import { IUserService } from './interfaces/user.interface';

@Injectable()
export class UserService implements IUserService {
  constructor(
    @InjectModel('User')
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findOneById(id: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ _id: id, isDeleted: { $ne: true } })
      .select('-password -accessToken -refreshToken')
      .exec();
  }

  async findAll(page: number = 1, limit: number = 10) {
    const filter: any = {};

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.userModel
        .find({ isDeleted: { $ne: true } })
        .select('id email firstName lastName roles')
        .skip(skip)
        .limit(limit)
        .exec(),
      this.userModel.countDocuments({ isDeleted: { $ne: true } }),
    ]);
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      result: users,
      metadata: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    };
  }

  async deleteUser(id: string): Promise<{ deleted: boolean }> {
    const result = await this.userModel.updateOne({ _id: id }, { $set: { isDeleted: true, deletedAt: new Date() } });
    if (result.matchedCount === 0) {
      throw new NotFoundException('User not found');
    }
    return { deleted: true };
  }
}
