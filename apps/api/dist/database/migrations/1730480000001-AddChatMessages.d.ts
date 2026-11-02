import { MigrationInterface, QueryRunner } from "typeorm";
export declare class AddChatMessages1730480000001 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
