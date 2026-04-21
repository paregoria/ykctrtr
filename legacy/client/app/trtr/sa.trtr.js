var localStroageSettingKey = 'app.trtr.user_setting';
var trtrUserSetting = localStorage.getItem(localStroageSettingKey);
while (true) {
  try {
    trtrUserSetting = trtrUserSetting ? JSON.parse(trtrUserSetting) : {};
  }
  catch (e) {
    break;
  }
}
var defaultTrtrUserSetting = {
  mapOptions: {
    center: {
      lat: 35.5399387,
      lng: 139.644975
    },
  },
  positionOptions: {
    frequency: 10,
    enableHightAccuracy: true,
    maximumAge: 0,
    timeout: 120000
  },
  tracePosition: {
    markerAnimation: false,
    lockCenter: false
  },
  snackbar: {
    timeout: 2000
  },
  screen: {
    viewport: 1
  },
  layout: {
    layoutMode: 'Basic',
    //splitterDirection: 'horizontal',
  },
  marker: {
    fill1: 'selectLangColor',
    fill2: 'selectStatusColor',
    labelColor: 'selectFilenoColor',
    iconWidth: 17,
    iconHeight: 33,
    labelText: ['serial'],
  },
  serialListArea: {
    serialListShowSticky: true,
  }
};

Object.keys(defaultTrtrUserSetting).forEach(function (key) {
  var detailSetting = defaultTrtrUserSetting[key];
  if (!trtrUserSetting[key]) trtrUserSetting[key] = {};
  trtrUserSetting[key] = Object.assign({}, detailSetting, trtrUserSetting[key]);
});

var saveUserSetting = function () {
  localStorage.setItem(localStroageSettingKey, JSON.stringify(trtrUserSetting));
}
saveUserSetting();

var trtrDBSetting = {};

var searchOption = {
  withException: false,
  selectedOverlay: []
}

var searchOptionQuery = {
  withException: (value, query) => {
    if (value === false) {
      query.withException = {
        status: {
          $ne: 'exception'
        }
      };
    }
  },
  selectedOverlay: (overlayArray, query) => {
    if (!overlayArray || overlayArray.length == 0) return;
    let cond = [];
    for (let idx in overlayArray) {
      let overlay = overlayArray[idx];
      if (overlay.type == 'circle') {
        let center = overlay.getCenter();
        cond.push({
          'lng_lat': {
            $geoWithin: {
              $centerSphere: [
                [center.lng(), center.lat()],
                (overlay.getRadius() / 1000) / 6378.1
              ]
            }
          }
        });
      }
      else if (overlay.type == 'polygon') {
        cond.push({
          'lng_lat': {
            $geoWithin: {
              $polygon: overlay.getPath().getArray().map(o => [o.lng(), o.lat()])
            }
          }
        });
      }
      else if (overlay.type == 'rectangle') {
        var latlngBounds = overlay.getBounds();
        var swLatlng = latlngBounds.getSouthWest();
        var neLatlng = latlngBounds.getNorthEast();
        cond.push({
          'lng_lat': {
            $geoWithin: {
              $box: [
                [swLatlng.lng(), swLatlng.lat()],
                [neLatlng.lng(), neLatlng.lat()]
              ]
            }
          }
        });
      }
    }
    query['lng_lat'] = {
      '$or': cond
    };
  }
}

var mainMapOptions = Object.assign({
  overviewMapControl: false,
  panControl: false,
  rotateControl: true,
  rotateControlOptions: {
    position: google.maps.ControlPosition.BOTTOM_CENTER
  },
  scaleControl: false,
  mapTypeControl: false,
  zoomControl: true,
  zoomControlOptions: {
    position: google.maps.ControlPosition.RIGHT_BOTTOM,
    //style: google.maps.ZoomControlStyle.SMALL
  },
  disableDefaultUI: true,
  disableDoubleClickZoom: true,
  scrollwheel: true,
  streetViewControl: true,
  streetViewControlOptions: {
    position: google.maps.ControlPosition.RIGHT_BOTTOM
  },
  fullscreenControl: true,
  fullscreenControlOptions: {
    position: google.maps.ControlPosition.TOP_RIGHT
  },
  draggable: true,
  center: {
    lat: 35.5399387,
    lng: 139.644975
  },
  zoom: 19,
  tilt: 0,
  mapTypeControlOptions: {
    position: google.maps.ControlPosition.TOP_LEFT,
    mapTypeIds: [
      google.maps.MapTypeId.ROADMAP,
      google.maps.MapTypeId.SATELLITE,
      google.maps.MapTypeId.HYBRID,
      //'monochrome'
    ]
  },
}, trtrUserSetting.mapOptions);

var mainMapListener = {
  dragstart: [{
    listener: null,
    handler: event => {
      document.head.appendChild(comp.hiddenDisplay.element);
    }
  }],
  zoom_changed: [{
    listener: null,
    handler: event => {
      document.head.appendChild(comp.hiddenDisplay.element);
    }
  }],
  idle: [{
    listener: null,
    handler: event => {
      comp.hiddenDisplay.remove();
    }
  }],
}

