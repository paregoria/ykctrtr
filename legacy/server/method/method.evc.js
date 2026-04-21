

//var request = require('request');
var http = require('http');
var https = require('https');
var zlib= require('zlib');
//https.globalAgent.options.secureProtocol = 'TLSv1_method';
exports.requestDataByUrl = function(reqData, callback, req){
	console.log('getDataByUrl!');

  var getByUrl = function(path) {
    var protocol = http;
    if (path.host) {
      if (path.host.indexOf('http://') > -1) {
        path.host = path.host.replace('http://', '');
      } else if (path.host.indexOf('https://') > -1) {
        protocol = https;
        path.host = path.host.replace('https://', '');
      }
    } else {
      path = encodeURI(path);
//console.log('encodeURI->', path);
      if (path.indexOf('http://') > -1) {
        //path = path.replace('http://', '');
      } else if (path.indexOf('https://') > -1) {
        protocol = https;
        //path = path.replace('https://', '');
      }
    }
//console.log('path ->', path);

    protocol.get(path, function(res) {
      console.log("Got response: " + res.statusCode);
      if (res.statusCode == 301) {
//console.log('location', res.headers.location);
//console.log('301 -> ', res.headers.location);
        getByUrl(res.headers.location);
      } else {
//console.log('res', res);

        var output = null;
        if( res.headers['content-encoding'] == 'gzip' ) {
          var gzip = zlib.createGunzip();
          res.pipe(gzip);
          output = gzip;
        } else {
          output = res;
        }

        var body = '';
        //res.setEncoding('utf8');
        output.on('data', function(chunk){
          chunk = chunk.toString('utf-8');
          body += chunk;
        });
       
        output.on('end', function(res){
//console.log('302 -> ', body);
          try {
              callback(JSON.parse(body.trim()));
          } catch (e) {
              callback(body);
          }
          //return next(false, body);
        });
      }
    }).on('error', function(e) {
      console.log("Got error: " + e.message);
      throw e;
    });
  };
  getByUrl(reqData.data.parm);
};

