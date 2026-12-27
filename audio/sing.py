# A sung stand-in for the ezan: glottal source, moving formants, hand-written melody. No recording is used.
import numpy as np, scipy.signal as sg, soundfile as sf, subprocess, sys
SR=24000; rng=np.random.default_rng(3)
V={ # formants and their gains
'a':([720,1220,2550,3400,4200],[1,.62,.30,.20,.10]),'A':([640,980,2500,3350,4200],[1,.72,.26,.18,.09]),'e':([500,1780,2500,3450,4200],[1,.50,.34,.20,.10]),
'i':([310,2150,2850,3500,4200],[1,.34,.30,.20,.09]),'u':([350,820,2350,3300,4200],[1,.50,.13,.10,.05]),
'l':([360,1250,2650,3300,4200],[.62,.22,.16,.10,.05]),'L':([400,900,2600,3300,4200],[.66,.34,.14,.10,.05]),'m':([260,1100,2200,3200,4200],[.55,.10,.06,.04,.02]),'n':([280,1500,2450,3300,4200],[.52,.13,.09,.05,.03]),
'r':([450,1350,2100,3300,4200],[.6,.4,.22,.12,.05]),'j':([290,2100,2850,3500,4200],[.6,.28,.24,.15,.08]),'v':([330,950,2300,3300,4200],[.5,.24,.10,.07,.04]),'3':([680,1300,2450,3350,4200],[.7,.45,.2,.13,.06])}
SIL={'k':(.055,1900,.35),'b':(.050,500,.18),'d':(.045,3000,.22),'t':(.050,3600,.32)}
FR={'h':(None,.10),'H':(1700,.17),'x':(1500,.16),'s':(5600,.17),'S':(2900,.20),'f':(4200,.09)}
def synth(ph,base):
    """ph: list of (symbol, seconds, [scale steps in semitones])"""
    n=int(sum(p[1] for p in ph)*SR)+SR//5;f0=np.zeros(n);F=np.zeros((n,5));G=np.zeros((n,5));amp=np.zeros(n);noi=np.zeros(n);nb=np.zeros(n);t=0;last=0.;lastV='a'
    ev=[]
    for s,d,mel in ph:
        a=int(t*SR);b=int((t+d)*SR);m=np.array(mel if mel else [last],float);k=np.linspace(0,len(m)-1e-6,b-a) if b>a else np.zeros(0)
        i=k.astype(int);frac=k-i;nx=np.minimum(i+1,len(m)-1);g=np.clip((frac-.72)/.28,0,1);g=g*g*(3-2*g);f0[a:b]=m[i]*(1-g)+m[nx]*g;last=m[-1]
        if s in V:F[a:b]=V[s][0];G[a:b]=V[s][1];amp[a:b]=1 if s in 'aAeiu' else .72;lastV=s
        else:
            F[a:b]=V[lastV][0];G[a:b]=V[lastV][1]
            if s in SIL:amp[a:b]=.10 if s in 'bd' else 0;ev.append((b,)+SIL[s])
            elif s in FR:amp[a:b]=.12 if s in 'hH' else 0;noi[a:b]=FR[s][1];nb[a:b]=FR[s][0] or 1000
            elif s=='_':amp[a:b]=0
        t+=d
    e=int(t*SR);f0[e:]=last;F[e:]=F[e-1];G[e:]=G[e-1]
    sm=lambda x,ms:sg.filtfilt(*sg.butter(1,1000/ms/(SR/2)*.35),x,axis=0)
    F=sm(F,22);G=np.maximum(sm(G,22),0);amp=np.clip(sm(amp,14),0,1);noi=np.clip(sm(noi,9),0,1);f0=sm(f0,34)
    T=np.arange(n)/SR;hold=np.convolve((amp>.9).astype(float),np.ones(int(.35*SR))/int(.35*SR))[:n]
    vib=.34*np.clip(hold*1.6-.6,0,1)*np.sin(2*np.pi*np.cumsum(5.3+.5*sm(rng.standard_normal(n),200)*8)/SR)
    jit=sm(rng.standard_normal(n),30)*.35+sm(rng.standard_normal(n),260)*.9
    f=base*2**((f0+vib+jit)/12);ph_=np.cumsum(f)/SR;x=ph_%1
    oq=.62;gl=np.where(x<oq,np.sin(np.pi*x/oq)**2*(x/oq),0);src=np.diff(gl,prepend=0)*SR/f*.9;src=sg.lfilter([1],[1,-.55],src)
    src+=rng.standard_normal(n)*.028*(x<oq);src*=1+.05*sm(rng.standard_normal(n),60)*6
    # block-wise resonators, overlap-added
    H=480;w=np.hanning(H*2);y=np.zeros(n+H*2)
    bw=[75,95,130,190,260]
    ns=rng.standard_normal(n)
    exc=src*amp
    for a in range(0,n-H*2,H):
        c=a+H;seg=exc[max(0,a-1200):a+H*2];o=np.zeros(H*2)
        if np.abs(seg).max()>1e-5:
            for q in range(5):
                fr=F[c,q];r=np.exp(-np.pi*bw[q]/SR);th=2*np.pi*fr/SR;o+=sg.lfilter([(1-r)*np.sqrt(1-2*r*np.cos(2*th)+r*r)],[1,-2*r*np.cos(th),r*r],seg)[-H*2:]*G[c,q]*(1 if q%2==0 else -1)*2.3
        if noi[c]>.004:
            cf=min(nb[c] if nb[c]>0 else 1200,SR*.42);bq,aq=sg.butter(2,[cf*.62/(SR/2),min(.97,cf*1.55/(SR/2))],'band');o+=sg.lfilter(bq,aq,ns[max(0,a-600):a+H*2])[-H*2:]*noi[c]*.9
        y[a:a+H*2]+=o*w
    y=y[:n]
    for(i,_,cf,g)in ev:
        L=int(.022*SR);cf=min(cf,SR*.4);bq,aq=sg.butter(2,[cf*.6/(SR/2),min(.95,cf*1.6/(SR/2))],'band')
        if i+L<n:y[i:i+L]+=sg.lfilter(bq,aq,rng.standard_normal(L))*np.exp(-np.arange(L)/(.006*SR))*g
    fd=int(.05*SR);env=np.ones(n);env[:fd]=np.linspace(0,1,fd);env[e-int(.16*SR):e]*=np.linspace(1,0,int(.16*SR));env[e:]=0
    return y*env
