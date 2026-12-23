# Reading platform and a cushion on a continuous bent frame
r=group('Reading',(-1.66,-.89,.014),.57,house)
box(linen,(-.02,-.01,.016),(2.07,2.25,.032),.012,r)
for i in range(6):
 box(ebony,(-.94+i*.018,0,.032),(.006,2.24,.002),0,r)
for i in range(86):
 x=-1.02+i*.0239
 tube(linen,[(x,-1.11,.021),(x+U(-.01,.01),-1.18,.005)],.003,r)
seat=group('Cantilever',(0,0,.035),0,r)
for x in [-.535,.535]:
 pts=[(x,.44,.022),(x,-.311,.022)]
 for i in range(25):
  a=i*pi/48;pts.append((x,-.311-.123*sin(a),.145-.123*cos(a)))
 pts.append((x,-.434,.288))
 for i in range(25):
  a=i*pi/48;pts.append((x,-.31-.124*cos(a),.288+.124*sin(a)))
 pts.append((x,.31,.412))
 for i in range(25):
  a=i*pi/48;pts.append((x,.31+.126*sin(a),.538-.126*cos(a)))
 pts.append((x,.53,.97))
 tube(chrome,pts,.021,seat)
tube(chrome,[(-.54,.44,.023),(.54,.44,.023)],.021,seat)
piping=mat('Oxblood thread','781d11')
for z,w,h,d,y,ang in [(.465,1.19,.28,1.02,-.055,-.073),(.901,1.238,.44,.395,.404,-.18)]:
 g=group('Upholstery',(0,y,z),0,seat);g.rotation_euler.x=ang
 box(red,(0,0,0),(w,d,h),min(h*.466,d*.478),g)
 for e in [-1,1]:
  pts=[]
  for j in range(161):
   a=T*j/160
   def powr(v):return math.copysign(abs(v)**(.82 if z>.8 else .48),v)
   pts.append((e*w*.445,powr(cos(a))*d*.479,powr(sin(a))*h*.465))
  if z<.8:tube(piping,[(x*.945,y*.945,h*.96) for x,y,h in pts],.0022,g)
stool=group('Stool',(-.43,-1.475,.016),.23,house)
cy(ebony,(0,0,.412),.293,.076,stool)
for j in range(3):cy(ebony,(.174*cos(T*j/3),.174*sin(T*j/3),.19),.05,.38,stool)
book=group('Reading copy',(0,-.175,.637),-.17,r)
book.rotation_euler.x=-.068
for e in [-1,1]:
 box(inks[3],(e*.134,0,.004),(.269,.349,.012),.003,book)
 box(paper,(e*.134,0,.026),(.26,.338,.034),.004,book)
 def page(u,v):return (e*(.003+.263*u),.337*(v-.5),.045+.016*sin(pi*u)**.83+.006*u*v)
 run('ink.py')
 for i in range(1,11):
  def under(u,v):
   x,y,z=page(u,v);return x,y,.043+(z-.043)*i/11
  grid('Leaf',paper,under,42,3,book,.00063)
# Turned trestles and oval walnut top
table=group('Table',(1.23,.67,.014),.49,house)
for x in [-.79,.79]:
 leg=turn(oak,(x,0,0),[(.25,0),(.251,.017),(.264,.026),(.265,.042),(.212,.65),(.214,.68),(.26,.704)],table,96)
 leg.scale.x=.56
 for j in range(36):
  a=T*j/36
  tube(ebony,[(x+.147*cos(a),.264*sin(a),.045),(x+.119*cos(a),.211*sin(a),.651)],.0014,table)
top=turn(oak,(0,0,0),[(0,.699),(1.247,.699),(1.38,.725),(1.41,.742),(1.41,.758),(1.401,.766),(1.38,.768),(0,.768)],table,196)
top.scale.y=.495
for e in [-1,1]:
 c=group('Chair',(.17*e,-e*(.92 if e==1 else .85),0),(.21 if e==1 else pi-.11),table)
 for x in [-.221,.221]:
  tube(chrome,[(x,-.203,.01),(x,-.19,.422),(x,-.178,.45),(x,.188,.45),(x,.204,.418),(x,.224,.01)],.012,c)
  tube(chrome,[(x,-.185,.435),(x,-.26,.812)],.011,c)
 box(ebony,(0,0,.461),(.49,.457,.041),.019,c)
 grid('Bentwood',oak,lambda u,v:((u-.5)*.537,-.305+.086*(2*u-1)**2-.039*v,.666+.194*v+.015*sin(u*pi)),48,6,c,.016)
 for x in [-.22,.22]:
  ball(chrome,(x,-.269,.768),(.008,.013,.008),c)
place=group('Supper',(0,0,.77),0,table)
ceramic=mat('Bone china','f9ebd2',.26)
water=mat('Water','f8fcff',.01,glass=1.33)
for e in [-1,1]:
 p=group('Setting',(.18*e,-.397*e,.001),0 if e==1 else pi,place)
 turn(ceramic,(0,0,0),[(0,0),(.09,0),(.094,.006),(.145,.017),(.168,.03),(.169,.034),(.166,.035),(.124,.017),(.086,.012),(0,.012)],p,112)
 tube(gold,[(.161*cos(j*T/120),.161*sin(j*T/120),.033) for j in range(120)],.00075,p,True)
 cup=group('Goblet',(.314,.229,0),0,p)
 turn(glass,(0,0,0),[(0,0),(.05,.001),(.051,.004),(.046,.006),(.009,.009),(.004,.021),(.003,.092),(.007,.106),(.045,.122),(.054,.14),(.05,.217),(.0484,.217),(.052,.142),(.043,.124),(0,.11)],cup,96)
 turn(water,(0,0,0),[(0,.111),(.042,.125),(.052,.143),(.05,.168),(.048,.167),(0,.167)],cup,80)
 for x in [-.22,.216]:
  box(chrome,(x,-.043,.006),(.016,.154,.01),.004,p)
  if x<0:
   box(chrome,(x,.051,.008),(.027,.04,.005),.002,p)
   for j in range(4):box(chrome,(x-.012+j*.008,.093,.009),(.003,.048,.003),.001,p)
  else:box(chrome,(x-.004,.075,.007),(.023,.11,.004),.002,p)
for j in range(22):
 a=U(0,6.28);d=U(.013,.094)
 ball(oak,(.174+d*cos(a),-.39+d*sin(a),.015),(U(.001,.005),.002,.002),place)
run('stilllife.py')
