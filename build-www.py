"""Builds www/index.html for Android from the Claude app (../rama-case/index.html or app-source.html)."""
import os,re,sys
src=sys.argv[1] if len(sys.argv)>1 else 'app-source.html'
h=open(src,encoding='utf-8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,('not found once',a[:60]);h=h.replace(a,b)
h=re.sub(r'<link rel="preconnect"[^>]*>\n?','',h)
h=re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\n?','',h)
rep('<title>','<meta name="theme-color" content="#1f4d3a">\n<link rel="stylesheet" href="fonts.css">\n<title>')
h=h.replace('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','lib/html2canvas.min.js').replace('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','lib/jspdf.umd.min.js')
i=h.index('<script>\n{')
h=h[:i]+'<script src="lib/firebase-app-compat.js"></script>\n<script src="lib/firebase-auth-compat.js"></script>\n<script src="lib/firebase-firestore-compat.js"></script>\n<script src="firebase-config.js"></script>\n<script src="lib/cap.js"></script>\n<script src="platform.js"></script>\n'+h[i:]
# Android back button
j=h.rindex('\n}\n</script>')
h=h[:j]+"""
window.__onBack=()=>{if(dlg.open){dlg.close();return true}if(!acBox.hidden){acHide();return true}
  const b=app.querySelector('[data-a=toCase]')||app.querySelector('[data-a=back]');if(b){b.click();return true}
  if(view==='ph'||view==='ac'){go('list');return true}return false};"""+h[j:]
open('www/index.html','w',encoding='utf-8').write(h)
print('www/index.html written',len(h))
