# 신규 ★5 3기 15명의 임시 인게임 도트: 같은 문파 여성 도트의 옷 색만 일러스트 쪽으로 바꿔 art/ch_n_<id>.png 로 쓴다(임시 — 특징 찍기는 나중에)
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foe_art import load,recolor,save,cloth
# id: (바탕 도트, 옷 색상(도), 채도 배율·더하기, 밝기 배율)
T={'seodohwa':('huaF',338,.75,.1,1.08),'wicheongrang':('jongF',228,1.3,.15,.62),'yusoyo':('wudangF',215,.25,0,1.12),'bangsohong':('gongdongF',26,1.5,.2,1.1),
   'myoeum':('emeiF',272,.45,.05,1.12),'biyeon':('kunlunF',205,.5,.05,1.12),'sodam':('cheongseongF',105,1.0,.1,.72,29),'danchaeun':('jeomchangF',352,1.2,.15,.82),
   'gwakdan':('gongdongF',24,1.1,.15,.55),'mukran':('demonF',275,.6,0,.34),'hongra':('bloodF',356,1.3,.2,.95),'jeoneunja':('sadoF',8,1.1,.2,.6),
   'donga':('iceF',205,.2,0,1.2),'churyeong':('beggarF',282,.7,.1,.62),'dangsua':('girl',135,1.1,.2,.5,31)}
def run():
    for id,t in T.items():
        b,h,sm,sa,vm=t[:5];y0=t[5] if len(t)>5 else 22
        if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','ch_'+b+'.png')):print('바탕 없음',b);continue
        save(recolor(load(b),cloth(lambda H,S,V,y,h=h,sm=sm,sa=sa,vm=vm,y0=y0:(h,min(1,S*sm+sa),min(1,V*vm)) if y>=y0 and S>.12 else None)),'n_'+id)
    print(len(T),'명')


# ── 일러스트 특징 찍기 (12/5): new5_art.py의 도우미(칸마다 얼굴을 찾아 그 둘레에 점을 찍는다)를 빌려 쓴다. 줄 0 정면 · 1 왼쪽 · 2 오른쪽 · 3 뒤 ──
from PIL import Image
from foe_art import D,hsv,is_skin
from new5_art import cells,put,face,long_hair,hands,dot_top,despeckle,HAIR,HAIR2
def P(n):return Image.open(D+'ch_n_'+n+'.png').convert('RGBA')
def hair_color(im,col,dark):
    """머리카락(머리 쪽의 어두운 점)을 다른 색으로."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        yb=face(pts)[3]+2 if len(pts)>=8 else top+18;fb=face(pts) if len(pts)>=8 else None
        for y in range(top,min(ch,yb+(14 if r==3 else 0))):
            for x in range(cw):
                p=px[x0+x,y0+y]
                if p[3]<200 or is_skin(p):continue
                if fb and fb[0]<=x<=fb[1] and fb[2]<=y<=fb[3]:continue   # 눈·입은 그대로
                h,s,v=hsv(p)
                if v<.5 and s<.6:px[x0+x,y0+y]=dark if v<.26 else col
    return im
def band(im,col,dy=-1,rows=2,wide=1):
    """이마의 머리띠·머릿수건(얼굴 위쪽 가로줄)."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if len(pts)<8:
            if r==3:
                for y in range(top+5+dy,top+5+dy+rows):
                    for x in range(hx[0],hx[1]+1):put(px,x0,y0,cw,ch,x,y,col,'solid')
            continue
        xl,xr,ya,yb,cx=face(pts)
        ye=min(ya+dy,top+9)   # 옆모습은 앞머리 때문에 얼굴이 눈높이부터 잡히므로 머리 위에서도 잰다
        for y in range(ye-rows+1,ye+1):
            for x in range(xl-wide,xr+wide+1):put(px,x0,y0,cw,ch,x,y,col,'solid')
    return im
