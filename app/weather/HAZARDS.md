# Regional public hazard overlays
The existing Weather radar hosts the layers. NWS and USGS earthquake APIs and NOAA NWPS gauge API are public and keyless. The region is fixed server-side, with no caller-controlled upstream URLs or private records. Alerts retrieve only selected county UGCs, and official polygons are distinct from dashed official affected-county boundaries. Overlays expire independently of the radar frame.
Optional NASA FIRMS NOAA-20 VIIRS thermal detections require a server-only `NASA_FIRMS_MAP_KEY` environment variable. Never make it NEXT_PUBLIC. The vendor requires the key in a fixed HTTPS request path; the native HTTPS request avoids Next fetch URL logging, and only normalized public positions/times/confidence categories are returned or cached. No key configured means unavailable by design. Source caches revalidate at 1/5/5/15 minutes, the HTTP response stays no-store/private per the site security proxy, and older data is explicitly hidden/stale.
No fire confirmation, emergency-warning delivery guarantee, road clearance or transport routing determination is made.

## River and creek observations

Select **River gauges** under Weather radar. The server adds one [USGS Water Data](https://api.waterdata.usgs.gov/docs/ogcapi/keys/) request per five-minute cache refresh. Set `USGS_WATER_API_KEY` on the server. Only the fixed Water Data endpoint receives the `X-Api-Key` header. Redirects are disabled. Without a key the same public query uses anonymous access. The cache contains normalized observations only.

The five stations are Silver Creek near Mascoutah (05594600), Kaskaskia River at New Athens (05595000), Mississippi River at St. Louis (07010000), Silver Creek near Freeburg (05594800) and Richland Creek near Hecker (05595200). Only instantaneous gauge height (00065, statistic 00011) in feet is displayed. Each reading carries its observation time in Central time and its approval status. Future, qualified or two-hour-old USGS heights are hidden. Each station has a different reference level. The EADM7 map point shows NOAA and USGS readings separately, preserving the NOAA forecast and flood category. Chester and Alton retain NOAA coverage. Either source can continue when the other is unavailable.

FIRMS requests today and yesterday in UTC to cover midnight. Both the parser and map filter to the preceding 24 hours.
