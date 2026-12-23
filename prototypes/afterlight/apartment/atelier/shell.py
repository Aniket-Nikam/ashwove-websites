house=group('Courtyard apartment')
skyline=group('City beyond')
# Plinth and terrazzo perimeter
box(plaster,(0,0,-.158),(6.85,5.45,.29),.015,house)
box(ebony,(0,0,-.014),(6.67,5.24,.024),0,house)
floors=[mat('Quarter sawn %d'%i,c,.45,0,(b,(5,103,30)),.00025) for i,(c,b) in enumerate([('77422a','b8784b'),('854e2d','d29564'),('723e22','c78451'),('89563b','d6a279')])]
for j in range(35):
 y=-2.55+.15*j;x=-3.32
 while x<3.319:
  w=min(3.32-x,U(.58,1.55))
  box(rnd.choice(floors),(x+w/2,y,.006),(w-.001,.149,.015),.0007,house)
  x+=w
for x in [-3.37,3.37]:box(plaster,(x,0,-.008),(.11,5.45,.048),.003,house)
for y in [-2.68,2.68]:box(plaster,(0,y,-.008),(6.65,.11,.048),.003,house)
# Deep masonry reveal, west-facing steel window, limestone seat
box(plaster,(-3.26,0,.282),(.34,5.44,.568),.008,house)
box(plaster,(-3.26,0,3.12),(.34,5.44,.22),.006,house)
for y in [-2.48,2.23]:box(plaster,(-3.26,y,1.68),(.34,.48 if y<0 else .98,3.02),.007,house)
box(plaster,(-3.025,-.25,.56),(.79,4.09,.114),.011,house)
for i in range(6):box(iron,(-3.23,-2.24+i*.798,1.82),(.082,.034,2.46),.004,house)
for z in [.62,1.24,2.45,3.01]:box(iron,(-3.23,-.24,z),(.083,4.02,.034),.003,house)
box(plaster,(-1.11,2.21,1.215),(.26,.56,2.43),.006,house)
box(plaster,(-1.11,.75,1.215),(.26,.19,2.43),.006,house)
# Back wall cut by an off-centre slit looking into the city
for l,r in [(-3.41,-.83),(.22,3.43)]:
 box(plaster,((l+r)/2,2.59,1.62),(r-l,.28,3.24),.005,house)
box(plaster,(-.305,2.59,.355),(1.05,.28,.71),.002,house)
box(plaster,(-.305,2.59,3.055),(1.05,.28,.37),.002,house)
for x in [-.813,.208,-.635]:box(iron,(x,2.55,1.79),(.027,.072,2.18),.002,house)
for z in [.72,2.43,2.86]:box(iron,(-.305,2.55,z),(1.04,.072,.033),.003,house)
box(plaster,(-.30,2.41,.71),(1.12,.53,.07),.004,house)
# Angled partition with a full height walnut book recess
box(plaster,(-1.11,1.66,2.815),(.26,1.64,.83),.006,house)
box(plaster,(-1.34,.75,2.815),(.71,.19,.83),.006,house)
box(ebony,(-1.91,2.4,1.49),(1.44,.10,2.94),.003,house)
for j in range(7):box(oak,(-1.92,2.225,.22+j*.434),(1.47,.39,.03),.003,house)
inks=[mat('Binding',c) for c in ['613425','912c16','d6cead','4a5042','222525','b6946e','ede1ca']]
for j in range(5):
 x=-2.58
 for i in range(rnd.randint(6,18)):
  w=U(.023,.073);h=U(.21,.36);y=U(2.12,2.18)
  box(rnd.choice(inks),(x,y,.235+j*.434+h/2),(w,.204,h),.002,house)
  x+=w+.003
# Return with minimal clerestory framing
box(plaster,(3.31,2.105,1.61),(.24,.74,3.22),.006,house)
# Side walls and ceiling for inhabited view
infill=group('Closure')
box(plaster,(0,0,3.32),(7.2,5.8,.18),.004,infill)
box(plaster,(3.48,0,1.6),(.13,5.6,3.4),.001,infill)
box(plaster,(0,-2.78,1.6),(7.2,.12,3.4),.001,infill)
# Courtyard skyline. Distant low roofs, warm windows, chimneys.
stone=[mat('Distant lime',c,.86) for c in ['96775f','ba9d80','ac8366','8f7567','a79989']]
lantern=mat('Windows','ffc16c',lit=3)
for j in range(16):
 x=-27+3.5*j;y=U(21,33);z=U(.7,3.6)
 box(rnd.choice(stone),(x,y,z-6),(3.54,4,12),.01,skyline)
 box(ebony,(x,y,z),(3.68,4.2,.18),.008,skyline)
 box(stone[1],(x+.93,y,z+.36),(.42,.45,.74),.006,skyline)
 for i in [-1,0,1]:
  for k in range(5):
   box(lantern if rnd.random()<.19 else iron,(x+i,y-2.02,z-.84-1.51*k),(.43,.04,.89),.004,skyline)
for i in range(9):
 y=i*3-11
 z=U(.5,2.2)
 box(rnd.choice(stone),(-17,y,z-5),(4,3.1,10),.01,skyline)
 for j in [-1,0,1]:
  for k in range(3):box(lantern if rnd.random()<.21 else iron,(-14.998,y+j,z-.73-k*1.6),(.06,.44,.87),0,skyline)
sun=light('Sun',(-7,-3.6,2.55),(0,0,0),4.1,'ffe0b0',.042,'SUN')
window=light('West window',(-3.62,-.24,2.3),(1,.4,1.1),210,'d8e6ff',3.35)
north=light('Court',(-.38,3,2),(-1,0,1),88,'aecfff',1.34)
ground=box(mat('Exhibition ground','ffffff',.87,lit=.55),(0,0,-.322),(200,200,.03),0)
run('furniture.py')

run('details.py')
