import { Injectable } from '@nestjs/common';
import { hash } from 'bcrypt';

const saltRounds = 10; // Adjust the salt rounds as needed

@Injectable()
export class HashingService {
  hashPassword(password: string): Promise<string> {
    return hash(password, saltRounds);
  }

  comparePasswords(password: string, hashedPassword: string): boolean {
    // Implement your comparison logic here, e.g., using bcrypt
    return password === hashedPassword; // Placeholder, replace with actual comparison logic
  }
}
