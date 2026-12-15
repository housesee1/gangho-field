# 한 인물 처리: 새 그림들에 확정 얼굴 붙이기(살빛 맞춤) → 인물 오려내기 → 문양 빛 얹기 → 나란히 놓은 그림
import sys,json,subprocess,glob;sys.path.insert(0,'/home/claude/awk')
from PIL import Image,ImageFilter
from awaken import awaken
fn,cid,col,col2,kind,n,tone=sys.argv[1].split(':')[-1],sys.argv[1].split(':')[0],sys.argv[2],sys.argv[3],sys.argv[4],int(sys.argv[5]),sys.argv[6];ins=sys.argv[7:]
f=json.load(open('/home/claude/gangho-field/illust/meta.json'))[cid]['face'];face=[f[0]*811/640+10.5,f[1]*1216/960,f[2]*811/640,f[3]*1216/960]
orig=glob.glob(f'/home/claude/final15/*_{fn}_s*.png')[0];outs=[]
for i,src in enumerate(ins,1):
    fx=f'w_{cid}_{i}.png';r=subprocess.run(['python3','-I','facefix.py',orig,src,fx,json.dumps(face),tone],capture_output=True,text=True);print(r.stdout.strip().split('\n')[-1],r.stderr[-200:])
    subprocess.run(['python3','-I','mask2.py',fx,f'm_{cid}_{i}.png'],capture_output=True)
    pass
    o=f'done/awake_{cid}_{i}.jpg';awaken(fx,f'm_{cid}_{i}.png',o,face,col,col2,kind,n);outs.append(o)
ims=[Image.open(orig).convert('RGB')]+[Image.open(o) for o in outs];s=Image.new('RGB',(832*len(ims),1216))
for i,im in enumerate(ims):s.paste(im.resize((832,1216)),(832*i,0))
s.save(f'done/{cid}_cmp.jpg',quality=88);s.resize((s.width*2//3,811)).save(f'z_{cid}.jpg',quality=85)
