console.log('bridge.config file path = ' + module.filename);
const http = require('http');
const backup = require('mongodb-backup-4x');
const restore = require('mongodb-restore');
const mongodb = require('mongodb')
const ObjectID = mongodb.ObjectID
const fs = require('fs');
const zlib = require('zlib');
const path = require("path");
require('date-utils');
//var formidable = require("formidable");


var bucketName = 'backupDbFiles';
var bucketFiles = bucketName + '.files';
var bucketChunks = bucketName + '.chunks';
var backupDbDir = './backup/db';
//var backupDbDir = path.join(__dirname, 'backup/db');
//var backupDbDir = __dirname + '/../../db_backup';
var noBackupCollections = [bucketFiles, bucketChunks];

var db = null;
var dbBackupNS = null;
exports.init = function (config) {
  db = config.db;

  if (config.socketIo) {
    dbBackupNS = config.socketIo.of('/dbBackup');
    dbBackupNS.on('connection', function(socket){
      var clientIp = socket.request.connection.remoteAddress;
      console.log('dbBackup: a user connected', clientIp);
      socket.emit('dbBackup', 'Socket dbBackup connected.');
      socket.on('test', function(msg){
        console.log('message: ' + msg);
      });
      socket.on('disconnect', function(){
        console.log('dbBackup: user disconnected.');
      });
    });
  }
}


var getBucket = function() {
  const bucket = new mongodb.GridFSBucket(db.database, {
    chunkSizeBytes: 1024,
    bucketName: bucketName
  });
  return bucket;
}



