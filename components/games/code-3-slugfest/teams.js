// Code 3 SlugFest • Illinois agencies verified 2026-12-30.
// Palette order is primary, secondary, accent. Colours are arcade adaptations
// of vehicle, patch and uniform references, not official brand specifications.
// Use an unmodified local PNG filename from /assets/logos, or null for numbers.
// The references below are documentation only. No asset is fetched from them.
const white = '#fffdf5'
const black = '#090d16'
const gray = '#cdd5e0'

function kit(shirt, cap, trim, pants) {
  const [r, g, b] = shirt.slice(1).match(/../g).map(pair => {
    const v = parseInt(pair, 16) / 255
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
  })
  const ink = .2126 * r + .7152 * g + .0722 * b > .179 ? '#000000' : '#ffffff'
  return { shirt, cap, trim, pants, ink }
}

function team(id, name, short, primary, secondary, accent, logo = null) {
  return { id, name, short, logo, kits: [
    kit(primary, primary, secondary, white),
    kit(white, primary, accent, gray),
    kit(secondary, primary, accent, primary),
  ] }
}

export const teams = [
  // https://www.millstadtems.org/ • site wordmark, copied from games/kart-rush/assets/brand.png
  team('millstadt-ems', 'Millstadt EMS', 'MEMS', '#101116', '#ffef01', black, 'slugfest-millstadt-ems.png'),
  // https://sentineles.com/millstadtunionfdpumper/ • Millstadt Union Fire pumper, red cab and gold lettering
  team('millstadt-fire', 'Millstadt Fire', 'MFD', '#c91822', '#161417', '#edbf5b'),
  // https://www.villageofmillstadt.org/1198/Police-Department • embroidered patch (image 592)
  team('millstadt-pd', 'Millstadt PD', 'MPD', '#12162b', '#b5b0ae', '#911917'),

  // https://www.columbiail.gov/42/Emergency-Medical-Services • Columbia rig in ../redline/fleet.ts
  team('columbia-ems', 'Columbia EMS', 'CEMS', '#134399', '#d7e0ef', '#d75269'),
  // https://columbiail.gov/995/Join-CPD • black SUV with blue door stripe and silver lettering
  team('columbia-pd', 'Columbia PD', 'CPD', '#14191f', '#2964b0', '#bdc8d7'),
  // https://www.co.st-clair.il.us/departments/sheriffs-department • dress uniform and star
  // Vintage stripe colours from https://policecararchives.org/illinois/stclair.html • 2003 Ford
  team('st-clair-sheriff', 'St. Clair County Sheriff', 'SCCSO', '#114b37', '#e5c067', '#99282b'),
  // https://belleville.net/355/Police • hat, badge and cruisers (images 3731, 4212)
  team('belleville-pd', 'Belleville PD', 'BPD', '#181925', '#d4d7dc', '#bf8e2e'),
  // https://www.belleville.net/341/Fire • red, silver and navy emblem (image 11521)
  team('belleville-fire', 'Belleville Fire', 'BFD', '#ae151d', '#aaa8ac', '#0a3373'),

  // https://www.swanseail.org/1086/Police-Department • cruiser, badge and patch (images 522, 3971)
  team('swansea-pd', 'Swansea PD', 'SWPD', '#101115', '#ffcf16', '#8b959c'),
  // https://ofallon.org/253/Police-Department • shoulder patch (image 511)
  team('ofallon-pd', "O'Fallon PD", 'OPD', '#1c1c45', '#d8b04a', '#575475'),
  // https://ofallonfire.com/ • fire department emblem
  team('ofallon-fire', "O'Fallon Fire", 'OFD', '#991b1e', '#daba63', '#100f11'),
  // https://ofallonshilohems.ofallon.org/ • joint service, dark blue, gold and red coin
  team('ofallon-shiloh-ems', "O'Fallon–Shiloh EMS", 'OSEMS', '#081650', '#ceaf71', '#cf2432'),
  // https://www.cityofmascoutah.gov/287/Police-Department • patrol pickup (image 620)
  team('mascoutah-pd', 'Mascoutah PD', 'MAPD', '#142231', '#657284', '#c0c9cc'),
  // https://www.cityofmascoutah.gov/264/Fire • ladder truck (image 1964)
  team('mascoutah-fire', 'Mascoutah Fire', 'MAFD', '#bd0c1e', '#dbdfe0', '#212628'),
  // https://www.cityofmascoutah.gov/225/EMS • burgundy ambulance stripe (image 1962)
  team('mascoutah-ems', 'Mascoutah EMS', 'MAEMS', '#520822', '#c0c9db', '#720c2b'),

  // https://www.freeburg.com/index.asp?SEC=D51E138D-2396-40C8-A579-BA9297978D5C
  // https://policecararchives.org/illinois/stclair.html • 2003 Impala, blue stripe and red lettering
  team('freeburg-pd', 'Freeburg PD', 'FPD', '#215c91', '#bf1f32', '#12171e'),
  // https://fairviewheightsil.gov/public-safety/
  // https://policecararchives.org/illinois/stclair.html • 2006 black and white Interceptor
  team('fairview-heights-pd', 'Fairview Heights PD', 'FHPD', '#101012', '#b7babc', '#233f89'),
  // https://shilohil.org/village-hall/police-department/ • gold badge, dark lettering
  team('shiloh-pd', 'Shiloh PD', 'SHPD', '#18151a', '#d0a856', '#b28836'),
  // https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F205%2F06
  // https://www.piercemfg.com/customers/new-deliveries/smithton-fire-protection-district-tanker-37120 • tanker's black cab top and red body
  team('smithton-fire', 'Smithton Fire', 'SMFD', '#171923', '#d11735', '#ffcf61'),
  // https://www.villageofdupo.org/police-department/
  // https://policecararchives.org/illinois/stclair.html • 2008 Impala silver lettering with dark outline
  team('dupo-pd', 'Dupo PD', 'DPD', '#34373d', '#bfc6ce', '#16181a'),
  // https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F040%2F06
  // Dupo Fire Protection District • red 4C13 ambulance, gold lettering and blue detail in ../redline/fleet.ts
  team('dupo-fire', 'Dupo Fire', 'DFPD', '#dc231d', '#e1b260', '#103893'),
  // https://cahokiaheightsil.us/?page_id=6370 • dark dress uniform with gold and blue insignia
  team('cahokia-heights-pd', 'Cahokia Heights PD', 'CHPD', '#111b2a', '#e9c36c', '#2861ac'),
  // https://cahokiaheightsil.us/?page_id=6419 • black and amber fire emblem
  team('cahokia-heights-fire', 'Cahokia Heights Fire', 'CHFD', '#ebaa11', '#100a07', '#b5790e'),
  // https://www.waterloo.il.us/departments/police-department/ • black, gold and light blue patch
  team('waterloo-pd', 'Waterloo PD', 'WPD', '#312e30', '#c9b122', '#a9cae7'),
  // https://www.medstarems.net/Contact%20Us/ • Southern Illinois MedStar, burgundy rig in ../redline/fleet.ts
  team('medstar', 'MedStar', 'MED', '#720c2b', '#080e1c', '#94253b'),
]
