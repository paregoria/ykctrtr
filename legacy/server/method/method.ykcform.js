console.log('bridge.config file path = ' + module.filename);
var http = require('http');

exports.mainMenuList = function(reqData, callback, req){
	console.log('mainMenuList!');
  exports.methodConfig.db.database.collection('app_setting').findOne({_id: 'apps'}, function (err, doc) {
    if(err) throw err;

    if (doc != null && doc.apps) {
      var apps = doc.apps;
      var user = req.session.user;
      for (var key in apps) {
        if (apps[key].read == 0) {

        } else if (!user._auth || !user._auth[key] || user._auth[key].read < apps[key].read) {
          delete doc.apps[key];
        }
      }
      //console.log('login success! ' + req.session.user);
      callback(doc);
    }
    //exports.methodConfig.db.close();
  });
};

exports.findServiceStatistics = function(reqData, callback, req){
	console.log('findServiceStatistics!');
	console.log(reqData.data.$match);
  exports.methodConfig.db.database.collection('find_service').aggregate([
    { $match : reqData.data.$match || null },
    { $group : { "_id"  : reqData.data.$group, "count" : { "$sum" : 1 } } },
    { $sort: { _id: 1 } }
  ], {
  }, function (err, doc) {
    if(err) throw err;
    callback(doc);
    //exports.methodConfig.db.close();
  });
};

exports.getDataByUrl = function(reqData, callback, req){
	console.log('getDataByUrl!');

  http.get(reqData.data.parm, function(res) {
    var body = '';
    res.setEncoding('utf8');

    res.on('data', function(chunk){
      body += chunk;
    });

    res.on('end', function(res){
      try {
        callback(JSON.parse(body.trim()));
      } catch (e) {
        callback(body);
      }
    });

    console.log("Got response: " + res.statusCode);
  }).on('error', function(e) {
    console.log("Got error: " + e.message);
  });
};

exports.updateLastVisitByFileno = function(reqData, callback, req){
  var trtr = exports.methodConfig.db.database.collection('trtr');
  var trtr_visit = exports.methodConfig.db.database.collection('trtr_visit');
  var fileno = reqData.data;

  trtr.find({fileno: fileno}, {_id: 1}).snapshot().toArray(function(err, docs) {
    updateLastvisit(0, docs, callback, trtr, trtr_visit);
  });
};

exports.updateLastVisitById = function(reqData, callback, req){
  var trtr = exports.methodConfig.db.database.collection('trtr');
  var trtr_visit = exports.methodConfig.db.database.collection('trtr_visit');
  var _id = reqData.data;
  updateLastvisit(0, [{_id: _id}], callback, trtr, trtr_visit);
};

var updateLastvisit = function(idx, array, callback, trtr, trtr_visit) {
  var trtr_id = array[idx]._id;
  trtr_visit.find({trtr_id: trtr_id, visit_result: "○"})
      .sort({visit_date:-1}).limit(1).toArray(function(err, docs) {
    var lastmet = docs[0];

    trtr_visit.find({trtr_id: trtr_id})
        .sort({visit_date:-1}).limit(1).toArray(function(err, docs) {
      var lastvisit = docs[0];

      const items = trtr_visit.aggregate([
        {$match: {trtr_id: trtr_id}},
        {$unwind: "$visit_status"},
        {$match: {"visit_status": {$regex: '代(男性|女性)'}}},
        {$group: {_id: "$visit_status", "visit_date": {$max:"$visit_date"}}}
      ]).toArray(function (err, items) {
        if(err) throw err;

        var lastagesex = {};
        items.forEach(function(item) {
          lastagesex[item._id] = item.visit_date;
        });

        trtr.update({_id: trtr_id}, {$set: {
          _id: trtr_id,
          lastagesex: lastagesex,
          //lastagesex: JSON.stringify(lastagesex),
          lastvisit: !lastvisit ? null : lastvisit.visit_result + ' ' + lastvisit.visit_date,
          lastmet: !lastmet ? null : lastmet.visit_result + ' ' + lastmet.visit_date,
        }}, function(err, docs) {
          idx++;
          if (array[idx]) {
            updateLastvisit(idx, array, callback, trtr, trtr_visit);
          } else {
            callback('request end.');
          }
        });
      });
    });
  });
}

exports.keepCollection = function(reqData, callback, req) {
	console.log('keepCollection!');
	console.log(reqData.data);
	let source = exports.methodConfig.db.database.collection(reqData.data.source);
	let destination = exports.methodConfig.db.database.collection(reqData.data.destination);

  source.find({}).toArray(function (err1, docs) {
    if (err1) throw err1;
    destination.insert({_id: new Date().getTime(), data: docs}, function (err2, docs2) {
      if (err2) throw err2;
      callback(docs2.ops[0]._id);
    })
  });
};
