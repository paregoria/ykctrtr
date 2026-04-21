console.log('bridge.config file path = ' + module.filename);
var mongodb = require('mongodb');
var MongoClient = mongodb.MongoClient;

var os = require('os');
var hostname = os.hostname();

var commonFilter = require('../bridge-node/filter/filter.common');
var loginFilter = require('./filter/filter.login');
var orignChecker = function(next, reqData, req, res) {
  var origin = req.headers.origin || req.headers.referer || '';

  if (
    origin.indexOf('34.168.131.176') > -1 ||
    origin.indexOf('localhost') > -1 ||
    origin.indexOf('127.0.0.1') > -1 ||
    origin.indexOf('ykctrtr.uc.r.appspot.com') > -1 ||
    origin.indexOf('mapdemo-471102.an.r.appspot.com') > -1 ||
    origin.indexOf('ykctrtr.herokuapp.com') > -1 ||
    //|| origin.indexOf('bridge-choish.c9.io') > -1
    //|| origin.indexOf('http://uwkk2251a358.wadolsh.koding.io') > -1
    origin.indexOf('ll18b2c.glddns.com') > -1 ||
    //origin.indexOf('wadolsh.iobb.net') > -1 ||
    origin.indexOf('106.168.34.105') > -1 ||
    origin.indexOf('wadolsh.synology.me') > -1 ||
    origin.indexOf('192.168.') > -1 ||
    origin.indexOf('paregoria.ddns.net') > -1) {

  }
  else {
    console.log('origin', origin);
    throw new Error('接近不可');
  };
  //console.log(req);
  next();
}

exports.commonMethod = {
  module: require('../bridge-node/method/method.common'),
}

const projectId = process.env.GOOGLE_CLOUD_PROJECT;
let dbName = 'ykctrtr-vm-sendbox'; // Default (Dev)

if (projectId === 'ykctrtr') {
  dbName = 'heroku_v75gb8lx';
} else if (projectId === 'mapdemo-471102') {
  dbName = 'ykctrtr-vm-demo-mask';
}

var db_url = 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/' + dbName + '?retryWrites=true&w=majority&maxPoolSize=100&connectTimeoutMS=180000';
//url: 'mongodb://mongodb:27017/ykcform',
//db_url = 'mongodb://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@ds023398.mlab.com:23398/heroku_v75gb8lx';
// https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/

console.log('db_url', db_url);

//console.log('hostname: ' + JSON.stringify(process.env.PRODUCT));
exports.mongodbMethod = {
  module: require('../bridge-node/method/method.mongodb'),
  db: {
    idName: '_id',
    useOid: false,
    url: db_url,
    conn: null,
    userDataName: 'login_user',
    collections: {
      jpon2012: {
        idName: '_id',
        useOid: true
      }
    }
  },
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}

exports.mongodbExtendMethod = {
  module: require('./method/method.mongodbExtend'),
  db: {
    idName: '_id',
    useOid: false,
    url: db_url,
    database: null,
    userDataName: 'login_user'
  },
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}

console.log("mongodbMethod.db.url: " + exports.mongodbMethod.db.url);
var authData = {
  mydata: {},
  login_user: { _write: 2, _read: 0 },
  service_time: { _write: 1, _read: 1 },
  find_service: {
    _write: 1,
    _read: 0,
    _field: {
      result: {
        _write: 0
      },
      isNew: {
        _write: 0
      },
      findServiceComment: {
        _write: 0
      },
      result_update_name: {
        _write: 0
      },
      result_update_date: {
        _write: 0
      },
      result_update_user: {
        _write: 0
      },
      findServiceLat: {
        _write: 0
      },
      findServiceLng: {
        _write: 0
      },
      findServiceVisitHistory: {
        _write: 0
      }
    }
  },
  jpon2012: { _write: 1, _read: 0 },
  find_service_plan: { _write: 1, _read: 1 },
  app_setting: { _write: 1, _read: 0 },
  kanaga14: { _write: 0, _read: 0 },
  trtr: { _write: 1, _read: 0 },
  trtr_request: { _write: 0, _read: 1 },
  trtr_visit: { _write: 0, _read: 0 },
  trtr_setting: { _write: 1, _read: 0 },
  trtr_find_data: { _write: 0, _read: 0 },
  trtr_search_query: { _write: 1, _read: 0 },
  trtr_fileno_status: { _write: 1, _read: 0 },
  trtr_index: { _write: 1, _read: 0 },

  template_group: { _write: 1, _read: 0 },
  template: { _write: 1, _read: 0 }
};

loginFilter.init({ idName: exports.mongodbMethod.db.idName, authData: authData });

exports.loginMethod = {
  module: require('./method/method.login'),
  db: exports.mongodbMethod.db,
  beforeFilter: [orignChecker], // , commonFilter.startLogger
  afterFilter: [commonFilter.endLogger],
  //authCheck:
}

exports.ykcformMethod = {
  module: require('./method/method.ykcform'),
  db: exports.mongodbMethod.db,
  //beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}
/*
exports.evcMethod = {
  module : require('./method/method.evc'),
  db : exports.mongodbMethod.db,
  //beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.addLastUpdate],
  afterFilter : [commonFilter.endLogger],
}
*/

exports.openMethod = {
  module: require('./method/method.open'),
  db: exports.mongodbMethod.db,
  beforeFilter: [orignChecker, commonFilter.startLogger],
  afterFilter: [commonFilter.endLogger],
}

exports.builderMethod = {
  module: require('./method/method.builder'),
  db: exports.mongodbMethod.db,
  beforeFilter: [orignChecker, commonFilter.startLogger],
  afterFilter: [commonFilter.endLogger],
}

exports.mongodbBackup = {
  module: require('./method/method.mongodbBackup'),
  db: exports.mongodbMethod.db,
  //beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}

exports.mongodbGridFs = {
  module: require('./method/method.mongodbGridFs'),
  db: exports.mongodbMethod.db,
  //beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}

exports.board = {
  module: require('./method/method.board'),
  db: exports.mongodbMethod.db,
  //beforeFilter : [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.authCheck, loginFilter.addLastUpdate],
  beforeFilter: [orignChecker, commonFilter.startLogger, loginFilter.loginCheck, loginFilter.addLastUpdate],
  afterFilter: [commonFilter.endLogger],
}

//console.log('MongoClient');
var options = {
  server: {
    socketOptions: {
      socketTimeoutMS: 5000,
      connectTimeoutMS: 5000
    }
  }
};

/*
MongoClient.connect(db_url, options, function(err, database) {
  if (err) throw err;
  console.log('mongodb connected.');
  exports.mongodbMethod.db.database = database;
});
*/

MongoClient.connect(db_url, function(err, client) {
  console.log("Connected successfully to server");

  // const db = client.db(process.env.PRODUCT ? 'heroku_v75gb8lx' : 'ykcform');
  const db = client.db(dbName);

  exports.mongodbMethod.db.database = db;
});