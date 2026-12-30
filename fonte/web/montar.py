"""Monta a versão web a partir de fonte/app e fonte/web.
Uso: python3 fonte/web/montar.py NUMERO_DA_VERSAO .
Antes, na pasta indicada em LIB: npm i esbuild@0.21.5 @fontsource/barlow @fontsource/barlow-semi-condensed
e o pacote three@0.147.0 extraído em LIB/package. Precisa de Pillow."""
import sys,os,shutil,subprocess,json,datetime
from PIL import Image,ImageDraw
v,dst=sys.argv[1],sys.argv[2];W=os.path.dirname(os.path.abspath(__file__))+'/';A=W+'../app/';N=os.environ.get('LIB','/home/claude/lib')+'/';F=N+'node_modules/@fontsource/'
ver=f"{v} de {datetime.date.today():%d/%m/%Y}"
os.makedirs(dst+'/lib',exist_ok=True)
def w(n,t): open(f'{dst}/{n}','w').write(t)
es=lambda t,l:subprocess.run([N+'node_modules/.bin/esbuild',f'--loader={l}','--target=chrome61,safari11','--charset=utf8'],input=t,capture_output=True,text=True,check=True).stdout
for f in('calc','cena','app'): w(f+'.js',es(open(A+f+'.js').read(),'js'))
w('nuvem.js',es(open(W+'nuvem.js').read().replace('__VERSAO__',ver),'js'))
fc=''
for fam,p,ps in(('Barlow','barlow',(400,500,600)),('Barlow Semi Condensed','barlow-semi-condensed',(600,700))):
  for k in ps:
    n=f'{p}-latin-{k}-normal.woff2';shutil.copy(f'{F}{p}/files/{n}',f'{dst}/lib/{n}');fc+=f'@font-face{{font-family:"{fam}";font-weight:{k};font-display:swap;src:url(lib/{n}) format("woff2")}}\n'
w('app.css',fc+es(open(A+'app.css').read(),'css'))
P=N+'package/'
for s,d in(('build/three.min.js','three.min.js'),('examples/js/controls/OrbitControls.js','OrbitControls.js'),('examples/js/environments/RoomEnvironment.js','RoomEnvironment.js')):
  w('lib/'+d,es(open(P+s).read(),'js') if d!='three.min.js' else subprocess.run([N+'node_modules/.bin/esbuild','--minify','--target=chrome61,safari11'],input=open(P+s).read(),capture_output=True,text=True,check=True).stdout)
shutil.copy(P+'LICENSE',dst+'/lib/LICENSE-three.txt');shutil.copy(F+'barlow/LICENSE',dst+'/lib/LICENSE-barlow.txt')
h=open(A+'index.html').read()
import re
h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n','',h)
for a,b in(('build/three.min.js','three.min.js'),('examples/js/controls/OrbitControls.js','OrbitControls.js'),('examples/js/environments/RoomEnvironment.js','RoomEnvironment.js')): h=h.replace('https://cdn.jsdelivr.net/npm/three@0.147.0/'+a,'lib/'+b)
h=h.replace('<script src="app.js">','<script src="nuvem.js"></script>\n<script src="app.js">')
h=h.replace('<link rel="stylesheet" href="app.css">','''<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Marcenaria">
<meta name="theme-color" content="#24272a">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="stylesheet" href="app.css">''')
assert 'https://' not in h
w('index.html',h)
S=1024;im=Image.new('RGB',(S,S),'#24272a');d=ImageDraw.Draw(im)
d.rectangle((232,470,792,740),fill='#c8a679');d.rectangle((216,440,808,470),fill='#f2f1ee')
for x in((508,470,516,740),(516,556,792,563),(516,645,792,652)): d.rectangle(x,fill='#6b5334')
d.rectangle((0,322,S,338),fill='#ff4a3d');d.rectangle((640,0,656,S),fill='#ff4a3d')
for n in(180,192,512): im.resize((n,n),Image.LANCZOS).save(f'{dst}/icon-{n}.png')
w('manifest.webmanifest',json.dumps({"name":"Marcenaria PHT","short_name":"Marcenaria","description":"Medição, projeto 3D, plano de corte e custo de móveis","lang":"pt-BR","start_url":"./","scope":"./","display":"standalone","background_color":"#24272a","theme_color":"#24272a","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=2))
fs=['./']+sorted(os.path.relpath(os.path.join(r,f),dst) for r,_,x in os.walk(dst) if '.git' not in r and 'fonte' not in r for f in x if f.endswith(('.js','.css','.png','.woff2','.webmanifest')) and f!='sw.js')
w('sw.js',open(W+'sw.js').read().replace('__VERSAO__',v).replace('__ARQUIVOS__',json.dumps(fs)))
w('.nojekyll','')
w('README.md','''# Marcenaria PHT

Banheiro, cozinha (reta, em L e em U) e guarda-roupa: medição com nível laser, 3D, lista de peças, plano de corte e custo de materiais.

Para instalar no tablet ou celular: abra o link no navegador e escolha **Adicionar à tela inicial**. Depois de aberto uma vez, funciona sem internet.

Os projetos ficam no aparelho. Para usar em mais de um, abra **Backup e sincronização** e conecte um repositório **privado**. Este repositório guarda só o programa, nunca os dados de clientes.
''')
print(ver,fs)
