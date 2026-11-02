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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatMessage = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("../../orders/entities/order.entity");
const account_entity_1 = require("../../auth/entities/account.entity");
let ChatMessage = class ChatMessage {
    id;
    orderId;
    senderId;
    messageText;
    attachmentUrl;
    isRead;
    createdAt;
    order;
    sender;
};
exports.ChatMessage = ChatMessage;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], ChatMessage.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "order_id", type: "uuid" }),
    __metadata("design:type", String)
], ChatMessage.prototype, "orderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "sender_id", type: "uuid" }),
    __metadata("design:type", String)
], ChatMessage.prototype, "senderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "message_text", type: "text" }),
    __metadata("design:type", String)
], ChatMessage.prototype, "messageText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "attachment_url", type: "text", nullable: true }),
    __metadata("design:type", String)
], ChatMessage.prototype, "attachmentUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_read", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], ChatMessage.prototype, "isRead", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], ChatMessage.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "order_id" }),
    __metadata("design:type", order_entity_1.Order)
], ChatMessage.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "sender_id" }),
    __metadata("design:type", account_entity_1.Account)
], ChatMessage.prototype, "sender", void 0);
exports.ChatMessage = ChatMessage = __decorate([
    (0, typeorm_1.Entity)("chat_messages")
], ChatMessage);
//# sourceMappingURL=chat-message.entity.js.map