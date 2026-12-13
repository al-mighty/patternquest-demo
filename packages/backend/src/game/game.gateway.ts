import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GameService } from './game.service';

// The deployed Expo clients use their API base URL as a Socket.IO namespace.
const API_NAMESPACE = '/api/patternquest';

@WebSocketGateway({ cors: true })
export class GameGateway implements OnGatewayConnection, OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly gameService: GameService) {}

  afterInit(server: Server) {
    server.of(API_NAMESPACE).on('connection', client => this.handleConnection(client));
  }

  handleConnection(client: Socket) {
    client.emit('leaderboard:update', this.gameService.getLeaderboard());
  }

  broadcastLeaderboard() {
    const scores = this.gameService.getLeaderboard();
    this.server.emit('leaderboard:update', scores);
    this.server.of(API_NAMESPACE).emit('leaderboard:update', scores);
  }
}
