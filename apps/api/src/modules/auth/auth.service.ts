import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Inject,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import crypto from "node:crypto";
import Redis from "ioredis";

import { Account } from "./entities/account.entity";
import { AccountRole, AccountRoleType } from "./entities/account-role.entity";
import { PasswordService } from "./password.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

export interface AuthTokensResult {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: {
    id: string;
    email: string;
    phone: string;
    fullName: string;
    roles: string[];
    activeRole: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    @InjectRepository(AccountRole)
    private readonly roleRepo: Repository<AccountRole>,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject("REDIS_CLIENT")
    private readonly redisClient: Redis,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokensResult> {
    // 1. Check duplicate email
    const existingEmail = await this.accountRepo.findOne({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existingEmail) {
      throw new ConflictException("Email address is already registered");
    }

    // 2. Check duplicate phone
    const existingPhone = await this.accountRepo.findOne({
      where: { phone: dto.phone.trim() },
    });
    if (existingPhone) {
      throw new ConflictException("Phone number is already registered");
    }

    // 3. Hash password using Argon2id
    const passwordHash = await this.passwordService.hash(dto.password);

    // 4. Create Account
    const account = this.accountRepo.create({
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone.trim(),
      fullName: dto.fullName.trim(),
      passwordHash,
      isActive: true,
    });
    const savedAccount = await this.accountRepo.save(account);

    // 5. Grant default BUYER role
    const defaultRole = this.roleRepo.create({
      accountId: savedAccount.id,
      role: AccountRoleType.BUYER,
    });
    await this.roleRepo.save(defaultRole);

    return this.generateTokens(savedAccount, [AccountRoleType.BUYER], AccountRoleType.BUYER);
  }

  async login(dto: LoginDto): Promise<AuthTokensResult> {
    const identifier = dto.identifier.toLowerCase().trim();

    // Find by email or phone
    const account = await this.accountRepo.findOne({
      where: [{ email: identifier }, { phone: identifier }],
      relations: ["roles"],
    });

    if (!account) {
      throw new UnauthorizedException("Invalid credentials");
    }

    if (!account.isActive) {
      throw new UnauthorizedException("Account is deactivated");
    }

    // Verify password hash
    const isValid = await this.passwordService.verify(dto.password, account.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Fetch granted roles
    const roles = account.roles && account.roles.length > 0
      ? account.roles.map((r) => r.role)
      : [AccountRoleType.BUYER];

    return this.generateTokens(account, roles, roles[0]);
  }

  async refresh(refreshToken: string): Promise<AuthTokensResult> {
    const redisKey = `refresh_token:${refreshToken}`;
    const accountId = await this.redisClient.get(redisKey);

    if (!accountId) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    // Invalidate used refresh token (token rotation)
    await this.redisClient.del(redisKey);

    const account = await this.accountRepo.findOne({
      where: { id: accountId },
      relations: ["roles"],
    });

    if (!account || !account.isActive) {
      throw new UnauthorizedException("User account not found or inactive");
    }

    const roles = account.roles?.map((r) => r.role) || [AccountRoleType.BUYER];
    return this.generateTokens(account, roles, roles[0]);
  }

  async logout(refreshToken: string): Promise<{ success: boolean }> {
    const redisKey = `refresh_token:${refreshToken}`;
    await this.redisClient.del(redisKey);
    return { success: true };
  }

  private async generateTokens(
    account: Account,
    roles: string[],
    activeRole: string,
  ): Promise<AuthTokensResult> {
    const payload = {
      sub: account.id,
      email: account.email,
      roles,
      activeRole,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: "15m",
      secret: this.configService.get<string>("JWT_SECRET"),
    });

    // 7-day cryptographic refresh token
    const refreshToken = crypto.randomUUID();
    const redisKey = `refresh_token:${refreshToken}`;
    const sevenDaysInSeconds = 7 * 24 * 60 * 60;

    await this.redisClient.set(redisKey, account.id, "EX", sevenDaysInSeconds);

    return {
      accessToken,
      refreshToken,
      expiresInSeconds: 900, // 15 mins
      user: {
        id: account.id,
        email: account.email,
        phone: account.phone,
        fullName: account.fullName,
        roles,
        activeRole,
      },
    };
  }
}
