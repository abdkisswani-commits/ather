# v71 build order (paths relative to the working copy used for v65–v71)
set -e
python3 feat/feat2.py base-v66.html tool/v67.html
python3 feat/feat3.py tool/v67.html tool/v68.html
python3 feat/feat4.py tool/v68.html tool/v69.html
python3 feat/feat5.py tool/v69.html tool/v70.html
python3 feat/feat6.py tool/v70.html tool/culture-impact.html
cp app/build/_worker.js.deployed app/build/_worker.js && python3 feat/feat.py --worker app/build/_worker.js   # injects pub.js (this folder's copy)
python3 feat/qrlib.py app/build/_worker.js
python3 feat/feat6.py --worker app/build/_worker.js   # /api/seen + /api/photo
python3 app/mkapp.py   # cache athar-v71
rm -rf site && cp -r app/dist site && mkdir -p site/client && CB_WHATSAPP=966535357333 python3 tools/client-app/cbuild.py site
python3 tools/features-weekend/patch_wk.py site/index.html && cp -r athar-app/weekend site/weekend
