// Illinois teams. Preserve each id when changing a name or jersey.
// Colors run home, alternate, accent. The away kit uses a light base.
// These are visual approximations for gameplay. Each source verifies the
// agency. A basis lists any additional color or service-area references.
// Each insignia identifies the exact source and any source rectangle (x, y, w, h).
// These citations stay out of the bundle. Only the local PNGs load during play.
export const logoName = (id) => (id === 'millstadt-ems' ? id : 'jam-' + id) + '.png';
export const teams = [
  {
    id: 'millstadt-ems',
    insignia: {
      source: 'public/images/millstadt-ems/logo.png',
      detail: 'Existing website logo, original PNG.',
    },
    name: 'Millstadt EMS',
    abbr: 'MEM',
    colors: ['#20262F', '#F0EF32', '#D3DADE'],
    source: 'https://www.millstadtems.org/contact',
    basis:
      'Graphite, high-visibility yellow and silver ambulance trim. https://www.macqueengroup.com/ambulance-deliveries/millstadt-ems',
  },
  {
    id: 'millstadt-fire',
    insignia: {
      source: 'https://www.millstadtfire.org/wp-content/uploads/2017/08/cropped-MUFD-Logo.jpg',
      page: 'https://www.millstadtfire.org/',
      detail: 'Millstadt Union Fire Department emblem from the department home page.',
    },
    name: 'Millstadt Fire',
    abbr: 'MFD',
    colors: ['#C41426', '#252A32', '#F4F6F8'],
    source:
      'https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F160%2F06',
    basis:
      'Red apparatus, dark window band and white cab. https://www.alexandrakayofficial.com/news/millstadt-firemans-picnic-151st',
  },
  {
    id: 'millstadt-pd',
    insignia: {
      source: 'https://www.villageofmillstadt.org/ImageRepository/Document?documentID=592',
      page: 'https://www.villageofmillstadt.org/1203/Department-Logo-Information',
      detail: 'Police Department shoulder patch published by the village.',
    },
    name: 'Millstadt PD',
    abbr: 'MPD',
    colors: ['#183883', '#C32326', '#B8B3AD'],
    source: 'https://www.villageofmillstadt.org/1198/Police-Department',
    basis: 'Blue, red and silver-gray thread on the shoulder patch.',
  },
  {
    id: 'columbia-ems',
    insignia: {
      source: 'https://www.columbiail.gov/DocumentCenter/View/12353/EMT-Paramedic-Job-Description?bidId=',
      page: 'https://www.columbiail.gov/42/Emergency-Medical-Services',
      detail:
        'Columbia EMS shield, Star of Life and 1972 date. City EMT/paramedic job description, page 1 embedded image img_p0_1.',
    },
    name: 'Columbia EMS',
    abbr: 'CEM',
    colors: ['#191D2A', '#D3A248', '#FFF3D8'],
    source: 'https://www.columbiail.gov/42/Emergency-Medical-Services',
    basis: 'EMS chief’s uniform with a dark tie, gold badge and cream shirt.',
  },
  {
    id: 'columbia-pd',
    insignia: {
      source:
        'https://www.columbiail.gov/DocumentCenter/View/12949/Winter-2022-Quarterly-Newsletter_WEB-FINAL',
      page: 'https://www.columbiail.gov/40/Police',
      detail:
        'Blue and black Columbia Police patch with Illinois silhouette and 1859. City Winter 2022 newsletter, page 2 embedded image img_p1_2.',
    },
    name: 'Columbia PD',
    abbr: 'CPD',
    colors: ['#15171C', '#3F91CA', '#D2A355'],
    source: 'https://www.columbiail.gov/40/Police',
    basis: 'Black uniform with blue patch piping and gold insignia.',
  },
  {
    id: 'st-clair-sheriff',
    insignia: {
      source:
        'https://www.stclaircountyil.gov/webdocuments/departments/sheriff/recruiting/Deputy_Sheriff.pdf?6%3A18+AM=',
      page: 'https://www.stclaircountyil.gov/elected-officials/sheriff',
      detail:
        'Brown and gold Sheriff St. Clair County Illinois patch. County deputy recruitment flyer, page 1 embedded image img_p0_1.',
    },
    name: 'St. Clair County Sheriff',
    abbr: 'SCSO',
    colors: ['#282421', '#EBC64D', '#F2F3F2'],
    source: 'https://www.stclaircountyil.gov/elected-officials/sheriff',
    basis: 'Sheriff’s dark dress jacket, gold star and white shirt.',
  },
  {
    id: 'belleville-pd',
    insignia: {
      source: 'https://belleville.net/ImageRepository/Document?documentID=4223',
      page: 'https://belleville.net/355/Police',
      detail:
        'City image repository. Belleville Police fountain, flags and yellow-green base. Same patch shown on the 2025 department annual report cover at https://belleville.net/DocumentCenter/View/14161/Belleville-Police-2025-Annual-Report.',
    },
    name: 'Belleville PD',
    abbr: 'BPD',
    colors: ['#171822', '#92979F', '#F4F5F7'],
    source: 'https://belleville.net/355/Police',
    basis:
      'Black patrol SUVs with silver lettering and white graphics. https://belleville.net/ImageRepository/Document?documentID=6599',
  },
  {
    id: 'belleville-fire',
    insignia: {
      source: 'https://www.belleville.net/ImageRepository/Document?documentId=11521',
      page: 'https://www.belleville.net/341/Fire',
      detail:
        'Belleville Fire Department Illinois insignia marked 1841. Published as BFD Logo on the city department page.',
    },
    name: 'Belleville Fire',
    abbr: 'BFD',
    colors: ['#C51814', '#181A1E', '#EDA841'],
    source: 'https://www.belleville.net/341/Fire',
    basis: 'Red engine with black striping and gold lettering. https://www.belleville.net/545/Engines-Trucks',
  },
  {
    id: 'swansea-pd',
    insignia: {
      source: 'https://www.swanseail.org/DocumentCenter/View/3464/2022-Information-Police-Eligibility-List',
      page: 'https://www.swanseail.org/2312/Patch-Legacy',
      detail:
        'Swansea Police patch with Illinois seal, 1886 and flag. Village 2022 police eligibility document, page 1 embedded image img_p0_2. Village patch history confirms its design.',
    },
    name: 'Swansea PD',
    abbr: 'SWPD',
    colors: ['#17181B', '#FAD200', '#BFC2C4'],
    source: 'https://www.swanseail.org/1086/Police-Department',
    basis: 'Black, yellow and silver on the department patch.',
  },
  {
    id: 'swansea-fire',
    insignia: {
      source: 'https://www.swanseail.org/DocumentCenter/View/5102',
      page: 'https://swanseail.org/1076/Fire-Department',
      detail:
        'Swansea Illinois Fire Rescue emblem with yellow SFD monogram. Department sprinkler and alarm application, page 1 embedded image img_p0_1.',
    },
    name: 'Swansea Fire',
    abbr: 'SWFD',
    colors: ['#BE1433', '#A1ACBB', '#FAFAFE'],
    source: 'https://swanseail.org/1076/Fire-Department',
    basis:
      'Crimson apparatus with silver panels and a white ladder. https://www.swanseail.org/2170/Apparatus',
  },
  {
    id: 'ofallon-pd',
    insignia: {
      source: 'https://www.ofallon.org/ImageRepository/Document?documentID=511',
      page: 'https://www.ofallon.org/253/Police',
      detail: 'City police page identifies the navy and gold O’Fallon Police graphic as its Police Patch.',
    },
    name: "O'Fallon PD",
    abbr: 'OFPD',
    colors: ['#202340', '#F6BD27', '#F5F1ED'],
    source: 'https://www.ofallon.org/253/Police',
    basis: 'Navy patch with gold border and white Illinois outline.',
  },
  {
    id: 'ofallon-fire',
    insignia: {
      source: 'https://ofallonfire.com/wp-content/uploads/2026/03/Ofallon-Fire-ico-03.png',
      page: 'https://ofallonfire.com/',
      detail: 'O’Fallon Illinois Fire 1891 emblem from department homepage, original transparent graphic.',
    },
    name: "O'Fallon Fire",
    abbr: 'OFFD',
    colors: ['#16171B', '#E5231D', '#E4B769'],
    source: 'https://ofallonfire.com/',
    basis: 'Black, red and gold department emblem.',
  },
  {
    id: 'ofallon-shiloh-ems',
    insignia: {
      source:
        'https://ofallonshilohems.ofallon.org/wp-content/uploads/2022/09/cropped-crop-coin-1446161691-1662748528199.jpg',
      page: 'https://ofallonshilohems.ofallon.org/',
      detail:
        'O’Fallon-Shiloh EMS 1982 coin. Full-size original of the image used for the agency’s own site icon. The small highlight is part of the photo.',
    },
    name: "O'Fallon-Shiloh EMS",
    abbr: 'OSEM',
    colors: ['#16448D', '#D1A347', '#F7F8FD'],
    source: 'https://ofallonshilohems.ofallon.org/',
    basis: 'Blue and gold stripes on a white ambulance.',
  },
  {
    id: 'mascoutah-pd',
    insignia: {
      source: 'https://www.cityofmascoutah.gov/DocumentCenter/View/1305/Required-Applicant-Forms#page=1',
      page: 'https://www.cityofmascoutah.gov/287/Police-Department',
      detail: 'Original embedded police badge, department letterhead, page 1, PDF image 5.',
    },
    name: 'Mascoutah PD',
    abbr: 'MAPD',
    colors: ['#151E2C', '#777F89', '#C5CBD5'],
    source: 'https://www.cityofmascoutah.gov/287/Police-Department',
    basis: 'Dark patrol truck with gray markings and silver trim.',
  },
  {
    id: 'mascoutah-fire',
    insignia: {
      source: 'https://mascoutahfd.org/MFD_Logo_1925.png',
      page: 'https://mascoutahfd.org/fire-extinguisher-training.html',
      detail: 'Mascoutah Fire Dept. Illinois Est. 1925 emblem from the department site.',
    },
    name: 'Mascoutah Fire',
    abbr: 'MAFD',
    colors: ['#AD1721', '#F69918', '#FFFAF0'],
    source: 'https://www.cityofmascoutah.gov/264/Fire',
    basis:
      'Red and orange-gold department badge on white. https://mascoutahfd.org/fire-extinguisher-training.html',
  },
  {
    id: 'mascoutah-ems',
    insignia: {
      source:
        'https://www.cityofmascoutah.gov/DocumentCenter/View/1977/Employment-Application-Packet-Ems-3#page=1',
      page: 'https://www.cityofmascoutah.gov/225/EMS',
      detail: 'Original embedded Mascoutah EMS patch, agency letterhead, page 1, PDF image 64.',
    },
    name: 'Mascoutah EMS',
    abbr: 'MAEM',
    colors: ['#60152C', '#25549B', '#F8F9FC'],
    source: 'https://www.cityofmascoutah.gov/225/EMS',
    basis: 'Maroon stripes and blue Star of Life on a white ambulance.',
  },
  {
    id: 'freeburg-pd',
    insignia: {
      source: 'https://i.ytimg.com/vi/s2rYxCGktnU/maxres1.jpg',
      page: 'https://www.youtube.com/watch?v=s2rYxCGktnU',
      detail:
        'Chest insignia on the police chief’s uniform in The Freeburg Tribune’s 2019 tour of the station.',
      crop: [478, 457, 103, 118],
    },
    name: 'Freeburg PD',
    abbr: 'FRPD',
    colors: ['#121416', '#8D9398', '#F7F7F7'],
    source: 'https://www.freeburg.com/?SEC=D51E138D-2396-40C8-A579-BA9297978D5C',
    basis:
      'Black investigative vehicle and white patrol vehicles in the 2021 proposal, neutral gray trim. https://www.freeburg.com/vertical/Sites/%7BBF1EBCED-BB68-4781-96B4-C004E1B2B4B6%7D/uploads/Personnel_Police_Packet_3_24_21%281%29.pdf#page=2',
  },
  {
    id: 'freeburg-fire',
    insignia: {
      source:
        'https://www.freeburg.com/vertical/Sites/%7BBF1EBCED-BB68-4781-96B4-C004E1B2B4B6%7D/uploads/Streets_Packet_8_14_19%281%29.pdf#page=21',
      page: 'https://www.freeburg.com/',
      detail: 'Freeburg Fire Company No. 1, 1872, letterhead scan in village packet, page 21, PDF image 80.',
      crop: [56, 10, 291, 363],
    },
    name: 'Freeburg Fire',
    abbr: 'FRFD',
    colors: ['#CE0C21', '#181F29', '#BDC2C9'],
    source:
      'https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F080%2F06',
    basis:
      'Red engine, dark duty shirt and silver diamond plate. https://www.stlpr.org/show/st-louis-on-the-air/2025-01-23/missouri-firefighters-frustration-better-technology-fight-fires',
  },
  {
    id: 'fairview-heights-pd',
    insignia: {
      source: 'https://fairviewheightsil.gov/wp-content/uploads/2026/04/BadgeLogo1.webp',
      page: 'https://fairviewheightsil.gov/public-safety/',
      detail: 'Fairview Heights Police IL badge, city public safety page.',
    },
    name: 'Fairview Heights PD',
    abbr: 'FHPD',
    colors: ['#3567A3', '#F3B821', '#991921'],
    source: 'https://fairviewheightsil.gov/public-safety/',
    basis:
      'Blue shoulder patch with gold edge and red stitching. https://chiefmart.com/fairview-heights-police-il-patch/',
  },
  {
    id: 'fairview-fire',
    insignia: {
      source: 'https://static.wixstatic.com/media/5ef3cf_01616eb7e570434da9420979df20e498~mv2.jpg',
      page: 'https://www.fairviewfiredept.com/contact-us',
      detail:
        'Fairview-Caseyville Township Fire Protection District, Fairview Heights IL. Left crest of the department website header. Preserve the white rim.',
      crop: [17, 2, 272, 205],
    },
    name: 'Fairview Fire',
    abbr: 'FVFD',
    colors: ['#1E438E', '#98ABBE', '#F6F7FD'],
    source: 'https://www.fairviewfiredept.com/contact-us',
    basis:
      'Fairview-Caseyville Township apparatus in Fairview Heights with a blue stripe, silver tanks and white body. https://www.illinoisfiretrucks.com/ILLINOIS-FIRE-DEPARTMENTS-BY/STCLAIR-COUNTY/FAIRVIEW-CASEYVILLE-TOWNSHIP',
  },
  {
    id: 'french-village-fire',
    insignia: {
      source: 'https://frenchvillagefire.org/wp-content/uploads/2022/02/French-Village-patch-2.png',
      page: 'https://frenchvillagefire.org/about/inside-fvfd/',
      detail: 'The official French Village Fire Department patch names Fairview Heights IL.',
    },
    name: 'French Village Fire',
    abbr: 'FVIL',
    colors: ['#E81912', '#171C22', '#F1F5F7'],
    source: 'https://frenchvillagefire.org/about/inside-fvfd/',
    basis:
      'Fairview Heights’ second district. Red ladder truck with dark trim and white ladder. https://www.illinoisfiretrucks.com/ILLINOIS-FIRE-DEPARTMENTS-BY/STCLAIR-COUNTY/FRENCH-VILLAGE-FIRE-DEPARTMENT',
  },
  {
    id: 'shiloh-pd',
    insignia: {
      source: 'https://shilohil.org/wp-content/uploads/Shiloh-Police-Gold.jpeg',
      page: 'https://shilohil.org/village-hall/police-department/',
      detail: 'Official gold Shiloh Police Department Illinois badge from the Village police page.',
    },
    name: 'Shiloh PD',
    abbr: 'SHPD',
    colors: ['#111B33', '#A9B7CE', '#CFA65C'],
    source: 'https://shilohil.org/village-hall/police-department/',
    basis:
      'Dark navy uniforms with pale shoulder patches and gold insignia. https://www.riverbender.com/news/details/shiloh-police-welcome-graduates-from-regional-academy-88904.cfm',
  },
  {
    id: 'east-side-fire',
    insignia: {
      source:
        'https://images.squarespace-cdn.com/content/v1/580b51bd1b631bb287e6f385/1477184919185-IQKINL2E0PSSJ4IVVWKZ/translogo.png',
      page: 'https://www.esvfd.org/',
      detail:
        'East Side Volunteer Fire Department, Belleville Illinois, serving Shiloh. Original translucent site logo.',
    },
    name: 'East Side Fire',
    abbr: 'ESFD',
    colors: ['#E0E632', '#363B40', '#F9FAFB'],
    source: 'https://shilohil.org/village-hall/fire-departments/',
    basis:
      'Shiloh also receives O’Fallon fire coverage. Yellow rescue truck with dark lettering and white cab top. https://www.esvfd.org/apparatus',
  },
  {
    id: 'smithton-pd',
    insignia: {
      source: 'https://myaccident.org/images/badges-il/smithton-police-department.jpg',
      page: 'https://myaccident.org/illinois-accident-reports/smithton',
      detail: 'Embroidered Smithton Illinois police patch, eagle seal and flag on dark fabric.',
      crop: [86, 126, 555, 770],
    },
    name: 'Smithton PD',
    abbr: 'SMPD',
    colors: ['#211E22', '#96CAE1', '#FF791B'],
    source: 'https://smithton-village.com/departments-officials/',
    basis:
      'Dark patch with light blue stitching and orange scroll. https://myaccident.org/illinois-accident-reports/smithton',
  },
  {
    id: 'smithton-fire',
    insignia: {
      source: 'https://stationboss-directory-assets.pages.dev/fire-departments/logos/FD17163846.webp',
      page: 'https://stationboss.net/fire-departments/illinois/departments/smithton-volunteer-fire-company/',
      detail:
        'Smithton Ill. Volunteer Fire Company Maltese cross, 1929, published under Smithton IL in the Station Boss directory.',
    },
    name: 'Smithton Fire',
    abbr: 'SMFD',
    colors: ['#241D25', '#DE1D26', '#DADCE2'],
    source:
      'https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F205%2F06',
    basis:
      'Black-over-red apparatus with silver grille. https://www.macqueengroup.com/in-production/smithton',
  },
  {
    id: 'dupo-pd',
    insignia: {
      source: 'https://myaccident.org/images/badges-il/dupo-police-department.jpg',
      page: 'https://myaccident.org/illinois-accident-reports/dupo',
      detail: 'Photograph of Dupo Police Illinois eagle patch.',
      crop: [11, 0, 214, 133],
    },
    name: 'Dupo PD',
    abbr: 'DPD',
    colors: ['#161A23', '#9D1116', '#DFE6EC'],
    source: 'https://www.villageofdupo.org/police-department/',
    basis:
      'Black patrol SUV with burgundy and silver-gray from the police directory. https://www.dupo196.org/o/bes/article/848471',
  },
  {
    id: 'dupo-fire-ems',
    insignia: {
      source: 'https://graph.facebook.com/347391299526/picture?width=500&height=500',
      page: 'https://www.facebook.com/Dupo-Fire-EMS-347391299526/',
      detail:
        'Fire and EMS emblem from the Dupo Fire Protection District profile linked by the village. The mark spells Dupo IL and Fire/EMS.',
      crop: [5, 5, 506, 507],
    },
    name: 'Dupo Fire & EMS',
    abbr: 'DFE',
    colors: ['#A3121D', '#7E898F', '#F4F5F3'],
    source:
      'https://illinoiscomptroller.gov/constituent-services/local-government/contact-information/specific-contact-information/?SelUnitCode=088%2F040%2F06',
    basis:
      'Red heavy rescue with silver grille and white cab. Fire and EMS operate together. https://m.riverbender.com/articles/details.cfm?id=88767 https://www.firerescue1.com/fire-products/fire-apparatus/press-releases/hackney-emergency-vehicles-introduces-the-dupo-illinois-fd-hackney-heavey-rescue-8VAjP7l5j2fQ5vV5/',
  },
  {
    id: 'cahokia-heights-pd',
    insignia: {
      source: 'https://cahokiaheightsil.us/wp-content/uploads/2026/02/Cahokia-Heights-PD-Hiring-Notice.pdf',
      page: 'https://cahokiaheightsil.us/?page_id=6370',
      detail:
        'Embedded JPEG of embroidered Cahokia Heights Police shoulder patch from the Illinois city hiring notice.',
    },
    name: 'Cahokia Heights PD',
    abbr: 'CHPD',
    colors: ['#141419', '#C3893F', '#F2F4F8'],
    source: 'https://cahokiaheightsil.us/?page_id=6370',
    basis:
      'Black and white fleet with bronze door graphics. https://www.bnd.com/news/local/crime/article313981879.html',
  },
  {
    id: 'cahokia-heights-fire',
    insignia: {
      source: 'https://cahokiaheightsil.us/wp-content/uploads/2026/07/Fire-logo.png',
      page: 'https://cahokiaheightsil.us/?page_id=6419',
      detail:
        'Official Cahokia Heights Fire Protection District Maltese cross with 2025 founding year and black and gold decoration.',
    },
    name: 'Cahokia Heights Fire',
    abbr: 'CHFD',
    colors: ['#080712', '#F4A80B', '#FFC53C'],
    source: 'https://cahokiaheightsil.us/?page_id=6419',
    basis: 'Black field, amber border and gold lettering on the fire emblem.',
  },
  {
    id: 'waterloo-pd',
    insignia: {
      source: 'https://www.waterloo.il.us/wp-content/uploads/WPD-logo-graphic-version.png',
      page: 'https://www.waterloo.il.us/departments/police-department/',
      detail: 'Official city police shield with State of Illinois seal and 1888 date.',
    },
    name: 'Waterloo PD',
    abbr: 'WPD',
    colors: ['#2F2D31', '#C6AF21', '#F6F6F8'],
    source: 'https://www.waterloo.il.us/departments/police-department/',
    basis: 'Charcoal patch, gold trim and white lettering.',
  },
  {
    id: 'waterloo-fire',
    insignia: {
      source: 'https://stationboss-directory-assets.pages.dev/fire-departments/logos/FD17133691.webp',
      page: 'https://stationboss.net/fire-departments/illinois/departments/waterloo-community-fire-protection-district/',
      detail:
        'Waterloo Fire & Rescue cross with two firefighters in the Waterloo Community Fire Protection District listing in Waterloo, Illinois.',
    },
    name: 'Waterloo Fire',
    abbr: 'WFD',
    colors: ['#DB2631', '#ADB4BD', '#FCFCFF'],
    source: 'https://www.waterloo.il.us/our-community/emergency-services/',
    basis:
      'Red stripes, silver fixtures and white body on the pumper. https://www.macqueengroup.com/emergency-deliveries/waterloo-community-fire-protection-district-pumper-33221',
  },
  {
    id: 'monroe-county-ems',
    insignia: {
      source: 'https://monroecountyil.gov/wp-content/uploads/2025/04/2025-open-house.png',
      page: 'https://monroecountyil.gov/departments/ambulance-service/',
      detail:
        'Use only the complete Monroe County EMS Rescue wordmark at the left of the county open house announcement.',
      crop: [9, 392, 354, 202],
    },
    name: 'Monroe County EMS',
    abbr: 'MCEM',
    colors: ['#111C2B', '#E81D22', '#F5F7F9'],
    source: 'https://monroecountyil.gov/departments/ambulance-service/',
    basis: 'Waterloo-based ambulance service. Dark cab roof with red body and a white stripe.',
  },
  {
    id: 'medstar',
    insignia: {
      source: 'https://www.medstarems.net/rw_common/images/MedStar%2040th%20Logo.png',
      page: 'https://www.medstarems.net/',
      detail:
        '40th anniversary emblem used by MedStar Ambulance, Sparta IL. Contains the official red and blue wordmark.',
    },
    name: 'MedStar',
    abbr: 'MED',
    colors: ['#123B8D', '#E4242C', '#F3F5FA'],
    source: 'https://www.medstarems.net/',
    basis: 'Red and blue wordmark on a white ambulance. https://www.medstarems.net/Contact%20Us/',
  },
];
