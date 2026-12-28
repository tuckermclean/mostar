# Crowd sounds made with the same voice as the sung stand-ins: a gasp, cheering with claps, a warning shout, and the murmur of people talking.
import numpy as np, scipy.signal as sg, sing
from sing import SR,V,synth,save,room
rng=np.random.default_rng(41);V['o']=([480,860,2450,3350,4200],[1,.60,.20,.13,.07])
def voices(n):return [float(b) for b in np.concatenate([rng.uniform(105,165,int(n*.5)),rng.uniform(190,265,int(n*.3)),rng.uniform(270,340,n-int(n*.5)-int(n*.3))])]
def mix(parts,sec):
    out=np.zeros(int(sec*SR))
    for y,t,g in parts:
        a=int(t*SR);b=min(len(out),a+len(y));out[a:b]+=y[:b-a]*g
    return out
def norm(y):return y/(np.abs(y).max()+1e-9)
def clap():
    n=int(.09*SR);x=rng.standard_normal(n)*np.exp(-np.arange(n)/(.010*SR));f=rng.uniform(900,2100);b,a=sg.butter(2,[f*.6/(SR/2),f*1.7/(SR/2)],'band');return norm(sg.lfilter(b,a,x))
P=[]
for b in voices(16):P.append((norm(synth([('o',rng.uniform(.75,1.25),[-3,2,3.5,1,-4])],b)),rng.uniform(0,.28),rng.uniform(.4,1)))
save('ooh',room(mix(P,1.9),1.1,.25,3600),'48k',.85)
P=[]
for k,b in enumerate(voices(30)):
    t=rng.uniform(0,.45)
    for _ in range(rng.integers(2,5)):
        w=rng.integers(0,4)
        ph=[[('e',rng.uniform(.5,1.1),[2,7,8,5,0]),('j',.12,[-1])],[('b',.05,[]),('r',.06,[0]),('a',.16,[3]),('v',.06,[4]),('o',rng.uniform(.4,.8),[7,8,4,-1])],[('a',rng.uniform(.5,1.2),[0,6,9,8,3])],[('u',.10,[2]),('a',rng.uniform(.4,.8),[7,10,6,1])]][w]
        P.append((norm(synth(ph,b)),t,rng.uniform(.25,1)*np.exp(-t*.18)));t+=rng.uniform(.7,1.5)
for k in range(26):
    t=rng.uniform(.1,.8);r=rng.uniform(.17,.26);g=rng.uniform(.3,.9);e=rng.uniform(4.2,6.6)
    while t<e:P.append((clap(),t,g*.75*min(1,(e-t)/1.2)));t+=r*rng.uniform(.9,1.12)
save('cheer',room(mix(P,7.2),1.2,.22,4200),'64k',.92)
P=[(norm(synth([('n',.08,[0]),('e',rng.uniform(.45,.7),[4,7,3,-2])],b)),rng.uniform(0,.35),rng.uniform(.4,1)) for b in voices(5)];save('nono',room(mix(P,1.5),1.0,.2,3600),'48k',.85)
P=[];vo='aeiou';co='mnlrvjkbdtsS'
for k,b in enumerate([112,124,138,150,205,222,238]):
    t=rng.uniform(0,1.5)
    while t<11.2:
        ph=[];s=0
        for _ in range(rng.integers(5,14)):
            c=co[rng.integers(len(co))];ph.append((c,rng.uniform(.045,.08),[s]));s=float(np.clip(s+rng.normal(0,1.4)-.12,-5,5));ph.append((vo[rng.choice(5,p=[.32,.24,.2,.16,.08])],rng.uniform(.07,.15),[s]))
        y=norm(synth(ph,b));P.append((y,t,rng.uniform(.35,.8)));t+=len(y)/SR+rng.uniform(.3,2.6)
y=room(mix(P,13),.7,.35,2600)[:int(13*SR)];f=int(1.2*SR);y[:f]=y[:f]*np.linspace(0,1,f)+y[-f:]*np.linspace(1,0,f);save('murmur',y[:-f],'48k',.8)
