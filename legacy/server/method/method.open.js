/**
 * リスト取得
 */
exports.openList = function(reqData, callback){
//console.log('reqListQuery', reqData.dataName, reqData.parm);
  var result = exports.methodConfig.db.database.collection(reqData.dataName).find(reqData.parm);
  if (reqData.option) {
    var option = null;
    for (var key in reqData.option) {
      option = reqData.option[key];
      result[key](option);
    }
  }
  result.toArray(function (err, docs) {
    if(err) throw err;
    callback(docs);
  });
};

//var request = require('request');
var http = require('http');
var https = require('https');
var zlib= require('zlib');
//https.globalAgent.options.secureProtocol = 'TLSv1_method';
exports.openDataByUrl = function(reqData, callback, req, res){
	console.log('getDataByUrl!');

  var getByUrl = function(options) {
    var protocol = http;
    var execMethod = 'request';
    if (options.host) {
      if (options.host.indexOf('http://') > -1) {
        options.host = options.host.replace('http://', '');
        options.protocol = 'http:';
      } else if (options.host.indexOf('https://') > -1) {
        protocol = https;
        options.host = options.host.replace('https://', '');
        options.protocol = 'https:';
      }
    } else {
      execMethod = 'get';
      options = encodeURI(options);
//console.log('encodeURI->', options);
      if (options.indexOf('http://') > -1) {
      } else if (options.indexOf('https://') > -1) {
        protocol = https;
      }
      //options = new URL(options);
    }

    var data = null;
    if (options.data) {
      data = options.data;
      delete options.data;
    }
console.log('data: ', data);
//console.log('path ->', protocol, options);

    const req = protocol[execMethod](options, function(response) {
      //console.log("Get response: " + response.statusCode, response.headers, res);
      var setCookie = response.headers['set-cookie'];
      if (setCookie) {
        res.setHeader('proxy-set-cookie', setCookie.join('; '));
      }
      if (response.statusCode == 301) {
//console.log('location', response.headers.location);
//console.log('301 -> ', response.headers.location);
        getByUrl(response.headers.location);
      } else {
//console.log('response', response);

        var output = null;
        if( response.headers['content-encoding'] == 'gzip' ) {
          var gzip = zlib.createGunzip();
          response.pipe(gzip);
          output = gzip;
        } else {
          output = response;
        }

        var body = '';
        //response.setEncoding('utf8');
        output.on('data', function(chunk){
          chunk = chunk.toString('utf-8');
          body += chunk;
        });

        output.on('end', function(response){
//console.log('302 -> ', body);
//console.log('end');
          try {
              callback(JSON.parse(body.trim()));
          } catch (e) {
              callback(body);
          }
          //return next(false, body);
        });
      }
    });

    req.on('error', function(e, request, response) {
      //response.end();
      console.log("error: " + e.message);
      //response.end();
      // throw e;
    });

    if (data) {
      console.log("data:", data);
      req.write(data);
    } else {
      req.write(" ");
    }

  };
  getByUrl(reqData.data.parm);
};

