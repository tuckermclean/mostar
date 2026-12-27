import subprocess,io,numpy as np,cv2
def git(repo,path):
    b=subprocess.run(['git','-C','/tmp/ph/'+repo,'show','HEAD:'+path],capture_output=True).stdout
    return cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR)
# name: repo, asset, target mean sRGB, contrast, saturation kept, normal strength
S={
'ashlar':('textures-stone-4','stone_block_wall',(196,186,164),1.25,.55,1.2),
'rubble':('textures-stone-2','medieval_blocks_05',(176,166,146),1.05,.40,1.0),
'quay':('textures-stone-4','rustic_stone_wall',(168,160,142),1.1,.45,1.0),
'cobble':('textures-stone-2','multicolored_pebble_floor',(166,157,140),.92,.6,1.0),
'pave':('textures-stone-2','grey_stone_path',(172,163,146),1.15,.4,1.0),
'plaster':('textures-concrete','clay_plaster',(226,221,208),1.3,.25,1.0),
'slab':('textures-stone-2','grey_roof_tiles_02',(158,154,143),1.25,.6,1.1),
'wood':('textures-wood-2','old_planks_02',(104,80,58),1.25,1.0,1.0),
'rock':('textures-stone-2','marble_cliff_05',(178,172,158),1.15,.6,1.0),
'ground':('textures-ground-and-terrain-2','grass_path_2',(118,110,80),1.05,1.0,1.0),
'shore':('textures-ground-and-terrain-2','dry_river_pebbles',(160,152,136),1.0,.5,1.0),
'linen':('textures-textiles-and-leather-2','rough_linen',(200,200,200),1.1,.0,.8),
}
def out(name,d,n,rough,ao,h):
    # d: albedo sRGB BGR ; m: R=nx G=ny B=rough ; o: R=ao G=height
    m=np.dstack([rough,n[:,:,1],n[:,:,2]]);o=np.dstack([np.zeros_like(ao),h,ao])
    for dr,sz,qd,qm in(('hi',1024,84,88),('lo',512,82,86)):
        f=lambda im,s:cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if im.shape[0]!=s else im
        cv2.imwrite(f'/home/claude/w/tex/{dr}/{name}_d.webp',f(d,sz),[cv2.IMWRITE_WEBP_QUALITY,qd])
        cv2.imwrite(f'/home/claude/w/tex/{dr}/{name}_m.jpg',f(m,sz),[cv2.IMWRITE_JPEG_QUALITY,qm,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
        cv2.imwrite(f'/home/claude/w/tex/{dr}/{name}_o.jpg',f(o,sz//2),[cv2.IMWRITE_JPEG_QUALITY,86,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
def grade(d,t,con,sat):
    x=d.astype(np.float32)/255;y=x.mean(axis=2,keepdims=True);m=y.mean();t=np.array(t[::-1],np.float32)/255
    low=cv2.GaussianBlur(x,(0,0),160,borderType=cv2.BORDER_WRAP) if 0 else x.mean(axis=(0,1),keepdims=True)
    c=y+(x-y)*sat;cm=c.mean(axis=(0,1),keepdims=True)
    r=t*(np.maximum(c,1e-3)/cm)**con
    return np.clip(r*255,0,255).astype(np.uint8)
def nst(n,k):
    v=n.astype(np.float32)/127.5-1;v[:,:,1:]*=k;return np.clip((v+1)*127.5,0,255).astype(np.uint8)
for k,(r,a,t,c,s,ns) in S.items():
    p=f'{a}/1k/{a}_';d=git(r,p+'diff_1k.jpg');n=git(r,p+'nor_gl_1k.jpg');ro=git(r,p+'rough_1k.jpg');ao=git(r,p+'ao_1k.jpg');h=git(r,p+'disp_1k.jpg')
    if any(x is None for x in(d,n,ro,h)):print('MISSING',k,[x is None for x in(d,n,ro,ao,h)])
    if ao is None:ao=np.full_like(ro,235)
    hh=h[:,:,1].astype(np.float32);lo,hi=np.percentile(hh,[1,99]);hh=np.clip((hh-lo)/(hi-lo+1e-3)*255,0,255).astype(np.uint8)
    out(k,grade(d,t,c,s),nst(n,ns),ro[:,:,1],ao[:,:,1],hh);print(k,d.shape)
p='RoofingTiles007/1K-JPG/RoofingTiles007_1K-JPG_'
d=git('acg-roof',p+'Color.jpg');n=git('acg-roof',p+'NormalGL.jpg');ro=git('acg-roof',p+'Roughness.jpg');h=git('acg-roof',p+'Displacement.jpg');a=cv2.GaussianBlur(h[:,:,1],(0,0),9)
ao=np.clip(200+(h[:,:,1].astype(int)-a.astype(int))*2,90,255).astype(np.uint8);hh=cv2.normalize(h[:,:,1],None,0,255,cv2.NORM_MINMAX)
out('tile',grade(d,(158,96,66),1.0,.9),n,ro[:,:,1],ao,hh)