var trtrInit = function (callback) {
  cachedSetting(conn.trtrSetting, function (settingData) {
    settingData.forEach(function (odata) {
      //stroage.setItem(odata[keyPath], JSON.stringify(odata));
      //console.log(odata);
      trtrDBSetting[odata._id] = odata.value;
    });

    for (var key in trtrDBSetting.custom_function) {
      var target = trtrDBSetting.custom_function[key];
      custom_func[key] = new Function(target.arg, target.func);
    }

    if (callback) callback();
  });
}

var clearElement = function (ele) {
  if (!ele) return;
  while (ele.firstChild) ele.removeChild(ele.firstChild);
}

var sideContent = {
  update: function (target) {
    clearElement(comp.contentArea);
    comp.contentArea.appendChild(target.element ? target.element : target);
    sideContent.open();
  },
  open: function () {
    comp.layout.element.classList.remove('side-close');
  },
  close: function () {
    comp.layout.element.classList.add('side-close');

    comp.mainMap.element.parentElement.style.width = '';
    comp.contentArea.parentElement.style.width = '';
    comp.mainMap.element.parentElement.style.height = '';
    comp.contentArea.parentElement.style.height = '';
  },
  toggle: function () {
    var isClosed = comp.layout.element.classList.toggle('side-close');
    if (isClosed) {
      comp.mainMap.element.parentElement.style.width = '';
      comp.contentArea.parentElement.style.width = '';
      comp.mainMap.element.parentElement.style.height = '';
      comp.contentArea.parentElement.style.height = '';
    }
    return !isClosed;
  },
  isOpen: function () {
    return !comp.layout.element.classList.contains('side-close');
  },
  hasChildClass: function (clas) {
    return !!comp.layout.element.querySelector(clas);
  }
};
let drawOption1 = {
  fillColor: '#9d9d9d',
  fillOpacity: 0.2,
  strokeColor: '#9d9d9d',
  strokeOpacity: 0.8,
  strokeWeight: 1,
  zIndex: 1,
}

let testOverlay = () => {
  conn.JGD2000.reset().reqList('test', {"properties.GST_CSS_NAME": {$in: [
    '川崎市川崎区',
    // '川崎市幸区', '川崎市中原区', '川崎市高津区', '横浜市鶴見区', '横浜市港北区', '横浜市神奈川区', '横浜市中区', '横浜市西区', '横浜市南区'
    ]}}).request(result => {
    console.log(result.test);
    result.test.forEach((obj, index) => {
      console.log(obj.properties.GST_CSS_NAME, obj.properties.MOJI);
      applyOverlay({
        fileno: obj.properties.S_NAME || obj.properties.CITY_NAME,
        query: {
          lng_lat: {
            "$geoWithin": {
              "$polygon": obj.geometry.coordinates[0][0]
            }
          }
        }
      });
    })
  });
}

