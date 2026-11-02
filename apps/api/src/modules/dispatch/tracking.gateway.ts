import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";

@WebSocketGateway({
  cors: { origin: "*" },
  namespace: "/tracking",
})
export class TrackingGateway {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(TrackingGateway.name);

  @SubscribeMessage("join_order_tracking")
  handleJoinOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { orderId: string },
  ) {
    const room = `order:${data.orderId}`;
    client.join(room);
    this.logger.log(`Client ${client.id} joined tracking room: ${room}`);
    return { event: "joined_order_tracking", room };
  }

  @SubscribeMessage("runner_location_update")
  handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { orderId: string; latitude: number; longitude: number; heading?: number },
  ) {
    const room = `order:${data.orderId}`;
    this.server.to(room).emit("live_runner_position", {
      orderId: data.orderId,
      latitude: data.latitude,
      longitude: data.longitude,
      heading: data.heading,
      timestamp: new Date().toISOString(),
    });
  }
}
