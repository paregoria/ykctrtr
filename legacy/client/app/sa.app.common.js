var weekFormat = ['日', '月', '火', '水', '木', '金', '土'];
var comp = null;
var with_log = true;
var debug = false;
if (window.location.port) {
	debug = true;
}
bridge.ConnectorSettings.beforeRequestFunc = function(conn, option) {
	if (comp && comp.statusBar) {
		comp.statusBar.element.style.backgroundColor = "#B3D6F2";
	}
}
bridge.ConnectorSettings.completeFunc = function(data, textStatus, response, url, option) {
	//if (with_log) console.log(data);
	//if (with_log) console.trace(data)
	//if (with_log) console.debug(data)
	if (with_log) {
		console.groupCollapsed('Connector trace result');
		console.log('option', option);
		console.log('body', option.body);
		console.log('result', data);
		console.trace('trace'); // trace to hide in group
		console.groupEnd();
	}

	if (comp && comp.statusBar) {
		updateLog(Object.keys(data).map(function(key) {
			return key + ': ' + (data[key].length ? data[key].length : data[key]);
		}).join(', '));
		comp.statusBar.element.style.backgroundColor = "#f4f4f4";
	}
}
bridge.ConnectorSettings.hasError = function(result) {
	if (result.error) {
		if (result.error == 'no_session') {
			window.location.href = '/app'
		}
		alert(result.error);
		return true;
	}
}
var appStatus = {};
var updateStatus = function(key, value) {
	appStatus[key] = value;
	if (comp && comp.statusBar) {
		comp.statusBar.status(Object.keys(appStatus).map(function(key) {
			return key + ': ' + appStatus[key]
		}).join(', '));
	}
}
var clearStatus = function(key) {
	delete appStatus[key];
	if (comp && comp.statusBar) {
		comp.statusBar.status(Object.keys(appStatus).map(function(key) {
			return key + ': ' + appStatus[key]
		}).join(', '));
	}
}
var updateLog = function(str) {
	if (comp && comp.statusBar) {
		comp.statusBar.log(str);
	}
}

// validation メッセージ設定
bridge.form.renderMessage = function(strArray) {
	var target = this.target;
	if (Array.isArray(target)) target = target[0].parentElement;
	target.insertAdjacentHTML('afterend', '<span class="mdl-textfield__error">' + strArray.join('<br/>') + '</span>');
	target.parentElement.classList.add('is-invalid');
};
bridge.form.clearError = function(strArray) {
	var target = this.target;
	if (Array.isArray(target)) target = target[0].parentElement;
	var desc = target.parentElement.querySelector('span.mdl-textfield__error');
	if (desc) desc.remove();
	target.parentElement.classList.remove('is-invalid');
};


var presetKeyArray = ['category', 'lang', 'status', 'status_visit', 'status_reson'];

//bridge.idName = '_id';
var bridge_uri = "/bridge";
var conn = {
	common: new bridge.Connector({
		url: bridge_uri
	}),
	zipcode: new bridge.Connector({
		url: bridge_uri,
		dataName: 'zipcode'
	}),
	trtr: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr'
	}),
	trtrRequest: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_request'
	}),
	trtrVisit: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_visit'
	}),
	trtrSetting: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_setting'
	}),
	trtrSettingBackup: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_setting_backup'
	}),
	loginUser: new bridge.Connector({
		url: bridge_uri,
		dataName: 'login_user'
	}),
	appSetting: new bridge.Connector({
		url: bridge_uri,
		dataName: "app_setting"
	}),
	trtrFilenoStatus: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_fileno_status'
	}),
	trtrQueryConsole: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_query_console'
	}),
	trtrBatchManagerDataTool: new bridge.Connector({
		url: bridge_uri,
		dataName: 'trtr_batch_manager_data_tool'
	}),
	overlayObject: new bridge.Connector({
		url: bridge_uri,
		dataName: 'overlay_object'
	}),
	board: new bridge.Connector({
		url: bridge_uri,
		dataName: 'board'
	}),
  N03_14: new bridge.Connector({
  	url: bridge_uri,
  	dataName: 'N03_14'
  }),
  JGD2000: new bridge.Connector({
  	url: bridge_uri,
  	dataName: 'JGD2000'
  }),
}
var resetSetting = function(connector, callback) {
	var storage = sessionStorage;
	var storageKey = 'app.cache.db.' + connector.dataName;
	sessionStorage.removeItem(storageKey);
	cachedSetting(connector, callback);
}
var cachedSetting = function(connector, callback) {
	// delete app.setting.trtr_setting
	var storage = sessionStorage                                                                       ;
	var storageKey = 'app.cache.db.' + connector.dataName;
	var cachedData = storage[storageKey];
	if (cachedData) {
		if (callback) callback(JSON.parse(cachedData));
	}
	else {
		conn.trtrSetting.reset()
			.reqList('reqList', {})
			.request(function(result, textStatus, jqXHR) {
				if (result.error) {
					//log(result.error);
					console.log(result.error);
					return;
				}
				var repData = result.reqList || [];
				storage.setItem(storageKey, JSON.stringify(repData));
				if (callback) callback(repData);
			});
	}
}

