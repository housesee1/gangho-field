# 12/15 확정 15인 일러스트(NovelAI, 832×1216, 배경 있음) 들여오기: illust_v2/final/NN_<이름>_s<시드>.png → illust/<인물 id>.webp(640×960, 배경째) + meta.json(얼굴·컷인·인물 칸 자리, bg:1)
#   python3 tools/illust_v2_import.py      (opencv 필요)
# 배경을 지우지 않는다(사용자: "배경화면까지 같이 보여주자"). 얼굴을 못 찾으면 HAND 에 [x,y,너비,높이](640×960 기준)를 적는다.
import cv2,json,os,glob,sys
from PIL import Image
import numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';IL=D+'../illust/';SRC=D+'../illust_v2/final/'
ID={'maeseolhwa':'maeseolhwa','wicheongrang':'wicheongrang','yusoyo':'yusoyo','bangsohong':'bangsohong','jeonghye':'jeonghye','noeso':'noeso','cheonga':'cheongseong5','danchaeun':'danchaeun','geuma':'gongdong5','heukryeon':'heukryeon','jeokryeong':'blood5','jeoneunja':'jeoneunja','seolri':'ice5','soso':'beggar5','danghwarin':'tang5'}
HAND={}
c=cv2.CascadeClassifier(D+'animeface.xml');meta=json.load(open(IL+'meta.json'))
def find(t):
    g0=cv2.cvtColor(np.array(t),cv2.COLOR_RGB2GRAY);best=None
    for g,sf,mn in ((cv2.equalizeHist(g0),1.05,4),(g0,1.03,3),(cv2.equalizeHist(g0),1.02,2)):
        r=[x for x in c.detectMultiScale(g,scaleFactor=sf,minNeighbors=mn,minSize=(50,50)) if x[1]<520]
        if len(r):best=max(r,key=lambda x:x[2]*x[3]);break
    return [int(v) for v in best] if best is not None else None
def rect(cx,cy,w,h,ax,ay):
    w=min(w,640);h=min(h,960);x=min(max(0,cx-w*ax),640-w);y=min(max(0,cy-h*ay),960-h);return [round(x),round(y),round(w),round(h)]
n=0
for f in sorted(glob.glob(SRC+'*.png')):
    name=os.path.basename(f).split('_')[1];cid=ID[name];im=Image.open(f).convert('RGB');w,h=im.size;tw=round(h*2/3);x0=(w-tw)//2
    im=im.crop((x0,0,x0+tw,h)).resize((640,960),Image.LANCZOS);im.save(IL+cid+'.webp','WEBP',quality=86,method=6)
    fc=HAND.get(cid) or find(im)
    if not fc:print(cid,'얼굴을 못 찾음 → HAND 에 적어 주세요');continue
    cx,cy,s=fc[0]+fc[2]/2,fc[1]+fc[3]/2,(fc[2]+fc[3])/2
    meta[cid]={'face':fc,'bust':rect(cx,cy,s*3.3,s*3.3*.68,.42,.5),'box':rect(cx,cy,s*4.4,s*4.4/1.85,.5,.5),'opaque':True,'fixed':True,'bg':1};n+=1
    print(cid,fc,os.path.getsize(IL+cid+'.webp')//1024,'KB','(손으로)' if cid in HAND else '')
json.dump(meta,open(IL+'meta.json','w'),ensure_ascii=False,indent=0);print(n,'장')
