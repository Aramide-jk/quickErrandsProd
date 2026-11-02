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
var LedgerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LedgerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ledger_account_entity_1 = require("./entities/ledger-account.entity");
const journal_transaction_entity_1 = require("./entities/journal-transaction.entity");
const journal_posting_entity_1 = require("./entities/journal-posting.entity");
let LedgerService = LedgerService_1 = class LedgerService {
    accountRepo;
    transactionRepo;
    postingRepo;
    dataSource;
    logger = new common_1.Logger(LedgerService_1.name);
    VENDOR_COMMISSION_PERCENT = 0.10;
    PLATFORM_DELIVERY_CUT_PERCENT = 0.15;
    constructor(accountRepo, transactionRepo, postingRepo, dataSource) {
        this.accountRepo = accountRepo;
        this.transactionRepo = transactionRepo;
        this.postingRepo = postingRepo;
        this.dataSource = dataSource;
    }
    async getOrCreateAccount(accountType, ownerId) {
        let account = await this.accountRepo.findOne({
            where: { accountType, ownerId: ownerId ?? undefined },
        });
        if (!account) {
            account = this.accountRepo.create({
                accountType,
                ownerId,
                currency: "NGN",
                balanceKobo: 0,
            });
            account = await this.accountRepo.save(account);
        }
        return account;
    }
    async recordOrderPayment(allocation) {
        return this.dataSource.transaction(async (em) => {
            const vendorCommissionKobo = allocation.vendorId
                ? Math.round(allocation.subtotalKobo * this.VENDOR_COMMISSION_PERCENT)
                : 0;
            const vendorNetKobo = allocation.subtotalKobo + allocation.packagingFeeKobo - vendorCommissionKobo;
            const platformDeliveryCutKobo = Math.round(allocation.deliveryFeeKobo * this.PLATFORM_DELIVERY_CUT_PERCENT);
            const runnerNetDeliveryKobo = allocation.deliveryFeeKobo - platformDeliveryCutKobo;
            const runnerNetKobo = runnerNetDeliveryKobo + allocation.tipKobo;
            const platformNetKobo = allocation.serviceFeeKobo + vendorCommissionKobo + platformDeliveryCutKobo;
            const cashAccount = await this.getOrCreateAccount(ledger_account_entity_1.LedgerAccountType.CASH_GATEWAY_RECEIVABLE);
            const platformAccount = await this.getOrCreateAccount(ledger_account_entity_1.LedgerAccountType.PLATFORM_REVENUE);
            const vendorAccount = allocation.vendorId
                ? await this.getOrCreateAccount(ledger_account_entity_1.LedgerAccountType.VENDOR_PAYABLE, allocation.vendorId)
                : null;
            const runnerAccount = allocation.runnerId
                ? await this.getOrCreateAccount(ledger_account_entity_1.LedgerAccountType.RUNNER_PAYABLE, allocation.runnerId)
                : null;
            const postings = [];
            postings.push({
                accountId: cashAccount.id,
                entryType: journal_posting_entity_1.EntryType.DEBIT,
                amountKobo: allocation.totalKobo,
                currency: "NGN",
            });
            if (vendorAccount && vendorNetKobo > 0) {
                postings.push({
                    accountId: vendorAccount.id,
                    entryType: journal_posting_entity_1.EntryType.CREDIT,
                    amountKobo: vendorNetKobo,
                    currency: "NGN",
                });
            }
            if (runnerAccount && runnerNetKobo > 0) {
                postings.push({
                    accountId: runnerAccount.id,
                    entryType: journal_posting_entity_1.EntryType.CREDIT,
                    amountKobo: runnerNetKobo,
                    currency: "NGN",
                });
            }
            postings.push({
                accountId: platformAccount.id,
                entryType: journal_posting_entity_1.EntryType.CREDIT,
                amountKobo: platformNetKobo,
                currency: "NGN",
            });
            const totalDebits = postings
                .filter((p) => p.entryType === journal_posting_entity_1.EntryType.DEBIT)
                .reduce((sum, p) => sum + (p.amountKobo || 0), 0);
            const totalCredits = postings
                .filter((p) => p.entryType === journal_posting_entity_1.EntryType.CREDIT)
                .reduce((sum, p) => sum + (p.amountKobo || 0), 0);
            if (totalDebits !== totalCredits) {
                throw new common_1.InternalServerErrorException(`Unbalanced journal postings: Debits (${totalDebits} kobo) != Credits (${totalCredits} kobo)`);
            }
            const transaction = em.create(journal_transaction_entity_1.JournalTransaction, {
                referenceType: "ORDER_PAYMENT",
                referenceId: allocation.orderId,
                description: `Payment split for order ${allocation.orderId}`,
            });
            const savedTx = await em.save(transaction);
            for (const p of postings) {
                const posting = em.create(journal_posting_entity_1.JournalPosting, {
                    transactionId: savedTx.id,
                    accountId: p.accountId,
                    entryType: p.entryType,
                    amountKobo: p.amountKobo,
                    currency: "NGN",
                });
                await em.save(posting);
                const acc = await em.findOne(ledger_account_entity_1.LedgerAccount, {
                    where: { id: p.accountId },
                    lock: { mode: "pessimistic_write" },
                });
                if (acc) {
                    if (acc.accountType === ledger_account_entity_1.LedgerAccountType.CASH_GATEWAY_RECEIVABLE) {
                        acc.balanceKobo += p.entryType === journal_posting_entity_1.EntryType.DEBIT ? p.amountKobo : -p.amountKobo;
                    }
                    else {
                        acc.balanceKobo += p.entryType === journal_posting_entity_1.EntryType.CREDIT ? p.amountKobo : -p.amountKobo;
                    }
                    await em.save(acc);
                }
            }
            this.logger.log(`Recorded balanced double-entry transaction ${savedTx.id} for order ${allocation.orderId} (total: ${totalDebits} kobo)`);
            return savedTx;
        });
    }
    async getAccountBalance(accountId) {
        const acc = await this.accountRepo.findOne({ where: { id: accountId } });
        if (!acc)
            throw new common_1.NotFoundException(`Ledger account ${accountId} not found`);
        return acc.balanceKobo;
    }
};
exports.LedgerService = LedgerService;
exports.LedgerService = LedgerService = LedgerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ledger_account_entity_1.LedgerAccount)),
    __param(1, (0, typeorm_1.InjectRepository)(journal_transaction_entity_1.JournalTransaction)),
    __param(2, (0, typeorm_1.InjectRepository)(journal_posting_entity_1.JournalPosting)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], LedgerService);
//# sourceMappingURL=ledger.service.js.map