var wst = bridge.data.ls;
var userSession = null;
var loginChecker = function(success, fail) {
	conn.common.reset().reqExecMethod('loginChecker', 'loginChecker').request(function(data) {
		var session = data.loginChecker;
		if (session && session['_id']) {
			userSession = session;
			localStorage.setItem('loginChecker', JSON.stringify(session));
			if (success) success(session);
		}
		else {
			if (fail) fail(session);
		}
	});
};

var logout = function() {
	conn.common.reqExecMethod('reqExecLogout', 'logout').request(function(data) {
		localStorage.removeItem('loginChecker');
		location.reload();
	});
};

var zipToAddress = function(zipcode, cityward, updateFunc) {
	//zipcode = zipcode.replace(/\-/g, '');
	conn.zipcode.reqList('addressData', {
		zip: zipcode,
		city_name: cityward
	}).request(function(cdata) {
		if (cdata.addressData) {
			//formObj.get('phonetic_town').target.value = addressData.town_furi;
			updateFunc('zipcode', 'phonetic_town', cdata.addressData[0].town_furi);
		}
	});
}

var toHan = function(str) {
	if (str.match(/[^0-9a-zA-Z\-]/)) {
		str = str.replace(/[^０-９−]/g, '').replace(/−/g, '-').replace(/[０-９]/g, function(s) {
			return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
		});
		return str;
	}
	return str;
}

var addressParser = function(address, updateFunc) {
	console.log(address);
	var locality = new Array();
	var sublocality = new Array();

	['prefecture', 'cityward', 'town', 'phonetic_town', 'chome', 'banchi', 'gou', 'address2'].forEach(function(fieldKey) {
		//if (inputField[fieldKey]) inputField[fieldKey].input.value = '';
		updateFunc('clear', fieldKey, '');
	});

	var findValue = function(address_component_key, isArray) {
		var target = address.address_components[isArray ? 'filter' : 'find'](function(addr) {
			return addr.types.includes(address_component_key);
		});
		return isArray ? target : target ? target.long_name : '';
	}

	updateFunc('update', 'zipcode', findValue('postal_code'));
	updateFunc('update', 'prefecture', findValue('administrative_area_level_1'));
	updateFunc('update', 'cityward', findValue('locality') + findValue('sublocality_level_1'));
	updateFunc('update', 'town', findValue('sublocality_level_2'));
	updateFunc('update', 'chome', toHan(findValue('sublocality_level_3')));
	updateFunc('update', 'banchi', toHan(findValue('sublocality_level_4')));

	var premise = findValue('premise', true);
	var point_of_interest = findValue('point_of_interest').long_name;
	if (point_of_interest) {
		updateFunc('update', 'gou', toHan(premise[0].long_name));
		updateFunc('update', 'address2', point_of_interest);
	}
	else if (premise.length > 1) {
		updateFunc('update', 'gou', toHan(premise[1].long_name));
		updateFunc('update', 'address2', premise[0].long_name);
	}
	else if (premise.length == 1) {
		var value = premise[0].long_name;
		var hanValue = toHan(value);
		if (hanValue) {
			updateFunc('update', 'gou', hanValue);
		}
		else {
			updateFunc('update', 'address2', value);
		}
	}
}

