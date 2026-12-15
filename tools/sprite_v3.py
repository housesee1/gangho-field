# 12/15 밤: 일러스트와 많이 어긋나던 일곱 사람의 도트를 고친다(색 바꾸기 + 특징 찍기).   python3 tools/sprite_v3.py  →  art/ch_r_<id>.png
#   도트 한 장 = 40×56, 가로 3칸(걷는 동작) × 세로 4줄(앞·왼쪽·오른쪽·뒤). 60_rogue.js 의 RG_ARTS 가 이 이름을 쓴다.
import colorsys,os
from PIL import Image
ART=os.path.dirname(os.path.abspath(__file__))+'/../art/';FW,FH=40,56
def hls(p):return colorsys.rgb_to_hls(p[0]/255,p[1]/255,p[2]/255)
def rgb(h,l,s):r,g,b=colorsys.hls_to_rgb(h%1,max(0,min(1,l)),max(0,min(1,s)));return (round(r*255),round(g*255),round(b*255),255)
BASE=os.path.dirname(os.path.abspath(__file__))+'/sprite_base/'   # 이미 ch_r_ 이름인 것(뇌소·전은자·당화린)은 고치기 전 그림을 여기 두고 거기서 읽는다(다시 돌려도 덧칠되지 않게)
def load(n):return Image.open((BASE if os.path.exists(BASE+n+'.png') else ART)+n+'.png').convert('RGBA')
def frames(im):
    for d in range(4):
        for c in range(3):yield d,c,c*FW,d*FH
def geom(im,ox,oy):
    px=im.load();top=None
    for y in range(FH):
        if any(px[ox+x,oy+y][3]>10 for x in range(FW)):top=y;break
    xs=[x for y in range(top,min(FH,top+14)) for x in range(FW) if px[ox+x,oy+y][3]>10];return top,round(sum(xs)/len(xs))
def each(im,fn):
    px=im.load()
    for d,c,ox,oy in frames(im):
        top,cx=geom(im,ox,oy)
        for y in range(FH):
            for x in range(FW):
                p=px[ox+x,oy+y]
                if p[3]<10:continue
                q=fn(p,x,y,d,top,cx)
                if q:px[ox+x,oy+y]=q
def put(im,d_,pts):   # pts: {방향:[(dx,dy,색)]} — 머리 꼭대기·가운데 기준
    px=im.load()
    for d,c,ox,oy in frames(im):
        if d not in pts:continue
        top,cx=geom(im,ox,oy)
        for dx,dy,col in pts[d]:
            x,y=cx+dx,top+dy
            if 0<=x<FW and 0<=y<FH:px[ox+x,oy+y]=col
OUT=(22,18,26,255)
is_brown=lambda h,l,s:(h<.11 or h>.93) and s>.08 and l<.5
is_dark=lambda h,l,s:l<.33
# ── 위청랑: 파란 복면을 지우고(살색), 갈색 머리를 검푸른 머리로
def wicheongrang():
    im=load('ch_n_wicheongrang')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if .5<h<.72 and top+18<=y<=top+23 and ((d==0 and abs(x-cx)<=5) or (d==1 and -8<=x-cx<=-2) or (d==2 and 2<=x-cx<=8)):return (240,206,180,255) if l>.3 else (214,170,146,255)
        if is_brown(h,l,s) and l>.1:return rgb(.63,l*.5,.22)
    each(im,fn);return im
# ── 설리: 하늘색 머리·옷을 은백색으로(파란 기를 조금만 남긴다)
def ice5():
    im=load('ch_iceF')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if .45<h<.75 and l>.14:return rgb(.6,min(1,l*1.05+.02),s*.3)
    each(im,fn);return im
# ── 단채운: 검은 머리, 선명한 붉은 옷, 머리 장식과 테두리를 금색으로
def danchaeun():
    im=load('ch_n_danchaeun')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if (h<.03 or h>.93) and s>.3 and y>=top+27:return rgb(.99,min(.62,l*1.45+.04),min(1,s*1.25))
        if is_brown(h,l,s) and l>.1 and y<top+40 and not((h<.03 or h>.93) and s>.3):return rgb(.07,l*.42,.25)
        if l>.7 and s<.5 and y<top+9:return rgb(.13,.62,.95)
        if .09<h<.17 and l>.45 and s>.25 and y>=top+29:return rgb(.13,.6,.9)
    each(im,fn)
    G=(255,208,64,255);R=(214,40,52,255)
    put(im,0,{0:[(-3,2,G),(-2,1,G),(-1,2,G),(0,0,G),(0,1,G),(0,2,R),(1,2,G),(2,1,G),(3,2,G),(-4,3,G),(4,3,G)],1:[(-4,2,G),(-3,1,G),(-2,2,G),(-1,1,G),(-5,3,G)],2:[(4,2,G),(3,1,G),(2,2,G),(1,1,G),(5,3,G)]})
    return im
