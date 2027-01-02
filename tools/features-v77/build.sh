set -e
cd /home/user/work
python3 feat/feat2.py base-v66.html tool/v67.html
python3 feat/feat3.py tool/v67.html tool/v68.html
python3 feat/feat4.py tool/v68.html tool/v69.html
python3 feat/feat5.py tool/v69.html tool/v70.html
python3 feat/feat6.py tool/v70.html tool/v71.html
python3 feat/feat7.py tool/v71.html tool/v72.html
python3 feat/feat8.py tool/v72.html tool/v73.html
python3 feat/feat9.py tool/v73.html tool/v74.html
python3 feat/feat10.py tool/v74.html tool/v75.html
python3 feat/feat11.py tool/v75.html tool/v76.html
python3 feat/feat12.py tool/v76.html tool/culture-impact.html
cp app/build/_worker.js.deployed app/build/_worker.js && python3 feat/feat.py --worker app/build/_worker.js
python3 feat/qrlib.py app/build/_worker.js
python3 feat/feat6.py --worker app/build/_worker.js
python3 feat/feat11.py --worker app/build/_worker.js
python3 app/mkapp.py
rm -rf site && cp -r app/dist site && mkdir -p site/client && CB_WHATSAPP=966535357333 python3 /home/user/ather/tools/client-app/cbuild.py site
python3 /home/user/ather/tools/features-weekend/patch_wk.py site/index.html && rm -rf site/weekend && cp -r /home/user/ather/athar-app/weekend site/weekend
