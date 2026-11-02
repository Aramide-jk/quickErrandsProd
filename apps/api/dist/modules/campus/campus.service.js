"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampusService = exports.ABU_KONGO_LANDMARKS = exports.ABU_SAMARU_LANDMARKS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const campus_entity_1 = require("./entities/campus.entity");
const service_zone_entity_1 = require("./entities/service-zone.entity");
const saved_location_entity_1 = require("./entities/saved-location.entity");
exports.ABU_SAMARU_LANDMARKS = [
    { id: "senate", name: "Senate Building (Main Admin)", category: "admin", latitude: 11.152345, longitude: 7.648123 },
    { id: "kil", name: "Kashim Ibrahim Library (KIL)", category: "library", latitude: 11.153456, longitude: 7.649234 },
    { id: "danfodio", name: "Danfodio Hall (Male)", category: "hostel", latitude: 11.154567, longitude: 7.646789, popularDropoff: true },
    { id: "icohs", name: "ICOHS (Alexander Hall)", category: "hostel", latitude: 11.151234, longitude: 7.645678, popularDropoff: true },
    { id: "ribadu", name: "Ribadu Hall (Female)", category: "hostel", latitude: 11.156789, longitude: 7.648901, popularDropoff: true },
    { id: "suleiman", name: "Suleiman Hall", category: "hostel", latitude: 11.155678, longitude: 7.64789, popularDropoff: true },
    { id: "aminadada", name: "Amina / Dada Hall", category: "hostel", latitude: 11.15789, longitude: 7.649012, popularDropoff: true },
    { id: "eng", name: "Faculty of Engineering", category: "faculty", latitude: 11.150123, longitude: 7.651234 },
    { id: "science", name: "Faculty of Science", category: "faculty", latitude: 11.15189, longitude: 7.650123 },
    { id: "arts", name: "Faculty of Arts", category: "faculty", latitude: 11.153123, longitude: 7.652345 },
    { id: "vet", name: "Faculty of Veterinary Medicine", category: "faculty", latitude: 11.148901, longitude: 7.64789 },
    { id: "main-gate", name: "Samaru Main Gate (Sokoto Rd)", category: "gate", latitude: 11.146789, longitude: 7.644567 },
    { id: "north-gate", name: "North Gate (Bafra)", category: "gate", latitude: 11.158901, longitude: 7.643456 },
    { id: "sports-complex", name: "ABU Sports Complex / Gym", category: "sports", latitude: 11.154123, longitude: 7.653456 },
    { id: "community-bank", name: "ABU Microfinance / Commercial Area", category: "commercial", latitude: 11.151567, longitude: 7.647234, popularDropoff: true },
];
exports.ABU_KONGO_LANDMARKS = [
    { id: "kongo-admin", name: "Kongo Administrative Block", category: "admin", latitude: 11.082345, longitude: 7.712345 },
    { id: "law", name: "Faculty of Law", category: "faculty", latitude: 11.083456, longitude: 7.713456 },
    { id: "admin-faculty", name: "Faculty of Administration", category: "faculty", latitude: 11.084567, longitude: 7.714567 },
    { id: "kongo-hostel-male", name: "Ali Akilu Hall", category: "hostel", latitude: 11.085678, longitude: 7.711234, popularDropoff: true },
    { id: "kongo-hostel-female", name: "Queen Amina Hall (Kongo)", category: "hostel", latitude: 11.086789, longitude: 7.712345, popularDropoff: true },
    { id: "kongo-gate", name: "Kongo Main Gate", category: "gate", latitude: 11.081234, longitude: 7.710123 },
];
let CampusService = class CampusService {
    campusRepo;
    zoneRepo;
    savedLocationRepo;
    constructor(campusRepo, zoneRepo, savedLocationRepo) {
        this.campusRepo = campusRepo;
        this.zoneRepo = zoneRepo;
        this.savedLocationRepo = savedLocationRepo;
    }
    async listCampuses() {
        return this.campusRepo.find({
            where: { isActive: true },
            order: { name: "ASC" },
        });
    }
    async getLandmarks(campusCode) {
        if (campusCode === "ABU_KONGO") {
            return exports.ABU_KONGO_LANDMARKS;
        }
        return exports.ABU_SAMARU_LANDMARKS;
    }
    async locateCampus(latitude, longitude) {
        const query = `
      SELECT id, name, code, is_active
      FROM campuses
      WHERE is_active = TRUE
        AND ST_Contains(boundary, ST_SetSRID(ST_Point($2, $1), 4326))
      LIMIT 1;
    `;
        const rows = await this.campusRepo.query(query, [latitude, longitude]);
        return rows && rows.length > 0 ? rows[0] : null;
    }
    async listSavedLocations(accountId) {
        return this.savedLocationRepo.find({
            where: { accountId },
            relations: ["campus"],
            order: { isDefault: "DESC", createdAt: "DESC" },
        });
    }
    async createSavedLocation(accountId, data) {
        const campus = await this.campusRepo.findOne({ where: { id: data.campusId } });
        if (!campus) {
            throw new common_1.NotFoundException("Campus not found");
        }
        const point = {
            type: "Point",
            coordinates: [data.longitude, data.latitude],
        };
        const location = this.savedLocationRepo.create({
            accountId,
            label: data.label,
            campusId: data.campusId,
            addressText: data.addressText,
            location: point,
            accessNotes: data.accessNotes,
            isDefault: data.isDefault || false,
        });
        return this.savedLocationRepo.save(location);
    }
    async deleteSavedLocation(accountId, locationId) {
        await this.savedLocationRepo.delete({ id: locationId, accountId });
    }
};
exports.CampusService = CampusService;
exports.CampusService = CampusService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(campus_entity_1.Campus)),
    __param(1, (0, typeorm_1.InjectRepository)(service_zone_entity_1.ServiceZone)),
    __param(2, (0, typeorm_1.InjectRepository)(saved_location_entity_1.SavedLocation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CampusService);
//# sourceMappingURL=campus.service.js.map