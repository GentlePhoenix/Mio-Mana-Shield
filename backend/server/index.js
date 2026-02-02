import express from "express"
import http from "http"
import { Server } from "socket.io"
import { handleConnection } from "./matchmaking.js"

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: "*" } })

io.on("connection", socket => {
  console.log("Connected:", socket.id)
  handleConnection(io, socket)
})

server.listen(3000, () =>
  console.log("Server running on :3000")
)
