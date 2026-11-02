import { MigrationInterface, QueryRunner } from "typeorm";
export declare class AddHybridCheckoutAndReservations1730480000002 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