# ── 청아(2차): 올림머리 도트 대신 높이 묶은 긴 머리 도트(ch_jeomchangF)를 바탕으로 — 검은 머리에 연두 가닥, 옅은 연두 옷, 대잎 머리 장식
def cheongseong5():
    im=load('ch_jeomchangF')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if (h<.04 or h>.92) and s>.25 and y>=top+22:return rgb(.26,min(.86,l*1.7+.22),min(.6,s*.55))
        if l>.62 and y<top+9 and s<.7:return rgb(.3,.55,.7)
        if is_brown(h,l,s) and l>.1 and y<top+44:
            tail=(d==0 and x-cx>=7) or (d==1 and x-cx>=7) or (d==2 and x-cx<=-7) or (d==3 and abs(x-cx)<=2 and y>top+12)
            if tail and l>.27:return rgb(.27,.38+l*.5,.8)
            return rgb(.4,l*.42,.25)
    each(im,fn);return im
# ── 당화린(2차): 옷을 짙은 녹색·검정으로 + 올림머리를 잘라 단발로 + 옆머리에 보라 꽃
def decap(im,keep_back=True):
    px=im.load()
    for d,c,ox,oy in frames(im):
        top,cx=geom(im,ox,oy);w=[sum(1 for x in range(FW) if px[ox+x,oy+y][3]>10) for y in range(FH)];j=None
        for y in range(top+2,top+11):
            if w[y]<=w[y-1] and w[y+1]>w[y] and w[y+2]>w[y]:j=y;break
        if j is None:continue
        xs=[x for x in range(FW) if px[ox+x,oy+j+1][3]>10];L,R=min(xs),max(xs);hair=px[ox+cx,oy+j+3]
        for y in range(0,j+1):
            for x in range(FW):px[ox+x,oy+y]=(0,0,0,0)
        for x in range(L+2,R-1):px[ox+x,oy+j]=OUT if (x<L+4 or x>R-4) else hair          # 새 정수리: 둥글게 두 줄
        for x in range(L+4,R-3):px[ox+x,oy+j-1]=OUT
        for x in range(L,R+1):
            if px[ox+x,oy+j+1][3]>10 and (x<L+2 or x>R-2):px[ox+x,oy+j+1]=OUT
            elif sum(px[ox+x,oy+j+1][:3])<140 or px[ox+x,oy+j+1][3]<10:px[ox+x,oy+j+1]=hair
def tang5():
    im=load('ch_r_tang5')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if .2<h<.48 and s>.2:return rgb(.39,l*.5,s*.75)
        if .03<h<.12 and s>.5 and l<.62 and y>=top+22:return rgb(.07,l*.5,.45)
        if l>.8 and y>=top+26:return rgb(.12,.72,.25)
        if .7<h<.92 and s>.3 and y<top+14:return rgb(.0,.12,.1)      # 올림머리의 보라 끈은 머리색으로
    each(im,fn);decap(im)
    P=(176,96,224,255);P2=(226,170,255,255);Y=(255,220,90,255)
    fl=lambda ax,ay:[(ax,ay-1,P),(ax-1,ay,P),(ax,ay,Y),(ax+1,ay,P),(ax,ay+1,P),(ax+1,ay-1,P2),(ax-1,ay+1,P2)]
    put(im,0,{0:fl(7,6),1:fl(4,6),3:fl(-7,6)})
    for c in range(3):                                   # 오른쪽 모습 = 왼쪽 모습을 뒤집은 것(올림머리 자르기가 오른쪽 그림에서는 잘 안 돼서)
        fr=im.crop((c*FW,FH,c*FW+FW,FH*2)).transpose(Image.FLIP_LEFT_RIGHT);im.paste(fr,(c*FW,FH*2))
    return im
