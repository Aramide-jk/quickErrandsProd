import { AccountRoleType } from "../../modules/auth/entities/account-role.entity";
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: AccountRoleType[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const Public: () => import("@nestjs/common").CustomDecorator<string>;