# words, with ? marking where the melody sits: {} takes the next melody run
def line(spec,mels):
    out=[];it=iter(mels)
    for tok in spec.split():
        s,d=tok.split(':');mel=None
        if d.endswith('*'):mel=next(it);d=d[:-1]
        out.append((s,float(d),mel))
    return out
AE ="A:.16 L:.17 A:%s* h:.09 u:.20* e:.14 k:.11 b:.09 e:%s* r:.20"
W={
'ae2':lambda x,y:(AE%(x,y))+' _:.10 '+(AE%(x+.0,y+.9)),
'sh1':"e:.14 S:.13 h:.07 e:.12 d:.07 u:.17* e:.12 l:.15 l:.10 a:1.5* i:.13 l:.09 a:.62* h:.08 e:.17 i:.13 l:.18 L:.10 A:%s* h:.16",
'sh2':"e:.14 S:.13 h:.07 e:.12 d:.07 u:.17* e:.13 n:.30 n:.05 e:.16* m:.12 u:.14 H:.10 a:.16 m:.32 m:.05 e:.14 d:.07 e:.12 r:.16 r:.05 e:.12 s:.12 u:.95* l:.10 u:.17 l:.16 L:.10 A:%s* h:.16",
'hs':"H:.12 a:.20 j:.24 j:.05 a:.22* 3:.12 a:.14 l:.08 e:.12 s:.18 s:.06 A:.20 l:.10 a:%s* h:.18",
'hf':"H:.12 a:.20 j:.24 j:.05 a:.22* 3:.12 a:.14 l:.10 e:.14 l:.12 f:.10 e:.17 l:.10 a:%s* H:.20",
'sn':"e:.13 s:.16 s:.05 A:.18 l:.10 a:1.1* t:.07 u:.22* x:.12 a:.18 j:.16 r:.12 u:.55* n:.20 m:.10 i:.16 n:.12 e:.14 n:.18 n:.05 e:.24 v:.12 m:%s",
'li':"l:.12 a:1.15* i:.14 l:.10 a:.70* h:.08 e:.17 i:.13 l:.18 L:.10 A:%s* h:.22",
}
def ezan(name,base,M,sabah=False,q=1.0):
    R=[]
    def say(k,mels,*d):
        s=W[k](*d) if callable(W[k]) else (W[k]%d if '%' in W[k] else W[k]);R.append(synth(line(s,mels),base))
    gap=lambda s:R.append(np.zeros(int(s*SR*q)))
    m=M
    say('ae2',[m['a1'],[m['r']],m['a2'],m['a1'],[m['r']],m['a3']],.75,.9);gap(1.5);say('ae2',[m['b1'],[m['r']],m['a2'],m['b1'],[m['f']],m['b3']],.85,1.1);gap(2.1)
    say('sh1',[[m['r']],m['s1'],m['s2'],m['s3']],"2.6");gap(1.8);say('sh1',[[m['f']],m['t1'],m['t2'],m['t3']],"3.7");gap(2.2)
    say('sh2',[[m['r']],[m['f']],m['s2'],m['s3']],"2.6");gap(1.8);say('sh2',[[m['f']],[m['f']],m['t2'],m['t3']],"3.7");gap(2.2)
    say('hs',[[m['f']],m['h1']],"3.1");gap(1.8);say('hs',[[m['f']],m['h2']],"4.6");gap(2.1);say('hf',[[m['f']],m['h1']],"3.1");gap(1.8);say('hf',[[m['r']],m['h3']],"4.4");gap(2.1)
    if sabah:
        for k in(0,1):say('sn',[m['t1'],[m['f']],m['s2']],".85");gap(1.9)
    say('ae2',[m['a1'],[m['r']],m['a2'],m['b1'],[m['f']],m['a3']],.8,1.0);gap(1.8);say('li',[m['s1'],m['s2'],m['z']],"3.6")
    return np.concatenate(R)
