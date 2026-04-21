#!/bin/bash
#mongo ds023398.mlab.com:23398/heroku_v75gb8lx -u heroku_v75gb8lx -p ge3kivvsk4ns9kbt7j7fu4mjff
#mongodump -h ds023398.mlab.com:23398 -d heroku_v75gb8lx -u heroku_v75gb8lx -p ge3kivvsk4ns9kbt7j7fu4mjff -o /workspace/Heroku/backup/$date
backup_dir=./db/$1
echo $backup_dir
#mongorestore --drop -h ds023398.mlab.com:23398 -d heroku_v75gb8lx -u heroku_v75gb8lx -p ge3kivvsk4ns9kbt7j7fu4mjff $backup_dir
#mongorestore -d-drop -h  --uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/heroku_v75gb8lx' $backup_dir
mongorestore --drop --uri 'mongodb+srv://heroku_v75gb8lx:ge3kivvsk4ns9kbt7j7fu4mjff@cluster-v75gb8lx.aqhuu.mongodb.net/heroku_v75gb8lx' $backup_dir
exit 0

#