var toAddressCompact = function(item) {
	//var address = item.town + '（' + item.phonetic_town +  '） '
	var address = item.town + ' [ ' + item.phonetic_town + ' ] ' + [item.chome, item.banchi, item.gou].filter(Boolean).join('-')
		+ ' ' + item.address2;
	return address;
}

var toAddressFull = function(item) {
	//var address = item.cityward + item.town + '（' + item.phonetic_town +  '） '
	var address = item.cityward + item.town + ' [ ' + item.phonetic_town + ' ] ' + [item.chome, item.banchi, item.gou].filter(Boolean).join('-')
		+ ' ' + item.address2 + ' ' + item.name;
	return address;
}

var toAddressNoName = function(item) {
	//var address = item.cityward + item.town + '（' + item.phonetic_town +  '） '
	var address = item.cityward + item.town + ' [ ' + item.phonetic_town + ' ] ' + [item.chome, item.banchi, item.gou].filter(Boolean).join('-')
		+ ' ' + item.address2
	return address;
}

var toAddressNoAddress2 = function(item) {
	//var address = item.cityward + item.town + '（' + item.phonetic_town +  '） '
	var address = item.cityward + item.town + ' [ ' + item.phonetic_town + ' ] ' + [item.chome, item.banchi, item.gou].filter(Boolean).join('-');
	return address;
}

var auth = function(tableKey, _update, rank) {
	return ((userSession._auth && userSession._auth[tableKey] && parseInt(userSession._auth[tableKey]._write || 0) >= (rank || 10)) || (_update && _update.first_update_user === userSession._id));
}

var isAdmin = function(tableKey) {
	return (userSession._auth && userSession._auth[tableKey] && parseInt(userSession._auth[tableKey]._write || 0) > 9);
}

var selectLabel = function(trtrData, key) {
	var model = trtrModel.trtr_preset.map[key];
	if (!model) {
		return trtrData[key];
	}
	var item = model.map[trtrData[key]];
	return item ? item.label : trtrData[key];
}
var selectColor = function(trtrData, key) {
	var item = trtrModel.trtr_preset.map[key].map[trtrData[key]];
	return item ? item.color : '';
}
var selectIconColor = function(trtrData) {
	var color = null;
	try {
		var lang = trtrModel.trtr_preset.map.lang.map[trtrData.lang]; //未確認
		var status = trtrModel.trtr_preset.map.status.map[trtrData.status];
		if (status.value == 'visit') {
			var categoryColor = lang && lang.value == 'unidentified' ? lang.color : trtrModel.trtr_preset.map.category.map[trtrData.category].color;
			var visitStatusColor = trtrModel.trtr_preset.map.status_visit.map[trtrData.status_visit].color;
			color = (visitStatusColor || categoryColor);
		}
		else {
			color = status.color;
		}
	}
	catch (e) {
		console.log(trtrData, e);
		color = '#C6FF00';
	}
	return color;
}

