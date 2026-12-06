set -e
cd /home/user/work
python3 feat/feat2.py /mnt/project-files/athar-app/source/culture-impact.html tool/culture-impact.html
cp app/build/_worker.js.deployed app/build/_worker.js && python3 feat/feat.py --worker app/build/_worker.js
python3 app/mkapp.py
rm -rf site && cp -r app/dist site && mkdir -p site/client && CB_WHATSAPP=966535357333 python3 /home/user/ather/tools/client-app/cbuild.py site
