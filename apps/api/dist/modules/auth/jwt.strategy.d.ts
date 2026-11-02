import { Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { Repository } from "typeorm";
import { Account } from "./entities/account.entity";
export interface JwtPayload {
    sub: string;
    email: string;
    roles: string[];
    activeRole: string;
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly accountRepo;
    constructor(configService: ConfigService, accountRepo: Repository<Account>);
    validate(payload: JwtPayload): Promise<Account & {
        activeRole: string;
        roles: string[];
    }>;
}
export {};
