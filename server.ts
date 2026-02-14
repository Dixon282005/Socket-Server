import { createServer } from "http";
import { Server } from "socket.io";

const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: "*", // Esto permite que tanto tu Web como tu App se conecten sin bloqueos
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  // Esto saldrá en tu terminal cuando tu celular se conecte
  console.log(`Nuevo dispositivo conectado: ${socket.id}`);

  // Cuando alguien se une a un chat o canal
  socket.on("join-room", (roomId: string) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} se unió a la sala: ${roomId}`);
  });

  // El evento principal para mover datos
  socket.on("send-message", (payload: any) => {
    console.log(" Datos recibidos:", payload);
    
    // Lo retransmitimos a todos en la sala (incluyendo al emisor)
    io.to(payload.roomId).emit("receive-message", payload);
  });

  socket.on("disconnect", () => {
    console.log(` Dispositivo desconectado: ${socket.id}`);
  });
});

// El puerto 3001 es ideal para no chocar con el 3000 de Next.js
const PORT = 3001;

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log("\n========================================");
  console.log(` SOCKET SERVER CORRIENDO EN PUERTO ${PORT}`);
  console.log("========================================\n");
});


io.on("connection", (socket) => {
  console.log(`Conexión establecida: ${socket.id}`);

  // 1. Unirse a un chat (Sala privada)
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    console.log(`Usuario ${socket.id} entró a la sala: ${roomId}`);
  });

  // 2. Enviar mensaje a una sala específica
  socket.on("send_message", (data) => {
    // data debe ser: { room: string, author: string, message: string, time: string }
    socket.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("Usuario desconectado", socket.id);
  });
});