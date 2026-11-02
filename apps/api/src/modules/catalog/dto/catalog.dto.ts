import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateCatalogItemDto {
  @ApiProperty({ example: "Special Fried Rice & Chicken" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: "Seasoned basmati rice with fried peppered chicken" })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 250000, description: "Price in integer minor currency units (Kobo). E.g. 2,500 NGN = 250000 Kobo" })
  @IsInt()
  @Min(0, { message: "Price in kobo must be greater than or equal to 0" })
  priceKobo!: number;

  @ApiPropertyOptional({ example: "https://cdn.quickerrand.app/catalog/fried-rice.png" })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;
}

export class UpdateCatalogItemDto {
  @ApiPropertyOptional({ example: "Special Fried Rice & Peppered Chicken" })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 280000 })
  @IsInt()
  @Min(0)
  @IsOptional()
  priceKobo?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;
}

export class CreateCatalogOptionGroupDto {
  @ApiProperty({ example: "Choose Protein" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 1, description: "Minimum number of choices required" })
  @IsInt()
  @Min(0)
  minSelectable!: number;

  @ApiProperty({ example: 1, description: "Maximum choices allowed" })
  @IsInt()
  @Min(1)
  maxSelectable!: number;
}

export class CreateCatalogOptionDto {
  @ApiProperty({ example: "Extra Beef" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 50000, description: "Additional price in integer kobo (500 NGN = 50000 Kobo)" })
  @IsInt()
  @Min(0)
  priceDeltaKobo!: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;
}