var selectLangColor = function(trtrData) {
	return trtrModel.trtr_preset.map.lang.map[trtrData.lang || 'undefined'].color;
}
var selectCategoryColor = function(trtrData) {
	try {
		return trtrModel.trtr_preset.map.category.map[trtrData.category].color;
	}
	catch (e) {
		console.log(e);
		console.log(trtrData.category, trtrData.uid);
	}
}
var selectStatusColor = function(trtrData) {
	var color = null;
	try {
		var status = trtrModel.trtr_preset.map.status.map[trtrData.status];
		if (status.value == 'visit') {
			color = trtrModel.trtr_preset.map.status_visit.map[trtrData.status_visit].color;
		}
		else {
			color = status.color;
		}
	}
	catch (e) {
		console.log(trtrData, e);
		color = '#C6FF00';
	}
	return color;
}
var filenoColorData = {};
var randomColor = function(trtrData) {
	var filenoColor = filenoColorData[trtrData.fileno];
	if (!filenoColor) {
		filenoColor = ('00000' + (Math.random() * (1 << 24) | 0).toString(16)).slice(-6);
		filenoColorData[trtrData.fileno] = filenoColor;
	}
	return filenoColor;
}
var colorHash = new ColorHash();
var selectFilenoColor = function(trtrData, alpha) {
	var fileno = trtrData.fileno || trtrData;
	var filenoColor = filenoColorData[fileno];
	if (!filenoColor) {
		//var hash = hashCode(fileno); // fileno.split('').reverse().join('')
		var hash = CybozuLabs.MD5.calc(fileno);
		filenoColor = filenoColorData[fileno] = colorHash.rgb(hash);
		// console.log(fileno, hash, rgb)
	}
	return "rgba(" + filenoColor[0] + ", " + filenoColor[1] + ", " + filenoColor[2] + ", " + (alpha || 1) + ")";
}
var selectAfterFilenoColor = function(trtrData, alpha) {
	var fileno = trtrData.afterFileno || trtrData.fileno || trtrData;
	//console.log(trtrData.afterFileno, trtrData.fileno)
	var filenoColor = filenoColorData[fileno];
	if (!filenoColor) {
		//var hash = hashCode(fileno); // fileno.split('').reverse().join('')
		var hash = CybozuLabs.MD5.calc(fileno);
		var rgb = colorHash.rgb(hash);
		filenoColor = filenoColorData[fileno] = "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", " + (alpha || 1) + ")";
		// console.log(fileno, hash, rgb)
	}
	return filenoColor;
}

