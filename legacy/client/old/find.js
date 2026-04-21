var bridgeBuilderConfig = {
    builderName: 'bb',
    repository: {
        'default': 'direct',
        server: {
            main: { url: '//157.7.133.77:3000/find' },
            direct: { url: 'js/builder/repository.json', method: 'GET' },
        },
        resourceSpecControlType: ['indexedDB', 'webStroage', 'nostore'],
        resourceControlType: ['indexedDB', 'webStroage', 'nostore']
    },
    preLoadLib: null,
}

var trtr_db = new IDB({
    remotoDataName: 'trtr',
    dbName: 'trtr',
    keyPath: '_id',
    index: 'fileno'
});

bridge.idName = '_id';
var commonConn = new bridge.Connector({ url: "/bridge" });
var zipcodeConn = new bridge.Connector({ dataName: 'zipcode' });
var trtrConn = new bridge.Connector({ dataName: 'trtr' });
var trtrRequestConn = new bridge.Connector({ dataName: 'trtr_request' });
//var trtrVisitConn = new bridge.Connector({dataName : 'trtr_visit'});
var trtrFindDataConn = new bridge.Connector({ dataName: 'trtr_find_data' });

var zipToAddress = function (zipcode, formObj) {
    zipcode = zipcode.replace(/\-/g, '');
    zipcodeConn.reqData('addressData', parseInt(zipcode + '00')).request(function (cdata) {
        if (cdata.addressData) {
            formObj.get('phonetic_town').target.value = cdata.addressData.town_furi;
        }
    });
}

var loadComponents = function (callback) {
    commonConn.requestFunc('lib/bridge/template/Office-UI-Fabric/bridge.Office-UI-Fabric.components.html', null, function (text) {
        bridge.tmplTool.addTmpls(text);
        bridge.remapTmpl({
            'ms-Button': 'button',
            'ms-Dialog': 'dialog'
        });
        commonConn.requestFunc('lib/bridge/template/googleapis/maps/bridge.googleapis.map.components.html', null, function (text) {
            bridge.tmplTool.addTmpls(text);
            commonConn.requestFunc('lib/bridge/template/bridge.ui.components.html', null, function (text) {
                bridge.tmplTool.addTmpls(text);
                commonConn.requestFunc('./template/trtr.find.components.html', null, function (text) {
                    bridge.tmplTool.addTmpls(text);
                    callback();
                }, 'text');
            }, 'text');
        }, 'text');
    }, 'text');
}


var loginChecker = function (success, fail) {
    commonConn.reqExecMethod('loginChecker', 'loginChecker').request(function (data) {
        var session = data.loginChecker;
        if (session['_id']) {
            localStorage.setItem('loginChecker', JSON.stringify(session));
            if (success) success(session);
        } else {
            if (fail) fail(session);
        }
    });
};

var loginRender = function () {
    return bridge.tmpl('mstr-Login')({
        //mode: 'login',
        doLogin: {
            click: function (e, data) {
                var form = bridge.form.editor(document.getElementById('login'), {
                    login_id: { label: 'ログインID', rule: { isNullAble: false } },
                    password: { label: 'パスワード', rule: { isNullAble: false } },
                    renderMessage: function (strArray) {
                        this.target.insertAdjacentHTML('afterend', '<span>' + strArray.join('<br/>') + '</span>');
                        this.target.parentElement.classList.add('has-error');
                    },
                    clearError: function (strArray) {
                        var desc = this.target.parentElement.querySelector('span');
                        if (desc) desc.remove();
                        this.target.parentElement.classList.remove('has-error');
                    }
                });

                if (form.validate()) commonConn.reqExecMethod('reqExecLogin', 'login', form.values).request(function (data) {
                    var _id = data['reqExecLogin']['_id'];
                    if (_id) {
                        //console.log(data['reqExecLogin']);
                        loginChecker(function (session) {
                            //loginElement.remove();
                            var loginAfterUrl = JSON.parse(sessionStorage.getItem('loginAfterUrl'));
                            if (loginAfterUrl) {
                                sessionStorage.removeItem('loginAfterUrl');
                                location.href = loginAfterUrl;
                                return;
                            }
                            location.reload();
                        }, function () {

                        });
                    } else {
                        console.log(data['reqExecLogin']);
                        alert(data['reqExecLogin'].warm);
                    }
                });
            }
        }
    }, document.getElementById('base'));
}