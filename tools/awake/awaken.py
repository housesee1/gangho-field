# 각성 그림을 코드로 만든다: 확정 그림의 인물은 한 점도 건드리지 않고(얼굴·화질 그대로), 등 뒤에 문양 빛·빛줄기·기운·빛 가루를 얹는다.
import sys,math,random,json
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
def hexc(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in (0,2,4))
def screen(a,b):return 255-((255-a.astype(np.float32))*(255-b.astype(np.float32))/255)
def halo(W,H,cx,cy,R,n,col,col2,kind,seed):
    S=2;im=Image.new('RGB',(W*S,H*S),(0,0,0));d=ImageDraw.Draw(im);cx*=S;cy*=S;R*=S;rnd=random.Random(seed)
    def ring(r,w,c):d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=c,width=max(1,int(w*S)))
    def pt(a,r):return (cx+math.cos(a)*r,cy+math.sin(a)*r)
    ring(R,5,col);ring(R*.93,1.5,col2);ring(R*.62,3,col);ring(R*.56,1.2,col2);ring(R*1.12,1.2,col2)
    for k in range(n):
        a=k/n*math.tau-math.pi/2;b=a+math.pi/n
        if kind=='petal':     # 꽃잎: 안쪽 고리에서 바깥 고리까지 둥근 잎
            px,py=pt(a,R*.78);rr=R*.2;d.ellipse([px-rr,py-rr,px+rr,py+rr],outline=col,width=3*S);px,py=pt(b,R*.4);rr=R*.12;d.ellipse([px-rr,py-rr,px+rr,py+rr],outline=col2,width=2*S)
        elif kind=='star':    # 별자리: 꼭짓점을 잇는 선과 점
            p1,p2,p3=pt(a,R*1.0),pt(b,R*.74),pt(a,R*.62);d.line([p1,p2,pt(a+math.tau/n,R)],fill=col,width=2*S);d.line([p2,p3],fill=col2,width=S)
            for p,rr in((p1,7),(p2,5),(p3,4)):d.ellipse([p[0]-rr*S,p[1]-rr*S,p[0]+rr*S,p[1]+rr*S],fill=(255,255,255))
        elif kind=='blade':   # 뾰족한 날: 바깥으로 뻗는 세모
            d.polygon([pt(a-.5/n*math.pi,R*.66),pt(a,R*1.22),pt(a+.5/n*math.pi,R*.66)],outline=col,width=3*S);d.line([pt(b,R*.62),pt(b,R*.98)],fill=col2,width=2*S)
        elif kind=='wheel':   # 바퀴: 바큇살과 구슬
            d.line([pt(a,R*.62),pt(a,R)],fill=col,width=3*S);p=pt(b,R*.81);rr=R*.07;d.ellipse([p[0]-rr,p[1]-rr,p[0]+rr,p[1]+rr],outline=col2,width=2*S);p=pt(a,R*1.06);rr=5*S;d.ellipse([p[0]-rr,p[1]-rr,p[0]+rr,p[1]+rr],fill=col)
        d.line([pt(a,R*.2),pt(a,R*.56)],fill=col2,width=S)
    ring(R*.2,2,col)
    return im.resize((W,H),Image.LANCZOS)
def rays(W,H,cx,cy,col,seed,n=26):
    im=Image.new('RGB',(W,H),(0,0,0));d=ImageDraw.Draw(im);rnd=random.Random(seed);L=max(W,H)*1.6
    for k in range(n):
        a=rnd.random()*math.tau;w=rnd.uniform(.012,.05);v=rnd.uniform(.25,.7);c=tuple(int(x*v) for x in col)
        d.polygon([(cx,cy),(cx+math.cos(a-w)*L,cy+math.sin(a-w)*L),(cx+math.cos(a+w)*L,cy+math.sin(a+w)*L)],fill=c)
    return im.filter(ImageFilter.GaussianBlur(10))
def awaken(src,maskf,out,face,col,col2,kind,n,seed=7,R=None):
    base=Image.open(src).convert('RGB');W,H=base.size;m=Image.open(maskf).convert('L').resize((W,H))
    mf=np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)),np.float32)[...,None]/255     # 인물 = 1
    fx,fy,fw,fh=face;cx,cy=fx+fw/2,fy+fh*.55;R=R or min(W*.47,max(fw*2.1,250));c1,c2=hexc(col),hexc(col2)
    A=np.asarray(base,np.float32)
    # 배경: 살짝 어둡게 + 색 기운
    r2=np.hypot(*np.meshgrid(np.arange(W)-cx,np.arange(H)-cy));vig=np.clip(1-r2/(H*.9),0,1)[...,None]
    bg=A*(.5+.28*vig)+np.array(c1,np.float32)*(.06+.1*vig)
    h=halo(W,H,cx,cy,R,n,c1,c2,kind,seed);hb=np.asarray(h,np.float32);g1=np.asarray(h.filter(ImageFilter.GaussianBlur(6)),np.float32);g2=np.asarray(h.filter(ImageFilter.GaussianBlur(26)),np.float32)
    ry=np.asarray(rays(W,H,cx,cy,c1,seed),np.float32)*np.clip(1.15-r2/(H*.75),0,1)[...,None]
    core=np.exp(-(r2/(R*.75))**2)[...,None]*np.array([255,250,235],np.float32)*.55+np.exp(-(r2/(R*1.5))**2)[...,None]*np.array(c1,np.float32)*.5
    bg=screen(screen(screen(screen(bg,ry*.55),core),g2*1.6),np.clip(hb*1.1+g1*1.3,0,255))
    out_=bg*(1-mf)+A*mf
    # 인물: 가장자리에 빛이 감긴다(테두리 빛) + 아주 약한 화사함
    md=np.asarray(m.filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(16)),np.float32)[...,None]/255;aura=np.clip(md-mf,0,1)
    out_=screen(out_,aura*np.array(c1,np.float32)*.9)
    er=np.asarray(m.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(5)),np.float32)[...,None]/255;rim=np.clip(mf-er,0,1)*np.clip(1.2-r2/(H*.6),0,1)[...,None]
    out_=screen(out_,rim*(np.array(c2,np.float32)*.5+90))
    out_=out_*(1-mf*.0)+ (np.clip((out_-128)*1.05+132,0,255)-out_)*mf*.6
    # 빛 가루(앞쪽)
    rnd=random.Random(seed+1);p=Image.new('RGB',(W,H),(0,0,0));d=ImageDraw.Draw(p)
    for k in range(150):
        x=rnd.random()*W;y=H*(1-rnd.random()**1.6*1.0);r=rnd.choice([1,1,1.5,2,2.5,3.5]);c=c2 if rnd.random()<.5 else (255,244,214);d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    pa=np.asarray(p,np.float32);pg=np.asarray(p.filter(ImageFilter.GaussianBlur(5)),np.float32)
    out_=screen(out_,np.clip(pa+pg*2.2,0,255))
    Image.fromarray(np.clip(out_,0,255).astype(np.uint8)).save(out,quality=95);return out
if __name__=='__main__':
    a=sys.argv;awaken(a[1],a[2],a[3],json.loads(a[4]),a[5],a[6],a[7],int(a[8]))
