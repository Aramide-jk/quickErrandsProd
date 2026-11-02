import { JournalPosting } from "./journal-posting.entity";
export declare class JournalTransaction {
    id: string;
    referenceType: string;
    referenceId: string;
    description: string;
    postings: JournalPosting[];
    createdAt: Date;
}
