// The source links document the agencies for maintainers. The game never requests them.
// Arcade palettes interpret photographed gear and vehicles, including vintage liveries.
// These are not brand standards. Supply only authorized PNGs in /assets/logos/.
export const teams = [
  {
    id: 'millstadt-ems',
    name: 'Millstadt EMS',
    short: 'MEM',
    city: 'Millstadt',
    unit: 'EMS',
    colors: ['#171c21', '#f7f615', '#f8faf9'],
    // Original Millstadt EMS site mark. Identical local PNG.
    // Artwork https://www.millstadtems.org/images/millstadt-ems/logo.png
    // Verified against https://www.millstadtems.org/
    logo: 'millstadt-ems.png',
    source: 'https://www.millstadtems.org/',
    colorNote: 'Medic 3935 charcoal and fluorescent yellow, as in Code 3 Rush.',
  },
  {
    id: 'millstadt-fire',
    name: 'Millstadt Fire',
    short: 'MFD',
    city: 'Millstadt',
    unit: 'Fire',
    colors: ['#b81923', '#ffb029', '#151c26'],
    // Millstadt Union Fire Department’s official homepage logo. Converted to PNG at original size.
    // Artwork https://www.millstadtfire.org/wp-content/uploads/2017/08/cropped-MUFD-Logo.jpg
    // Verified against https://www.millstadtfire.org/
    logo: 'blitz-millstadt-fire.png',
    source: 'https://www.millstadtems.org/contact',
    colorNote: 'Engine 3910 scarlet, amber and dark trim, as in Code 3 Rush.',
  },
  {
    id: 'millstadt-pd',
    name: 'Millstadt PD',
    short: 'MPD',
    city: 'Millstadt',
    unit: 'PD',
    colors: ['#151c26', '#b9c8d5', '#f6fbff'],
    // Village police page, New Edit Patch. The department also explains its patch at https://www.villageofmillstadt.org/1203/Department-Logo-Information
    // Artwork https://www.villageofmillstadt.org/ImageRepository/Document?documentID=592
    // Verified against https://www.villageofmillstadt.org/1198/Police-Department
    logo: 'blitz-millstadt-pd.png',
    source: 'https://www.millstadtems.org/contact',
    colorNote: 'Interceptor midnight, chrome and white lettering, as in Code 3 Rush.',
  },
  {
    id: 'columbia-ems',
    name: 'Columbia EMS',
    short: 'CEM',
    city: 'Columbia',
    unit: 'EMS',
    colors: ['#1a2347', '#e6af39', '#fff8e6'],
    // City’s EMT / Paramedic job description, page 1, img_p0_1. Original embedded image, lossless PNG.
    // Artwork https://www.columbiail.gov/DocumentCenter/View/12353/EMT-Paramedic-Job-Description?bidId=
    // Verified against https://www.columbiail.gov/42/Emergency-Medical-Services
    logo: 'blitz-columbia-ems.png',
    source: 'https://www.columbiail.gov/42/Emergency-Medical-Services',
    colorNote: 'Command uniform navy tie, brass pins and warm white shirt.',
  },
  {
    id: 'columbia-pd',
    name: 'Columbia PD',
    short: 'CPD',
    city: 'Columbia',
    unit: 'PD',
    colors: ['#121622', '#439de3', '#ddb764'],
    // City’s Winter 2022 Columbia Quarterly newsletter, Driving Safety, page 2, img_p1_2. Original embedded image, lossless PNG.
    // Artwork https://www.columbiail.gov/DocumentCenter/View/12949/Winter-2022-Quarterly-Newsletter_WEB-FINAL
    // Verified against https://www.columbiail.gov/40/Police
    logo: 'blitz-columbia-pd.png',
    source: 'https://www.columbiail.gov/40/Police',
    colorNote: 'Black uniform, blue-edged shoulder patch and gold hardware.',
  },
  {
    id: 'st-clair-sheriff',
    name: 'St. Clair County Sheriff',
    short: 'SCS',
    city: 'St. Clair County',
    unit: 'Sheriff',
    colors: ['#241e18', '#ffb21d', '#fff9ea'],
    // County deputy recruitment sheet, page 1, img_p0_1. Original embedded image, lossless PNG.
    // Artwork https://www.stclaircountyil.gov/webdocuments/departments/sheriff/recruiting/Deputy_Sheriff.pdf?6%3A18+AM=
    // Verified against https://www.stclaircountyil.gov/elected-officials/sheriff
    logo: 'blitz-st-clair-sheriff.png',
    source: 'https://www.co.st-clair.il.us/departments/sheriffs-department',
    colorSource:
      'https://www.riverbender.com/news/details/st-clair-county-sheriffs-department-honors-deceased-members-85593.cfm',
    colorNote: 'Black lettering, gold stripe and white patrol SUV.',
  },
  {
    id: 'belleville-pd',
    name: 'Belleville PD',
    short: 'BPD',
    city: 'Belleville',
    unit: 'PD',
    colors: ['#101316', '#edf2f8', '#637185'],
    // City of Belleville image repository, police logo. The same patch appears on the 2025 Police Department annual report cover at https://belleville.net/DocumentCenter/View/14161/Belleville-Police-2025-Annual-Report.
    // Artwork https://belleville.net/ImageRepository/Document?documentID=4223
    // Verified against https://belleville.net/355/Police
    logo: 'blitz-belleville-pd.png',
    source: 'https://www.belleville.net/355/Police',
    colorNote: 'Black and white fleet with steel gray highlights.',
  },
  {
    id: 'belleville-fire',
    name: 'Belleville Fire',
    short: 'BFD',
    city: 'Belleville',
    unit: 'Fire',
    colors: ['#d8201c', '#1f2434', '#ebbc52'],
    // City Fire Department page, BFD Logo. Converted to PNG at original size.
    // Artwork https://www.belleville.net/ImageRepository/Document?documentId=11521
    // Verified against https://www.belleville.net/341/Fire
    logo: 'blitz-belleville-fire.png',
    source: 'https://www.belleville.net/341/Fire',
    colorSource: 'https://www.belleville.net/545/Engines-Trucks',
    colorNote: 'Red engine with black stripe and gold lettering.',
  },
  {
    id: 'swansea-pd',
    name: 'Swansea PD',
    short: 'SWP',
    city: 'Swansea',
    unit: 'PD',
    colors: ['#202128', '#d1be77', '#f4f5fa'],
    // Police Department 2022 recruitment information, page 1, img_p0_2. Original embedded image, lossless PNG. The village describes this patch as the work of former Bethalto Sgt. Tim Minnick, adopted in 2013.
    // Artwork https://www.swanseail.org/DocumentCenter/View/3464/2022-Information-Police-Eligibility-List
    // Verified against https://www.swanseail.org/2312/Patch-Legacy
    logo: 'blitz-swansea-pd.png',
    source: 'https://www.swanseail.org/1086/Police-Department',
    colorNote: 'Black and white cruiser, gold shield edge.',
  },
  {
    id: 'swansea-fire',
    name: 'Swansea Fire',
    short: 'SWF',
    city: 'Swansea',
    unit: 'Fire',
    colors: ['#bb1336', '#fae6bd', '#7c1532'],
    // Fire Department sprinkler application, page 1, img_p0_1. Original embedded image, lossless PNG.
    // Artwork https://www.swanseail.org/DocumentCenter/View/5102
    // Verified against https://swanseail.org/1076/Fire-Department
    logo: 'blitz-swansea-fire.png',
    source: 'https://swanseail.org/1076/Fire-Department',
    colorSource: 'https://www.swanseail.org/2170/Apparatus',
    colorNote: 'Crimson apparatus with a light side stripe and gold lettering.',
  },
  {
    id: 'ofallon-pd',
    name: "O'Fallon PD",
    short: 'OFP',
    city: "O'Fallon",
    unit: 'PD',
    colors: ['#132343', '#2b99eb', '#f1faff'],
    // Police Patch, as labeled by the City of O’Fallon.
    // Artwork https://www.ofallon.org/ImageRepository/Document?documentID=511
    // Verified against https://www.ofallon.org/253/Police
    logo: 'blitz-ofallon-pd.png',
    source: 'https://ofallon.org/253/Police',
    colorSource: 'https://www.bnd.com/news/local/community/ofallon-progress/article272264703.html',
    colorNote: 'Dark blue lettering and blue graphics on white patrol SUV.',
  },
  {
    id: 'ofallon-fire',
    name: "O'Fallon Fire",
    short: 'OFF',
    city: "O'Fallon",
    unit: 'Fire',
    colors: ['#a41316', '#14151a', '#ffcc67'],
    // Department emblem labeled O’Fallon Illinois Fire Est. 1891 on the official site.
    // Artwork https://ofallonfire.com/wp-content/uploads/2026/03/Ofallon-Fire-ico-03.png
    // Verified against https://ofallonfire.com/
    logo: 'blitz-ofallon-fire.png',
    source: 'https://ofallonfire.com/',
    colorSource:
      'https://www.riverbender.com/news/details/ofallon-fire-rescue-team-seeks-community-aid-for-family-after-they-lose-their-home-78982.cfm',
    colorNote: 'Dark red and black truck with gold lettering.',
  },
  {
    id: 'ofallon-shiloh-ems',
    name: "O'Fallon-Shiloh EMS",
    short: 'OSE',
    city: "O'Fallon-Shiloh",
    unit: 'EMS',
    colors: ['#1843a2', '#ffd15a', '#f6f8ff'],
    // Original-resolution O’Fallon-Shiloh EMS coin image used as the site emblem.
    // Artwork https://ofallonshilohems.ofallon.org/wp-content/uploads/2022/09/cropped-crop-coin-1446161691-1662748528199.jpg
    // Verified against https://ofallonshilohems.ofallon.org/
    logo: 'blitz-ofallon-shiloh-ems.png',
    source: 'https://ofallonshilohems.ofallon.org/apperatus/',
    colorNote: 'White quick-response SUV with blue stripes and yellow accents.',
  },
  {
    id: 'mascoutah-pd',
    name: 'Mascoutah PD',
    short: 'MAS',
    city: 'Mascoutah',
    unit: 'PD',
    colors: ['#101727', '#818c9c', '#d6a733'],
    // Original embedded police badge, department letterhead, page 1, PDF image 5.
    // Artwork https://www.cityofmascoutah.gov/DocumentCenter/View/1305/Required-Applicant-Forms#page=1
    // Verified against https://www.cityofmascoutah.gov/287/Police-Department
    logo: 'blitz-mascoutah-pd.png',
    source: 'https://www.cityofmascoutah.gov/287/Police-Department',
    colorSource: 'https://policecardecals.com/GhostGraphics-PoliceCarDecals.php',
    colorNote: 'Dark SUV, graphite lettering and gold badge.',
  },
  {
    id: 'mascoutah-fire',
    name: 'Mascoutah Fire',
    short: 'MAF',
    city: 'Mascoutah',
    unit: 'Fire',
    colors: ['#b4072e', '#f5f8fe', '#273044'],
    // Mascoutah Fire Dept. Illinois Est. 1925 emblem from the department site.
    // Artwork https://mascoutahfd.org/MFD_Logo_1925.png
    // Verified against https://mascoutahfd.org/fire-extinguisher-training.html
    logo: 'blitz-mascoutah-fire.png',
    source: 'https://www.cityofmascoutah.gov/264/Fire',
    colorNote: 'Red and white ladder truck with dark window trim.',
  },
  {
    id: 'mascoutah-ems',
    name: 'Mascoutah EMS',
    short: 'MAE',
    city: 'Mascoutah',
    unit: 'EMS',
    colors: ['#671734', '#f3f7fc', '#273e7e'],
    // Original embedded Mascoutah EMS patch, agency letterhead, page 1, PDF image 64.
    // Artwork https://www.cityofmascoutah.gov/DocumentCenter/View/1977/Employment-Application-Packet-Ems-3#page=1
    // Verified against https://www.cityofmascoutah.gov/225/EMS
    logo: 'blitz-mascoutah-ems.png',
    source: 'https://www.cityofmascoutah.gov/225/EMS',
    colorNote: 'Maroon-striped white ambulance with blue medical graphics.',
  },
  {
    id: 'freeburg-pd',
    name: 'Freeburg PD',
    short: 'FRP',
    city: 'Freeburg',
    unit: 'PD',
    colors: ['#832039', '#3a9ddb', '#f8f9fc'],
    // Chest insignia worn by the Freeburg police chief in the 2019 Freeburg Tribune station tour. Cropped to just the insignia at [478,457,103,118] (x,y,width,height) on the 1280×720 still. No redrawing or enhancement.
    // Artwork https://i.ytimg.com/vi/s2rYxCGktnU/maxres1.jpg
    // Verified against https://www.youtube.com/watch?v=s2rYxCGktnU
    logo: 'blitz-freeburg-pd.png',
    source: 'https://www.freeburg.com/?SEC=D51E138D-2396-40C8-A579-BA9297978D5C',
    colorSource: 'https://www.policecararchives.org/illinois/stclair.html',
    colorNote: 'Throwback to the 2003 Impala with burgundy letters and blue swoosh.',
  },
  {
    id: 'freeburg-fire',
    name: 'Freeburg Fire',
    short: 'FRF',
    city: 'Freeburg',
    unit: 'Fire',
    colors: ['#90162c', '#f6cd71', '#39413e'],
    // Freeburg Fire Company No. 1, 1872, letterhead scan in village packet, page 21, PDF image 80. Extracted letterhead crop [56,10,291,363] (x,y,width,height) from original 1661×2165 page image.
    // Artwork https://www.freeburg.com/vertical/Sites/%7BBF1EBCED-BB68-4781-96B4-C004E1B2B4B6%7D/uploads/Streets_Packet_8_14_19%281%29.pdf#page=21
    // Verified against https://www.freeburg.com/
    logo: 'blitz-freeburg-fire.png',
    source:
      'https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F080%2F06',
    colorSource: 'https://www.alexisfire.com/FireEquipment/NewDeliveries/Freeburg1990.html',
    colorNote: 'Wine red pumper with gold text and dark gray stripes.',
  },
  {
    id: 'fairview-heights-pd',
    name: 'Fairview Heights PD',
    short: 'FHP',
    city: 'Fairview Heights',
    unit: 'PD',
    colors: ['#0f1927', '#e29c52', '#f7f6fb'],
    // Fairview Heights Police IL badge, city public safety page.
    // Artwork https://fairviewheightsil.gov/wp-content/uploads/2026/04/BadgeLogo1.webp
    // Verified against https://fairviewheightsil.gov/public-safety/
    logo: 'blitz-fairview-heights-pd.png',
    source: 'https://fhpd.org/contact-us/',
    colorSource:
      'https://www.riverbender.com/news/details/fairview-heights-police-adds-two-new-k9-teams-90381.cfm',
    colorNote: 'Dark patrol car with white doors and amber graphics.',
  },
  {
    id: 'fairview-fire',
    name: 'Fairview Fire',
    short: 'FHF',
    city: 'Fairview Heights',
    unit: 'Fire',
    colors: ['#2148a4', '#b6c2ce', '#ffffff'],
    // Fairview-Caseyville Township Fire Protection District, Fairview Heights IL. Left crest of the department website header. Preserve the white rim. Crop (17,2) 272 × 205. Top portion of header has blue-striped background behind the white rim.
    // Artwork https://static.wixstatic.com/media/5ef3cf_01616eb7e570434da9420979df20e498~mv2.jpg
    // Verified against https://www.fairviewfiredept.com/contact-us
    logo: 'blitz-fairview-fire.png',
    source: 'https://www.fairviewfiredept.com/contact-us',
    colorSource:
      'https://www.illinoisfiretrucks.com/ILLINOIS-FIRE-DEPARTMENTS-BY/STCLAIR-COUNTY/FAIRVIEW-CASEYVILLE-TOWNSHIP',
    colorNote: 'Fairview-Caseyville Township blue-striped white apparatus with chrome trim.',
  },
  {
    id: 'shiloh-pd',
    name: 'Shiloh PD',
    short: 'SHP',
    city: 'Shiloh',
    unit: 'PD',
    colors: ['#192438', '#aed3ef', '#e9c078'],
    // Gold department badge published by the village.
    // Artwork https://shilohil.org/wp-content/uploads/Shiloh-Police-Gold.jpeg
    // Verified against https://shilohil.org/village-hall/police-department/
    logo: 'blitz-shiloh-pd.png',
    source: 'https://shilohil.org/village-hall/police-department/',
    colorSource:
      'https://www.riverbender.com/news/details/shiloh-police-welcome-graduates-from-regional-academy-88904.cfm',
    colorNote: 'Navy uniform with light blue shoulder patch and gold hardware.',
  },
  {
    id: 'smithton-pd',
    name: 'Smithton PD',
    short: 'SMP',
    city: 'Smithton',
    unit: 'PD',
    colors: ['#171f28', '#ff8221', '#9ac2e3'],
    // Photographed Smithton Illinois Police shoulder patch. Crop (86,126) 555 × 770 of an unmodified embroidered mark.
    // Artwork https://myaccident.org/images/badges-il/smithton-police-department.jpg
    // Verified against https://myaccident.org/illinois-accident-reports/smithton
    logo: 'blitz-smithton-pd.png',
    source: 'https://smithton-village.com/departments-officials/',
    colorSource: 'https://myaccident.org/illinois-accident-reports/smithton',
    colorNote: 'Black, orange banner and powder blue border from the shoulder patch.',
  },
  {
    id: 'smithton-fire',
    name: 'Smithton Fire',
    short: 'SMF',
    city: 'Smithton',
    unit: 'Fire',
    colors: ['#c92732', '#ccd5d7', '#15191f'],
    // Illinois Smithton Volunteer Fire Company, 1929 and ISO 3, with fire helmet and hydrant.
    // Artwork https://stationboss-directory-assets.pages.dev/fire-departments/logos/FD17163846.webp
    // Verified against https://stationboss.net/fire-departments/illinois/departments/smithton-volunteer-fire-company/
    logo: 'blitz-smithton-fire.png',
    source: 'https://smithton-village.com/',
    colorSource:
      'https://www.macqueengroup.com/emergency-deliveries/smithton-fire-protection-district-tanker-37120',
    colorNote: 'Red tanker with silver striping and black cab roof.',
  },
  {
    id: 'dupo-pd',
    name: 'Dupo PD',
    short: 'DUP',
    city: 'Dupo',
    unit: 'PD',
    colors: ['#363b43', '#bd3840', '#c6d0da'],
    // Photographed Dupo Police shoulder patch. Crop (11,0) 214 × 133 removes excess border.
    // Artwork https://myaccident.org/images/badges-il/dupo-police-department.jpg
    // Verified against https://myaccident.org/illinois-accident-reports/dupo
    logo: 'blitz-dupo-pd.png',
    source: 'https://www.villageofdupo.org/police-department/',
    colorSource: 'https://www.policecararchives.org/illinois/stclair.html',
    colorNote: 'Throwback to the red and graphite stripe and chrome type on the 2008 Impala.',
  },
  {
    id: 'dupo-ems',
    name: 'Dupo EMS',
    short: 'DUE',
    city: 'Dupo',
    unit: 'EMS',
    colors: ['#162244', '#2771b7', '#f8faff'],
    // Dupo Fire Protection District Fire/EMS profile image, linked by the village at https://www.villageofdupo.org/. Crop (5,5) 506 × 507 removes margin marks.
    // Artwork https://graph.facebook.com/347391299526/picture?width=500&height=500
    // Verified against https://www.facebook.com/Dupo-Fire-EMS-347391299526/
    logo: 'blitz-dupo-ems.png',
    source:
      'https://www.riverbender.com/news/details/columbia-and-dupo-ems-teams-honored-for-lifesaving-action-88767.cfm',
    colorNote: 'Blue and navy crew shirts with light type in the joint award photograph.',
  },
  {
    id: 'cahokia-heights-pd',
    name: 'Cahokia Heights PD',
    short: 'CHP',
    city: 'Cahokia Heights',
    unit: 'PD',
    colors: ['#1d1817', '#c2873b', '#fff8ed'],
    // Unmodified police shoulder patch photo embedded in the city police hiring notice.
    // Artwork https://cahokiaheightsil.us/wp-content/uploads/2026/02/Cahokia-Heights-PD-Hiring-Notice.pdf
    // Verified against https://cahokiaheightsil.us/?page_id=6370
    logo: 'blitz-cahokia-heights-pd.png',
    source: 'https://cahokiaheightsil.us/?page_id=6370',
    colorSource: 'https://www.bnd.com/news/local/crime/article313981879.html',
    colorNote: 'Black and white cruiser with bronze gold type.',
  },
  {
    id: 'waterloo-pd',
    name: 'Waterloo PD',
    short: 'WPD',
    city: 'Waterloo',
    unit: 'PD',
    colors: ['#202421', '#bda74f', '#f8faf3'],
    // Waterloo Illinois Police Department shield published by the city.
    // Artwork https://www.waterloo.il.us/wp-content/uploads/WPD-logo-graphic-version.png
    // Verified against https://www.waterloo.il.us/departments/police-department/
    logo: 'blitz-waterloo-pd.png',
    source: 'https://www.waterloo.il.us/departments/police-department/',
    colorSource: 'https://www.policecararchives.org/illinois/monroe.html',
    colorNote: 'Throwback to the 1997 Crown Victoria in black, antique gold and white.',
  },
  {
    id: 'waterloo-fire',
    name: 'Waterloo Fire',
    short: 'WFD',
    city: 'Waterloo',
    unit: 'Fire',
    colors: ['#d53421', '#d6dde4', '#353f47'],
    // Red, yellow and blue emblem from Waterloo Fire Department letterhead dated July 27, 2018 on page 34 of the August 6, 2018 City Council packet. Original emblem portion only, crop (390,152) 391 × 398 at native 300 dpi.
    // Artwork https://www.waterloo.il.us/wp-content/uploads/CC-08-06-18-Packet.pdf#page=34
    // Verified against https://www.waterloo.il.us/our-community/emergency-services/
    logo: 'blitz-waterloo-fire.png',
    source: 'https://www.waterloo.il.us/our-community/emergency-services/',
    colorSource:
      'https://www.macqueengroup.com/emergency-deliveries/waterloo-fire-protection-district-aerial-30256',
    colorNote: 'White aerial with a bright red stripe and chrome trim.',
  },
  {
    id: 'medstar',
    name: 'MedStar Ambulance',
    short: 'MED',
    city: 'MedStar',
    unit: 'Ambulance',
    colors: ['#1241a3', '#ee2744', '#ffffff'],
    // MedStar Ambulance, Sparta and St. Clair County. Letterhead wordmark, August 31, 2020, page 66.
    // Artwork https://hfsrb.illinois.gov/content/dam/soi/en/web/hfsrb/projects/projectdocuments/2020/20-017/3-20-017-metroeast-astc-september-2020.pdf#page=66
    // Verified against https://www.medstarems.net/Contact%20Us/
    logo: 'blitz-medstar.png',
    source: 'https://www.medstarems.net/Contact%20Us/',
    colorNote: 'Southern Illinois MedStar blue, red and white ambulance livery.',
  },
];
