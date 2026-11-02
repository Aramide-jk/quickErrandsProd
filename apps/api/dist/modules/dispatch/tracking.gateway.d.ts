import { Server, Socket } from "socket.io";
export declare class TrackingGateway {
    server: Server;
    private readonly logger;
    handleJoinOrder(client: Socket, data: {
        orderId: string;
    }): {
        event: string;
        room: string;
    };
    handleLocationUpdate(client: Socket, data: {
        orderId: string;
        latitude: number;
        longitude: number;
        heading?: number;
    }): void;
}
