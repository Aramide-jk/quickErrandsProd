import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "student@abu.edu.ng" })
  @IsEmail({}, { message: "Invalid email format" })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: "+2348012345678" })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({ example: "Ibrahim Musa" })
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @ApiProperty({ example: "Password123!" })
  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters long" })
  password!: string;
}