var iconCache = {};
var selectIcon = function(fill1, fill2, iconWidth, iconHeight) {
	//return {url: 'https://chart.googleapis.com/chart?chst=d_map_spin&chld=2%7C0%7C' + color + '%7C45%7C_%7C' + trtrData.serial};
	//return {url: 'https://chart.googleapis.com/chart?chst=d_map_spin&chld=2|0|' + selectIconColor(trtrData).replace('#', '') + '|45|_|' +  trtrData.serial};
	/*
  return {
  	// anchor: {x: 0,　y: 10},
		fillColor: selectCategoryColor(trtrData),
		fillOpacity: 1,
		labelOrigin: {x: 50,　y: 32}, //new google.maps.Point(9, 8)
		//path: 'M50,7.58c-16.01,0-28.99,12.98-28.99,28.99C21.01,61.8,50,70.83,50,95.83c0-25,28.99-35.35,28.99-59.26   C78.99,20.56,66.01,7.58,50,7.58z M44.38,29.82c-0.33,2.95-2.49,3.83-2.49,3.83s-0.58,2.15,0,2.58c0.58,0.42,0.02,16.39,0.02,16.39   s-0.47,0.47,0,1.11c0.48,0.64,0.01,4.579,0.01,4.579s-0.35,0.641-1.37,0.681c-1.02,0.029-1.74-0.69-1.74-0.69s-0.58-4.359,0-4.79   c0.59-0.42,0-1.06,0-1.06s-0.55-15.84,0-16.18c0.55-0.34,0-2.68,0-2.68s-3.18-0.65-2.98-4.11c0.1-1.77,2.44-6.51,4.64-6.31   C42.56,23.35,44.53,28.39,44.38,29.82z M55.77,23.41c0,3.69-3.449,4.28-3.449,4.28l0.029,21.1c0,0-0.439,0.48,0,1.03   c0.44,0.54,0,4.541,0,4.541s-0.47,0.479-1.43,0.489c-0.97,0-1.67-0.479-1.67-0.479s-0.35-3.95,0-4.49c0.34-0.55,0-0.99,0-0.99   V27.63c0,0-3.47,0.06-3.47-4.47c0-4.85,0-6.71,0-6.71s-0.1-0.48,0.98-0.48c1.07,0,1.07,0.48,1.07,0.48v6.63   c0,0,0.19,0.36,0.98,0.36c0.78,0,1-0.36,1-0.36l0.01-6.6c0,0-0.02-0.48,1.041-0.47c1.06,0,1.06,0.48,1.06,0.48l0.01,6.59   c0,0,0.2,0.36,0.98,0.36c0.79,0,0.91-0.36,0.91-0.36v-6.59c0,0,0.239-0.49,0.96-0.49c0.72,0,0.989,0.49,0.989,0.49   C55.77,21.64,55.77,21.64,55.77,23.41z M61.83,53.56c0.6,0.601,0,4.44,0,4.44s-0.34,0.69-1.07,0.69   c-0.72,0.01-1.37-0.671-1.37-0.671s-0.59-3.899-0.01-4.42c0.57-0.51,0-0.81,0-0.81l-0.09-29.77c4.46,5.07,4.05,15.49,4.29,17.02   l-1.75,2.52v10.23C61.83,52.79,61.24,52.96,61.83,53.56z',
		//path: 'M50,7.58c-16.01,0-28.99,11.48-28.99,28.99C21.01,61,50,70.83,50,95.83c0-25,28.99-35.35,28.99-59.26   C78.99,20.56,66.01,7.58,50,7.58z M68.68,33.3c-0.09,1.16-1.37,2.93-3.09,2.93c-0.29,0-0.439-0.05-0.85,1.17   c0,0-0.061,14.22-0.061,15.21c0,0.989-0.739,1.54-1.6,1.54c-5.21,0.01-21.29,0.04-26.3,0.05c-0.85,0-1.49-0.66-1.49-1.59   c0-0.94-0.02-15.21-0.02-15.21c-0.41-1.22-0.57-1.18-0.86-1.18c-1.72,0-3.01-1.76-3.1-2.92l-0.04-0.55h0.04c0,0-0.01-0.08,0-0.13   c0.04-0.11,0.12-0.19,0.21-0.26l4.22-10.91c0.07-0.21,0.26-0.35,0.47-0.35h27.58c0.21,0,0.4,0.14,0.47,0.34l4.28,10.96   c0.06,0.05,0.11,0.11,0.14,0.19c0.021,0.06,0.011,0.16,0.011,0.16h0.04L68.68,33.3z M60.35,36.23c-1.13,0-2.01-0.76-2.54-1.61   c-0.54,0.85-1.47,1.61-2.6,1.61c-1.14,0-2.07-0.76-2.6-1.61c-0.54,0.85-1.471,1.61-2.61,1.61c-1.13,0-2.06-0.76-2.6-1.61   c-0.53,0.85-1.46,1.61-2.59,1.61s-2.05-0.76-2.59-1.61c-0.53,0.85-1.44,1.61-2.57,1.61c-1,0-1.93-0.59-2.34-1.31v10.11h25.38V34.92   C62.28,35.64,61.35,36.23,60.35,36.23z M62.47,32.75l-3.08-10.84H56.44l1.85,10.84H62.47z M51.36,21.91H48.53l-0.61,10.84h4.03   L51.36,21.91z M43.58,21.91h-2.97l-3.05,10.84h4.13L43.58,21.91z',

		// path: 'M48.9833,19.8616c-0.17-8.27-6.84-15.18-15.1-15.63c-9.23-0.49-16.87,6.85-16.87,15.97c0,3.62,1.2,6.96,3.23,9.64   c8.48,11.21,9.62,18.13,12.23,24.82c-1.73,0.25-3.0599,1.74-3.0599,3.54c0,1.98,1.6099,3.59,3.59,3.59c1.98,0,3.58-1.61,3.58-3.59   c0-1.81-1.34-3.31-3.09-3.54c2.3099-6.16,4.8099-15.61,11.9401-24.4C47.7233,27.4316,49.0632,23.8016,48.9833,19.8616z',
		//path: 'M8.22,12.28c1.611,1.633,3.278,3.321,3.278,8.22c0,0.276,0.224,0.5,0.5,0.5s0.5-0.224,0.5-0.5   c0-4.899,1.667-6.587,3.278-8.22c1.217-1.232,2.474-2.506,2.676-5.031c0.028-0.246,0.046-0.495,0.046-0.749   c0-3.584-2.916-6.5-6.5-6.5s-6.5,2.916-6.5,6.5c0,0.253,0.018,0.502,0.045,0.731C5.746,9.774,7.003,11.048,8.22,12.28z M11.998,4 ',
	//path: 'M69,38.5c0-10.5-8.5-19-19-19s-19,8.5-19,19c0,4.8,1.8,9.1,4.7,12.4h0c0,0,0.1,0.1,0.2,0.2c0.4,0.5,0.8,0.9,1.3,1.3  c3.4,3.7,11.8,14,12.9,28c1.1-14,9.5-24.3,12.9-28c0.5-0.4,0.9-0.9,1.3-1.3c0.1-0.1,0.2-0.2,0.2-0.2h0C67.2,47.6,69,43.3,69,38.5z',
		//path: 'M12.001,0c-3.584,0-6.5,2.916-6.5,6.5c0,0.253,0.018,0.502,0.044,0.73c0.196,2.458,1.348,4.218,2.566,6.082   C9.7,15.741,11.5,18.494,11.5,23.5c0,0.276,0.224,0.5,0.5,0.5s0.5-0.224,0.5-0.5c0-5.005,1.8-7.758,3.389-10.188   c1.219-1.864,2.37-3.624,2.564-6.064c0.029-0.246,0.046-0.495,0.046-0.749C18.501,2.916,15.585,0,12.001,0z M12.001,9',
		path: 'M50,11c13.5,0,22,11.3,22,21.5s-4.2,14.4-10.8,24.2C54,67.2,51.1,89,51.1,89H50h0h-1.1c0,0-2.9-21.8-10-32.4   c-6.6-9.8-10.8-14.1-10.8-24.2S36.5,11,50,11',
		//path: 'M53.345,9.155c-12.207-12.207-31.982-12.207-44.189,0c-12.207,12.201-12.207,31.995,0,44.189    c0,0,22.083,21.655,22.083,46.655c0-25,22.106-46.655,22.106-46.655C65.552,41.15,65.552,21.356,53.345,9.155z M31.238,43.769',
		//path: 'M53.345,9.155c-12.207-12.207-31.982-12.207-44.189,0c-12.207,12.201-12.207,31.995,0,44.189    c0,0,22.083,21.655,22.083,46.655c0-25,22.106-46.655,22.106-46.655C65.552,41.15,65.552,21.356,53.345,9.155z M31.238,43.769    c-6.897,0-12.488-5.591-12.488-12.5s5.591-12.5,12.488-12.5c6.921,0,12.512,5.591,12.512,12.5S38.159,43.769,31.238,43.769z',
		//path: 'M31.238,12.5c5.017,0,9.729,1.953,13.269,5.499C48.047,21.533,50,26.245,50,31.25  s-1.953,9.717-5.408,13.165c-0.524,0.519-6.994,6.952-13.354,17.005c-6.312-10.034-12.757-16.443-13.245-16.919  c-3.54-3.534-5.493-8.246-5.493-13.251s1.953-9.717,5.493-13.257S26.142,12.5,31.238,12.5 M31.238,0  C23.254,0,15.259,3.052,9.155,9.155c-12.207,12.201-12.207,31.988,0,44.189c0,0,22.083,21.655,22.083,46.655  c0-25,22.106-46.655,22.106-46.655c12.207-12.201,12.207-31.988,0-44.189C47.241,3.052,39.246,0,31.238,0L31.238,0z M37.5,31.25c0,3.455-2.795,6.25-6.262,6.25C27.691,37.5,25,34.705,25,31.25S27.691,25,31.238,25  C34.705,25,37.5,27.795,37.5,31.25z',
		// rotation: '',
		scale: 0.4,
		strokeColor: selectStatusColor(trtrData),
		strokeOpacity: 1,
		strokeWeight: 1
  }
  */

	var marker = iconCache[fill1 + fill2];
	if (!marker) {
		marker = tmpl.google.mapmarker({
			svg: {
				x: '0px',
				y: '0px',
				width: '56px',
				height: '97px',
				viewBox: '22 3 56 97'
			},
			children: {
				path: [{
					d: 'M49.324,4.814c-14.332,0-25.954,11.622-25.954,25.954c0,5.836,1.929,11.223,5.174,15.556    c0.011,0.006,0.016,0.017,0.016,0.022c0.617,0.907,20.496,30.058,20.763,49.422c0.268-19.364,20.146-48.515,20.764-49.422    c0.011-0.016,0.016-0.022,0.016-0.022c3.247-4.333,5.174-9.72,5.174-15.556C75.277,16.437,63.657,4.814,49.324,4.814z',
					fill: fill1,
					'fill-opacity': 1,
					stroke: 'black',
					'stroke-width': 2
				}, {
					d: 'M49.324,18.474c6.486,0,11.748,5.262,11.748,11.748c0,6.486-5.262,11.748-11.748,11.748s-11.747-5.262-11.747-11.748     C37.577,23.736,42.838,18.474,49.324,18.474z',
					fill: fill2,
					'fill-opacity': 1,
					stroke: 'black',
					'stroke-width': 1
				}, ],
			}
		}).base64();
		iconCache[fill1 + fill2] = marker;
	}
	return {
		//anchor: '',
		//labelOrigin: '',
		//origin: '',
		scaledSize: new google.maps.Size(iconWidth, iconHeight),
		//size: '',
		url: marker
	}
}


