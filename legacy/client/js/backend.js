var $header = document.getElementById('header');
var $base = document.getElementById('base');
var $footer = document.getElementById('footer');

var wst = bridge.data.ss;

var loginModel = null;
var loginElement = null;

bridge.ConnectorSettings.beforeRequestFunc = function() {
  var $navbar = $header.querySelector('.ms-NavBar');
  if ($navbar) {
    $navbar.style.backgroundColor = "#B3D6F2";
  }
}
bridge.ConnectorSettings.completeFunc = function() {
  var $navbar = $header.querySelector('.ms-NavBar');
  if ($navbar) {
    $navbar.style.backgroundColor = "#f4f4f4";
  }
}
bridge.ConnectorSettings.hasError = function(result) {
  if (result.error) {
    alert(result.error);
    return true;
  }
}

bridge.idName = '_id';
var appSettingConn = new bridge.Connector({dataName : "app_setting",
  hasError: function(data, textStatus, jqXHR) {
    if (data.error) {
      alert (data.error);
      return true;
    }
    return false;
  },
  //url: navigator.userAgent.match(/(iPhone|iPod|iPad|Android|BlackBerry|IEMobile)/)
  //             ?  ((document.URL.indexOf( 'http://' ) === -1 && document.URL.indexOf( 'https://' ) === -1) ? "https:" : "") + "//ykcform.herokuapp.com/bridge" : "/bridge"
  url:"/bridge"
});

//bridge.requestFunc = bb.requestFunc;
var commonConn = new bridge.Connector({
  //url: navigator.userAgent.match(/(iPhone|iPod|iPad|Android|BlackBerry|IEMobile)/) ? "https://bridge-c9-choish.c9.io/bridge" : "/bridge"});
  //url: navigator.userAgent.match(/(iPhone|iPod|iPad|Android|BlackBerry|IEMobile)/)
  //             ?  ((document.URL.indexOf( 'http://' ) === -1 && document.URL.indexOf( 'https://' ) === -1) ? "https:" : "") + "//ykcform.herokuapp.com/bridge" : "/bridge"
  url:"/bridge"
});
var trtrConn = new bridge.Connector({dataName : 'trtr'});
var trtrRequestConn = new bridge.Connector({dataName : 'trtr_request'});
var trtrVisitConn = new bridge.Connector({dataName : 'trtr_visit'});
var trtrIndexConn = new bridge.Connector({dataName : 'trtr_index'});

var loginChecker = function(success, fail) {
  commonConn.reqExecMethod('loginChecker', 'loginChecker').request(function(data) {
    //data.loginChecker['keep_login'] = bridge.data.ls.get('keepLogin');
    var session = data.loginChecker;
    if (session[bridge.idName]) {
      if (success) success(session);
    	//commonModel.loginCheckerAfter(data.loginChecker);
    } else {
      if (fail) fail(session);
      //commonModel.loginCheckerFail(data.loginChecker);
    }
  });
};

var messageAreaReset = function(data) {
  data = data || {};
  var msg = data.msg || data.error || data.warm;
  if (msg) {
    alert(msg);
  }
  //Bridge.tmplTool.render('message', {msg : data.msg || data.error || data.warm});
}


bridge.form.renderMessage = function(strArray) {
  this.target.insertAdjacentHTML('afterend', '<span class="ms-fontColor-orange ">' + strArray.join('<br/>') + '</span>')
};
bridge.form.clearError = function(strArray) {
  var desc = this.target.parentElement.querySelector('span');
  if (desc) desc.remove();
};

