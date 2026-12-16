# Millstadt course data

The five loops follow mapped Millstadt, Illinois street centerlines. They are designs for a closed-course game, without live location tracking or map requests. Points are geographic coordinates from public mapping data, not GPS traces collected on a drive. The game can round corners and change distances for play. Scenery is illustrative. Do not use the courses as driving directions.

| Course | Mapped lap | Start | Key feature |
| --- | ---: | --- | --- |
| Station Sprint | 1,347 m | Laurel at Jefferson | Ambulance station and the Tin Man |
| Rocket Park | 2,080 m | Parkview at Tyler | Parkview curves toward Jefferson |
| West Side Dash | 1,634 m | Illinois at Dallas | Coachlite and Blackburn Manor |
| Madison Bend | 1,898 m | Madison at Lake Audrey Lane | Tight turn onto Laurel |
| Jefferson Run | 2,152 m | Jefferson at Morgan Lake Drive | South Mulberry sweep |

## Geometry and checks

Each pair in `routes.js` is [longitude, latitude] in decimal degrees, NAD83. The last point connects to the first. The matching entry in `roads` names each outgoing segment. The `meters` value sums the original centerline segments before rounding corners. Turn counts are changes in heading greater than 40 degrees at individual vertices. Each loop is continuous and has no self-intersections. The 129 segments across all five courses are distinct. Courses may share intersections.

## Sources and credits

- Public-domain U.S. Census Bureau 2025 TIGER/Line data for St. Clair County, FIPS 17163. [All Roads](https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_17163_roads.zip) supplies the street geometry and labels. [All Lines](https://www2.census.gov/geo/tiger/TIGER2025/EDGES/tl_2025_17163_edges.zip) supplies block address ranges. [Area Water](https://www2.census.gov/geo/tiger/TIGER2025/AREAWATER/tl_2025_17163_areawater.zip) supplies approximate lake centers.
- Approximate scenery anchors use the relevant block or intersection from [Millstadt Ambulance Service](https://www.millstadtems.org/about), [Village of Millstadt](https://www.villageofmillstadt.org/home/files/apply-now), and the [Tin Man race description](https://millstadttinmanhalfmarathonand5krun.itsyourrace.com/event.aspx?id=10105). General park locations use the [MEPRD Park Directory, p. 57](https://cms4files.revize.com/madisoncountyilus/Park-Directory.pdf#page=57).
- The Rocket Ship Park marker uses the approximate base of the climbing rocket in the [Parkview Drive playground](https://www.openstreetmap.org/way/327169957), estimated from [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/20/402741/261868). The original 3D model takes its colors and slide shape from [repainting photos](https://certapro.com/belleville/portfolio/playground-rocket-ship-in-millstadt-il/) and [park photos](https://playstlouis.blogspot.com/2021/09/village-park-millstadt.html). Races show the rocket at 1.5× its tour scale to keep it visible at speed.
- The Old Water Tower point uses OpenStreetMap node 12534091594. For quality control, centerlines were compared with [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License. At one-meter intervals along the five loops, each sample was within nine meters of a road on the comparison map. The exported street geometry and labels use Census records throughout.

The restored water tower is modeled using the [Friends of the Old Millstadt Water Tower](https://www.millstadtwatertower.org/) and [Landmarks Illinois preservation photographs](https://www.landmarks.org/preservation-programs/richard-h-driehaus-foundation-preservation-awards/friends-of-the-old-millstadt-water-tower/). The tower shape, details, and lettering are illustrated approximations. In-game proximity labels use a kart's position on this map. No device location is requested.