HIJ=dict(r=0,f=7,a1=[0,1,0],a2=[4,5,4,1,0],a3=[4,5,7,5,4,1,0],b1=[7,8,7],b3=[7,8,10,8,7,5,7],s1=[4,5,7,5,4],s2=[5,4],s3=[4,5,4,1,4,1,0,0],t1=[7,8,10,12,10,8,7],t2=[8,7],t3=[7,8,10,8,7,5,4,5,7,5,4,1,0],h1=[7,8,7,5,4,5,7],h2=[7,10,12,10,12,13,12,10,8,7,8,7,5,7],h3=[7,8,7,5,4,5,4,1,4,1,0,0],z=[4,5,4,1,0,1,0,0])
SAB=dict(r=0,f=5,a1=[0,1.5,0],a2=[3,4,3,1.5,0],a3=[3,4,3,4,3,1.5,0],b1=[3,4,3],b3=[4,7,8,7,4,3],s1=[3,4,3,1.5,3],s2=[4,3],s3=[3,4,3,1.5,3,1.5,0,0],t1=[4,7,8,7,4,3],t2=[4,3],t3=[4,7,8,10,8,7,4,3,4,3,1.5,0],h1=[4,7,8,7,4,3,4],h2=[8,10,12,10,8,7,8,7,4,3,4],h3=[7,8,7,4,3,4,3,1.5,3,1.5,0,0],z=[3,4,3,1.5,0,1.5,0,0])
def horn(x,drive=2.2):
    b,a=sg.butter(2,[430/(SR/2),3700/(SR/2)],'band');y=sg.lfilter(b,a,x)
    for f,q,g in((1150,3,1.0),(2300,4,.8),(3100,5,.4)):
        b,a=sg.iirpeak(f/(SR/2),q);y=y+sg.lfilter(b,a,y)*g
    y=y/np.abs(y).max();y=np.tanh(y*drive)/np.tanh(drive);b,a=sg.butter(2,[380/(SR/2),4200/(SR/2)],'band');y=sg.lfilter(b,a,y)
    for d,g in((.043,.22),(.118,.16),(.31,.12),(.57,.07)):
        k=int(d*SR);z=np.zeros(len(y)+k);z[k:]=y*g;y=np.concatenate([y,np.zeros(k)])+z
    return y
def room(x,sec=1.9,wet=.5,lp=3200):
    n=int(sec*SR);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/(sec*SR/5.5));b,a=sg.butter(1,lp/(SR/2));ir=sg.lfilter(b,a,ir);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum())
    y=np.concatenate([x,np.zeros(n)]);w=sg.fftconvolve(x,ir);y[:len(w)]+=w[:len(y)]*wet;return y
