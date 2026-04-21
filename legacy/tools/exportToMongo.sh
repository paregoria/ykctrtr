#!/bin/bash
rm export.json
rm fields.json
wget --http-user=korean --http-passwd=1914  http://paregoria.ddns.net/trtr/export.json
wget --http-user=korean --http-passwd=1914  http://paregoria.ddns.net/trtr/fields.json
sed -i -e "s/},{/}\\n{/g" export.json
sed -i -e "s/\[{/{/g" export.json 
sed -i -e "s/}]/}/g" export.json
sed -i -e "s/\"id\"/\"_id\"/g" export.json

sed -i -e "s/}{/}\\n{/g" export.json
