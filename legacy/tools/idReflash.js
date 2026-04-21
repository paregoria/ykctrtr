
var fs = require('fs');

var fileString = "";
fs.readFile('./export.json', 'utf8', function(err, data) {
  if (err) throw err;

  var dicSet = {};
  var duplicationSet = {};
  var dataArray = data.split('\n');
  var json = null;
  var noIdDataArray = new Array();
  dataArray.forEach(function(line) {
//console.log(line);
    json = JSON.parse(line || "{}");

    if (json._id && json._id.match(/^[A-Z]/)) {
        //console.log(line._id);
        if (dicSet[json._id]) {
            duplicationSet[json._id] = 1;
        }
        dicSet[json._id] = 1;
    }
  });
  //console.log(duplicationSet);
  
  dataArray.forEach(function(line) {
    json = JSON.parse(line || "{}");
    if (!json._id) {
      console.log(json);
      noIdDataArray.push(json);
      return;
    };
    if (duplicationSet[json._id]) {
        json._id = json._id + '_' + ("00"+duplicationSet[json._id]++).slice(-2);
        //console.log(json._id);
        //duplicationSet[json._id] = duplicationSet[json._id] + 1;
        //console.log(duplicationSet[json._id]);
    }
    fileString += JSON.stringify(json) + '\n';
  });
  
  noIdDataArray.forEach(function(json) {
    fileString += JSON.stringify(json) + '\n';
  });
  
  fs.writeFileSync('afterExport.json', fileString, {
    encoding: 'utf8'
  });
  
});

