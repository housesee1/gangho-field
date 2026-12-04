# ★5 인게임 도트를 일러스트에 맞게 손본다. 원본은 art_src/ 에 두고, 고친 것을 art/ 에 쓴다(같은 이름). 한 칸 40×56, 3칸×4줄(정면·왼쪽·오른쪽·뒤).
from PIL import Image
import colorsys,os
D=os.path.dirname(os.path.abspath(__file__))+'/../';CW,CH=40,56
def load(n):return Image.open(D+'art_src/ch_'+n+'.png').convert('RGBA')
def save(im,n):im.save(D+'art/ch_'+n+'.png')
def cells(im):
    for r in range(4):
        for c in range(3):yield r,c,c*CW,r*CH
skin=lambda p:p[3]>200 and p[0]>195 and p[1]>150 and p[2]>110 and p[0]-p[2]>30 and p[0]-p[2]<120
outline=lambda p:p[3]>200 and max(p[:3])<60
def hsv_map(im,fn,ymin=0):
    px=im.load()
    for r,c,x0,y0 in cells(im):
        for y in range(ymin,CH):
            for x in range(CW):
                p=px[x0+x,y0+y]
                if p[3]<40 or outline(p):continue
                h,s,v=colorsys.rgb_to_hsv(p[0]/255,p[1]/255,p[2]/255);q=fn(h*360,s,v,y,p)
                if q:
                    rr,gg,bb=colorsys.hsv_to_rgb((q[0]%360)/360,min(1,max(0,q[1])),min(1,max(0,q[2])));px[x0+x,y0+y]=(int(rr*255),int(gg*255),int(bb*255),p[3])
# ── 무진 대사: 검은 턱수염과 굵은 염주 ──
def shaolin():
    im=load('shaolinF');px=im.load();BD=(52,40,36,255);BD2=(84,66,58,255);B1=(66,34,20,255);B2=(206,146,84,255)
    for r,c,x0,y0 in cells(im):
        if r==3:
            pts=[(x,y) for y in range(8,25) for x in range(CW) if skin(px[x0+x,y0+y])]
            if pts:   # 뒷모습: 목덜미 아래로 염주 줄
                ymax=max(y for x,y in pts);xs=[x for x,y in pts if y>=ymax-1];cx=(min(xs)+max(xs))//2
                for i,dx in enumerate(range(-7,8,2)):
                    yy=ymax+2+(1 if abs(dx)<4 else 0)
                    for a in (0,1):
                        for b in (0,1):
                            if 0<=cx+dx+a<CW and 0<=yy+b<CH and px[x0+cx+dx+a,y0+yy+b][3]>40:px[x0+cx+dx+a,y0+yy+b]=B2 if (a,b)==(0,0) else B1
            continue
        pts=[(x,y) for y in range(8,25) for x in range(CW) if skin(px[x0+x,y0+y])]
        if not pts:continue
        ymax=max(y for x,y in pts);ymin=min(y for x,y in pts);fx=[x for x,y in pts if y>ymax-6];xl,xr=min(fx),max(fx);cx=(xl+xr)//2
        if r==0:   # 정면: 턱을 따라 수염 + 콧수염 + 아래로 뾰족한 수염
            for x,y in pts:
                if y>=ymax-1 and abs(x-cx)<=6:px[x0+x,y0+y]=BD
                elif y==ymax-2 and (abs(x-cx)>=3 and abs(x-cx)<=6):px[x0+x,y0+y]=BD
                elif y==ymax-3 and 1<=abs(x-cx)<=3:px[x0+x,y0+y]=BD2
            for k,(w,dy) in enumerate([(3,1),(2,2),(1,3)]):
                for dx in range(-w,w+1):
                    if 0<=cx+dx<CW and px[x0+cx+dx,y0+ymax+dy][3]>40:px[x0+cx+dx,y0+ymax+dy]=BD
            for dx in range(-8,9,2):   # 염주: 가슴 위에 U자로
                yy=ymax+3+int(4*(1-(dx/8)**2))
                for a in (0,1):
                    for b in (0,1):
                        if 0<=cx+dx+a<CW and px[x0+cx+dx+a,y0+yy+b][3]>40:px[x0+cx+dx+a,y0+yy+b]=B2 if (a,b)==(0,0) else B1
        else:      # 옆: 얼굴 앞쪽 절반의 턱에 수염
            front=(lambda x:x<=cx) if r==1 else (lambda x:x>=cx);tip=xl+2 if r==1 else xr-2;sg=-1 if r==1 else 1
            for x,y in pts:
                if front(x) and y>=ymax-2:px[x0+x,y0+y]=BD
                elif front(x) and y==ymax-3 and abs(x-tip)<=2:px[x0+x,y0+y]=BD2
            for dy,w in [(1,2),(2,1),(3,1)]:
                for dx in range(0,w+1):
                    xx=tip+dx*(-sg) if False else tip+dx*(1 if r==1 else -1)
                    if 0<=xx<CW and px[x0+xx,y0+ymax+dy][3]>40:px[x0+xx,y0+ymax+dy]=BD
            for i in range(4):   # 염주: 목에서 가슴 앞으로
                xx=tip+(3+i*2)*(1 if r==1 else -1)-(1 if r==2 else 0);yy=ymax+3+i
                for a in (0,1):
                    for b in (0,1):
                        if 0<=xx+a<CW and px[x0+xx+a,y0+yy+b][3]>40:px[x0+xx+a,y0+yy+b]=B2 if (a,b)==(0,0) else B1
    save(im,'shaolinF')
# ── 당화린: 밝은 초록·주황 리본 → 짙은 녹색과 검정, 금빛 장식 ──
def tang():
    im=load('tang5')
    def f(h,s,v,y,p):
        if 70<=h<=170 and s>.25:return(150,min(1,s*1.1),v*.5)          # 초록 → 짙은 청록
        if 10<=h<=45 and s>.5 and v>.6 and y<26:return(48,s*.9,v*.95)   # 머리의 주황 리본 → 금색
        if y>=27 and s<.18 and v>.75:return(160,.25,v*.32)              # 옷의 흰 부분 → 검은 녹색
    hsv_map(im,f);save(im,'tang5')
# ── 화예: 붉은 옷을 더 짙게, 흰 부분은 검게 ──
def jeomchang():
    im=load('jeomchangF')
    def f(h,s,v,y,p):
        if (h<=18 or h>=345) and s>.45 and y>=24:return(h-4,min(1,s*1.08),v*.8)
        if y>=27 and s<.18 and v>.75:return(350,.35,v*.22)
    hsv_map(im,f);save(im,'jeomchangF')
# ── 연소군: 파란 옷을 짙은 남색으로, 흰 부분은 은회색 ──
def jong():
    im=load('jongF')
    def f(h,s,v,y,p):
        if 195<=h<=250 and s>.25 and y>=22:return(228,min(1,s*1.15),v*.62)
        if y>=27 and s<.14 and v>.82:return(225,.12,v*.86)
    hsv_map(im,f);save(im,'jongF')
if __name__=='__main__':
    shaolin();tang();jeomchang();jong();print('도트 손봄: 무진·당화린·화예·연소군')
