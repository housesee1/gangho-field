# 신규 ★5 15명의 인게임 도트: 기존 도트를 색 바꾸고 조금 손봐서 art/ch_n_<id>.png 로 쓴다(임시 — 일러스트가 오면 그에 맞춰 다시 손본다)
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foe_art import load,recolor,mask,scale,save,cloth,hsv,rgb,D
from PIL import Image
def src(n):return Image.open(D+'../art_src/ch_'+n+'.png').convert('RGBA')
def hair_streak(im,col,side=1):
    """머리 한쪽에 흰 가닥: 머리 윗부분의 어두운 점 가운데 한쪽 세로줄 둘을 밝게."""
    px=im.load();w,h=im.size;cw,ch=w//3,h//4
    for r in range(4):
        for c in range(3):
            x0,y0=c*cw,r*ch;top=next((y for y in range(ch) if any(px[x0+x,y0+y][3]>40 for x in range(cw))),0)
            xs=[x for x in range(cw) if any(px[x0+x,y0+y][3]>40 for y in range(top,top+10))]
            if not xs:continue
            cx=(min(xs)+max(xs))//2+side*4
            for y in range(top+1,top+13):
                for x in (cx,cx+1):
                    p=px[x0+x,y0+y]
                    if p[3]>200 and 56<=max(p[:3])<150:px[x0+x,y0+y]=col
    return im
def run():
    save(hair_streak(recolor(load('huaD'),cloth(lambda h,s,v,y:(338,min(1,s*1.5+.2),v*.62) if (h>300 or h<25) and s>.12 and y>=24 else (0,0,v*.92) if y>=24 and s<.12 else None)),(226,226,232,255)),'n_jinmugyeol')
    save(recolor(load('jongF'),cloth(lambda h,s,v,y:(226,min(1,s*1.2),v*.7) if 190<=h<=260 and y>=24 else (28,.5,v*.62) if y>=24 and s<.15 and v>.7 else None)),'n_yukchuyeong')
    save(recolor(load('wudangF'),cloth(lambda h,s,v,y:(220,.12,v*.3) if 180<=h<=260 and s>.15 and y>=24 else None)),'n_baegunha')
    save(recolor(load('gongdongF'),cloth(lambda h,s,v,y:(26,min(1,s*1.5+.15),min(1,v*1.05)) if 25<=h<=60 and y>=24 else None)),'n_seokyeon')
    save(recolor(load('emeiF'),cloth(lambda h,s,v,y:(268,s*.75,min(1,v*1.06)) if 240<=h<=320 and y>=22 else (200,.25,v) if 30<=h<=70 and s>.4 and y<22 else None)),'n_neungun')
    save(hair_streak(recolor(load('kunlunF'),cloth(lambda h,s,v,y:(196,min(1,s*1.6+.15),v) if 170<=h<=240 and y>=22 else None)),(240,246,255,255),-1),'n_noeso')
    save(mask(recolor(load('cheongseongF'),cloth(lambda h,s,v,y:(140,min(1,s*1.1+.1),v*.52) if 70<=h<=170 else None)),(44,52,48,255),(30,36,34,255),half=True),'n_jugyeong')
    save(recolor(src('jeomchangF'),cloth(lambda h,s,v,y:(h+16+(8 if y>40 else 0),min(1,s*1.1),min(1,v*1.08)) if (h<=20 or h>=340) and s>.4 and y>=24 else None)),'n_yeomha')
    save(scale(recolor(load('gongdongF'),cloth(lambda h,s,v,y:(46,min(1,s*1.3+.25),min(1,v*1.5+.1)) if 25<=h<=60 and 24<=y<38 else (28,.5,v*.5) if 25<=h<=60 and y>=38 else None)),1.1),'n_cheolyeonhwa')   # 노란 윗옷 · 갈색 바지
    save(recolor(load('demonD'),cloth(lambda h,s,v,y:(352,min(1,s*1.2+.1),v*.9) if (h<25 or h>330) and s>.3 else (350,.3,v*.55) if s<.3 and v>.3 and y>=24 else None)),'n_samuheun')
    save(recolor(load('bloodF'),cloth(lambda h,s,v,y:(0,.06,min(1,v*1.9+.2)) if (h<20 or h>340) and s>.4 and 26<=y<44 else None)),'n_baeksaui')
    save(mask(recolor(load('sadoF'),cloth(lambda h,s,v,y:(38,min(1,s*1.25+.1),min(1,v*1.12)) if y>=24 else None)),(244,240,232,255),(206,70,60,255),half=True),'n_cheonmyeonho')
    save(recolor(load('iceD'),cloth(lambda h,s,v,y:(214,.3,v*.62) if y>=26 and v>.5 else None)),'n_hanwol')
    save(recolor(load('beggarD'),cloth(lambda h,s,v,y:(24,s*.9,v*.74) if y>=24 else (20,.25,v*.8) if v<.6 else None)),'n_nosam')
    save(recolor(src('tang5'),cloth(lambda h,s,v,y:(h,s,v*.8) if 70<=h<=170 else None)),'n_dangsoroe')

