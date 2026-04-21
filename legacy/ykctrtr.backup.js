
let bridge_config = require('./server/bridge.config');
//bridge_config.mongodbBackup.socketIo = io;
let bridge = require('./bridge-node')(bridge_config);

let backupLimitSize = 50 * 1024 * 1024;

setTimeout(() => {
  console.log('cron backup start.');
  checkBackup(backup, (doc, callback) => {
    deleteBackup(doc._id, doc.filename, callback);
  });
}, 2000);

let backup = () => {
  bridge_config.mongodbBackup.module.dbBackup(null, () => {
    setTimeout(() => {
      console.log('cron backup end.');
      bridge_config.mongodbBackup.db.database.close();
    }, 2000);
  });
}

let deleteBackup = (_id, filename, callback) => {
  bridge_config.mongodbBackup.module.dbBackupDelete({data: {_id: _id, filename: filename}}, () => {
    console.log('deleted backup: ', filename);
    if (callback) callback();
  });
}

let checkBackup = (ok, failed) => {
  bridge_config.mongodbBackup.module.bakcupDbFiles(null, (docs) => {
    let total = docs.reduce((total, file) => total + file.length, 0);
    console.log('total backup size:', total);
    if (total > backupLimitSize) {
      failed(docs[0], () => {
        checkBackup(ok, failed);
      });
    } else {
      ok();
    }
  });
}

