(() => {
'use strict';
const KEY='mems.rigvault.v1';
const names=['Essential','Uncommon','Rare','Epic','Legendary'];
const values=[20,40,75,130,250];
const fleet=[
  {
    "id": "amr",
    "name": "American Medical Response",
    "city": "Las Vegas, NV",
    "country": "United States",
    "iso": "US",
    "private": true,
    "model": "Ford E-350",
    "source": "https://commons.wikimedia.org/wiki/File:AMR_Ford_E-350_Ambulance.jpg",
    "author": "Noah Wulf",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "A blue Star of Life wraps around the rear of this white high-roof van.",
    "tier": 0,
    "title": "AMR Ford E-350 Ambulance.jpg"
  },
  {
    "id": "brewster",
    "name": "Brewster Ambulance",
    "city": "Quincy, MA",
    "country": "United States",
    "iso": "US",
    "private": true,
    "model": "Ford E-Series",
    "source": "https://commons.wikimedia.org/wiki/File:Brewster_Ambulance_85_Quincy_MA_EMS_Xray_6.jpg",
    "author": "Mangocove",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "This Type III ambulance carries Quincy lettering and a blue stripe across the cab and box.",
    "tier": 0,
    "title": "Brewster Ambulance 85 Quincy MA EMS Xray 6.jpg"
  },
  {
    "id": "falck-aurora",
    "name": "Falck",
    "city": "Aurora, CO",
    "country": "United States",
    "iso": "US",
    "private": true,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:Falck_ambulance,_Unit_No.503,_Aurora,_CO_2026-10-29.jpg",
    "author": "Xnatedawgx",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Unit 503 pairs yellow rear chevrons with a white falcon on a red body.",
    "tier": 0,
    "title": "Falck ambulance, Unit No.503, Aurora, CO 2026-10-29.jpg"
  },
  {
    "id": "medicwest",
    "name": "MedicWest",
    "city": "North Las Vegas, NV",
    "country": "United States",
    "iso": "US",
    "private": true,
    "model": "Ford E-450",
    "source": "https://commons.wikimedia.org/wiki/File:MedicWest_E-450_Ambulance_-_Craig_Ranch_Park.jpg",
    "author": "Noah Wulf",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Unit 197 carries a flag and a Star of Life on its navy blue patient module.",
    "tier": 0,
    "title": "MedicWest E-450 Ambulance - Craig Ranch Park.jpg"
  },
  {
    "id": "american-ambulance",
    "name": "American Ambulance",
    "city": "Madera, CA",
    "country": "United States",
    "iso": "US",
    "private": true,
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_American_Ambulance_Madera_2025.jpg",
    "author": "TaurusEmerald",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Unit 122 has a high roof, red corner lights and a blue stripe that widens toward the rear.",
    "tier": 0,
    "title": "Mercedes-Benz Sprinter American Ambulance Madera 2025.jpg"
  },
  {
    "id": "nowy-szpital",
    "name": "Nowy Szpital",
    "city": "",
    "country": "Poland",
    "iso": "PL",
    "model": "Volkswagen Crafter",
    "source": "https://commons.wikimedia.org/wiki/File:AMBULANS_VW_CRAFTER.jpg",
    "title": "AMBULANS VW CRAFTER.jpg",
    "author": "Karol Szadkowski (AMZ Kutno)",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Look for the red P in a circle above the windshield and on the rear side panel.",
    "tier": 0
  },
  {
    "id": "inem-portugal",
    "name": "INEM",
    "city": "",
    "country": "Portugal",
    "iso": "PT",
    "model": "Volkswagen LT",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulancia_inem.JPG",
    "title": "Ambulancia inem.JPG",
    "author": "Danywiki",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Ambulancia_inem.JPG#Licensing",
    "description": "Blue lettering on the yellow hood reads correctly in a rearview mirror.",
    "tier": 0
  },
  {
    "id": "smurd-romania",
    "name": "SMURD",
    "city": "",
    "country": "Romania",
    "iso": "RO",
    "model": "Volkswagen",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulan%C8%9B%C4%83_B2_SMURD.jpg",
    "title": "Ambulanță B2 SMURD.jpg",
    "author": "Spotting the World",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Two yellow stripes climb the red hood of this B2 ambulance.",
    "tier": 0
  },
  {
    "id": "western-cape-446",
    "name": "Western Cape Metro EMS",
    "city": "George",
    "country": "South Africa",
    "iso": "ZA",
    "model": "Toyota Quantum",
    "source": "https://commons.wikimedia.org/wiki/File:Western_Cape_Metro_EMS_Toyota_Quantum_ambulance_(22312845006).jpg",
    "author": "Bob Adams",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "description": "Unit 446 took part in a simulated aircraft emergency at George Airport in 2015.",
    "title": "Western Cape Metro EMS Toyota Quantum ambulance (22312845006).jpg",
    "tier": 0
  },
  {
    "id": "bangkok-siamruamjai",
    "name": "Siamruamjai",
    "city": "Bangkok",
    "country": "Thailand",
    "iso": "TH",
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:Thailand_ambulance_01.jpg",
    "author": "Dickelbers",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "This Toyota carries a yellow roof stripe and green mirror lettering on its nose.",
    "title": "Thailand ambulance 01.jpg",
    "tier": 0
  },
  {
    "id": "jharkhand-108",
    "name": "Jharkhand 108",
    "city": "Jharkhand",
    "country": "India",
    "iso": "IN",
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:108_Ambulance.jpg",
    "author": "Suvidhagp",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Two long green stripes frame the red 108 panel on the side of this van.",
    "title": "108 Ambulance.jpg",
    "tier": 0
  },
  {
    "id": "brazil-samu-08",
    "name": "SAMU",
    "city": "Brasília",
    "country": "Brazil",
    "iso": "BR",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:SAMU_(8613468650).jpg",
    "author": "André Gustavo Stumpf",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "description": "Advanced support unit 08 has a red roof, red rocker panels and a white center band.",
    "title": "SAMU (8613468650).jpg",
    "tier": 0
  },
  {
    "id": "dc-fire",
    "name": "DC Fire and EMS",
    "city": "Washington, DC",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:Washington_DC_Fire_Department_Ambulance_1.jpg",
    "author": "Raymond Wambsgans",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "description": "Ambulance 1 displays a U.S. flag beside the Capitol dome on its white upper panel.",
    "tier": 1,
    "title": "Washington DC Fire Department Ambulance 1.jpg"
  },
  {
    "id": "houston",
    "name": "Houston Fire Department",
    "city": "Houston, TX",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "Chevrolet K3500",
    "source": "https://commons.wikimedia.org/wiki/File:Houston_Fire_Department_EMS_Chevy_K3500_Medic_17_(Right_front_view).jpg",
    "author": "Jason Lawrence",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "description": "Medic 17 pairs a single red stripe with a heartbeat line on either side of the EMS lettering.",
    "tier": 1,
    "title": "Houston Fire Department EMS Chevy K3500 Medic 17 (Right front view).jpg"
  },
  {
    "id": "west-warwick",
    "name": "West Warwick Fire Department",
    "city": "West Warwick, RI",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:West_Warwick_Fire_Department_ambulance.jpg",
    "author": "Caleb Spicer",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "description": "Rescue 1 carries gold lettering and a white stripe across the cab and box.",
    "tier": 1,
    "title": "West Warwick Fire Department ambulance.jpg"
  },
  {
    "id": "samu-rouen",
    "name": "SAMU 76",
    "city": "Rouen",
    "country": "France",
    "iso": "FR",
    "model": "Fiat Ducato",
    "source": "https://commons.wikimedia.org/wiki/File:Samu_de_Rouen,_France_(vue_de_c%C3%B4t%C3%A9).jpg",
    "title": "Samu de Rouen, France (vue de côté).jpg",
    "author": "Rome2",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "The blue stripe steps up the side of the box beside the SAMU 76 lettering.",
    "tier": 1
  },
  {
    "id": "kennemerland",
    "name": "Ambulance Kennemerland",
    "city": "Hoofddorp",
    "country": "Netherlands",
    "iso": "NL",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulance_12-167,_Ongeluk_Van_Heuven_Goedhartlaan.JPG",
    "title": "Ambulance 12-167, Ongeluk Van Heuven Goedhartlaan.JPG",
    "author": "Alf van Beem",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Ambulance_12-167,_Ongeluk_Van_Heuven_Goedhartlaan.JPG#Licensing",
    "description": "Red and blue diagonal stripes meet at the front wheel of unit 12-167.",
    "tier": 1
  },
  {
    "id": "sem-catalunya",
    "name": "SEM Catalunya",
    "city": "Barcelona",
    "country": "Spain",
    "iso": "ES",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:SEM_Ambul%C3%A0ncia_Barcelona_Catalunya.jpg",
    "title": "SEM Ambulància Barcelona Catalunya.jpg",
    "author": "1997",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "description": "The rear doors carry the large 061 number and red and yellow chevrons.",
    "tier": 1
  },
  {
    "id": "karlovy-vary",
    "name": "ZZS Karlovy Vary",
    "city": "Karlovy Vary",
    "country": "Czechia",
    "iso": "CZ",
    "model": "Mercedes-Benz Sprinter 316 CDI",
    "source": "https://commons.wikimedia.org/wiki/File:Z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovy_Vary.JPG",
    "title": "Záchranná služba Karlovy Vary.JPG",
    "author": "Marián Birošík",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovy_Vary.JPG#Licensing",
    "description": "A blue Star of Life sits over the orange stripe on this yellow van.",
    "tier": 1
  },
  {
    "id": "roskilde-brandvaesen",
    "name": "Roskilde Brandvæsen",
    "city": "Roskilde",
    "country": "Denmark",
    "iso": "DK",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:DNK_ambulance_A6_b.jpg",
    "title": "DNK ambulance A6 b.jpg",
    "author": "heb (original) and Georgfotoart (derivative)",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "description": "A blue Star of Life sits above the grille and the front bar carries the A 6 plate.",
    "tier": 1
  },
  {
    "id": "buenos-aires-same",
    "name": "SAME",
    "city": "Buenos Aires",
    "country": "Argentina",
    "iso": "AR",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulancia_SAME_Palermo.jpg",
    "author": "Wunabbis",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Green lights sit above the broad green stripe on this Buenos Aires ambulance.",
    "title": "Ambulancia SAME Palermo.jpg",
    "tier": 1
  },
  {
    "id": "toronto-962",
    "name": "Toronto Paramedic Services",
    "city": "Toronto",
    "country": "Canada",
    "iso": "CA",
    "model": "Chevrolet Express",
    "source": "https://commons.wikimedia.org/wiki/File:Toronto_Paramedic_Services_Ambulance.jpg",
    "author": "Hillelfrei",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "Unit 962 has blue Toronto EMS lettering on the cab and red warning lights above the windshield.",
    "title": "Toronto Paramedic Services Ambulance.jpg",
    "tier": 1
  },
  {
    "id": "taipei-transporter",
    "name": "Taipei City Fire Department",
    "city": "Taipei",
    "country": "Taiwan",
    "iso": "TW",
    "model": "Volkswagen Transporter T6",
    "source": "https://commons.wikimedia.org/wiki/File:(TWN-Taipei_City)_Taipei_City_Fire_Department_Volkswagen_Transporter_BKP-5176_2026-11-30.jpg",
    "author": "S5A-0043 / Yuqiao",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "description": "Red and fluorescent yellow checks run along the lower body of this high-roof van.",
    "title": "(TWN-Taipei City) Taipei City Fire Department Volkswagen Transporter BKP-5176 2026-11-30.jpg",
    "tier": 1
  },
  {
    "id": "dunnae-119",
    "name": "Dunnae 119 Safety Center",
    "city": "Dunnae",
    "country": "South Korea",
    "iso": "KR",
    "model": "Hyundai Grand Starex 4WD",
    "source": "https://commons.wikimedia.org/wiki/File:2020-04-23_14.21.38_%EB%91%94%EB%82%B4119%EC%95%88%EC%A0%84%EC%84%BC%ED%84%B0_119%EA%B5%AC%EA%B8%89%EC%B0%A8_%EC%99%B8%EB%B6%80.jpg",
    "author": "Choi Kwang-mo",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "description": "A red heartbeat graphic divides the white roof and yellow lower body of this Hyundai.",
    "title": "2020-04-23 14.21.38 둔내119안전센터 119구급차 외부.jpg",
    "tier": 1
  },
  {
    "id": "seattle",
    "name": "Seattle Fire Department",
    "city": "Seattle, WA",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:Seattle_fire_department_medic_80.jpg",
    "author": "Atomic Taco",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "description": "Medic 80 carries the Medic One name on its hood and in a wide white side stripe.",
    "tier": 2,
    "title": "Seattle fire department medic 80.jpg"
  },
  {
    "id": "miami",
    "name": "Miami Fire-Rescue",
    "city": "Miami, FL",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:City_of_Miami_Fire_Rescue_(50922860186).jpg",
    "author": "Phillip Pessar",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "description": "Rescue 11 has a deep red body, gold lettering and a white stripe edged in gold.",
    "tier": 2,
    "title": "City of Miami Fire Rescue (50922860186).jpg"
  },
  {
    "id": "feuerwehr-kiel",
    "name": "Feuerwehr Kiel",
    "city": "Kiel",
    "country": "Germany",
    "iso": "DE",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:2022-02-27-Florian-Kiel-14-83-01.jpg",
    "title": "2022-02-27-Florian-Kiel-14-83-01.jpg",
    "author": "Zufallspotter",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Look for unit 14-83-01 in the windshield and orange and yellow checks on the box.",
    "tier": 2
  },
  {
    "id": "helsinki-rescue",
    "name": "Helsinki Rescue Department",
    "city": "Helsinki",
    "country": "Finland",
    "iso": "FI",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulanssi.JPG",
    "title": "Ambulanssi.JPG",
    "author": "kallerna",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "description": "Unit H291 carries a red roof, a broad red stripe and two names for the rescue department.",
    "tier": 2
  },
  {
    "id": "singapore-scdf",
    "name": "Singapore Civil Defence Force",
    "city": "Bishan",
    "country": "Singapore",
    "iso": "SG",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX2478P_PA151@2.jpg",
    "author": "廣九直通車",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "An oversized blue Star of Life wraps around the rear corner of this ambulance.",
    "title": "A SCDF RTW QX2478P PA151@2.jpg",
    "tier": 2
  },
  {
    "id": "wellington-430",
    "name": "Wellington Free Ambulance",
    "city": "Lower Hutt",
    "country": "New Zealand",
    "iso": "NZ",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_430.jpg",
    "author": "Derek Quinn",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "description": "Unit 430 wears green and white diagonal panels below a bright yellow roof.",
    "title": "Wellington Free Ambulance 430.jpg",
    "tier": 2
  },
  {
    "id": "uae-national-104",
    "name": "National Ambulance",
    "city": "Abu Dhabi",
    "country": "United Arab Emirates",
    "iso": "AE",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:Ambulance_in_Abu_Dhabi_02.JPG",
    "author": "Dickelbers",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "description": "A red heartbeat line runs down the side of Unit 104 beneath Arabic and English lettering.",
    "title": "Ambulance in Abu Dhabi 02.JPG",
    "tier": 2
  },
  {
    "id": "act-sprinter",
    "name": "ACT Ambulance Service",
    "city": "Canberra",
    "country": "Australia",
    "iso": "AU",
    "model": "Mercedes-Benz Sprinter",
    "source": "https://commons.wikimedia.org/wiki/File:ACTAS_315_Sprinter.jpg",
    "author": "John Killeen",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "description": "Drivers can read the backward lettering on the hood in their rearview mirrors.",
    "title": "ACTAS 315 Sprinter.jpg",
    "tier": 2
  },
  {
    "id": "fdny",
    "name": "FDNY",
    "city": "New York, NY",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:New_York_Fire_Department_Ambulance.jpg",
    "author": "Tony Hisgett",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "description": "A blue Star of Life separates the red FDNY initials above a pair of gold stripes.",
    "tier": 3,
    "title": "New York Fire Department Ambulance.jpg"
  },
  {
    "id": "clark-county",
    "name": "Clark County Fire Department",
    "city": "Las Vegas, NV",
    "country": "United States",
    "iso": "US",
    "private": false,
    "model": "",
    "source": "https://commons.wikimedia.org/wiki/File:Clark_County_Fire_Department_18_Paramedic-Rescue_(14909668849).jpg",
    "author": "Tomás Del Coro from Las Vegas, Nevada, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "description": "Rescue 18 stands out with bright yellow paint and blue lettering above a blue stripe.",
    "tier": 3,
    "title": "Clark County Fire Department 18 Paramedic-Rescue (14909668849).jpg"
  },
  {
    "id": "london-ambulance",
    "name": "London Ambulance Service",
    "city": "London",
    "country": "United Kingdom",
    "iso": "GB",
    "model": "Ford Transit 350 Leader EcoBlue",
    "source": "https://commons.wikimedia.org/wiki/File:2024_Ford_Transit_350_Leader_EcoBlue_of_London_Ambulance_Service_NHS_Trust.jpg",
    "title": "2024 Ford Transit 350 Leader EcoBlue of London Ambulance Service NHS Trust.jpg",
    "author": "Oleg Yunakov",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Green checks run from the front doors to the back of this bright yellow Transit.",
    "tier": 3
  },
  {
    "id": "uppsala-ambulans",
    "name": "Uppsala Ambulans",
    "city": "Uppsala",
    "country": "Sweden",
    "iso": "SE",
    "model": "Chevrolet Silverado",
    "source": "https://commons.wikimedia.org/wiki/File:Uppsala_Chevrolet_Silverado.jpg",
    "title": "Uppsala Chevrolet Silverado.jpg",
    "author": "Andrzej Otrębski",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Orange panels mark the bumper corners beneath a chrome Chevrolet grille.",
    "tier": 3
  },
  {
    "id": "antwerp-micu",
    "name": "Antwerp University Hospital",
    "city": "Antwerp",
    "country": "Belgium",
    "iso": "BE",
    "model": "Volvo FL",
    "source": "https://commons.wikimedia.org/wiki/File:MICU_UZA_Nationaal_Defil%C3%A9_2018.jpg",
    "title": "MICU UZA Nationaal Defilé 2018.jpg",
    "author": "Anonymous",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "description": "This mobile intensive care unit has a tall truck cab and a green and yellow patient module.",
    "tier": 3
  },
  {
    "id": "vestre-viken",
    "name": "Vestre Viken",
    "city": "Drammen",
    "country": "Norway",
    "iso": "NO",
    "model": "Volkswagen Amarok Tamlans",
    "source": "https://commons.wikimedia.org/wiki/File:VW_Amarok_ambulanse_(1).jpg",
    "title": "VW Amarok ambulanse (1).jpg",
    "author": "Peulle",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "description": "Small green and white checks circle the yellow pickup and its box.",
    "tier": 3
  },
  {
    "id": "tokyo-himedic",
    "name": "Tokyo Fire Department",
    "city": "Tokyo",
    "country": "Japan",
    "iso": "JP",
    "model": "Toyota HiMedic",
    "source": "https://commons.wikimedia.org/wiki/File:TOKYO_FIRE_DEPT_Nagatacho_A1.JPG",
    "author": "Kawagchi F.D.",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "description": "A single red stripe runs from the nose to the rear of this Nagatacho ambulance.",
    "title": "TOKYO FIRE DEPT Nagatacho A1.JPG",
    "tier": 3
  },
  {
    "id": "hong-kong-a307",
    "name": "Hong Kong Fire Services",
    "city": "Kwai Fong",
    "country": "Hong Kong",
    "iso": "HK",
    "model": "Land Rover Defender",
    "source": "https://commons.wikimedia.org/wiki/File:HKFSD_Cross-Country_Ambulance_A307.JPG",
    "author": "Negi",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "description": "Unit A307 pairs a short off-road cab with a tall patient compartment.",
    "title": "HKFSD Cross-Country Ambulance A307.JPG",
    "tier": 3
  },
  {
    "id": "m3935",
    "unit": "M3935",
    "name": "Millstadt EMS",
    "model": "Ford E-450 • Demers",
    "description": "A black upper body meets high-visibility yellow beneath the Millstadt wordmark. Look for the water tower on the rear quarter.",
    "iso": "US",
    "city": "Millstadt, IL",
    "country": "United States",
    "private": false,
    "author": "Millstadt Ambulance Service",
    "source": "https://millstadtems.org/images/millstadt-ems/IMG_7770.jpeg",
    "license": "Millstadt EMS",
    "title": "Millstadt EMS M3935",
    "tier": 4
  },
  {
    "id": "m3926",
    "unit": "M3926",
    "name": "Millstadt EMS",
    "model": "Ford F-350 • Demers",
    "description": "A gold-edged navy stripe follows the cab doors of Millstadt’s white box ambulance.",
    "iso": "US",
    "city": "Millstadt, IL",
    "country": "United States",
    "private": false,
    "author": "Millstadt Ambulance Service",
    "source": "https://millstadtems.org/images/millstadt-ems/IMG_8468.JPG",
    "license": "Millstadt EMS",
    "title": "Millstadt EMS M3926",
    "tier": 4
  },
  {
    "id": "m3925",
    "unit": "M3925",
    "name": "Millstadt EMS",
    "model": "Ford Transit",
    "description": "The high-roof reserve van carries the blue and gold stripe across the nose beside its unit number.",
    "iso": "US",
    "city": "Millstadt, IL",
    "country": "United States",
    "private": false,
    "author": "Millstadt Ambulance Service",
    "source": "https://millstadtems.org/images/millstadt-ems/IMG_8469.JPG",
    "license": "Millstadt EMS",
    "title": "Millstadt EMS M3925",
    "tier": 4
  },
  {
    "id": "millstadt-classic",
    "unit": "Heritage",
    "name": "Millstadt EMS",
    "model": "Vintage box ambulance",
    "description": "An orange stripe jogs up behind the cab on this vintage Millstadt parade rig.",
    "iso": "US",
    "city": "Millstadt, IL",
    "country": "United States",
    "private": false,
    "author": "Millstadt Ambulance Service",
    "source": "https://millstadtems.org/images/millstadt-ems/oldies3.jpg",
    "license": "Millstadt EMS",
    "title": "Millstadt EMS Heritage",
    "tier": 4
  }
];
// Rarity is a property of a rig. Box selection never upgrades it.
for(const v of fleet){
  if(v.iso==='US'&&v.private!==false)v.tier=0;
  if(v.unit&&v.name==='Millstadt EMS')v.tier=4;
}
const byID=new Map(fleet.map(v=>[v.id,v]));
const boxes=[
  {id:'station',name:'Station',tag:'Standard issue',price:0,odds:[55,27,12,5,1],desc:'One ambulance from anywhere in the world. Open as many as you like.'},
  {id:'world',name:'World',tag:'International series',price:100,odds:[10,30,38,22,0],desc:'One international rig from 28 countries and territories outside the U.S.'},
  {id:'metro',name:'Metro',tag:'U.S. public fleets',price:125,odds:[0,35,35,20,10],desc:'One U.S. public service rig, from city fire departments to Millstadt EMS.'},
  {id:'gold',name:'Vault',tag:'Collector’s choice',price:350,odds:[0,0,35,40,25],desc:'One Rare or better. Get a new rig until you own every Rare, Epic and Legendary.'}
];
const isEligible=(v,b)=>b.odds[v.tier]>0&&(b.id!=='metro'||v.iso==='US')&&(b.id!=='world'||v.iso!=='US');
function pool(b,inventory){
  let cars=fleet.filter(v=>isEligible(v,b));
  const fresh=cars.filter(v=>!inventory[v.id]);
  if(b.id==='gold'&&fresh.length)cars=fresh;
  const tiers=b.odds.map((weight,i)=>{
    const rigs=cars.filter(v=>v.tier===i);
    return {weight:rigs.length?weight:0,rigs};
  });
  return {tiers,total:tiers.reduce((n,g)=>n+g.weight,0),cars};
}
function draw(b,inventory){
  const {tiers,total}=pool(b,inventory);
  let n=Math.random()*total;
  for(const {weight,rigs} of tiers){
    if(n<weight)return rigs[Math.floor(Math.random()*rigs.length)];
    n-=weight;
  }
}
const $=s=>document.querySelector(s);
const icons={
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 boxes:'<path d="M3 8h18v12H3zM2 8l2-4h16l2 4m-13 4h6m-3-8v4"/>',
 open:'<path d="M3 10v10h18V10M2 10l3-5h5l2 5 2-5h5l3 5M2 10h20m-12 4h4"/>',
 garage:'<path d="M2 20V8l10-5 10 5v12M6 20V10h12v10M6 14h12M6 18h12"/>',
 catalog:'<path d="M12 6q-4-3-10-1v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.1"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
 heart:'<path d="M12 21 3.5 12C-2 5.5 7 0 12 7c5-7 14-1.5 8.5 5z"/>',
 crown:'<path d="m3 6 5 5 4-7 4 7 5-5-2 11H5zM6 20h12"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 coin:'<circle cx="12" cy="12" r="11" fill="#ffc340" stroke="none"/><circle cx="12" cy="12" r="8.5" stroke="#aa6207" stroke-width="1.3"/><path d="M15.5 9a4.5 4.5 0 1 0 0 6" stroke="#804700" stroke-width="2.4"/>',
 rig:'<path d="M2 17V6h12v11H9m-6 0H1m13-8h4l4 5v3h-1m-7 0h1M6 11h4m-2-2v4m-2-10h4"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/>'
};
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i]+'</svg>';
const coin=icon('coin');
const label=v=>v.name+(v.unit?' '+v.unit:'');
const locationText=v=>[v.city,v.country].filter(Boolean).join(' · ');
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dialog=$('#pop');
let page='boxes',box=0,filter='all',sort='recent',query='',busy=false,active=true,disposed=false;
let timer,hideTimer,audio,returnTo,modal='',modalRig='',lastAction=0;
const initial=()=>({credits:250,inv:{},favs:[],order:[],opens:0,sound:true});
let persistent=true;
function read(){
  try{
    const raw=localStorage.getItem(KEY);
    if(!raw)return initial();
    const parsed=JSON.parse(raw);
    const valid=n=>Number.isSafeInteger(n)&&n>=0;
    const s=initial();
    if(!valid(parsed.credits)||!parsed.inv)throw Error('Invalid save');
    for(const v of fleet)if(valid(parsed.inv[v.id])&&parsed.inv[v.id])s.inv[v.id]=parsed.inv[v.id];
    s.credits=parsed.credits;
    s.favs=Array.isArray(parsed.favs)?parsed.favs.filter(id=>byID.has(id)&&s.inv[id]):[];
    s.order=[...new Set([...(Array.isArray(parsed.order)?parsed.order:[]),...Object.keys(s.inv)])].filter(id=>byID.has(id)&&s.inv[id]);
    s.opens=valid(parsed.opens)?parsed.opens:0;
    s.sound=parsed.sound!==false;
    return s;
  }catch{persistent=false;return initial()}
}
let state=read();
function store(){
  try{localStorage.setItem(KEY,JSON.stringify(state));persistent=true}catch{persistent=false}
  update();
}
function update(){
  $('#balance').textContent=state.credits.toLocaleString('en-US');
  $('#save').textContent=persistent?'Saved on this device':'Storage unavailable. Session only';
  $('#sound').innerHTML=icon(state.sound?'sound':'mute');
  $('#sound').setAttribute('aria-label',state.sound?'Mute sound':'Enable sound');
  $('#sound').setAttribute('title',state.sound?'Mute sound':'Enable sound');
}
function fx(reveal=false){
  if(!state.sound||!active||disposed)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const t=audio.currentTime,src=audio.createBufferSource(),gain=audio.createGain();
    const buf=audio.createBuffer(1,Math.round(audio.sampleRate*(reveal?.28:.075)),audio.sampleRate);
    const a=buf.getChannelData(0);
    for(let i=0;i<a.length;i++){
      const s=i/audio.sampleRate;
      a[i]=(Math.random()*2-1)*Math.exp(-s*(reveal?15:90))*.25+Math.sin(6.28*s*(reveal?180:380))*Math.exp(-45*s)*.55;
    }
    src.buffer=buf;gain.gain.value=.24;src.connect(gain);gain.connect(audio.destination);src.start();
  }catch{}
}
function notice(text){
  const el=$('#notice');el.textContent=text;el.classList.add('show');
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>el.classList.remove('show'),2400);
}
const count=v=>state.inv[v.id]||0;
const owned=()=>fleet.filter(count);
const tier=v=>'<span class="tier t'+v.tier+'">'+(v.tier===4?icon('crown'):'<i></i>')+names[v.tier]+'</span>';
const picture=(v,large=false)=>'<img '+(large?'':'loading="lazy" ')+'alt="'+escapeText(label(v))+'" src="assets/'+v.id+(large?'.png':'.webp')+'">';
const badge=v=>'<span class="tag">'+(state.favs.includes(v.id)?icon('heart'):'')+(count(v)>1?'×'+count(v):icon('check'))+'</span>';
function card(v){
  return '<button class="card t'+v.tier+'" data-rig="'+v.id+'"><span class="photo">'+picture(v)+tier(v)+(count(v)?badge(v):'')+'</span><span class="caption"><strong>'+label(v)+'</strong><span>'+locationText(v)+'</span></span></button>';
}
const price=b=>b.price?coin+b.price:'Free';
const percent=n=>Number(n.toFixed(1))+'%';
function showcase(){
  const b=boxes[box],enough=state.credits>=b.price;
  return '<section aria-label="Selected box" class="stage '+b.id+'"><div class="stage-copy"><div class="kicker"><i></i>'+b.tag+'</div><h1>'+b.name+' <em>Box</em></h1><p>'+b.desc+'</p>'+
  '<div class="actions"><button class="cta" id="open" data-do="open">'+icon('open')+(enough?(b.price?'Open for '+price(b):'Open for free'):'Need '+(b.price-state.credits)+' credits')+'</button><button class="minor" data-do="odds">Box contents '+icon('chevron')+'</button></div></div>'+
  '<div class="case"><img alt="" src="assets/'+b.id+'.webp"></div></section>'+
  '<div class="deck" aria-label="Choose a box">'+boxes.map((f,i)=>'<button data-box="'+i+'" class="'+f.id+'" aria-pressed="'+(i===box)+'"><img alt="" src="assets/'+f.id+'.webp"><span><strong>'+f.name+' Box</strong><small>'+price(f)+'</small></span></button>').join('')+'</div>';
}
function home(){
  const recent=state.order.slice(0,4).map(id=>byID.get(id));
  const showcaseRigs=['m3935','london-ambulance','tokyo-himedic','fdny'].map(id=>byID.get(id));
  const list=recent.length?recent:showcaseRigs;
  return showcase()+'<section class="below"><div class="row"><h2>'+(recent.length?'Recent arrivals':'Featured rigs')+'</h2><button class="jump" data-page="'+(recent.length?'garage':'catalog')+'">'+(recent.length?'My garage':'All '+fleet.length+' rigs')+icon('next')+'</button></div><div class="grid">'+list.map(card).join('')+'</div></section>';
}
function inventory(){
  const garage=page==='garage',n=owned().length,copies=state.order.reduce((s,id)=>s+state.inv[id],0),countries=new Set(owned().map(v=>v.iso)).size;
  return '<section class="inventory"><div class="row heading"><div><div class="kicker"><i></i>'+n+' / '+fleet.length+' collected</div><h1>'+(garage?'My <em>Garage</em>':'Fleet <em>Guide</em>')+'</h1></div><div class="stats"><span>'+icon('rig')+copies+' owned</span><span>'+icon('globe')+countries+' / 29 regions</span></div></div>'+
  '<div class="progress"><div style="width:'+100*n/fleet.length+'%"></div></div>'+
  (garage&&!n?'<div class="empty">'+icon('garage')+'<h2>Your first bay is open</h2><p>Open a free Station Box to park your first ambulance here.</p><button class="cta" data-box="0">'+icon('boxes')+'Choose a box</button></div>':
  '<div class="toolbar"><input id="find" type="search" aria-label="Find a rig" placeholder="Search service, city or country" value="'+escapeText(query)+'">'+
  '<select id="filter" aria-label="Filter fleet">'+[['all','All rigs'],['fav','Favorites'],['dupes','Duplicates'],...(garage?[]:[['missing','Missing'],['owned','Collected']]),...names.map((name,i)=>[String(i),name])].map(([id,name])=>'<option value="'+id+'" '+(filter===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+
  '<select id="sort" aria-label="Sort fleet">'+[['recent',garage?'Recent first':'Set order'],['tier','Rarest first'],['az','Name A–Z'],['country','Country A–Z']].map(([id,name])=>'<option value="'+id+'" '+(sort===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+
  (garage&&copies>n?'<button class="minor" data-do="extras">Sell duplicates</button>':'')+'</div><div id="results" class="grid"></div>')+'</section>';
}
function results(){
  if(!$('#results'))return;
  const matches={all:()=>true,fav:v=>state.favs.includes(v.id),dupes:v=>count(v)>1,missing:v=>!count(v),owned:count};
  const filtered=fleet.filter(v=>(page!=='garage'||count(v))&&(matches[filter]?.(v)??(v.tier===Number(filter)))&&
    [label(v),v.city,v.country,v.model,v.iso].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  if(sort==='az')filtered.sort((a,b)=>label(a).localeCompare(label(b)));
  else if(sort==='country')filtered.sort((a,b)=>a.country.localeCompare(b.country));
  else if(sort==='tier')filtered.sort((a,b)=>b.tier-a.tier);
  else if(page==='garage')filtered.sort((a,b)=>state.order.indexOf(a.id)-state.order.indexOf(b.id));
  $('#results').innerHTML=filtered.map(card).join('')||'<div class="empty"><h2>No matching rigs</h2><button class="minor" data-do="clear">Clear filters</button></div>';
}
function render(){
  $('nav').innerHTML=[['boxes','Boxes'],['garage','My garage'],['catalog','Fleet guide']].map(([id,name])=>'<button data-page="'+id+'" '+(page===id?'aria-current="page"':'')+'>'+icon(id)+name+'</button>').join('');
  $('#game').innerHTML=page==='boxes'?home():inventory();
  results();update();
}
function go(target){
  close();page=target;query='';filter='all';sort='recent';render();window.scrollTo(0,0);
}
function popup(kind,body,id=''){
  if(!dialog.open)returnTo=document.activeElement;
  modal=kind;modalRig=id;
  dialog.className=kind;
  dialog.innerHTML='<button class="icon dismiss" data-do="close" aria-label="Close">'+icon('close')+'</button>'+body;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  (dialog.querySelector('[data-first]')||dialog.querySelector('button'))?.focus({preventScroll:true});
}
function close(){
  if(busy)return;
  modal='';modalRig='';
  if(dialog.open){dialog.close();dialog.innerHTML='';(returnTo?.isConnected?returnTo:$('#open'))?.focus({preventScroll:true})}
}
function heading(title,sub='Rig Vault'){
  return '<div class="kicker"><i></i>'+sub+'</div><h2 id="modalTitle">'+title+'</h2>';
}
function attribution(v){
  const ref=(text,url)=>{
    if(!url)return escapeText(text);
    return window.parent===window&&location.protocol==='https:'?'<a href="'+escapeText(url)+'" rel="noreferrer" target="_blank">'+escapeText(text)+'</a>':escapeText(text)+'<small>'+escapeText(url)+'</small>';
  };
  return '<div class="credit"><strong>'+label(v)+'</strong> · '+escapeText(v.author)+'<br>'+ref(v.title,v.source)+' · '+ref(v.license,v.licenseUrl)+'</div>';
}
function details(v,reveal=''){
  const id=v.id,qty=count(v),fav=state.favs.includes(id);
  const options=boxes.map((b,i)=>pool(b,state.inv).cars.includes(v)?'<button class="minor" data-box="'+i+'">'+b.name+' Box</button>':'').join('');
  const sell=qty&&(!fav||qty>1)?'<button class="minor" data-do="sell">Sell '+(qty>1?'one ':'')+'for '+coin+values[v.tier]+'</button>':'';
  popup(reveal?'detail reveal':'detail','<div class="large t'+v.tier+'">'+picture(v,true)+tier(v)+'</div><div class="pad">'+
    '<div class="row"><div class="kicker">'+(reveal||('Rig '+String(fleet.indexOf(v)+1).padStart(2,'0')+' / '+fleet.length))+'</div>'+
    (qty?'<button class="icon fav" aria-pressed="'+fav+'" aria-label="'+(fav?'Remove favorite':'Favorite rig')+'" data-do="fav">'+icon('heart')+'</button>':'')+'</div>'+
    '<h2 id="modalTitle">'+label(v)+'</h2><div class="where">'+locationText(v)+'</div>'+
    (v.model?'<strong class="model">'+v.model+'</strong>':'')+'<p>'+v.description+'</p>'+
    (qty?'<div class="stock">'+icon('garage')+qty+' in garage'+(fav?' · Last copy protected':'')+'</div><div class="actions"><button class="cta" data-first data-do="close">'+(reveal?'Keep in garage':'Done')+'</button>'+sell+'</div>':
      '<div class="stock">Find this rig in</div><div class="available">'+options+'</div>')+
    '<button class="link" data-do="credit">Photo credit</button></div>',id);
}
function openBox(){
  if(busy||!active||dialog.open)return;
  const b=boxes[box];
  if(state.credits<b.price){
    popup('plain',heading('Earn more credits')+'<p>You need '+(b.price-state.credits)+' more credits for this box. Open a free Station Box or sell a rig in your garage.</p><div class="actions"><button class="cta" data-box="0">Free box</button><button class="minor" data-page="garage">My garage</button></div>');return;
  }
  const v=draw(b,state.inv);
  const repeat=count(v)>0;
  busy=true;
  state.credits-=b.price;
  state.inv[v.id]=count(v)+1;state.opens++;
  state.order=[v.id,...state.order.filter(id=>id!==v.id)];
  store();
  const image=new Image();image.src='assets/'+v.id+'.png';
  popup('unseal','<img src="assets/'+b.id+'.webp" alt=""><h2 id="modalTitle">Opening '+b.name+' Box</h2>');
  timer=setTimeout(()=>{
    busy=false;
    if(disposed)return;
    render();fx(true);
    details(v,repeat?'Duplicate rig':owned().length===fleet.length?'Fleet complete!':'New to your garage');
  },window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:710);
}
function sale(ids){
  const quantity=ids.reduce((sum,[,n])=>sum+n,0);
  const total=ids.reduce((sum,[v,n])=>sum+values[v.tier]*n,0);
  if(!quantity||ids.some(([v,n])=>n<=0||n>count(v)||state.favs.includes(v.id)&&n===count(v)))return;
  const one=ids.length===1&&quantity===1, v=ids[0][0];
  const last=one&&count(v)===1;
  popup('plain',heading(one?'Sell '+label(v)+'?':'Sell '+quantity+' duplicates?','Garage trade-in')+
    '<p>'+(last?'This is your last copy. It will leave your garage until you collect it again.':'You’ll keep at least one of each rig in your garage.')+'</p>'+
    '<div class="actions"><button class="minor" data-first data-do="close">Cancel</button><button class="cta" id="confirm">Sell for '+coin+total+'</button></div>');
  $('#confirm').onclick=()=>{
    if(busy||modal!=='plain')return;
    for(const [rig,n] of ids){
      state.inv[rig.id]-=n;
      if(!state.inv[rig.id]){delete state.inv[rig.id];state.order=state.order.filter(id=>id!==rig.id)}
    }
    state.credits+=total;
    close();store();render();notice('Sold '+quantity+(quantity===1?' rig':' rigs')+'  ·  +'+total+' credits');
  };
}
function odds(){
  const b=boxes[box],{tiers,total,cars}=pool(b,state.inv);
  popup('plain odds',heading(b.name+' Box','Box contents')+'<p>'+cars.length+' possible rigs. Each rig in a tier has the same chance.</p>'+
    tiers.map(({weight,rigs},i)=>!weight?'':'<div class="oddsline t'+i+'">'+tier(rigs[0])+'<b>'+percent(100*weight/total)+'</b></div><p class="riglist">'+rigs.map(label).join(' · ')+'</p>').join('')+
    '<button class="minor" data-do="close">Back to boxes</button>');
}
function help(){
  popup('plain',heading('How to play','Millstadt EMS')+
    '<h3>Open a box</h3><p>Start with 250 credits. Every box adds one real ambulance to your garage. The Station Box is always free. Check Box contents to see the odds.</p>'+
    '<h3>Build your garage</h3><p>Collect all 44 rigs. Tap a heart to protect the last copy of a favorite. Sell a rig or just your duplicates for credits toward specialty boxes.</p>'+
    '<h3>Trade-in values</h3>'+names.map((n,i)=>'<div class="oddsline">'+tier({tier:i})+'<b>'+coin+values[i]+'</b></div>').join('')+
    '<p>All four Millstadt rigs are Legendary. U.S. private services are Essential. Tiers describe game rarity only.</p>'+
    '<p>Use touch, a mouse, arrow keys and Enter, or a controller’s D-pad and A. Escape or B goes back.</p>'+
    '<p>Progress stays in this browser or app. Clearing its data erases your garage. Credits can’t be bought, transferred or redeemed for money.</p>');
}
function back(){
  if(busy)return true;
  if(dialog.open)close();
  else if(page!=='boxes')go('boxes');
  else leave();
  return true;
}
function leave(){
  if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')
}
document.addEventListener('click',e=>{
  if(disposed||!active||busy)return;
  const btn=e.target.closest('button');
  if(!btn||!btn.isConnected)return;
  const d=btn.dataset,action=d.do||btn.id,rig=byID.get(modalRig);
  if(action==='sound'){state.sound=!state.sound;store()}
  fx();
  if(d.page)go(d.page);
  else if(d.box!==undefined){
    box=Number(d.box);
    if(page==='boxes'&&!dialog.open){render();$('#open').focus({preventScroll:true})}
    else go('boxes');
  }
  else if(d.rig)details(byID.get(d.rig));
  else if(action==='exit')leave();
  else if(action==='open')openBox();
  else if(action==='close')close();
  else if(action==='help')help();
  else if(action==='odds')odds();
  else if(action==='credits'||action==='credit'){
    popup('plain credits',heading('Photo credits')+'<p>Real fleet photographs, resized and converted to PNG and WebP. Each retains the license shown. No endorsement is implied.</p>'+(rig?[rig]:fleet).map(attribution).join('')+'<p>Case artwork and empty garage created with image generation. Barlow Condensed and Manrope are distributed under the SIL Open Font License.</p>');
  }
  else if(action==='fav'&&rig&&count(rig)){
    state.favs=state.favs.includes(rig.id)?state.favs.filter(id=>id!==rig.id):[...state.favs,rig.id];
    store();render();details(rig);$('.fav').focus({preventScroll:true});
  }
  else if(action==='sell'&&rig)sale([[rig,1]]);
  else if(action==='extras')sale(owned().filter(v=>count(v)>1).map(v=>[v,count(v)-1]));
  else if(action==='clear'){filter='all';query='';render()}
});
document.addEventListener('input',e=>{if(e.target.id==='find'){query=e.target.value;results()}});
document.addEventListener('change',e=>{
  if(e.target.id==='filter')filter=e.target.value;
  else if(e.target.id==='sort')sort=e.target.value;
  else return;
  results();
});
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)close()}});
function move(dir){
  const root=dialog.open?dialog:document;
  const items=Array.from(root.querySelectorAll('button:not(:disabled),input,select,a[href]')).filter(e=>e.getClientRects().length);
  const current=document.activeElement;
  const focus=e=>{e?.focus({preventScroll:true});e?.scrollIntoView({block:'nearest',inline:'nearest'})};
  if(!items.includes(current)){focus(root.querySelector('[data-first],#open')||items[0]);return}
  const rect=current.getBoundingClientRect();
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
  const vertical=dir==='Up'||dir==='Down';
  let best=Infinity,next;
  for(const el of items){
    const r=el.getBoundingClientRect();
    const dx=r.x+r.width/2-x,dy=r.y+r.height/2-y;
    const primary=vertical?dy:dx,side=Math.abs(vertical?dx:dy);
    if(primary*(dir==='Left'||dir==='Up'?-1:1)<4)continue;
    const score=Math.abs(primary)+side*2.8;
    if(score<best){best=score;next=el}
  }
  if(dialog.open&&vertical&&dialog.scrollHeight>dialog.clientHeight){
    const distance=dir==='Up'?-1:1;
    const left=distance===1?dialog.scrollHeight-dialog.clientHeight-dialog.scrollTop:dialog.scrollTop;
    if(left>1&&(!next||best>dialog.clientHeight*.7)){dialog.scrollBy(0,distance*dialog.clientHeight*.55);return}
  }
  if(next)focus(next);
}
document.addEventListener('keydown',e=>{
  if(!active||disposed||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return}
  if(busy||e.target.matches?.('input,select'))return;
  if(e.key.startsWith('Arrow')){e.preventDefault();move(e.key.slice(5))}
  if(e.key==='Enter'||e.key===' '){
    if(e.repeat)e.preventDefault();
    else if(!e.target.closest?.('button,a')&&!dialog.open&&page==='boxes'){e.preventDefault();$('#open').click()}
  }
});
let lastPad='',raf=0;
function pads(time){
  if(disposed)return;
  raf=requestAnimationFrame(pads);
  if(!active||document.hidden||busy||!navigator.getGamepads)return;
  let p;
  try{p=Array.from(navigator.getGamepads()).find(Boolean)}catch{return}
  if(!p){lastPad='';return}
  const btn=i=>p.buttons[i]?.pressed;
  const k=btn(1)?'back':btn(0)?'choose':btn(12)||p.axes[1]<-.6?'Up':btn(13)||p.axes[1]>.6?'Down':btn(14)||p.axes[0]<-.6?'Left':btn(15)||p.axes[0]>.6?'Right':'';
  if(k&&k!==lastPad){
    if(k==='back')back();
    else if(k==='choose'){
      const el=document.activeElement;
      if(el?.matches('select')){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}))}
      else if(el?.matches('button,a'))el.click();
      else if(!dialog.open)$('#open')?.click();
    }else move(k);
    lastAction=time;
  }else if(k&&time-lastAction>280&&!['back','choose'].includes(k)){move(k);lastAction=time}
  lastPad=k;
}
window.district39Back=back;
window.addEventListener('district39lifecycle',e=>{active=!!e.detail.active;if(!active)audio?.suspend().catch(()=>{})});
window.addEventListener('district39arcadeexit',()=>{disposed=true;clearTimeout(timer);clearTimeout(hideTimer);cancelAnimationFrame(raf);audio?.close().catch(()=>{})});
window.addEventListener('storage',e=>{if(e.key===KEY){state=read();if(!busy)close();render()}});
window.addEventListener('pageshow',e=>{if(e.persisted&&persistent){state=read();close();render()}});
$('#exit').innerHTML=icon('back');$('#help').innerHTML=icon('help');$('.coin').innerHTML=coin;$('.mark').innerHTML=icon('rig');
render();
raf=requestAnimationFrame(pads);
})();
