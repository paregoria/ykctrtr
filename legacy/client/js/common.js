var IDB = function (setting) {
    setting = setting || {};
    
    this.idb = bridge.data.idb;
    //this.conn = bridge.connector;
    
    this.remotoDataName = setting.remotoDataName;
    this.dbName = setting.dbName;
    this.keyPath = setting.keyPath;
    this.index = setting.index;
    this.conn = new bridge.Connector({dataName : this.remotoDataName,
        //url:"/bridge"
    });
};
IDB.prototype.onupgradeneeded = function(dbName, keyPath, index, callback) {
    return function(event) {
        console.log('onupgradeneeded', dbName);
        var db = null;
        try {
            db = event.target.result;
            //idbObj.db = db;
            var objectStore = db.createObjectStore(dbName, { keyPath: keyPath });
            if (index) {
                if (index instanceof Array) {
                    index.forEach(function(indexKey) {
                        objectStore.createIndex('idx_' + indexKey, indexKey, { unique: false });
                    });
                } else {
                    objectStore.createIndex('idx_' + index, index, { unique: false });
                }
            }
            
            if (callback) callback();
            
        } catch (e) {
            console.error(e);
        } finally {
            if (db) {
                //db.close();
                //console.log('db close.', dbName);
            }
        }
        //idbObj.close();
    }
}

IDB.prototype.open = function(callback, log) {
    var self = this;
    var dbName = this.dbName;
    var keyPath = this.keyPath;
    var index = this.index;
    
    return this.idb.open(dbName, {
        onupgradeneeded: this.onupgradeneeded(dbName, keyPath, index, callback),
        dbErrorCallback: function () {
            self.rebuild(log);
        }});
}
IDB.prototype.dropDatabase = function(callback) {
    this.idb.deleteDatabase(this.dbName, callback);
}
IDB.prototype.getByKey = function(searchKey, callback) {
    var idbObj = this.open();
    idbObj.get(this.dbName, searchKey, callback);
}
IDB.prototype.count = function(callback) {
    var idbObj = this.open();
    idbObj.count(this.dbName, callback, function() {
        callback(0);
    });
}
IDB.prototype.getListByIndex = function(index, searchKey, callback) {
    var idbObj = this.open();
    var cursorFunc = function(store, list, keys, keyIdx, callback) {
        store.index('idx_' + index).openCursor(keys[keyIdx]).onsuccess = function(event) {
            var cursor = event.target.result;
            if (cursor) {
                list.push(cursor.value);
                cursor.continue();
            } else {
                if (keys.length > (keyIdx + 1)) {
                    cursorFunc(store, list, keys, (keyIdx + 1), callback);
                } else {
                    callback(list);
                    idbObj.close();
                }
            }
        };
    }
    
    idbObj.store(this.dbName, function(store) {
        var list = new Array();
        if (searchKey instanceof Array) {
            cursorFunc(store, list, searchKey, 0, callback);
        } else {
            cursorFunc(store, list, [searchKey], 0, callback);
        }
    });
}
IDB.prototype.rebuild = function(log, callback) {
    var self = this;
    var dbName = this.dbName;
    var keyPath = this.keyPath;

    var query = {};
    log('DATA LOAD START.');
    this.conn.reset()
        .reqCount('count', query)
        .reqList('reqList', query)
        .request(function(result, textStatus, jqXHR) {
          if (result.error) {
              log(result.error);
              return;
          }
          self.reset(result.reqList, log, callback);
     });
}

IDB.prototype.reset = function(datalist, log, callback) {
    var self = this;
    var dbName = this.dbName;
    var keyPath = this.keyPath;
    var index = this.index;

    this.dropDatabase(function() {
        var idbObj = self.open(function() {
            if (datalist) {
                // input data to indexeddb
                var length = datalist.length;
                datalist.forEach(function(obj, index) {
                //for (var i=0, size=datalist.length; i < size; i++) {
                    idbObj.put(dbName, obj, function(e) {
                        log((index + 1) + ' / ' + length);
                        if (length == (index + 1) && callback) callback();
                    });
                });
                if (log) log('Reset done.');
                localStorage.setItem('exportdate', new Date().getTime());
            }
        }, log);
    });
}

IDB.prototype.search = function(filter, callback, log) {
    var idbObj = this.idb.open(this.dbName, log);
    idbObj.cursor(this.dbName, filter, callback);
}

IDB.prototype.getAll = function(callback, log) {
    var idbObj = this.idb.open(this.dbName, log);
    idbObj.getAll(this.dbName, callback);
}

IDB.prototype.getLastUpdateDate = function(callback, log) {
    var self = this;
    var lastDate, courseDate = null;
    self.search(function(data) {
        if (!data._update) return;
        courseDate = data._update.last_update_date;
        lastDate = lastDate == null || courseDate > lastDate ? courseDate : lastDate;
        return false;
    }, function(items) {
        callback(lastDate);
    }, log);
}

IDB.prototype.diffUpdate = function(callback, log) {
    var self = this;
    var lastDate, courseDate = null;
    self.getLastUpdateDate(function(lastDate) {
        if (!lastDate) {
            self.rebuild(log);
            return;
        }
        var searchParm = {'_update.last_update_date' : {'$gt' : lastDate}};
        self.conn.reset()
            //.reqCount('count', searchParm)
            .reqList('datalist', searchParm)
            .request(function(result) {
                if (result.error) {
                  //log(result.error);
                  return;
                }
                var length = result.datalist.length;
                var idbObj = self.open();
                if (result.datalist.length == 0) {
                    callback(result, lastDate);
                } else {
                    result.datalist.forEach(function(obj, index) {
                        idbObj.put(self.dbName, obj, function(e) {
                            log('[ UPDATE ' + (index + 1) + ' / ' + length + ' ]');
                            if (length == (index + 1) && callback) {
                                idbObj.close();
                                callback(result, lastDate);
                            }
                        });
                    });
                }
        });
    });
}

var STROAGE = function (setting) {
    setting = setting || {};
    
    this.remotoDataName = setting.remotoDataName;
    this.dbName = setting.dbName;
    this.keyPath = setting.keyPath;
    this.stroage = setting.stroage || localStorage;
    this.conn = new bridge.Connector({dataName : this.remotoDataName,
        //url:"/bridge"
    });
};

STROAGE.prototype.rebuild = function(log, callback) {
    var self = this;
    var dbName = this.dbName;
    var keyPath = this.keyPath;
    var stroage = this.stroage;
    var query = {};
    //log('DATA LOAD START.');
    this.conn.reset()
        .reqList('reqList', query)
        .request(function(result, textStatus, jqXHR) {
          if (result.error) {
              log(result.error);
              return;
          }
          
          (result.reqList || []).forEach(function(odata) {
              stroage.setItem(odata[keyPath], JSON.stringify(odata));
          });
          if (callback) callback();
     });

}
STROAGE.prototype.getByKey = function(searchKey, callback) {
    var data = this.stroage.getItem(searchKey);
    return data ? JSON.parse(data) : {};
}

var trtr_setting_stroage = new STROAGE({
    remotoDataName: 'trtr_setting',
    dbName: 'trtr_setting',
    keyPath: '_id'
});

var icons = trtr_setting_stroage.getByKey('icons').value;
var trtrClass = trtr_setting_stroage.getByKey('class').value;
var congregation = trtr_setting_stroage.getByKey('congregation').value;
var foldersMeta = trtr_setting_stroage.getByKey('foldersMeta').value;
var supplier = trtr_setting_stroage.getByKey('supplier').value;