def save(n,y,br='56k',pk=.92):
    y=y/np.abs(y).max()*pk;sf.write('/tmp/x.wav',y.astype(np.float32),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-ac','1','-b:a',br,f'/home/claude/w/snd/{n}.mp3'],check=True);print(n,round(len(y)/SR,1),'s')
def one(sp,mels,base):return synth(line(sp,mels),base)
if __name__=='__main__':
    B=146
    save('ezan',horn(ezan('ezan',B,HIJ)));save('sabah',horn(ezan('sabah',B*.96,SAB,True)))
    tk=W['ae2'](.7,1.0);save('tekbir',horn(np.concatenate([one(tk,[HIJ['a1'],[0],HIJ['a2'],HIJ['b1'],[7],HIJ['a3']],B)])))
    # Bajram tekbiri: a small congregation, slightly apart from one another
    ln=[(AE%(.5,.55)+' _:.08 '+AE%(.5,.95),[[0,1.5],[3],[3,1.5],[3,5],[5],[5,3,1.5]]),("l:.10 a:.62* i:.13 l:.09 a:.30* h:.07 e:.15 i:.12 l:.15 L:.09 A:.42* h:.08 u:.16 v:.09 A:.12 L:.14 A:.5* h:.08 u:.16 e:.12 k:.09 b:.08 e:.75* r:.16",[[3,5],[5],[5,3],[3,1.5],[3,1.5,0]]),(AE%(.5,.60)+" v:.09 e:.13 l:.10 i:.13 l:.15 l:.05 a:.42* h:.07 i:.14 l:.09 H:.10 a:.30 m:.22 d:.10",[[0,1.5],[1.5],[3,1.5],[1.5,0]])]
    def tek(b):return np.concatenate([np.concatenate([one(s,m,b),np.zeros(int(.55*SR))]) for s,m in ln])
    L=None
    for k in range(7):
        y=tek(B*.75*2**((rng.normal(0,.10))/12)*(2 if k==6 else 1));d=int(rng.uniform(0,.11)*SR);y=np.concatenate([np.zeros(d),y])*rng.uniform(.5,1);L=y if L is None else np.pad(L,(0,max(0,len(y)-len(L))))+np.pad(y,(0,max(0,len(L)-len(y))))
    save('tekbiri_in',room(L,2.1,.7));save('tekbiri',horn(L,1.6))
    def grp(sp,mel,b,n=9,sprd=.09):
        L=None
        for k in range(n):
            y=one(sp,mel,b*2**(rng.normal(0,.35)/12));y=np.concatenate([np.zeros(int(rng.uniform(0,sprd)*SR)),y])*rng.uniform(.4,1);L=y if L is None else np.pad(L,(0,max(0,len(y)-len(L))))+np.pad(y,(0,max(0,len(L)-len(y))))
        return L
    Z=[]
    for sp,mel in(("s:.08 u:.13 b:.05 H:.08 a:.26* n:.09 e:.10 L:.10 A:.44* h:.12",[[0,2],[3,2,0]]),("e:.10 l:.10 H:.08 a:.15 m:.16 d:.05 u:.12 l:.09 i:.10 l:.12 l:.05 a:.44* h:.12",[[2,0]]),(AE%(.34,.40),[[0,2],[2],[3,0]])):
        for r in range(6):Z.append(grp(sp,mel,98));Z.append(np.zeros(int(.16*SR)))
    save('zikr',room(np.concatenate(Z),2.0,.8,2200))
    im=B*.80;save('i_tekbir',room(one(AE%(.62,.70),[[0],[0],[2,0]],im),2.0,.6))
    save('i_semi',room(one("s:.13 e:.15 m:.10 i:.18 3:.12 a:.16 L:.14 A:.40* h:.08 u:.15 l:.10 i:.12 m:.10 e:.14 n:.14 H:.10 a:.15 m:.10 i:.14 d:.06 e:.38* h:.12",[[2,3],[2,0]],im),2.0,.6))
    save('i_selam',room(one("e:.12 s:.15 s:.05 e:.14 l:.10 a:.62* m:.10 u:.14 3:.10 a:.13 l:.10 e:.13 j:.14 k:.08 u:.16 m:.20 v:.10 e:.12 r:.10 a:.14 H:.10 m:.12 e:.12 t:.07 u:.14 l:.15 L:.08 a:.55* h:.14",[[2,3,2],[2,0]],im),2.0,.6))
    t=np.arange(int(2.2*SR))/SR;g=rng.standard_normal(len(t));b,a=sg.butter(2,[700/(SR/2),2600/(SR/2)],'band');save('gasp',sg.lfilter(b,a,g)*np.interp(t,[0,.05,.42,.50,.75,1.0,1.3,1.6,2.2],[0,1,.7,.02,.02,.6,.05,.45,0]),'48k',.7)
