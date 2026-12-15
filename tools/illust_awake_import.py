# 풀돌 각성 그림 들여오기: illust_v2/awake/<id>.jpg(832×1216) → illust/awake/<id>.webp(640×960) + illust/awake/meta.json(얼굴·컷인·인물 칸 자리)
#   python3 tools/illust_awake_import.py      (opencv 필요). 얼굴을 못 찾으면 HAND 에 [x,y,너비,높이](640×960 기준)를 적는다.
import cv2,json,os,glob
from PIL import Image
import numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';OUT=D+'../illust/awake/';SRC=D+'../illust_v2/awake/'
IDS='maeseolhwa wicheongrang yusoyo bangsohong jeonghye noeso cheongseong5 danchaeun gongdong5 heukryeon blood5 jeoneunja ice5 beggar5 tang5'.split()
HAND={'maeseolhwa':[258,135,108,108]}   # 자동 찾기가 숄을 얼굴로 잡는다
c=cv2.CascadeClassifier(D+'animeface.xml');base=json.load(open(D+'../illust/meta.json'));meta={}
def find(t):
    g0=cv2.cvtColor(np.array(t),cv2.COLOR_RGB2GRAY);best=None
    for g,sf,mn in ((cv2.equalizeHist(g0),1.05,4),(g0,1.03,3),(cv2.equalizeHist(g0),1.02,2)):
        r=[x for x in c.detectMultiScale(g,scaleFactor=sf,minNeighbors=mn,minSize=(50,50)) if x[1]<520]
        if len(r):best=max(r,key=lambda x:x[2]*x[3]);break
    return [int(v) for v in best] if best is not None else None
def rect(cx,cy,w,h,ax,ay):
    w=min(w,640);h=min(h,960);x=min(max(0,cx-w*ax),640-w);y=min(max(0,cy-h*ay),960-h);return [round(x),round(y),round(w),round(h)]
os.makedirs(OUT,exist_ok=True)
for cid in IDS:
    im=Image.open(SRC+cid+'.jpg').convert('RGB');w,h=im.size;tw=round(h*2/3);x0=(w-tw)//2
    im=im.crop((x0,0,x0+tw,h)).resize((640,960),Image.LANCZOS);im.save(OUT+cid+'.webp','WEBP',quality=86,method=6)
    fc=HAND.get(cid) or find(im);how='(손으로)' if cid in HAND else ''
    if not fc:fc=base[cid]['face'];how='(못 찾아 각성 전 자리 사용)'
    cx,cy,s=fc[0]+fc[2]/2,fc[1]+fc[3]/2,(fc[2]+fc[3])/2
    meta[cid]={'face':fc,'bust':rect(cx,cy,s*3.3,s*3.3*.68,.42,.5),'box':rect(cx,cy,s*4.4,s*4.4/1.85,.5,.5),'opaque':True,'fixed':True,'bg':1}
    print(cid,fc,'각성 전',base[cid]['face'],os.path.getsize(OUT+cid+'.webp')//1024,'KB',how)
json.dump(meta,open(OUT+'meta.json','w'),ensure_ascii=False,indent=0);print(len(meta),'장')
