#!/bin/bash
date=$(date +%Y%m%d_%H%M%S)
#mongodump -h cluster-v75gb8lx.aqhuu.mongodb.net -d heroku_v75gb8lx -u heroku_v75gb8lx -p ge3kivvsk4ns9kbt7j7fu4mjff -o /workspace/YKC/backup/$date
mongodump --uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/heroku_v75gb8lx'  --forceTableScan -o ./db/$date
echo $date;

exit 0


#--uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/heroku_v75gb8lx?retryWrites=true&w=majority&maxPoolSize=100&connectTimeoutMS=180000'

# wget https://fastdl.mongodb.org/tools/db/mongodb-database-tools-debian11-x86_64-100.6.1.deb
# sudo apt install ./mongodb-database-tools-debian11-x86_64-100.6.1.deb

# wget https://downloads.mongodb.com/compass/mongodb-mongosh_1.6.1_amd64.deb
# sudo apt install ./mongodb-mongosh_1.6.1_amd64.deb
