#!/bin/bash

#http://trycatchand.blogspot.jp/2014/01/how-to-make-a-self-signed-certificate-and-to-create-https-nodejs-server.html

#mkdir ssl-cert
#cd ssl-cert
openssl genrsa -des3 -out ca.key 2048 
openssl req -new -key ca.key -sha256 -out ca.csr -subj '/C=JP/ST=Yokohama/L=Hodogaya-ku/O=ykc_ca/OU=dev/CN=ykc'
openssl x509 -req -days 3650 -in ca.csr -out ca.crt -signkey ca.key
#これで3650日（10年）有効な自前認証局のcrt（ca.crt）が出来上がりました。

#2. サーバ証明書を発行
#openssl genrsa -des3 -out server.key 2048
#openssl req -new -key server.key -out server.csr -subj '/C=JP/ST=Yokohama/L=Hodogaya-ku/O=ykc/OU=dev/CN=157.7.133.77'
#openssl x509 -sha256 -req -days 3650 -in server.csr -signkey server.key -out server.crt


openssl genrsa -des3 -out server.key 2048
openssl req -new -key server.key -out server.csr -subj '/C=JP/ST=Yokohama/L=Hodogaya-ku/O=ykc/OU=dev/CN=157.7.133.77'
openssl x509 -sha256 -req -days 3650 -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt

openssl verify -CAfile ca.crt server.crt
