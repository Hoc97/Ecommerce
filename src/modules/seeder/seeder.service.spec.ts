import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { UserDocument } from '../user/schema/user.schema';
import { SeederService } from './seeder.service';

describe('SeederService', () => {
  let service: SeederService;
  let userModel: Model<UserDocument>;
  let configService: ConfigService;

  const mockUserModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const mockConfigService = {
    getOrThrow: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeederService,
        {
          provide: getModelToken('User'),
          useValue: mockUserModel,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<SeederService>(SeederService);
    userModel = module.get<Model<UserDocument>>(getModelToken('User'));
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('seedAdmin', () => {
    it('should not create admin if already exists', async () => {
      const mockAdmin = { email: 'admin@example.com' };
      mockUserModel.findOne.mockResolvedValue(mockAdmin);
      mockConfigService.getOrThrow.mockReturnValue('admin@example.com');

      await service.seedAdmin();

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'admin@example.com' });
      expect(mockUserModel.create).not.toHaveBeenCalled();
    });

    it('should create admin if not exists', async () => {
      mockUserModel.findOne.mockResolvedValue(null);
      mockConfigService.getOrThrow.mockReturnValueOnce('admin@example.com').mockReturnValueOnce('password123');

      const mockSalt = 'salt';
      const mockHashedPassword = 'hashedPassword';

      jest.spyOn(bcrypt, 'genSalt').mockResolvedValue(mockSalt as never);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue(mockHashedPassword as never);

      await service.seedAdmin();

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'admin@example.com' });
      expect(mockUserModel.create).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: mockHashedPassword,
        roles: 'ADMIN',
        firstName: 'Super',
        lastName: 'Admin',
      });
    });
  });
});