# ── 전은자: 보라 치파오에 금 테두리, 머리 옆에 흰 여우 가면
def jeoneunja():
    im=load('ch_r_jeoneunja')
    def fn(p,x,y,d,top,cx):
        h,l,s=hls(p)
        if y>=top+24 and l>.72 and s<.6:return rgb(.12,.62,.85)
        if y>=top+24 and .1<l<.5 and not(.02<h<.11 and l>.4):return rgb(.78,l*1.15+.04,min(1,s+.42))
        if y<top+24 and l<.36 and l>.08:return rgb(.74,l*.95,min(1,s+.18))
    each(im,fn)
    Wt=(246,244,236,255);Rd=(206,52,60,255)
    m=lambda sx:[(sx*6,1,OUT),(sx*7,0,OUT),(sx*9,0,OUT),(sx*10,1,OUT),(sx*7,1,Wt),(sx*9,1,Wt),(sx*6,2,Wt),(sx*7,2,Wt),(sx*8,2,Wt),(sx*9,2,Wt),(sx*10,2,Wt),(sx*6,3,Wt),(sx*7,3,Rd),(sx*8,3,Wt),(sx*9,3,Rd),(sx*10,3,Wt),(sx*7,4,Wt),(sx*8,4,Wt),(sx*9,4,Wt),(sx*8,5,Wt),(sx*5,2,OUT),(sx*11,2,OUT),(sx*5,3,OUT),(sx*11,3,OUT),(sx*6,4,OUT),(sx*10,4,OUT),(sx*7,5,OUT),(sx*9,5,OUT),(sx*8,6,OUT),(sx*8,1,OUT)]
    put(im,0,{0:m(1),1:[(dx-3,dy,c) for dx,dy,c in m(1)],2:[(dx+3,dy,c) for dx,dy,c in m(-1)],3:[(dx-8,dy,c) for dx,dy,c in m(1)]})
    return im
# ── 뇌소: 삐죽삐죽한 머리, 청록 번개 가닥
def noeso():
    im=load('ch_r_noeso');px=im.load()
    T=(64,214,226,255);T2=(170,244,250,255)
    ZIG={-9:3,-8:1,-7:2,-6:0,-5:-1,-4:1,-3:0,-2:1,-1:-1,0:-2,1:-1,2:1,3:0,4:-1,5:1,6:0,7:2,8:1,9:3}   # 열마다 머리 윗선(머리 꼭대기 기준, 음수 = 더 위로 솟음)
    for d,c,ox,oy in frames(im):
        top,cx=geom(im,ox,oy);hair=px[ox+cx,oy+top+4];hi=tuple(min(255,v+26) for v in hair[:3])+(255,)
        for dx,z in ZIG.items():
            x=cx+dx
            if not(0<=x<FW):continue
            if px[ox+x,oy+top+4][3]<10 and abs(dx)<9:continue
            for y in range(0,top+4):
                yy=top+z
                if y<yy:px[ox+x,oy+y]=(0,0,0,0)
                elif y==yy:px[ox+x,oy+y]=OUT
                elif px[ox+x,oy+y][3]<10 or sum(px[ox+x,oy+y][:3])<150:px[ox+x,oy+y]=hi if (y==yy+1 and z<0) else hair
        side={0:(-1,1),3:(-1,1),1:(1,),2:(-1,)}[d]                       # 옆으로 뻗친 가닥(옆모습은 뒤통수 쪽만)
        for sx in side:
            for ry,ln in ((5,3),(9,2)):
                y=top+ry;ex=None
                for x in (range(cx,FW) if sx>0 else range(cx,-1,-1)):
                    if px[ox+x,oy+y][3]<10:ex=x;break
                if ex is None:continue
                for k in range(ln):
                    x=ex+sx*k
                    if 0<=x<FW:px[ox+x,oy+y]=hair if k<ln-1 else OUT
                    if 0<=x<FW and k<ln-1 and px[ox+x,oy+y-1][3]<10:px[ox+x,oy+y-1]=OUT
                    if 0<=x<FW and k<ln-1 and px[ox+x,oy+y+1][3]<10:px[ox+x,oy+y+1]=OUT
        if d==0:                                                           # 귀밑으로 내려온 옆머리(짧은 머리의 여자 검객으로 읽히게)
            xs=[x for x in range(FW) if px[ox+x,oy+top+9][3]>10];L,R=min(xs),max(xs)
            for ry in range(14,21):
                y=top+ry;tp=ry-18
                for sx,E in ((1,L),(-1,R)):
                    o=max(0,tp);px[ox+E+sx*o,oy+y]=OUT
                    for k in range(1,3-o):px[ox+E+sx*(o+k),oy+y]=hair
            for sx,E in ((1,L),(-1,R)):px[ox+E+sx*2,oy+top+21]=OUT
        st={0:[(3,1),(4,2),(3,3),(4,4),(5,5),(4,6),(5,7),(4,8)],1:[(-5,1),(-4,2),(-5,3),(-4,4),(-5,5),(-6,6)],2:[(5,1),(4,2),(5,3),(4,4),(5,5),(6,6)]}.get(d,[])
        for i,(dx,dy) in enumerate(st):
            x,y=cx+dx,top+dy
            if 0<=x<FW and px[ox+x,oy+y][3]>10:px[ox+x,oy+y]=T2 if i%3==1 else T
    return im
JOBS={'wicheongrang':wicheongrang,'ice5':ice5,'danchaeun':danchaeun,'cheongseong5':cheongseong5,'tang5':tang5,'jeoneunja':jeoneunja,'noeso':noeso}
if __name__=='__main__':
    for k,f in JOBS.items():f().save(ART+'ch_r_'+k+'.png');print('ch_r_'+k)
