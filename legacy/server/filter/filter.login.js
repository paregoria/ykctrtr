require('date-utils');

var idName = null;
var authData = null;
exports.init = function(config) {
  idName = config.idName;
  authData = config.authData;
}

exports.loginCheck = function(next, reqData, req, res) {
  if (!req.session.user) {
    console.log('user session is not existed!');
    throw new Error('no_session');
  }
  next();
}

exports.addLastUpdate = function(next, reqData, req) {
  var method = reqData.method;
  if (method.indexOf('Update') > 0
    || method.indexOf('Insert') > 0
    || method.indexOf('Save') > 0) {

    var data = reqData.data;
    var _update = reqData.data._update;

    if ((!reqData.query && !reqData.data[idName]) || method.indexOf('Insert') > 0) {
      if (!reqData.data._update) {
        _update = reqData.data._update = {};
      }
      if (req.session.user) {
        data._update.first_update_name = req.session.user['name'];
        data._update.first_update_user = req.session.user[idName];
      }
      //data._update.first_update_date = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
      data._update.first_update_date = new Date().toFormat('YYYY-MM-DD HH24:MI:SS');
      if (req.session.user) {
        data._update.last_update_name = req.session.user['name'];
        data._update.last_update_user = req.session.user[idName];
      }
      //data._update.last_update_date = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
      data._update.last_update_date = new Date().toFormat('YYYY-MM-DD HH24:MI:SS');
    } else {
      if (req.headers.last_update == 'false') {
        next();
      }
      if (req.session.user) {
        data["_update.last_update_name"] = req.session.user['name'];
        data["_update.last_update_user"] = req.session.user[idName];
      }
      //data["_update.last_update_date"] = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
      data["_update.last_update_date"] = new Date().toFormat('YYYY-MM-DD HH24:MI:SS');
    }
// console.log('update_user -> ', reqData.data);
  }
  next();
}

var authCheckLogic = {
  Update : function(authData, reqData, req) {
    var user = req.session.user;
    var field = null;
    var data = null;
    if (authData._field) {
      var fieldOnly = true;
      for (var key in reqData.data) {
        if (key == idName) {
          continue;
        } else if (authData._field[key] == undefined) {
          fieldOnly = false;
          break;
        }
      }

      for (var key in authData._field) {
        field = authData._field[key];
        data = reqData[key];
        if (data) {
          if (field._write == 0 && user) {
            continue;
          } else if (field._write == 1 && user) {
            continue;
          } else if (user._auth && user._auth[dataName] && user._auth[dataName]._write > field._write) {
            continue;
          }
          return false;
        }
      }

      if (fieldOnly) {
        return true;
      }
    }

    if (authData._write) {
      var dataName = reqData.dataName;
      if (authData._write == 0 && user) {
        return true;
      } else if (authData._write == 1 && user) {
        if (!user._auth || !user._auth[dataName] || user._auth[dataName]._write < authData._write) {
            req.query = {'_update.last_update_user' : user[idName]};
        }
        return true;
      } else if (user._auth && user._auth[dataName] && user._auth[dataName]._write > authData._write) {
        return true;
      }
      return false;
    }
    return true;
  },
  reqData : function(authData, reqData, req) {
    /*
    if (req.session && req.session.user) {
    	reqData.parm['_update.last_update_user'] = req.session.user[idName];
//console.log('last_update_user insert ! -> ',  reqData.parm['_update.last_update_user']);
    }
    */

    if (authData._read) {
      var user = req.session.user;
      var dataName = reqData.dataName;

      if (authData._read == 'ALL') {

      } else if (authData._read == 0 && user) {
        return true;
      } else if (authData._read == 1 && user) {
        if (!user._auth || !user._auth[dataName] || user._auth[dataName]._read < authData._read) {
          if(reqData.parm.$query != undefined) {
            reqData.parm['$query']['_update.last_update_user'] = user[idName];
          } else {
            reqData.parm['_update.last_update_user'] = user[idName];
          }
        }
        return true;
      } else if (user._auth && user._auth[dataName] && user._auth[dataName]._read > authData._read) {
        return true;
      }
      return false;
    }
    return true;
  }
}
authCheckLogic.Insert = authCheckLogic.Update;
authCheckLogic.Save = authCheckLogic.Update;
authCheckLogic.Delete = authCheckLogic.Update;
authCheckLogic.reqList = authCheckLogic.reqData;
authCheckLogic.reqCount = authCheckLogic.reqData;

exports.authCheck = function(next, reqData, req, res) {
  var method = reqData.method;
  if (!reqData.dataName) {
    next();
    return;
  }
  //var authData = bridge_config.loginMethod.authCheck[reqData.dataName];
  if (authData) {
    for (var key in authCheckLogic) {
      if (method.indexOf(key) > -1) {
        if(!authCheckLogic[key](authData, reqData, req)) {
          throw new Error('接近不可データー');
        };
      }
    }
    next();
  } else {
    throw new Error('接近不可データー');
  }
}