let mapOverlay = {};
let applyOverlay = (folder) => {
  if (folder.query && folder.query.lng_lat) {
    let overlay = new google.maps.Polygon(Object.assign({
      map: comp.mainMap.getMap(),
    }, drawOption1, {paths: folder.query.lng_lat.$geoWithin.$polygon.map(o => ({lng: o[0], lat: o[1]}))}));
    let position = overlay.getPath().getAt(0);
    let label = new MarkerWithLabel({
      align: 'left',
      labelClass: 'overlay-label',
      labelContent: folder.fileno,
      //labelInBackground: true,
      //labelStyle: 'background-color: ' + item.backgroundColor,
      map: comp.mainMap.getMap(),
      zIndex: 1,
      position: position,
      icon: 'http://maps.gstatic.com/mapfiles/transparent.png'
    });
    overlay.label = label;
    overlay.bindTo('map', label);
    // mapOverlay[folder.fileno] = overlay;
    if (!mapOverlay[folder.fileno]) mapOverlay[folder.fileno] = [];
    mapOverlay[folder.fileno].push(overlay);
  }
}
let applyOverlayJGD2000 = (fileno, labelText, lng_lat) => {
  let overlay = new google.maps.Polygon(Object.assign({
    map: comp.mainMap.getMap(),
  }, drawOption1, {
    paths: lng_lat.map(o => ({lng: o[0], lat: o[1]})),
    fillColor: window[trtrUserSetting.marker.labelColor]({fileno: fileno}, 1)
  }));
  let position = overlay.getPath().getAt(0);
  let label = new MarkerWithLabel({
    align: 'left',
    labelClass: 'overlay-label',
    labelContent: labelText,
    //labelInBackground: true,
    //labelStyle: 'background-color: ' + item.backgroundColor,
    map: comp.mainMap.getMap(),
    zIndex: 1,
    position: position,
    icon: 'http://maps.gstatic.com/mapfiles/transparent.png'
  });
  overlay.label = label;
  overlay.bindTo('map', label);
  if (!mapOverlay[fileno]) mapOverlay[fileno] = [];
  mapOverlay[fileno].push(overlay);
}
var selectedFilenos = {};
var selectedFilenoDatas = {};
var requestFilenoData = (collectTargetFilenos, callback) => {

  var trtrConn = conn.trtr.reset();
  if (Object.keys(collectTargetFilenos).length > 0) {
    Object.values(collectTargetFilenos).forEach(folder => {
      let query = null;
      if (folder.query) {
        if (folder.query.JGD2000) {

          let coordinates = [];
          conn.JGD2000.reset().reqList('JGD2000', folder.query.JGD2000).request((result) => {

            result.JGD2000.forEach((obj, index) => {
              coordinates.push(obj.geometry.coordinates[0]);
              let label = obj.properties.S_NAME || obj.properties.CITY_NAME;
              let lng_lat = obj.geometry.coordinates[0][0];
              applyOverlayJGD2000(folder.fileno, obj.properties.S_NAME || obj.properties.CITY_NAME, lng_lat);
            });
          }, {async: false});

          query = {query: Object.assign({}, folder.query, {
            lng_lat: {
              "$geoWithin": {
                $geometry: {
                  "type": "MultiPolygon",
                  "coordinates": coordinates
                }
              }
            }
          })};
          delete query.query.JGD2000;

        } else {
          applyOverlay(folder);
          query = {query: folder.query};
        }
      } else {
        query = {fileno: {fileno: folder.fileno}}
      };
      let queryStr = new Function('return ' + JSON.stringify(query).replace(/("##|##")/g, '') + ';')(userSession);
      for (var key in searchOption) {
        var optionQuery = searchOptionQuery[key];
        if (optionQuery) optionQuery(searchOption[key], queryStr);
      }
      trtrConn.reqList(folder.fileno, {
        '$and': Object.values(queryStr)
      });
    });
    trtrConn.request(function (result, textStatus) {
      let baseObject = {duplicationPosition: {}, zIndex: 0};
      Object.keys(result).forEach(function (fileno) {
        let fileDatas = result[fileno];
        trtrSort(fileDatas, fileno);
        fileDatas.forEach(function (item, idx) {
          //item.fileno = fileno;
          var target = selectedFilenoDatas[item._id];
          if (!selectedFilenoDatas[item._id]) {
            target = selectedFilenoDatas[item._id] = {
              status: {
                showValue: true,
                isTodayVisited: false
              }
            };
          }
          target.data = item;
          if (!target.status.hasOwnProperty('show')) Object.defineProperty(target.status, 'show', {
            get: function () {
              return this.showValue;
            },
            set: function (value) {
              this.showValue = value;
              saveSelectedFilenoDatas();
            }
          });

          trtrObjBuilder(target, comp.mainMap.getMap(), baseObject);
          fileDatas[idx] = target;
        });
        comp.serialList.add(fileno, fileDatas);
      });
      saveSelectedFilenoDatas();
      if (callback) callback();
      resetMapBounds();
      //reflashMap(undefined, undefined, fitBound);
    });
  }
}

// fileno 基盤再検索（検索条件変更によるデータ表示をリセット）
var resetFilenoData = function (fitBound) {
  requestFilenoData(selectedFilenos, fitBound);
}
// 処理が重いので使用注意
var reflashMap = function (filenos, targetData, fitBound) {
  if (targetData) {
    buildFilenoData(targetData, fitBound, comp.mainMap.getMap());
    comp.serialList.reset(filenos, targetData);
  } else if (Object.keys(selectedFilenos).length > 0) {
    buildFilenoData(selectedFilenoDatas, fitBound, comp.mainMap.getMap());
    comp.serialList.reset(Object.keys(selectedFilenos), selectedFilenoDatas);
  } else {
    buildFilenoData();
    comp.serialList.reset();
  }
}

var dataMode = () => {
  var isFilenoMoode = comp.searchArea.element.classList.contains('search-close');
  return isFilenoMoode;
}

// fileno 基盤表示への切り替え
var switchToFilenoData = function () {
  clearSearchData();
  resetFilenoData();
}

// ユーザー検索表示への切り替え
var switchToSearchTrtrData = function () {
  Object.values(selectedFilenoDatas).forEach(function (target) {
    if (target.marker) target.marker.setMap(null);
  });
  Object.keys(selectedFilenoDatas).forEach(key => delete selectedFilenoDatas[key]);
  buildFilenoData();
  comp.serialList.reset();
}

var selectedSearchTrtrData = {};
var conbineSearchQueryTrtr = {};
var conbineSearchQueryVisit = {};
var selectedTrtrData = function () {
  return Object.keys(selectedFilenoDatas).length != 0 ? selectedFilenoDatas : selectedSearchTrtrData;
}

