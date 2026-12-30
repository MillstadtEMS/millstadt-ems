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
    kit(white, primary, primary, gray),
    kit(secondary, primary, primary, white),
  ].map((uniform, i) => ({
    ...uniform, name, short, style: ['home', 'away', 'alternate'][i],
    accent: i === 1 ? secondary : accent,
  })) }
}

export const teams = [
  // https://www.millstadtems.org/ • site wordmark, copied from games/kart-rush/assets/brand.png
  team('millstadt-ems', 'Millstadt EMS', 'MEMS', '#101116', '#ffef01', black, 'slugfest-millstadt-ems.png'),
  // https://sentineles.com/millstadtunionfdpumper/ • Millstadt Union Fire pumper, red cab and gold lettering
  // Art from https://www.millstadtfire.org/wp-content/uploads/2017/08/cropped-MUFD-Logo.jpg • Millstadt Union Fire Department emblem from the department home page.
  team('millstadt-fire', 'Millstadt Fire', 'MFD', '#c91822', '#161417', '#edbf5b', 'slugfest-millstadt-fire.png'),
  // https://www.villageofmillstadt.org/1198/Police-Department • embroidered patch (image 592)
  // Art from https://www.villageofmillstadt.org/ImageRepository/Document?documentID=592 • Police Department shoulder patch published by the village.
  team('millstadt-pd', 'Millstadt PD', 'MPD', '#12162b', '#b5b0ae', '#911917', 'slugfest-millstadt-pd.png'),

  // https://www.columbiail.gov/42/Emergency-Medical-Services • Columbia rig in ../redline/fleet.ts
  // Art from https://www.columbiail.gov/DocumentCenter/View/12353/EMT-Paramedic-Job-Description?bidId= • Columbia EMS shield, Star of Life and 1972 date. City EMT/paramedic job description, page 1 embedded image img_p0_1.
  team('columbia-ems', 'Columbia EMS', 'CEMS', '#134399', '#d7e0ef', '#d75269', 'slugfest-columbia-ems.png'),
  // https://columbiail.gov/995/Join-CPD • black SUV with blue door stripe and silver lettering
  // Art from https://www.columbiail.gov/DocumentCenter/View/12949/Winter-2022-Quarterly-Newsletter_WEB-FINAL • Blue and black Columbia Police patch with Illinois silhouette and 1859. City Winter 2022 newsletter, page 2 embedded image img_p1_2.
  team('columbia-pd', 'Columbia PD', 'CPD', '#14191f', '#2964b0', '#bdc8d7', 'slugfest-columbia-pd.png'),
  // https://www.co.st-clair.il.us/departments/sheriffs-department • dress uniform and star
  // Vintage stripe colours from https://policecararchives.org/illinois/stclair.html • 2003 Ford
  // Art from https://www.stclaircountyil.gov/webdocuments/departments/sheriff/recruiting/Deputy_Sheriff.pdf?6%3A18+AM= • Brown and gold Sheriff St. Clair County Illinois patch. County deputy recruitment flyer, page 1 embedded image img_p0_1.
  team('st-clair-sheriff', 'St. Clair County Sheriff', 'SCCSO', '#114b37', '#e5c067', '#99282b', 'slugfest-st-clair-sheriff.png'),
  // https://belleville.net/355/Police • hat, badge and cruisers (images 3731, 4212)
  // Art from https://belleville.net/ImageRepository/Document?documentID=4223 • City image repository. Belleville Police fountain, flags and yellow-green base. Same patch shown on the 2025 department annual report cover at https://belleville.net/DocumentCenter/View/14161/Belleville-Police-2025-Annual-Report.
  team('belleville-pd', 'Belleville PD', 'BPD', '#181925', '#d4d7dc', '#bf8e2e', 'slugfest-belleville-pd.png'),
  // https://www.belleville.net/341/Fire • red, silver and navy emblem (image 11521)
  // Art from https://www.belleville.net/ImageRepository/Document?documentId=11521 • Belleville Fire Department Illinois insignia marked 1841. Published as BFD Logo on the city department page.
  team('belleville-fire', 'Belleville Fire', 'BFD', '#ae151d', '#aaa8ac', '#0a3373', 'slugfest-belleville-fire.png'),

  // https://www.swanseail.org/1086/Police-Department • cruiser, badge and patch (images 522, 3971)
  // Art from https://www.swanseail.org/DocumentCenter/View/3464/2022-Information-Police-Eligibility-List • Swansea Police patch with Illinois seal, 1886 and flag. Village 2022 police eligibility document, page 1 embedded image img_p0_2. Village patch history confirms its design.
  team('swansea-pd', 'Swansea PD', 'SWPD', '#101115', '#ffcf16', '#8b959c', 'slugfest-swansea-pd.png'),
  // https://ofallon.org/253/Police-Department • shoulder patch (image 511)
  // Art from https://www.ofallon.org/ImageRepository/Document?documentID=511 • City police page identifies the navy and gold O’Fallon Police graphic as its Police Patch.
  team('ofallon-pd', "O'Fallon PD", 'OPD', '#1c1c45', '#d8b04a', '#575475', 'slugfest-ofallon-pd.png'),
  // https://ofallonfire.com/ • fire department emblem
  // Art from https://ofallonfire.com/wp-content/uploads/2026/03/Ofallon-Fire-ico-03.png • O’Fallon Illinois Fire 1891 emblem from department homepage, original transparent graphic.
  team('ofallon-fire', "O'Fallon Fire", 'OFD', '#991b1e', '#daba63', '#100f11', 'slugfest-ofallon-fire.png'),
  // https://ofallonshilohems.ofallon.org/ • joint service, dark blue, gold and red coin
  // Art from https://ofallonshilohems.ofallon.org/wp-content/uploads/2022/09/cropped-crop-coin-1446161691-1662748528199.jpg • O’Fallon-Shiloh EMS 1982 coin. Full-size original of the image used for the agency’s own site icon. The small highlight is part of the photo.
  team('ofallon-shiloh-ems', "O'Fallon–Shiloh EMS", 'OSEMS', '#081650', '#ceaf71', '#cf2432', 'slugfest-ofallon-shiloh-ems.png'),
  // https://www.cityofmascoutah.gov/287/Police-Department • patrol pickup (image 620)
  // Art from https://www.cityofmascoutah.gov/DocumentCenter/View/1305/Required-Applicant-Forms#page=1 • Original embedded police badge, department letterhead, page 1, PDF image 5.
  team('mascoutah-pd', 'Mascoutah PD', 'MAPD', '#142231', '#657284', '#c0c9cc', 'slugfest-mascoutah-pd.png'),
  // https://www.cityofmascoutah.gov/264/Fire • ladder truck (image 1964)
  // Art from https://mascoutahfd.org/MFD_Logo_1925.png • Mascoutah Fire Dept. Illinois Est. 1925 emblem from the department site.
  team('mascoutah-fire', 'Mascoutah Fire', 'MAFD', '#bd0c1e', '#dbdfe0', '#212628', 'slugfest-mascoutah-fire.png'),
  // https://www.cityofmascoutah.gov/225/EMS • burgundy ambulance stripe (image 1962)
  // Art from https://www.cityofmascoutah.gov/DocumentCenter/View/1977/Employment-Application-Packet-Ems-3#page=1 • Original embedded Mascoutah EMS patch, agency letterhead, page 1, PDF image 64.
  team('mascoutah-ems', 'Mascoutah EMS', 'MAEMS', '#520822', '#c0c9db', '#720c2b', 'slugfest-mascoutah-ems.png'),

  // https://www.freeburg.com/index.asp?SEC=D51E138D-2396-40C8-A579-BA9297978D5C
  // https://policecararchives.org/illinois/stclair.html • 2003 Impala, blue stripe and red lettering
  // Art from https://i.ytimg.com/vi/s2rYxCGktnU/maxres1.jpg • Chest insignia on the police chief’s uniform in The Freeburg Tribune’s 2019 tour of the station.
  team('freeburg-pd', 'Freeburg PD', 'FPD', '#215c91', '#bf1f32', '#12171e', 'slugfest-freeburg-pd.png'),
  // https://fairviewheightsil.gov/public-safety/
  // https://policecararchives.org/illinois/stclair.html • 2006 black and white Interceptor
  // Art from https://fairviewheightsil.gov/wp-content/uploads/2026/04/BadgeLogo1.webp • Fairview Heights Police IL badge, city public safety page.
  team('fairview-heights-pd', 'Fairview Heights PD', 'FHPD', '#101012', '#b7babc', '#233f89', 'slugfest-fairview-heights-pd.png'),
  // https://shilohil.org/village-hall/police-department/ • gold badge, dark lettering
  // Art from https://shilohil.org/wp-content/uploads/Shiloh-Police-Gold.jpeg • Official gold Shiloh Police Department Illinois badge from the Village police page.
  team('shiloh-pd', 'Shiloh PD', 'SHPD', '#18151a', '#d0a856', '#b28836', 'slugfest-shiloh-pd.png'),
  // https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F205%2F06
  // https://www.piercemfg.com/customers/new-deliveries/smithton-fire-protection-district-tanker-37120 • tanker's black cab top and red body
  // Art from https://stationboss-directory-assets.pages.dev/fire-departments/logos/FD17163846.webp • Smithton Ill. Volunteer Fire Company Maltese cross, 1929, published under Smithton IL in the Station Boss directory.
  team('smithton-fire', 'Smithton Fire', 'SMFD', '#171923', '#d11735', '#ffcf61', 'slugfest-smithton-fire.png'),
  // https://www.villageofdupo.org/police-department/
  // https://policecararchives.org/illinois/stclair.html • 2008 Impala silver lettering with dark outline
  // Art from https://myaccident.org/images/badges-il/dupo-police-department.jpg • Photograph of Dupo Police Illinois eagle patch.
  team('dupo-pd', 'Dupo PD', 'DPD', '#34373d', '#bfc6ce', '#16181a', 'slugfest-dupo-pd.png'),
  // https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F040%2F06
  // Dupo Fire Protection District • red 4C13 ambulance, gold lettering and blue detail in ../redline/fleet.ts
  // Art from https://graph.facebook.com/347391299526/picture?width=500&height=500 • Fire and EMS emblem from the Dupo Fire Protection District profile linked by the village. The mark spells Dupo IL and Fire/EMS.
  team('dupo-fire', 'Dupo Fire', 'DFPD', '#dc231d', '#e1b260', '#103893', 'slugfest-dupo-fire.png'),
  // https://cahokiaheightsil.us/?page_id=6370 • dark dress uniform with gold and blue insignia
  // Art from https://cahokiaheightsil.us/wp-content/uploads/2026/02/Cahokia-Heights-PD-Hiring-Notice.pdf • Embedded JPEG of embroidered Cahokia Heights Police shoulder patch from the Illinois city hiring notice.
  team('cahokia-heights-pd', 'Cahokia Heights PD', 'CHPD', '#111b2a', '#e9c36c', '#2861ac', 'slugfest-cahokia-heights-pd.png'),
  // https://cahokiaheightsil.us/?page_id=6419 • black and amber fire emblem
  // Art from https://cahokiaheightsil.us/wp-content/uploads/2026/07/Fire-logo.png • Official Cahokia Heights Fire Protection District Maltese cross with 2025 founding year and black and gold decoration.
  team('cahokia-heights-fire', 'Cahokia Heights Fire', 'CHFD', '#ebaa11', '#100a07', '#b5790e', 'slugfest-cahokia-heights-fire.png'),
  // https://www.waterloo.il.us/departments/police-department/ • black, gold and light blue patch
  // Art from https://www.waterloo.il.us/wp-content/uploads/WPD-logo-graphic-version.png • Official city police shield with State of Illinois seal and 1888 date.
  team('waterloo-pd', 'Waterloo PD', 'WPD', '#312e30', '#c9b122', '#a9cae7', 'slugfest-waterloo-pd.png'),
  // https://www.medstarems.net/Contact%20Us/ • Southern Illinois MedStar, burgundy rig in ../redline/fleet.ts
  // Art from https://www.medstarems.net/rw_common/images/MedStar%2040th%20Logo.png • 40th anniversary emblem used by MedStar Ambulance, Sparta IL. Contains the official red and blue wordmark.
  team('medstar', 'MedStar', 'MED', '#720c2b', '#080e1c', '#94253b', 'slugfest-medstar.png'),
]
