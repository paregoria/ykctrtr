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
var bridge_uri = "/bridge";
var commonConn = new bridge.Connector({ url: bridge_uri });
var zipcodeConn = new bridge.Connector({ url: bridge_uri, dataName: 'zipcode' });
var trtrConn = new bridge.Connector({ url: bridge_uri, dataName: 'trtr' });
var trtrRequestConn = new bridge.Connector({ url: bridge_uri, dataName: 'trtr_request' });
var trtrVisitConn = new bridge.Connector({ url: bridge_uri, dataName: 'trtr_visit' });

var loadComponents = function () {
    commonConn.requestFunc('lib/bridge/template/bootstrap3/bridge.bootstrap3.components.html', null, function (text) {
        bridge.tmplTool.addTmpls(text);
        bridge.remapTmpl({
            'bs-Button': 'button',
            'bs-Modal': 'dialog'
        });

        commonConn.requestFunc('lib/bridge/template/googleapis/maps/bridge.googleapis.map.components.html', null, function (text) {
            bridge.tmplTool.addTmpls(text);
            commonConn.requestFunc('./template/trtr.frontend.components.html', null, function (text) {
                bridge.tmplTool.addTmpls(text);
            }, 'text');
        }, 'text');

    }, 'text');
}

var loginChecker = function (success, fail) {
    commonConn.reset().reqExecMethod('loginChecker', 'loginChecker').request(function (data) {
        var session = data.loginChecker;
        if (session && session['_id']) {
            localStorage.setItem('loginChecker', JSON.stringify(session));
            if (success) success(session);
        } else {
            if (fail) fail(session);
        }
    });
};

var loginRender = function () {
    return bridge.tmpl('brtr-loginForm')({
        //mode: 'login',
        doLogin: function (e, data) {
            var form = bridge.form.editor(document.getElementById('login_form'), {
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
                var _id = (data['reqExecLogin'] || {})['_id'];
                if (_id) {
                    //console.log(data['reqExecLogin']);
                    loginChecker(function (session) {
                        //document.getElementById('login_form').remove();
                        var loginAfterUrl = JSON.parse(sessionStorage.getItem('loginAfterUrl'));
                        if (loginAfterUrl) {
                            sessionStorage.removeItem('loginAfterUrl');
                            location.href = loginAfterUrl;
                            return;
                        }
                        location.reload();
                    }, function (session) {

                    });
                } else {
                    alert('ログイン���きません。');
                    console.log(data['reqExecLogin']);
                }
            });
        }
    }, document.getElementById('base'));
}

