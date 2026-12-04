# 적 도트 변형: art/ 의 기존 도트를 읽어 색을 바꾸고 가면을 씌워 새 이름(ch_x_*, ch_B_*)으로 쓴다. 원본은 건드리지 않는다.
from PIL import Image
import colorsys,os
D=os.path.dirname(os.path.abspath(__file__))+'/../art/'
def load(n):return Image.open(D+'ch_'+n+'.png').convert('RGBA')
def hsv(p):return colorsys.rgb_to_hsv(p[0]/255,p[1]/255,p[2]/255)
def rgb(h,s,v,a=255):
    r,g,b=colorsys.hsv_to_rgb((h%360)/360,min(1,max(0,s)),min(1,max(0,v)));return(int(r*255),int(g*255),int(b*255),a)
def is_skin(p):
    if p[3]<200:return False
    h,s,v=hsv(p);h*=360;return 8<=h<=42 and .1<=s<=.62 and v>=.62
def recolor(im,fn):
    px=im.load();w,h=im.size;ch=h//4
    for y in range(h):
        for x in range(w):
            p=px[x,y]
            if p[3]<40 or max(p[:3])<56:continue
            H,S,V=hsv(p);q=fn(H*360,S,V,y%ch,is_skin(p))
            if q:px[x,y]=rgb(q[0],q[1],q[2],p[3])
    return im
def mask(im,col,shade,smile=None,half=False,rows=(0,1,2)):
    """얼굴(머리 쪽 살색)을 가면 색으로 덮는다. 어두운 점(눈·윤곽)은 그대로 둬서 눈구멍이 된다. half=True면 눈 아래만(복면)."""
    px=im.load();w,h=im.size;cw,ch=w//3,h//4
    for r in rows:
        for c in range(3):
            x0,y0=c*cw,r*ch;top=next((y for y in range(ch) if any(px[x0+x,y0+y][3]>40 for x in range(cw))),0)
            pts=[(x,y) for y in range(top,min(ch,top+25)) for x in range(cw) if is_skin(px[x0+x,y0+y])]
            if len(pts)<8:continue
            ys=[y for x,y in pts];ya,yb=min(ys),max(ys);xs=[x for x,y in pts];cx=(min(xs)+max(xs))//2;mid=(ya+yb)//2+1
            for x,y in pts:
                if half and y<mid:continue
                px[x0+x,y0+y]=shade if y>=yb-1 or (half and y==mid) else col
            if smile and r==0:
                for dx in (-3,-2,-1,0,1,2,3):
                    yy=yb-2-(1 if abs(dx)==3 else 0)
                    if px[x0+cx+dx,y0+yy][3]>40:px[x0+cx+dx,y0+yy]=smile
            if smile and r in(1,2):
                s=-1 if r==1 else 1
                for i in range(3):
                    xx=cx+s*(1+i);yy=yb-2-(1 if i==0 else 0)
                    if 0<=xx<cw and px[x0+xx,y0+yy][3]>40:px[x0+xx,y0+yy]=smile
    return im
def spots(im,col):
    px=im.load();w,h=im.size
    for y in range(h):
        for x in range(w):
            p=px[x,y]
            if p[3]>200 and max(p[:3])>90 and ((x*7+y*13)%11==0 or (x*5+y*3)%17==0):px[x,y]=col
    return im
def scale(im,k):
    w,h=im.size;cw,ch=w//3,h//4;nw,nh=int(round(cw*k/2))*2,int(round(ch*k/2))*2;o=Image.new('RGBA',(nw*3,nh*4),(0,0,0,0))
    for r in range(4):
        for c in range(3):o.paste(im.crop((c*cw,r*ch,(c+1)*cw,(r+1)*ch)).resize((nw,nh),Image.NEAREST),(c*nw,r*nh))
    return o