var bufferToStream = function(buffer) {
  var Duplex = require('stream').Duplex;
  var stream = new Duplex();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

exports.bakcupDbFiles = function(reqData, callback, req){
  const database = db.database;
  //database.collection(bucketChunks)
  //database.collection(bucketFiles)
  getBucket()
  .find({}).toArray(function (err, docs) {
    // console.log(docs);
    callback(docs);
  });
}

// バックアップしてサーバーに格納
exports.dbBackup = function(reqData, callback, req, res){
  console.log('dbBackup start! ');
  console.log('db url: ', db.url);
  const database = db.database;

  var gzip = zlib.createGzip({chunkSize: 16 * 1024 * 1});
  gzip.on('pipe', function (src) {
    const filename = 'trtr_backup_' + new Date().toFormat('YYYYMMDD_HH24MISS') + '.tar.gz';
    gzip.pipe(getBucket().openUploadStream(filename));
  }).on('error', function(error) {
    console.log('Gzip Error: ', error);
  }).on('finish', function (src) {
    console.log('Gzip finish.');
    if (callback) callback();
    if (res) res.end();
  });

  database.listCollections().toArray(function(err, collections) {
    collections = collections.map(c => c.name).filter(name => !noBackupCollections.includes(name));
    console.log('backup target collections: ', collections);
    var before = new Date();
    backup({
      uri: db.url,
      collections: collections,
      stream: gzip,
      parser: 'json',
      metadata: true,
      options: { useNewUrlParser: true },
      callback: function(err) {
        if (err) {
          throw err;
        } else {
          var after = new Date();
          var execution_mills = after - before;
          console.log('dbBackup finish: ', execution_mills);
        }
        console.log('MongoDB Backup end!');
      }
    });
  });
}

// サーバーバックアップファイルをダウンロード
exports.dbBackupDownlod = function(reqData, callback, req, res) {
  var data = reqData.data;
  console.log('dbBackupDownlod start!: ', data.filename);

  getBucket()
    .openDownloadStreamByName(data.filename)
    .pipe(res)
    .on('error', function(error) {
      console.log('dbBackupDownlod Error: ', error);
    })
    .on('finish', function() {
      res.end();
    });
}

// サーバーバックアップファイルから復元
exports.dbBackupRestore = function(reqData, callback, req, res) {
  const data = reqData.data;
  const database = db.database;
  const gzFileName = data.filename;
  const tarFile = gzFileName.replace('.gz', '');
  const targetFile = backupDbDir + '/' + gzFileName;
  const targetTarFile = backupDbDir + '/' + tarFile;

console.log('MongoDB Restore start! ' + targetFile);

  //const inFileStream = fs.createReadStream(targetFile)
  const outFileStream = fs.createWriteStream(targetTarFile);

  const downloadStream = getBucket().openDownloadStreamByName(gzFileName);

  database.listCollections().toArray(function(err, collections) {
    collections = collections.map(c => c.name).filter(name => !noBackupCollections.includes(name));
    var gunzip = zlib.createGunzip()
      .on('error', function(err) {
        ///dbBackupNS.emit('dbBackupRestore', {error: err});
        //console.log('ERROR: Failed to gunzip ' + targetFile + ': ' + err.message);
        //console.log(targetTarFile);
      }).on('finish', function() {
        console.log('Finish gunzip file.');
        //dbBackupNS.emit('dbBackupRestore', {message: 'Finished gunzip file.'});
        //var outFileStream = fs.createReadStream(targetTarFile); // simulate filesystem stream
      }).on('close', function() {
        console.log('Close gunzip file.');
      });

    downloadStream
      .pipe(gunzip)
      //.pipe(outFileStream)
      .on('error', function(err) {
        console.log('ERROR: Failed to mongodb ' + targetFile + ': ' + err.message);
        console.log(targetTarFile);
        dbBackupNS.emit('dbBackupRestore', {error: {name: 'dbFile', message: err.message}});
      }).on('finish', function() {
        console.log('Finish download mognodb file.');
        dbBackupNS.emit('dbBackupRestore', {message: 'Finished get mognodb file on serve.'});
        //var outFileStream = fs.createReadStream(targetTarFile); // simulate filesystem stream
      }).on('close', function() {
        console.log('Close mognodb file.');
      });

    var before = new Date();
    dbBackupNS.emit('dbBackupRestore', {message: 'restore start.'});
    restore({
      uri: db.url, // mongodb://<dbuser>:<dbpassword>@<dbdomain>.mongolab.com:<dbport>/<dbdatabase>
      root: backupDbDir,
      //tar: tarFile,
      parser: 'json',
      metadata: true,
      stream: gunzip, // send this stream into db
      dropCollections: collections,
      options: { useNewUrlParser: true },
      callback: function(err) { // callback after restore
        if (err) {
          //console.error(err);
          //callback(err);
          console.log(err);
          dbBackupNS.emit('dbBackupRestore', {error: err});
        } else {
          var after = new Date();
          var execution_mills = after - before;
          console.log('dbBackupRestore finish: ', execution_mills);
          //callback('restore done.');
          dbBackupNS.emit('dbBackupRestore', {message: 'restore done.'});
        }
        console.log('MongoDB Restore end!');
      }
    });
  });
  callback('MongoDB Restore started.');
}

// サーバーバックアップファイル削除
exports.dbBackupDelete = function(reqData, callback, req, res) {
  var data = reqData.data;
  var _id = data._id;
  var filename = data.filename;
  console.log('dbBackupDownlod start!: ', data.filename, _id);

  getBucket().delete(new ObjectID(_id), function(error) {
    if (error) {
      console.log('dbBackupDelete error: ', error);
      callback(error);
    }
    console.log('DeleteFile: ' + _id);
    callback('DeleteFile: ' + _id);
  });
}

exports.dbBackupAndDownlod = function(reqData, callback, req, res){
  var data = reqData.data;
  /*
  if (!data.dir) {
    console.log('Parameter dir is required.');
    callback('Parameter dir is required.');
    return;
  }
  */

  console.log('dbBackupAndDownlod start! ');

  var gzip = zlib.createGzip({chunkSize: 16 * 1024 * 1});
  gzip.on('pipe', function (src) {
    res.writeHead(200, {
      //'Content-Length': 123,
      //'Content-Type': 'application/x-tar',
      'Content-Type': 'application/octet-stream',
      //"Content-Disposition": "attachment"
      'Content-Disposition': 'attachment; filename=test.tar.gz'
    });
    gzip.pipe(res);
  });
  /*
  gzip.on('finish', function (src) {
    console.log(2, 'finish');
  });
  */
  /*
  var zipSize = 0;
  gzip.on('data', function(chunk){
    zipSize += chunk.length;
    console.log('zipSize', zipSize);
  })
  */
  var before = new Date();
  backup({
    //logger: backupBaseDir + '/logger',
    uri: db.url,
    //root: backupDir,
    //parser: data.parser || oneFileJson,
    parser: 'json',
    metadata: true,
    //numCursors: 1000,
    stream: gzip,
    //root: backupBaseDir,
    metadata: true,
    //tar: 'backup.tar',
    options: { useNewUrlParser: true },
    callback: function(err) {
      if (err) {
        //console.error(err);
        //callback('error');
        throw err;
        //return;
      } else {
        var after = new Date();
        var execution_mills = after - before;
        console.log('dbBackupDownlod finish: ', execution_mills);
      }
      console.log('MongoDB Backup end!');
    }
  });
}




exports.dbUploadRestore = function(reqData, callback, req, res) {
  var data = reqData.data;
console.log('MongoDB Restore start! ');

  var before = new Date();
  var doRestore = function(stream) {
    restore({
      uri: db.url, // mongodb://<dbuser>:<dbpassword>@<dbdomain>.mongolab.com:<dbport>/<dbdatabase>
      //logger: backupBaseDir + '/logger',
      root: backupDbDir,
      parser: 'json',
      //tar: 'restore.tar',
      drop: true,
      stream: stream, // send this stream into db
      options: { useNewUrlParser: true },
      callback: function(err) { // callback after restore
        if (err) {
          console.error(err);
          callback(err);
        } else {
          var after = new Date();
          var execution_mills = after - before;
          console.log('dbUploadRestore finish: ', execution_mills);
          callback('restore done.');
        }
        console.log('MongoDB Restore end!');
      }
    });
  }

  var base64Data = data.replace(/^data:application\/x-gzip;base64,/, "").replace(/^data:application\/gzip;base64,/, "");
  var buffer = Buffer.from(base64Data, 'base64');
  zlib.unzip(buffer, function(err, buffer) {
    if (err) {
      console.log(err);
      callback(err);
    } else {
      doRestore(bufferToStream(buffer));
    }
  });
}
