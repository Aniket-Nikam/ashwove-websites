# Atelier II
lamp.location=(-1.33,-1.315,1.93)
s.cycles.diffuse_bounces=4
s.cycles.max_bounces=7
s.cycles.sample_clamp_indirect=3
s.render.use_persistent_data=True
def sockets(a):return a.node_tree.nodes['Principled BSDF'].inputs
sockets(red)['Sheen Weight'].default_value=.22
sockets(red)['Sheen Tint'].default_value=rgb('953635')
sockets(red)['Sheen Roughness'].default_value=.56
sockets(opal)['Emission Color'].default_value=rgb('ffe1ae')
# More variation in the oak, following each stave
for a in floors+[oak]:
 n=a.node_tree.nodes
 f=n.get('Noise Texture')
 f.inputs['Distortion'].default_value=1.52
 f.inputs['Detail'].default_value=8
 for e in n.get('Color Ramp').color_ramp.elements:
  e.color=tuple(v*.57 for v in e.color[:3])+(1,)
# Lightly fluted sill and cast frame hardware
for j in range(5):
 y=-1.84+.798*j
 box(iron,(-3.16,y,.634),(.075,.776,.018),.002,house)
 for z in [.78,2.32]:
  box(iron,(-3.179,y-.388,z),(.036,.05,.094),.004,house)
  cy(chrome,(-3.154,y-.388,z),.009,.096,house)
for j in range(3):
 k=group('Volumes',(-2.928,.14,.637+j*.039),U(-.16,.21),house)
 box(inks[2],(0,0,0),(.283,.41,.032),.004,k)
 for z in [-.017,.017]:box(inks[[0,3,4][j]],(0,0,z),(.29,.417,.004),.001,k)
 box(inks[[0,3,4][j]],(.144,0,0),(.008,.417,.036),.003,k)
# Rooftop railings, dormers and chimney pots
for i in range(9):
 y=i*3-11
 for j in range(3):
  for k in range(2):
   z=-.92-k*1.6;yy=y+j-1
   box(stone[3],(-14.89,yy,z),(.35,.68,.062),.002,skyline)
   for l in range(7):box(iron,(-14.744,yy-.275+l*.092,z+.135),(.014,.012,.27),0,skyline)
   box(iron,(-14.74,yy,z+.27),(.028,.63,.023),0,skyline)
 x=-16.5;z=U(1.3,2.9)
 box(ebony,(x,y,z), (3.11,3.17,.127),.012,skyline)
 for e in [-1,1]:
  box(stone[3],(x+e*.76,y,z-.36),(1.53,3.15,.91),.015,skyline)
 for k in range(3):
  cy(stone[2],(x,y+.37+k*.23,z+.35),.092,.66,skyline,12)
  cy(ebony,(x,y+.37+k*.23,z+.666),.102,.056,skyline,12)
# One plane tree beyond the glazing, clusters of folded leaves
bark=mat('Plane bark','393129')
fol=mat('Olive','4e562d',.72,0,('888642',(9,9,9)),.0004)
verts=[];faces=[]
def branch(p,d,k):
 q=p+d
 if k>0:
  for j in range(3):
   a=U(0,6.28);w=U(.52,1.12)
   branch(q,d*.46+V((cos(a)*w,sin(a)*w,U(-.36,.61)))*(.68**(4-k)),k-1)
 else:
  for j in range(55):
   a=U(0,6.28);c=q+V((U(-.35,.35),U(-.36,.36),U(-.22,.32)))
   u=V((.086*cos(a),.086*sin(a),U(-.094,.094)));v=V((-.049*sin(a),.049*cos(a),.029))
   i=len(verts);verts.extend([c-u,c-v,c+u,c+v,c+V((0,0,.022))])
   for m in range(4):faces.append((i+m,i+(m+1)%4,i+4))
 tube(bark,[p,p.lerp(q,.45)+V((.01,.04,0)),q],.006*1.82**k,skyline)
for j in range(3):branch(V((-7.9,1.95,-3)),V((U(-.66,.66),U(-1.7,1.7),U(1.83,3.1))),4)
mesh('Canopy',verts,faces,fol,parent=skyline,sm=False)
bulb.location=(0,0,-.069)
bulb.rotation_euler=(V((-.14,.24,-1))).to_track_quat('-Z','Y').to_euler()
bulb.data.spread=1.1
bulb.data.color=rgb('ffd593')[:3]
rear.data.energy=0
strip.location=(-.25,-.64,2.63)
strip.rotation_euler=(lamp.location-strip.location).to_track_quat('-Z','Y').to_euler()
strip.data.color=rgb('c4d7ff')[:3]
strip.data.diffuse_factor=.04
window.data.color=rgb('b5d4ff')[:3]
sun.rotation_euler=V((6.1,1.7,-2.1)).to_track_quat('-Z','Y').to_euler()
sun.data.angle=.024
sun.data.color=rgb('ffcf92')[:3]
# Hide the removed walls from primary rays while keeping their bounce
for o in infill.children_recursive:
 o.visible_camera=False
 o.visible_shadow=False
mount.hide_render=True
ground.hide_render=True
def lightset(t):
 sun.data.energy=4.5*(1-t)**3
 window.data.energy=155*(1-t)+11
 north.data.energy=48*(1-t)+3
 strip.data.energy=10+6*t
 bulb.data.energy=t*3.75
 core.data.energy=t*.31
 sockets(opal)['Emission Strength'].default_value=3.2*t
 sockets(lantern)['Emission Strength'].default_value=1.65*t
 bg.inputs[0].default_value=tuple((1-t)*a+t*b for a,b in zip((.55,.72,1,1),(.034,.139,.359,1)))
 bg.inputs[1].default_value=.55-.27*t
 s.view_settings.exposure=.15