var searchTrtr = function (callback) {
  if (Object.keys(conbineSearchQueryTrtr).length == 0) {
    alert('全件検索になってしまいます。検索条件を設定してください。');
    return;
  }
  var trtrConn = conn.trtr.reset();
  var search = (callback, count) => {
    trtrConn.reset()
      .reqList('search_result', {
        '$and': Object.values(conbineSearchQueryTrtr)
      })
      .request(function (result, textStatus) {
        result.count = count;
        if (callback) callback(result);
        var filenos = {};
        var fileDatas = result.search_result;
        trtrSort(fileDatas);
        fileDatas.forEach(function (item) {
          filenos[item.fileno] = true;
          selectedSearchTrtrData[item._id] = {
            data: item,
            status: {
              show: true,
              isTodayVisited: false
            }
          };
        });
        reflashMap(Object.keys(filenos), selectedSearchTrtrData, true);
      });
  }
  trtrConn
    .reqCount('count', {
      '$and': Object.values(conbineSearchQueryTrtr)
    })
    .request(function (result, textStatus) {
      if (result.count > 1000) {
        if (confirm('検索結果は ' + result.count + ' 件です。画面に表示しますか？')) {
          search(callback, result.count);
        }
      }
      else {
        search(callback, result.count);
      }
    });
};

var searchVisit = function (callback) {
  var trtrVisitConn = conn.trtrVisit.reset();
  trtrVisitConn.reqList('search_result', [conbineSearchQueryVisit, {
    trtr_id: 1,
    _id: 0
  }]);
  trtrVisitConn.request(function (result, textStatus) {
    delete conbineSearchQueryTrtr['_id'];
    var trtr_ids = result.search_result.map(function (obj) {
      return obj.trtr_id;
    });
    conbineSearchQueryTrtr['_id'] = {
      '_id': {
        $in: trtr_ids
      }
    };
    searchTrtr(callback);
  });
};

var clearSearchData = function () {
  Object.values(selectedSearchTrtrData).forEach(function (target) {
    if (target.marker) target.marker.setMap(null);
  });
  selectedSearchTrtrData = {};
  comp.serialList.reset();
}

// ユーザー検索条件による検索を実施
var searchTrtrData = function (callback) {
  clearSearchData();
  Object.keys(conbineSearchQueryVisit).length > 0 ? searchVisit(callback) : searchTrtr(callback);
}

// 検索画面も連動して検索
var searchWithQuery = function (searchData, callback) {
  comp.searchButton.active();
  conbineSearchQueryTrtr = searchData.trtr || {};
  conbineSearchQueryVisit = searchData.visit || {};
  comp.searchArea.setSearchValues('query', searchData);
  searchTrtrData(callback);
}

var restoreFromStorage = function () {
  selectedFilenos = wst.get('v2_selectedFilenos') || {};
  selectedFilenoDatas = wst.get('v2_selectedFilenoDatas') || {};
  filenoReset();
}
var saveSelectedFilenoDatas = function () {
  var json = {};
  for (var key in selectedFilenoDatas) {
    json[key] = {
      status: selectedFilenoDatas[key].status
    };
  }
  wst.push('v2_selectedFilenoDatas', json);
  wst.push('v2_selectedFilenos', selectedFilenos);
}
var addFileno = function (folder, callback) {
  var fileno = folder.fileno;
  var query = folder.query || null;
  selectedFilenos[fileno] = folder;
  filenoReset();
  requestFilenoData([folder], callback);
}

var filenoResetHandler = [];
var removeFileno = function (folder, callback) {
  var fileno = folder.fileno;
  if (mapOverlay[fileno]) mapOverlay[fileno].forEach(o => o.setMap(null));
  delete selectedFilenos[fileno];
  filenoReset();
  for (var key in selectedFilenoDatas) {
    var target = selectedFilenoDatas[key];
    if (!target.data || !selectedFilenos[target.data.fileno]) {
      delete selectedFilenoDatas[key];
      target.release();
    }
  }
  //reflashMap();
  const filenoArea = comp.serialList.element.querySelector('#fileno-area-' + fileno);
  if (filenoArea) {
    filenoArea.remove();
  }
  comp.routeHelper.reset(Object.keys(selectedFilenos), selectedFilenoDatas);
  saveSelectedFilenoDatas();
  if (callback) callback();
  resetMapBounds();
}

var filenoReset = function () {
  filenoResetHandler.forEach(handler => handler(selectedFilenos));
}

var infoWindow = function (trtrObj) {
  conn.trtr.reset().reqData('trtr', trtrObj.data._id ? trtrObj.data._id : {uid: trtrObj.data.uid}).request(result => {
    result.trtr.fileno = trtrObj.data.fileno;
    result.trtr.serial = trtrObj.data.serial;
    trtrObj.data = result.trtr;
    trtrObj.reflash();
    var dialog = tmpl.satrtr.InfoWindow2({
      trtrObj: trtrObj
    });
    document.body.appendChild(dialog.element);
  });
}

