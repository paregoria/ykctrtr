
var loaderScriptStr = (function() {/*
</body>
<script>
if (bridge.tmplTool) {
  var importDoc = (document._currentScript || document.currentScript).ownerDocument;
  var element = bridge.tmplTool.addTmpls(importDoc.body.innerHTML);
  console.log('tmpl loaded..');
}
</script>
*/}).toString().match(/\/\*([^]*)\*\//)[1]

var headElement = {
  css: function(item) {
    return '<link rel="stylesheet" href="' + item.text + '" />';
  },
  js: function(item) {
    return '<script src="' + item.text + '"></script>';
  },
  imports: function(item) {
    return '<link rel="import" href="' + item.text + '"/>';
  },
  tmpl: function(item, template_group_id) {
    return item.text === template_group_id ? ''
              : '<link rel="import" href="/tmpls?template_group_id=' + item.text + '"/>';
  },
}

exports.templateSet = function(reqData, callback){
  var template_group_id = reqData.data.template_group_id;
  exports.methodConfig.db.database.collection('template_group').findOne({_id: template_group_id}, function (err, doc) {

    var head = (doc.imports || []).map(function(item) {
      return headElement[item.type](item, template_group_id);
    }).join('\n');

    var result = exports.methodConfig.db.database.collection('template').find(reqData.data);
    result.toArray(function (err, docs) {
      if(err) throw err;
      var templateText = docs.map(function(item) {
        return '<template id="' + item.id + '"' + (item.data_load_script ? ' data-load-script="' + item.data_load_script + '"' : '') + '>\n' + item.code + '\n</template>\n';
      }).join('');

      var responseText = head + '\n<body>\n' + templateText;

      responseText += loaderScriptStr;

      callback(responseText);
    });
  });


};