# ── 일러스트에 맞춰 찍어 넣는 특징 (12/4): 칸마다 머리(살색 덩어리)를 찾아 그 둘레에 점을 찍는다. 줄 0 정면 · 1 왼쪽 · 2 오른쪽 · 3 뒤 ──
from foe_art import is_skin
HAIR=(52,40,38,255);HAIR2=(84,66,60,255)
def cells(im):
    w,h=im.size;cw,ch=w//3,h//4;px=im.load()
    for r in range(4):
        for c in range(3):
            x0,y0=c*cw,r*ch;top=next((y for y in range(ch) if any(px[x0+x,y0+y][3]>40 for x in range(cw))),0)
            cnt=lambda y:sum(1 for x in range(cw) if is_skin(px[x0+x,y0+y]));ya=next((y for y in range(top+5,min(ch,top+22)) if cnt(y)>=(6 if r!=3 else 99)),None);pts=[]
            if ya is not None:
                yb=ya
                while yb+1<ch and cnt(yb+1)>=4 and yb-ya<12:yb+=1
                pts=[(x,y) for y in range(ya,yb+1) for x in range(cw) if is_skin(px[x0+x,y0+y])]
            xs=[x for x in range(cw) if any(px[x0+x,y0+y][3]>40 for y in range(top,min(ch,top+20)))]
            yield px,r,x0,y0,cw,ch,top,pts,(min(xs),max(xs)) if xs else (0,cw-1)
def put(px,x0,y0,cw,ch,x,y,col,only=None):
    if 0<=x<cw and 0<=y<ch:
        p=px[x0+x,y0+y]
        if only=='solid' and p[3]<40:return
        if only=='empty' and p[3]>40:return
        px[x0+x,y0+y]=col
def face(pts):
    xs=[x for x,y in pts];ys=[y for x,y in pts];return min(xs),max(xs),min(ys),max(ys),(min(xs)+max(xs))//2
def beard(im,col=HAIR,stub=False):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts)
        for x,y in pts:
            fr=(r==0 and abs(x-cx)<=5) or (r==1 and x<=cx) or (r==2 and x>=cx)
            if fr and y>=yb-(0 if stub else 1):px[x0+x,y0+y]=col
            elif fr and not stub and y==yb-2 and abs(x-cx)>=3:px[x0+x,y0+y]=col
    return im
def long_hair(im,n=11,col=HAIR):
    """어깨 아래로 흘러내린 긴 머리: 정면은 얼굴 양옆, 옆모습은 뒤쪽, 뒷모습은 등 한가운데."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3:
            xs=[x for x in range(cw) if px[x0+x,y0+top+9][3]>40];m=(min(xs)+max(xs))//2 if xs else cw//2;[put(px,x0,y0,cw,ch,x,y,HAIR2 if x%4==0 else col,'solid') for y in range(top+8,top+12+n+6) for x in range(m-6,m+7)];continue
        if len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts);cols=[xl-2,xl-1,xr+1,xr+2] if r==0 else [xr+1,xr+2,xr+3] if r==1 else [xl-3,xl-2,xl-1]
        for y in range(yb-1,yb+n):
            for x in cols:put(px,x0,y0,cw,ch,x,y,col if (x+y)%4 else HAIR2,'solid')
    return im
def streak2(im,side=1,col=(232,234,240,255)):
    """머리 한쪽의 흰 가닥(정면·옆·뒤 모두). 어두운 머리 점만 밝힌다."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        a,b=hx;xc=(b-2 if side>0 else a+2) if r in(0,3) else (a+b)//2+1
        if r==3:xc=a+b-xc
        if r in(1,2):continue
        for y in range(top+2,top+12):
            for x in (xc-1,xc):
                if 0<=x<cw:
                    p=px[x0+x,y0+y]
                    if p[3]>200 and max(p[:3])<140 and not is_skin(p):px[x0+x,y0+y]=col
    return im
