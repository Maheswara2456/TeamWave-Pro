// Polyfill socket.io-client for now since we couldn't install it properly via package manager
import { EventEmitter } from "events";

class MockSocket extends EventEmitter {
  connected: boolean = false;
  id: string = Math.random().toString(36).substring(2);

  connect() {
    this.connected = true;
    this.emit("connect");
  }

  disconnect() {
    this.connected = false;
    this.emit("disconnect");
  }
}

export const socket = new MockSocket();

export const connectSocket = (token: string) => {
  // socket.io connection logic would go here
  socket.connect();
};

export const disconnectSocket = () => {
  socket.disconnect();
};