def cap(im,col,shade,n=5):
    """머리 윗부분을 덮는 수건·머리 장식(위에서 n줄)."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        for y in range(top,top+n):
            for x in range(cw):put(px,x0,y0,cw,ch,x,y,shade if (y==top+n-1 or x%5==0) else col,'solid')
    return im
def collar(im,col,shade,rows=2,tail=0):
    """목도리·털깃(얼굴 바로 아래 가로줄). tail이면 뒤로 길게 날린다."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if len(pts)<8:
            if r==3:
                for y in range(top+15,top+15+rows):
                    for x in range(hx[0]+1,hx[1]):put(px,x0,y0,cw,ch,x,y,col,'solid')
                for k in range(tail):put(px,x0,y0,cw,ch,(hx[0]+hx[1])//2+(k%2),top+17+k,col if k%3 else shade,'solid')
            continue
        xl,xr,ya,yb,cx=face(pts)
        for y in range(yb+1,yb+1+rows):
            for x in range(xl-1,xr+2):put(px,x0,y0,cw,ch,x,y,col if (x+y)%3 else shade,'solid')
        if tail and r in (1,2):
            s=1 if r==1 else -1;bx=xr+2 if r==1 else xl-2
            for k in range(tail):put(px,x0,y0,cw,ch,bx+s*(k//2),yb+1+k//3,col if k%3 else shade)
    return im
def apron(im,col,shade,top_d=5,n=13,half=4):
    """앞치마: 정면은 몸 한가운데 넓게, 옆모습은 앞쪽에 좁게."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        if r==3 or len(pts)<8:continue
        xl,xr,ya,yb,cx=face(pts)
        xs=range(cx-half,cx+half+1) if r==0 else range(xl-1,xl+3) if r==1 else range(xr-2,xr+2)
        for y in range(yb+top_d,min(ch-5,yb+top_d+n)):
            for x in xs:
                p=px[x0+x,y0+y] if 0<=x<cw else (0,0,0,0)
                if p[3]>40 and not is_skin(p):px[x0+x,y0+y]=shade if (x==xs[0] or x==xs[-1] or y==yb+top_d+n-1) else col
    return im
def side_dots(im,col,dy=7,n=2,out=0):
    """머리 양옆의 리본·귀마개·양 갈래."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        xs=[hx[0]-out,hx[1]+out] if r in (0,3) else [hx[1]+out] if r==1 else [hx[0]-out]
        for x in xs:
            for yy in range(top+dy,top+dy+n):
                for xx in (x,x+(1 if x>cw//2 else -1)):put(px,x0,y0,cw,ch,xx,yy,col)
    return im
def tails(im,n=9,col=HAIR):
    """양 갈래 머리: 머리 양옆에서 아래로."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        xs=[hx[0]-1,hx[1]+1] if r in (0,3) else [hx[1]+1] if r==1 else [hx[0]-1]
        for x in xs:
            for k in range(n):put(px,x0,y0,cw,ch,x+(k%3==2)*(1 if x>cw//2 else -1),top+8+k,col if k%4 else HAIR2)
    return im
def patches(im,cols,every=31):
    """기운 누더기: 옷 군데군데 다른 색 점."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        k=0
        for y in range(top+22,ch-4):
            for x in range(cw):
                p=px[x0+x,y0+y]
                if p[3]<200 or is_skin(p):continue
                if (x*7+y*13+r*3)%every==0:
                    c=cols[k%len(cols)];k+=1
                    for dx,dy in((0,0),(1,0),(0,1)):put(px,x0,y0,cw,ch,x+dx,y+dy,c,'solid')
    return im
def waist(im,col,dy=14,every=2):
    """허리의 엽전 꿰미·띠."""
    for px,r,x0,y0,cw,ch,top,pts,hx in cells(im):
        base=(face(pts)[3] if len(pts)>=8 else top+14)+dy
        for x in range(cw):
            if x%every==0:put(px,x0,y0,cw,ch,x,base,col,'solid')
    return im
def fix():
    PINK=(240,130,170,255);CREAM=(236,226,200,255);CRSH=(196,182,150,255);WHITE=(244,244,248,255);WSH=(200,206,220,255)
    save(side_dots(apron(P('seodohwa'),CREAM,CRSH),PINK,dy=8,n=3),'n_seodohwa')                                                    # 앞치마 · 분홍 댕기
    save(long_hair(P('wicheongrang'),13),'n_wicheongrang')                               # 높이 묶어 길게 내린 머리
    save(long_hair(P('yusoyo'),14),'n_yusoyo')                                                                                     # 풀어 헤친 긴 머리
    save(band(P('bangsohong'),(214,52,52,255),dy=-2),'n_bangsohong')                                                                     # 붉은 머리띠
    save(dot_top(long_hair(hair_color(P('myoeum'),(196,198,210,255),(150,152,168,255)),12,(196,198,210,255)),(200,150,230,255)),'n_myoeum')   # 긴 은회색 머리 · 연보라 꽃
    save(collar(P('biyeon'),(110,160,230,255),(70,110,190,255),rows=2,tail=8),'n_biyeon')                                           # 길게 날리는 푸른 목도리
    save(apron(cap(P('sodam'),(226,232,206,255),(180,190,160,255),4),CREAM,CRSH),'n_sodam')                                         # 머릿수건 · 앞치마
    save(dot_top(long_hair(P('danchaeun'),12),(226,230,238,255)),'n_danchaeun')                                                     # 은 머리 장식 · 긴 머리
    save(hands(apron(P('gwakdan'),(110,72,46,255),(74,48,32,255),top_d=4,n=14),(120,112,108,255),(64,58,56,255),big=True),'n_gwakdan') # 가죽 앞치마 · 쇠 권갑
    save(apron(band(P('mukran'),WHITE,dy=-5,rows=1,wide=0),(226,220,236,255),(170,160,190,255),top_d=7,n=10,half=3),'n_mukran')       # 흰 머리 장식 · 시녀 앞치마
    save(dot_top(long_hair(P('hongra'),13),(226,40,60,255)),'n_hongra')                                                             # 붉은 꽃 · 긴 머리
    save(waist(dot_top(P('jeoneunja'),(240,200,80,255)),(240,200,80,255)),'n_jeoneunja')                                            # 금 비녀 · 엽전 허리끈
    save(side_dots(collar(P('donga'),WHITE,WSH,rows=3),(150,200,240,255),dy=8,n=3),'n_donga')                                       # 털깃 · 귀마개
    save(patches(tails(P('churyeong'),9),[(206,70,60,255),(90,150,90,255),(226,190,90,255),(90,120,190,255)]),'n_churyeong')          # 양 갈래 · 알록달록 누더기
    save(dot_top(long_hair(hair_color(P('dangsua'),(34,30,38,255),(22,20,26,255)),13,(34,30,38,255)),(220,224,232,255)),'n_dangsua')   # 긴 검은 머리 · 바늘


if __name__=='__main__':run();fix();print('3기 15명 도트 만듦(특징 찍음)')