/*
var djb2 = function djb2(str){
  var hash = 5381;
  for (var i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i); // hash * 33 + c
  }
  return hash;
}
var filenoColor = function(trtrData, alpha) {
	var filenoColor = filenoColorData[trtrData.fileno];
	if (!filenoColor) {
		//var hash = djb2(trtrData.fileno.split('').reverse().join(''));
		var hash = CybozuLabs.MD5.calc(trtrData.fileno);
	  var r = (hash & 0xFF0000) >> 16;
	  var g = (hash & 0x00FF00) >> 8;
	  var b = hash & 0x0000FF;
	  filenoColor = filenoColorData[trtrData.fileno] = "rgba(" + r + ", " + g + ", " + b + ", " + (alpha || 1) + ")";
	  //colorArray[trtrData.fileno] = "#" + ("0" + r.toString(16)).substr(-2) + ("0" + g.toString(16)).substr(-2) + ("0" + b.toString(16)).substr(-2);
	  console.log(trtrData.fileno, hash, trtrData.fileno.split('').reverse().join(''), hash, filenoColor)
	}
	return filenoColor;
}
*/


// https://stackoverflow.com/questions/24413766/how-to-use-svg-markers-in-google-maps-api-v3
var selectMarkerLabel = function(labelText, labelColor) {
	return {
		/*
		label: {
			color: filenoColor(trtrData, 0.6),
			//fontFamily: '',
			fontSize: '11px',
			//fontWeight: '',
			text: labelText
		},
		*/
		labelContent: labelText, // || trtrData.serial,
		labelAnchor: new google.maps.Point(0, -8),
		labelClass: "marker-label display_tune",
		labelStyle: {
			'background': labelColor,
			visibility: labelText ? 'initial' : 'hidden',
			transform: 'translate(-50%,-50%)',
			'margin-left': '10px'
		}
	}
}

