# Metro East First Responder Golf

## Playable courses

| Course | Holes | Par | Blue tees |
| --- | ---: | ---: | ---: |
| Triple Lakes · Millstadt, Illinois | 18 | 72 | 6,205 yd |
| Elmwood · Belleville, Illinois | 9 | 36 | 3,030 yd |

### Triple Lakes

The first hole climbs about 34 feet. The second turns sharply right. On the 185-yard third, the pond sits about 36 feet below the tee, but the green returns almost to tee height. Look for a bunker short and left of the green. Water comes back into play on Nos. 5, 8, 10, 12 and 13.

Tee positions and routes are estimates based on mapped tee boxes, fairways, greens and cart paths. The layout uses the blue scorecard where its yardages differ slightly from the yardage book. The pond outlines on Nos. 5 and 8 and the bunkers on Nos. 4 and 18 are approximations where map data was incomplete.

[OpenStreetMap course area](https://www.openstreetmap.org/way/509095430) · [Bad Golf scorecard](https://officialbadgolf.com/courses/il/triple-lakes-golf-course/) · [Number & Line yardage book](https://numberandline.com/courses/triple-lakes)

### Elmwood

The game interprets “Lakes of Elmwood” as Elmwood Golf Course at 1400 Eiler Road in Belleville. The nine holes follow the mapped routes, with the blue scorecard setting each hole’s length. The same pond sits right of the opening drive and crosses the approach on the 185-yard ninth. No. 5 climbs about 52 feet, and No. 7 plays 433 yards uphill.

[Elmwood Golf Course](https://www.elmwoodgolf.com/) · [OpenStreetMap course area](https://www.openstreetmap.org/way/1417235195) · [ForeTee scorecard](https://gcr.foretee.com/golf-course-scorecard/illinois/belleville/usa/elmwood-golf-course/4383/)

## How the courses were modeled

The [course database](./layouts.js) stores each hole in yards from the tee. Each pair gives the distance to the right, then the distance toward the pin. The tee is at `[0, 0]` and the pin is at `[0, yards]`. The forward scale fits the scorecard yardage, so distances along a dogleg can exceed the listed length. Bearings run clockwise from north. Green outlines are centered on the pin and scaled to their estimated dimensions. Cart paths show mapped sections near the hole.

Elevation profiles use [USGS 3D Elevation Program data](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) sampled along each route at roughly 15-yard intervals. Each sample pairs forward yards with height in feet relative to the tee. The game interpolates between samples and adds side slopes, green breaks and shoreline transitions. Trees, scenery, moving hazards and pin placements are creative choices. These layouts are for arcade play and have no survey accuracy guarantee.

[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) served as a visual reference. The game draws its own terrain and course diagrams without embedding aerial imagery.

### Course data license

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The adapted course geometry database in [layouts.js](./layouts.js) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This license covers the course database only. Game code, artwork and audio are separate.

## Research for future courses

### Annbriar · Waterloo, Illinois

The first nine give way to a wooded creek valley on the back nine. No. 14 is a par 5 that bends left, drops roughly 85 feet and crosses water. Five bunkers shape the route, including one at the green.

[Pocket Looper course guide](https://pocketlooper.golf/course/annbriar-golf-course-waterloo) · [Number & Line hole maps](https://numberandline.com/courses/annbriar)

### Stonewolf · Fairview Heights, Illinois

Use the club’s hole order. Some maps reverse the nines. The club lists five sets of tees with 6,943 yards from the black tees. From there, No. 12 stretches to 595 yards at par 5. The closing pair switches from a 158-yard par 3 to a 446-yard par 4.

[Stonewolf scorecard](https://stonewolfgolf.com/scorecard/) · [Number & Line alternate ordering](https://numberandline.com/courses/stonewolf)

### Far Oaks · Caseyville, Illinois

A creek guards the front and left of the sixth green. On No. 12, players can stay right or carry the middle bunker with a 220-yard drive to cut the left turn. No. 14 bends downhill to the right, with marshland just before the green.

[Far Oaks hole guide](https://faroaksgolf.com/hole-by-hole/)

### Forest Park · St. Louis, Missouri

Hawthorn, Dogwood and Redbud are each par-35 nines. Pair two for an 18-hole round through mature trees, water and rolling fairways. Dogwood offers a dramatic finish from the black tees. Its 131-yard eighth is followed by a 633-yard par 5.

[Course overview](https://arcisgolf.com/clubs/the-courses-at-forest-park/golf-course) · [Club scorecard](https://arcisgolf.com/hubfs/Forest%20Park%20Scorecard.jpg)