var loginRender = function () {
  return bridge.tmpl('mstr-Login')({
    mode: 'login',
    doLogin: function(e, data) {
      var form = bridge.form.editor(loginElement, {
        login_id: {label: 'ID', rule : {isNullAble : false}},
        password: {label: 'パスワード', rule : {isNullAble : false}}
      });

      if (form.validate()) commonConn.reqExecMethod('reqExecLogin', 'login', form.values).request(function(data) {
        var _id = data['reqExecLogin'][bridge.idName];
        if (_id) {
          //console.log(data['reqExecLogin']);
          loginChecker(function(session) {
            loginElement.remove();
            wst.push('loginChecker', session);
            var loginAfterUrl = wst.get('loginAfterUrl');
            if (loginAfterUrl) {
              wst.remove('loginAfterUrl');
              location.href = loginAfterUrl;
              return;
            }
            navbarRender();
            //baseRender();
          }, function() {

          });
        } else {
          messageAreaReset(data['reqExecLogin']);
        }
      });
    },
    signupInsert: {click: function(e, data, tmplElem) {
      var loginElem = document.getElementById('login');
      var formObjobj = bridge.form.editor(loginElem, {
        login_id : {rule : {label: 'ID', isNullAble : false}},
        name : {rule : {label: '名前', isNullAble : false}},
        password : {rule : {label: 'パスワード', isNullAble : false}},
        password2 : {rule : {label: 'パスワード確認', isNullAble : false}},
        //email : {rule : {label: 'E-mail', patterns : 'email'}},
        //renderMessage : function(strArray) {
              //Bridge.tmplTool.render('message', {msg : strArray.join('<br/>')});
        //    alert(strArray.join('\n'));
        //},
        //clearError : function(strArray) {

        //}
      });
    
      if (formObjobj.validate()) {
        commonConn.reqExecMethod('reqExecSignup', 'signup', formObjobj.values).request(function(data) {
          if (data.error) {
            alert(data.erro);
            return;
          }
          var result = data['reqExecSignup'];
          if (result.ok == 1) {
            loginElem.render({mode: 'login'});
            alert('ユーザーを登録しました。');
          } else {
            alert(result.msg);
          }
        });
		  }
    }}
  }, document.getElementById('base')).element;
}

var appDock = null;
var navbarRender = function(contentKey) {
  navbar_menu.selected = contentKey || null;
  var loginChecker = JSON.parse(sessionStorage.getItem('loginChecker'));
  //navbar_menu.items[navbar_menu.loginNameIndex].label = loginChecker ? loginChecker.name : null;
  tmpl.ms.NavBar(navbar_menu, $header);
  appDock = tmpl.mstr.AppDock({}, $footer);
}

var zipcodeConn = new bridge.Connector({dataName : 'zipcode'});
// 郵便番号から住所検索（から住所取得）
var zipToAddress = function(zipcode, formObj) {
  zipcode = zipcode.replace(/\-/g, '');
  zipcodeConn.reqData('addressData', parseInt(zipcode + '00')).request(function(cdata) {
    if (cdata.addressData) {
      //formObj.get('phonetic_town').target.value = cdata.addressData.town_furi;
      formObj.get('phonetic_town').target.value = kanaConverter.convertKanaToOneByte(cdata.addressData.town_furi);
    }
  });
}

loginChecker(function (session) {
  wst.push('loginChecker', session);
  trtr_setting_stroage.rebuild(null, function() {
    navbarRender();
  });
}, function() {
  loginElement = loginRender();
});

var iconColors = ['F44336', '9C27B0', '8BC34A', '673AB7', '4CAF50', '3F51B5', '009688', '2196F3', '00BCD4', '03A9F4', 'CDDC39', 'FFEB3B', '795548', 'FFC107', '9E9E9E', 'FF9800', '607D8B', 'FF5722',
                  '800080', 'FF00FF', '0000FF', '008080', '00FFFF', '008000', '00FF00', '808000', '800000'];
var setIcon = function(text, color, textcolor) {
  //    return 'http://chart.apis.google.com/chart?chst=d_map_pin_letter&chld=' + text + '|' + color + '|' + textcolor;
  //return 'http://chart.apis.google.com/chart?chst=d_map_spin&chld=2||' + color + '|45|_|' + text;
  return 'https://chart.googleapis.com/chart?chst=d_map_spin&chld=0.5%7C0%7C' + color + '%7C10%7C_%7C' + text;
}

var colorCode = {
  '貸出': '#FFB900', // Yellow
  '返却完了': '#D83B01', // Orange
  '使用完了': '#FF8C00', // Dark Magenta
  'データ入力完了': '#5C005C', // Dark Magenta
  '印刷待ち': '#0078d7', // Teal
  '印刷完了': '#004B1C', // Dark Green
  '空の状態': '#c8c8c8', // Dark Gray
};
  