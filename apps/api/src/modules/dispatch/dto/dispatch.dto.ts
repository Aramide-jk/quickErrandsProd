import { IsEnum, IsNotEmpty, IsString, Matches } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { JobStatus } from "../entities/fulfillment-job.entity";

export class VerifyPinDto {
  @ApiProperty({ example: "4821", description: "4-digit verification PIN provided by customer or vendor" })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}$/, { message: "PIN must be exactly 4 numeric digits" })
  pin!: string;
}

export class UpdateJobStatusDto {
  @ApiProperty({ enum: JobStatus, example: JobStatus.ARRIVED_AT_PICKUP })
  @IsEnum(JobStatus)
  status!: JobStatus;
}
