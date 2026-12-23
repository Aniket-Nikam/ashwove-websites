# Ivory slatted shutters and handrail beyond the reveal
for i in range(15):
 box(iron,(-.84+.078*i,2.92,.92),(.012,.014,.74),.001,skyline)
box(iron,(-.31,2.92,1.3),(1.3,.042,.038),.005,skyline)
for i in range(17):
 box(oak,(-.71,2.66,.81+.117*i),(.214,.084,.036),.002,skyline).rotation_euler.x=.34
# Roofscape beyond. Windows are inset with sills and central mullions.
for o in list(skyline.children):
 if o.data and o.data.materials[0] in [iron,lantern] and o.dimensions.z>.8:
  x,y,z=o.location;side=x<-14 and y<15
  g=group('Frame',(x,y,z),pi/2 if side else 0,skyline)
  box(ebony,(0,-.038,0),(.024,.026,.89),0,g)
  box(ebony,(0,-.03,.079),(.45,.04,.028),0,g)
  box(stone[2],(0,-.03,-.48),(.55,.13,.05),0,g)
  if not side:
   for e in [-1,1]:box(inks[3],(.33*e,0,0),(.17,.07,.94),0,g)
for i in range(17):
 x=i*3.3-24;y=U(36,40);h=U(.66,4.8)
 box(rnd.choice(stone),(x,y,h-6),(3.5,4,12),0,skyline)
 box(iron,(x,y,h),(3.6,4.2,.19),.015,skyline)
 box(iron,(x+.87,y,h+.45),(.29,.42,.92),.012,skyline)
# Clocktower, small bell openings and a zinc roof
tower=group('Campanile',(-17.95,34,0),.23,skyline)
box(stone[1],(0,0,1.1),(1.78,1.78,11.2),.025,tower)
for h in [4.64,5.18,6.65]:box(stone[0],(0,0,h),(2,2,.136),.021,tower)
for i in range(4):
 side=group('Louvre',(0,0,0),i*pi/2,tower)
 for x in [-.36,.36]:
  box(iron,(x,-.90,5.82),(.38,.06,.91),.03,side)
  ball(iron,(x,-.90,6.28),(.19,.038,.19),side)
turn(inks[3],(0,0,6.71),[(1.39,0),(.74,.48),(.1,2.36),(0,2.62)],tower,4)
cy(iron,(0,0,9.42),.031,.84,tower)
# Narrow highlights reflected in the folded metal
strip=light('Sky reflection',(.04,-1,2.79),(1.28,.68,1.73),16,'ffddab',1.4)
strip.data.shape='RECTANGLE';strip.data.size_y=.115
strip.data.diffuse_factor=.15
# Hand woven striped cushion edge and a trailing bookmark
grid('Silk ribbon',inks[1],lambda u,v:(.035+.015*u+.04*v,-.142-.141*v,.042-.053*sin(v*1.57)),4,36,book,.0006)
for z in [.84,.943]:
 for e in [-1,1]:
  ball(iron,(e*.54,.566,z),(.018,.02,.018),seat)
# Ceramic cup with looping handle
mug=group('Stoneware',(-.43,-1.475,.466),-.3,house)
turn(ceramic,(0,0,0),[(0,0),(.042,0),(.046,.004),(.052,.076),(.05,.079),(.048,.076),(.041,.012),(0,.01)],mug)
cy(ebony,(0,0,.063),.047,.004,mug)
tube(ceramic,[(.046+.033*cos(i*pi/40-pi/2),0,.041+.025*sin(i*pi/40-pi/2)) for i in range(41)],.005,mug)
