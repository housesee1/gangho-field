# 강호열전(가칭) 액션 시험판 빌드: src/*.js + 그림 + 폰트 → field.html 한 파일. (강호외전 build.py 와 같은 방식)
import base64,glob,json,os,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__))+'/'
IMG={os.path.basename(f)[:-4]:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(D+'art/*.png'))}
for f in sorted(glob.glob(D+'art/*.jpg')):IMG[os.path.basename(f)[:-4]]='data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 큰 배경 그림(겉화면)
# 일러스트(있으면): illust/<id>.webp → IMG['il_<id>'], 상반신 자리 → ILM. tools/illust_import.py가 만든다
import re,sys
_RG15=re.search(r"const RG15=\[([^\]]*)\]",open(D+'src/60_rogue.js',encoding='utf-8').read()).group(1).replace("'",'').split(',') if 'rogue' in sys.argv else None   # 로그라이크판: 뽑을 수 있는 15명 그림만 넣는다(파일 크기)
for f in sorted(glob.glob(D+'illust/*.webp')):
  if _RG15 is None or os.path.basename(f)[:-5] in _RG15:IMG['il_'+os.path.basename(f)[:-5]]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
ILM=json.load(open(D+'illust/meta.json')) if os.path.exists(D+'illust/meta.json') else {}
# 풀돌 각성 그림(있으면): illust/awake/<id>.webp → IMG['ila_<id>'], 자리 → ILMA. tools/illust_awake_import.py가 만든다. 로그라이크판에만 넣는다
ILMA={}
if 'rogue' in sys.argv and os.path.exists(D+'illust/awake/meta.json'):
  ILMA=json.load(open(D+'illust/awake/meta.json'))
  for f in sorted(glob.glob(D+'illust/awake/*.webp')):IMG['ila_'+os.path.basename(f)[:-5]]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
  for f in sorted(glob.glob(D+'illust/shot/*.webp')):IMG['shot_'+os.path.basename(f)[:-5]]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 12/16 평타 그림(NovelAI)
  for f in sorted(glob.glob(D+'illust/wpn/*.jpg')):IMG['wpn_'+os.path.basename(f)[:-4]]='data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 12/16 전용 무기 그림(각 인물 일러스트에서 든 무기를 잘라 냄)
  for f in sorted(glob.glob(D+'illust/art/*.webp')):IMG['art_'+os.path.basename(f)[:-5]]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 12/16 무공 그림(남은 NovelAI 후보를 속성 색으로)
  for f in sorted(glob.glob(D+'illust/ult/*.webp')):IMG['ult_'+os.path.basename(f)[:-5]]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 12/16 궁극기 이펙트 그림(NovelAI, 검은 바탕 → 빛으로 겹친다)
if 'rogue' in sys.argv:
  for f in sorted(glob.glob(D+'illust/live/*.png')):_n=os.path.basename(f)[:-4];IMG[{'b_':'lv_','a_':'lva_','p_':'lvp_'}[_n[:2]]+_n[2:]]='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()   # 12/16 움직이는 일러스트 지도(tools/lvbake.py) · 꽃잎 조각. 셰이더는 src/48_live.js
import sys
RG='rogue' in sys.argv   # python3 build.py rogue → rogue.html (로그라이크 시험판). 인자가 없으면 기존 게임 field.html
js='const ROGUE=%s;\n'%('true' if RG else 'false')+''.join(open(f,encoding='utf-8').read()+'\n' for f in sorted(glob.glob(D+'src/*.js')))
# 문법 검사: 합친 코드에 문법 오류가 있으면 여기서 멈춘다(한 줄짜리 코드 중간에 // 주석을 넣어 전체가 죽은 적이 있다)
import subprocess,tempfile
with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8') as _t:_t.write('async function __all(){'+js+'}')
_r=subprocess.run(['node','--check',_t.name],capture_output=True,text=True);os.unlink(_t.name)
if _r.returncode:print('문법 오류 — 만들지 않음\n'+_r.stderr[:600]);sys.exit(1)
t=open(D+'template.html',encoding='utf-8').read()
text=set(t+js+'0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?…—·「」()[]%+-×/:~✓▶◆←→↑↓"\'')
open(D+'chars.txt','w',encoding='utf-8').write(''.join(sorted(text)))
def font(name):
    out=D+'font/%s.sub.woff2'%name
    subprocess.run([sys.executable,'-m','fontTools.subset',D+'font/package/dist/%s.ttf'%name,'--text-file='+D+'chars.txt','--flavor=woff2','--output-file='+out,'--layout-features=','--no-hinting'],check=True,capture_output=True)
    return base64.b64encode(open(out,'rb').read()).decode()
html=t.replace('/*F11*/',font('Galmuri11')).replace('/*F9*/',font('Galmuri9')).replace('/*IMG*/','const IMG='+json.dumps(IMG)+';const ILM='+json.dumps(ILM)+';const ILMA='+json.dumps(ILMA)+';').replace('/*JS*/',js)
open(D+('rogue.html' if RG else 'field.html'),'w',encoding='utf-8').write(html)
print('그림',len(IMG),'장 (일러스트',sum(1 for k in IMG if k.startswith('il_')),'장) ·',len(html)//1024,'KB')