def hands(im,col,dark,big=False):
    """손(몸통 쪽 살색)을 권갑 색으로. big이면 한 점씩 키운다."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if len(pts)<8:continue
        ref=sorted(px[x0+x,y0+y][:3] for x,y in pts)[len(pts)//2]   # 얼굴 살색과 가까운 점만 손으로 본다(옷이 살색 비슷한 인물 때문)
        hp=[(x,y) for y in range(max(top+27,face(pts)[3]+5),ch) for x in range(cw) if is_skin(px[x0+x,y0+y]) and sum(abs(px[x0+x,y0+y][k]-ref[k]) for k in range(3))<60]
        for x,y in hp:
            px[x0+x,y0+y]=col
            if big:
                for dx,dy in((-1,0),(1,0),(0,1),(0,-1)):put(px,x0,y0,cw,ch,x+dx,y+dy,dark)
        for x,y in hp:px[x0+x,y0+y]=col
    return im
def goggles(im):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts);y=ya-1
        for x in range(xl-1,xr+2):
            for yy in (y,y+1):put(px,x0,y0,cw,ch,x,yy,(70,54,40,255),'solid')
        for lx in ([cx-4,cx-3,cx+2,cx+3] if r==0 else [xl,xl+1] if r==1 else [xr-1,xr]):
            put(px,x0,y0,cw,ch,lx,y,(150,226,240,255));put(px,x0,y0,cw,ch,lx,y+1,(96,170,196,255))
    return im
def dot_top(im,col,dy=1):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        cx=(hx[0]+hx[1])//2
        for x in (cx,cx+1):
            for y in (top+dy,top+dy+1):put(px,x0,y0,cw,ch,x,y,col,'solid')
    return im
def nose(im,col=(214,84,70,255)):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts);put(px,x0,y0,cw,ch,cx if r==0 else xl if r==1 else xr,(ya+yb)//2+1,col)
    return im
def gourd(im):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        a,b=hx;x=b-3 if r in(0,2) else a+3;y=top+36
        for dx,dy,c in((0,0,(196,128,60,255)),(1,0,(196,128,60,255)),(0,1,(160,96,44,255)),(1,1,(160,96,44,255)),(0,-1,(120,40,36,255))):put(px,x0,y0,cw,ch,x+dx,y+dy,c,'solid')
    return im
def unband(im,pred,col=HAIR):
    """머리 쪽의 리본·머리띠 색을 머리색으로 지운다."""
    return recolor(im,lambda h,s,v,y,sk:None if sk or y>=26 or not pred(h,s,v) else (10,.25,.22+v*.12))
def strip_ribbon(im,light=lambda p:p[0]>150 and p[1]>150 and p[2]>130):
    """머리 옆으로 튀어나온 밝은 리본을 지운다(머리 덩어리에서 떨어진 밝은 점과 그 테두리)."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        xs=[x for x in range(cw) if px[x0+x,y0+top+12][3]>40];
        if not xs:continue
        a,b=min(xs),max(xs)
        for y in range(top,top+13):
            for x in range(cw):
                if (x<a-1 or x>b+1) and px[x0+x,y0+y][3]>40:px[x0+x,y0+y]=(0,0,0,0)
        for y in range(top,top+13):
            for x in range(a-1,b+2):
                if 0<=x<cw and light(px[x0+x,y0+y]) and not is_skin(px[x0+x,y0+y]):px[x0+x,y0+y]=HAIR
    return im
def coat(im,col=(150,34,58,255),dark=(108,22,44,255),keep=3):
    """밝은 옷을 겉옷 색으로 덮되 몸 한가운데(속옷)는 남긴다."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        ys=range(top+21,ch-6);xs=[x for x in range(cw) if px[x0+x,y0+top+28][3]>40]
        if not xs:continue
        m=(min(xs)+max(xs))//2
        for y in ys:
            for x in range(cw):
                p=px[x0+x,y0+y]
                if p[3]>200 and p[0]>190 and p[1]>170 and p[2]>140 and (r==3 or abs(x-m)>keep):px[x0+x,y0+y]=dark if (p[0]<232 or (x+y)%7==0) else col
    return im
def unpink(im):
    """머리 쪽의 분홍 머리띠·끈: 머리 덩어리 안은 머리색으로, 밖으로 뻗은 끈은 지운다."""
    import colorsys
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        xs=[x for x in range(cw) if max(px[x0+x,y0+top+3][:3])<120 and px[x0+x,y0+top+3][3]>40] or [cw//2];m=(min(xs)+max(xs))//2
        for y in range(top,top+19):
            for x in range(cw):
                q=px[x0+x,y0+y]
                if q[3]<40:continue
                H,S,V=colorsys.rgb_to_hsv(q[0]/255,q[1]/255,q[2]/255);H*=360
                pinkish=(H>315 or H<12) and S>.18 and V>.45
                if abs(x-m)>10 and (pinkish or r!=0 or True) and y<top+17 and not is_skin(q):px[x0+x,y0+y]=(0,0,0,0)
                elif pinkish and not is_skin(q):px[x0+x,y0+y]=HAIR if V<.8 else HAIR2
    return im
def locks(im,n=11,col=HAIR):
    """정면: 얼굴 양옆에서 어깨 위로 흘러내린 머리 가닥(옷 위에 덧그린다)."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r!=0 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts)
        for y in range(yb-3,yb+n):
            for x in (xl-3,xl-2,xr+2,xr+3):put(px,x0,y0,cw,ch,x,y,HAIR2 if (x==xl-2 or x==xr+2) and y%3==0 else col)
    return im
