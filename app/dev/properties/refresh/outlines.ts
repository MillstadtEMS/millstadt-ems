// Fetch only parcel outlines and their join key. Keep the verified previous
// layer if the county geometry service and assessment roll disagree.
const layer = "https://services3.arcgis.com/zlwh2vfgpx3iW3YR/arcgis/rest/services/Parcel_for_parcel_viewer/FeatureServer/0/query";

function coordinates(input: unknown, depth: number): unknown[] {
  if (!Array.isArray(input) || !input.length) throw new Error("Empty polygon");
  if (depth === 0) {
    const [lon,lat] = input;
    if (typeof lon !== "number" || typeof lat !== "number" || !(lon > -91 && lon < -89 && lat > 38 && lat < 39))
      throw new Error("Invalid county coordinate");
    return [Number(lon.toFixed(8)),Number(lat.toFixed(8))];
  }
  if (depth === 1 && (input.length < 4 || input[0]?.[0] !== input.at(-1)?.[0] || input[0]?.[1] !== input.at(-1)?.[1]))
    throw new Error("Invalid parcel boundary");
  return input.map(v=>coordinates(v,depth-1));
}

export async function getOutlines(where:string) {
  const signal = AbortSignal.timeout(65000);
  const result = new Map<string,unknown>();
  for (let offset=0;offset<6500;offset+=2000) {
    const url=new URL(layer);
    url.search=new URLSearchParams({where,f:"geojson",outFields:"OBJECTID,PARCEL_NUMBER",orderByFields:"OBJECTID",
      outSR:"4326",returnGeometry:"true",resultOffset:String(offset),resultRecordCount:"2000"}).toString();
    const response=await fetch(url,{cache:"no-store",signal});
    if (!response.ok) throw new Error("Geometry service unavailable");
    const {features}=await response.json();
    if (!Array.isArray(features)) throw new Error("Incomplete map");
    for(const f of features){
      const pin=f.properties?.PARCEL_NUMBER, type=f.geometry?.type;
      if(typeof pin!=="string" || !/^\d{11}$/.test(pin) || result.has(pin) || !["Polygon","MultiPolygon"].includes(type))
        throw new Error("Invalid parcel layer");
      result.set(pin,{type,coordinates:coordinates(f.geometry.coordinates,type==="Polygon"?2:3)});
    }
    if(features.length<2000)break;
  }
  return result;
}
