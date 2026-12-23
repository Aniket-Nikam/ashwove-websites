peel=mat('Mandarin','db3203',.52,0,('ff970b',(82,82,82)),.0014)
pulp=mat('Blood orange','8b0802',.33,0,('ff6505',(151,151,151)),.00068)
pith=mat('Pith','ffdd89')
for x,y,R in [(-.876,.14,.081),(-.838,-.045,.075)]:
 ball(peel,(x,y,R*.94),(R,R,R*.94),place);cy(inks[3],(x,y,R*1.88),.008,.006,place)
cut=group('Citrus',(-.607,-.155,.075),.57,place);cut.rotation_euler.x=.62;cut.location.z=.045
turn(peel,(0,0,0),[(.082*cos(i*pi/60),-.082*sin(i*pi/60)) for i in range(30,-1,-1)],cut)
cy(pith,(0,0,0),.079,.0018,cut)
for j in range(11):
 def wedge(u,v):
  a=(j+.035+.967*u)*T/11
  return (.075*v*cos(a),.074*v*sin(a),.0017+.002*sin(pi*u)+U(0,.00085))
 grid('Segment',pulp,wedge,26,32,cut,.0004)
def twist(u,v):
 a=u*7.3
 return (-.56+.079*cos(a)+u*.155,-.055+.06*sin(a),.016+.014*sin(2*a)+.033*v)
grid('Rind',peel,twist,100,4,place,.004)
def cloth(u,v):
 x=.51+.449*u+.052*sin(7*v+u*3)+.093*v+.018*sin(11*u+4*v)
 edge=.694*sqrt(1-(x/1.41)**2)-.015
 t=1.01*v-.22+.049*sin(8*u+2*v)
 over=max(0,t-edge)
 w=.017*sin(18*u+v*5+sin(9*v+u*8)+.6*cos(v*6))+.007*sin(37*u+v*6)+.004*sin(54*u-5*v)
 return (x,-min(t,edge)-.039*(1-exp(-over*44))-w*min(1,over*11),.035+w+.054*exp(-((u-.3)**2+(v-.36)**2)*35)-over)
grid('Napkin',linen,cloth,112,132,place,.003)
for v in [.022,.031,.97]:
 tube(inks[1],[cloth(j/110,v) for j in range(111)],.0018,place)