var custom_func = {
	indexValue: function(value, option) {
		return option[value];
	},
	tmpl: function(value, tmpl, values) {
		return bridge.tmpl(tmpl)({
			tmplValues: values
		});
	},
	toDate: function(value) {
		if (!value) return value;
		return new Date(value.replace(/-/g, '/'));
	},
	yyyyMMddHHmm: function(value) {
		if (!value) return value;
		return value.slice(0, -3);
	},
	yyMMddHHmm: function(value) {
		if (!value) return value;
		return value.slice(2, -3);
	},
	yyyyMMdd: function(value) {
		if (!value) return value;
		return value.slice(0, -9);
	},
	yyMMdd: function(value) {
		if (!value) return value;
		return value.slice(2, -9);
	},
	HHmm: function(value) {
		if (!value) return value;
		return value.slice(11, -3);
	},
	mm: function(value) {
		if (!value) return value;
		return value.slice(14, -3);
	},
	/*
	firstUpdateDate: function(value, model, valuse) {
		return valuse._update.first_update_date;
	},
	firstUpdateName: function(value, model, valuse) {
		return valuse._update.first_update_name;
	},
	lastUpdateDate: function(value, model, valuse) {
		return valuse._update.last_update_date;
	},
	lastUpdateName: function(value, model, valuse) {
		return valuse._update.last_update_name;
	}
	*/
}

