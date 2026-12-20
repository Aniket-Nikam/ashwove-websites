"""Metres. Helpers take web coordinates, Y up, +Z towards viewer."""
import bpy as b, math, random, os
from math import pi, sin, cos
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(19)
def xyz(x,y,z): return (x,-z,y)
mats={}
def finish(o,n,bevel=0):
    o.name=n
    if n not in mats:
        m=mats[n]=b.data.materials.new(n)
        m.diffuse_color=(*{'Leaf':(.35,.17,.05),'Walnut':(.14,.052,.022),'Pin':(.55,.34,.13),'Cable':(.01,.008,.006),'Stone':(.09,.06,.04)}.get(n,(.76,.68,.55)),1)
        m.metallic=.9 if n in ['Pin','Leaf'] else 0
    o.data.materials.append(mats[n])
    if bevel:
        v=o.modifiers.new('Rolled edge','BEVEL'); v.width=bevel; v.segments=4
        o.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return o
def box(n,x,y,z,w,h,d,r=.002,angle=0):
    b.ops.mesh.primitive_cube_add(size=1,location=xyz(x,y,z))
    o=b.context.object;o.scale=(w,d,h)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=angle
    return finish(o,n,r)
def rod(n,a,c,r,seg=24):
    u,v=Vector(xyz(*a)),Vector(xyz(*c))
    b.ops.mesh.primitive_cylinder_add(vertices=seg,radius=r,depth=(u-v).length,location=(u+v)/2)
    o=b.context.object;o.rotation_euler=(v-u).to_track_quat('Z','Y').to_euler()
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return finish(o,n,min(.001,r*.08) if r>.006 else 0)
def grid(n,N,M,fn,loc=(0,0,0),wrap=True):
    K=N if wrap else N+1
    me=b.data.meshes.new(n)
    me.from_pydata([xyz(*fn(i/N,j/M)) for j in range(M+1) for i in range(K)],[],[(j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i) for j in range(M) for i in range(N)])
    me.update()
    uv=me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth=True
        for k,l in enumerate(p.loop_indices):uv.data[l].uv=((p.index%N+int(k in [1,2]))/N,(p.index//N+int(k>1))/M)
    o=b.data.objects.new(n,me);b.context.collection.objects.link(o);o.location=xyz(*loc)
    return finish(o,n)
def spin(n,x,y,z,profile,N=48):
    def f(u,v):
        r,h=profile[round(v*(len(profile)-1))]
        return r*cos(u*2*pi),h,r*sin(u*2*pi)
    return grid(n,N,len(profile)-1,f,(x,y,z))
# Three independently formed, rolled shells. Opposing curls open the slit.
for i in range(3):
    def leaf(u,v):
        a=2*pi*u; r=.045+.955*v
        length=[.436,.535,.465][i]
        wave=[-.026,.029,-.036][i]
        return (length*r*cos(a),-.117*v**1.7+wave*r*cos(a)+.038*r*r*sin(2*a+.28*i)+.018*r**6,.325*r*sin(a))
    o=grid('Leaf',112,16,leaf,(0,1.80-.091*i,0))
    s=o.modifiers.new('Sheet','SOLIDIFY');s.thickness=.004;s.offset=0
    v=o.modifiers.new('Hem','BEVEL');v.width=.0017;v.segments=2;v.limit_method='ANGLE'
rod('Cable',(0,1.86,0),(0,4,0),.004)
for j,(r,h,y,n) in enumerate([(.018,.35,1.51,'Pin'),(.041,.012,1.80,'Pin'),(.026,.06,1.812,'Cable'),(.027,.006,1.858,'Pin'),(.011,.035,1.87,'Pin'),(.034,.013,1.709,'Pin'),(.037,.014,1.618,'Pin')]):
    rod(n,(0,y,0),(0,y+h,0),r,64)
for y in [1.827,1.846]:
    rod('Pin',(0,y,.023),(0,y,.029),.006,32)
    box('Cable',0,y,.029,.008,.001,.0005,0,.3)
spin('Diffuser',0,1.436,0,[(.0001,0),(.16,.003),(.171,.014),(.19,.03),(.19,.062),(.13,.077),(.001,.083)],80)
# room
box('Wall',-6,1.8,-1.04,14.6,4,.12)
box('Reveal',1.30,1.8,-1.19,.08,4,.42)
box('Sky',5,1.8,-1.55,8,4,.02)
for x in [1.36,1.77,2.18]:box('Cable',x,1.8,-1.38,.025,4,.055)
box('Cable',2,1.16,-1.38,1.4,.024,.055)
box('Reveal',1.99,.67,-1.1,1.4,.12,.63)
box('Walnut',0,.74,0,2.28,.074,1.03,.016)
box('Walnut',0,.677,0,2.06,.066,.89,.01)
for x in [-.88,.88]:
    box('Walnut',x,.34,0,.092,.68,.78,.02)
# linen on table, curved drop and rippled hem
def cloth(u,v):
    t=max(0,v-.63)*.84
    a=min(t/.032,pi/2)
    return -.82+.37*u+.013*sin(5*v+u)+.006*sin(18*v),.79-.032*(1-cos(a))-max(0,t-.05)+.006*sin(22*u+v*5)+.003*cos(36*u-6*v)+.009*v**7*cos(9*u),-.34+min(v,.63)*1.33+.032*sin(a)+.016*sin(16*u+v)*v**5
grid('Flax',42,54,cloth,wrap=False)
# stoneware and branching olive sprig
spin('Stone',.78,.777,-.16,[(.001,0),(.081,0),(.089,.009),(.102,.056),(.104,.117),(.099,.147),(.085,.177),(.05,.2),(.035,.212),(.032,.257),(.035,.26),(.035,.264),(.029,.264),(.027,.228),(.001,.195)])
for i in range(5):
    p=(.78,1.01,-.16);dx=[-.05,.023,.061,-.018,.041][i];h=[.056,.108,.076,.089,.052][i]
    for j in range(6):
        q=(p[0]+dx+random.uniform(-.021,.021),p[1]+h+random.uniform(-.02,.02),p[2]+random.uniform(-.04,.04))
        rod('Twig',p,q,.002-j*.00022,6);p=q
        if j>0:
            for k in [-1,1]:
                length=random.uniform(.04,.099)*k
                tilt=random.uniform(-.03,.08)
                grid('Olive',3,7,lambda u,v:(v*length,tilt*v+.021*sin(v*pi)+.016*(u-.5)*sin(pi*v),v*.027+.032*(u-.5)*sin(pi*v)),p,False)
# shallow turned bowl
spin('Stone',.36,.778,.14,[(.001,0),(.078,0),(.08,.008),(.14,.03),(.175,.059),(.173,.063),(.137,.039),(.075,.019),(.001,.015)])
# library alcove at -3.3 m
X=-3.3
box('Seat',X,.356,0,.94,.235,.8,.109)
o=box('Seat',X,.74,-.31,.93,.77,.21,.104);o.rotation_euler.x=-.19
for k in [-1,1]:
    x=X+.463*k
    for z in [-.29,.31]:rod('Walnut',(x+.044*k,0,z*1.19),(x,.62,z),.027)
    box('Walnut',x,.63,.01,.089,.065,.862,.029)
    box('Walnut',x,.454,-.04,.054,.04,.73,.016)
box('Flax',X+.16,.699,-.106,.411,.435,.203,.075,-.21).rotation_euler.x=-.24
spin('Walnut',X+.78,0,.12,[(.2,0),(.045,.44),(.24,.48),(.24,.51),(.001,.51)])
for i in range(3):box(['Stone','Flax','Twig'][i],X+.78,.531+.042*i,.12,.27,.042,.19,.004,.13*i)
b.context.scene.render.engine='CYCLES'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('model/Study01.blend'),compress=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('model/raw.glb'),export_apply=True,export_yup=True,export_cameras=False)