def stubble(im,col=(168,124,104,255)):
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts)
        for x,y in pts:
            if y>=yb-1 and ((r==0 and abs(x-cx)<=4) or (r==1 and x<=cx) or (r==2 and x>=cx)):px[x0+x,y0+y]=col
    return im
def short_hair(im):
    """턱 아래로 내려온 옆머리와 머리 옆으로 늘어진 리본을 잘라 짧은 머리로."""
    import colorsys
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if len(pts)<8:
            xs=[x for x in range(cw) if px[x0+x,y0+top+8][3]>40]
            if not xs:continue
            cx=(min(xs)+max(xs))//2;xl,xr,yb=cx-7,cx+7,top+22
        else:xl,xr,ya,yb,cx=face(pts)
        for y in range(top,min(ch,yb+16)):
            for x in range(cw):
                q=px[x0+x,y0+y]
                if q[3]<40 or is_skin(q) and abs(x-cx)<=8:continue
                H,S,V=colorsys.rgb_to_hsv(q[0]/255,q[1]/255,q[2]/255);hairish=V<.5 and S<.6
                if y<=yb+1:
                    if abs(x-cx)>(9 if r in(0,3) else 10):px[x0+x,y0+y]=(0,0,0,0)
                elif (hairish or (30<=H*360<=70 and V>.7 and S<.7)) and abs(x-cx)>7 and y<yb+12 and not(H*360>40 and S>.7):px[x0+x,y0+y]=(0,0,0,0)
    return im
def despeckle(im):
    """칸마다 가장 큰 덩어리만 남긴다(지우다 남은 부스러기 정리)."""
    px=im.load();w,h=im.size;cw,ch=w//3,h//4
    for r in range(4):
        for c in range(3):
            x0,y0=c*cw,r*ch;seen={};comps=[]
            for y in range(ch):
                for x in range(cw):
                    if px[x0+x,y0+y][3]>40 and (x,y) not in seen:
                        st=[(x,y)];seen[(x,y)]=1;comp=[]
                        while st:
                            a,b=st.pop();comp.append((a,b))
                            for dx in(-1,0,1):
                                for dy in(-1,0,1):
                                    q=(a+dx,b+dy)
                                    if 0<=q[0]<cw and 0<=q[1]<ch and q not in seen and px[x0+q[0],y0+q[1]][3]>40:seen[q]=1;st.append(q)
                        comps.append(comp)
            comps.sort(key=len)
            for comp in comps[:-1]:
                for a,b in comp:px[x0+a,y0+b]=(0,0,0,0)
    return im
def fix():
    P=lambda n:Image.open(D+'ch_n_'+n+'.png').convert('RGBA')
    pink=lambda h,s,v:(h>300 or h<20) and s>.25
    yel=lambda h,s,v:35<=h<=75 and v>.7
    save(despeckle(streak2(stubble(locks(long_hair(coat(unpink(P('jinmugyeol'))),12))),1)),'n_jinmugyeol')            # 풀어 내린 긴 머리 · 흰 가닥 · 짧은 수염
    save(unband(P('yukchuyeong'),lambda h,s,v:s<.2 and v>.75),'n_yukchuyeong')                              # 흰 리본을 머리색으로
    save(dot_top(P('baegunha'),(96,208,150,255)),'n_baegunha')                                              # 옥비녀
    save(hands(unband(P('seokyeon'),yel),(150,150,146,255),(96,96,94,255)),'n_seokyeon')                    # 돌 권갑
    save(streak2(P('noeso'),-1,(244,248,255,255)),'n_noeso')                                                # 한쪽 흰 머리
    save(hands(P('cheolyeonhwa'),(120,112,108,255),(64,58,56,255),big=True),'n_cheolyeonhwa')   # 큰 쇠 권갑 (짧은 머리로 자르는 것은 옆·뒤가 지저분해져 그만둠)   # 큰 쇠 권갑
    save(long_hair(P('samuheun'),8),'n_samuheun')                                                           # 헝클어진 긴 머리
    save(dot_top(P('baeksaui'),(210,40,50,255)),'n_baeksaui')                                               # 붉은 비녀
    save(gourd(nose(beard(P('nosam'),(74,58,50,255)))),'n_nosam')                                           # 수염 · 붉은 코 · 호리병
    save(goggles(P('dangsoroe')),'n_dangsoroe')                                                             # 이마의 보안경
if __name__=='__main__':run();fix();print('신규 15명 도트 만듦(특징 찍음)')