var createMap = function (target, mapObj, log) {
    if (localStorage['session_data']) {
        var session_data = JSON.parse(localStorage['session_data']);
    }
    if (!session_data || session_data[0] == 'ALL') {
        var session_data = ['', 35.5399387, 139.644975, 19];
        localStorage.setItem('session_data', JSON.stringify(session_data));
    }

    var defaultLocation = mapObj.defaultLocation = new google.maps.LatLng(session_data[1], session_data[2]);
    var defaultZoomLevel = mapObj.defaultZoomLevel = session_data[3];

    var mapOptions = {
        overviewMapControl: false,
        panControl: false,
        rotateControl: false,
        scaleControl: false,
        mapTypeControl: true,
        zoomControl: true,
        zoomControlOptions: {
            position: google.maps.ControlPosition.RIGHT_BOTTOM
        },
        disableDoubleClickZoom: true,
        scrollwheel: true,
        streetViewControl: true,
        streetViewControlOptions: {
            position: google.maps.ControlPosition.RIGHT_BOTTOM
        },
        draggable: true,
        center: defaultLocation,
        zoom: defaultZoomLevel,
        tilt: 0
    };

    var map = new google.maps.Map(target, mapOptions);
    mapObj.map = map;

    var infoClose = function (m) {
        if (mapObj.currentInfoWindow) {
            mapObj.currentInfoWindow.close();
        }
        log('>' + Math.round(m.latLng.lat() * 100000) / 100000 + ', ' + Math.round(m.latLng.lng() * 100000) / 100000);
    }
    //マップクリックイベント
    google.maps.event.addListener(map, 'click', infoClose);
    //マップ右クリックイベント
    google.maps.event.addListener(map, 'rightclick', infoClose);

    var setCustomMap = function (mapid, label, opts) {
        var customMapType = new google.maps.StyledMapType(opts, {
            name: label
        });
        map.mapTypes.set(mapid, customMapType);
    }

    var customMapTypes = function () {
        var featureOpts = [
            {
                stylers: [{
                    visibility: 'simplified'
                }, {
                    saturation: -100
                }]
            },
            {
                elementType: 'labels.text',
                stylers: [{
                    visibility: 'on'
                }]
            },
            {
                featureType: 'administrative',
                elementType: 'labels.text.fill',
                stylers: [{
                    color: '#ff0000'
                }]
            },
            {
                featureType: 'road.local',
                stylers: [{
                    lightness: 100
                }, {
                    weight: 1
                }]
            },
            {
                featureType: 'administrative',
                elementType: 'geometry',
                stylers: [{
                    visibility: 'on'
                }, {
                    weight: 1
                }]
            },
            {
                featureType: 'administrative.locality',
                elementType: 'geometry.fill',
                stylers: [{
                    color: '#ff0000'
                }]
            },
            {
                featureType: 'road.arterial',
                elementType: 'geometry',
                stylers: [{
                    lightness: -10
                }]
            },
            {
                featureType: 'landscape',
                stylers: [{
                    lightness: 50
                }]
            },
            {
                featureType: 'transit.line',
                stylers: [{
                    lightness: 50
                }]
            },
            {
                featureType: 'transit',
                elementType: 'labels',
                stylers: [{
                    gamma: 1.8
                }]
            },
            {
                featureType: 'poi.business',
                stylers: [{
                    visibility: 'off'
                }]
            }
        ];
        setCustomMap('monochrome', '흑백', featureOpts);
        map.setOptions({
            mapTypeControlOptions: {
                position: google.maps.ControlPosition.TOP_LEFT,
                mapTypeIds: [
                    google.maps.MapTypeId.ROADMAP,
                    google.maps.MapTypeId.SATELLITE,
                    google.maps.MapTypeId.HYBRID,
                    'monochrome'
                ]
            },
        });
    }
    customMapTypes();
}

var currentMarker = null;
var currentInfoWindow = null;
var infoClose = function () {
    if (currentInfoWindow) currentInfoWindow.close();
    if (currentMarker) currentMarker.setAnimation(null);
    var map = document.getElementById('map-canvas');
    if (map != null) {
        map.parentElement.parentElement.classList.remove('infoPanel_open');
    }
}