var objTools = {
	map: function(target) {
		target.map = target.list.concat(target.meta || []).reduce(function(map, obj) {
			map[obj.value || obj.key] = obj;
			return map;
		}, {});
	},
	value: function(target, name) {
		return !name ? '' : name.split('.').reduce(function(accumulator, currentValue) {
			return accumulator ? accumulator[currentValue] : null;
		}, target);
	}
}

var trtrColor = {};
var trtrModel = {};

var staticTrtrModel = function() {
	trtrModel.trtr_fileno_status_list_structures.status.options =
		Object.keys(trtrModel.fileno_status_color_code).map(function(key) {
			return {
				label: key,
				value: key
			}
		})
};

var appCommonInit = function(callback) {
	cachedSetting(conn.trtrSetting, function(settingData) {
		settingData.forEach(function(odata) {
			//stroage.setItem(odata[keyPath], JSON.stringify(odata));
			//console.log(odata);
			trtrModel[odata._id] = odata.value;
		});

		for (var key in trtrModel.custom_function) {
			var target = trtrModel.custom_function[key];
			trtrModel[key] = new Function(target.arg, target.func);
		}

		[trtrModel.trtr_preset].forEach(function(target) {
			objTools.map(target);
			target.list.forEach(function(child) {
				objTools.map(child);
			});
			if (target.meta) {
				target.meta.forEach(function(child) {
					objTools.map(child);
				});
			}
		});
		staticTrtrModel();
		if (callback) callback();
	});
}

var strFunctionConvert = function(str) {
	return new Function('return ' + '"' + str.replace(/{{([\S\s]*)}}/, '" + $1 + "') + '"')();
}

// 複数同時アップデート
var trtrBulkUpdate = function(targetIds, trtrValues, callback) {
	conn.trtr.reset().reqUpdateOperator('bulkUpdate', {
		_id: {
			$in: targetIds
		}
	}, {
		$set: trtrValues
	}).request(function(result) {
		if (callback) callback(result.bulkUpdate.$set);
	});
}

// 区域情報と変更履歴を同時に更新（trtrRequestValuesの未設定で区域情報のみ更新）
var trtrUpdate = function(trtrValues, trtrRequestValues, callback) {
	if (!callback) {
		callback = trtrRequestValues;
		trtrRequestValues = null;
	}
	conn.trtr.reset().reqSave('reqSave', trtrValues).request(function(result1) {
		//if (result1.reqSave) delete result1.reqSave.serial;
		if (!trtrRequestValues) {
			if (callback) callback(result1.reqSave);
			return;
		}
		if (result1.reqSave._id && !trtrRequestValues.trtr_id) {
			trtrRequestValues.trtr_id = result1.reqSave._id;
			trtrRequestValues.uid = result1.reqSave.uid;
		}
		conn.trtrRequest.reset().reqSave('reqSave', trtrRequestValues).request(function(result2) {
			if (callback) callback(result1.reqSave, result2.reqSave);
		});
	});
}

var trtrSave = function(trtrValues, trtrRequestValues, callback) {
	//if (!trtrValues.marked_user) trtrValues.marked_user = [];
	if (!callback) {
		callback = trtrRequestValues;
		trtrRequestValues = null;
	}
	if (trtrValues._id) {
		trtrUpdate(trtrValues, trtrRequestValues, function(trtr, trtrRequest) {
			callback(trtr, trtrRequest);
			snack('Updated.');
		});
	} else {
		conn.trtr.reset().reqAggregate('uid', [{
			"$group": {
				"_id": "",
				"max_uid": {
					"$max": "$uid"
				}
			}
		}]).request(function(result) {
			var uid = parseInt(result.uid[0].max_uid || 0) + 1;
			var insertTrtrData = Object.assign({
				uid: uid.toString()
			}, trtrValues);
			trtrUpdate(insertTrtrData, trtrRequestValues, function(trtr, trtrRequest) {
				callback(trtr, trtrRequest);
				snack('Inserted. ( UID: ' + uid + ' )', 3000);
			});
		});
	}
}
