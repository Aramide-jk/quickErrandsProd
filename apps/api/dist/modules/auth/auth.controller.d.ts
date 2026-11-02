import { AuthService, AuthTokensResult } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto, RefreshTokenDto } from "./dto/login.dto";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<AuthTokensResult>;
    login(dto: LoginDto): Promise<AuthTokensResult>;
    refresh(dto: RefreshTokenDto): Promise<AuthTokensResult>;
    logout(dto: RefreshTokenDto): Promise<{
        success: boolean;
    }>;
    getProfile(user: any): {
        id: any;
        email: any;
        phone: any;
        fullName: any;
        roles: any;
        activeRole: any;
    };
}
