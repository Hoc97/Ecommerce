import { UserPayload } from '../../../models/payload/user.payload';
import { UserDocument } from '../../../models/schema/user.schema';

export interface IUserService {
  findOneById(id: string): Promise<UserDocument | null>;
  findAll(
    page: number,
    limit: number,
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
  }>;
  deleteUser(id: string): Promise<{ deleted: boolean }>;
}