def save(im,n):im.save(D+'ch_'+n+'.png')
cloth=lambda f:(lambda h,s,v,y,sk:None if sk else f(h,s,v,y))
WHITE=(240,236,224,255);WSH=(196,190,178,255);IRON=(132,142,158,255);ISH=(86,94,110,255);BLK=(44,40,48,255);BSH=(30,28,34,255);RED=(206,52,52,255);RSH=(150,30,36,255)
def run():
    # ── 겹치던 몹 ──
    save(recolor(load('thug'),cloth(lambda h,s,v,y:(200,max(s,.45),v*.9) if 12<=h<=50 and y>=24 else (185,.35,min(1,v*1.1)) if (h<12 or h>340) and s>.45 else None)),'x_pirate')
    save(recolor(load('thug2'),cloth(lambda h,s,v,y:(192,.5,min(1,v*1.5+.12)) if y>=22 else None)),'x_harpoon')
    save(recolor(load('snake'),lambda h,s,v,y,sk:(h+205,min(1,s*1.1),v) if 50<=h<=150 else None),'x_viper')
    save(recolor(load('wolf'),lambda h,s,v,y,sk:(28,.42,v*.92) if s<.3 else None),'x_dog')
    save(recolor(load('shaolinD'),cloth(lambda h,s,v,y:(265,.16,v*.55) if 15<=h<=50 and s>.4 else (0,.1,v*.3) if (h<15 or h>340) and s>.45 else None)),'x_fmonk')
    save(recolor(load('tang3'),cloth(lambda h,s,v,y:(285,min(1,s*1.2+.1),v*.9) if 60<=h<=180 else None)),'x_poisoner')
    dark=cloth(lambda h,s,v,y:(h,s*.8,v*.62))
    for n in ('sadoD','sadoM','bloodD','bloodM'):save(mask(recolor(load(n),dark),BLK,BSH,half=True),'x_'+n)
    # ── 무면회 ──
    save(mask(recolor(load('sadoD'),cloth(lambda h,s,v,y:(270,.3,v*.5))),WHITE,WSH),'x_maskA')
    save(mask(recolor(load('sadoD'),cloth(lambda h,s,v,y:(355,.55,v*.55))),RED,RSH),'x_maskE')
    save(mask(recolor(load('thug'),cloth(lambda h,s,v,y:(275,.45,v*.9) if (h<12 or h>340) and s>.45 else (250,.2,v*.55))),WHITE,WSH),'x_maskB')
    save(mask(recolor(load('daoist'),cloth(lambda h,s,v,y:(280,.4,v*.45) if v>.55 and s<.25 and y>=31 else None)),WHITE,WSH),'x_maskS')
    save(mask(recolor(load('boss'),cloth(lambda h,s,v,y:(218,.22,v*.95))),IRON,ISH),'x_iron')
    save(spots(recolor(load('wolf'),lambda h,s,v,y,sk:(38,.6,min(1,v*1.05)) if s<.3 else None),(64,44,30,255)),'x_panther')
    # ── 새 우두머리 ──
    jest=mask(recolor(load('bloodD'),cloth(lambda h,s,v,y:(282,min(1,s*.9),v*.95) if (h<20 or h>335) and s>.35 else (44,.7,min(1,v*1.2)) if s<.25 and v>.6 and y>=27 else None)),WHITE,WSH,smile=RED)
    save(scale(jest,1.15),'B_yunnan');save(jest,'x_clone')
    gen=recolor(load('chaeju'),cloth(lambda h,s,v,y:(220,.3,v*.9) if s>.12 else (220,.1,v)))
    save(scale(mask(gen.copy(),IRON,ISH),1.25),'B_guangxi');save(scale(mask(gen.copy(),IRON,ISH,half=True),1.25),'B_guangxi2')
    # ── 기존 우두머리 강조: 색을 짙게, 몸집 1.2배 ──
    deep=cloth(lambda h,s,v,y:(h,min(1,s*1.25+.04),v*.86))
    for n in ('chaeju','chief','boss','k_doksa','k_cheonmyeon','k_hyeolsu','ronin'):save(scale(recolor(load(n),deep),1.2),'B_'+n)
def ghost(im,hue,sat=.34):
    """망령: 한 가지 빛깔로 물들이고 살짝 비치게."""
    px=im.load();w,h=im.size
    for y in range(h):
        for x in range(w):
            p=px[x,y]
            if p[3]<40:continue
            H,S,V=hsv(p)
            px[x,y]=rgb(hue,sat*1.4,.16+V*.5,214) if max(p[:3])<56 else rgb(hue,sat*(.55+S*.6),min(1,V*.92+.14),206)
    return im
def ghosts():
    G=[('ronin',205,.34),('boss',40,.34),('k_hyeolsu',0,.42),('bloodD',110,.34),('daoist',190,.3),('chaeju',55,.4),('sadoD',225,.36),('tang5',320,.32),(None,28,.42),('chief',210,.08)]
    for i,(n,hue,sat) in enumerate(G):
        if n is None:
            m=mask(load('shaolinD'),(214,150,96,255),(150,92,56,255),smile=RED);save(ghost(m.copy(),hue,sat),'G_9c');save(scale(ghost(m,hue,sat),1.2),'G_9');continue
        save(scale(ghost(load(n),hue,sat),1.25 if i==9 else 1.2),'G_%d'%(i+1))
if __name__=='__main__':run();ghosts();print('적 도트 변형 끝')
