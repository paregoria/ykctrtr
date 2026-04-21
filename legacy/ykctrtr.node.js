
/**
 * Module dependencies.
 */
var connect = require('connect');
var compression = require('compression');
var cookieSession = require('cookie-session');
var serveStatic = require('serve-static');
var bodyParser = require('body-parser');
var http = require('http');
var https = require('https');
var path = require('path');
var urlParse = require("url");
var app = connect();

//app.use(express.cookieParser("cookieParser"));
app.use(cookieSession({secret: 'secret', httpOnly: false, secure: false, maxAge: (7 * 24 * 3600000)})); //2 weeks

app.use(compression());


if (process.env.PRODUCT) {
  var forceSsl = function (req, res, next) {
    // 強制に https を使わせる
    if (req.headers['x-forwarded-proto'] !== 'https') {
      res.writeHead(302, {
        'Location': ['https://', req.headers.host, req.url].join('')
      });
      res.end();
    }
    next();
  };
  app.use(forceSsl);
  app.use(serveStatic(path.resolve(__dirname, 'client'), { maxAge: 60 * 60 * 1000 }));
} else {
  app.use(serveStatic(path.resolve(__dirname, 'client'), { maxAge: 0 }));
  app.use(function(req, res, next) {
      //res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');
      //res.setHeader('Expires', '-1');
      //res.setHeader('Pragma', 'no-cache');

      //res.setHeader('Expires', 'Sat, 26 Jul 1997 05:00:00 GMT');
      //res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
      //res.setHeader('Cache-Control', 'post-check=0, pre-check=0', false);
      //res.setHeader('Pragma', 'no-cache');
      next();
  });
}
app.use('/db_backup', serveStatic(path.resolve(__dirname, 'db_backup')));
//app.use(bodyParser.json());
app.use(bodyParser.json({limit:'100mb', extended: true}));
//app.use(express.favicon());
//app.use(express.logger('dev'));
//app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.urlencoded({limit:'100mb', extended: true, parameterLimit: 1000000}));



/*
app.configure('development', function(){
  app.use(express.errorHandler());
})
*/



var server = null;
if (process.env.PRODUCT) {
  server = http.createServer(app);
} else {
  var https = require('https');
  var fs = require('fs');
  var sslOptions = {
    key: fs.readFileSync('./ssl-cert/server.key'),
    cert: fs.readFileSync('./ssl-cert/server.crt'),
    ca: fs.readFileSync('./ssl-cert/ca.crt'),
    requestCert: true,
    rejectUnauthorized: false
  };
  //server = https.createServer(sslOptions, app);
  server = http.createServer(app);
}

var io = require('socket.io')(server);
var chokidar = require('chokidar');

//CORS middleware
var allowCrossDomain = function(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
}
var allowCacheControl = function(req, res, next) {
  res.setHeader('Cache-Control', 'max-age=172800');
  next();
}
app.use(allowCrossDomain);
app.use(allowCacheControl);

/*
app.configure('production', function(){
  app.use(express.errorHandler());
})
*/

console.log('process.env.PRODUCT : ' + process.env.PRODUCT);
console.log('process.env.NODE_ENV : ' + process.env.NODE_ENV);
console.log('process.env.GOOGLE_CLOUD_PROJECT : ' + process.env.GOOGLE_CLOUD_PROJECT);

if (!process.env.PRODUCT) {
  let liveReloadNS = io.of('/liveReload');

  let watcher = chokidar.watch('client', {ignored: /[\/\\]\./, followSymlinks: true}).on('all', function (event, path) {
    path = path.replace('client/', '').replace('/workspace/bridgebuilder/repository/', 'repo/').replace('/workspace/bridgebuilder/', '');
    //console.log(event, path);
    //client/template/trtr.frontend.components.html
    liveReloadNS.emit('liveReload', { path: path });
  });
  watcher.add('/workspace/bridgebuilder/repository');
  watcher.add('/workspace/bridgebuilder/js');

  liveReloadNS.on('connection', function(socket){
    console.log('liveReload: a user connected');
    socket.emit('liveReload', { liveReload : 'connected' });
    socket.on('test', function(msg){
      console.log('message: ' + msg);
    });
    socket.on('disconnect', function(){
      console.log('liveReload: user disconnected.');
    });
  });
} else {

}

var bridge_config = require('./server/bridge.config');
bridge_config.mongodbBackup.socketIo = io;
bridge_config.board.socketIo = io;
var bridge = require('./bridge-node')(bridge_config);
app.use(bridge.route);
var studybook = require('./bridge-node-studybook')(bridge.route);

/*
process.on('uncaughtException', function(err) {
    console.log(err);
});
*/

bridge.route.tmpls = function(req, res){
  req.headers = {origin: '157.7.133.77'};
  res.json = function(json) {
    res.end(json.text || JSON.stringify(json, null, 2));
  }
  var url_parts = urlParse.parse(req.url, true);
  req.body.req = [{"key":"text","method":"templateSet","data":{"template_group_id": url_parts.query.template_group_id}}];
  bridge.process(req, res);
};

app.use(function(err, req, res, next) {
  res.end(err.message); // this catches the error!!
});


server.listen(process.env.PORT || 8182, process.env.IP || "0.0.0.0", function(){
  var addr = server.address();
  server.keepAliveTimeout = 300 * 1000;
  console.log("server listening at", addr.address + ":" + addr.port + ', keepAliveTimeout: ' + server.keepAliveTimeout);
});


//const cron = require('node-cron');
//cron.schedule('*/30 * * * * *', () => {
//cron.schedule('0 0 7,20 * * *', () => {
//  console.log('----------backup-----------');
//  bridge_config.mongodbBackup.module.dbBackup();
//});

