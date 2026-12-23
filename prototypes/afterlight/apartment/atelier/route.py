lamp.location=(1.23,.67,1.79)
bulb.rotation_euler=(0,0,0);bulb.data.spread=1.43
strip.location=(1.9,-.1,2.44)
strip.rotation_euler=(lamp.location-strip.location).to_track_quat('-Z','Y').to_euler()
# A short adjustable reading arm clamped to the window return.
joint=group('Reading light',(-2.73,-.84,.62),0,house)
cy(iron,(0,0,.02),.09,.04,joint)
tube(iron,[(0,0,.04),(0,0,.78),(.34,-.27,.92),(.52,-.42,.89)],.012,joint)
for a in [(0,0,.78),(.34,-.27,.92)]:ball(gold,a,(.026,.026,.026),joint)
shade=group('Cone',(.52,-.42,.89),0,joint)
shade.rotation_euler=V((.647,.21,-.79)).to_track_quat('-Z','Y').to_euler()
turn(iron,(0,0,0),[(0,.046),(.032,.046),(.037,.013),(.122,-.135),(.119,-.137),(.026,.01),(0,.01)],shade)
cy(gold,(0,0,.016),.038,.014,shade)
read=light('Page',(0,0,-.136),(0,0,-.9),1,'ffdaa9',.132,g=shade)
read.data.spread=.94
# Exhibition sweep dissolves outside the actual windows.
sweep=mat('Paper sky','ffffff',lit=.59)
nd=sweep.node_tree
mix=nd.nodes.new('ShaderNodeMixShader')
white=nd.nodes.new('ShaderNodeEmission');white.inputs[0].default_value=(.99,.968,.93,1);white.inputs[1].default_value=1.27;nd.links.new(white.outputs[0],mix.inputs[1])
nd.links.new(nd.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[2])
nd.links.new(mix.outputs[0],nd.nodes['Material Output'].inputs[0])
for o in [box(sweep,(-3.6,0,0),(.012,210,90),0),box(sweep,(0,3.02,0),(110,.012,90),0),ground]:
 o.hide_render=False;o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
ground.data.materials[0]=sweep
# Time, camera, look point, focal length
keys=[
(0,(17.2,-22,15.5),(0,0,1.22),79),
(14,(5.35,-7.7,4.41),(.36,.18,1.28),40),
(27,(2.84,-3.06,1.75),(1.02,.61,1.24),39),
(38,(2.32,-2.33,1.37),(1.06,.62,1.32),35),
(47,(2.08,-1.21,1.41),(1.12,.49,1.08),44),
(56,(2.51,-.94,1.39),(1.19,.68,1.54),40),
(65,(2.64,-1.53,1.48),(.31,.26,1.3),31),
(74,(.46,-2.52,1.34),(-1.48,-.86,.98),33),
(83,(-.91,-2.03,1.36),(-1.57,-1.046,.735),49),
(93,(-1.433,-1.36,1.47),(-1.557,-1.046,.716),42),
(100,(-1.376,-1.142,1.265),(-1.438,-.984,.716),33)]
def smooth(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
def curve(t):
 i=max(j for j in range(len(keys)-1) if keys[j][0]<=t)
 a,b,c,d=[keys[max(0,min(len(keys)-1,j))] for j in (i-1,i,i+1,i+2)]
 h=c[0]-b[0];u=(t-b[0])/h
 def interp(j):
  A,Bb,C,D=[V(k[j]) if j<3 else k[j] for k in [a,b,c,d]]
  m=(C-A)*h/(c[0]-a[0]) if i else (C-Bb)*.48
  n=(D-Bb)*h/(d[0]-b[0]) if i<len(keys)-2 else (C-Bb)*.12
  return Bb+(C-Bb)*smooth(u)+m*u*(1-u)**2-n*u*u*(1-u)
 return [interp(j) for j in [1,2,3]]
glow=light('Walnut bounce',(1.2,.85,.878),(1.08,2.4,1.6),0,'ff994d',1.2)
rim=light('Sill bounce',(-2.4,-1.36,1.97),(-1.64,-.48,.82),0,'ffd8a8',.88)
def setup(t,phone=False,fixed=None):
 global ratio
 p,q,f=curve(t)
 if phone:
  ratio=844/390
  if t==0:p=V((6,-9.6,8.6));q=V((-.21,-.15,1.4));f=32
  elif t==100:f=29
  else:f*=.84
 else:ratio=.625
 if phone and t>0:
  for panel in infill.children_recursive:
   panel.visible_camera=panel.location.z>3
  mount.hide_render=False
 pose(p,q,f)
 dusk=smooth((t-27)/12) if fixed==None else fixed
 lightset(dusk);read.data.energy=1.1*dusk
 bulb.data.energy=12*dusk;rear.data.energy=.9*dusk;glow.data.energy=12*dusk;rim.data.energy=5.4*dusk
 mix.inputs[0].default_value=smooth((t-11)/12)
run('edition.py')
