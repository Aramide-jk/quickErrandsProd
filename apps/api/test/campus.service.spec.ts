import { describe, it, expect, beforeEach, vi } from "vitest";
import { Test, TestingModule } from "@nestjs/testing";
import { CampusService } from "../src/modules/campus/campus.service";

describe("CampusService & PostGIS Spatial Geofencing", () => {
  let campusService: CampusService;

  const mockCampusRepo = {
    find: vi.fn(),
    findOne: vi.fn(),
    query: vi.fn(),
  };

  const mockSavedLocationRepo = {
    find: vi.fn(),
    save: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampusService,
        {
          provide: "CampusRepository",
          useValue: mockCampusRepo,
        },
        {
          provide: "ServiceZoneRepository",
          useValue: { find: vi.fn() },
        },
        {
          provide: "SavedLocationRepository",
          useValue: mockSavedLocationRepo,
        },
      ],
    }).compile();

    campusService = module.get<CampusService>(CampusService);
  });

  it("lists active campuses", async () => {
    mockCampusRepo.find.mockResolvedValue([
      { id: "1", name: "ABU Samaru Main Campus", code: "ABU_SAMARU", isActive: true },
      { id: "2", name: "ABU Kongo Campus", code: "ABU_KONGO", isActive: true },
    ]);

    const result = await campusService.listCampuses();
    expect(result).toHaveLength(2);
    expect(result[0].code).toBe("ABU_SAMARU");
  });

  it("retrieves curated landmarks for ABU Samaru", async () => {
    const landmarks = await campusService.getLandmarks("ABU_SAMARU");
    expect(landmarks.length).toBeGreaterThan(0);
    expect(landmarks.some((l) => l.name.includes("Danfodio Hall"))).toBe(true);
    expect(landmarks.some((l) => l.name.includes("Kashim Ibrahim Library"))).toBe(true);
  });

  it("locates campus by GPS coordinates using PostGIS containment", async () => {
    mockCampusRepo.query.mockResolvedValue([
      { id: "1", name: "ABU Samaru Main Campus", code: "ABU_SAMARU" },
    ]);

    // Near Senate Building, Samaru Main Campus: lat 11.152, lng 7.648
    const located = await campusService.locateCampus(11.152, 7.648);
    expect(located).not.toBeNull();
    expect(located?.code).toBe("ABU_SAMARU");
  });
});
