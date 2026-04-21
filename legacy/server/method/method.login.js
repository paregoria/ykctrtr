//console.log('parent ='  + module.parent.exports.mongodbMethod);
var crypto = require('crypto');
var mongodb = require('mongodb');
var ObjectID = mongodb.ObjectID;

var sha256 = function(str) {
  if (!str) return str;
  return crypto.createHash('sha256').update(str).digest("hex");
}

var idName = null;
exports.init = function(config) {
  idName = config.db.idName;
}

exports.login = function(reqData, callback, req){
  console.log('login');
  if (!reqData.data.login_id || !reqData.data.password) {
    callback({result: false, error : "login失敗"});
  }
  exports.methodConfig.db.database.collection(exports.methodConfig.db.userDataName)
    .findOne({login_id : reqData.data.login_id, password: sha256(reqData.data.password)}, function (err, doc) {

    if(err) throw err;

    if (doc != null) {
      if (doc.delete_flag == true) {
        console.log('deleted user. login fail!');
        callback({result: false, warm : "ログイン不可ID"});
      }
      req.session.user = {
        _id: doc._id,
        login_id: doc.login_id,
        name: doc.name,
        _auth: doc._auth
      };
      console.log('login success!');
      callback(doc);
    } else {
      console.log('login fail!');
      callback({result: false, warm : "login失敗"});
    }
  });
};


exports.logout = function(reqData, callback, req){
  delete req.session.user;
  console.log('logout success!');
  callback({result : true, msg: 'logout'});
};

exports.loginChecker = function(reqData, callback, req){
  console.log('loginChecker!');
  callback(req.session.user || {});
};


exports.signup = function(reqData, callback, req){
  if (reqData.data.password != reqData.data.password2) {
    callback({result: false, msg : "パスワード不一致。"});
    return;
  }
  delete reqData.data.password2;
  reqData.data.password = sha256(reqData.data.password);
  reqData.data.delete_flag = true;

  exports.methodConfig.db.database.collection(exports.methodConfig.db.userDataName)
      .findOne({login_id : reqData.data.login_id}, function (err, doc) {

    if(err) throw err;

    if (doc != null) {
      callback({result: false, msg : "利用されているIDです。"});
    } else {
      if(err) throw err;
      // id採番
      reqData.data[idName] = new ObjectID().toHexString();
//console.log(reqData.data);
      exports.methodConfig.db.database.collection(exports.methodConfig.db.userDataName).insert(reqData.data, {w:1}, function (err, docs) {
        if(err) throw err;
//console.log('new user.', docs);
        callback(docs.result);
      });
    }
  });
};

exports.updateLoginUserPassword = function(reqData, callback, req){
  if (reqData.data.password != reqData.data.password2) {
    callback({result: false, msg : "パスワード不一致。"});
    return;
  }

  let password = sha256(reqData.data.password);
  exports.methodConfig.db.database.collection(exports.methodConfig.db.userDataName)
      .update({_id: req.session.user._id}, {$set: {password: password}}, function (err, docs) {
    if(err) throw err;
    console.log('updateLoginUserPassword: ', req.session.user._id, password);
    callback(docs.result);
  });
};

exports.updatePassword = function(reqData, callback, req){
  let password = sha256(reqData.data.password);
  exports.methodConfig.db.database.collection(exports.methodConfig.db.userDataName)
      .update({_id: reqData.data._id}, {$set: {password: password}}, function (err, docs) {
    if(err) throw err;
    console.log('updatePassword: ', reqData.data._id, password);
    callback(docs.result);
  });
};