var markerLoadEvent = function (mapObj, callback, sort) {
    var map = mapObj.map;
    var log = mapObj.log;
    var countArea = mapObj.countArea;
    var selected = mapObj.selected;
    mapObj.markers.forEach(function (m) {
        m.setMap(null);
    });
    mapObj.markers.length = 0;

    var decimalToDMS = function (dec) {
        var sign = (dec < 0) ? -1 : 1;
        //小数点6桁以下を切り捨てる
        var decAbs = Math.abs(Math.round(dec * 1000000)) / 1000000;
        var intDec = Math.floor(decAbs);
        var fracDec = decAbs - Math.floor(decAbs);
        var min = Math.floor(fracDec * 60);
        var deg = Math.floor(((fracDec * 60) - min) * 100000) * 60 / 100000;
        return ((intDec * sign) + '°' + min + "\' " + deg + '"');
    }


    infoClose();
    var toMapData = function (list, withSort) {
        withSort = withSort === undefined ? function (a, b) {
            return (a.serial || 100) - (b.serial || 100);
        } : withSort;
        var legacy = mapObj.legacy;
        list = list.filter(function (place) {
            return (legacy || place.class != '返却済' && place.class != '外国語' && place.class != '調査済' && place.serial && parseInt(place.serial) > 0)
        });

        if (withSort) list.sort(withSort);

        mapObj.list = list;

        var listLat = [];
        var listLng = [];
        var mapImage = null;

        list.forEach(function (place, index) {
            place.lineno = index + 1;
            place.class = place.class || 'METADATA';

            listLat.push(place.lat);
            listLng.push(place.lng);

            if (selected.image) {
                mapImage = selected.image instanceof Function ? selected.image(place) : images[selected.image];
            } else {
                if (images.CLASS_MOVED.includes(place.class)) {
                    mapImage = images.MOVED;
                } else {
                    mapImage = images.default_func(place, place[mapObj.markerLabelKey]);
                }
            }

            place.address = place.town + [place.chome, place.banchi, place.gou].filter(Boolean).join('-');
            var marker = new google.maps.Marker({
                position: new google.maps.LatLng(place.lat, place.lng),
                draggable: true,
                //icon: icon,
                icon: mapImage,
                opacity: mapObj.opacity,
                //title: "No." + place.fileno + " - " + place.serial + "(" + place.class + ")",
                title: place.address + ' ' + place.address2 + ' | ' + place.name,
                zIndex: place.serial - 0,
                map: map
            });
            place.marker = marker;
            // マーカー登録
            mapObj.markers.push(marker);

            //マーカークリックイベント
            google.maps.event.addListener(marker, 'click', function () {
                infoClose();
                currentMarker = marker;
                sessionStorage.setItem('selectedUid', place.uid);
                if (mapObj.toggleConfig['infoWindow'] == 'infoWindow') {
                    var infoWindowTmpl = bridge.tmpl('brtr-infoWindow');
                    if (infoWindowTmpl) {
                        var infowindow = new google.maps.InfoWindow({
                            content: infoWindowTmpl({ place: place }).element.outerHTML
                        });
                    }
                    infowindow.open(map, marker);
                    currentInfoWindow = infowindow;
                } else {
                    currentInfoWindow = null;
                    var infoPanel = document.getElementById('infoPanel');
                    infoPanel.parentElement.classList.add('infoPanel_open');
                    var tmplate = bridge.tmpl('brtr-' + mapObj.toggleConfig['infoWindow']);
                    if (tmplate) {
                        var infowindow = tmplate({ place: place, mapObj: mapObj }, infoPanel);
                        //infoPanel.appendChild(infowindow);
                        marker.setAnimation(google.maps.Animation.BOUNCE);
                    }
                }
                //log( '>' + marker.getPosition() );
                log('>' + decimalToDMS(marker.getPosition().lat()) + ', ' + decimalToDMS(marker.getPosition().lng()));
            });

            //マーカー右クリック���ベ���ト
            google.maps.event.addListener(marker, 'rightclick', infoClose);
            //マーカードイベント
            google.maps.event.addListener(marker, 'dragstart', infoClose);
            google.maps.event.addListener(marker, 'dragend', function (m) {
                if (!currentInfoWindow) return;
                //infowindow書き換え
                var content = currentInfoWindow.getContent();
                var originalLatLng = content.replace(/.*?<span class=\"originalLatLng\">(.*?)<\/span>.*/g, "$1");
                content = content.replace(/(<span class=\"presentLatLng\">).*?(<\/span>)/g, "$1&gt;" + m.latLng + "$2");
                //content = content.replace(/(docs\.google\.com\/forms\/.*?entry_180980879=).*?(&.*?entry_2015123091=).*?(&.*?entry_2032391688=)(.*)\"/g, "$1" + m.latLng.lat() + "$2" + m.latLng.lng() + "$3" + encodeURIComponent("変更前座標" + originalLatLng + "\n") + "$4\"");
                content = content.replace(/(maps\.googleapis\.com.*?markers.*?)((%|%25)7C).*?(,|%2C).*?(&|%26)/g, "$1$2" + m.latLng.lat() + "$4" + m.latLng.lng() + "$5");
                currentInfoWindow.setContent(content);
                geocoder = new google.maps.Geocoder();
                geocoder.geocode({
                    latLng: m.latLng
                }, function (results, status) {
                    if (status == google.maps.GeocoderStatus.OK) {
                        if (results[1]) {
                            log('->' + m.latLng + '[' + results[1].formatted_address + ']');
                        } else {
                            log('-> ' + m.latLng);
                        }
                    } else {
                        log('GEOCODER FAILED');
                    }
                });
            });
        });
        google.maps.event.trigger(map, 'resize');

        setTimeout(function () {
            google.maps.event.trigger(map, 'resize');
            //複数マーカーの中心位置を地図のセンターにする
            var sw = new google.maps.LatLng(Math.min.apply({}, listLat), Math.min.apply({}, listLng));
            var ne = new google.maps.LatLng(Math.max.apply({}, listLat), Math.max.apply({}, listLng));
            var bounds = new google.maps.LatLngBounds(sw, ne);
            map.fitBounds(bounds);
        }, 300);

        localStorage['session_data'] = JSON.stringify([selected.fileno, map.getCenter().lat(), map.getCenter().lng(), map.getZoom()]);

        //マーカー数を表示
        if (countArea) countArea.innerHTML = mapObj.markers.length + ' markers';

        var selectedUid = sessionStorage.getItem('selectedUid');
        if (selectedUid) {
            var selectedPlace = list.find(function (element, index, array) {
                return element.uid == selectedUid;
            });

            if (selectedPlace) {
                new google.maps.event.trigger(selectedPlace.marker, 'click');
            }
        }

        if (callback) callback(selected, list);
    }

    if (!selected) return;
    if (selected.fileDataList) {
        toMapData(selected.fileDataList, sort);
    } else if (selected.fileno) {
        trtr_db.getListByIndex('fileno', selected.fileno, toMapData);
    }

}







/*
var fileset = [];
fileset['ZENKE'] = [];
fileset['ZENKW'] = [417, 418, 419];
fileset['ZENYN'] = [];
fileset['ZENYS'] = [466, 467, 468, 469];
fileset['SHOPS'] = [];
fileset['TELS'] = [301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335];
fileset['KWS'] = [1, 2, 3, 4, 5, 6, 7, 8]; // 川崎区
fileset['SWA'] = [9, 10]; // 幸区
fileset['NKH'] = [11, 12]; // 中原区
fileset['TKT'] = [13]; // 高津区
fileset['MYM'] = [14]; // 宮前区
fileset['TAM'] = [15, 417, 418, 419]; // 多摩区
fileset['ASO'] = [16]; // 麻生区
fileset['TRM'] = [17, 18, 85]; // 鶴見区
fileset['KHK'] = [19, 20, 86]; // 港北区
fileset['KNG'] = [25, 26, 27]; // 神奈川区
fileset['TDK'] = [21, 22]; // 都筑区
fileset['MDR'] = [28]; // 緑区
fileset['AOB'] = [23, 24]; // 青葉区
fileset['ASH'] = [33]; // 旭区
fileset['MNM1'] = [40, 41, 42, 43, 44, 81, 84]; // 南区（東部）
fileset['MNM2'] = [45]; // 南区（西部）
fileset['NAK1'] = [34, 35, 36, 37, 38, 39, 80, 82]; // 中区（北西部）
fileset['NAK2'] = [46, 47]; // 中区（南東部）
fileset['NIS'] = [29, 30, 83]; // 西区
fileset['HDG'] = [31, 466, 467, 468, 469]; // 保土ケ谷区
fileset['TTK'] = [32]; // 戸塚区
*/



var zoomAbs = function (map, lat, lng, z) {
    map.setZoom(z);
    map.setCenter({ lat: lat, lng: lng });
}
var zoomRel = function (map, lat, lng, z) {
    map.setZoom(map.getZoom() + z);
    map.setCenter({ lat: lat, lng: lng });
}

var setIcon = function (text, color, textcolor) {
    //    return 'http://chart.apis.google.com/chart?chst=d_map_pin_letter&chld=' + text + '|' + color + '|' + textcolor;
    //return 'http://chart.apis.google.com/chart?chst=d_map_spin&chld=2||' + color + '|45|_|' + text;
    return 'https://chart.googleapis.com/chart?chst=d_map_spin&chld=2%7C0%7C' + color + '%7C45%7C_%7C' + text;
}
var images = {
    ALL_PERSONAL: {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: "#f60",
        fillOpacity: 0.8,
        scale: 5,
        size: 10,
        strokeColor: "#fff",
        strokeOpacity: 1,
        strokeWeight: 0
    },
    ALL: {
        //url: mapObj.setIcon(place.serial, icons[place.class][0], icons[place.class][1]),
        scaledSize: new google.maps.Size(19, 33)
    },
    ALL_FUNC: function (idata) {
        if (!icons[idata.class]) return images.ALL_PERSONAL;
        images.ALL.url = setIcon(idata.serial, icons[idata.class][0], icons[idata.class][1]);
        return images.ALL;
    },
    default: {
        url: null,
        scaledSize: new google.maps.Size(19, 33)
    },
    default_func: function (idata, text) {
        if (!icons[idata.class]) return images.ALL_PERSONAL;
        images.default.url = setIcon(text || idata.serial, icons[idata.class][0], icons[idata.class][1]);
        return images.default;
    },
    MOVED: {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: "#f0f",
        fillOpacity: 0.3,
        scale: 5,
        size: 10,
        strokeColor: "#fff",
        strokeOpacity: 1,
        strokeWeight: 0
    },
    CLASS_MOVED: ['返却済', '外国語', '調査済', '移動処理']
}

var appender = {
    array: null,
    set: function (array) {
        this.array = array;
        return this;
    },
    get: function () {
        return this.array;
    },
    append: function (label, start, end) {
        if (start) {
            for (end = end || start; start <= end; start++) {
                this.array.push({ fileno: start, label: label });
            }
        } else {
            this.array.push({ label: label });
        }
        return this;
    }
}

// 郵便番号から住所検索（から住所取得）
var zipToAddress = function (zipcode, formObj) {
    zipcode = zipcode.replace(/\-/g, '');
    zipcodeConn.reqData('addressData', parseInt(zipcode + '00')).request(function (cdata) {
        if (cdata.addressData) {
            //formObj.get('phonetic_town').target.value = cdata.addressData.town_furi;
            formObj.get('phonetic_town').target.value = kanaConverter.convertKanaToOneByte(cdata.addressData.town_furi);
        }
    });
}

var toHan = function (str) {
    if (str.match(/[^0-9a-zA-Z]/)) {
        str = str.replace(/[^０-９]/g, '').replace(/[０-９]/g, function (s) {
            return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
        });
        return str;
    }
    return str;
}

var trtr_fields = {
    _id: {label: '#id', class: 'is-disabled', disabled: true},
    fileno: {label: '区域番号'},
    serial: {label: '#serial'},
    notice: {label: '備考（強調表示項目）'},
    class: {label: '区域種別', type: 'select', options: trtrClass},
    supplier: {label: '情報元', type: 'search', options: supplier},
    congregation: {label: '該当日本語会衆', type: 'search', options: congregation},
    lastvisit: {label: '最終訪問日'},
    zipcode: {label: '郵便番号', address_component_key: 'postal_code', event:{change: function(e, edata, tmplElem, tmplScope) {
        var formObj = tmplScope.mapScope.data.formObj;
        var zipcode = e.target.value || '';
        zipToAddress(zipcode, formObj);
    }}},
    prefecture: {label: '都道府県', rule: {isNullAble : false}, address_component_key: 'administrative_area_level_1'},
    cityward: {label: '市区名', rule: {isNullAble : false}, address_component_key: 'locality'},
    town: {label: '町名', rule: {isNullAble : false}, address_component_key: 'sublocality_level_1'},
    phonetic_town: {label: '町名フリガナ'},
    chome: {label: '丁目'},
    banchi: {label: '番地', address_component_key: 'sublocality'},
    gou: {label: '号'},
    address2: {label: '住所2', address_component_key: 'premise'},
    name: {label: '名前'},
    tel: {label: '電話番号'},
    link: {label: 'WEBページ'},
    description: {label: '備考'},
    lat: {label: '緯度', class: 'is-disabled'},
    lng: {label: '経度', class: 'is-disabled'},
    map: {custom: function(tmplData, values, data, tmplScope) {
        var fieldKeys = Array.prototype.filter.call(Object.keys(trtr_fields), function(key) {
            return trtr_fields[key].address_component_key;
        });
        var addressParser = function(address, formObj) {
            var locality = new Array();
            var sublocality = new Array();
            address.address_components.forEach(function(addr) {
                if (addr.types.includes('locality')) {
                    if (addr.types.includes('ward')) {
                        locality[1] = addr.long_name;
                    } else {
                        locality[0] = addr.long_name;
                    }
                } else if (addr.types.includes('sublocality_level_3') || addr.types.includes('sublocality_level_4') || addr.types.includes('sublocality_level_5')) {
                    sublocality.push(toHan(addr.long_name));
                } else if (addr.types.includes('sublocality_level_2')) {
                  formObj.get('chome').target.value = toHan(addr.long_name);
                }
            });
            fieldKeys.forEach(function(fieldKey) {
                formObj.get(fieldKey).target.value = null;
                address.address_components.forEach(function(addr) {
                    if (addr.types.includes(trtr_fields[fieldKey].address_component_key)) {
                        formObj.get(fieldKey).target.value = addr.long_name;
                    }
                });
            });
            formObj.get('cityward').target.value = locality.join('');
            sublocality.reverse();
            formObj.get('banchi').target.value = sublocality[0] || '';
            formObj.get('gou').target.value = (sublocality[1] || '') + (sublocality[2] ? "-" + sublocality[2] : "");
        }
        var mapScope = null;
        return mapScope = tmplScope.mapScope = bridge.tmpl('google-map-basic')({
            height: '300px',
            marker: {lat: parseFloat(values.lat), lng: parseFloat(values.lng), draggable: true, event: {dragend: function(e) {
                data.formObj.get('lat').target.value = e.latLng.lat();
                data.formObj.get('lng').target.value = e.latLng.lng();
            }}},
            footer: [bridge.tmpl('google-map-geocoding-button')({
                label: 'Geocoding', icon: 'map-marker', typeClass: 'info',
                map: function (eData) {
                    return mapScope.map;
                },
                address: function(eData) {
                    data.formObj.flash();
                    var address = data.formObj.values;
                    return address.prefecture + address.cityward + address.town
                    + [address.chome, address.banchi, address.gou].filter(Boolean).join('-') + ' ' + address.address2
                },
                marker: function(eData) {
                    return mapScope.marker;
                },
                callback: function(latLang, marker) {
                    data.formObj.get('lat').target.value = latLang.lat();
                    data.formObj.get('lng').target.value = latLang.lng();
                    //this.tmplScope.parentScope.marker = marker;
                }
            }), bridge.tmpl('google-map-reverse-geocoding-button')({label: 'reverse', icon: 'picture', typeClass: 'info', selectButton: {class: 'btn-block'},
                latLng: function(eData) {
                    return mapScope.marker.getPosition();
                },
                addressSelectEvent: function(e, eData, address, dialog) {
                    addressParser(address, data.formObj);
                    zipToAddress(data.formObj.get('zipcode').target.value, data.formObj);
                    //this.tmplScope.parentScope.this.remove();
                    dialog.remove();
                }
            })]
        });
    }},

    renderMessage: function (strArray) {
        this.target.insertAdjacentHTML('afterend', '<span>' + strArray.join('<br/>') + '</span>');
        this.target.parentElement.classList.add('has-error');
    },
    clearError: function (strArray) {
        var desc = this.target.parentElement.querySelector('span');
        if (desc) desc.remove();
        this.target.parentElement.classList.remove('has-error');
    }
}

var trtr_visit_fields = {
    _id: { label: 'id', type: "hidden", disabled: true },
    trtr_id: { label: 'trtr_id', type: "hidden", disabled: true },
    visit_result: {
        tmpl: function (selected) {
            return bridge.tmpl('bs-FieldButtonGroups')(selected);
        }, label: '訪問結果', type: 'radio', inline: true, options: ['○', '×'], rule: { isNullAble: false }
    },
    visit_visiter: { label: '訪問者', type: "text" },
    visit_memo: { label: 'メモ', type: "textarea", placeholder: 'Option.' },
    visit_date: {
        label: '訪問日', type: "text", disabled: true, event: {
            load: function (target) {
                var $newElement = $('<div>');
                var $target = $(target).after($newElement);
                setTimeout(function () {
                    var $dp = $newElement.datetimepicker({
                        format: 'YYYY-MM-DD HH:mm:00',
                        inline: true,
                        sideBySide: true
                    }).data("DateTimePicker");
                    $newElement.on('dp.change', function (e) {
                        target.value = $dp.date().format("YYYY-MM-DD HH:mm:00");
                    });
                    $dp.date(target.value || new Date());
                }, 100);
            }
        }
    }
}

var trtr_data_fields = {
    "id":"#id",
    "fileno":"区域番号",
    "serial":"#serial",
    "notice":"備考（強調表示項目）",
    "lastvisit":"最終訪問日",
    "class":"区域種別",
    "lat":"緯度",
    "lng":"経度",
    "supplier":"情報元",
    "congregation":"該当日本語会衆",
    "zipcode":"郵便番号",
    "prefecture":"都道府県",
    "cityward":"市区名",
    "town":"町名",
    "chome":"丁目",
    "banchi":"番地",
    "gou":"号",
    "address2":"住所2",
    "name":"名前",
    "tel":"電話番号",
    "description":"備考",
    "link":"WEBページ",
    "phonetic_town":"町名フリガナ"
}
