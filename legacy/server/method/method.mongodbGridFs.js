console.log('bridge.config file path = ' + module.filename);
const http = require('http');
const mongodb = require('mongodb')
const ObjectID = mongodb.ObjectID
const fs = require('fs');
const zlib = require('zlib');
const path = require("path");


var db  = null;
exports.init = function (config) {
  db = config.db;
}


var getBucket = function(bucketName) {
  const bucket = new mongodb.GridFSBucket(db.database, {
    chunkSizeBytes: 1024,
    bucketName: bucketName
  });
  return bucket;
}

exports.getFileList = function(reqData, callback, req){
  getBucket(reqData.bucketName)
    .find({}).toArray(function (err, docs) {
      // console.log(docs);
      callback(docs);
    });
}

// サーバーバックアップファイル削除
exports.deleteFile = function(reqData, callback, req, res) {
  var data = reqData.data;
  var bucketName = data.bucketName
  var _id = data._id;
  var filename = data.filename;
  console.log('deleteFile start!: ', data.filename, _id);

  getBucket(bucketName).delete(new ObjectID(_id), function(error) {
    if (error) {
      console.log('deleteFile error: ', error);
      callback(error);
    }
    console.log('deleteFile: ' + _id);
    callback('deleteFile: ' + _id);
  });
}



// サーバーバックアップファイルをダウンロード
exports.downlodFile = function(reqData, callback, req, res) {
  var data = reqData.data;
  var bucketName = data.bucketName;
  var _id = data._id;
  console.log('downlodFile start!: ', _id);

  getBucket(bucketName)
    .openDownloadStream(_id)
    .pipe(res)
    .on('error', function(error) {
      console.log('downlodFile Error: ', error);
    })
    .on('finish', function() {
      res.end();
    });
}

exports.uploadFile = function(reqData, callback, req, res) {
  var data = reqData.data;
  var base64Data = data.replace(/^data:application\/x-gzip;base64,/, "").replace(/^data:application\/gzip;base64,/, "");
  var buffer = Buffer.from(base64Data, 'base64');

  var bufferToStream = function(buffer) {
    var Duplex = require('stream').Duplex;
    var stream = new Duplex();
    stream.push(buffer);
    stream.push(null);
    return stream;
  }

  bufferToStream(buffer)
    .pipe(getBucket().openUploadStream('meistersinger.mp3'))
    .on('error', function(error) {
      console.log('uploadFile error!', error);
    })
    .on('finish', function() {
      console.log('uploadFile done!');
      process.exit(0);
    });
}
