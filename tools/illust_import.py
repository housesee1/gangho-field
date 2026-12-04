# 일러스트 들여오기: illust.html로 만든 gangho-illust.zip(또는 <인물 id>.png가 든 폴더)을 받아 게임에 넣을 크기로 손본다.
#   python3 tools/illust_import.py <zip 또는 폴더>   →  illust/<id>.webp (640×960, 여백 자름) + illust/meta.json(상반신 자를 자리)
# 그 뒤 python3 build.py 를 돌리면 field.html에 들어간다. 배경이 투명하지 않은 그림은 그대로 넣고 알려 준다.
import sys,os,io,json,zipfile,glob
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../';OUT=D+'illust/';os.makedirs(OUT,exist_ok=True)
src=sys.argv[1];items={}
if os.path.isdir(src):
    for f in glob.glob(src+'/*.png'): items[os.path.basename(f)[:-4]]=open(f,'rb').read()
else:
    z=zipfile.ZipFile(src)
    for n in z.namelist():
        if n.lower().endswith('.png'): items[os.path.basename(n)[:-4]]=z.read(n)
meta=json.load(open(OUT+'meta.json')) if os.path.exists(OUT+'meta.json') else {}
for cid,data in sorted(items.items()):
    W,H=(448,672) if cid[-1] in '34' else (640,960)   # ★3·★4는 작게(파일 크기). 자를 자리는 늘 640×960 기준으로 적는다
    im=Image.open(io.BytesIO(data)).convert('RGBA');a=im.getchannel('A');opaque=a.getextrema()[0]>250
    if not opaque:
        bb=a.point(lambda v:255 if v>10 else 0).getbbox()
        if bb:
            pad=int(max(bb[2]-bb[0],bb[3]-bb[1])*.03);bb=(max(0,bb[0]-pad),max(0,bb[1]-pad),min(im.width,bb[2]+pad),min(im.height,bb[3]+pad));im=im.crop(bb)
    k=min(W/im.width,H/im.height);nw,nh=max(1,round(im.width*k)),max(1,round(im.height*k));im=im.resize((nw,nh),Image.LANCZOS)
    cv=Image.new('RGBA',(W,H),(0,0,0,0));x0,y0=(W-nw)//2,H-nh;cv.paste(im,(x0,y0));cv.save(OUT+cid+'.webp','WEBP',quality=82,method=4)  # ★3·★4는 조금 낮은 화질(파일 크기)
    # 상반신: 인물 위쪽 42%, 가운데 72% (얼굴이 안 맞으면 meta.json의 숫자를 손으로 고친다. [x,y,너비,높이], 640×960 기준)
    if cid not in meta or not meta[cid].get('fixed'): q=640/W;meta[cid]={'bust':[round((x0+nw*.14)*q),round(y0*q),round(nw*.72*q),round(nh*.42*q)],'opaque':bool(opaque)}
    print(cid,'→',os.path.getsize(OUT+cid+'.webp')//1024,'KB','(배경이 투명하지 않음)' if opaque else '')
json.dump(meta,open(OUT+'meta.json','w'),ensure_ascii=False,indent=0)
print(len(items),'장 들여옴 → illust/ . 다음: python3 tools/illust_face.py (얼굴 자리 잡기) → python3 build.py')