var selectTrtrIcon = (item) => {
  let markerSetting = trtrUserSetting.marker;
  return selectIcon(window[markerSetting.fill1](item), window[markerSetting.fill2](item), markerSetting.iconWidth, markerSetting.iconHeight);
}
var newPosition = (item, duplicationPosition) => {
  let key = item.lat + ',' + item.lng;
  if (duplicationPosition[key] == undefined) {
    duplicationPosition[key] = 0;
    return {
      lat: item.lat,
      lng: item.lng
    };
  }
  else {
    let diffValue = duplicationPosition[key] += 1;
    return {
      lat: item.lat,
      lng: parseFloat(item.lng) + (Math.ceil(diffValue / 2) * (diffValue % 2 > 0 ? 1 : -1) * 0.000007)
    };
  }
};

var today = bridge.date.dateStr.format('yy-MM-dd', new Date());
var trtrObjBuilder = function (trtrObj, map, baseObject) {
  var item = trtrObj.data;
  if (!item) return;
  var markerSetting = trtrUserSetting.marker;

  if (!trtrObj.marker) {
    let icon = selectTrtrIcon(item);
    let labelText = markerSetting.labelText.map(key => item[key]).join('-');
    let markerLabel = selectMarkerLabel(labelText, window[markerSetting.labelColor](item, 1));
    markerLabel.icon = icon;
    let calcPosition = newPosition(item, baseObject.duplicationPosition);
    markerLabel.position = new google.maps.LatLng(calcPosition.lat, calcPosition.lng);
    markerLabel.title = '[' + item.fileno + '-' + item.serial + ']' + toAddressCompact(item) + ' | ' + item.name;
    markerLabel.zIndex = baseObject.zIndex++;

    let marker = new MarkerWithLabel(markerLabel);
    if (trtrObj.status.show) marker.setMap(map);
    let clickEvent = function () {
      markerSelectEvent();
      infoWindow(trtrObj);
    };
    let markerSelectEvent = function () {
      map.panTo(marker.getPosition());
      if (baseObject.selectedMarker && baseObject.selectedMarker != marker) baseObject.selectedMarker.setAnimation(null);
      marker.setAnimation(google.maps.Animation.BOUNCE);
      marker.setZIndex(baseObject.zIndex++);
      baseObject.selectedMarker = marker;
    }
    marker.addListener('click', clickEvent);

    trtrObj.marker = marker;
    trtrObj.markerSelectEvent = markerSelectEvent;
    trtrObj.clickEvent = clickEvent;
    trtrObj.showInfo = function (flag) {
      trtrObj.showSerialList(flag);
      trtrObj.showMarker(flag);
      trtrObj.showButton.reflash({
        options: ['raised', flag ? 'colored' : '']
      });
    };
    trtrObj.showMarker = function (flag) {
      marker.setMap(flag ? map : null);
    };
    trtrObj.focus = function (zoom) {
      if (zoom && map.getZoom() != zoom) map.setZoom(zoom);
      markerSelectEvent();
    };
    trtrObj.navigation = function () {
      if (isIOS) {
        let win = window.open(('comgooglemaps-x-callback://?q=' + item.lat + ',' + item.lng + '&zoom=17&x-success=' + location.href + '&fileno=' + item.fileno + '&x-source=Safari'), '_blank');
      }
      else {
        let win = window.open(('http://maps.google.com/maps?q=' + item.lat + ',' + item.lng), '_blank');
      }
    };
    trtrObj.reflash = function () {
      trtrObjBuilder(trtrObj, map, baseObject);
    };
    trtrObj.release = function () {
      google.maps.event.clearInstanceListeners(marker);
      this.showMarker(false);
      this.marker = null;
      marker = null;
      markerLabel = null;
      icon = null;
      clickEvent = null;
      markerSelectEvent = null;
      trtrObj = null;
    };
  } else {
    trtrObj.marker.setPosition(new google.maps.LatLng(item.lat, item.lng));
  }
  trtrObj.status.isTodayVisited = (item.lastvisit || '').indexOf(today) > -1;
};
var buildFilenoData = (selectedFilenoDatas, fitBound, map) => {
  if (!selectedFilenoDatas) return;
  var markerSetting = trtrUserSetting.marker;
  var fitBound = fitBound == undefined ? true : fitBound;
  var listLat = [];
  var listLng = [];
  var baseObject = {duplicationPosition: {}, zIndex: 0};

  for (var key in selectedFilenoDatas) {
    var trtrObj = selectedFilenoDatas[key];
    trtrObjBuilder(trtrObj, map, baseObject);
    var item = trtrObj.data;
    listLat.push(item.lat);
    listLng.push(item.lng);
  }

  if (fitBound) {
    setTimeout(function () {
      if (listLat.length == 0 || listLng.length == 0) return;
      google.maps.event.trigger(map, 'resize');
      //複数マーカーの中心位置を地図のセンターにする
      var sw = new google.maps.LatLng(Math.min.apply({}, listLat), Math.min.apply({}, listLng));
      var ne = new google.maps.LatLng(Math.max.apply({}, listLat), Math.max.apply({}, listLng));
      var bounds = new google.maps.LatLngBounds(sw, ne);
      if (bounds) map.fitBounds(bounds);
    }, 300);
  }
  //comp.hiddenDisplay.remove()
}

