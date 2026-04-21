
var {FtpSrv, FileSystem} = require('ftp-srv');


class MyFileSystem extends FileSystem {
  constructor() {
    super(...arguments);
  }

  get(fileName) {
    console.log(111, fileName, super.get('/client' + fileName))
    return super.get('/client' + fileName)
  }
}

// ios kakao redirect
var ftpServer = new FtpSrv({
  anonymous: true,
  url: 'ftp://0.0.0.0:8185',
});

ftpServer.on('login', function(data, resolve, reject) {
  console.log('ftp login: ', data);
  resolve({
    fs: new MyFileSystem(),
    //root: '/workspace/YKC/ykctrtr/client/',
  })
});

ftpServer.listen().then(function() {
console.log(1111111111)
});