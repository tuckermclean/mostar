import json,numpy as np,cv2
W='/tmp/kit/data/wardrobe/';R=512;rng=np.random.default_rng(78)
def noise(s,seed=0,o=5):
    r=np.random.default_rng(seed);out=np.zeros((R,R),np.float32);a=.5;n=s
    for _ in range(o):
        g=r.random((n,n),np.float32);g=np.pad(g,((0,1),(0,1)),'wrap');xi=np.linspace(0,n,R,endpoint=False);i=xi.astype(int);f=xi-i;f=f*f*(3-2*f)
        A=g[i][:,i]*(1-f)+g[i][:,i+1]*f;B=g[i+1][:,i]*(1-f)+g[i+1][:,i+1]*f;out+=a*(A*(1-f[:,None])+B*f[:,None]);a*=.5;n=min(n*2,R)
    return out
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
L=[None]*24
def put(k,rgb,m):L[k]=(np.clip(rgb,0,1).astype(np.float32),np.clip(m,0,1).astype(np.float32))
F=json.load(open('/tmp/faces.json'))
for k,n in enumerate(['faceA','faceB','faceO','faceW','faceN','faceK']):
    f=F[n];P=np.array(f['P']).reshape(-1,3);UV=np.array(f['UV']).reshape(-1,2);T=np.array(f['I']).reshape(-1,3);C=np.array(f['C']);inf=f['info']
    cen=np.array([0,inf['eyeL'][1]-.028,(inf['hzF']+inf['hzB'])/2-.01]);RD=np.linalg.norm(P-cen,axis=1);X=np.zeros((R,R,4),np.float32);best=np.full((R,R),-1.,np.float32);cov=np.zeros((R,R),np.uint8);val=np.c_[P,C]
    for t in T:
        p=UV[t]*R;x0,y0=np.floor(p.min(0)-1).astype(int);x1,y1=np.ceil(p.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,R-1),min(y1,R-1)
        if x1<x0 or y1<y0 or x1-x0>200:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
        if abs(d)<1e-6:continue
        b=((gx-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(gy-p[0,1]))/d;c=((p[1,0]-p[0,0])*(gy-p[0,1])-(gx-p[0,0])*(p[1,1]-p[0,1]))/d;a=1-b-c;e=-.12
        m=(a>=e)&(b>=e)&(c>=e);v=a[...,None]*val[t[0]]+b[...,None]*val[t[1]]+c[...,None]*val[t[2]];sub=X[y0:y1+1,x0:x1+1];rr=a*RD[t[0]]+b*RD[t[1]]+c*RD[t[2]];bs=best[y0:y1+1,x0:x1+1];new=m&(rr>bs);sub[new]=v[new];bs[new]=rr[new];cov[y0:y1+1,x0:x1+1][new]=1
    hole=cov==0;_,lab=cv2.distanceTransformWithLabels((hole).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(~hole);ids=np.zeros(lab.max()+1,int);ids[lab[ys,xs]]=np.arange(len(ys));idx=ids[lab];X=X[ys[idx],xs[idx]]
    x,y,z,c=X[...,0],X[...,1],X[...,2],X[...,3];ax=np.abs(x);ey=inf['eyeL'];mo=inf['mouth'];front=S(ey[2]-.075,ey[2]-.02,z)
    old=n in('faceO','faceN');fem=n in('faceW','faceN');kid=n=='faceK'
    n1,n2,n3=noise(8,k),noise(48,k+9),noise(150,k+20,3)
    col=np.ones((R,R,3),np.float32)*np.array([.98,.965,.95]);col*=(.90+.10*n1+.09*n2+.05*n3)[...,None]
    hol=np.clip(c*1.2,0,.8)*(.35+.65*S(ey[1]-.115,ey[1]-.085,y));col*=(1-hol[...,None]*np.array([.40,.55,.60]));col*=(1+np.clip(-c,0,1.2)[...,None]*.05)
    def mul(m,rgb):
        global col;col=col*(1-m[...,None])+col*np.array(rgb)*m[...,None]
    mul(front*S(1,.1,np.hypot((ax-.040)/.024,(y-(ey[1]-.036))/.020))*(.30 if old else .45),[1.06,.80,.76])
    mul(front*S(.017,.004,ax)*S(ey[1]-.056,ey[1]-.044,y)*S(ey[1]-.014,ey[1]-.030,y)*.45,[1.06,.78,.74])
    mul(S(.066,.076,ax)*S(ey[2]-.06,ey[2]-.085,z)*S(ey[1]-.05,ey[1]-.03,y)*S(ey[1]+.03,ey[1]+.012,y)*.45,[1.08,.76,.72])
    # lips follow the mouth line
    ml=mo[1];lw=.0245 if not kid else .020;up=.0062 if not old else .0040;lo=.0088 if not old else .0060;yy=y-ml-.0015*np.cos(ax*140);h=np.where(yy>0,up,lo);lip=front*S(1.12,.72,np.hypot(ax/lw,yy/h));mul(lip,[.90,.50,.47] if fem and not old else [.88,.62,.57]);mul(front*S(.0016,.0002,np.abs(yy+ax*ax*2.0))*(ax<lw*1.02),[.42,.28,.26])
    # sockets, lids, lashes
    ex,eyy=ax-ey[0],y-ey[1];mul(front*S(1.0,.25,np.hypot(ex/.026,(eyy-.003)/.018))*(.38 if old else .26),[.72,.60,.60]);mul(front*S(1.12,.86,np.hypot(ex/.0165,eyy/.0092))*S(-.001,.0035,eyy)*(.95 if fem else .75),[.22,.17,.16]);mul(front*S(1.10,.90,np.hypot(ex/.0165,eyy/.0092))*S(.001,-.003,eyy)*.35,[.5,.38,.36])
    # brows
    br=front*S(1.05,.55,np.hypot((ex-.003)/.0215,(eyy-.0215+.10*np.clip(ex,0,1)+1.6*ex*ex)/(.0030 if fem else .0048)))*(.55+.65*n3);mul(np.clip(br*(.75 if kid else 1.0),0,.95),[.50,.47,.45] if old and not fem else [.17,.12,.10])
    if n in('faceB','faceA','faceO'):mul(S(ey[2]-.095,ey[2]-.05,z)*S(ml+.018,ml+.004,y)*S(ml-.075,ml-.045,y)*(1-lip)*(.55 if n=='faceB' else .30)*(.55+.6*n3),[.55,.55,.58])
    if old:
        for q,(fr,amp) in enumerate(((410,.5),(300,.35))):mul(front*S(.012,.03,y-ey[1]-.012)*(ax<.05)*S(.55,.95,np.sin((y+.0022*np.sin(ax*90))*fr*2.1+q)*.5+.5)*amp*.6,[.74,.66,.64])
        mul(front*S(.55,.95,np.sin((y*1.0+ax*.9)*560)*.5+.5)*S(1,.3,np.hypot((ex-.024)/.016,eyy/.02))*.5,[.72,.63,.62]);mul(front*S(.0042,.0008,np.abs(ax-.024-.42*np.clip(ey[1]-.040-y,0,1)))*S(ml-.012,ml+.010,y)*S(ey[1]-.030,ey[1]-.045,y)*.7,[.66,.56,.55]);mul((noise(60,k+40,2)>.63)*.22,[.80,.68,.60])
    cz_=(inf['hzF']+inf['hzB'])/2;scalp=np.maximum(S(.066,.078,y-ey[1]+ax*.12)*S(.012,-.004,z-cz_-.055),np.maximum(S(.060,.074,y-ey[1]+ax*.10),S(-.02,-.04,z-cz_)*S(-.055,-.035,y-ey[1])));mul(scalp*S(.074,.068,ax*(z>cz_-.03)*(y<ey[1]+.03))*(0 if n=='faceO' else .92),[.10,.075,.06]);put(k,col,np.ones((R,R)))
g=lambda p:cv2.imread(W+p,cv2.IMREAD_UNCHANGED)
def rs(im):return cv2.resize(im,(R,R),interpolation=cv2.INTER_AREA).astype(np.float32)/255
put(6,np.ones((R,R,3))*(.90+.13*noise(10,3)+.08*noise(120,4,2))[...,None],np.ones((R,R)))
yy,xx=np.mgrid[0:R,0:R]/R-.5+.5/R;r=np.hypot(xx,yy)*2*1.0;an=np.arctan2(yy,xx);e=np.ones((R,R,3),np.float32)*np.array([.86,.83,.80]);e*=(1-.35*S(.55,1,r))[...,None];ir=S(.47,.445,r)[...,None];ic=np.array([.24,.13,.065])*(.55+.9*noise(40,8)[...,None])*(.7+.5*S(.18,.40,r)[...,None])*(1-.55*S(.40,.46,r)[...,None])*(1+.25*np.sin(an*46)[...,None]);e=e*(1-ir)+ic*ir;pu=S(.185,.165,r)[...,None];e=e*(1-pu)+.012*pu;hl=S(.075,.045,np.hypot(xx+.075,yy-.085))[...,None];e=e*(1-hl)+.95*hl;put(7,e,np.zeros((R,R)))
def suit(k,p,gain=1):
    im=rs(g(p)[...,:3])[...,::-1];l=im.mean(2);mx,mn=im.max(2),im.min(2);sat=(mx-mn)/(mx+1e-3);base=np.median(l[(l<.45)]);white=S(.52,.66,l);warm=S(.06,.16,im[...,0]-im[...,2])*S(.12,.2,sat);m=np.clip(1-white-warm,0,1);lum=np.clip(l/base,0,1.7)*.80;lum=.80+(lum-.80)*1.6;out=np.where(m[...,None]>.5,lum[...,None]*(.93+.12*noise(90,k,2)[...,None]),np.where(white[...,None]>.4,np.clip(im*1.02,0,.92),im));put(k,out[::-1],m[::-1]);print(k,'cloth',round(float(m.mean()),2),im.shape)
import glob
# photographs of clothes carry the studio's light in them, and lit twice they shine like vinyl: keep creases, seams and weave, take the broad light and dark out
def flat(l,ok,s=9,con=.85):
    ok=ok.astype(np.float32);b=cv2.GaussianBlur(l*ok,(0,0),s)/np.maximum(cv2.GaussianBlur(ok,(0,0),s),1e-3);q=np.where(ok>.5,l/np.maximum(b,.03),1.);return np.clip(1+(q-1)*con,.5,1.16)
def dif(d):
    f=[f for f in glob.glob(W+d+'/*.webp') if not any(q in f.lower() for q in('norm','_nrm','bump','spec','_ao'))][0];return f[len(W):]
suit(8,'outfit/toigo_male_suit_3/'+[f.split('/')[-1] for f in glob.glob(W+'outfit/toigo_male_suit_3/*.webp') if 'norm' not in f.lower()][0])
suit(9,'outfit/toigo_male_double-breasted_suit/'+[f.split('/')[-1] for f in glob.glob(W+'outfit/toigo_male_double-breasted_suit/*.webp') if 'norm' not in f.lower()][0])
suit(10,'outfit/toigo_female_suit/'+[f.split('/')[-1] for f in glob.glob(W+'outfit/toigo_female_suit/*.webp') if 'norm' not in f.lower()][0])
# shirt, blouse: worn cloth shading only, colour comes from the wearer
def top(k,d,con=1.3,neut=None):
    im=rs(g(dif(d))[...,:3])[...,::-1];l=im.mean(2);put(k,np.repeat((flat(l,l>.02,con=con)*.80)[::-1,:,None],3,2),np.ones((R,R)));return im
top(21,'outfit/male_casualsuit01',.9)
im=rs(g(dif('dress/female_elegantsuit01'))[...,:3])[...,::-1];l=im.mean(2);l=.86+(l-np.median(l))*.28;put(22,(l[...,None]*np.array([.97,.94,.86]))[::-1],np.zeros((R,R)))
im=rs(g(dif('outfit/male_casualsuit05'))[...,:3])[...,::-1];l=im.mean(2);K=lambda n:np.ones((n,n),np.uint8);C=lambda m,n:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,K(n))
blue=cv2.dilate(cv2.morphologyEx(C(im[...,2]-im[...,0]>.05,9),cv2.MORPH_OPEN,K(9)),K(5));red=cv2.dilate(C((im[...,0]-im[...,1]>.05)&(im[...,0]-im[...,2]>.04),9),K(5));gr=C(l>.05,3)*(1-blue)*(1-red);n_,lb,st_,_=cv2.connectedComponentsWithStats(gr);print('pieces',[(i,int(st_[i,4])) for i in range(1,n_) if st_[i,4]>300])
gr=np.isin(lb,[i for i in range(1,n_) if st_[i,4]>300]).astype(np.float32);gr=np.maximum(gr,cv2.dilate(gr,K(9))*(1-blue)*(1-red)*(l<.05));l=np.where((l<.05)&(gr>.5),np.median(l[gr>.5]),l);inside=(l>.02);jac=np.clip(flat(l,gr>.5,14,.9),.72,1.1)*.78;je=np.where(inside,flat(l,inside&(gr<.5),14,.9)/np.maximum(l,.03)*cv2.GaussianBlur(l,(0,0),40).clip(.2,.32),1.)
put(23,np.where(gr[...,None]>.5,np.repeat(jac[...,None],3,2),im*np.where((im[...,2]-im[...,0]>.04)[...,None],je[...,None],1.))[::-1],gr[::-1]);print('jacket mask',gr.mean())
li=cv2.imread('/home/claude/w/tex/lo/linen_d.webp').astype(np.float32).mean(2)/255;li=li/li.mean()*.80;put(11,np.repeat((.80+(li-.80)*1.4)[...,None]*(.86+.28*noise(5,11)[...,None]),3,2),np.ones((R,R)))
# a printed cotton of our own: small scattered flowers on a coloured ground
fl=np.ones((R,R,3),np.float32)*(.72+.2*noise(60,21,2))[...,None];fm=np.ones((R,R),np.float32);r2=np.random.default_rng(5)
for i in range(46):
    cx,cy,rad,t0=r2.random()*R,r2.random()*R,r2.uniform(15,25),r2.random()*6;pc=[(.80,.66,.42),(.66,.16,.13),(.84,.80,.72),(.70,.38,.15)][i%4]
    for ox in(-R,0,R):
        for oy in(-R,0,R):
            X_,Y_=xx*R+R/2-cx-ox,yy*R+R/2-cy-oy;rr=np.hypot(X_,Y_)
            if rr.min()>40:continue
            a=np.arctan2(Y_,X_)+t0;pet=S(1.5,-1.5,rr-rad*(.62+.38*np.cos(5*a)));lf=S(1.2,-1.2,np.hypot((X_*np.cos(t0)+Y_*np.sin(t0)-rad*1.25)/2.2,(-X_*np.sin(t0)+Y_*np.cos(t0)))-3.6)
            for m,c_ in((lf,(.16,.26,.14)),(pet,pc),(S(1.5,-1.5,rr-rad*.24),(.72,.52,.10))):fl=fl*(1-m[...,None])+np.array(c_)*m[...,None]*(.85+.2*noise(80,i%5,2)[...,None]);fm*=1-m
put(12,fl,fm)
u=(xx+.5)*32;v=(yy+.5)*40;rib=np.abs(np.sin(u*np.pi));st=np.abs(np.sin((v+np.abs((u%1)-.5)*1.1)*np.pi));put(13,np.repeat((.46+.36*rib**.7+.20*st*rib+.10*noise(12,31))[...,None],3,2),np.ones((R,R)))
sh=rs(g('shoes/shoes04/'+[f.split('/')[-1] for f in glob.glob(W+'shoes/shoes04/*.webp') if 'norm' not in f.lower()][0])[...,:3])[...,::-1].mean(2);put(14,np.repeat((np.clip(sh/np.percentile(sh,60),0,2)*.62)[::-1,:,None],3,2),np.ones((R,R)))
for k,p in((15,'hair/short04'),(16,'hair/short02'),(17,'hair/short03'),(18,'hair/toigo_curled_under_bob'),(20,'hair/long01'),(19,'hair/ponytail01')):
    im=g(dif(p));a=im[...,3] if im.shape[2]==4 else np.full(im.shape[:2],255,np.uint8);l=rs(im[...,:3]).mean(2);a=rs(a);w=a>.5;l=l/(l[w].mean()+1e-3)*.62;l=np.where(w,l,.55);put(k,np.repeat(np.clip(.62+(l-.62)*1.25,.12,1.2)[::-1,:,None],3,2),a[::-1]);print(p,'opaque',round(float(w.mean()),2))
for R_,nm,q in((512,'hi',88),(256,'lo',86)):
    A=np.zeros((6*R_,4*R_,3),np.uint8);M=np.zeros((6*R_//2,4*R_//2),np.uint8)
    for k,l in enumerate(L):
        if l is None:continue
        y,x=k//4*R_,k%4*R_;A[y:y+R_,x:x+R_]=(cv2.resize(l[0],(R_,R_),interpolation=cv2.INTER_AREA)[...,::-1]*255);h=R_//2;M[y//2:y//2+h,x//2:x//2+h]=cv2.resize(l[1],(h,h),interpolation=cv2.INTER_AREA)*255
    cv2.imwrite(f'/home/claude/w/ppl/skin_{nm}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'/home/claude/w/ppl/mask_{nm}.webp',M,[cv2.IMWRITE_WEBP_QUALITY,q])
cv2.imwrite('/tmp/atlas.jpg',cv2.resize(cv2.imread('/home/claude/w/ppl/skin_hi.webp'),(1200,1800)))
