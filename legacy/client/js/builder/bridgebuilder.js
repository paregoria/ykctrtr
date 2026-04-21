// JavaScript File

var bridgeBuilder = (function() {
    var root = this;
    var bridge = root.bridge = root.bridge || {};
    var log = {
        debug: function(str, args) {
            //console.log("%c" + str, 'color: green', args);
            //console.trace();
        },
        info: function(str, args) {
            console.info("%c" + str, 'color: blue', args);
            console.trace();
        },
        error: function(str, args) {
            console.error("%c" + str, 'color: red', args);
            console.trace();
        }
    }

    var root = this;
    var userConfig = root.bridgeBuilderConfig || {};
    var config = {
        builderName: userConfig.builderName || 'builder',
        repository: {
            use: userConfig.repository.use || false,
            default: userConfig.repository.default,
            server: userConfig.repository.server,
            resourceSpecControlType: userConfig.repository.resourceSpecControlType || ['serviceworker', 'indexedDB', 'webStroage', 'nostore'],
            resourceControlType: userConfig.repository.resourceControlType || ['serviceworker', 'indexedDB', 'webStroage', 'nostore'],
        }
    }

    var htmlObj = {
        doc: document,
        head: document.head,
        body: document.body,
        query: function(selector) {return this.doc.querySelector(selector);},
        element: function(tagName){return this.doc.createElement(tagName);},
        id: function(id) {this.doc.getElementById(id);},
        tag: function(tagName, attrs) {
            var element = htmlObj.element(tagName);
            Object.keys(attrs).forEach(function(key) {
                element.setAttribute(key, attrs[key]);
            });
            return element;
        },
        event: function(obj, eventName, func) {
            obj.addEventListener(eventName, func);
        }
    }

    var bo = {};
    bo.consoleCount = 0;
    bo.console = function() {
        var html = null;
        //bo.repository.loadResource('bridge.template', null, '0.1');
        //bo.repository.loadResource('bridge.template', function() {
            bo.repository.loadResource({ resourceName: 'buildbuilder.comp.console',
                callback: function(htmltext, url) {
                    html = htmltext || html;
                    var builderArea1 = htmlObj.element('div');
                    bo.consoleCount ++;
                    //htmlObj.body.appendChild(builderArea1);
                    //builderArea.innerHTML = html;
                    //var tmpl = bridge.template([builderArea], html, {test1: 'XXX'});
                    var base = bridge.tmplTool.addTmpls(html);
                    var tmpl = bridge.template('bridgebuilder-console', base.innerHTML);
                    var ele = tmpl({test1: 'bbb'});
                    htmlObj.body.appendChild(ele);
    
                    setTimeout(function() { 
                        //tmpl({test1: 'ddd'}, ele);
                    }, 2000);
                    //setTimeout(function() { tmpl({test1: 'ccc'}, builderArea1) }, 2000);
                    //setTimeout(function() { builderArea1.render({test1: 'ddd'}) }, 4000);
                }, 
                //cache: false
            });
        //});
    }

    bo.liveReload = {
        socket: null,
        start:  function() {
            //if (!config.repository.use) return;
            
            var run = function() {
                var commonConn = new bridge.Connector({});
                if (bo.liveReload.socket) {
                    bo.liveReload.stop();
                }
                var socket = io('//' + window.document.location.host + '/');
                bo.liveReload.socket = socket;
                socket.on('liveReload', function (data) {
console.log('liveReload', data);
                    if (data.path) {
                        if (data.path.indexOf('components.html') > -1) {
                            commonConn.requestFunc(data.path, null, function(text) {
console.log('addTmpls: ' + data.path);

                                var $template = document.createElement('template');
                                $template.innerHTML = text;
                                var $templateContent = ($template.content || $template);
                                var tmplNodes = $templateContent.querySelectorAll('template');
                                var tmplIds = Array.prototype.map.call(tmplNodes, function(ele) {
                                    return ele.id ;
                                });
                                
                                var escapeHtml = bridge.tmplTool.escapeHtml;
                                var reflashIds = [];
                                var removeElements = Array.prototype.filter.call(tmplNodes, function(ele) {
                                    var tmplCache = bridge.tmplCache.get(ele.id);
                                    if (!tmplCache || (tmplCache.templateText != escapeHtml.escape(escapeHtml.unescape(ele.innerHTML)))) {
console.log('Changed template : ', ele.id);
                                        reflashIds.push(ele.id);
                                        return false;
                                    }
                                    return true;
                                });
                                
                                for (var i=0, size=removeElements.length; i < size; i++) {
                                    $templateContent.removeChild(removeElements[i]);
                                }                               

                                bridge.tmplTool.addTmpls($template.innerHTML);

                                var reflashNodeList = Array.prototype.filter.call(document.querySelectorAll('*'), function(ele) {
                                    if (ele.tmplScope) {
                                        return reflashIds.includes(ele.tmplScope.tmplId);
                                    }
                                    return false;
                                });
                                for (var i=0, size=reflashNodeList.length; i < size; i++) {
                                    reflashNodeList[i].reflash();
                                }
                            });
                        } else if (data.path.indexOf('.js') > -1) {
                            bo.resourceLoader.js(data.path);
                        } else if (data.path.indexOf('.css') > -1) {
                            bo.resourceLoader.css(data.path);
                        } else if (data.path.indexOf('.html') > -1) {
                            window.location.reload();
                        }
                    }
                });
            }
            
            bo.repository.loadResource(['bridge.connector', 'socket.io'], function() {
                run();
            });
        },
        stop: function() {
            bo.liveReload.socket.disconnect();
            bo.liveReload.scoket = null;
        }
    }

    bo.getRequestFunc = function() {
        var self = this;
        if (window.fetch) {
            return function (url, option, callback, getType) {
                (option || {}).credentials = 'same-origin';
                if (option && option.headers) option.headers = new Headers(option.headers);
                window.fetch(url, option).then(function(response) {
                    if (response.status !== 200) {  
                        console.log('Looks like there was a problem. Status Code: ' +  response.status);  
                        return;
                    }
                    response[getType || 'text']().then(function(data) {
                        //callback.call(self, data, url);
                        //callback(data, url);
                        callback(data, response.status, response);
                    });
                }).catch(function(err) {  
                    console.log('Fetch Error :-S', err);  
                });
            }
        } else {
            var parser = {
                text: function(str) {
                    return str;
                },
                json: function(str) {
                    return JSON.parse(str);
                }
            };
            return function(url, option, callback, getType) {
                var xmlhttp = new XMLHttpRequest();
                xmlhttp.onreadystatechange = function() {
                    if (xmlhttp.readyState == XMLHttpRequest.DONE ) {
                       if(xmlhttp.status == 200){
                           //html.id("myDiv").innerHTML = xmlhttp.responseText;
                           //callback.call(self, xmlhttp.responseText, url);
                           callback(parser[getType || 'text'](xmlhttp.responseText), xmlhttp.status, xmlhttp);
                       }
                       else if(xmlhttp.status == 400) {
                          alert('There was an error 400');
                       }
                       else {
                           //alert('something else other than 200 was returned(' + xmlhttp.status + '): ' +  url + ', ' +  JSON.stringify(option));
console.log('!200', xmlhttp.status, url, option);
                       }
                    }
                }
                
                if (option) {
                    xmlhttp.open(option.method || 'GET', url, true);
                    if (option.headers) Object.keys(option.headers).forEach(function(key) {
                        xmlhttp.setRequestHeader(key, option.headers[key]);
                    });
                    xmlhttp.send(option.body);
                } else {
                    xmlhttp.open('GET', url, true);
                    xmlhttp.send();
                }
            }
        }
    }
    
    bo.requestFunc = bo.getRequestFunc();
    
    //bo['#load'] = "load file";
    bo.load = function(src, type, cache, callback) {
        log.debug(src);
        if (!src) {
            log.error("url is not exist.");
            return;
        }
        //var extension = /.*\.(.*)$/.exec(src);
        //bo.resourceLoader[extension[1]](src, callback);
        bo.resourceLoader[type](src + (cache ? '' : '?hash=' + new Date().getTime()), callback);
    }

    bo.loadedResource = {};
    bo.resourceLoader = {};
    bo.resourceLoader['js'] = function(src, callback) {
        log.debug(src);
        var script = htmlObj.tag('script', {'async': '', 'src': src});
        htmlObj.head.appendChild(script);
        htmlObj.event(script, 'load', function() {
            script.removeAttribute('async');
            if (callback) {
                callback();
            }
        });
    }

    bo.resourceLoader['css'] = function(src, callback) {
        log.debug(src);
        var link = htmlObj.tag('link', {'type': 'text/css', 'rel': 'stylesheet', 'href': src});
        htmlObj.head.appendChild(link);
        htmlObj.event(link, 'load', function() {
            //link.removeAttribute('async');
            if (callback) {
                callback();
            }
        });
    }
    
    bo.resourceLoader['html'] = function(src, callback) {
        log.debug(src);
        bo.requestFunc(bo.repository.getRepoUrl(src), null, callback);
    }
    
    bo.resourceLoader['bridge.tmpls'] = function(src, callback) {
        log.debug(src);
        var templateLoader = function(text, url) {
            bridge.tmplTool.addTmpls(text);
        }
        bo.requestFunc(bo.repository.getRepoUrl(src), null, function(text, url) {
            //callback ? callback(text, url, templateLoader) : templateLoader(text, url);
            templateLoader(text, url);
            if (callback) {
                callback(text, url);
            }
        });
    }
    
    bo.repository = {
        repoData: null,
        resourceSpecControlType: null,
        resourceControlType: null,
        resourceControlTypeFunc: {
            serviceworker: {
                init: function() {
                    if ('serviceWorker' in navigator) {
                      navigator.serviceWorker.register('/sw.js').then(function(registration) {
                        // 등록이 성공했을 때
                        console.log('ServiceWorker registration successful with scope: ',    registration.scope);
                      }).catch(function(err) {
                        // 등록이 실패했을 때 :(
                        console.log('ServiceWorker registration failed: ', err);
                      });
                    }
                },
                updateFunc: function(repositoryData) {
                },
                loadResourceFunc: function(resourceName, resolve, reject) {
                }
            },
            indexedDB: {
                init: function() {
                    var self = bo.repository;
                    var thisControler = self.resourceControlTypeFunc.indexedDB;
                    var queue = this.queue;
                    if (!(bridge.data || {}).idb) {
                        self.loadResource('bridge.data.indexedDB', function() {
                            if (queue.length > 0) queue.forEach(function(target) {
                                var idbObj = bridge.data.idb.open("repository", {
                                    onupgradeneeded: thisControler.onupgradeneeded
                                });
                                idbObj.get("resourceSpec", target.resourceName, function(data, event) {
                                    log.debug(data);
                                    target.resolve(data);
                                });
                            });
                            queue.length = 0;
                        });
                    } else {
                        if (queue.length > 0) queue.forEach(function(target) {
                            var idbObj = bridge.data.idb.open("repository", {
                                onupgradeneeded: thisControler.onupgradeneeded
                            });
                            idbObj.get("resourceSpec", target.resourceName, function(data, event) {
                                log.debug(data);
                                target.resolve(data);
                            });
                        });
                        queue.length = 0;
                    }
                },
                updateFunc: function(repositoryData) {
                    var self = bo.repository;
                    var thisControler = self.resourceControlTypeFunc.indexedDB;
                    var specKey = "bridge.data.indexedDB";
                    //var spec = self.getResourceSpec(repositoryData["bridge.tool.indexedDB"]);
                    var spec = repositoryData[specKey];
                    var loadedResource = bo.loadedResource[specKey];
                    var func = function() {
                        var idb = bridge.data.idb;
                        idb.deleteDatabase("repository", function() {
                            var idbObj = idb.open("repository", {
                                onupgradeneeded: thisControler.onupgradeneeded
                            });
                            for (var resourceName in self.repoData) {
                                idbObj.put('resourceSpec', self.repoData[resourceName]);
                                log.debug(resourceName);
                            }
                            idbObj.close();
                        });
                        //log.info('Repo update done.');
                    }
                    
                    loadedResource ? func() : self.loadResourceFromSpec(spec, function() {
                        func();
                    });
/*
                    self.loadResource("bridge.data
                    .indexedDB", function() {
                        var idb = bridge.data.idb;
                        idb.deleteDatabase("repository");
                        var idbObj = idb.open("repository", {
                            onupgradeneeded: function(event) {
                                var db = event.target.result;
                                db.createObjectStore('resourceSpec', { keyPath: "resourceName" });
                            }
                        });
                        for (var resourceName in self.repoData) {
                            idbObj.put('resourceSpec', self.repoData[resourceName]);
                        }
                        idbObj.close();
                    });
*/                  
                },
                request: null,
                queue: [],
                onupgradeneeded: function(event) {
                    try {
                        var db = event.target.result;
                        db.createObjectStore('resourceSpec', { keyPath: "resourceName" });
                    } catch (e) {
                        log.error(e);
                    }
                },
                loadResourceFunc: function(resourceName, resolve, reject) {
                    var self = bo.repository;
                    var thisControler = self.resourceControlTypeFunc.indexedDB;
                    if (!window.bridge || !bridge.data || !bridge.data.idb) {
                        //resolve(data);
                        //log.error("unloaded resource 'bridge.data.idb' existed.");
                        //return;
                        var dbName = "repository";
                        var storeName = "resourceSpec";
                        var queue = this.queue;
                        if (this.request) {
                            queue.push({resourceName: resourceName, resolve: resolve});
                            return;
                        }

                        this.request = window.indexedDB.open(dbName, 1);
                        var request = this.request;
                        request.onupgradeneeded = thisControler.onupgradeneeded;
                        request.onerror = request.onblocked = function(event) {
                            console.log(event);
                        }
                        request.onsuccess = function(event) {
                            var db = event.target ? event.target.result : request.result;
                            if (db.objectStoreNames.contains(storeName)) {
                                var transaction = db.transaction([storeName], "readwrite");
                                var store = transaction.objectStore(storeName);
                                var idbRequest = store.get('bridge.data.indexedDB');
                                idbRequest.onsuccess = function (event) {
                                    var resourceRequest = store.get(resourceName);
                                    resourceRequest.onsuccess = function (event) {
                                        resolve(event.target.result);
                                        db.close();
                                    };
                                }
                            } else {
                                log.error("no db: " + dbName);
                                db.close();
                            }
                        }
                        return;
                    }
                    var idbObj = bridge.data.idb.open("repository", {
                                onupgradeneeded: thisControler.onupgradeneeded
                            });
                    idbObj.get("resourceSpec", resourceName, function(data, event) {
                        log.debug(data);
                        resolve(data);
                        idbObj.close();
                    });
                }
            },
            webStroage: {
                updateFunc: function(repositoryData) {
                    var self = bo.repository;
                    self.loadResource("bridge.tool.webStroage");
                },
                loadResourceFunc: function(resourceName, resolve, reject) {
                }
            },
            nostore: {
                updateFunc: function(repositoryData) {
                },
                loadResourceFunc: function(resourceName, resolve, reject, data) {
                    resolve(data);
                }
            }
        },
        
        controlFunc: null,
        
        init: function() {
            var controlTypeCheck = {
                'serviceworker': function() {
                    return navigator.serviceWorker ? true: false;
                },
                'indexedDB': function() {
                    return window.indexedDB ? true: false;
                },
                'webStroage': function() {
                    return window.localStorage ? true: false;
                },
                'nostore': function() {
                    return true;
                }
            }
            var selectControlType = function(typeOrder) {
                for (var i=0, size=typeOrder.length; i < size; i++) {
                    if (controlTypeCheck[typeOrder[i]]) {
                        return typeOrder[i];
                    }
                }
            }
            
            this.resourceSpecControlType = selectControlType(config.repository.resourceSpecControlType) || 'nostore';
            this.resourceControlType = selectControlType(config.repository.resourceControlType) || 'nostore';
            this.controlFunc = this.resourceControlTypeFunc[this.resourceSpecControlType];
            if ('init' in this.controlFunc) {
                this.controlFunc.init();
            }
            return this;
        },
        
        getRepoUrl: function(target) {
            return config.repository.server[target || config.repository.default] || target;
        },
        update: function(target, callback) {
            var self = bo.repository;
            var repoSrc = bo.repository.getRepoUrl(target);
            bo.requestFunc(repoSrc.url, {
                method: repoSrc.method || 'POST',
                //method: 'POST',
                //mode: 'no-cors',
                //body: new FormData(document.getElementById('<form>タグのid'))});
            }, function(text, url) {
                //console.log(text);
                var json = JSON.parse(text);
                if (json.status !== 0) {
                    log.error("json.status: " + json.status);
                    log.error(text);
                    return;
                }
                self.repoData = json.repositoryData;
                var repositoryData = self.repoData.repository;
                delete self.repoData.repository;
                //self.loadResource("bridge.util.object");
                
                self.controlFunc.updateFunc(self.repoData);

            }, 'text');
        },
        clear: function() {
            var dbDeleteRequest = window.indexedDB.deleteDatabase("repository");
            dbDeleteRequest.onerror = function(event) {
              console.log("Error deleting database.");
            };
             
            dbDeleteRequest.onsuccess = function(event) {
              console.log("Database deleted successfully");
            };
        },
        list: function(target) {
            
        },
        getResourceSpec: function(repoObj, version) {
            return repoObj.versionList[version || repoObj.currentVersion];
        },
        loadResourceFromSpec: function(resourceVersionSpec, callback, version, resourceName) {
            var self = this;
            if (!resourceVersionSpec) {
                log.error(resourceName + ' not loaded. update() first.');
                return;
            }

            var resources = self.getResourceSpec(resourceVersionSpec, version);
            var loaded = 0;
            var size = resources.length;

            //for (var i=0, loaded=0, size=resources.length; i < size; i++) {
            resources.forEach(function(resource) {
                var loadFunc = function() {
                    loaded++;
                    if (loaded == size && callback) {
                        bo.load(resource.url, resource.type, resource.cache, callback);
                    } else {
                        bo.load(resource.url, resource.type, resource.cache, null);
                    }
                }
                if (resource.dependencies) {
                    var dependencies = resource.dependencies;
                    self.loadResource(dependencies, loadFunc);
                } else {
                    loadFunc();
                    /*
                    loaded++;
                    if (loaded == size && callback) {
                        bo.load(resource.url, resource.type, callback);
                    } else {
                        bo.load(resource.url, resource.type);
                    }
                    */
                }
                /*
                bo.load(resources[i].url, function() {
                    loaded++;
                    if (loaded == size && callback) {
                        callback();
                    }
                });
                */
            });
            bo.loadedResource[resourceVersionSpec.resourceName] = {resources: resources, version: version};
        },
        loadResource: function(resourceName, callback, version, cache) {
            if (!config.repository.use) {
                if (callback) callback();
                return;
            }
            cache = typeof cache === "undefined" ? true : cache;
            var self = this;
            if (typeof resourceName == "object" && !Array.isArray(resourceName)) {
                var obj = resourceName;
                resourceName = obj.resourceName;
                callback = obj.callback;
                version = obj.version;
                cache = obj.cache == undefined ? true : obj.cache;
            } else if (typeof callback !== "function" && !version) {
                version = callback;
            }
            
            if (Array.isArray(resourceName)) {
                var selectedKey = resourceName.shift();
                var arrayCallback = resourceName.length == 0 ? callback : function() {
                        self.loadResource(resourceName, callback);
                }
                if (typeof selectedKey == "object") {
                    selectedKey.callback = arrayCallback;
                }
                self.loadResource(selectedKey, arrayCallback);
                return;
            }
            
            if (!resourceName) {
                log.error("resourceName is empty");
                if (callback) {
                    callback();
                }
                return;
            }
            
            var self = bo.repository;
            var loadedResource = bo.loadedResource[resourceName];
            log.debug("load resource: " + resourceName);
            if (!cache || !loadedResource || version === true || loadedResource.version != version) {
                var promise = new Promise(function(resolve, reject) {
                    log.debug("promise: " + resourceName);
                    self.controlFunc.loadResourceFunc(resourceName, resolve, reject, self.repoData ? self.repoData[resourceName] : null);
                }).then(function(resourceVersionSpec) {
                    log.debug("then key: " + resourceName);
                    log.debug("then spec: " + JSON.stringify(resourceVersionSpec));
                    self.loadResourceFromSpec(resourceVersionSpec, callback, version, resourceName);
                });
            } else if(callback) {
                callback();
            }
        }
    };
    if (config.repository.use) bo.repository.init();
    
    bo.worker = {
        service: function() {
            
        }
    }
    
// http://www.html5rocks.com/ko/tutorials/service-worker/introduction/
    root[config.builderName] = function() {
        return {
            console: bo.console,
            '#load': 'load file',
            load: bo.load,
            '#repo': 'repository',
            requestFunc: bo.requestFunc,
            repo: {
                loadedResource: bo.loadedResource,
                '#update': 'repository.update',
                update: bo.repository.update,
                list: bo.repository.list,
                clear: bo.repository.clear,
                loadResource: bo.repository.loadResource
            },
            liveReload: bo.liveReload
        }
    }.call();
    
});//.call(this);