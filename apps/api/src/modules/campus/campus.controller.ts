import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { CampusService, Landmark } from "./campus.service";
import { Campus } from "./entities/campus.entity";
import { SavedLocation } from "./entities/saved-location.entity";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/roles.decorator";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateSavedLocationDto {
  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  addressText!: string;

  @IsNumber()
  latitude!: number;

  @IsNumber()
  longitude!: number;

  @IsString()
  @IsOptional()
  accessNotes?: string;

  @IsOptional()
  isDefault?: boolean;
}

@ApiTags("Campuses & Saved Locations")
@Controller()
export class CampusController {
  constructor(private readonly campusService: CampusService) {}

  @Public()
  @Get("campuses")
  @ApiOperation({ summary: "List active campuses" })
  @ApiResponse({ status: 200, description: "Active campuses list" })
  async listCampuses(): Promise<Campus[]> {
    return this.campusService.listCampuses();
  }

  @Public()
  @Get("campuses/:code/landmarks")
  @ApiOperation({ summary: "Get curated landmarks for a campus" })
  async getLandmarks(@Param("code") code: string): Promise<Landmark[]> {
    return this.campusService.getLandmarks(code);
  }

  @Public()
  @Get("campuses/locate")
  @ApiOperation({ summary: "Locate campus by GPS coordinates using PostGIS containment" })
  async locateCampus(
    @Query("lat") lat: string,
    @Query("lng") lng: string,
  ): Promise<{ campus: Campus | null }> {
    const campus = await this.campusService.locateCampus(parseFloat(lat), parseFloat(lng));
    return { campus };
  }

  @Get("users/me/addresses")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List saved delivery locations for current user" })
  async listSavedLocations(@CurrentUser("id") accountId: string): Promise<SavedLocation[]> {
    return this.campusService.listSavedLocations(accountId);
  }

  @Post("users/me/addresses")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a new saved delivery location" })
  async createSavedLocation(
    @CurrentUser("id") accountId: string,
    @Body() dto: CreateSavedLocationDto,
  ): Promise<SavedLocation> {
    return this.campusService.createSavedLocation(accountId, dto);
  }

  @Delete("users/me/addresses/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a saved delivery location" })
  async deleteSavedLocation(
    @CurrentUser("id") accountId: string,
    @Param("id") id: string,
  ): Promise<void> {
    return this.campusService.deleteSavedLocation(accountId, id);
  }
}
