import { HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtServiceCustom } from './jwt.service';

describe('JwtServiceCustom', () => {
  let service: JwtServiceCustom;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockJwtSecret = 'test-secret-key';
  const mockValidEmail = 'test@example.com';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtServiceCustom,
        {
          provide: JwtService,
          useValue: {
            verifyAsync: jest.fn(),
            sign: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key) => {
              if (key === 'app.jwtSecret') return mockJwtSecret;
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<JwtServiceCustom>(JwtServiceCustom);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
  });

  describe('verifyConfirmEmailToken', () => {
    // Test case 1: Valid token
    it('should successfully verify and decode a valid token', async () => {
      const mockValidPayload = {
        email: mockValidEmail,
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
      };

      jest.spyOn(jwtService, 'verifyAsync').mockResolvedValue(mockValidPayload);

      const result = await service.verifyConfirmEmailToken('valid-token');

      expect(result).toEqual(mockValidPayload);
      expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-token', {
        secret: mockJwtSecret,
      });
    });

    // Test case 2: Expired token
    it('should throw HttpException when token is expired', async () => {
      jest.spyOn(jwtService, 'verifyAsync').mockRejectedValue({
        name: 'TokenExpiredError',
        message: 'jwt expired',
      });

      await expect(service.verifyConfirmEmailToken('expired-token')).rejects.toThrow(
        new HttpException('Email verification token has expired', HttpStatus.UNAUTHORIZED),
      );
    });

    // Test case 3: Invalid token
    it('should throw HttpException when token is invalid', async () => {
      jest.spyOn(jwtService, 'verifyAsync').mockRejectedValue({
        name: 'JsonWebTokenError',
        message: 'invalid token',
      });

      await expect(service.verifyConfirmEmailToken('invalid-token')).rejects.toThrow(
        new HttpException('Invalid email verification token', HttpStatus.UNAUTHORIZED),
      );
    });

    // Test case 4: Missing JWT secret
    it('should throw HttpException when JWT secret is not configured', async () => {
      jest.spyOn(configService, 'get').mockReturnValue(null);

      await expect(service.verifyConfirmEmailToken('valid-token')).rejects.toThrow(
        new HttpException('JWT configuration error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });

    // Test case 5: Unexpected error
    it('should throw HttpException for unexpected errors', async () => {
      jest.spyOn(jwtService, 'verifyAsync').mockRejectedValue(new Error('Unexpected error'));

      await expect(service.verifyConfirmEmailToken('valid-token')).rejects.toThrow(
        new HttpException('Failed to verify email token', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });

    // Test case 6: Malformed token
    it('should throw HttpException when token is malformed', async () => {
      jest.spyOn(jwtService, 'verifyAsync').mockRejectedValue({
        name: 'JsonWebTokenError',
        message: 'jwt malformed',
      });

      await expect(service.verifyConfirmEmailToken('malformed-token')).rejects.toThrow(
        new HttpException('Invalid email verification token', HttpStatus.UNAUTHORIZED),
      );
    });

    // Test case 7: Token with invalid signature
    it('should throw HttpException when token has invalid signature', async () => {
      jest.spyOn(jwtService, 'verifyAsync').mockRejectedValue({
        name: 'JsonWebTokenError',
        message: 'invalid signature',
      });

      await expect(service.verifyConfirmEmailToken('invalid-signature-token')).rejects.toThrow(
        new HttpException('Invalid email verification token', HttpStatus.UNAUTHORIZED),
      );
    });
  });

  // Optional: Test token generation if you have that method
  describe('generateEmailVerificationToken', () => {
    it('should generate a valid token with correct payload', async () => {
      const mockToken = 'generated-token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);

      const token = service.generateEmailVerificationToken(mockValidEmail);

      expect(token).toBe(mockToken);
      expect(jwtService.sign).toHaveBeenCalledWith({ email: mockValidEmail }, expect.any(Object));
    });
  });
});
