console.log('bridge.config file path = ' + module.filename);
const mongodb = require('mongodb')
const ObjectID = mongodb.ObjectID
const fs = require('fs');
const zlib = require('zlib');
const path = require("path");

var db = null;
var io = null;
var boardNS = null;
exports.init = function (config) {
  db = config.db;
  if (config.socketIo) {
    io = config.socketIo;
    boardNS = config.socketIo.of('/board');
    boardNS.on('connection', function(socket) {
      var clientIp = socket.request.connection.remoteAddress;
      console.log('[socket] board: a user connected', clientIp);
      socket.emit('board', 'Socket board connected.');
      socket.on('test', function(msg){
        console.log('message: ' + msg);
      });
      socket.on('disconnect', function() {
        console.log('board: user disconnected.');
      });

      socket.on('join', (board_id, msg) => {
        socket.join(board_id, () => {
          //let rooms = Object.keys(socket.rooms);
          //console.log(rooms); // [ <socket.id>, 'room 237' ]
          //boardNS.emit('msg', 'new_user1');
          boardNS.to(board_id).emit('msg', {join: 'new_user2'});
          //boardNS.broadcast.to(board_id).emit('msg', 'new_user3');
          //io.to(board_id).emit('msg', 'new_user'); // broadcast to everyone in the room
        });
      });

      socket.on('leave', (board_id, msg) => {
        socket.leave(board_id, () => {
          boardNS.to(board_id).emit('msg', {leave: 'leave2'});
        });
      });

      socket.on('comment', (board_id, msg) => {
        boardNS.to(board_id).emit('msg', msg);
      });

    });
  }
}


exports.boardEmit = function(reqData, callback, req, res) {
  var data = reqData.data;
  boardNS.to(data.board_id).emit('msg', {comment: data.emit, user: req.session.user});
  callback('emitted');
}
