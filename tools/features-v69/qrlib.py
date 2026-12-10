# v69: inline the QR library into the worker once, for the /s/<tok> screen page.
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__))
p = sys.argv[1]; w = open(p, encoding='utf8').read()
assert '__QRLIB=' not in w, 'already has QR lib'
b = 'var _H={async fetch(t,i){'
assert w.count(b) == 1, 'worker export anchor'
qr = open(os.path.join(H, 'qrcode.min.js'), encoding='utf8').read().replace('</', '<\\/')
w = w.replace(b, 'const __QRLIB=' + json.dumps(qr) + ';\n' + b)
open(p, 'w', encoding='utf8').write(w); print('qrlib ok', len(w))
