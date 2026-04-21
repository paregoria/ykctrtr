#!/bin/bash
backup_dir=./db/$1/heroku_v75gb8lx
echo $backup_dir
# mongorestore --drop --host='cluster-v75gb8lx.aqhuu.mongodb.net' --db='ykctrtr-vm-sendbox' $backup_dir
mongorestore --drop --uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/ykctrtr-vm-sendbox' $backup_dir
exit 0
#mongodump --uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/heroku_v75gb8lx'  --forceTableScan -o /workspace/YKC/backup/$date

# heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@