console.log('bridge.config file path = ' + module.filename);
var mongodb = require('mongodb');
var connects = {};

exports.mongodbCollections = function(reqData, callback, req){
	console.log('findServiceStatistics!');
	console.log(reqData.data.collection);
    var db = exports.methodConfig.db.database;
    var data = reqData.data;
    var collection = null;

    if (data.command == 'create') {
        var collection = db.createCollection(data.collection, function(err, collection){
    	    if (err) throw err;
    	   	console.log("Created: " + collection);
    	   	callback(collection);
    	});
    }
};

exports.mongodbConnect = function(reqData, callback, req) {
  console.log('connectDB!');
  var data = reqData.data;
  var connectId = reqData.connectId;
  var db_url = null;
  var database = data.database;
  if (data.url) {
    var loginStr = data.user ? data.user + ':' + data.password + '@' : '';
    //db_url = 'mongodb://' + loginStr + 'ds023398.mlab.com:23398/' + database + '?maxPoolSize=100&connectTimeoutMS=180000';
    db_url = 'mongodb+srv://' + loginStr + 'cluster-v75gb8lx.aqhuu.mongodb.net/' + database + '?retryWrites=true&w=majority&maxPoolSize=100&connectTimeoutMS=180000'
  } else {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT;
    let dbName = 'ykctrtr-vm-sendbox'; // Default (Dev)

    if (projectId === 'ykctrtr') {
      dbName = 'heroku_v75gb8lx';
    } else if (projectId === 'mapdemo-471102') {
      dbName = 'ykctrtr-vm-demo-mask';
    }
    
    db_url = 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/' + dbName + '?retryWrites=true&w=majority&maxPoolSize=100&connectTimeoutMS=180000';
  }
console.log('url: ' + db_url);
  mongodb.MongoClient.connect(db_url, {useNewUrlParser: true}, function(err, dbConn) {
    if(err) throw err;
    //if (req.session.db && req.session.db[connectId]) req.session.db[connectId].close();
    //if (!req.session.db) req.session.db = {};
    //req.session.db[connectId] = dbConn;

    if (connects && connects[connectId]) connects[connectId].close();
    connects[connectId] = dbConn;
    callback({connectDB: 'connected'});
  });
}

exports.mongodbClose = function(reqData, callback, req) {
  console.log('dbClose!');
  var data = reqData.data;
  var connectId = reqData.connectId;
  if (connects && connects[connectId]) connects[connectId].close();
  delete connects[connectId];
  callback({dbClose: 'close'});
}

exports.mongodbConnectIdList = function(reqData, callback, req) {
  console.log('connectIdList!');
  callback(Object.keys(req.session.db));
}

exports.mongodbCommand = function(reqData, callback, req) {
	console.log(reqData.key, 'runCommand!');
	var data = reqData.data;
  var connectId = reqData.connectId;
  //var db = exports.methodConfig.db.database;
  var client = connects[connectId];

  if (!client) {
    callback({error : 'Not Connected. Select Database.'})
  }

  const projectId = process.env.GOOGLE_CLOUD_PROJECT;
  let dbName = 'ykctrtr-vm-sendbox'; // Default (Dev)

  if (projectId === 'ykctrtr') {
    dbName = 'heroku_v75gb8lx';
  } else if (projectId === 'mapdemo-471102') {
    dbName = 'ykctrtr-vm-demo-mask';
  }

  var db = client.db(dbName);
  var command = new Function('db', 'callback', 'mongodb', "var func = " + data.command + "; func(db, callback, mongodb);");

  try {
    command(db, callback, mongodb);
  } catch(e) {
    console.log(e);
    callback({error: e});
  }
}
