#!/bin/bash

git add .
git commit -m "save"
#git push heroku master

gcloud app deploy

exit
