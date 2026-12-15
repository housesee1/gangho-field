# 새로 뽑은 그림(옷이 바뀐 것)에 확정 그림의 얼굴을 되돌려 붙인다.
import sys,json,cv2,numpy as np
orig,new,out=sys.argv[1:4];TONE=float(sys.argv[5]) if len(sys.argv)>5 else 1.0;fx,fy,fw,fh=json.loads(sys.argv[4])
A=cv2.imread(orig);B=cv2.imread(new);H,W=B.shape[:2];A=cv2.resize(A,(W,H),interpolation=cv2.INTER_LANCZOS4)
# 얼굴 둘레에서 두 그림의 어긋남(이동·크기·기울기)을 잰다
p=int(fw*.9);x0,y0,x1,y1=max(0,int(fx-p)),max(0,int(fy-p)),min(W,int(fx+fw+p)),min(H,int(fy+fh+p))
ga=cv2.cvtColor(A[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY);gb=cv2.cvtColor(B[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY)
sift=cv2.SIFT_create(2000);ka,da=sift.detectAndCompute(ga,None);kb,db=sift.detectAndCompute(gb,None)
M=None
TB=json.loads(sys.argv[6]) if len(sys.argv)>6 else None
if TB:
    if isinstance(TB[0],list):M=cv2.estimateAffinePartial2D(np.float32(TB[0]),np.float32(TB[1]))[0].astype(np.float32);da=None
    else:
     k=TB[2]/fw;M=np.float32([[k,0,TB[0]+TB[2]/2-k*(fx+fw/2)],[0,k,TB[1]+TB[3]/2-k*(fy+fh/2)]]);da=None
if da is not None and db is not None:
    m=[a for a,b in cv2.BFMatcher().knnMatch(da,db,k=2) if a.distance<.78*b.distance]
    print('맞는 점',len(m))
    if len(m)>=6:
        pa=np.float32([ka[i.queryIdx].pt for i in m])+[x0,y0];pb=np.float32([kb[i.trainIdx].pt for i in m])+[x0,y0]
        M,inl=cv2.estimateAffinePartial2D(pa,pb,ransacReprojThreshold=4);print('쓰인 점',int(inl.sum()),M)
if M is not None and not TB and not(.85<float(np.hypot(M[0,0],M[0,1]))<1.2 and abs(M[0,2])<90 and abs(M[1,2])<90):M=None
if M is None and not TB:
    M=np.float32([[1,0,0],[0,1,0]])
    try:_,M=cv2.findTransformECC(gb,ga,M,cv2.MOTION_EUCLIDEAN,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,300,1e-5),None,9);M=np.float32(M);t=M[:,:2]@np.float32([x0,y0]);M[:,2]+=np.float32([x0,y0])-t;M=cv2.invertAffineTransform(M);print('ECC',M)
    except Exception as e:print('맞추기 실패',e)
Aw=cv2.warpAffine(A,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
# 얼굴 타원(이마~턱, 귀 앞까지)만 붙인다
c=M@np.float32([fx+fw/2,fy+fh*.43,1]);s=float(np.hypot(M[0,0],M[0,1]))
mask=np.zeros((H,W),np.uint8);cv2.ellipse(mask,(int(c[0]),int(c[1])),(int(fw*.44*s),int(fh*.56*s)),0,0,360,255,-1)
# 얼굴색 맞추기: 붙일 얼굴의 살빛(밝기·색·대비)을 새 그림 얼굴 살빛에 맞춘 뒤, 가장자리를 흐리게 해서 그대로 덮는다
inner=cv2.erode(mask,np.ones((15,15),np.uint8))>0
La=cv2.cvtColor(Aw,cv2.COLOR_BGR2LAB).astype(np.float32);Lb=cv2.cvtColor(B,cv2.COLOR_BGR2LAB).astype(np.float32)
ska=inner&(La[...,0]>150)&(La[...,1]>130);skb=inner&(Lb[...,0]>110)&(Lb[...,1]>130)
if ska.sum()>500 and skb.sum()>500:
    ma,sa=La[ska].mean(0),La[ska].std(0)+1e-3;mb,sb=Lb[skb].mean(0),Lb[skb].std(0)+1e-3;k=np.clip(sb/sa,.8,1.15);k[1:]=1
    print('살빛',ma,'→',mb);Lt=(La-ma)*k+ma+(mb-ma)*TONE;Aw=cv2.cvtColor(np.clip(Lt,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
soft=cv2.GaussianBlur(cv2.erode(mask,np.ones((9,9),np.uint8)),(0,0),7)[...,None]/255.
res=(Aw*soft+B*(1-soft)).astype(np.uint8)
cv2.imwrite(out,res)
z=lambda I:I[max(0,int(c[1]-fh*1.5)):int(c[1]+fh*1.9),max(0,int(c[0]-fw*1.7)):int(c[0]+fw*1.7)]
cv2.imwrite(out.replace('.png','_cmp.jpg'),np.hstack([z(A),z(B),z(res)]))
