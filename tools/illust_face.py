# 일러스트 얼굴 자리 잡기: illust/*.webp 에서 얼굴을 찾아 meta.json 에 컷인(bust)·인물 칸(box) 자를 자리를 적는다.
#   python3 tools/illust_face.py      (opencv 필요: pip install opencv-python-headless. tools/animeface.xml = nagadomi/lbpcascade_animeface)
# 못 찾거나 틀리게 찾는 그림은 아래 HAND 에 [x,y,너비,높이](640×960 기준 얼굴 네모)를 손으로 적는다.
import cv2,json,os,glob
from PIL import Image
import numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';IL=D+'../illust/'
HAND={'yusoyo':[330,35,95,95],'myoeum':[290,45,95,95],'hongra':[325,75,90,90],'churyeong':[285,75,95,95],'donga':[305,95,90,90],'blood5':[240,20,95,95],'shaolin5':[275,95,95,100],'beggar4':[325,45,90,90],'demon4':[284,70,80,80],'gongdong4':[279,50,90,90],'ice4':[298,60,85,85],
 'jeomchang4':[308,50,85,85],'jong4':[266,80,80,80],'tang3':[306,50,80,80],'wudang4':[234,88,85,85],'kunlun3':[297,48,75,75],'sado4':[265,55,110,110],
 'hua4':[300,47,80,80],'wudang3':[287,60,80,80],'shaolin4':[278,105,85,85],'kunlun4':[287,33,80,80],'cheongseong4':[287,40,80,80],'blood4':[298,38,85,85],'tang4':[285,45,85,85],
 'jugyeong':[300,28,90,90],'samuheun':[280,55,90,90],'cheonmyeonho':[268,44,90,90],'nosam':[235,108,90,90]}   # 신규: 복면·가면·기울어진 얼굴은 자동이 못 찾음
c=cv2.CascadeClassifier(D+'animeface.xml');meta=json.load(open(IL+'meta.json'))
def find(im):
    im=im.resize((640,960),Image.LANCZOS)
    for bgc,zoom in (((60,60,70,255),1),((200,200,200,255),2),((20,20,30,255),2),((120,120,120,255),2)):
        bg=Image.new('RGBA',im.size,bgc);bg.alpha_composite(im);t=bg.convert('RGB')
        if zoom==2:t=t.crop((100,0,540,420)).resize((880,840))
        g=cv2.cvtColor(np.array(t),cv2.COLOR_RGB2GRAY)
        if zoom==1:g=cv2.equalizeHist(g)
        r=c.detectMultiScale(g,scaleFactor=1.05 if zoom==1 else 1.03,minNeighbors=4 if zoom==1 else 2,minSize=(40,40) if zoom==1 else (100,100))
        if len(r):
            x=max(r,key=lambda x:x[2]*x[3]);return [int(v) for v in x] if zoom==1 else [int(x[0]/2+100),int(x[1]/2),int(x[2]/2),int(x[3]/2)]
def rect(cx,cy,w,h,ax,ay):
    w=min(w,640);h=min(h,960);x=min(max(0,cx-w*ax),640-w);y=min(max(0,cy-h*ay),960-h);return [round(x),round(y),round(w),round(h)]
for f in sorted(glob.glob(IL+'*.webp')):
    k=os.path.basename(f)[:-5];fc=HAND.get(k) or find(Image.open(f).convert('RGBA'))
    if not fc:print(k,'얼굴을 못 찾음 → HAND 에 적어 주세요');continue
    cx,cy,s=fc[0]+fc[2]/2,fc[1]+fc[3]/2,(fc[2]+fc[3])/2
    meta[k]={'face':fc,'bust':rect(cx,cy,s*3.3,s*3.3*.68,.42,.5),'box':rect(cx,cy,s*4.4,s*4.4/1.85,.5,.5),'opaque':meta.get(k,{}).get('opaque',False),'fixed':True}
    print(k,fc,'(손으로)' if k in HAND else '')
json.dump(meta,open(IL+'meta.json','w'),ensure_ascii=False,indent=0)
