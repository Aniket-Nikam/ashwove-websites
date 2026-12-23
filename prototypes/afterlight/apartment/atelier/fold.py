lamp=group('FOLD / 01',(1.23,.67,1.79))
spine=group('Suspension',parent=lamp)
cy(iron,(0,0,1.26),.005,2.39,spine)
mount=cy(iron,(0,0,1.412),.077,.034,spine)
cy(gold,(0,0,.132),.033,.146,spine)
for z in [.175,.183,.19]:cy(iron,(0,0,z),.034,.002,spine)
ring=group('Retaining ring',parent=lamp)
turn(gold,(0,0,0),[(.026,.01),(.155,.01),(.157,.015),(.151,.023),(.053,.08),(.027,.08),(.026,.01)],ring,128)
for i in range(18):
 a=T*i/18
 cy(iron,(.111*cos(a),.111*sin(a),.044),.006,.008,ring,20)
blades=[]
for j in range(3):
 leaf=group('Spun wing '+str(j+1),(0,0,j*.0006),j*T/3+.21,lamp)
 blades.append(leaf)
 def shape(u,v):
  a=(v-.5)*2.62+.37*u
  k=sin(pi*v)**.68
  rad=.064+(.275+.276*k)*u
  z=.068+.074*sin((rad-.064)*pi/.55)-.136*((rad-.064)/.55)**1.68+.158*(v-.5)*(.14+.86*u)-.048*(1-k)*u
  return (rad*cos(a),rad*sin(a),z)
 o=grid('Hammered leaf',bronze,shape,84,96,leaf,.0032)
 o.data.materials.append(gold);o.modifiers['Gauge'].material_offset=1
 tube(gold,[shape(1,j/160) for j in range(161)],.0021,leaf)
 for x,y in [(0.104,.002),(.102,.024)]:
  cy(gold,(x,y,.073),.008,.038,leaf)
  box(iron,(x,y,.0923),(.010,.0016,.0006),0,leaf,.44)
diff=group('Opal lens',parent=lamp)
opal=mat('Etched opal','ffda9e',.4,0,lit=5)
turn(iron,(0,0,0),[(.162,-.035),(.176,-.035),(.177,-.026),(.159,.012),(.132,.012),(.162,-.035)],diff,128)
turn(opal,(0,0,0),[(0,-.054),(.087,-.052),(.148,-.044),(.166,-.034),(.166,-.018),(0,-.018)],diff,128)
for i in range(5):cy(gold,(0,0,-.04+i*.0012),.154+i*.002,.0008,diff,128)
bulb=light('Underlight',(0,0,-.067),(0,0,-1),42,'ffb762',.27,g=lamp)
bulb.data.spread=1.28
core=light('Seam',(0,.201,.016),(0,1,0),3,'ffa34a',.042,'POINT',lamp)
rear=light('Wash',(-.035,.394,-.084),(.28,1.67,-.36),10,'ffae57',.088,g=lamp)
rear.data.shape='RECTANGLE';rear.data.size=.54;rear.data.size_y=.042;rear.data.spread=.54
