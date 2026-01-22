const express = require('express')
const path = require('path');
const http = require('http')
const {Server} = require('socket.io')

const app = express();
const server = http.createServer(app);
const io = new Server(server)

const PORT = process.env.PORT || 4000;

app.use(express.static(path.join(__dirname, "public")))

let socketConnected = new Set();

io.on('connection', onConnected)

function onConnected (socket) {
    console.log("user connected", socket.id);
    socketConnected.add(socket.id);

    io.emit('clients-total', socketConnected.size)

    socket.on('disconnect', () => {
        console.log('socket disconnected', socket.id);
        socketConnected.delete(socket.id);
        io.emit('clients-total', socketConnected.size)
    })

    socket.on('message', (data) => {
        console.log(data)
        socket.broadcast.emit('chat-message', data)
    })

    socket.on('feedback', (data) => {
        socket.broadcast.emit('feedback', data)
    })
}

server.listen(PORT, () => {
    console.log(`server started at port ${PORT}`);
})