// 選択されたマーカーに合わせてマップリサイズ
var resetMapBounds = () => {
  let map = comp.mainMap.getMap();
  let listLat = [];
  let listLng = [];
  for (var key in selectedFilenoDatas) {
    let item = selectedFilenoDatas[key].data;
    if (item) {
      listLat.push(item.lat);
      listLng.push(item.lng);
    }
  }

  if (listLat.length == 0 || listLng.length == 0) return;
  google.maps.event.trigger(map, 'resize');
  //複数マーカーの中心位置を地図のセンターにする
  var sw = new google.maps.LatLng(Math.min.apply({}, listLat), Math.min.apply({}, listLng));
  var ne = new google.maps.LatLng(Math.max.apply({}, listLat), Math.max.apply({}, listLng));
  var bounds = new google.maps.LatLngBounds(sw, ne);
  if (bounds) map.fitBounds(bounds);
}

var getMobileOperatingSystem = function () {
  var userAgent = navigator.userAgent || navigator.vendor || window.opera;
  if (/android/i.test(userAgent)) {
    return "Android";
  }
  if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
    return "iOS";
  }
  return "unknown";
}
var isIOS = getMobileOperatingSystem() == 'iOS';

var trtrSort = function (targetDatas, fileno) {
  targetDatas = targetDatas.sort(function (a, b) {
    var alat = parseFloat(a.lat);
    var blat = parseFloat(b.lat);
    var alng = parseFloat(a.lng);
    var blng = parseFloat(b.lng);

    return alat != blat ? blat - alat :
      alng != blng ? blng - alng : a.address2.localeCompare(b.address2);
  });

  var filenoSerial = {};
  targetDatas.forEach(function (item, index) {
    if (fileno) item.fileno = fileno;
    var index = filenoSerial[item.fileno];
    item.serial = index === undefined ? 1 : index + 1;
    filenoSerial[item.fileno] = item.serial;
  });
}

var snack = function (message, timeout) {
  comp.snackbar.showSnackbar({
    message: message,
    timeout: timeout || trtrUserSetting.snackbar.timeout
  });
}

var buildGpsMarker = function() {
  //現在地表示用マーカーheading
  var presentArrow = new google.maps.Marker({
    clickable: false,
    draggable: false,
    animation: google.maps.Animation.DROP,
    icon: {
      path: google.maps.SymbolPath.FORWARD_OPEN_ARROW,
      fillColor: "#04f",
      fillOpacity: 1,
      scale: 2,
      anchor: {
        x: 0,
        y: 10
      },
      rotation: 0,
      strokeColor: "#fff",
      strokeOpacity: 1,
      strokeWeight: 0
    },
    opacity: 0.8,
    zIndex: 6
  });
  //現在地表示用マーカー
  var presentMarker = new google.maps.Marker({
    clickable: false,
    draggable: false,
    animation: google.maps.Animation.DROP,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: "#04f",
      fillOpacity: 1,
      scale: 10,
      strokeColor: "#fff",
      strokeOpacity: 1,
      strokeWeight: 2
    },
    opacity: 0.8,
    zIndex: 5
  });
  var presentMarker2 = new google.maps.Marker({
    clickable: false,
    draggable: false,
    animation: google.maps.Animation.DROP,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: "#66d",
      fillOpacity: 0.5,
      scale: 18,
      //size: 10,
      strokeColor: "#fff",
      strokeOpacity: 1,
      strokeWeight: 0
    },
    opacity: 0.8,
    zIndex: 4
  });
  var presentCircle = new google.maps.Circle({
    //center: defaultLocation,
    clickable: false,
    fillColor: "#66d",
    fillOpacity: 0.1,
    radius: 25,
    strokeColor: "#88d",
    strokeOpacity: 0.2,
    strokeWeight: 1,
    zIndex: 3
  });
  presentCircle.setPosition = presentCircle.setCenter;
  presentArrowSet.add(presentArrow);
  return {
    presentMarker: presentMarker,
    presentArrow: presentArrow,
    presentCircle: presentCircle,
    gpsMarkers: [presentMarker, presentArrow, presentCircle],
    setGpsMarker:  function (funcName, value) {
      for (var i = 0, size = this.gpsMarkers.length; i < size; i++) {
        if (this.gpsMarkers[i][funcName]) this.gpsMarkers[i][funcName](value);
      }
    },
    setPosition: function(map) {
      if (!positionData.presentLocation) return;
      this.presentCircle.setRadius(positionData.accuracy);
      if (!this.presentMarker.getMap()) {
        this.setGpsMarker('setMap', map);
        map.panTo(positionData.presentLocation);
      }

      if (trtrUserSetting.tracePosition ? trtrUserSetting.tracePosition.markerAnimation : false) {
        setAnimatedGpsMarker(map, this, positionData.presentLocation);
      } else {
        this.setGpsMarker('setPosition', positionData.presentLocation);
        if (trtrUserSetting.tracePosition ? trtrUserSetting.tracePosition.lockCenter : false) {
          map.setCenter(positionData.presentLocation);
        }
      }
      if (!positionData.deviceorientationSupported) {
        this.presentArrow.setMap(map);
        var distanceBetween = google.maps.geometry.spherical.computeDistanceBetween(positionData.beforePresentLocation, positionData.presentLocation);
        if (distanceBetween < 1) {
          // gpsが不安定に動く問題を修正
          positionData.presentLocation = positionData.beforePresentLocation;
          return;
        }
        var locationIcon = this.presentArrow.get('icon');
        locationIcon.rotation = positionData.heading;
        this.presentArrow.set('icon', locationIcon);
      }
    },
    remove: function() {
      presentArrowSet.delete(this.presentArrow);
      var self = this;
      Object.keys(this).forEach(function (key) {
        delete self[key];
      });
      self = null;
    }
  }
}


