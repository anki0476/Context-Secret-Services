// Case 001 inspectable objects: evidence plus ordinary props.
import {PLACES as P, PLANTERS, LANTERN_X, TERRACE, SUPPLY_CRATES} from './layout.js';
// Inspectable objects are semantic props, not every individual polygon.
// Large props use a footprint (radius or bounds) so evidence remains reachable around furniture.
// y is the height of the floating name tag above the prop.
const object=(id,name,x,z,y=.7,radius=.25,clue=null,note='Nothing here connects to the photograph.')=>({id,name,x,z,y,radius,clue,note});
const area=(id,name,bounds,y,note)=>({...object(id,name,(bounds[0]+bounds[1])/2,(bounds[2]+bounds[3])/2,y,0,null,note),bounds});
const T=P.dessertTable;
export const objects=[
 // Evidence.
 object('trolley','Catering trolley',P.trolley.x,P.trolley.z,1.75,.7,'receipt'),
 object('phone','Work phone',P.phone.x,P.phone.z,1.75,.45,'phone'),
 object('packing','Pastry delivery box',P.pastryBox.x,P.pastryBox.z,1.3,.7,'plaque'),
 object('storage','Cold-storage cooler',P.cooler.x,P.cooler.z,1.3,.55,'crate'),
 object('banner','Party banner',P.banner.x,P.banner.z,2.4,.7,'banner'),
 // Ordinary props: they make the room believable and let the player choose where to look.
 ...SUPPLY_CRATES.map(c=>object(c.id,c.name,c.x,c.z,1.2,.55,null,c.note)),
 area('table','Dessert table',[T.x-T.w/2,T.x+T.w/2,T.z-T.d/2,T.z+T.d/2],1.6,'A long buffet table with a pressed cloth. Nothing tucked under the skirt.'),
 object('cake','Farewell cake',P.cake.x,P.cake.z,2.25,.45,null,'The icing says “GOOD RIDDANCE.” That is already in the photograph. You need evidence of why it is here.'),
 object('cupcakes','Cupcake stand',P.cake.x+1.25,P.cake.z-.1,2.15,.3,null,'Lemon cupcakes on a tiered stand. Delicious, but no clue.'),
 object('plates-stack','Stacked plates',P.cake.x-1.05,P.cake.z-.15,1.7,.3,null,'Clean plates, ready for cake. No clue here.'),
 object('host','Returning CEO',P.host.x,P.host.z,2.95,.4,null,'He is waiting for the reception to begin. His expression alone cannot tell you what happened.'),
 area('drinks-cart','Drinks cart',[P.drinksCart.x-P.drinksCart.w/2,P.drinksCart.x+P.drinksCart.w/2,P.drinksCart.z-P.drinksCart.d/2,P.drinksCart.z+P.drinksCart.d/2],1.75,'Lemonade, sparkling water and a tray of glasses. Nothing hidden behind the bottles.'),
 object('ice-bucket','Ice bucket',P.drinksCart.x-.65,P.drinksCart.z,1.75,.3,null,'Half-melted ice. Just ice.'),
 object('cocktail-a','Cocktail table',P.cocktailA.x,P.cocktailA.z,1.95,.45,null,'A high table with a couple of abandoned glasses. No clue here.'),
 object('cocktail-b','Cocktail table',P.cocktailB.x,P.cocktailB.z,1.95,.45,null,'Napkins and a half-finished lemonade. Nothing useful.'),
 ...PLANTERS.map((p,i)=>object('plant-'+i,'Potted tree',p.x,p.z,1.4,.45,null,'Leaves, soil, and an ordinary planter. No clue here.')),
 ...LANTERN_X.map((x,i)=>object('lantern-'+i,'Paper lantern',x,-4.35,3.6,.35,null,'A paper lantern and its cord. No clue here.')),
 object('door','Pavilion door',P.door.x,P.door.z+.35,2.9,.75,null,'The glass door into the office. Deliveries came through here, but the door itself holds no clue.'),
 ...[-3.2,-.6,2.0].map((x,i)=>object('window-'+i,'Pavilion window',x,-4.7,2.4,.6,null,'You peer into the empty office. No clue here.')),
 area('left-wall','Terrace balustrade',[TERRACE.minX,TERRACE.minX+.35,TERRACE.minZ,TERRACE.maxZ],1.2,'Just the terrace balustrade. No clue here.'),
 area('right-wall','Terrace balustrade',[TERRACE.maxX-.35,TERRACE.maxX,TERRACE.minZ,TERRACE.maxZ],1.2,'Just the terrace balustrade. No clue here.'),
 area('front-wall','Terrace balustrade',[TERRACE.minX,TERRACE.maxX,TERRACE.maxZ-.35,TERRACE.maxZ],1.2,'A view over the quay. Lovely, but not evidence.'),
];
