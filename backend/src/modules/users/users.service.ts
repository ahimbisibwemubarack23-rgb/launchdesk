import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto, UpdatePasswordDto } from './dto/user.dto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private configService: ConfigService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Check if user already exists
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Create new user
    const user = this.usersRepository.create({
      ...createUserDto,
      role: createUserDto.role || 'user',
      status: createUserDto.status || 'active',
    });

    return this.usersRepository.save(user);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: string,
    status?: string,
  ): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    const where: FindOptionsWhere<User> = {};

    if (role) {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.email = ILike(`%${search}%`);
    }

    const [data, total] = await this.usersRepository.findAndCount({
      where,
      select: [
        'id',
        'email',
        'first_name',
        'last_name',
        'avatar_url',
        'bio',
        'country',
        'timezone',
        'language',
        'role',
        'status',
        'email_verified',
        'email_verified_at',
        'last_login_at',
        'login_count',
        'preferences',
        'created_at',
        'updated_at',
      ],
      skip: (page - 1) * limit,
      take: limit,
      order: { created_at: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'first_name',
        'last_name',
        'avatar_url',
        'bio',
        'country',
        'timezone',
        'language',
        'role',
        'status',
        'email_verified',
        'email_verified_at',
        'last_login_at',
        'login_count',
        'preferences',
        'created_at',
        'updated_at',
      ],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
    });
  }

  async findByIdOrFail(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findByIdOrFail(id);

    // Remove undefined fields
    const updateData = Object.fromEntries(
      Object.entries(updateUserDto).filter(([_, value]) => value !== undefined)
    );

    Object.assign(user, updateData);
    return this.usersRepository.save(user);
  }

  async updatePassword(id: string, password_hash: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    user.password_hash = password_hash;
    await this.usersRepository.save(user);
  }

  async updateLastLogin(id: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    user.last_login_at = new Date();
    user.login_count += 1;
    await this.usersRepository.save(user);
  }

  async verifyEmail(id: string): Promise<User> {
    const user = await this.findByIdOrFail(id);
    user.email_verified = true;
    user.email_verified_at = new Date();
    return this.usersRepository.save(user);
  }

  async setPasswordResetToken(id: string, token: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    user.password_reset_token = token;
    user.password_reset_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await this.usersRepository.save(user);
  }

  async verifyPasswordResetToken(id: string, token: string): Promise<boolean> {
    const user = await this.findById(id);
    if (!user) {
      return false;
    }

    if (
      user.password_reset_token !== token ||
      !user.password_reset_expires ||
      user.password_reset_expires < new Date()
    ) {
      return false;
    }

    return true;
  }

  async clearPasswordResetToken(id: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await this.usersRepository.save(user);
  }

  async changePassword(
    id: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'password_hash'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      updatePasswordDto.current_password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(updatePasswordDto.new_password, saltRounds);

    // Update password
    await this.updatePassword(id, password_hash);
  }

  async delete(id: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    await this.usersRepository.softDelete(id);
  }

  async getStats(): Promise<{
    total: number;
    active: number;
    verified: number;
    roles: { role: string; count: number }[];
  }> {
    const total = await this.usersRepository.count();
    const active = await this.usersRepository.count({
      where: { status: 'active' },
    });
    const verified = await this.usersRepository.count({
      where: { email_verified: true },
    });

    const roles = await this.usersRepository
      .createQueryBuilder('user')
      .select('user.role, COUNT(*) as count')
      .groupBy('user.role')
      .getRawMany();

    return {
      total,
      active,
      verified,
      roles: roles.map((r) => ({
        role: r.role,
        count: parseInt(r.count, 10),
      })),
    };
  }

  async bulkCreate(users: CreateUserDto[]): Promise<User[]> {
    const createdUsers: User[] = [];
    const saltRounds = 12;

    for (const userData of users) {
      try {
        // Check if user already exists
        const existingUser = await this.usersRepository.findOne({
          where: { email: userData.email },
        });

        if (!existingUser) {
          const user = this.usersRepository.create({
            ...userData,
            role: userData.role || 'user',
            status: userData.status || 'active',
          });
          const savedUser = await this.usersRepository.save(user);
          createdUsers.push(savedUser);
        }
      } catch (error) {
        // Log error but continue with other users
        console.error(`Failed to create user ${userData.email}:`, error.message);
      }
    }

    return createdUsers;
  }

  // Method to get user with password hash (for auth)
  async findWithPassword(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'password_hash',
        'first_name',
        'last_name',
        'avatar_url',
        'bio',
        'country',
        'timezone',
        'language',
        'role',
        'status',
        'email_verified',
        'email_verified_at',
        'last_login_at',
        'login_count',
        'preferences',
        'created_at',
        'updated_at',
      ],
    });
  }
}