var geoLocationMsg = [
  null,
  'GeoLocation Error> PERMISSION_DENIED',
  'GeoLocation Error> POSITION_UNAVAILABLE',
  'GeoLocation Error> TIMEOUT',
];

var positionData = {
  deviceorientationSupported: false,
  beforePresentLocation: null,
  presentLocation: null,
  gisSatchId: null,
  beforetime: 0,
  accuracy: null,
  heading: null
}

var geoLocationCallbackSet = new Set();
var presentArrowSet = new Set();
var mainMarkerObj = buildGpsMarker();
var geoLocation = function (map, callback) {
  if (!positionData.gisSatchId) {

    var mainMapGeoLocationCallback = function (position) {
      if (debug) {
        updateLog('difftime: ' + (position.timestamp - positionData.beforetime) + ', heading: ' + position.coords.heading + ', speed:' + parseFloat(position.coords.speed).toFixed(2) + ', alAccuracy:' + position.coords.altitudeAccuracy + ', accuracy:' + position.coords.accuracy.toFixed(2));
        positionData.beforetime = position.timestamp;
      }
      positionData.accuracy = position.coords.accuracy;
      positionData.heading = position.coords.heading;
      positionData.beforePresentLocation = positionData.presentLocation || new google.maps.LatLng(position.coords.latitude, position.coords.longitude);
      positionData.presentLocation = new google.maps.LatLng(position.coords.latitude, position.coords.longitude);
      mainMarkerObj.setPosition(map);
    };
    var geoLocationOK = function(position) {
      mainMapGeoLocationCallback(position);
      geoLocationCallbackSet.forEach(function(o) {
        o.listener(position);
      });
    }
    var geoLocationNG = function (e) {
      snack(geoLocationMsg[e.code]);
    }
    positionData.gisSatchId = navigator.geolocation.watchPosition(geoLocationOK, geoLocationNG, trtrUserSetting.positionOptions);
    enableOrientationArrow();
    snack('現在位置確認中');
    if (callback) callback(true);
  } else {
    navigator.geolocation.clearWatch(positionData.gisSatchId);
    positionData.gisSatchId = null;
    positionData.presentLocation = null;
    mainMarkerObj.setGpsMarker('setMap', null);
    geoLocationCallbackSet.forEach(function(o) {
      o.removeMarker();
    });
    if (callback) callback(false);
    disableOrientationArrow();
    snack('現在位置表示中止');
  }
}

var geoLocationSub = function (mapScope, callback) {
  var marker = buildGpsMarker();
  var obj = {
    map: mapScope.map,
    mapMarker: mapScope.marker,
    marker: marker,
    listener: function() {
      if (!this.marker.presentMarker.getMap()) {
        this.marker.setGpsMarker('setMap', this.map);
        if (positionData.presentLocation) {
          var self = this;
          setTimeout(function() {
            var mapMarkerPosition = self.mapMarker.getPosition();
            var listLat = [mapMarkerPosition.lat(), positionData.presentLocation.lat()];
            var listLng = [mapMarkerPosition.lng(), positionData.presentLocation.lng()];
            google.maps.event.trigger(self.map, 'resize');
            //複数マーカーの中心位置を地図のセンターにする
            var sw = new google.maps.LatLng(Math.min.apply({}, listLat), Math.min.apply({}, listLng));
            var ne = new google.maps.LatLng(Math.max.apply({}, listLat), Math.max.apply({}, listLng));
            var bounds = new google.maps.LatLngBounds(sw, ne);
            if (bounds) self.map.fitBounds(bounds, 10);
            self = null;
          }, 1200);
        }
      }
      this.marker.setPosition(this.map);
    },
    removeMarker: function() {
      this.marker.setMap(null);
    },
    remove: function() {
      this.marker.remove();
      geoLocationCallbackSet.delete(this);
      var self = this;
      Object.keys(this).forEach(function (key) {
        delete self[key];
      });
      self = null;
    }
  };
  obj.listener();
  geoLocationCallbackSet.add(obj);
  if (callback) callback(obj);
  return obj;
}

