var http = require('http');
var https = require('https');
//var httpProxy = require('http-proxy');
var path = require('path');
var urlParse = require("url");

module.exports = function(route) {

  route.assets = function(req, res) {
    var urlData = urlParse.parse(req.url, true);
    var path = 'https://wol.jw.org' + urlData.path;
    //var url = req.url.split('\?')[1];
  	console.log('open http: ' + path);
  	//var extension = query.substr(query.lastIndexOf('.') + 1);

    if (!urlData.path) res.end();

    (path.startsWith('https') ? https : http).get(path, function(response) {
  //console.log(JSON.stringify(response.headers));
      var contentType = response.headers['content-type'];
  console.log('contentType: ', contentType);

      response.setEncoding('utf8');

      if (contentType.indexOf('text') > -1 || contentType.indexOf('javascript') > -1) {
        res.setHeader('Content-Type', contentType);
        var body = '';
        response.on('data', function(chunk){
          body += chunk;
        });

        response.on('end', function(){
          res.write(body);
          res.end();
        });
      } else {
        /*
  console.log('data....1')
        const data = [];
        response.on('data', function (chunk) {
  console.log('data....2')
          data.push( chunk );
        });
        response.on('end', function () {
  console.log('end....1', response.statusCode)
          const buf = (response.statusCode === 200) ? Buffer.concat( data ) : null;
  console.log('end....2')
          res.write(buf);
          res.end();
        });
        */

        res.setHeader('Content-Type', contentType);
        response.pipe(res);
      }
      console.log("Get response: " + response.statusCode);
    }).on('error', function(e) {
      console.log("Get error: " + e.message);
    });
  }


  route.http = function(req, res) {
    var urlData = urlParse.parse(req.url, true);
    var query = urlData.query;
    //var url = req.url.split('\?')[1];
  	console.log('open http: ' + query.url);
  	//var extension = query.substr(query.lastIndexOf('.') + 1);

    if (!query || !query.url) res.end();

    (query.url.startsWith('https') ? https : http).get(query.url, function(response) {
  //console.log(JSON.stringify(response.headers));
      var contentType = response.headers['content-type'];
  console.log('contentType: ', contentType);

      response.setEncoding('utf8');

      if (contentType.indexOf('text') > -1) {
        var body = '';
        response.on('data', function(chunk){
          body += chunk;
        });

        response.on('end', function(){
          res.write(body);
          res.end();
        });
      } else {
        const data = [];
        response.on('data', function (chunk) { data.push( chunk ); });
        response.on('end', function () {
          const buf = (res.statusCode === 200) ? Buffer.concat( data ) : null;
          res.end();
        });
      }
      console.log("Get response: " + response);
    }).on('error', function(e) {
      console.log("Get error: " + e.message);
    });
  };


}