var deviceorientationEvent = function (event) {
  var alpha = null;
  var type = null;
  var absolute = null;
  event.absolute = true;
  absolute = event.absolute;
  alpha = event.alpha;

  if (alpha == null) {
    //方向を支援しない端末
    setTimeout(function () {
      presentArrowSet.forEach(function(presentArrow) {
        presentArrow.setMap(null);
      });
    }, 100);
    positionData.deviceorientationSupported = false;
    if (debug) updateStatus('deviceorientationSupported', false);
    //if (debug) updateLog('alpha: ' + alpha);
    return;
  }
  positionData.deviceorientationSupported = true;
  if (debug) updateStatus('deviceorientationSupported', true);

  if (event.webkitCompassHeading) {
    alpha = event.webkitCompassHeading;
  }

  //var angle = isIOS ? window.orientation : window.screen.orientation.angle;
  var angle = isIOS ? window.orientation : window.orientation;
  var rotation = isIOS ? alpha + angle : 360 - alpha + angle;
  if (debug) orientationDebugDialog.data.content.element.innerHTML = [['alpha', [alpha].join(', ')], ['rotation', rotation], ['absolute', absolute], ['angle', angle], ['Heading', event.webkitCompassHeading]].map(a => '<pre>' + a[0] + ': ' + a[1] + '</pre>').join('');
  presentArrowSet.forEach(function(presentArrow) {
    var locationIcon = presentArrow.get('icon');
    locationIcon.rotation = rotation;
    presentArrow.set('icon', locationIcon);
  });
};

var isoClickRequestDeviceSensor = function() {
  //. ユーザーに「許可」を求めるダイアログを表示
  DeviceOrientationEvent.requestPermission().then( function( response ){
    if( response === 'granted' ){
      //. 許可された場合のみイベントハンドラを追加できる
      window.addEventListener( "deviceorientation", deviceorientationEvent, false);
    }
  }).catch( function( e ){
    console.log( e );
  });
}

var orientationDebugDialog = null;
// https://stackoverflow.com/questions/16048514/can-i-use-javascript-to-get-the-compass-heading-for-ios-and-android
//var deviceorientation = isIOS ? 'deviceorientation' : 'deviceorientationabsolute';
var enableOrientationArrow = function () {
  if (window.DeviceOrientationEvent) {
    if (debug) {
      orientationDebugDialog = tmpl.brui.Window({startLeft: 10, startTop: 120, style: 'height: 130px; width: 220px', content: tmpl.br.Div({})});
      document.body.appendChild(orientationDebugDialog.element);
    }
    if (isIOS) {
      if (DeviceOrientationEvent.requestPermission && typeof DeviceOrientationEvent.requestPermission === 'function') {
        isoClickRequestDeviceSensor();
      } else {
        window.addEventListener('deviceorientation', deviceorientationEvent, false);
      }
    } else {
      // andoird
      // https://developers.google.com/web/updates/2016/03/device-orientation-changes
      window.addEventListener('deviceorientationabsolute', deviceorientationEvent, false);
    }

  } else {
    presentArrowSet.forEach(function(presentArrow) {
      presentArrow.setMap(null);
    });
  }
}

var disableOrientationArrow = function () {
  if (window.DeviceOrientationEvent) {
    if (debug && orientationDebugDialog) orientationDebugDialog.remove();
    window.removeEventListener(deviceorientation, deviceorientationEvent, false);
  }
}

var setAnimatedGpsMarker = function (map, markerObj, value) {
  animatedMove(map, markerObj, 1, value);
};

function animatedMove(map, markerObj, t, moveto) {
  var current = markerObj.presentMarker.getPosition();
  if (!current) {
    markerObj.presentMarker.setPosition(moveto);
    return;
  }

  var deltalat = (moveto.lat() - current.lat()) / 100;
  var deltalng = (moveto.lng() - current.lng()) / 100;

  var delay = 10 * t;
  for (var i = 0; i < 100; i++) {
    (function (ind) {
      setTimeout(
        function () {
          var current = markerObj.presentMarker.getPosition();
          if (!current) {
            current = moveto;
          }
          var latlng = new google.maps.LatLng(current.lat() + deltalat, current.lng() + deltalng);
          /*
          for (var i = 0, size = gpsMarkers.length; i < size; i++) {
            var marker = gpsMarkers[i];
            marker.setPosition(latlng)
          }
          */
          markerObj.setGpsMarker('setPosition', latlng);
          if (trtrUserSetting.tracePosition.lockCenter) {
            map.setCenter(latlng);
          }
        }, delay * ind
      );
    })(i)
  }
}
