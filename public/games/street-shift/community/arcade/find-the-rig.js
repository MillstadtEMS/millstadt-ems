// Regional paint from Redline and First Response Cup. d- denotes a District 39 model.
const RIGS = {
  "r-millstadt": [
    "Millstadt EMS",
    "M3935",
    "#fff128"
  ],
  "r-f550": [
    "Millstadt EMS",
    "F-550 Concept",
    "#fff128"
  ],
  "r-transit": [
    "Millstadt EMS",
    "M3925",
    "#fff"
  ],
  "r-reserve": [
    "Millstadt EMS",
    "M3926",
    "#fff"
  ],
  "r-braun": [
    "Millstadt EMS",
    "Braun Classic",
    "#fff"
  ],
  "r-green": [
    "Millstadt EMS",
    "Heritage 147",
    "#fff"
  ],
  "r-columbia": [
    "Columbia EMS",
    "Columbia • IL",
    "#d7e0ef"
  ],
  "r-dupo": [
    "Dupo EMS",
    "4C13",
    "#f52b24"
  ],
  "r-mascoutah": [
    "Mascoutah EMS",
    "Mascoutah • IL",
    "#fff"
  ],
  "r-monroe": [
    "Monroe County EMS",
    "Monroe County • IL",
    "#eb2535"
  ],
  "r-ofallon": [
    "O’Fallon–Shiloh EMS",
    "Medic 4",
    "#fff"
  ],
  "r-abbott": [
    "Abbott EMS",
    "813",
    "#fff"
  ],
  "r-medstar": [
    "MedStar EMS",
    "Belleville • IL",
    "#fff"
  ],
  "r-mehlville": [
    "Mehlville Fire EMS",
    "1747",
    "#ed2534"
  ],
  "r-highland": [
    "Highland Fire",
    "1541",
    "#ce0a18"
  ],
  "r-granite": [
    "Granite City Fire",
    "4443",
    "#a40827"
  ],
  "r-creve": [
    "Creve Coeur Fire",
    "2397",
    "#da0d20"
  ],
  "r-fenton": [
    "Fenton Fire",
    "Fenton • MO",
    "#ba0d24"
  ],
  "r-collinsville": [
    "Collinsville Fire",
    "1242",
    "#a50924"
  ],
  "r-edwardsville": [
    "Edwardsville Fire",
    "1342",
    "#e02a28"
  ],
  "r-university": [
    "University City Fire–Rescue",
    "University City • MO",
    "#c12025"
  ],
  "r-stcharles": [
    "St. Charles Fire",
    "9427",
    "#91101c"
  ],
  "r-metrowest": [
    "Metro West Fire",
    "3327",
    "#ffdf52"
  ],
  "r-westcounty": [
    "West County EMS & Fire",
    "3517",
    "#861c34"
  ],
  "r-gerald": [
    "Gerald EMS",
    "Gerald • MO",
    "#fff"
  ],
  "r-medic10": [
    "St. Louis Fire EMS",
    "Medic 10",
    "#fff"
  ],
  "r-childrens": [
    "St. Louis Children’s",
    "NICU 5",
    "#071747"
  ],
  "r-frontenac": [
    "Frontenac Fire",
    "2917",
    "#353440"
  ],
  "r-blackjack": [
    "Black Jack Fire",
    "37",
    "#bd0e22"
  ],
  "r-francois": [
    "St. Francois County",
    "5144",
    "#fff"
  ],
  "r-robertson": [
    "Robertson Fire Rescue",
    "Robertson • MO",
    "#b30e25"
  ],
  "r-troy": [
    "Troy Fire",
    "2043",
    "#bb001b"
  ],
  "r-alton": [
    "Alton Memorial Hospital",
    "70",
    "#ffffff"
  ],
  "r-christian": [
    "Christian Hospital EMS",
    "8418",
    "#0a2553"
  ],
  "r-cardinal": [
    "Cardinal Glennon",
    "Pediatric Transport",
    "#fff"
  ],
  "r-medic9": [
    "St. Louis Fire EMS",
    "Medic 9",
    "#dc2330"
  ],
  "r-medic2": [
    "St. Louis Fire EMS",
    "Medic 2",
    "#b01124"
  ],
  "sccad-medic": [
    "St. Charles County AD",
    "Ambulance",
    "#fff"
  ],
  "sccad-ambubus": [
    "St. Charles County AD",
    "AmbuBus",
    "#fff"
  ],
  "d-m3935": [
    "Millstadt EMS",
    "M3935",
    "#fff128"
  ],
  "d-m3925": [
    "Millstadt EMS",
    "M3925",
    "#fff"
  ],
  "d-m3926": [
    "Millstadt EMS",
    "M3926",
    "#fff"
  ],
  "d-f550": [
    "Millstadt EMS",
    "F-550 Concept",
    "#fff128"
  ],
  "d-ram": [
    "Millstadt EMS",
    "Ram Concept",
    "#fff128"
  ],
  "d-mv": [
    "Millstadt EMS",
    "International MV",
    "#fff128"
  ],
  "d-durastar": [
    "Millstadt EMS",
    "International 4300",
    "#fff128"
  ],
  "d-teslamedic": [
    "Millstadt EMS",
    "Tesla Type I",
    "#fff128"
  ],
  "d-teslamd": [
    "Millstadt EMS",
    "Tesla MD",
    "#fff128"
  ],
  "d-arch": [
    "ARCH · Air Methods",
    "EC145",
    "#fff"
  ],
  "d-air": [
    "Rescue helicopter",
    "Air ambulance",
    "#fff"
  ],
  "d-training": [
    "District 39",
    "Training rig",
    "#fff"
  ],
  "d-support": [
    "District 39",
    "Support unit",
    "#fff"
  ]
};
// Original credits and stable IDs from Rig Vault. Photographs remain in its offline asset directory.
const VAULT=[
{"id":"amr","name":"American Medical Response","model":"Ford E-350","author":"Noah Wulf","title":"AMR Ford E-350 Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:AMR_Ford_E-350_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United States","city":"Las Vegas, NV"},
{"id":"brewster","name":"Brewster Ambulance","model":"Ford E-Series","author":"Mangocove","title":"Brewster Ambulance 85 Quincy MA EMS Xray 6.jpg","source":"https://commons.wikimedia.org/wiki/File:Brewster_Ambulance_85_Quincy_MA_EMS_Xray_6.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United States","city":"Quincy, MA"},
{"id":"falck-aurora","name":"Falck","model":"","author":"Xnatedawgx","title":"Falck ambulance, Unit No.503, Aurora, CO 2026-10-29.jpg","source":"https://commons.wikimedia.org/wiki/File:Falck_ambulance,_Unit_No.503,_Aurora,_CO_2026-10-29.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United States","city":"Aurora, CO"},
{"id":"medicwest","name":"MedicWest","model":"Ford E-450","author":"Noah Wulf","title":"MedicWest E-450 Ambulance - Craig Ranch Park.jpg","source":"https://commons.wikimedia.org/wiki/File:MedicWest_E-450_Ambulance_-_Craig_Ranch_Park.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United States","city":"North Las Vegas, NV"},
{"id":"american-ambulance","name":"American Ambulance","model":"Mercedes-Benz Sprinter","author":"TaurusEmerald","title":"Mercedes-Benz Sprinter American Ambulance Madera 2025.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_American_Ambulance_Madera_2025.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United States","city":"Madera, CA"},
{"id":"nowy-szpital","name":"Nowy Szpital","model":"Volkswagen Crafter","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS VW CRAFTER.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_VW_CRAFTER.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"inem-portugal","name":"INEM","model":"Volkswagen LT","author":"Danywiki","title":"Ambulancia inem.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_inem.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulancia_inem.JPG#Licensing","country":"Portugal","city":""},
{"id":"smurd-romania","name":"SMURD","model":"Volkswagen","author":"Spotting the World","title":"Ambulanță B2 SMURD.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulan%C8%9B%C4%83_B2_SMURD.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Romania","city":""},
{"id":"western-cape-446","name":"Western Cape Metro EMS","model":"Toyota Quantum","author":"Bob Adams","title":"Western Cape Metro EMS Toyota Quantum ambulance (22312845006).jpg","source":"https://commons.wikimedia.org/wiki/File:Western_Cape_Metro_EMS_Toyota_Quantum_ambulance_(22312845006).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","country":"South Africa","city":"George"},
{"id":"bangkok-siamruamjai","name":"Siamruamjai","model":"","author":"Dickelbers","title":"Thailand ambulance 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Thailand_ambulance_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"Thailand","city":"Bangkok"},
{"id":"jharkhand-108","name":"Jharkhand 108","model":"","author":"Suvidhagp","title":"108 Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:108_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"India","city":"Jharkhand"},
{"id":"brazil-samu-08","name":"SAMU","model":"Mercedes-Benz Sprinter","author":"André Gustavo Stumpf","title":"SAMU (8613468650).jpg","source":"https://commons.wikimedia.org/wiki/File:SAMU_(8613468650).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","country":"Brazil","city":"Brasília"},
{"id":"dc-fire","name":"DC Fire and EMS","model":"","author":"Raymond Wambsgans","title":"Washington DC Fire Department Ambulance 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Washington_DC_Fire_Department_Ambulance_1.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","country":"United States","city":"Washington, DC"},
{"id":"houston","name":"Houston Fire Department","model":"Chevrolet K3500","author":"Jason Lawrence","title":"Houston Fire Department EMS Chevy K3500 Medic 17 (Right front view).jpg","source":"https://commons.wikimedia.org/wiki/File:Houston_Fire_Department_EMS_Chevy_K3500_Medic_17_(Right_front_view).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","country":"United States","city":"Houston, TX"},
{"id":"west-warwick","name":"West Warwick Fire Department","model":"","author":"Caleb Spicer","title":"West Warwick Fire Department ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:West_Warwick_Fire_Department_ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","country":"United States","city":"West Warwick, RI"},
{"id":"samu-rouen","name":"SAMU 76","model":"Fiat Ducato","author":"Rome2","title":"Samu de Rouen, France (vue de côté).jpg","source":"https://commons.wikimedia.org/wiki/File:Samu_de_Rouen,_France_(vue_de_c%C3%B4t%C3%A9).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":"Rouen"},
{"id":"kennemerland","name":"Ambulance Kennemerland","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Ambulance 12-167, Ongeluk Van Heuven Goedhartlaan.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_12-167,_Ongeluk_Van_Heuven_Goedhartlaan.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulance_12-167,_Ongeluk_Van_Heuven_Goedhartlaan.JPG#Licensing","country":"Netherlands","city":"Hoofddorp"},
{"id":"sem-catalunya","name":"SEM Catalunya","model":"Mercedes-Benz Sprinter","author":"1997","title":"SEM Ambulància Barcelona Catalunya.jpg","source":"https://commons.wikimedia.org/wiki/File:SEM_Ambul%C3%A0ncia_Barcelona_Catalunya.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Spain","city":"Barcelona"},
{"id":"karlovy-vary","name":"ZZS Karlovy Vary","model":"Mercedes-Benz Sprinter 316 CDI","author":"Marián Birošík","title":"Záchranná služba Karlovy Vary.JPG","source":"https://commons.wikimedia.org/wiki/File:Z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovy_Vary.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovy_Vary.JPG#Licensing","country":"Czechia","city":"Karlovy Vary"},
{"id":"roskilde-brandvaesen","name":"Roskilde Brandvæsen","model":"Mercedes-Benz Sprinter","author":"heb (original) and Georgfotoart (derivative)","title":"DNK ambulance A6 b.jpg","source":"https://commons.wikimedia.org/wiki/File:DNK_ambulance_A6_b.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Denmark","city":"Roskilde"},
{"id":"buenos-aires-same","name":"SAME","model":"Mercedes-Benz Sprinter","author":"Wunabbis","title":"Ambulancia SAME Palermo.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_SAME_Palermo.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"Argentina","city":"Buenos Aires"},
{"id":"toronto-962","name":"Toronto Paramedic Services","model":"Chevrolet Express","author":"Hillelfrei","title":"Toronto Paramedic Services Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Toronto_Paramedic_Services_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"Canada","city":"Toronto"},
{"id":"taipei-transporter","name":"Taipei City Fire Department","model":"Volkswagen Transporter T6","author":"S5A-0043 / Yuqiao","title":"(TWN-Taipei City) Taipei City Fire Department Volkswagen Transporter BKP-5176 2026-11-30.jpg","source":"https://commons.wikimedia.org/wiki/File:(TWN-Taipei_City)_Taipei_City_Fire_Department_Volkswagen_Transporter_BKP-5176_2026-11-30.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","country":"Taiwan","city":"Taipei"},
{"id":"dunnae-119","name":"Dunnae 119 Safety Center","model":"Hyundai Grand Starex 4WD","author":"Choi Kwang-mo","title":"2020-04-23 14.21.38 둔내119안전센터 119구급차 외부.jpg","source":"https://commons.wikimedia.org/wiki/File:2020-04-23_14.21.38_%EB%91%94%EB%82%B4119%EC%95%88%EC%A0%84%EC%84%BC%ED%84%B0_119%EA%B5%AC%EA%B8%89%EC%B0%A8_%EC%99%B8%EB%B6%80.jpg","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","country":"South Korea","city":"Dunnae"},
{"id":"seattle","name":"Seattle Fire Department","model":"","author":"Atomic Taco","title":"Seattle fire department medic 80.jpg","source":"https://commons.wikimedia.org/wiki/File:Seattle_fire_department_medic_80.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","country":"United States","city":"Seattle, WA"},
{"id":"miami","name":"Miami Fire-Rescue","model":"","author":"Phillip Pessar","title":"City of Miami Fire Rescue (50922860186).jpg","source":"https://commons.wikimedia.org/wiki/File:City_of_Miami_Fire_Rescue_(50922860186).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","country":"United States","city":"Miami, FL"},
{"id":"feuerwehr-kiel","name":"Feuerwehr Kiel","model":"Mercedes-Benz Sprinter","author":"Zufallspotter","title":"2022-02-27-Florian-Kiel-14-83-01.jpg","source":"https://commons.wikimedia.org/wiki/File:2022-02-27-Florian-Kiel-14-83-01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":"Kiel"},
{"id":"helsinki-rescue","name":"Helsinki Rescue Department","model":"Mercedes-Benz Sprinter","author":"kallerna","title":"Ambulanssi.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulanssi.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":"Helsinki"},
{"id":"singapore-scdf","name":"Singapore Civil Defence Force","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX2478P PA151@2.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX2478P_PA151@2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"Singapore","city":"Bishan"},
{"id":"wellington-430","name":"Wellington Free Ambulance","model":"Mercedes-Benz Sprinter","author":"Derek Quinn","title":"Wellington Free Ambulance 430.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_430.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","country":"New Zealand","city":"Lower Hutt"},
{"id":"uae-national-104","name":"National Ambulance","model":"Mercedes-Benz Sprinter","author":"Dickelbers","title":"Ambulance in Abu Dhabi 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Abu_Dhabi_02.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","country":"United Arab Emirates","city":"Abu Dhabi"},
{"id":"act-sprinter","name":"ACT Ambulance Service","model":"Mercedes-Benz Sprinter","author":"John Killeen","title":"ACTAS 315 Sprinter.jpg","source":"https://commons.wikimedia.org/wiki/File:ACTAS_315_Sprinter.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","country":"Australia","city":"Canberra"},
{"id":"fdny","name":"FDNY","model":"","author":"Tony Hisgett","title":"New York Fire Department Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:New_York_Fire_Department_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","country":"United States","city":"New York, NY"},
{"id":"clark-county","name":"Clark County Fire Department","model":"","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Clark County Fire Department 18 Paramedic-Rescue (14909668849).jpg","source":"https://commons.wikimedia.org/wiki/File:Clark_County_Fire_Department_18_Paramedic-Rescue_(14909668849).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","country":"United States","city":"Las Vegas, NV"},
{"id":"london-ambulance","name":"London Ambulance Service","model":"Ford Transit 350 Leader EcoBlue","author":"Oleg Yunakov","title":"2024 Ford Transit 350 Leader EcoBlue of London Ambulance Service NHS Trust.jpg","source":"https://commons.wikimedia.org/wiki/File:2024_Ford_Transit_350_Leader_EcoBlue_of_London_Ambulance_Service_NHS_Trust.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"uppsala-ambulans","name":"Uppsala Ambulans","model":"Chevrolet Silverado","author":"Andrzej Otrębski","title":"Uppsala Chevrolet Silverado.jpg","source":"https://commons.wikimedia.org/wiki/File:Uppsala_Chevrolet_Silverado.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":"Uppsala"},
{"id":"antwerp-micu","name":"Antwerp University Hospital","model":"Volvo FL","author":"Anonymous","title":"MICU UZA Nationaal Defilé 2018.jpg","source":"https://commons.wikimedia.org/wiki/File:MICU_UZA_Nationaal_Defil%C3%A9_2018.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":"Antwerp"},
{"id":"vestre-viken","name":"Vestre Viken","model":"Volkswagen Amarok Tamlans","author":"Peulle","title":"VW Amarok ambulanse (1).jpg","source":"https://commons.wikimedia.org/wiki/File:VW_Amarok_ambulanse_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Norway","city":"Drammen"},
{"id":"tokyo-himedic","name":"Tokyo Fire Department","model":"Toyota HiMedic","author":"Kawagchi F.D.","title":"TOKYO FIRE DEPT Nagatacho A1.JPG","source":"https://commons.wikimedia.org/wiki/File:TOKYO_FIRE_DEPT_Nagatacho_A1.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Japan","city":"Tokyo"},
{"id":"hong-kong-a307","name":"Hong Kong Fire Services","model":"Land Rover Defender","author":"Negi","title":"HKFSD Cross-Country Ambulance A307.JPG","source":"https://commons.wikimedia.org/wiki/File:HKFSD_Cross-Country_Ambulance_A307.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Hong Kong","city":"Kwai Fong"},
{"id":"m3935","name":"Millstadt EMS","unit":"M3935","model":"Ford E-450 • Demers","author":"Millstadt Ambulance Service","title":"Millstadt EMS M3935","source":"https://millstadtems.org/gallery","license":"Millstadt EMS","country":"United States","city":"Millstadt, IL"},
{"id":"m3926","name":"Millstadt EMS","unit":"M3926","model":"Ford F-350 • Demers","author":"Millstadt Ambulance Service","title":"Millstadt EMS M3926","source":"https://millstadtems.org/gallery","license":"Millstadt EMS","country":"United States","city":"Millstadt, IL"},
{"id":"m3925","name":"Millstadt EMS","unit":"M3925","model":"Ford Transit","author":"Millstadt Ambulance Service","title":"Millstadt EMS M3925","source":"https://millstadtems.org/gallery","license":"Millstadt EMS","country":"United States","city":"Millstadt, IL"},
{"id":"millstadt-classic","name":"Millstadt EMS","unit":"Heritage","model":"Vintage box ambulance","author":"Millstadt Ambulance Service","title":"Millstadt EMS Heritage","source":"https://millstadtems.org/images/millstadt-ems/oldies3.jpg","license":"Millstadt EMS","country":"United States","city":"Millstadt, IL"},
{"id":"sccad-medic","name":"St. Charles County Ambulance District","unit":"Ambulance","model":"Ford E-Series","author":"Rig Vault · original illustration","title":"SCCAD apparatus reference","source":"https://www.sccad.com/ems-operations/infrastructure/apparatus/","license":"Illustration by Rig Vault","country":"United States","city":"St. Charles County, MO"},
{"id":"sccad-ambubus","name":"St. Charles County Ambulance District","unit":"AmbuBus","model":"Mass casualty ambulance","author":"Rig Vault · original illustration","title":"SCCAD apparatus reference","source":"https://www.sccad.com/ems-operations/infrastructure/apparatus/","license":"Illustration by Rig Vault","country":"United States","city":"St. Charles County, MO"},
{"id":"ems-59963575","name":"Finnish Red Cross","model":"","author":"Tiia Monto","title":"Red cross ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Red_cross_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":""},
{"id":"ems-31592787","name":"National Ambulance Service","model":"","author":"User:Heggyhomolit","title":"HSE NAS Emergency Ambulance at a scene in Dublin 2014-03-14 00-00.jpg","source":"https://commons.wikimedia.org/wiki/File:HSE_NAS_Emergency_Ambulance_at_a_scene_in_Dublin_2014-03-14_00-00.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Ireland","city":""},
{"id":"ems-16232332","name":"Citroën DS","model":"Citroën DS","author":"Alfvanbeem","title":"Citroen DS Break Ambulance photo-4.jpg","source":"https://commons.wikimedia.org/wiki/File:Citroen_DS_Break_Ambulance_photo-4.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-38823665","name":"Boonah QATB","model":"1958 Holden FC","author":"sv1ambo","title":"1958 Holden FC ambulance (5456877825).jpg","source":"https://commons.wikimedia.org/wiki/File:1958_Holden_FC_ambulance_(5456877825).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-80848055","name":"PRF","model":"Renault","author":"Maria Fernanda Cassias","title":"PRF Renault Ambulance during Brazilian Independence Day parade in Florianópolis.jpg","source":"https://commons.wikimedia.org/wiki/File:PRF_Renault_Ambulance_during_Brazilian_Independence_Day_parade_in_Florian%C3%B3polis.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Brazil","city":""},
{"id":"ems-50999820","name":"Oslo–Akershus","model":"","author":"Dickelbers","title":"Norway ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Norway_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Norway","city":""},
{"id":"ems-146377555","name":"Sağlık Bakanlığı","model":"","author":"Zalasem1","title":"Emergency Ambulance (Sağlık Bakanlığı) (Türkiye).jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_Ambulance_(Sa%C4%9Fl%C4%B1k_Bakanl%C4%B1%C4%9F%C4%B1)_(T%C3%BCrkiye).jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Turkey","city":""},
{"id":"ems-52006774","name":"Volkswagen Saveiro","model":"Volkswagen Saveiro","author":"Matti Blume","title":"VW Saveiro ambulance GRU (20160926 173450).jpg","source":"https://commons.wikimedia.org/wiki/File:VW_Saveiro_ambulance_GRU_(20160926_173450).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Brazil","city":""},
{"id":"ems-164798742","name":"EMSA Oklahoma City","model":"Ford F-Series Super Duty","author":"TheDoctorWho","title":"EMSA Ambulance OKC.jpg","source":"https://commons.wikimedia.org/wiki/File:EMSA_Ambulance_OKC.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-45831136","name":"South Africa Ambulance","model":"","author":"Dickelbers","title":"Ambulance in South Africa 03.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_South_Africa_03.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"South Africa","city":""},
{"id":"ems-133252278","name":"LUK TRANS","model":"","author":"Wyslijp16","title":"Ambulance LUK TRANS à Sarzyna lors de la troisième étape du Tour de Pologne 2022 (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_LUK_TRANS_%C3%A0_Sarzyna_lors_de_la_troisi%C3%A8me_%C3%A9tape_du_Tour_de_Pologne_2022_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-137162914","name":"Cruz Roja Tijuana","model":"Ford Transit","author":"IBERZA","title":"Ford Tránsito, perteneciente a Cruz Roja Tijuana.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Tr%C3%A1nsito,_perteneciente_a_Cruz_Roja_Tijuana.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Mexico","city":""},
{"id":"ems-22444455","name":"Volkswagen Kombi","model":"Volkswagen Kombi","author":"IW","title":"Volkswagen Kombi Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_Kombi_Ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Brazil","city":""},
{"id":"ems-119265908","name":"Providence LifeWest","model":"Mercedes-Benz Sprinter","author":"TaurusEmerald","title":"Mercedes-Benz Sprinter Providence LifeWest Ambulance Sonoma 2022.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_Providence_LifeWest_Ambulance_Sonoma_2022.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-135232658","name":"Gothenburg Ambulance","model":"Volkswagen T5","author":"Marcusroos","title":"Ambulance in Gothenburg (cropped).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Gothenburg_(cropped).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Sweden","city":""},
{"id":"ems-61281419","name":"Finland Ambulance","model":"","author":"Dickelbers","title":"Finland ambulance 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Finland_ambulance_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Finland","city":""},
{"id":"ems-109120592","name":"Dallas Fire-Rescue","model":"Ford F-Series Super Duty","author":"Jason Lawrence from New York","title":"Dallas Fire & Rescue Ford F-Series (51294839662).jpg","source":"https://commons.wikimedia.org/wiki/File:Dallas_Fire_%26_Rescue_Ford_F-Series_(51294839662).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Texas"},
{"id":"ems-38552107","name":"University Hospitals","model":"Ford E-Series","author":"Tim1965","title":"University Hospitals ambulance - Brite Winter 2015.jpg","source":"https://commons.wikimedia.org/wiki/File:University_Hospitals_ambulance_-_Brite_Winter_2015.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Ohio"},
{"id":"ems-88866266","name":"AFD Ambulance","model":"Chevrolet C5500","author":"Raymond Wambsgans","title":"AFD Ambulance Chevrolet C5500 - 20291063352.jpg","source":"https://commons.wikimedia.org/wiki/File:AFD_Ambulance_Chevrolet_C5500_-_20291063352.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-4240989","name":"American Medical Response 74850","model":"Ford E-350","author":"I, BrokenSphere","title":"American Medical Response San Mateo County Ford E-350 ambulance side rear.JPG","source":"https://commons.wikimedia.org/wiki/File:American_Medical_Response_San_Mateo_County_Ford_E-350_ambulance_side_rear.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"California"},
{"id":"ems-72000302","name":"Risti 199 Ambulance Bus","model":"Wiima","author":"Antti Leppänen","title":"Risti 199 ambulance bus.JPG","source":"https://commons.wikimedia.org/wiki/File:Risti_199_ambulance_bus.JPG","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Finland","city":""},
{"id":"ems-123011557","name":"Toyota HiMedic","model":"Toyota HiMedic","author":"下野孝太郎","title":"Ambulance himedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_himedic.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Japan","city":""},
{"id":"ems-137198940","name":"AEV Ambulance","model":"Ford F-Series Super Duty","author":"REV Group","title":"AEV Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:AEV_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-18279969","name":"Arad Ambulance","model":"Volkswagen T5","author":"Rarpet at the English Wikipedia","title":"Volkswagen ambulances in Arad, Romania.jpg","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_ambulances_in_Arad,_Romania.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Romania","city":""},
{"id":"ems-57838707","name":"American Medical Response 18777","model":"Ford Transit","author":"Alistair Fernandez","title":"Ford Transit (2013) AMR Ambulance 2.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Transit_(2013)_AMR_Ambulance_2.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"California"},
{"id":"ems-27602010","name":"Falck","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Sprinter Ambulance in Malmo pic7.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Sprinter_Ambulance_in_Malmo_pic7.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Sweden","city":""},
{"id":"ems-12103745","name":"Aosta Ambulance","model":"Volkswagen T5","author":"Tenam2","title":"Ambulance Aoste.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Aoste.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Italy","city":""},
{"id":"ems-44736391","name":"Care Ambulance","model":"Ford E-Series","author":"Epolk at English Wikipedia","title":"Care ambulance 165.jpg","source":"https://commons.wikimedia.org/wiki/File:Care_ambulance_165.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United States","city":"California"},
{"id":"ems-48220423","name":"East of England Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Dickelbers","title":"Ambulance in the UK 03.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_the_UK_03.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-108232373","name":"Cleveland EMS","model":"Freightliner M2","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Cleveland EMS Freightliner Ambulance (32380368423).jpg","source":"https://commons.wikimedia.org/wiki/File:Cleveland_EMS_Freightliner_Ambulance_(32380368423).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-4461288","name":"South Central Ambulance Service","model":"","author":"Carlesmari","title":"Emergency Ambulance Southampton England 2008.JPG","source":"https://commons.wikimedia.org/wiki/File:Emergency_Ambulance_Southampton_England_2008.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United Kingdom","city":"England"},
{"id":"ems-76643173","name":"Canary Islands Ambulance","model":"","author":"Dickelbers","title":"Ambulance on canary islands 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_on_canary_islands_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-18279935","name":"Brașov Ambulance","model":"Ford Transit","author":"Rarpet","title":"Ford Transit ambulance in Brașov Romania.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Transit_ambulance_in_Bra%C8%99ov_Romania.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Romania","city":""},
{"id":"ems-170128242","name":"St John Ambulance","model":"Renault Master","author":"Alanpbarry","title":"SJ65, a Renault Master ambulance, on duty at Fitzgerald's Park in Cork..jpg","source":"https://commons.wikimedia.org/wiki/File:SJ65,_a_Renault_Master_ambulance,_on_duty_at_Fitzgerald%27s_Park_in_Cork..jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Ireland","city":""},
{"id":"ems-170736324","name":"Nottingham Ambulance","model":"","author":"Aethonatic","title":"Ambulance in Nottingham - 25 July 2025.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Nottingham_-_25_July_2025.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-57486704","name":"ER24","model":"Toyota Quantum","author":"Bob Adams from Amanzimtoti, South Africa","title":"ER24 Toyota Quantum private ambulance (16407243221).jpg","source":"https://commons.wikimedia.org/wiki/File:ER24_Toyota_Quantum_private_ambulance_(16407243221).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"South Africa","city":""},
{"id":"ems-139634695","name":"Scottish Ambulance Pair","model":"","author":"Ambulance Lineup by Billy McCrorie","title":"Ambulance Lineup - geograph.org.uk - 5624244.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Lineup_-_geograph.org.uk_-_5624244.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-69264312","name":"1967 Pontiac","model":"1967 Pontiac","author":"Greg Gjerdingen from Willmar, USA","title":"1967 Pontiac Ambulance (14754687759).jpg","source":"https://commons.wikimedia.org/wiki/File:1967_Pontiac_Ambulance_(14754687759).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-38831109","name":"1942 Chevrolet","model":"1942 Chevrolet","author":"sv1ambo","title":"1942 Chevrolet ambulance (5331189279).jpg","source":"https://commons.wikimedia.org/wiki/File:1942_Chevrolet_ambulance_(5331189279).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-28503000","name":"Kuoni","model":"Force Traveller","author":"Bahnfrend","title":"Force Traveller Kuoni ambulance, 2008.JPG","source":"https://commons.wikimedia.org/wiki/File:Force_Traveller_Kuoni_ambulance,_2008.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"India","city":""},
{"id":"ems-19639734","name":"MedStar Ambulance","model":"Ford E-Series","author":"Ffbri","title":"Medstar Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Medstar_Ambulance.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"California"},
{"id":"ems-56940538","name":"AIIMS Bhopal","model":"","author":"Suyash Dwivedi","title":"AIIMS Bhopal Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:AIIMS_Bhopal_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-17561900","name":"Dlouhy Ambulance","model":"Opel Movano A","author":"ernstl from Graz, Austria","title":"Dlouhy Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Dlouhy_Ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Austria","city":""},
{"id":"ems-84166611","name":"Clare Civil Defence","model":"","author":"Makopotato2412","title":"Clare CD Ambulances Visit of Pope.jpg","source":"https://commons.wikimedia.org/wiki/File:Clare_CD_Ambulances_Visit_of_Pope.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Ireland","city":""},
{"id":"ems-5125149","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Masi27185","title":"Romanian Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Romanian_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Romanian_Ambulance.jpg#Licensing","country":"Romania","city":""},
{"id":"ems-7444889","name":"Jyväskylä Ambulance","model":"Mercedes-Benz Sprinter","author":"Antti Leppänen","title":"Ambulance in Jyväskylä2.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Jyv%C3%A4skyl%C3%A42.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":""},
{"id":"ems-134032740","name":"Falck A110","model":"Ford E-Series","author":"Mangocove","title":"Falck American Ambulance New England A110.jpg","source":"https://commons.wikimedia.org/wiki/File:Falck_American_Ambulance_New_England_A110.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-21324449","name":"INEM Santa Comba Dão","model":"Volkswagen Crafter","author":"AlfvanBeem","title":"INEM ambulance of the fire department of Santa Comba Dao, Portugal pic.JPG","source":"https://commons.wikimedia.org/wiki/File:INEM_ambulance_of_the_fire_department_of_Santa_Comba_Dao,_Portugal_pic.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-113619977","name":"Patterson District Ambulance","model":"","author":"Rafaelmanman","title":"Patterson District Ambulance at Westley Rest Area.jpg","source":"https://commons.wikimedia.org/wiki/File:Patterson_District_Ambulance_at_Westley_Rest_Area.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-4762414","name":"Kielce Ambulance","model":"Mercedes-Benz Sprinter","author":"Pibwl","title":"Mercedes ambulance PICT0112.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_ambulance_PICT0112.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-162060292","name":"India Ambulance","model":"","author":"Oleg Yunakov","title":"Ambulance in India.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_India.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-114810031","name":"British Red Cross","model":"","author":"Ambulance vehicles at Admiralty Arch by Thomas Nugent","title":"Ambulance vehicles at Admiralty Arch - geograph.org.uk - 3154449.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_vehicles_at_Admiralty_Arch_-_geograph.org.uk_-_3154449.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-58159662","name":"Rural-Metro","model":"Ford E-Series","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Rural-Metro Ambulance Paramedic 1176 (24231167286).jpg","source":"https://commons.wikimedia.org/wiki/File:Rural-Metro_Ambulance_Paramedic_1176_(24231167286).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"California"},
{"id":"ems-193713183","name":"London Ambulance Service","model":"Ford Transit","author":"Arem Seven","title":"Ford Ambulance - Hammersmith.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Ambulance_-_Hammersmith.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"ems-33304718","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Gunnar Creutz","title":"Ambulans Mercedes Benz Sprinter 2013 - 2340.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_Mercedes_Benz_Sprinter_2013_-_2340.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Sweden","city":""},
{"id":"ems-52376017","name":"Ford Transit","model":"Ford Transit","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS FORD TRANSIT.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_FORD_TRANSIT.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-115662256","name":"AMR Safety 87870","model":"Ford Transit","author":"TaurusEmerald","title":"AMR Safety Ford Transit Auto Club Speedway 2022.jpg","source":"https://commons.wikimedia.org/wiki/File:AMR_Safety_Ford_Transit_Auto_Club_Speedway_2022.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-80253214","name":"SCDF","model":"Mercedes-Benz Sprinter","author":"Jnzl's Photos","title":"SCDF MB Sprinter 2006 ambulance responding.jpg","source":"https://commons.wikimedia.org/wiki/File:SCDF_MB_Sprinter_2006_ambulance_responding.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Singapore","city":""},
{"id":"ems-151859770","name":"NewYork-Presbyterian 896","model":"","author":"Kidfly182","title":"New York Presbyterian Hospital Ambulance 001.jpg","source":"https://commons.wikimedia.org/wiki/File:New_York_Presbyterian_Hospital_Ambulance_001.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-88888198","name":"Cleveland Heights Fire Department","model":"International DuraStar","author":"Tim Evanson","title":"Ambulance answering call 02 - Cleveland Heights Fire Department - 28524019944.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_answering_call_02_-_Cleveland_Heights_Fire_Department_-_28524019944.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-155867944","name":"North Shore University Hospital","model":"","author":"Kidfly182","title":"North Shore University Hospital Ambulance 19120.jpg","source":"https://commons.wikimedia.org/wiki/File:North_Shore_University_Hospital_Ambulance_19120.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-25070738","name":"National Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Heggyhomolit","title":"Hsesprinter.JPG","source":"https://commons.wikimedia.org/wiki/File:Hsesprinter.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Ireland","city":""},
{"id":"ems-93516245","name":"London Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Owain Isaac","title":"London Ambulance Service Mercedes-Benz Sprinter LX64 BZT.jpg","source":"https://commons.wikimedia.org/wiki/File:London_Ambulance_Service_Mercedes-Benz_Sprinter_LX64_BZT.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"ems-16056077","name":"Columbia University EMS","model":"Chevrolet Express","author":"Kevin.B","title":"Columbia University EMS Ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Columbia_University_EMS_Ambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-201111597","name":"Dodge Ram","model":"Dodge Ram","author":"Chris Woodrich","title":"Dodge Ram ambulance, EMS Museum, Heritage Village, Kingsville, Ontario, 2026-10-04.jpg","source":"https://commons.wikimedia.org/wiki/File:Dodge_Ram_ambulance,_EMS_Museum,_Heritage_Village,_Kingsville,_Ontario,_2026-10-04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Canada","city":"Ontario"},
{"id":"ems-20158157","name":"Dutch Ambulance","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"MERCEDES-BENZ 903.6KA 316 CDI AMBULANCE p2.JPG","source":"https://commons.wikimedia.org/wiki/File:MERCEDES-BENZ_903.6KA_316_CDI_AMBULANCE_p2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-9516502","name":"Classic Fiat Ducato","model":"Fiat Ducato","author":"Corvettec6r","title":"Classic Fiat Ducato Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Classic_Fiat_Ducato_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Classic_Fiat_Ducato_Ambulance.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-80273303","name":"Hatzolah","model":"Ford E-Series","author":"Ajay Suresh from New York, NY, USA","title":"Hatzolah Ambulances (48236940816).jpg","source":"https://commons.wikimedia.org/wiki/File:Hatzolah_Ambulances_(48236940816).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-151548700","name":"London Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Colin McLaughlin","title":"Ambulance rushing Fulham.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_rushing_Fulham.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"London"},
{"id":"ems-135379092","name":"LifeWest Ambulance","model":"Ford F-550","author":"TaurusEmerald","title":"Ford F-550 LifeWest Ambulance Sonoma 2023.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_F-550_LifeWest_Ambulance_Sonoma_2023.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-31509736","name":"Croce Verde","model":"Volkswagen T5","author":"Piergiuliano Chesi","title":"Fossola SVS Croce Verde ambulance BY 972 LG 03.JPG","source":"https://commons.wikimedia.org/wiki/File:Fossola_SVS_Croce_Verde_ambulance_BY_972_LG_03.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-61559978","name":"London Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Slinkierbus268","title":"LAS Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:LAS_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"ems-182992339","name":"Jagannath Gupta Hospital","model":"","author":"Salil Kumar Mukherjee","title":"Jagannath Gupta Institute of Medical Sciences and Hospital Ambulance Service.jpg","source":"https://commons.wikimedia.org/wiki/File:Jagannath_Gupta_Institute_of_Medical_Sciences_and_Hospital_Ambulance_Service.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-135064608","name":"San Bernardino County Fire","model":"Ford F-Series Super Duty","author":"Leon13639","title":"San Bernardino County Fire Department Medic Ambulance 91.jpg","source":"https://commons.wikimedia.org/wiki/File:San_Bernardino_County_Fire_Department_Medic_Ambulance_91.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"California"},
{"id":"ems-149294158","name":"Mitsubishi","model":"Mitsubishi L300","author":"Ethan Llamas","title":"2022 Mitsubishi L300 2.2 FB ambulance, 06-08-2024.jpg","source":"https://commons.wikimedia.org/wiki/File:2022_Mitsubishi_L300_2.2_FB_ambulance,_06-08-2024.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-80254156","name":"South Korean Red Cross","model":"","author":"MPD01605","title":"Ambulance of South Korea Red Cross responding.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_of_South_Korea_Red_Cross_responding.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"South Korea","city":""},
{"id":"ems-9512811","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"neiljohnuk from East a bit., ENGLAND!","title":"Ambulance with wig-wag.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_with_wig-wag.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-43145507","name":"Suur-Karja Ambulance","model":"Mercedes-Benz Sprinter","author":"Dmitry G","title":"Ambulance in Suur-Karja street.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Suur-Karja_street.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Suur-Karja_street.JPG#Licensing","country":"Estonia","city":""},
{"id":"ems-135416314","name":"NYU Langone 1954","model":"","author":"D. Benjamin Miller","title":"NYU Langone ambulance, July 31, 2023.jpg","source":"https://commons.wikimedia.org/wiki/File:NYU_Langone_ambulance,_July_31,_2023.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"New York City"},
{"id":"ems-16233312","name":"Hampi Land","model":"","author":"AgainErick","title":"Ambulance Peru Cusco Hampi Land Plaza de Armas.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Cusco_Hampi_Land_Plaza_de_Armas.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-69427145","name":"Romanian Red Cross","model":"","author":"Dickelbers","title":"Ambulance in Romania 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Romania_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Romania","city":""},
{"id":"ems-32423100","name":"Croce Verde","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Marina di Massa Croce Verde ambulance DW 871 GA 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Marina_di_Massa_Croce_Verde_ambulance_DW_871_GA_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-45831061","name":"South Africa Ambulance","model":"","author":"Dickelbers","title":"Ambulance in South Africa 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_South_Africa_02.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"South Africa","city":""},
{"id":"ems-178579238","name":"Mount Sinai EMS","model":"","author":"Chris Sampson","title":"Mount Sinai EMS ambulance in midtown Manhattan.jpg","source":"https://commons.wikimedia.org/wiki/File:Mount_Sinai_EMS_ambulance_in_midtown_Manhattan.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"New York City"},
{"id":"ems-31473404","name":"Misericordia San Francesco","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Massa Misericordia San Francesco ambulance BN 074 FM 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Massa_Misericordia_San_Francesco_ambulance_BN_074_FM_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-31836957","name":"SVS Livorno","model":"Volkswagen T5","author":"Piergiuliano Chesi","title":"Livorno SVS Pubblica Assistenza ambulance EN 359 DY 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Livorno_SVS_Pubblica_Assistenza_ambulance_EN_359_DY_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-5048211","name":"Kensington and Chelsea","model":"","author":"oyxman","title":"Ambulance Kensington and Chelsea.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Kensington_and_Chelsea.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"United Kingdom","city":"London"},
{"id":"ems-79568659","name":"Hyundai Ambulance","model":"Hyundai","author":"© VulcanSphere / Wikimedia Commons / CC BY 4.0","title":"Hyundai ambulance GIIAS 2017.JPG","source":"https://commons.wikimedia.org/wiki/File:Hyundai_ambulance_GIIAS_2017.JPG","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Indonesia","city":""},
{"id":"ems-88866271","name":"Cuyahoga Falls Fire","model":"Ford F-Series","author":"Raymond Wambsgans","title":"Cuyahoga Falls Fire Department -208 Ford Ambulance - 19615019373.jpg","source":"https://commons.wikimedia.org/wiki/File:Cuyahoga_Falls_Fire_Department_-208_Ford_Ambulance_-_19615019373.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-71603479","name":"Lafayette County Ambulance","model":"Ford E-Series","author":"SWArkHistory","title":"Lafayette County Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Lafayette_County_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-41040868","name":"Liivalaia Ambulance","model":"Mercedes-Benz Sprinter","author":"Dmitry G","title":"Ambulance in Liivalaia street.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Liivalaia_street.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Liivalaia_street.JPG#Licensing","country":"Estonia","city":""},
{"id":"ems-130436330","name":"Budapest Ambulance","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"Budapester Frühjahrsmesse, Mercedes-Benz Ambulance, 2023 Belváros-Lipótváros.jpg","source":"https://commons.wikimedia.org/wiki/File:Budapester_Fr%C3%BChjahrsmesse,_Mercedes-Benz_Ambulance,_2023_Belv%C3%A1ros-Lip%C3%B3tv%C3%A1ros.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Hungary","city":""},
{"id":"ems-6063148","name":"Emergencias Médicas Lima","model":"Ford Econoline","author":"AgainErick","title":"Ambulance Peru Lima Emergencias Medicas.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Lima_Emergencias_Medicas.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-6966781","name":"Midwood Ambulance","model":"Ford E-350","author":"Mister Falcon","title":"2005 Ford E-350 Midwood Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:2005_Ford_E-350_Midwood_Ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-8723700","name":"Volkswagen Transporter","model":"Volkswagen Transporter","author":"Dávid Štefan","title":"Volkswagen Transporter T5.JPG","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_Transporter_T5.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Slovakia","city":""},
{"id":"ems-31836820","name":"Croce Verde","model":"Volkswagen T4","author":"Piergiuliano Chesi","title":"Fossola SVS Croce Verde ambulance AS 356 GA 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Fossola_SVS_Croce_Verde_ambulance_AS_356_GA_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-31509767","name":"Croce Verde","model":"Volkswagen T5","author":"Piergiuliano Chesi","title":"Fossola SVS Croce Verde ambulance DD 286 LS 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Fossola_SVS_Croce_Verde_ambulance_DD_286_LS_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-2082955","name":"East of England Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Oxyman","title":"East of England emergency ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:East_of_England_emergency_ambulance.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"United Kingdom","city":"England"},
{"id":"ems-116492580","name":"Toyota HiAce","model":"Toyota HiAce","author":"Captainmorlypogi1959","title":"2015 Toyota Hiace Super Grandia Ambulance (1).jpg","source":"https://commons.wikimedia.org/wiki/File:2015_Toyota_Hiace_Super_Grandia_Ambulance_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-27854348","name":"Volkswagen T5","model":"Volkswagen T5","author":"MediaPhoto.Org","title":"Ambulance in Israel.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Israel.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Israel","city":""},
{"id":"ems-2881358","name":"Toyota HiLux","model":"Toyota HiLux","author":"AgainErick","title":"Ambulance Peru Yarinacocha.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Yarinacocha.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-52375586","name":"Fiat Ducato","model":"Fiat Ducato","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS FIAT DUCATO.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_FIAT_DUCATO.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-7786145","name":"Jyväskylä Ambulance","model":"Mercedes-Benz Sprinter","author":"Antti Leppänen","title":"Ambulance in Jyväskylä3.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Jyv%C3%A4skyl%C3%A43.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":""},
{"id":"ems-2348650","name":"Vilcas Huamán Ambulance","model":"Toyota HiLux","author":"I, AgainErick","title":"Ambulance Peru Vilcas Huamán.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Vilcas_Huam%C3%A1n.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Peru","city":""},
{"id":"ems-142052904","name":"Cruz Roja","model":"Mercedes-Benz Sprinter","author":"Emoraleschacon","title":"Ambulancias Sprinter.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancias_Sprinter.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Mexico","city":""},
{"id":"ems-27200315","name":"Ford Transit","model":"Ford Transit","author":"Dickelbers","title":"Turkey ambulance 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Turkey_ambulance_02.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Turkey","city":""},
{"id":"ems-205718345","name":"China Ambulance","model":"","author":"Dickelbers","title":"China ambulance 01.jpg","source":"https://commons.wikimedia.org/wiki/File:China_ambulance_01.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"China","city":""},
{"id":"ems-20160570","name":"Grupa Karkonoska","model":"Land Rover","author":"Alf van Beem","title":"Polish ambulance GOPB Grupa Karkonoska pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Polish_ambulance_GOPB_Grupa_Karkonoska_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Poland","city":""},
{"id":"ems-20158184","name":"Amsterdam Ambulance","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Ambulance at Amsterdam, AMC hospital.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_at_Amsterdam,_AMC_hospital.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-159102170","name":"Philippine Red Cross","model":"Ford Ranger","author":"Ethan Llamas","title":"Ford Ranger PJ XL PRC Ambulance - front.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Ranger_PJ_XL_PRC_Ambulance_-_front.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-32423366","name":"Croce Azzurra","model":"Volkswagen Transporter","author":"Piergiuliano Chesi","title":"Montignoso PA Croce Azzurra ambulance DR 052 TM 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Montignoso_PA_Croce_Azzurra_ambulance_DR_052_TM_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-34342180","name":"Halton Region EMS","model":"Ford E-Series","author":"William Mewes from Oakville Ontario, Canada","title":"Halton Region Ambulance (5050782613).jpg","source":"https://commons.wikimedia.org/wiki/File:Halton_Region_Ambulance_(5050782613).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Canada","city":"Ontario"},
{"id":"ems-50581420","name":"Amsterdam 13-108","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Ambulance unit 13-108 on the Haarlemmerdijk pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_unit_13-108_on_the_Haarlemmerdijk_pic1.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_unit_13-108_on_the_Haarlemmerdijk_pic1.JPG#Licensing","country":"Netherlands","city":""},
{"id":"ems-34576373","name":"Toyota HiAce","model":"Toyota HiAce","author":"order_242 from Chile","title":"Toyota Hiace 1989 (14026188075).jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_Hiace_1989_(14026188075).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Chile","city":""},
{"id":"ems-52433631","name":"Ford E-Series","model":"Ford E-Series","author":"Tobias Kleinlercher / Wikipedia","title":"Ambulance in San Francisco (TK).JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_San_Francisco_(TK).JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"San Francisco"},
{"id":"ems-26498522","name":"Galway Ambulance","model":"Fiat","author":"D464-Darren Hall","title":"Medical Ambulance Galway - Flickr - D464-Darren Hall.jpg","source":"https://commons.wikimedia.org/wiki/File:Medical_Ambulance_Galway_-_Flickr_-_D464-Darren_Hall.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Ireland","city":""},
{"id":"ems-195175791","name":"OMSZ","model":"Mercedes-Benz Sprinter","author":"Explicatory","title":"Ambulance, Mercedes Sprinter, Hungary OMSZ 2026-2.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance,_Mercedes_Sprinter,_Hungary_OMSZ_2026-2.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Hungary","city":""},
{"id":"ems-88866652","name":"Cleveland EMS","model":"International DuraStar","author":"Raymond Wambsgans","title":"Cleveland Ohio Emergency Medical Service international Ambulance - 14014697209.jpg","source":"https://commons.wikimedia.org/wiki/File:Cleveland_Ohio_Emergency_Medical_Service_international_Ambulance_-_14014697209.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-109988846","name":"CGDIS","model":"Mercedes-Benz Sprinter","author":"GilPe","title":"Luxembourg, ambulance CGDIS - CNIS (101).jpg","source":"https://commons.wikimedia.org/wiki/File:Luxembourg,_ambulance_CGDIS_-_CNIS_(101).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Luxembourg","city":""},
{"id":"ems-152314637","name":"NewYork-Presbyterian 1889","model":"","author":"Kidfly182","title":"New York Presbyterian Ambulance 1889.jpg","source":"https://commons.wikimedia.org/wiki/File:New_York_Presbyterian_Ambulance_1889.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-198010961","name":"DOH Ambulance","model":"","author":"Boypogikami132","title":"DOH Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:DOH_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-63214657","name":"Netherlands Ambulance","model":"","author":"Dickelbers","title":"Dutch ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Dutch_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Netherlands","city":""},
{"id":"ems-4240972","name":"South San Francisco Fire","model":"Ford E-350","author":"I, BrokenSphere","title":"SSFFD Ford E-350 rescue ambulance front.JPG","source":"https://commons.wikimedia.org/wiki/File:SSFFD_Ford_E-350_rescue_ambulance_front.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"California"},
{"id":"ems-20158128","name":"Haaglanden 15-114","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Ambulance Haaglanden unit 15-114, Mercedes at Delft, The Netherlands pic4.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Haaglanden_unit_15-114,_Mercedes_at_Delft,_The_Netherlands_pic4.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-71802153","name":"London Ambulance","model":"","author":"Tiia Monto","title":"Ambulance in London.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_London.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":"London"},
{"id":"ems-31923956","name":"PA Concordia","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Fosdinovo PA Concordia ambulance BT 759 JB 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Fosdinovo_PA_Concordia_ambulance_BT_759_JB_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-20158178","name":"Kennemerland","model":"Mercedes-Benz Vito","author":"Alf van Beem","title":"Mercedes Ambulance Kennemerland Coordinatie licence no. 13-HS-NV. 13-HS-NV.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_Kennemerland_Coordinatie_licence_no._13-HS-NV._13-HS-NV.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-28400184","name":"Red Cross","model":"Renault Master II","author":"Alf van Beem","title":"Renault 140 Croix Rouge at Paris.JPG","source":"https://commons.wikimedia.org/wiki/File:Renault_140_Croix_Rouge_at_Paris.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-31833186","name":"Kennemerland 12-184","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Ambulance Kennemerland, unit 12-184, foto6.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_Kennemerland,_unit_12-184,_foto6.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-57834317","name":"Bantay Ambulance","model":"Nissan","author":"Lawrence Ruiz","title":"Ambulance in Bantay, Ilocos Sur.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Bantay,_Ilocos_Sur.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-200094799","name":"Renault Master","model":"Renault Master","author":"SGLeafar","title":"2025 Renault Master Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:2025_Renault_Master_Ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Brazil","city":""},
{"id":"ems-133201893","name":"Mass General Brigham","model":"Ford E-Series","author":"Mangocove","title":"Mass General Brigham Ambulance A101.jpg","source":"https://commons.wikimedia.org/wiki/File:Mass_General_Brigham_Ambulance_A101.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-111639499","name":"Berlin Ambulance","model":"Mercedes-Benz Sprinter","author":"Andy Mabbett","title":"Ambulance with pulse graphic, Berlin - 2019-10- 24- Andy Mabbett.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_with_pulse_graphic,_Berlin_-_2019-10-_24-_Andy_Mabbett.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":"Berlin"},
{"id":"ems-28402102","name":"AMU La Roche","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Sprinter CDI Ambulance A.m.u. La Roche pic4.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Sprinter_CDI_Ambulance_A.m.u._La_Roche_pic4.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-39371784","name":"Florence Ambulance","model":"","author":"Dickelbers","title":"Ambulance in Florence.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Florence.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-150915543","name":"Lifeline 16-911","model":"Ford E-350","author":"Ethan Llamas","title":"Ford E-350 Lifeline 16-911 ALS Ambulance, front right, 07-28-2024.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_E-350_Lifeline_16-911_ALS_Ambulance,_front_right,_07-28-2024.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-128521590","name":"Toyota Ambulance","model":"Toyota","author":"Ypy31","title":"Toyota Ambulance FS55V.jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_Ambulance_FS55V.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Japan","city":""},
{"id":"ems-147550347","name":"Northshore Ambulance","model":"","author":"Salem State University Archives and Special Collec from Salem, Massachusetts","title":"Northshore Ambulance, 1989 (49534855637).jpg","source":"https://commons.wikimedia.org/wiki/File:Northshore_Ambulance,_1989_(49534855637).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Massachusetts"},
{"id":"ems-76590858","name":"Singapore Red Cross","model":"Toyota HiAce","author":"Bernhard Wintersperger","title":"Singapore Red Cross Toyota Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Singapore_Red_Cross_Toyota_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Singapore","city":""},
{"id":"ems-88866272","name":"Green Fire Department","model":"International DuraStar","author":"Raymond Wambsgans","title":"Green Fire Department Ambulance - 9179512160.jpg","source":"https://commons.wikimedia.org/wiki/File:Green_Fire_Department_Ambulance_-_9179512160.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-6063188","name":"Alerta Médica","model":"Peugeot Boxer","author":"AgainErick","title":"Ambulance Peru Lima Alerta Médica Unidad Clinica Movil.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Lima_Alerta_M%C3%A9dica_Unidad_Clinica_Movil.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-32026512","name":"Misericordia Antignano","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Livorno Misericordia Antignano ambulance EH 142 WZ 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Livorno_Misericordia_Antignano_ambulance_EH_142_WZ_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-192657226","name":"Eindhoven 22-102","model":"","author":"Sander Perquin","title":"Ambulance Eindhoven 22-102 (2016).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Eindhoven_22-102_(2016).jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Netherlands","city":""},
{"id":"ems-127254503","name":"Oxford Ambulance","model":"Renault Master III","author":"-wuppertaler","title":"ENG Oxford St Michaels Street 04.jpg","source":"https://commons.wikimedia.org/wiki/File:ENG_Oxford_St_Michaels_Street_04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-38828832","name":"1970 Ford","model":"1970 Ford","author":"sv1ambo","title":"1970 Ford ZD Fairlane Custom ambulance (14867146546).jpg","source":"https://commons.wikimedia.org/wiki/File:1970_Ford_ZD_Fairlane_Custom_ambulance_(14867146546).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-144442697","name":"Hato Hone St John","model":"","author":"Cloventt","title":"2022 Hato Hone St John New Zealand Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:2022_Hato_Hone_St_John_New_Zealand_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"New Zealand","city":""},
{"id":"ems-38837455","name":"1964 Studebaker","model":"1964 Studebaker","author":"sv1ambo","title":"1964 Studerbaker Cruiser ambulance (5353421146).jpg","source":"https://commons.wikimedia.org/wiki/File:1964_Studerbaker_Cruiser_ambulance_(5353421146).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-71587565","name":"Volkswagen T5","model":"Volkswagen T5","author":"Ties Salden","title":"Dutch Volkswagen ambulance 2016-12-27.jpg","source":"https://commons.wikimedia.org/wiki/File:Dutch_Volkswagen_ambulance_2016-12-27.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-2774417","name":"Ford E-Series","model":"Ford E-Series","author":"Eysteinn Guðni Guðnason","title":"Icelandic ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Icelandic_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Iceland","city":""},
{"id":"ems-178151246","name":"Ergo Ambulance","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"Ergo Ambulance Mercedes-Benz Sprinter, Pozsonyi Piknik, 2025 Újlipótváros.jpg","source":"https://commons.wikimedia.org/wiki/File:Ergo_Ambulance_Mercedes-Benz_Sprinter,_Pozsonyi_Piknik,_2025_%C3%9Ajlip%C3%B3tv%C3%A1ros.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-192306418","name":"Ford Ambulance","model":"Ford","author":"Globetrotter19","title":"Besuchertag Budakeszistrasse 9-11, Rettungswagen, 2026 Szépilona.jpg","source":"https://commons.wikimedia.org/wiki/File:Besuchertag_Budakeszistrasse_9-11,_Rettungswagen,_2026_Sz%C3%A9pilona.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-132120343","name":"Delta Ambulanz","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"Busbetriebshof, Delta Ambulanz Mercedes-Benz Sprinter 313 BlueTEC, 2023 Kőbánya.jpg","source":"https://commons.wikimedia.org/wiki/File:Busbetriebshof,_Delta_Ambulanz_Mercedes-Benz_Sprinter_313_BlueTEC,_2023_K%C5%91b%C3%A1nya.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Hungary","city":""},
{"id":"ems-153229325","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Ethan Llamas","title":"2018 Mercedes-Benz Sprinter ambulance, front right.jpg","source":"https://commons.wikimedia.org/wiki/File:2018_Mercedes-Benz_Sprinter_ambulance,_front_right.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-25853524","name":"GMC Sierra","model":"GMC Sierra","author":"Greg Goebel from Loveland CO, USA","title":"GMC Sierra paramedic ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:GMC_Sierra_paramedic_ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Colorado"},
{"id":"ems-41893212","name":"Opel Movano","model":"Opel Movano","author":"Fiver, der Hellseher","title":"Seitenansicht eines Ambulanzwagen vom Typ Opel Movano B in Zadar (Kroatien) (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Seitenansicht_eines_Ambulanzwagen_vom_Typ_Opel_Movano_B_in_Zadar_(Kroatien)_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Croatia","city":""},
{"id":"ems-113066527","name":"MWAA Airport Ambulance","model":"","author":"Cornellrockey","title":"MWAA ambulance at IAD airport 2021.jpg","source":"https://commons.wikimedia.org/wiki/File:MWAA_ambulance_at_IAD_airport_2021.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Virginia"},
{"id":"ems-54328530","name":"Narayana Health","model":"Force Traveller","author":"Narenfox","title":"Ambulance used by Narayana Health Group, India.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_used_by_Narayana_Health_Group,_India.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-181741663","name":"Westampton Township EMS","model":"","author":"Famartin","title":"2026-01-12 14 30 24 Westampton Township Emergency Services ambulance along Burlington County Route 630 (Woodlane Road) in Westampton Township, Burlington County, New Jersey.jpg","source":"https://commons.wikimedia.org/wiki/File:2026-01-12_14_30_24_Westampton_Township_Emergency_Services_ambulance_along_Burlington_County_Route_630_(Woodlane_Road)_in_Westampton_Township,_Burlington_County,_New_Jersey.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New Jersey"},
{"id":"ems-62586432","name":"Petra Ambulance","model":"Mercedes-Benz Sprinter","author":"Kevin.B","title":"Mercedes-Benz Sprinter ambulance in Petra, 2017.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_ambulance_in_Petra,_2017.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Jordan","city":""},
{"id":"ems-46527670","name":"Midwood Ambulance","model":"Chevrolet Express","author":"Ajay Suresh from San Diego, CA, USA","title":"Starbucks and ambulance in NYC vc.jpg","source":"https://commons.wikimedia.org/wiki/File:Starbucks_and_ambulance_in_NYC_vc.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-31525359","name":"Croce Azzurra","model":"Renault Trafic","author":"Piergiuliano Chesi","title":"Montignoso PA Croce Azzurra ambulance DT 027 HJ 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Montignoso_PA_Croce_Azzurra_ambulance_DT_027_HJ_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-115192911","name":"Dutch 12-156","model":"Mercedes-Benz Sprinter","author":"Joost J. Bakker IJmuiden","title":"Dutch Mercedes Benz Sprinter Ambulance 12-156.jpg","source":"https://commons.wikimedia.org/wiki/File:Dutch_Mercedes_Benz_Sprinter_Ambulance_12-156.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Netherlands","city":""},
{"id":"ems-118516416","name":"KKM Ambulance","model":"Toyota HiAce","author":"Malsazej","title":"ToyotaHiaceKKM.jpg","source":"https://commons.wikimedia.org/wiki/File:ToyotaHiaceKKM.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Malaysia","city":""},
{"id":"ems-157472278","name":"NORCAL Ambulance","model":"","author":"Missvain","title":"NORCAL Ambulance - January 2024 - Sarah Stierch.jpg","source":"https://commons.wikimedia.org/wiki/File:NORCAL_Ambulance_-_January_2024_-_Sarah_Stierch.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"California"},
{"id":"ems-28402705","name":"Hoofddorp TIGIS","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes TIGIS ambulance, Hoofddorp 2011 foto-1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_TIGIS_ambulance,_Hoofddorp_2011_foto-1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-203165028","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"Kistenwagenrennen, Mercedes Benz Rettungswagen, 2026 Tabán.jpg","source":"https://commons.wikimedia.org/wiki/File:Kistenwagenrennen,_Mercedes_Benz_Rettungswagen,_2026_Tab%C3%A1n.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-7705119","name":"Raków Ambulance","model":"Fiat Doblo","author":"Pibwl","title":"Rakow ambulance P1000631.jpg","source":"https://commons.wikimedia.org/wiki/File:Rakow_ambulance_P1000631.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-118459331","name":"AmeriCare Ambulance","model":"","author":"Cayambe","title":"Santa Monica Pier 04 – Americare ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Santa_Monica_Pier_04_%E2%80%93_Americare_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-151402916","name":"St John Ambulance","model":"Toyota HiAce","author":"Philip Mallis","title":"St John Ambulance Malaysia in Melaka.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_Malaysia_in_Melaka.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Malaysia","city":""},
{"id":"ems-189608746","name":"1949 Buick","model":"1949 Buick Roadmaster","author":"Erremm","title":"1949 Buick Roadmaster Ambulance front.jpg","source":"https://commons.wikimedia.org/wiki/File:1949_Buick_Roadmaster_Ambulance_front.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Pennsylvania"},
{"id":"ems-97535550","name":"Tirupati Ambulance","model":"","author":"Nandatoopalli","title":"Close profile of tirupati ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Close_profile_of_tirupati_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-24108474","name":"Northwest EMS","model":"Freightliner Sprinter","author":"Jennifer Cepek","title":"Northwest EMS Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Northwest_EMS_Ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Pennsylvania"},
{"id":"ems-48366797","name":"Kennemerland 12-185","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Ambulance Kennemerland unit 12-185 pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Kennemerland_unit_12-185_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-178065942","name":"Renault Master III","model":"Renault Master III","author":"Globetrotter19","title":"Bartók-Festival, Renault Rettungswagen, 2025 Újbuda.jpg","source":"https://commons.wikimedia.org/wiki/File:Bart%C3%B3k-Festival,_Renault_Rettungswagen,_2025_%C3%9Ajbuda.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-38128618","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"order_242 from Chile","title":"Mercedes Benz Sprinter 315 CDi 2013 (16257309301).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Sprinter_315_CDi_2013_(16257309301).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Chile","city":""},
{"id":"ems-178578630","name":"Mount Sinai","model":"Ford E-Series","author":"Jason Lawrence","title":"Mount Sinai EMS Ford E-Series.jpg","source":"https://commons.wikimedia.org/wiki/File:Mount_Sinai_EMS_Ford_E-Series.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-32423283","name":"Croce Azzurra","model":"","author":"Piergiuliano Chesi","title":"Montignoso PA Croce Azzurra ambulance DM 228 GM 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Montignoso_PA_Croce_Azzurra_ambulance_DM_228_GM_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-59008889","name":"West Palm Beach Ambulance","model":"International DuraStar","author":"Hillelfrei","title":"West Palm Beach Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:West_Palm_Beach_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Florida"},
{"id":"ems-74920671","name":"Boston EMS A16","model":"GMC Topkick","author":"christopdesoto","title":"Boston EMS Ambulance A16.jpg","source":"https://commons.wikimedia.org/wiki/File:Boston_EMS_Ambulance_A16.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Massachusetts"},
{"id":"ems-31417099","name":"SVS Livorno","model":"","author":"Piergiuliano Chesi","title":"Livorno SVS Pubblica Assistenza ambulance DP 750 LS 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Livorno_SVS_Pubblica_Assistenza_ambulance_DP_750_LS_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-133989443","name":"Coastal Ambulance","model":"Ram ProMaster","author":"Mangocove","title":"Coastal Ambulance Ram ProMaster A-44.jpg","source":"https://commons.wikimedia.org/wiki/File:Coastal_Ambulance_Ram_ProMaster_A-44.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-100818625","name":"Fairfax County Fire & Rescue","model":"International DuraStar","author":"Famartin","title":"2021-03-02 17 12 15 Fairfax County Fire and Rescue Department ambulance along Apple Barrel Court in the Franklin Farm section of Oak Hill, Fairfax County, Virginia.jpg","source":"https://commons.wikimedia.org/wiki/File:2021-03-02_17_12_15_Fairfax_County_Fire_and_Rescue_Department_ambulance_along_Apple_Barrel_Court_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Virginia"},
{"id":"ems-58853655","name":"Albania Ambulance","model":"","author":"Dickelbers","title":"Albania ambulance 04.jpg","source":"https://commons.wikimedia.org/wiki/File:Albania_ambulance_04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Albania","city":""},
{"id":"ems-28402047","name":"Mercedes-Benz Ambulance","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes 210D ambulance p3.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_210D_ambulance_p3.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-20158143","name":"Kennemerland 12-803","model":"Mercedes-Benz Vito","author":"Alf van Beem","title":"Ambulance Kennemerland Coordinatie, Mercedes, Unit 12-803 pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Kennemerland_Coordinatie,_Mercedes,_Unit_12-803_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-154246147","name":"Durham Region EMS","model":"","author":"Can Pac Swire from Toronto, Canada","title":"Durham Region EMS Ambulance (3000278503).jpg","source":"https://commons.wikimedia.org/wiki/File:Durham_Region_EMS_Ambulance_(3000278503).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Canada","city":"Ontario"},
{"id":"ems-58853788","name":"Montenegro Ambulance","model":"","author":"Dickelbers","title":"Ambulance in Montenegro 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Montenegro_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Montenegro","city":""},
{"id":"ems-154914633","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"29. Internationales Buchfestival, Mercedes-Benz Rettungswagen, 2024 Budapest.jpg","source":"https://commons.wikimedia.org/wiki/File:29._Internationales_Buchfestival,_Mercedes-Benz_Rettungswagen,_2024_Budapest.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-51348586","name":"SAMUR","model":"Mercedes-Benz Sprinter","author":"Tiia Monto","title":"SAMUR ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:SAMUR_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Spain","city":"Madrid"},
{"id":"ems-202905933","name":"SESCAM","model":"","author":"Anidae","title":"SESCAM ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:SESCAM_ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Spain","city":""},
{"id":"ems-58160515","name":"Rural Metro 21","model":"Chevrolet Express","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Rural Metro Paramedic Ambulance 21 (19664006642).jpg","source":"https://commons.wikimedia.org/wiki/File:Rural_Metro_Paramedic_Ambulance_21_(19664006642).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"California"},
{"id":"ems-132489113","name":"Cataldo Ambulance","model":"Ford E-Series","author":"Mangocove","title":"Cataldo Ambulance Malden EMS.jpg","source":"https://commons.wikimedia.org/wiki/File:Cataldo_Ambulance_Malden_EMS.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-115192892","name":"Kennemerland 12-511","model":"Mercedes-Benz Sprinter","author":"Joost J. Bakker IJmuiden","title":"Kennemerland Mercedes Benz Sprinter Ambulance 12-511.jpg","source":"https://commons.wikimedia.org/wiki/File:Kennemerland_Mercedes_Benz_Sprinter_Ambulance_12-511.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Netherlands","city":""},
{"id":"ems-72058271","name":"Jakarta Health Service","model":"","author":"© VulcanSphere / Wikimedia Commons / CC BY 4.0","title":"Jakarta Health Service Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Jakarta_Health_Service_Ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Indonesia","city":""},
{"id":"ems-31525248","name":"Misericordia","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Livorno Misericordia ambulance CY 083 GX 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Livorno_Misericordia_ambulance_CY_083_GX_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-29905867","name":"Bedford Ambulance","model":"Bedford","author":"Teddy Birmingham","title":"Bedford CA Ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Bedford_CA_Ambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-3787348","name":"Croatia Ambulance","model":"","author":"Orlovic","title":"Ambulance of Croatia.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_of_Croatia.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Croatia","city":""},
{"id":"ems-28402058","name":"Rochefort Ambulance","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes 316 CDI Ambulance of Rochefort pic3.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_316_CDI_Ambulance_of_Rochefort_pic3.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-55214552","name":"Cruz Roja","model":"Mercedes-Benz Sprinter","author":"ProtoplasmaKid","title":"Cruz Roja Mexicana ambulance, Colonia Condesa.jpg","source":"https://commons.wikimedia.org/wiki/File:Cruz_Roja_Mexicana_ambulance,_Colonia_Condesa.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Mexico","city":""},
{"id":"ems-17543816","name":"Hatzola Trust","model":"Mercedes-Benz Sprinter","author":"Felix O","title":"Jewish Ambulances - Hatzola Trust, London N15. - Flickr - sludgegulper.jpg","source":"https://commons.wikimedia.org/wiki/File:Jewish_Ambulances_-_Hatzola_Trust,_London_N15._-_Flickr_-_sludgegulper.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"London"},
{"id":"ems-59349366","name":"An Viet EcoClinic","model":"","author":"Donald Trung","title":"An Viet EcoClinic ambulance 2017.jpg","source":"https://commons.wikimedia.org/wiki/File:An_Viet_EcoClinic_ambulance_2017.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Vietnam","city":""},
{"id":"ems-2881477","name":"Huaraz Ambulance","model":"","author":"AgainErick","title":"Ambulance Peru Huaraz.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Huaraz.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-47354899","name":"1965 Ford","model":"1965 Ford","author":"Jeremy from Sydney, Australia","title":"1965 Ford Galaxie Ambulance (25495478146).jpg","source":"https://commons.wikimedia.org/wiki/File:1965_Ford_Galaxie_Ambulance_(25495478146).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-107315510","name":"Fiat Ducato","model":"Fiat Ducato","author":"Waynen931","title":"Fiat Ducato ambulance in Great Britain.jpg","source":"https://commons.wikimedia.org/wiki/File:Fiat_Ducato_ambulance_in_Great_Britain.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-88866646","name":"Westwood Ambulance","model":"International DuraStar","author":"christopdesoto","title":"Westwood, MA ambulance - 7005269080.jpg","source":"https://commons.wikimedia.org/wiki/File:Westwood,_MA_ambulance_-_7005269080.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Massachusetts"},
{"id":"ems-173868973","name":"Bemidji Ambulance","model":"","author":"Myotus","title":"Bemidji Ambulance Service, Bemdiji, Minnesota.jpg","source":"https://commons.wikimedia.org/wiki/File:Bemidji_Ambulance_Service,_Bemdiji,_Minnesota.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"Minnesota"},
{"id":"ems-88887950","name":"Fairfax County Fire & Rescue","model":"Freightliner M2","author":"Elvert Barnes","title":"Fairfax County Fire and Rescue ambulance - 15110996615.jpg","source":"https://commons.wikimedia.org/wiki/File:Fairfax_County_Fire_and_Rescue_ambulance_-_15110996615.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Virginia"},
{"id":"ems-81807725","name":"Ornge Critical Care","model":"Chevrolet Express","author":"PvOberstein","title":"Ornge Critical Care Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Ornge_Critical_Care_Ambulance.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Canada","city":"Toronto"},
{"id":"ems-134614162","name":"Philippines Ambulance","model":"","author":"E911a","title":"Blue and white ambulances (2022-07-17) E911a 03.jpg","source":"https://commons.wikimedia.org/wiki/File:Blue_and_white_ambulances_(2022-07-17)_E911a_03.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-69427294","name":"Romania Ambulance","model":"","author":"Dickelbers","title":"Ambulance in Romania 05.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Romania_05.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Romania","city":""},
{"id":"ems-1014409","name":"Los Angeles Fire Department","model":"Ford E-Series","author":"Coolcaesar at the English-language Wikipedia","title":"LAFD ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:LAFD_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"California"},
{"id":"ems-193299215","name":"Indonesia Ambulance","model":"","author":"Dickelbers","title":"Indonesische ambulance 04.jpg","source":"https://commons.wikimedia.org/wiki/File:Indonesische_ambulance_04.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Indonesia","city":""},
{"id":"ems-20694896","name":"Fiat Ambulance","model":"Fiat","author":"Arnaud Lambert","title":"Ambulance Fiat à Paris.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Fiat_%C3%A0_Paris.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-2436679","name":"Polonez Ambulance","model":"","author":"I, Łukasz Westwalewicz","title":"Polonez ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Polonez_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Poland","city":""},
{"id":"ems-192791331","name":"AirLife EMS","model":"Ford E-Series","author":"Xnatedawgx","title":"HCA HealthONE AirLife EMS ambulance at Swedish 2026-05-22.jpg","source":"https://commons.wikimedia.org/wiki/File:HCA_HealthONE_AirLife_EMS_ambulance_at_Swedish_2026-05-22.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Colorado"},
{"id":"ems-131064181","name":"Zone Hainaut-Est","model":"Mercedes-Benz Sprinter","author":"Naunau911","title":"Ambulance Zone Hainaut-Est.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Zone_Hainaut-Est.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-87598629","name":"Croce Bianca","model":"Fiat Ducato","author":"Capricornis crispus","title":"Fiat Ducato 3° serie Ambulanza Croce Bianca - Noli.jpg","source":"https://commons.wikimedia.org/wiki/File:Fiat_Ducato_3%C2%B0_serie_Ambulanza_Croce_Bianca_-_Noli.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-1809659","name":"Scania","model":"1919 Scania-Vabis III","author":"Lars-Göran Lindgren Sweden","title":"Scania-Vabis III Ambulance 1919.jpg","source":"https://commons.wikimedia.org/wiki/File:Scania-Vabis_III_Ambulance_1919.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Sweden","city":""},
{"id":"ems-186704633","name":"OMSZ","model":"Mercedes-Benz Sprinter","author":"Fmvh","title":"Mercedes-Benz Sprinter III (2018) - OMSZ ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_III_(2018)_-_OMSZ_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-2881423","name":"Huánuco PNP","model":"Ford Econoline","author":"AgainErick","title":"Ambulance Peru Huánuco PNP.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Hu%C3%A1nuco_PNP.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-17561925","name":"WAS Ambulance","model":"Volkswagen Crafter","author":"ernstl from Graz, Austria","title":"WAS ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:WAS_ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Austria","city":""},
{"id":"ems-183689530","name":"Dnipro Ambulance","model":"Volkswagen T5","author":"Alex Blokha","title":"Czech help to Ukraine. Ambulance in Dnipro.jpg","source":"https://commons.wikimedia.org/wiki/File:Czech_help_to_Ukraine._Ambulance_in_Dnipro.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Ukraine","city":""},
{"id":"ems-16233099","name":"Miraflores Ambulance","model":"Peugeot Boxer","author":"AgainErick","title":"Peru Ambulance Lima Municipalidad Miraflores Av. Gral. Suarez.jpg","source":"https://commons.wikimedia.org/wiki/File:Peru_Ambulance_Lima_Municipalidad_Miraflores_Av._Gral._Suarez.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-133792938","name":"Świnoujście Ambulance","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Świnoujście - Mercedes-Benz Sprinter II ambulans - ZS 4280W - 30.06.2023 12-00-00.jpg","source":"https://commons.wikimedia.org/wiki/File:%C5%9Awinouj%C5%9Bcie_-_Mercedes-Benz_Sprinter_II_ambulans_-_ZS_4280W_-_30.06.2023_12-00-00.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-48336605","name":"Salzburg Ambulance","model":"Volkswagen T5","author":"Eweht","title":"Salzburg - Münchner Bundesstraße - Rettungswagen.jpg","source":"https://commons.wikimedia.org/wiki/File:Salzburg_-_M%C3%BCnchner_Bundesstra%C3%9Fe_-_Rettungswagen.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Austria","city":""},
{"id":"ems-127169500","name":"FDNY 441","model":"","author":"Kidfly182","title":"FDNY Ambulance 441.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_441.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-4224729","name":"Fiat Ducato","model":"Fiat Ducato","author":"Luigi Chiesa","title":"Ambulanza FIAT Ducato.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_FIAT_Ducato.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Italy","city":""},
{"id":"ems-20158324","name":"Transport Sanitari 257","model":"Ford Transit","author":"AlfvanBeem","title":"Ford Ambulancia Transport Sanitari Catelanya car 257.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_Ambulancia_Transport_Sanitari_Catelanya_car_257.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-138433743","name":"Bibione Ambulance","model":"","author":"Lukas Raich","title":"Ambulance Bibione.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Bibione.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-68757862","name":"East Anglian Ambulance","model":"","author":"Tropical1979","title":"Early 2000 East Anglian Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Early_2000_East_Anglian_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-80613856","name":"Riga Ambulance","model":"Mercedes-Benz Sprinter","author":"Tohaomg","title":"Mercedes-Benz Sprinter ambulance in Riga.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_ambulance_in_Riga.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Latvia","city":""},
{"id":"ems-16056438","name":"FDNY","model":"Ford F-450","author":"Kevin.B","title":"FDNY Ford F-450.JPG","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ford_F-450.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-135706995","name":"PGFD Ambulance","model":"","author":"Alpacaaviator","title":"PGFD Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:PGFD_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Pennsylvania"},
{"id":"ems-4240977","name":"St. Joseph’s Ambulance","model":"Ford E-350","author":"I, BrokenSphere","title":"St. Joseph's Ambulance Service Ford E-350 side.JPG","source":"https://commons.wikimedia.org/wiki/File:St._Joseph%27s_Ambulance_Service_Ford_E-350_side.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"California"},
{"id":"ems-28402064","name":"Brussels Ambulance","model":"Volkswagen","author":"Alf van Beem","title":"VW Ambulance in Bruxelles, Belgium.JPG","source":"https://commons.wikimedia.org/wiki/File:VW_Ambulance_in_Bruxelles,_Belgium.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-201111580","name":"1969 Ford Econoline","model":"1969 Ford Econoline","author":"Chris Woodrich","title":"1969 Ford Econoline Ambulance, EMS Museum, Heritage Village, Kingsville, Ontario, 2026-10-04.jpg","source":"https://commons.wikimedia.org/wiki/File:1969_Ford_Econoline_Ambulance,_EMS_Museum,_Heritage_Village,_Kingsville,_Ontario,_2026-10-04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Canada","city":"Ontario"},
{"id":"ems-20158182","name":"Schiphol Ambulance","model":"Mercedes-Benz Vito","author":"Alf van Beem","title":"Mercedes Ambulance Schiphol.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_Schiphol.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-130697948","name":"London Ambulance Service","model":"Morris","author":"View of a Morris LD Wadham Stringer ambulance in Romford Market by Robert Lamb","title":"View of a Morris LD Wadham Stringer ambulance in Romford Market - geograph.org.uk - 4633411.jpg","source":"https://commons.wikimedia.org/wiki/File:View_of_a_Morris_LD_Wadham_Stringer_ambulance_in_Romford_Market_-_geograph.org.uk_-_4633411.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"London"},
{"id":"ems-151859434","name":"NewYork-Presbyterian","model":"","author":"Kidfly182","title":"New York Presbyterian Hospital Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:New_York_Presbyterian_Hospital_Ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-201599232","name":"American Medical Response","model":"Ford F-Series Super Duty","author":"VynedJ","title":"Ambulance at MSG 20261001.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_at_MSG_20261001.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-2881281","name":"Kiteni Ambulance","model":"Ford Ranger","author":"AgainErick","title":"Ambulance Peru Kiteni.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Kiteni.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-17792980","name":"Kolkata Police","model":"","author":"BengaliHindu","title":"Kolkata Police ambulance - Wikimedia Photowalk Kolkata 20111218 IMG 4595.jpg","source":"https://commons.wikimedia.org/?curid=17792980","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"India","city":""},
{"id":"ems-63813449","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"MichalPL","title":"Polish ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Polish_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-4149795","name":"Planvital Lima","model":"Ford E-Series","author":"AgainErick","title":"Ambulance Peru Lima Planvital.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Lima_Planvital.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-20158331","name":"Ambulancias Domingo","model":"Ford Transit","author":"AlfvanBeem","title":"Ford Transit Ambulancia Domingo licence 9673 FZR pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_Transit_Ambulancia_Domingo_licence_9673_FZR_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-137108044","name":"Pioneer Valley 214","model":"Ford E-Series","author":"Mangocove","title":"Pioneer Valley Ambulance 214.jpg","source":"https://commons.wikimedia.org/wiki/File:Pioneer_Valley_Ambulance_214.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-16242338","name":"CIMA Cusco","model":"","author":"AgainErick","title":"Ambulance Peru Cusco Cima Plaza de Armas.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Cusco_Cima_Plaza_de_Armas.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-3794194","name":"Zagreb Ambulance","model":"Citroën Jumper","author":"Suradnik13","title":"Ambulance in Zagreb.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Zagreb.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Croatia","city":""},
{"id":"ems-180441223","name":"Sofia 5942","model":"Citroën Jumper","author":"DemieK07","title":"Sofia Citroën Ambulance 5942 - 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Sofia_Citro%C3%ABn_Ambulance_5942_-_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Bulgaria","city":""},
{"id":"ems-143810651","name":"DC Fire & EMS 23","model":"International DuraStar","author":"Raymond Wambsgans","title":"Washington DC Fire Department Ambulance 23.jpg","source":"https://commons.wikimedia.org/wiki/File:Washington_DC_Fire_Department_Ambulance_23.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Washington, D.C."},
{"id":"ems-139942737","name":"Lentor Ambulance","model":"Toyota HiAce","author":"S5A-0043","title":"SIN Lentor Ambulance SKK9732Z 2023-11-01.jpg","source":"https://commons.wikimedia.org/wiki/File:SIN_Lentor_Ambulance_SKK9732Z_2023-11-01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-137108045","name":"Alert Ambulance A-96","model":"Ford Transit","author":"Mangocove","title":"Alert Ambulance Service A-96.jpg","source":"https://commons.wikimedia.org/wiki/File:Alert_Ambulance_Service_A-96.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-135354935","name":"Stewart’s Ambulance A-211","model":"Ford E-Series","author":"Mangocove","title":"Stewarts Ambulance of Maine A-211.jpg","source":"https://commons.wikimedia.org/wiki/File:Stewarts_Ambulance_of_Maine_A-211.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-148733934","name":"Euromed","model":"Ford Tourneo Custom","author":"Globetrotter19","title":"1. Mai, Euromed Ford Tourneo Custom, 2024 Stadtwäldchen.jpg","source":"https://commons.wikimedia.org/wiki/File:1._Mai,_Euromed_Ford_Tourneo_Custom,_2024_Stadtw%C3%A4ldchen.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-100076008","name":"British Columbia Ambulance Service","model":"Chevrolet Express","author":"Mitchell Smith","title":"British Columbia Ambulance Service BLS Ambulance 62858.jpg","source":"https://commons.wikimedia.org/wiki/File:British_Columbia_Ambulance_Service_BLS_Ambulance_62858.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Canada","city":"British Columbia"},
{"id":"ems-4197622","name":"Shangri-La Ambulance","model":"Toyota HiAce","author":"BrokenSphere","title":"Shangri-La ambulance side.JPG","source":"https://commons.wikimedia.org/wiki/File:Shangri-La_ambulance_side.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"China","city":""},
{"id":"ems-133200606","name":"Fallon A36","model":"Ford E-350","author":"Mangocove","title":"Fallon Ambulance A36.jpg","source":"https://commons.wikimedia.org/wiki/File:Fallon_Ambulance_A36.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-26798884","name":"Beetebuerg Ambulance","model":"Mercedes-Benz Sprinter","author":"Philippe Zwick - Masterphill at Luxembourgish Wikipedia","title":"Ambulanz - Mercedez-Benz Sprinter 2007 Beetebuerg.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanz_-_Mercedez-Benz_Sprinter_2007_Beetebuerg.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Luxembourg","city":""},
{"id":"ems-133201843","name":"Armstrong P17","model":"Ford E-Series","author":"Mangocove","title":"Armstrong Ambulance P17.jpg","source":"https://commons.wikimedia.org/wiki/File:Armstrong_Ambulance_P17.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-38715743","name":"Paris Ambulance","model":"","author":"Mic from Reading - Berkshire, United Kingdom","title":"Ambulance in Paris (8628131943).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Paris_(8628131943).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"France","city":""},
{"id":"ems-11292089","name":"Olomouc Ambulance","model":"Renault Trafic II","author":"Radim Holiš","title":"Sanitka Ambulance třída A Olomouc.JPG","source":"https://commons.wikimedia.org/wiki/File:Sanitka_Ambulance_t%C5%99%C3%ADda_A_Olomouc.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-39931236","name":"Airport Ambulance","model":"Ford F-250","author":"MMFE","title":"Ford F-250 ambulance d'aéroport 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_F-250_ambulance_d%27a%C3%A9roport_01.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Luxembourg","city":""},
{"id":"ems-119432536","name":"US Capitol Ambulance","model":"Ford F-Series Super Duty","author":"Alex Smith","title":"U.S. Capitol Ambulance G31-0181S.jpg","source":"https://commons.wikimedia.org/wiki/File:U.S._Capitol_Ambulance_G31-0181S.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"Washington, D.C."},
{"id":"ems-81766540","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Kevin.B","title":"Ambulance Luxembourg, Mercedes-Benz Sprinter, Shueberfouer 2019.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Luxembourg,_Mercedes-Benz_Sprinter,_Shueberfouer_2019.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Luxembourg","city":""},
{"id":"ems-24450656","name":"Škoda Tudor","model":"1948 Škoda 1101","author":"Pho Tel","title":"Škoda Tudor Ambulance, 1948.jpg","source":"https://commons.wikimedia.org/wiki/File:%C5%A0koda_Tudor_Ambulance,_1948.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Slovakia","city":""},
{"id":"ems-27200236","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"Dickelbers","title":"Cuba ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Cuba_ambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Cuba","city":""},
{"id":"ems-124363696","name":"SCDF","model":"Mercedes-Benz Sprinter","author":"Ominae","title":"Parked SCDF MB Sprinter Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Parked_SCDF_MB_Sprinter_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-16056389","name":"FDNY 007","model":"Ford F-Series Super Duty","author":"Kevin.B","title":"FDNY Ambulance Grand Central-2.JPG","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_Grand_Central-2.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-3624506","name":"Cajamarca PNP","model":"Ford Econoline","author":"AgainErick","title":"Ambulance Peru Cajamarca PNP.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Cajamarca_PNP.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-137108048","name":"Northern Light 2222","model":"Ford E-450","author":"Mangocove","title":"Northern Light Ambulance 2222.jpg","source":"https://commons.wikimedia.org/wiki/File:Northern_Light_Ambulance_2222.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-4149843","name":"EWS Lima","model":"Peugeot Boxer","author":"AgainErick","title":"Ambulance Peru Lima EWS.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Lima_EWS.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-26497998","name":"HSE Ambulance","model":"Mercedes-Benz Sprinter","author":"D464-Darren Hall","title":"HSE Ambulance Obama Cavalcade 07KE11475 - Flickr - D464-Darren Hall.jpg","source":"https://commons.wikimedia.org/wiki/File:HSE_Ambulance_Obama_Cavalcade_07KE11475_-_Flickr_-_D464-Darren_Hall.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Ireland","city":""},
{"id":"ems-160014182","name":"DC Fire & EMS","model":"","author":"Tony Webster","title":"District of Columbia Fire and EMS - Ambulance on Wisconsin Avenue - Washington DC.jpg","source":"https://commons.wikimedia.org/wiki/File:District_of_Columbia_Fire_and_EMS_-_Ambulance_on_Wisconsin_Avenue_-_Washington_DC.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Washington, D.C."},
{"id":"ems-135354933","name":"MedStar Ambulance","model":"Ford E-Series","author":"Mangocove","title":"MedStar Ambulance M-27.jpg","source":"https://commons.wikimedia.org/wiki/File:MedStar_Ambulance_M-27.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-9499865","name":"Bytča Ambulance","model":"Volkswagen Transporter","author":"Pudelek (Marcin Szala)","title":"Bytča ambulance - VW Transporter.JPG","source":"https://commons.wikimedia.org/wiki/File:Byt%C4%8Da_ambulance_-_VW_Transporter.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Slovakia","city":""},
{"id":"ems-123108684","name":"Slovakia Ambulance","model":"","author":"Dickelbers","title":"Slovakia ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Slovakia_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Slovakia","city":""},
{"id":"ems-95737755","name":"Ajdovščina Health Centre","model":"Volkswagen T6","author":"Mario123Mario123","title":"Ambulance Health Centre Ajdovščina.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Health_Centre_Ajdov%C5%A1%C4%8Dina.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Slovenia","city":""},
{"id":"ems-31589543","name":"White Cross","model":"Mercedes-Benz Sprinter","author":"TheFlyingDutchman","title":"White Cross Ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:White_Cross_Ambulance.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-11363849","name":"Falck","model":"Mercedes-Benz Sprinter","author":"Albertyanks - Albert Jankowski","title":"DNK Falck Ambulance Region Syddanmark.jpg","source":"https://commons.wikimedia.org/wiki/File:DNK_Falck_Ambulance_Region_Syddanmark.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:DNK_Falck_Ambulance_Region_Syddanmark.jpg#Licensing","country":"Denmark","city":""},
{"id":"ems-11647421","name":"ZZS South Moravia","model":"Mercedes-Benz Sprinter","author":"Radim Holiš","title":"Zdravotnická záchranná služba Jihomoravského kraje ambulance 3.JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Jihomoravsk%C3%A9ho_kraje_ambulance_3.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-32334438","name":"BC Ambulance Service","model":"Chevrolet Express","author":"Canuckle","title":"BC Ambulance at RCH.jpg","source":"https://commons.wikimedia.org/wiki/File:BC_Ambulance_at_RCH.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Canada","city":"British Columbia"},
{"id":"ems-42844631","name":"Záchranná služba","model":"Volkswagen T5","author":"Dickelbers","title":"Ambulance in the Czech Republic 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_the_Czech_Republic_01.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Czechia","city":""},
{"id":"ems-49381074","name":"Spanish Red Cross","model":"Mercedes-Benz Sprinter","author":"Vasconium","title":"Mercedes Benz Sprinter Spanish Red Cross ambulance, Irun, Spain. (17045693340).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Sprinter_Spanish_Red_Cross_ambulance,_Irun,_Spain._(17045693340).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Spain","city":""},
{"id":"ems-11603044","name":"ZZS Moravian-Silesian","model":"Volkswagen Transporter","author":"Radim Holiš","title":"Zdravotnická záchranná služba Moravskoslezského kraje - Volkswagen Transporter ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Moravskoslezsk%C3%A9ho_kraje_-_Volkswagen_Transporter_ambulance.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-117681560","name":"Cruz Roja","model":"Mercedes-Benz Sprinter","author":"Eittor","title":"Ambulancia Cruz Roja.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_Cruz_Roja.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-201802399","name":"South East Coast Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Elshad","title":"South East Coast Ambulance Service Mercedes-Benz Sprinter GX64 FVJ.jpg","source":"https://commons.wikimedia.org/wiki/File:South_East_Coast_Ambulance_Service_Mercedes-Benz_Sprinter_GX64_FVJ.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":""},
{"id":"ems-19185340","name":"Scottish Ambulance Service","model":"Peugeot Boxer","author":"Bankiesbhoy","title":"Scottish Ambulance Service New Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Scottish_Ambulance_Service_New_Ambulance.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"Scotland"},
{"id":"ems-43434876","name":"Johanniter","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Brühl - Mercedes-Benz Sprinter Die Johanniter Ambulanz NRW 8 4654.JPG","source":"https://commons.wikimedia.org/wiki/File:Br%C3%BChl_-_Mercedes-Benz_Sprinter_Die_Johanniter_Ambulanz_NRW_8_4654.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-19770300","name":"Belgian Red Cross","model":"Ford FK","author":"Alf van Beem","title":"Ford Koln 1954 Ambulance pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_Koln_1954_Ambulance_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-61582394","name":"Johanniter","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Mannheim - Feuerwehr - Mercedes-Benz Sprinter - Ambulance - Johanniter Unfall Hilfe - MA-DJ 8305 - 2017-04-01 16-17-52.jpg","source":"https://commons.wikimedia.org/wiki/File:Mannheim_-_Feuerwehr_-_Mercedes-Benz_Sprinter_-_Ambulance_-_Johanniter_Unfall_Hilfe_-_MA-DJ_8305_-_2017-04-01_16-17-52.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-2455649","name":"Red Cross","model":"Dodge Ram","author":"Luis Delgado","title":"Ambulancia01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia01.jpg","license":"CC BY-SA 2.5","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.5","country":"Costa Rica","city":""},
{"id":"ems-3069517","name":"Tokyo Fire Department","model":"Nissan Paramedic","author":"Ypy31","title":"Paramedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Paramedic.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Paramedic.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-27691991","name":"Falck","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes Falck ambulance, Århus.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Falck_ambulance,_%C3%85rhus.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Denmark","city":""},
{"id":"ems-11119858","name":"Turkish Red Crescent","model":"Ford","author":"Nosferatü","title":"Türk Kızılayı ambulansı.JPG","source":"https://commons.wikimedia.org/wiki/File:T%C3%BCrk_K%C4%B1z%C4%B1lay%C4%B1_ambulans%C4%B1.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:T%C3%BCrk_K%C4%B1z%C4%B1lay%C4%B1_ambulans%C4%B1.JPG#Licensing","country":"Turkey","city":""},
{"id":"ems-38913500","name":"South Western Ambulance Service","model":"Renault Master II","author":"Charlie from United Kingdom","title":"WA05 DYS South Western Ambulance Service NHS Renault (4703) Yeovil (8962828892).jpg","source":"https://commons.wikimedia.org/wiki/File:WA05_DYS_South_Western_Ambulance_Service_NHS_Renault_(4703)_Yeovil_(8962828892).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-3843669","name":"INEM","model":"Volkswagen Crafter","author":"Jsobral","title":"Ambulancia INEM2.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_INEM2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Portugal","city":""},
{"id":"ems-4415725","name":"Cruz Roja","model":"Ford Transit","author":"Constantin Groß","title":"Ambulancia de la Creu Roja (Cruz Roja).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_de_la_Creu_Roja_(Cruz_Roja).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Spain","city":""},
{"id":"ems-36745073","name":"South Central Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Editor5807","title":"South Central Ambulance Service HX55 KNE.JPG","source":"https://commons.wikimedia.org/wiki/File:South_Central_Ambulance_Service_HX55_KNE.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United Kingdom","city":"England"},
{"id":"ems-14585059","name":"SAMU de Paris","model":"Renault Master II","author":"Muffingg","title":"Ambulance in France.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_France.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-131883282","name":"British Red Cross","model":"Ford Transit","author":"kitmasterbloke","title":"B287XFL Ford Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:B287XFL_Ford_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-106366098","name":"LifeWest Ambulance","model":"Mercedes-Benz Sprinter","author":"TaurusEmerald","title":"Mercedes-Benz Sprinter LifeWest Ambulance Sonoma 2021.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_LifeWest_Ambulance_Sonoma_2021.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"California"},
{"id":"ems-59738070","name":"South Western Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Dickelbers","title":"South Western Ambulance Service.jpg","source":"https://commons.wikimedia.org/wiki/File:South_Western_Ambulance_Service.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-17673131","name":"Wellington Free 418","model":"Mercedes-Benz Sprinter","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance - 418 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_-_418_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-155816743","name":"North West Ambulance A155","model":"Fiat Ducato","author":"Hullian OneEleven","title":"North West Ambulance Service A155 - LA24 KLZ.jpg","source":"https://commons.wikimedia.org/wiki/File:North_West_Ambulance_Service_A155_-_LA24_KLZ.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-17672755","name":"Wellington Free 424","model":"Chevrolet Sierra","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance - 424 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_-_424_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-137636297","name":"South Central Ambulance Service","model":"Mercedes-Benz Sprinter","author":"J K THORNE","title":"South Central Ambulance Service Mercedes Sprinter specialist Ambulance HN65NFV NHS.jpg","source":"https://commons.wikimedia.org/wiki/File:South_Central_Ambulance_Service_Mercedes_Sprinter_specialist_Ambulance_HN65NFV_NHS.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-17672769","name":"Wellington Free A18","model":"Bedford CF","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance - A18 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_-_A18_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-17672809","name":"St John Ambulance","model":"International Harvester","author":"111 Emergency from New Zealand","title":"St John Ambulance - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-3221251","name":"London Ambulance Service","model":"LDV Convoy","author":"Oxyman","title":"London Ambulance on Hamilton Terrace.jpg","source":"https://commons.wikimedia.org/wiki/File:London_Ambulance_on_Hamilton_Terrace.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"United Kingdom","city":"London"},
{"id":"ems-5319004","name":"St John Ambulance","model":"Renault Trafic I","author":"Oxyman","title":"St John Ambulance Buckinghamshire.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_Buckinghamshire.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"United Kingdom","city":"England"},
{"id":"ems-9478795","name":"North West Ambulance Service","model":"Ford Transit","author":"Ingy The Wingy from Bury, Lancashire, Great Britain","title":"NWAS ambulance in Blackpool, UK - 20090417.jpg","source":"https://commons.wikimedia.org/wiki/File:NWAS_ambulance_in_Blackpool,_UK_-_20090417.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-17672851","name":"Wellington Free Ambulance","model":"Bedford CF","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Bedford - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Bedford_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-59963393","name":"Záchranná služba","model":"Volkswagen T5","author":"Czeva","title":"ČBu, hospital, ambulance (01).jpg","source":"https://commons.wikimedia.org/wiki/File:%C4%8CBu,_hospital,_ambulance_(01).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-129885885","name":"Novant Health","model":"Mercedes-Benz Sprinter","author":"DiscoA340","title":"Novant Health Ambulance in Wilmington, North Carolina.jpg","source":"https://commons.wikimedia.org/wiki/File:Novant_Health_Ambulance_in_Wilmington,_North_Carolina.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"North Carolina"},
{"id":"ems-16734858","name":"Záchranná služba","model":"Mercedes-Benz Sprinter","author":"Radim Holiš","title":"Mercedes-Benz Sprinter, ÚSZS MSK (01).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter,_%C3%9ASZS_MSK_(01).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-67473667","name":"ASB Berlin","model":"Mercedes-Benz Sprinter","author":"Mirko Riemer","title":"RTW ASB 5404 KrankenhausKöpenick.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_ASB_5404_KrankenhausK%C3%B6penick.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":"Berlin"},
{"id":"ems-87609089","name":"MSP 105","model":"Hyundai","author":"Ganímedes","title":"Ambulancia 105 MSP Uruguay.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_105_MSP_Uruguay.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Uruguay","city":""},
{"id":"ems-20448967","name":"Ardsley-Secor 50-B1","model":"Ford E-Series","author":"JFroim","title":"Ardsley-Secor Volunteer Ambulance Corps 50-B1.JPG","source":"https://commons.wikimedia.org/wiki/File:Ardsley-Secor_Volunteer_Ambulance_Corps_50-B1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"New York State"},
{"id":"ems-133983475","name":"New Vernon Volunteer Ambulance","model":"Ford E-Series","author":"Mangocove","title":"New Vernon Volunteer Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:New_Vernon_Volunteer_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New Jersey"},
{"id":"ems-21324891","name":"São João Porto","model":"Mercedes-Benz Sprinter","author":"AlfvanBeem","title":"Fiat Ambulancia S Joao at Porto, portugal pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Fiat_Ambulancia_S_Joao_at_Porto,_portugal_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-29723571","name":"Ambulance Victoria","model":"Mercedes-Benz","author":"Liamdavies","title":"Ambulance Victoria Mercedes (014) paramedic at St Kilda Junction, 2013.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Victoria_Mercedes_(014)_paramedic_at_St_Kilda_Junction,_2013.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Australia","city":""},
{"id":"ems-47168008","name":"Dallas Fire-Rescue","model":"Ford F-350","author":"Rafał Klisowski","title":"Ford F-350 - Dallas Fire Rescue - panoramio.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_F-350_-_Dallas_Fire_Rescue_-_panoramio.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"Texas"},
{"id":"ems-17673191","name":"Wellington Free 413","model":"Mercedes-Benz Sprinter","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance 413 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_413_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-8945361","name":"Misericordia","model":"Fiat Campagnola","author":"Corvettec6r","title":"Fiat Campagnola Ambulanza (Misericordia Avellino).jpg","source":"https://commons.wikimedia.org/wiki/File:Fiat_Campagnola_Ambulanza_(Misericordia_Avellino).jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Fiat_Campagnola_Ambulanza_(Misericordia_Avellino).jpg#Licensing","country":"Italy","city":""},
{"id":"ems-104135759","name":"Scottish Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Scottish Government","title":"4x4 ambulance (5332648385).jpg","source":"https://commons.wikimedia.org/wiki/File:4x4_ambulance_(5332648385).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-130888178","name":"Sogndal Ambulance","model":"Volkswagen Amarok","author":"Bjørn Erik Pedersen","title":"Ambulanse ved Sogndal helse- og omsorgssenter 202304.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanse_ved_Sogndal_helse-_og_omsorgssenter_202304.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Norway","city":""},
{"id":"ems-19334967","name":"Istanbul Ambulance","model":"Volkswagen Crafter","author":"Reise Reise","title":"Istanbul Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Istanbul_Ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Turkey","city":""},
{"id":"ems-179677372","name":"OMSZ","model":"Mercedes-Benz Sprinter","author":"Fmvh","title":"Mercedes-Benz Sprinter II (2014) - OMSZ.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_II_(2014)_-_OMSZ.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-183668660","name":"SCDF A115","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX1242J A115@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX1242J_A115@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-88067591","name":"Protection Civile de Paris","model":"Renault Master","author":"Kevin.B","title":"Ambulance protection civile de paris - Renault Master III.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_protection_civile_de_paris_-_Renault_Master_III.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-57486376","name":"Ambu 911","model":"Mercedes-Benz Vito","author":"Bob Adams from Amanzimtoti, South Africa","title":"Ambu 911 Mercedes Benz Vito private ambulance (16499969927).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambu_911_Mercedes_Benz_Vito_private_ambulance_(16499969927).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"South Africa","city":""},
{"id":"ems-157057505","name":"Ambulance Victoria","model":"Mercedes-Benz Sprinter","author":"Philip Mallis","title":"Ambulance Victoria Mercedes Benz Sprinter ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Victoria_Mercedes_Benz_Sprinter_ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Australia","city":""},
{"id":"ems-64761184","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"CeeGee","title":"AmbulanceMercedesBenz (2).jpg","source":"https://commons.wikimedia.org/wiki/File:AmbulanceMercedesBenz_(2).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Turkey","city":""},
{"id":"ems-21324903","name":"Porto Ambulance","model":"Mercedes-Benz","author":"AlfvanBeem","title":"Mercedes 213 CDI Ambulancia at Porto, Portugal pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_213_CDI_Ambulancia_at_Porto,_Portugal_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-11989560","name":"SAMUR","model":"","author":"Stanislav Kozlovskiy","title":"Ambulancia Madrid.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_Madrid.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Spain","city":"Madrid"},
{"id":"ems-156071199","name":"South East Coast Ambulance Service","model":"Mercedes-Benz Vito","author":"HJ Mitchell","title":"Emergency services day 2023 at Brooklands Museum 29.jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_services_day_2023_at_Brooklands_Museum_29.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United Kingdom","city":""},
{"id":"ems-83372446","name":"AHS 1725","model":"Chevrolet Express","author":"Kurt Bauschardt from Edmonton, Canada","title":"AHS Ambulance 1725 (5341727928).jpg","source":"https://commons.wikimedia.org/wiki/File:AHS_Ambulance_1725_(5341727928).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Canada","city":"Alberta"},
{"id":"ems-90691728","name":"Actopan Ambulance","model":"Ford E-Series","author":"RubeHM","title":"Ambulancia de Actopan, Hidalgo, México.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_de_Actopan,_Hidalgo,_M%C3%A9xico.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Mexico","city":""},
{"id":"ems-28396296","name":"Gricourt ASSU 7","model":"Renault Master II","author":"Alf van Beem","title":"Renault ambulance in Albert, France, Gricourt Assu 7, pc2.JPG","source":"https://commons.wikimedia.org/wiki/File:Renault_ambulance_in_Albert,_France,_Gricourt_Assu_7,_pc2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-23114435","name":"Monroe Ambulance","model":"Ford E-Series","author":"S. MacMillen","title":"Monroe Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Monroe_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Monroe_Ambulance.jpg#Licensing","country":"United States","city":"New York State"},
{"id":"ems-21324818","name":"Santa Comba Dão","model":"Volkswagen","author":"AlfvanBeem","title":"Volkswagen ambulance of the fire department of Santa Comba Dao, Portugal pic.JPG","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_ambulance_of_the_fire_department_of_Santa_Comba_Dao,_Portugal_pic.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-11582411","name":"ZZS Olomouc","model":"Volkswagen T5","author":"Radim Holiš","title":"Ambulance vehicle Zdravotnická záchranná služba Olomouckého kraje.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_vehicle_Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Olomouck%C3%A9ho_kraje.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-15489234","name":"Jelínek Laureta","model":"Škoda Felicia","author":"Martin Happy Zub","title":"Jelínek Laureta Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Jel%C3%ADnek_Laureta_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Jel%C3%ADnek_Laureta_Ambulance.jpg#Licensing","country":"Czechia","city":""},
{"id":"ems-128331926","name":"Sandefjord Red Cross","model":"","author":"Phillip Thomassen","title":"Beredskapsambulanse Sandefjord RKH.jpg","source":"https://commons.wikimedia.org/wiki/File:Beredskapsambulanse_Sandefjord_RKH.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Norway","city":""},
{"id":"ems-50682070","name":"Bandimere Speedway","model":"Ford E-Series","author":"Xnatedawgx","title":"Bandimere Speedway ambulance, HF2016.jpg","source":"https://commons.wikimedia.org/wiki/File:Bandimere_Speedway_ambulance,_HF2016.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Colorado"},
{"id":"ems-2639743","name":"Johanniter","model":"Ford Taunus Transit","author":"User:Mattes","title":"Ford FK 1000-Johanniter.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_FK_1000-Johanniter.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ford_FK_1000-Johanniter.JPG#Licensing","country":"Germany","city":""},
{"id":"ems-183642060","name":"Mercedes-Benz","model":"Mercedes-Benz MB 140","author":"Txemari. (Navarra). from Navarra, España","title":"Mercedes Benz MB 140 Ambulancia. (1991). (55076227231).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Benz_MB_140_Ambulancia._(1991)._(55076227231).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-21324816","name":"Santa Comba Dão","model":"Mercedes-Benz","author":"AlfvanBeem","title":"Mercedes ambulance of the fire department of Santa Comba Dao, Portugal pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_ambulance_of_the_fire_department_of_Santa_Comba_Dao,_Portugal_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-57749353","name":"Toronto Paramedic Services","model":"Chevrolet Express","author":"PvOberstein","title":"AmbulanceAtStJames.jpg","source":"https://commons.wikimedia.org/wiki/File:AmbulanceAtStJames.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Canada","city":"Toronto"},
{"id":"ems-27404721","name":"Instituto José Horwitz Barak","model":"Mercedes-Benz Sprinter","author":"Carliitaeliza","title":"Ambulancia Instituto Psiquiátrico Dr. José Horwitz Barak.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_Instituto_Psiqui%C3%A1trico_Dr._Jos%C3%A9_Horwitz_Barak.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Chile","city":""},
{"id":"ems-4537470","name":"Záchranná služba","model":"Volkswagen Transporter","author":"Michal Maňas","title":"Ambulance Volkswagen T5.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Volkswagen_T5.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Czechia","city":""},
{"id":"ems-27951050","name":"DC Fire & EMS 18","model":"Ford E-Series","author":"Tim Evanson","title":"Ambulance 18 responds to emergency - DCFEMS - 2013-08-24.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_18_responds_to_emergency_-_DCFEMS_-_2013-08-24.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Washington, D.C."},
{"id":"ems-146069180","name":"Batman Ambulance","model":"Ford Transit","author":"Zalasem1","title":"Turkey medical ambulance, Batman.jpg","source":"https://commons.wikimedia.org/wiki/File:Turkey_medical_ambulance,_Batman.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Turkey","city":""},
{"id":"ems-1026269","name":"Falck Babyambulance","model":"Mercedes-Benz Sprinter","author":"User:EPO","title":"Babyambulance side.jpg","source":"https://commons.wikimedia.org/wiki/File:Babyambulance_side.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"Denmark","city":""},
{"id":"ems-52376021","name":"Renault Master","model":"Renault Master","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS RENAULT MASTER.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_RENAULT_MASTER.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-56813453","name":"Bellingham Fire A2","model":"Ford E350","author":"Alex Smith from Fort Collins, CO, United States","title":"Bellingham Fire- Ambulance 2 (2015 Ford E350) (17062618570).jpg","source":"https://commons.wikimedia.org/wiki/File:Bellingham_Fire-_Ambulance_2_(2015_Ford_E350)_(17062618570).jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":""},
{"id":"ems-23520317","name":"American Medical Response","model":"Ford E-Series","author":"Jim.henderson","title":"American Medical Response Roxbury FD Sandy jeh.jpg","source":"https://commons.wikimedia.org/wiki/File:American_Medical_Response_Roxbury_FD_Sandy_jeh.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":"New York City"},
{"id":"ems-173137506","name":"FDNY","model":"Ford F-Series Super Duty","author":"Jason Lawrence","title":"FDNY Ford F-Series white ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ford_F-Series_white_ambulance.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-1884726","name":"Montréal Ambulance 307","model":"Ford E-Series","author":"Bull-Doser","title":"Montreal Ambulance (2).jpg","source":"https://commons.wikimedia.org/wiki/File:Montreal_Ambulance_(2).jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Montreal_Ambulance_(2).jpg#Licensing","country":"Canada","city":""},
{"id":"ems-17672870","name":"Wellington Free Ambulance","model":"Toyota Land Cruiser","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Landcruiser - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Landcruiser_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-52376024","name":"Volkswagen Caddy","model":"Volkswagen Caddy","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS VW CADDY.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_VW_CADDY.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-149609099","name":"Filinvest City Ambulance","model":"Kia Bongo Frontier","author":"Ethan Llamas","title":"Kia Bongo Frontier ambulance of Filinvest City Emergency Response Group, 06-22-2024.jpg","source":"https://commons.wikimedia.org/wiki/File:Kia_Bongo_Frontier_ambulance_of_Filinvest_City_Emergency_Response_Group,_06-22-2024.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-61981648","name":"Staten Island University Hospital","model":"Ford F-Series Super Duty","author":"Tdorante10","title":"Ambulance at Richmond County Bank Ballpark, Staten Island, New York - 08-27-17.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_at_Richmond_County_Bank_Ballpark,_Staten_Island,_New_York_-_08-27-17.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-123170544","name":"South Central Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Ambulance in Guildhall Square by Basher Eyre","title":"Ambulance in Guildhall Square - geograph.org.uk - 3821359.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Guildhall_Square_-_geograph.org.uk_-_3821359.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-7635723","name":"Québec Ambulance","model":"Chevrolet Express","author":"Jimmy Lavoie","title":"Ambulance québécois (en- Québécois ambulance).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_qu%C3%A9b%C3%A9cois_(en-_Qu%C3%A9b%C3%A9cois_ambulance).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Canada","city":""},
{"id":"ems-52376589","name":"Volkswagen T6","model":"Volkswagen T6","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS VW T6.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_VW_T6.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-108232377","name":"Brooklyn Fire Department","model":"Freightliner M2","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Brooklyn Fire Department Freightliner Ambulance (32380367763).jpg","source":"https://commons.wikimedia.org/wiki/File:Brooklyn_Fire_Department_Freightliner_Ambulance_(32380367763).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-17672868","name":"Wellington Free Ambulance","model":"Jeep SJ","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Jeep - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Jeep_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-36163081","name":"Falck","model":"Mercedes-Benz Sprinter","author":"Falck Danmark A/S","title":"Ambulancetjenesten.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancetjenesten.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Denmark","city":""},
{"id":"ems-45377633","name":"Volvo Ambulance","model":"Volvo","author":"Hangsna","title":"Ambulans0001.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans0001.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-108234078","name":"Akron Fire","model":"Ford E450","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Akron Fire Department Ford E450 Ambulance (49771572712).jpg","source":"https://commons.wikimedia.org/wiki/File:Akron_Fire_Department_Ford_E450_Ambulance_(49771572712).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-26096589","name":"Bombeiros Voluntários Nazaré","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes ambulance, BV Nazaré, 1009 ABTD 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_ambulance,_BV_Nazar%C3%A9,_1009_ABTD_02.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-52375584","name":"Fiat Doblo","model":"Fiat Doblo","author":"Karol Szadkowski (AMZ Kutno)","title":"AMBULANS FIAT DOBLO.jpg","source":"https://commons.wikimedia.org/wiki/File:AMBULANS_FIAT_DOBLO.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-39851448","name":"Misericordia Roma","model":"Fiat Ducato","author":"Ambulances Wiki","title":"Ambulanza Misericordia Roma.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Misericordia_Roma.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-88261976","name":"FDNY","model":"Ram 3500","author":"Jason Lawrence","title":"FDNY Ram 3500 ambulances.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ram_3500_ambulances.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-25853532","name":"Thompson Valley EMS","model":"GMC Topkick","author":"Greg Goebel from Loveland CO, USA","title":"Paramedic vehicle on GMC C4500 chassis, Loveland, Colorado.jpg","source":"https://commons.wikimedia.org/wiki/File:Paramedic_vehicle_on_GMC_C4500_chassis,_Loveland,_Colorado.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Colorado"},
{"id":"ems-4481986","name":"Belgian Red Cross","model":"Peugeot Boxer","author":"Fredlegrain","title":"Ambulance Belgique PeugeotBoxer 2002 IMG 0527.jpg","source":"https://commons.wikimedia.org/?curid=4481986","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Belgium","city":""},
{"id":"ems-116567559","name":"Toyota HiAce","model":"Toyota HiAce","author":"Captainmorlypogi1959","title":"2016 Toyota Hiace Commuter Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:2016_Toyota_Hiace_Commuter_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-22487630","name":"SMUR Roanne","model":"Peugeot","author":"Barth56","title":"AR-Roanne SMUR.jpg","source":"https://commons.wikimedia.org/wiki/File:AR-Roanne_SMUR.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-56813611","name":"Bellingham Fire A1","model":"Ford E350","author":"Alex Smith from Fort Collins, CO, United States","title":"2015 Ford E350 Ambulance- Bellingham Fire EMS A1 (17105168681).jpg","source":"https://commons.wikimedia.org/wiki/File:2015_Ford_E350_Ambulance-_Bellingham_Fire_EMS_A1_(17105168681).jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":""},
{"id":"ems-187692150","name":"Manila City Ambulance","model":"Ford E-350","author":"Ethan Llamas","title":"Ford E-350 VN127 FL3 Super Duty Cutaway Manila City Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_E-350_VN127_FL3_Super_Duty_Cutaway_Manila_City_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-128695081","name":"Glendale Fire","model":"GMC Topkick","author":"Az_Manny_322","title":"• Glendale, AZ Fire Department - GMC 4500 Ambulance - Medic 158 •.jpg","source":"https://commons.wikimedia.org/wiki/File:%E2%80%A2_Glendale,_AZ_Fire_Department_-_GMC_4500_Ambulance_-_Medic_158_%E2%80%A2.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-178229889","name":"South East Coast Ambulance Service","model":"Fiat Ducato","author":"HJ Mitchell","title":"Saturday, Eastbourne 999 Weekend 2025 59.jpg","source":"https://commons.wikimedia.org/wiki/File:Saturday,_Eastbourne_999_Weekend_2025_59.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United Kingdom","city":""},
{"id":"ems-35047778","name":"DRK","model":"Mercedes-Benz Sprinter","author":"Srittau","title":"DRK-Rettungswagen 20140815 1.jpg","source":"https://commons.wikimedia.org/wiki/File:DRK-Rettungswagen_20140815_1.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Germany","city":"Berlin"},
{"id":"ems-80848525","name":"Johanniter","model":"Mercedes-Benz Sprinter","author":"Jack7011","title":"RTW JUH WAS.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_JUH_WAS.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-25070737","name":"National Ambulance Service","model":"Ford Transit","author":"Heggyhomolit","title":"Hsetransit.JPG","source":"https://commons.wikimedia.org/wiki/File:Hsetransit.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Ireland","city":""},
{"id":"ems-6867071","name":"American Medical Response 00-435","model":"Ford E-Series","author":"Coolcaesar at the English-language Wikipedia","title":"Amrambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Amrambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"California"},
{"id":"ems-154378280","name":"Toyota Tamaraw","model":"Toyota Tamaraw","author":"Ethan Llamas","title":"PIMS 2024 - Next Generation Toyota Tamaraw Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:PIMS_2024_-_Next_Generation_Toyota_Tamaraw_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-162256349","name":"SUC 33.30","model":"Mercedes-Benz Sprinter","author":"Lavistadealex","title":"Ambulancia SUC 33.30 en la playa de El Confital.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_SUC_33.30_en_la_playa_de_El_Confital.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-17672956","name":"Wellington Free Ambulance","model":"Chevrolet Van","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Chevrolet Vandura - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Chevrolet_Vandura_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-68041911","name":"South Western Ambulance Service","model":"Mercedes-Benz Sprinter","author":"PvOberstein","title":"SouthWesternAmbulance.jpg","source":"https://commons.wikimedia.org/wiki/File:SouthWesternAmbulance.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-17672960","name":"Wellington Free Ambulance","model":"Fiat Ducato","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Fiat Ducato - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Fiat_Ducato_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-25941742","name":"SMURD","model":"Citroën","author":"Rarpet","title":"Smurd citroen.jpg","source":"https://commons.wikimedia.org/wiki/File:Smurd_citroen.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Romania","city":""},
{"id":"ems-352679","name":"St John Ambulance","model":"Renault Master","author":"Arpingstone","title":"Saint.john.ambulance.london.arp.jpg","source":"https://commons.wikimedia.org/wiki/File:Saint.john.ambulance.london.arp.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Saint.john.ambulance.london.arp.jpg#Licensing","country":"United Kingdom","city":"London"},
{"id":"ems-90873407","name":"Mercedes-Benz Vito","model":"Mercedes-Benz Vito","author":"Wille Öhgren","title":"Ambulans2.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-117423343","name":"St John","model":"MAN TGE","author":"Paul Townley","title":"St John MAN TGE (Volkswagen Crafter) Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_MAN_TGE_(Volkswagen_Crafter)_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:St_John_MAN_TGE_(Volkswagen_Crafter)_Ambulance.jpg#Licensing","country":"United Kingdom","city":"England"},
{"id":"ems-114047554","name":"Bitas Ambulance","model":"Toyota HiLux","author":"Captainmorlypogi1959","title":"Toyota Hilux Ambulance at Bitas.jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_Hilux_Ambulance_at_Bitas.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-17672929","name":"Wellington Free Ambulance","model":"Bedford CF","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance Bedfords - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_Bedfords_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-147180227","name":"Toyota HiMedic","model":"Toyota HiMedic","author":"Ethan Llamas","title":"Toyota HiMedic H100 ambulance @ MIAS 2024 (2).jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_HiMedic_H100_ambulance_@_MIAS_2024_(2).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-115269908","name":"Los Angeles Fire 87","model":"","author":"Chris Yarzab","title":"Los Angeles Fire Department Rescue Ambulance 87.jpg","source":"https://commons.wikimedia.org/wiki/File:Los_Angeles_Fire_Department_Rescue_Ambulance_87.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"California"},
{"id":"ems-114039683","name":"Mitsubishi L300","model":"Mitsubishi L300","author":"Captainmorlypogi1959","title":"Mitsubishi L300 FB Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Mitsubishi_L300_FB_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-133586474","name":"Scania R410 Intensive Care","model":"Scania R410","author":"Bene Riobó","title":"Scania R410 Intensivvårdambulans.jpg","source":"https://commons.wikimedia.org/wiki/File:Scania_R410_Intensivv%C3%A5rdambulans.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-99214242","name":"Fiat Ducato","model":"Fiat Ducato","author":"Stiopa","title":"Stiopa-ambulans foto.1.jpg","source":"https://commons.wikimedia.org/wiki/File:Stiopa-ambulans_foto.1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-24748656","name":"Johanniter","model":"Renault Trafic II","author":"Frank Vincentz","title":"Wuppertal - Friedrich-Engels-Allee - Karneval 010 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Wuppertal_-_Friedrich-Engels-Allee_-_Karneval_010_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-187692151","name":"Manila DRRMO","model":"Toyota Land Cruiser","author":"Ethan Llamas","title":"Toyota Land Cruiser HZJ78 FL3 4.2 Troop Carrier Manila DRRMO Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_Land_Cruiser_HZJ78_FL3_4.2_Troop_Carrier_Manila_DRRMO_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-116553099","name":"Nissan Urvan","model":"Nissan Urvan","author":"Captainmorlypogi1959","title":"Nissan Urvan Ambulance 2016 (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Nissan_Urvan_Ambulance_2016_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-179168628","name":"Winfield Fire Medic 31","model":"Ford E-Series","author":"AgEdLuke","title":"2025 Medic 31.jpg","source":"https://commons.wikimedia.org/wiki/File:2025_Medic_31.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Illinois"},
{"id":"ems-91227418","name":"Malta Ambulance","model":"Mercedes-Benz Sprinter","author":"Paul Townley from Flickr","title":"Ambulance (Malta) - 46491332025.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_(Malta)_-_46491332025.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Malta","city":""},
{"id":"ems-10185612","name":"Swiss Ambulance 204","model":"Mercedes-Benz Sprinter","author":"Giuseppe Bollanti","title":"Livrea Ambulanza Svizzera.jpg","source":"https://commons.wikimedia.org/wiki/File:Livrea_Ambulanza_Svizzera.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Livrea_Ambulanza_Svizzera.jpg#Licensing","country":"Switzerland","city":""},
{"id":"ems-94245418","name":"Arosa Ambulance","model":"Volkswagen T5","author":"Tiia Monto","title":"Arosa - ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Arosa_-_ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Switzerland","city":""},
{"id":"ems-19473812","name":"Volkswagen T5","model":"Volkswagen T5","author":"Janee","title":"VW KOMBI Ambulans.JPG","source":"https://commons.wikimedia.org/wiki/File:VW_KOMBI_Ambulans.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Sweden","city":""},
{"id":"ems-31425816","name":"Psychiatric Ambulance","model":"Mercedes-Benz Sprinter","author":"Sjaakie","title":"Psykiatrisk Ambulanse exterior.JPG","source":"https://commons.wikimedia.org/wiki/File:Psykiatrisk_Ambulanse_exterior.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Norway","city":""},
{"id":"ems-45050065","name":"Goesan Ambulance","model":"Hyundai","author":"hyolee2","title":"Ambulances in Goesan-gun.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulances_in_Goesan-gun.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"South Korea","city":""},
{"id":"ems-183668666","name":"SCDF A111","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX1520G A111@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX1520G_A111@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-1890190","name":"SAMUR","model":"Citroën Jumper","author":"Samur","title":"As2006.jpg","source":"https://commons.wikimedia.org/wiki/File:As2006.jpg","license":"CC BY-SA 2.5","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.5","country":"Spain","city":"Madrid"},
{"id":"ems-28402831","name":"Medix Ambulance","model":"Ford Transit","author":"Alf van Beem","title":"Medix Ambulance pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Medix_Ambulance_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-76016821","name":"Cleveland EMS Medic 4","model":"Freightliner M2","author":"Tsommerfelt","title":"Clevelandmedic4atnight.jpg","source":"https://commons.wikimedia.org/wiki/File:Clevelandmedic4atnight.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Ohio"},
{"id":"ems-159252870","name":"Geisinger EMS","model":"Chevrolet Silverado","author":"Alpacaaviator","title":"Geisinger EMS.jpg","source":"https://commons.wikimedia.org/wiki/File:Geisinger_EMS.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Pennsylvania"},
{"id":"ems-38913263","name":"Severn Ambulance","model":"Renault Master II","author":"Charlie from United Kingdom","title":"X52 SOJ Severn Ambulance & Medical Service Renault- UVG (11015639704).jpg","source":"https://commons.wikimedia.org/wiki/File:X52_SOJ_Severn_Ambulance_%26_Medical_Service_Renault-_UVG_(11015639704).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-170153736","name":"Brewster Fire 11-7-2","model":"Ford F-450","author":"Coldstreamer20","title":"Brewster Fire Department 11-7-2 at Putnam Hospital.jpg","source":"https://commons.wikimedia.org/wiki/File:Brewster_Fire_Department_11-7-2_at_Putnam_Hospital.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York State"},
{"id":"ems-3481975","name":"St. Louis Fire Department","model":"International DuraStar","author":"Daniel Schwen","title":"STL Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:STL_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-10316320","name":"Fiat Scudo","model":"Fiat Scudo","author":"Giuseppe Bollanti","title":"FIat Scudo Ambulanza.JPG","source":"https://commons.wikimedia.org/wiki/File:FIat_Scudo_Ambulanza.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Italy","city":""},
{"id":"ems-117010789","name":"Malaysia MOH Ambulance","model":"Toyota HiAce","author":"DeltaSquad833","title":"Toyota HiAce (MOH Malaysia).jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_HiAce_(MOH_Malaysia).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Malaysia","city":""},
{"id":"ems-10813123","name":"Hoboken Ambulance","model":"Ford E-Series","author":"Nightscream","title":"7.4.10HobokenAmbulanceByLuigiNovi1.jpg","source":"https://commons.wikimedia.org/wiki/File:7.4.10HobokenAmbulanceByLuigiNovi1.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United States","city":"New Jersey"},
{"id":"ems-11884805","name":"Dublin Civil Defence","model":"Ford Transit","author":"Heggyhomolit","title":"Cdambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Cdambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Ireland","city":""},
{"id":"ems-37900362","name":"Falck","model":"Mercedes-Benz Sprinter","author":"Knak","title":"Falck 1-85 3774 both 04.jpg","source":"https://commons.wikimedia.org/wiki/File:Falck_1-85_3774_both_04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Denmark","city":""},
{"id":"ems-109496365","name":"Rotes Kreuz","model":"","author":"Armin Ademovic","title":"Rotes Kreuz RTW in der Fröhlichgasse.jpg","source":"https://commons.wikimedia.org/wiki/File:Rotes_Kreuz_RTW_in_der_Fr%C3%B6hlichgasse.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Austria","city":""},
{"id":"ems-125605723","name":"Austin-Travis County EMS","model":"","author":"Josephawesome34","title":"Austin-Travis county EMS.jpg","source":"https://commons.wikimedia.org/wiki/File:Austin-Travis_county_EMS.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Texas"},
{"id":"ems-50285824","name":"Belgian Red Cross","model":"Renault Master II","author":"Jean Housen","title":"20160722 092 libramont.jpg","source":"https://commons.wikimedia.org/wiki/File:20160722_092_libramont.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-38257134","name":"Kolkata Ambulance","model":"Force Traveller","author":"Biswarup Ganguly","title":"Ambulance - Force Motors - Traveller - Kolkata 2015-02-06 5789.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_-_Force_Motors_-_Traveller_-_Kolkata_2015-02-06_5789.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"India","city":""},
{"id":"ems-20158327","name":"Transport Sanitari 417","model":"Ford Transit","author":"AlfvanBeem","title":"Ford Ambulancia Transport Sanitari Catelanya car 417.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_Ambulancia_Transport_Sanitari_Catelanya_car_417.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-4604668","name":"Renault Master II","model":"Renault Master II","author":"Ron whisky","title":"Ambulans by Ron.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_by_Ron.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulans_by_Ron.jpg#Licensing","country":"Poland","city":""},
{"id":"ems-79220004","name":"Les Sauveteurs en Mer","model":"Renault Master III","author":"Kevin.B","title":"Ambulance \"Les Sauveteurs en mer\", Parc Expo Paris (2019).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_%22Les_Sauveteurs_en_mer%22,_Parc_Expo_Paris_(2019).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-88887913","name":"Parma Fire Medic 1","model":"GMC Topkick","author":"Raymond Wambsgans","title":"Parma Fire Department Medic 1 - 11105074156.jpg","source":"https://commons.wikimedia.org/wiki/File:Parma_Fire_Department_Medic_1_-_11105074156.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-79220006","name":"Croix Blanche","model":"Renault Master II","author":"Kevin.B","title":"Ambulance \"Secouristes Français Croix Blanche\", Parc Expo Paris (2019).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_%22Secouristes_Fran%C3%A7ais_Croix_Blanche%22,_Parc_Expo_Paris_(2019).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-51247004","name":"Alberta Health Services EMS","model":"Chevrolet Express","author":"Ab8280","title":"AHSEMS.jpg","source":"https://commons.wikimedia.org/wiki/File:AHSEMS.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Canada","city":"Alberta"},
{"id":"ems-56481722","name":"OLA Ambulans","model":"Ford E-Series","author":"thomasgrr","title":"OLA-ambulans.jpg","source":"https://commons.wikimedia.org/wiki/File:OLA-ambulans.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-16294106","name":"Bornholm Ambulance","model":"","author":"Photo: Robert de Jong","title":"Ambulance Bornholm.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Bornholm.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Denmark","city":""},
{"id":"ems-88887953","name":"DC Fire Medic 12","model":"International DuraStar","author":"Tim Evanson","title":"DC Fire and EMS Medic 12 c - 2014-10-05 - 15267619180.jpg","source":"https://commons.wikimedia.org/wiki/File:DC_Fire_and_EMS_Medic_12_c_-_2014-10-05_-_15267619180.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Washington, D.C."},
{"id":"ems-117606577","name":"Misericordia Loro Ciuffenna","model":"","author":"Walter Giannetti","title":"Ambulanza Misericordia Loro Ciuffenna 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Misericordia_Loro_Ciuffenna_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-149621156","name":"Peugeot 202","model":"1948 Peugeot 202","author":"Rundvald","title":"Peugeot-202-ambulance-Carrosserie-Surirey-61100Flers-1948-byRundvald-01.jpg","source":"https://commons.wikimedia.org/wiki/File:Peugeot-202-ambulance-Carrosserie-Surirey-61100Flers-1948-byRundvald-01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-39298985","name":"Scottish Ambulance Service","model":"","author":"The TAS Partnership Ltd from Preston, United Kingdom","title":"Scottish Ambulance Service, Edinburgh, Scotland, May 2008 (13718219384).jpg","source":"https://commons.wikimedia.org/wiki/File:Scottish_Ambulance_Service,_Edinburgh,_Scotland,_May_2008_(13718219384).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-191216242","name":"Cork Ambulance","model":"Mercedes-Benz Sprinter","author":"Mucklagh","title":"Ambulance-1015478, Cork City, Ireland.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance-1015478,_Cork_City,_Ireland.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Ireland","city":""},
{"id":"ems-36522118","name":"Protection Civile 06","model":"Renault Master III","author":"Jesmar","title":"Ambulance Protection Civile Alpes-Maritimes P1010871.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Protection_Civile_Alpes-Maritimes_P1010871.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-88887912","name":"Aurora Fire Squad 3","model":"International DuraStar","author":"Raymond Wambsgans","title":"Aurora Ohio Fire Department Squad 3 - 19429089631.jpg","source":"https://commons.wikimedia.org/wiki/File:Aurora_Ohio_Fire_Department_Squad_3_-_19429089631.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-26117577","name":"ASB Saarbrücken","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Rettungswagen ASB Saarbruecken.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Rettungswagen_ASB_Saarbruecken.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-70350023","name":"Hennepin Healthcare EMS","model":"Ford E-Series","author":"Tony Webster from Minneapolis, Minnesota, United States","title":"Hennepin Healthcare - HCMC EMS Ambulance - Twin Cities Pride Parade 2018 (28212249107).jpg","source":"https://commons.wikimedia.org/wiki/File:Hennepin_Healthcare_-_HCMC_EMS_Ambulance_-_Twin_Cities_Pride_Parade_2018_(28212249107).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Minnesota"},
{"id":"ems-6798162","name":"Gaston EMS","model":"Freightliner M2","author":"Chad01 at English Wikipedia","title":"GASTONambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:GASTONambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"North Carolina"},
{"id":"ems-144807437","name":"Scottish Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Ambulance, Girvan Harbour Gala 2019 by Billy McCrorie","title":"Ambulance, Girvan Harbour Gala 2019 - geograph.org.uk - 6228314.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance,_Girvan_Harbour_Gala_2019_-_geograph.org.uk_-_6228314.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-17561805","name":"Falck","model":"","author":"Rolf Larsen","title":"Ambulance fra Falck og Region Sjælland.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_fra_Falck_og_Region_Sj%C3%A6lland.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Denmark","city":""},
{"id":"ems-6957360","name":"Chevrolet C-10","model":"Chevrolet C-10","author":"dave_7","title":"ChevroletC-10Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:ChevroletC-10Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Canada","city":"Alberta"},
{"id":"ems-183683088","name":"Dnipro Ambulance","model":"Volkswagen T6","author":"Alex Blokha","title":"Taiwan supports Ukraine. Ambulance in Dnipro.jpg","source":"https://commons.wikimedia.org/wiki/File:Taiwan_supports_Ukraine._Ambulance_in_Dnipro.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Ukraine","city":""},
{"id":"ems-50888439","name":"ASB Heidelberg","model":"Ford Transit","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - ASB - Ford Transit (2006) - MA-SB 8856 - 2016-08-25 14-03-42.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_ASB_-_Ford_Transit_(2006)_-_MA-SB_8856_-_2016-08-25_14-03-42.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-170251932","name":"Mazsihisz Ambulance","model":"Mercedes-Benz","author":"Globetrotter19","title":"Izrael77, Mazsihisz Mercedes-Benz Ambulanz, 2025 Újlipótváros.jpg","source":"https://commons.wikimedia.org/wiki/File:Izrael77,_Mazsihisz_Mercedes-Benz_Ambulanz,_2025_%C3%9Ajlip%C3%B3tv%C3%A1ros.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-63046013","name":"Hamburg Ambulance","model":"","author":"Dickelbers","title":"Hamburg ambulance 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Hamburg_ambulance_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-22614151","name":"Protection Civile Nice","model":"Renault Master II","author":"Jesmar","title":"Ambulance Protection Civile Nice P1010231.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Protection_Civile_Nice_P1010231.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-722608","name":"Philadelphia Fire","model":"Ford E-Series","author":"Jeffrey M. Vinocur","title":"Philadelphia Fire Department medic unit.JPG","source":"https://commons.wikimedia.org/wiki/File:Philadelphia_Fire_Department_medic_unit.JPG","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"United States","city":"Pennsylvania"},
{"id":"ems-136098691","name":"BIDMC Ambulance A3","model":"Ford E-450","author":"Mangocove","title":"BIDMC Ambulance A3.jpg","source":"https://commons.wikimedia.org/wiki/File:BIDMC_Ambulance_A3.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Massachusetts"},
{"id":"ems-63453297","name":"Cartagena Ambulance","model":"","author":"Joe Ross from Lansing, Michigan","title":"Cartagena, Colombia Ambulance (23790167044).jpg","source":"https://commons.wikimedia.org/wiki/File:Cartagena,_Colombia_Ambulance_(23790167044).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Colombia","city":""},
{"id":"ems-11518032","name":"Asociace samaritánů ČR","model":"Volkswagen T5","author":"Radim Holiš","title":"Asociace samaritánů České republiky 03.JPG","source":"https://commons.wikimedia.org/wiki/File:Asociace_samarit%C3%A1n%C5%AF_%C4%8Cesk%C3%A9_republiky_03.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-27281302","name":"ASB Pforzheim","model":"Mercedes-Benz Sprinter","author":"Paralacre","title":"Ambulance à Pforzheim (BW).JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_%C3%A0_Pforzheim_(BW).JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-88887916","name":"Fairlawn Fire Medic 11","model":"International DuraStar","author":"Raymond Wambsgans","title":"Fairlawn Fire Department Medic 11 - 19237374110.jpg","source":"https://commons.wikimedia.org/wiki/File:Fairlawn_Fire_Department_Medic_11_-_19237374110.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-185748421","name":"London Ambulance LB74 OWY","model":"Ford Transit","author":"Matt Taylor","title":"LB74 OWY, Pearman Street, London, September 16th 2025.jpg","source":"https://commons.wikimedia.org/wiki/File:LB74_OWY,_Pearman_Street,_London,_September_16th_2025.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"ems-18861692","name":"Czech Ambulance","model":"Mercedes-Benz Sprinter","author":"Pavel Ševela","title":"Rozloučení s Kometou 2011 (061).jpg","source":"https://commons.wikimedia.org/wiki/File:Rozlou%C4%8Den%C3%AD_s_Kometou_2011_(061).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-11819376","name":"Johanniter","model":"Mercedes-Benz T1","author":"Dirk","title":"Johanniter Rettungswagen.jpg","source":"https://commons.wikimedia.org/wiki/File:Johanniter_Rettungswagen.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-11647472","name":"South Moravian EMS","model":"Mercedes-Benz Sprinter","author":"Radim Holiš","title":"Zdravotnická záchranná služba Jihomoravského kraje ambulance 4.JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Jihomoravsk%C3%A9ho_kraje_ambulance_4.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-143810636","name":"DC Fire Medic 2","model":"International DuraStar","author":"Raymond Wambsgans","title":"Washington DC Fire Department Medic 2.jpg","source":"https://commons.wikimedia.org/wiki/File:Washington_DC_Fire_Department_Medic_2.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"Washington, D.C."},
{"id":"ems-10679498","name":"South Western WX56 AMU","model":"Mercedes-Benz Sprinter","author":"Graham Richardson from Plymouth, England","title":"South Western Ambulance WX56AMU.jpg","source":"https://commons.wikimedia.org/wiki/File:South_Western_Ambulance_WX56AMU.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":""},
{"id":"ems-196170387","name":"St John Ambulance DB216","model":"MAN TGE","author":"Nigel Jones","title":"St John Ambulance MAN TGE 5 DB216.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_MAN_TGE_5_DB216.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":""},
{"id":"ems-28262083","name":"SAMU 54 Nancy","model":"Fiat Ducato","author":"Alf van Beem","title":"Fiat SAMU 54 ambulance in Nancy, pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Fiat_SAMU_54_ambulance_in_Nancy,_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-203469198","name":"St John Ambulance","model":"Mercedes-Benz Sprinter","author":"‎CSDS","title":"St John Ambulance Mercedes Benz Sprinter ambulance LK64 AZR.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_Mercedes_Benz_Sprinter_ambulance_LK64_AZR.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United Kingdom","city":""},
{"id":"ems-16931043","name":"Croix-Rouge Strasbourg","model":"Peugeot Boxer","author":"Kevin.B","title":"Peugeot Boxer Ambulance Croix-Rouge Strasbourg.jpg","source":"https://commons.wikimedia.org/wiki/File:Peugeot_Boxer_Ambulance_Croix-Rouge_Strasbourg.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-41244253","name":"DRK Bammental","model":"Mercedes-Benz Sprinter","author":"Radosław Drożdżewski (Zwiadowca21)","title":"Bammental - Mercedes-Benz - Deutsches Rotes Kreuz Ambulance HD RK 61.JPG","source":"https://commons.wikimedia.org/wiki/File:Bammental_-_Mercedes-Benz_-_Deutsches_Rotes_Kreuz_Ambulance_HD_RK_61.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-12132393","name":"Zlín EMS Otrokovice","model":"Renault Master","author":"Radim Holiš","title":"Zdravotnická záchranná služba Zlínského kraje Otrokovice ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Zl%C3%ADnsk%C3%A9ho_kraje_Otrokovice_ambulance.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-26760559","name":"Red Cross Pforzheim","model":"Mercedes-Benz Sprinter","author":"Paralacre","title":"Red cross ambulance in Pforzheim.jpg","source":"https://commons.wikimedia.org/wiki/File:Red_cross_ambulance_in_Pforzheim.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-133984302","name":"Northern Light Medical Transport","model":"Ford Transit","author":"Mangocove","title":"Northern Light Medical Transport & Emergency Care Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Northern_Light_Medical_Transport_%26_Emergency_Care_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-46280690","name":"DRK Heidelberg HD-ZS 21","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - Ambulance Mercedes-Benz Deutsches Rotes Kreuz HD-ZS 21 2016-01-10 15-05-04.JPG","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Ambulance_Mercedes-Benz_Deutsches_Rotes_Kreuz_HD-ZS_21_2016-01-10_15-05-04.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-79429944","name":"DRK Reilingen","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Reilingen - Ambulanz - Deutsche Rotes Kreuz - Mercedes-Benz Sprinter (2014) - KA-KW 5623 - 2019-06-02 14-20-47.jpg","source":"https://commons.wikimedia.org/wiki/File:Reilingen_-_Ambulanz_-_Deutsche_Rotes_Kreuz_-_Mercedes-Benz_Sprinter_(2014)_-_KA-KW_5623_-_2019-06-02_14-20-47.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-61394702","name":"DRK Heidelberg HD-D 1831","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - Ambulance Mercedes-Benz Sprinter (2014) - Deutsches Rotes Kreuz - HD-D 1831 - 2017-05-21 18-32-44.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Ambulance_Mercedes-Benz_Sprinter_(2014)_-_Deutsches_Rotes_Kreuz_-_HD-D_1831_-_2017-05-21_18-32-44.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-79429946","name":"DRK Heidelberg HD-D 4831","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - Ambulanz - Deutsche Rotes Kreuz - Mercedes-Benz Sprinter (2014) - HD-D 4831 - 2019-06-01 14-55-35.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Ambulanz_-_Deutsche_Rotes_Kreuz_-_Mercedes-Benz_Sprinter_(2014)_-_HD-D_4831_-_2019-06-01_14-55-35.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-12132431","name":"Zlín EMS Vsetín","model":"Volkswagen Transporter","author":"Radim Holiš","title":"Zdravotnická záchranná služba Zlínského kraje Vsetín ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Zl%C3%ADnsk%C3%A9ho_kraje_Vset%C3%ADn_ambulance.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-31880011","name":"Italian Red Cross 15962","model":"Fiat Ducato","author":"Piergiuliano Chesi","title":"Croce Rossa Italiana ambulance CRI 15962 01.JPG","source":"https://commons.wikimedia.org/wiki/File:Croce_Rossa_Italiana_ambulance_CRI_15962_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-39851449","name":"Italian Red Cross Chieti","model":"Fiat Ducato","author":"Ambulances Wiki","title":"Ambulanza CRI Chieti.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_CRI_Chieti.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-10676903","name":"South Western WX06 UVA","model":"Mercedes-Benz Sprinter","author":"Graham Richardson from Plymouth, England","title":"South Western Ambulance WX06UVA.jpg","source":"https://commons.wikimedia.org/wiki/File:South_Western_Ambulance_WX06UVA.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":""},
{"id":"ems-175672023","name":"Italian Red Cross","model":"Fiat Ducato","author":"crash71100","title":"Italian Red Cross (Civil Protection Service) Fiat Ducato Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Italian_Red_Cross_(Civil_Protection_Service)_Fiat_Ducato_Ambulance.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Italy","city":""},
{"id":"ems-36885823","name":"Manitoba WEMS","model":"Chevrolet Express","author":"C.bazin at English Wikipedia","title":"WEMS ambulance sidefront.jpg","source":"https://commons.wikimedia.org/wiki/File:WEMS_ambulance_sidefront.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Canada","city":""},
{"id":"ems-79464875","name":"Malteser Wiesloch","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Wiesloch - Malteser - Mercedes-Benz Sprinter (2010) - HD-BS 8868 - 2019-06-02 11-54-55.jpg","source":"https://commons.wikimedia.org/wiki/File:Wiesloch_-_Malteser_-_Mercedes-Benz_Sprinter_(2010)_-_HD-BS_8868_-_2019-06-02_11-54-55.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-27859322","name":"Copenhagen 511A40","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes Paramedicer ambulance 511A40 at Copenhagen pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Paramedicer_ambulance_511A40_at_Copenhagen_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Denmark","city":""},
{"id":"ems-92007998","name":"Nova Scotia EHS","model":"Ford E-Series","author":"Paulo O from Halifax, Canada","title":"Nova Scotia Ambulance (49823229692).jpg","source":"https://commons.wikimedia.org/wiki/File:Nova_Scotia_Ambulance_(49823229692).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Canada","city":""},
{"id":"ems-16990759","name":"JR Sapporo Hospital","model":"Toyota HiMedic","author":"221.20 ( talk )","title":"Toyota HiMedic of JR Sapporo Hospital 20111012.jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_HiMedic_of_JR_Sapporo_Hospital_20111012.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Toyota_HiMedic_of_JR_Sapporo_Hospital_20111012.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-15879724","name":"Polish Red Cross","model":"Mercedes-Benz T2","author":"SuperTank17","title":"Mercedes-Benz of Polish Red Cross on Krupnicza street in Kraków.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_of_Polish_Red_Cross_on_Krupnicza_street_in_Krak%C3%B3w.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-28402897","name":"South East Coast RX54 GGF","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Ambulance licence registration 'RX54 GGF' pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_licence_registration_%27RX54_GGF%27_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-68276261","name":"NDMC Ambulance","model":"Nissan Paramedic","author":"Инариский","title":"NDMC Nissan Paramedic Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:NDMC_Nissan_Paramedic_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Japan","city":""},
{"id":"ems-124407082","name":"Copenhagen Ambulance","model":"Volkswagen Crafter","author":"Leif Jørgensen","title":"Tour de France ambulances on Esplanaden 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Tour_de_France_ambulances_on_Esplanaden_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Denmark","city":""},
{"id":"ems-43937833","name":"St John Western Australia","model":"Mercedes-Benz Sprinter","author":"EurovisionNim","title":"2014 Mercedes-Benz Sprinter (W 906) 313 CDI MWB van, St John Ambulance (2015-10-03).jpg","source":"https://commons.wikimedia.org/wiki/File:2014_Mercedes-Benz_Sprinter_(W_906)_313_CDI_MWB_van,_St_John_Ambulance_(2015-10-03).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Australia","city":""},
{"id":"ems-35482459","name":"Fiat Ducato","model":"Fiat Ducato","author":"Contando Estrelas from Vigo, España / Spain","title":"Una ambulancia Fiat Ducato (15218682132).jpg","source":"https://commons.wikimedia.org/wiki/File:Una_ambulancia_Fiat_Ducato_(15218682132).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Spain","city":""},
{"id":"ems-51985181","name":"DRK Rhein-Hunsrück","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Rettungsdienst Kreisverband Rhein-Hunsrück in Sankt Goar.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Rettungsdienst_Kreisverband_Rhein-Hunsr%C3%BCck_in_Sankt_Goar.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Mercedes_Rettungsdienst_Kreisverband_Rhein-Hunsr%C3%BCck_in_Sankt_Goar.JPG#Licensing","country":"Germany","city":""},
{"id":"ems-304108","name":"St John Ambulance BPF 281 H","model":"BMC","author":"Les Chatfield","title":"British Motor Corporation ambulance reg BPF 281 H.jpg","source":"https://commons.wikimedia.org/wiki/File:British_Motor_Corporation_ambulance_reg_BPF_281_H.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-106847848","name":"SAMUR León","model":"","author":"MottaW","title":"Ambulancia-samur-leon-villadiego-junio-2021-a.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia-samur-leon-villadiego-junio-2021-a.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":""},
{"id":"ems-7728396","name":"Polish Red Cross","model":"Volkswagen T4","author":"Pibwl","title":"VW T4 PCK PICT0099.jpg","source":"https://commons.wikimedia.org/wiki/File:VW_T4_PCK_PICT0099.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-50808009","name":"Colquitt County EMS","model":"Chevrolet Silverado","author":"Michael Rivera","title":"Colquitt County EMS Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Colquitt_County_EMS_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-65110702","name":"St John Perth","model":"Mercedes-Benz Sprinter","author":"EurovisionNim","title":"2017 Mercedes-Benz Sprinter (W 906) 313 CDI MWB van, St John Ambulance (2017-12-09).jpg","source":"https://commons.wikimedia.org/wiki/File:2017_Mercedes-Benz_Sprinter_(W_906)_313_CDI_MWB_van,_St_John_Ambulance_(2017-12-09).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Australia","city":""},
{"id":"ems-3022565","name":"St John Ambulance 92","model":"Mercedes-Benz Sprinter","author":"Nachoman-au","title":"SJA Ambulance 92.jpg","source":"https://commons.wikimedia.org/wiki/File:SJA_Ambulance_92.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Australia","city":""},
{"id":"ems-8847281","name":"St John Ambulance","model":"Volkswagen T4","author":"Bidgee","title":"St John Ambulance in Australia.jpg","source":"https://commons.wikimedia.org/wiki/File:St_John_Ambulance_in_Australia.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Australia","city":""},
{"id":"ems-203364857","name":"Island EMS","model":"Mercedes-Benz Sprinter","author":"Robbiepilot","title":"Island EMS ambulance in Spring Garden Road (cropped).jpg","source":"https://commons.wikimedia.org/wiki/File:Island_EMS_ambulance_in_Spring_Garden_Road_(cropped).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Canada","city":""},
{"id":"ems-159446046","name":"Danish Red Cross","model":"Mercedes-Benz Sprinter","author":"Leif Jørgensen","title":"Røde Kors Hovedstadens Samariterkorps.jpg","source":"https://commons.wikimedia.org/wiki/File:R%C3%B8de_Kors_Hovedstadens_Samariterkorps.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Denmark","city":""},
{"id":"ems-90753355","name":"South East Coast RJ59 XMM","model":"Mercedes-Benz Sprinter","author":"John K Thorne","title":"RJ59XMM SOUTH EAST COAST AMBULANCE - 13386743473.jpg","source":"https://commons.wikimedia.org/wiki/File:RJ59XMM_SOUTH_EAST_COAST_AMBULANCE_-_13386743473.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-42968723","name":"Rural-Metro Louisville","model":"Chevrolet Express","author":"Yonikasz","title":"Louisville Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Louisville_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-142375838","name":"North West Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Emergency Ambulance on Wigan Road, Hart Common by Mark Anderson","title":"Emergency Ambulance on Wigan Road, Hart Common - geograph.org.uk - 5949821.jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_Ambulance_on_Wigan_Road,_Hart_Common_-_geograph.org.uk_-_5949821.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-34518153","name":"DRK Heidelberg","model":"Mercedes-Benz Sprinter","author":"Radosław Drożdżewski (Zwiadowca21)","title":"Heidelberg - Hans Thoma Platz - Deutsches Rotes Kreuz Mercedes.JPG","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Hans_Thoma_Platz_-_Deutsches_Rotes_Kreuz_Mercedes.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-11631581","name":"SAMU Valencia","model":"Mercedes-Benz Sprinter","author":"Miguel Martinez Almoyna","title":"UTIMValencia.jpg","source":"https://commons.wikimedia.org/wiki/File:UTIMValencia.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-21401562","name":"Malteser Xanten T5","model":"Volkswagen T5","author":"Alf van Beem","title":"Malteser VW Ambulanse, Stadverband Xanten pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Malteser_VW_Ambulanse,_Stadverband_Xanten_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-10893582","name":"Zlín EMS Strobel","model":"Volkswagen T5","author":"Radim Holiš","title":"Sanitka ZZSZK VW T5 Strobel.JPG","source":"https://commons.wikimedia.org/wiki/File:Sanitka_ZZSZK_VW_T5_Strobel.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-21401574","name":"Malteser Xanten LT","model":"Volkswagen LT","author":"Alf van Beem","title":"Malteser VW TDi Ambulanse, Stadverband Xanten.JPG","source":"https://commons.wikimedia.org/wiki/File:Malteser_VW_TDi_Ambulanse,_Stadverband_Xanten.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-21401555","name":"Malteser Xanten Transit","model":"Ford Transit","author":"Alf van Beem","title":"Malteser Ford 100 T300 Ambulanse, Stadverband Xanten pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Malteser_Ford_100_T300_Ambulanse,_Stadverband_Xanten_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-52384206","name":"UHC Ambulance","model":"Chevrolet Express","author":"BCFDFF","title":"UHC ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:UHC_ambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":""},
{"id":"ems-36792488","name":"Pluwig Ambulance","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes ambulance, Rettungswache Pluwig, bild 1.JPG","source":"https://commons.wikimedia.org/wiki/File:Mercedes_ambulance,_Rettungswache_Pluwig,_bild_1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-58158868","name":"Clark County Fire Rescue 232","model":"Freightliner M2","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Clark County Fire Department Paramedic - Rescue 232 (29951781420).jpg","source":"https://commons.wikimedia.org/wiki/File:Clark_County_Fire_Department_Paramedic_-_Rescue_232_(29951781420).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-45134932","name":"DRK Freiburg","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Deutsches Rotes Kreuz - Rettungsdienst Freiburg.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Deutsches_Rotes_Kreuz_-_Rettungsdienst_Freiburg.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-134029210","name":"Lamoille Ambulance","model":"Mercedes-Benz Sprinter","author":"Mangocove","title":"Lamoille Ambulance at Mass General.jpg","source":"https://commons.wikimedia.org/wiki/File:Lamoille_Ambulance_at_Mass_General.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-8983604","name":"Italian Red Cross","model":"Fiat Ducato","author":"Corvettec6r","title":"2007 Fiat Ducato Ambulanza.jpg","source":"https://commons.wikimedia.org/wiki/File:2007_Fiat_Ducato_Ambulanza.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:2007_Fiat_Ducato_Ambulanza.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-180964105","name":"Prague EMS","model":"","author":"VANOCE2022","title":"Ambulance of Zdravotnická záchranná služba hlavního města Prahy 20251213 135340.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_of_Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_hlavn%C3%ADho_m%C4%9Bsta_Prahy_20251213_135340.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Czechia","city":""},
{"id":"ems-10893591","name":"Zlín EMS","model":"Volkswagen T5","author":"Radim Holiš","title":"Sanitka ZZSZK VW T5 klasicky.JPG","source":"https://commons.wikimedia.org/wiki/File:Sanitka_ZZSZK_VW_T5_klasicky.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-19551938","name":"Liberec Region EMS","model":"Volkswagen T5","author":"Zákupák","title":"Zákupské slavnosti 2010, VW T5, ZZS LK.jpg","source":"https://commons.wikimedia.org/wiki/File:Z%C3%A1kupsk%C3%A9_slavnosti_2010,_VW_T5,_ZZS_LK.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Z%C3%A1kupsk%C3%A9_slavnosti_2010,_VW_T5,_ZZS_LK.jpg#Licensing","country":"Czechia","city":""},
{"id":"ems-58277557","name":"Clark County Fire Rescue 25","model":"Freightliner M2","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Clark County Fire Dept. Paramedic - Rescue 25 (9347722078).jpg","source":"https://commons.wikimedia.org/wiki/File:Clark_County_Fire_Dept._Paramedic_-_Rescue_25_(9347722078).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-74094990","name":"DRK Neuenheimer Feld","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - Im Neuenheimer Feld - Mercedes-Benz Sprinter (2006) - Deutsches Rotes Kreuz - HD-RK 24 - 2015-03-25 10-59-16.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Im_Neuenheimer_Feld_-_Mercedes-Benz_Sprinter_(2006)_-_Deutsches_Rotes_Kreuz_-_HD-RK_24_-_2015-03-25_10-59-16.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-58278861","name":"PRAS Paramedic","model":"Ford E-Series","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Puerto Rico Ambulance Service, Inc (PRAS) Paramedic (8468659250).jpg","source":"https://commons.wikimedia.org/wiki/File:Puerto_Rico_Ambulance_Service,_Inc_(PRAS)_Paramedic_(8468659250).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Puerto Rico"},
{"id":"ems-84312419","name":"INEM Coimbra","model":"Mercedes-Benz Sprinter","author":"Daderot","title":"Ambulance - Coimbra, Portugal - DSC09610.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_-_Coimbra,_Portugal_-_DSC09610.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-22778445","name":"Bavarian Red Cross 2183","model":"Mercedes-Benz Sprinter","author":"AlexanderRahm","title":"Krankentransportwagen des BRK 2183.jpg","source":"https://commons.wikimedia.org/wiki/File:Krankentransportwagen_des_BRK_2183.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-99562884","name":"Karlovy Vary EMS","model":"Volkswagen T6","author":"ZZSKVK","title":"RZP (2019).jpg","source":"https://commons.wikimedia.org/wiki/File:RZP_(2019).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Czechia","city":""},
{"id":"ems-20419131","name":"Rome Ambulance","model":"Fiat","author":"Alf van Beem","title":"Fiat 250 Ambulance in Rome pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Fiat_250_Ambulance_in_Rome_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Italy","city":""},
{"id":"ems-13250630","name":"East of England Ambulance Service","model":"Mercedes-Benz Sprinter","author":"hha124l (Chris Sampson)","title":"EEAS-ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:EEAS-ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-37067929","name":"Land Rover Series III","model":"Land Rover Series III","author":"grassrootsgroundswell","title":"Land Rover ambulance (14409387880).jpg","source":"https://commons.wikimedia.org/wiki/File:Land_Rover_ambulance_(14409387880).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-20419194","name":"Protezione Civile Roma","model":"Renault","author":"Alf van Beem","title":"Renault Ambulance Protezione Civile in Rome pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Renault_Ambulance_Protezione_Civile_in_Rome_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Italy","city":""},
{"id":"ems-1655722","name":"Finnish Red Cross","model":"","author":"Jamin","title":"Laponie Ambulence.jpg","source":"https://commons.wikimedia.org/wiki/File:Laponie_Ambulence.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Finland","city":""},
{"id":"ems-32034494","name":"Bedford CA","model":"Bedford CA","author":"allen watkin from London, UK","title":"Bedford ambulance (4574383161).jpg","source":"https://commons.wikimedia.org/wiki/File:Bedford_ambulance_(4574383161).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-17692284","name":"Wellington Free Ambulance","model":"International Harvester","author":"111 Emergency from New Zealand","title":"Emergency on the Waterfront Day - Flickr - 111 Emergency (4).jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_on_the_Waterfront_Day_-_Flickr_-_111_Emergency_(4).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-58853211","name":"Zagreb Ambulance","model":"","author":"Dickelbers","title":"Zagreb Ambulance 03.jpg","source":"https://commons.wikimedia.org/wiki/File:Zagreb_Ambulance_03.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Croatia","city":""},
{"id":"ems-15944013","name":"Aruba Ambulance","model":"Ford Econoline","author":"SIS MERCADO","title":"Ford ambulance, Aruba.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_ambulance,_Aruba.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Aruba","city":""},
{"id":"ems-104154153","name":"St John Ambulance","model":"Ford E-Series","author":"Jason O'Halloran from Newmarket, Canada","title":"Santa Clause Parade 2008 (3032008291).jpg","source":"https://commons.wikimedia.org/wiki/File:Santa_Clause_Parade_2008_(3032008291).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Canada","city":""},
{"id":"ems-183668790","name":"SCDF PA112","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX1945P PA112@3.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX1945P_PA112@3.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-38323196","name":"1968 Dodge Polara 500","model":"1968 Dodge Polara 500","author":"dave_7","title":"1968 Dodge Polara 500 Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:1968_Dodge_Polara_500_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Canada","city":"Alberta"},
{"id":"ems-95872481","name":"Bay County EMS","model":"Ram 3500","author":"F106Delta","title":"BayCounty 0001 2.jpg","source":"https://commons.wikimedia.org/wiki/File:BayCounty_0001_2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Florida"},
{"id":"ems-21489051","name":"Puščava Ambulance","model":"Volkswagen T5","author":"Eleassar","title":"Puščava, Mokronog- Trebelno - reševalno vozilo.jpg","source":"https://commons.wikimedia.org/wiki/File:Pu%C5%A1%C4%8Dava,_Mokronog-_Trebelno_-_re%C5%A1evalno_vozilo.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Slovenia","city":""},
{"id":"ems-41753864","name":"Orem Fire","model":"Chevrolet Silverado","author":"An Errant Knight","title":"Orem City ambulance, Utah.JPG","source":"https://commons.wikimedia.org/wiki/File:Orem_City_ambulance,_Utah.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-46742121","name":"Portugal Ambulance","model":"","author":"Dickelbers","title":"Portugal ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Portugal_ambulance.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Portugal","city":""},
{"id":"ems-12137871","name":"DRK Hattingen","model":"Citroën Jumper","author":"Frank Vincentz","title":"Hattingen - Martin-Luther-Straße 05 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Hattingen_-_Martin-Luther-Stra%C3%9Fe_05_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-17516752","name":"King County Medic 4","model":"Ford E-Series","author":"Deersirhc","title":"King County Medic 4.jpg","source":"https://commons.wikimedia.org/wiki/File:King_County_Medic_4.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":""},
{"id":"ems-18210488","name":"Ivaylovgrad Ambulance","model":"Volkswagen T5","author":"Bin im Garten","title":"Ivailovgrad PD 2011 21.JPG","source":"https://commons.wikimedia.org/wiki/File:Ivailovgrad_PD_2011_21.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Bulgaria","city":""},
{"id":"ems-91058296","name":"Omagh Ambulance","model":"Mercedes-Benz Sprinter","author":"Kenneth Allen","title":"Emergency call, Omagh (geograph 4014769).jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_call,_Omagh_(geograph_4014769).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":""},
{"id":"ems-158506816","name":"Amber Medical ZJ4701","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A Amber KTW ZJ4701@2.jpg","source":"https://commons.wikimedia.org/wiki/File:A_Amber_KTW_ZJ4701@2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hong Kong","city":""},
{"id":"ems-155887332","name":"Hospital Español de Mendoza","model":"","author":"Gemagallardo","title":"Ambulancia hospital español de mendoza.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_hospital_espa%C3%B1ol_de_mendoza.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Argentina","city":""},
{"id":"ems-115388890","name":"NYU Langone 3845","model":"Ford F-Series Super Duty","author":"Chris Sampson","title":"10532-EV-2 020918 CPS (51875449343).jpg","source":"https://commons.wikimedia.org/wiki/File:10532-EV-2_020918_CPS_(51875449343).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"New York City"},
{"id":"ems-27612949","name":"Savage Volunteer Fire 66","model":"International DuraStar","author":"Mwschaef","title":"SVFC Ambulance 66.JPG","source":"https://commons.wikimedia.org/wiki/File:SVFC_Ambulance_66.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":""},
{"id":"ems-26603570","name":"Dallas Fire Rescue 18","model":"Ford F-Series Super Duty","author":"Thomas R Machnitzki ( thomas machnitzki.com )","title":"Vehicles in Dallas TX 2013-06-08 007.jpg","source":"https://commons.wikimedia.org/wiki/File:Vehicles_in_Dallas_TX_2013-06-08_007.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United States","city":"Texas"},
{"id":"ems-91248642","name":"Ford Transit G53 EFY","model":"Ford Transit","author":"Richard Ash","title":"Ford Transit Hitop Ambulance reg. G53 EFY (1990).jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Transit_Hitop_Ambulance_reg._G53_EFY_(1990).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-17678428","name":"Talca Hospital","model":"Peugeot J5","author":"Qwerty242","title":"Peugeot J5 Combi.jpg","source":"https://commons.wikimedia.org/wiki/File:Peugeot_J5_Combi.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Chile","city":""},
{"id":"ems-149740358","name":"Visby Ambulance","model":"Mercedes-Benz Vito","author":"Bene Riobó","title":"Mercedes-Benz Vito Almedalen 2024.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Vito_Almedalen_2024.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-183668795","name":"SCDF A153","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX2093R A153@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX2093R_A153@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-10170359","name":"Fiat Ducato","model":"Fiat Ducato","author":"Giuseppe Bollanti","title":"Ambulanza 2010.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_2010.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulanza_2010.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-107287071","name":"Osaka General Medical Center","model":"","author":"lasta29","title":"Osaka General Medical Center DMAT Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Osaka_General_Medical_Center_DMAT_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Japan","city":""},
{"id":"ems-22016799","name":"Gothenburg Ambulance","model":"Mercedes-Benz Sprinter","author":"Albin Olsson","title":"Swedish Ambulance in Gothenburg.JPG","source":"https://commons.wikimedia.org/wiki/File:Swedish_Ambulance_in_Gothenburg.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Sweden","city":""},
{"id":"ems-183668797","name":"SCDF A112","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX2197A A112@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX2197A_A112@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-4156136","name":"Grady EMS","model":"Ford F-Series Super Duty","author":"Will.alexander at English Wikipedia","title":"Grady EMS ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Grady_EMS_ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Grady_EMS_ambulance.jpg#Licensing","country":"United States","city":""},
{"id":"ems-84127159","name":"PRF Suporte Avançado","model":"Renault Master II","author":"André Gustavo Stumpf from Brasília, Brasil","title":"Suporte Avançado de Vida (4860245318).jpg","source":"https://commons.wikimedia.org/wiki/File:Suporte_Avan%C3%A7ado_de_Vida_(4860245318).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Brazil","city":""},
{"id":"ems-28833841","name":"Põltsamaa Ambulance","model":"Volkswagen T5","author":"Raivo Suni","title":"Põltsamaa kiirabi.jpg","source":"https://commons.wikimedia.org/wiki/File:P%C3%B5ltsamaa_kiirabi.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Estonia","city":""},
{"id":"ems-48686009","name":"Santander Ambulance","model":"","author":"EEIM","title":"Ambulancia en el parque del agua Sder.jpeg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_en_el_parque_del_agua_Sder.jpeg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Colombia","city":""},
{"id":"ems-152314923","name":"FDNY 1432","model":"","author":"Kidfly182","title":"FDNY Ambulance 1432 001.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_1432_001.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-24824298","name":"DRK Bad Bentheim","model":"Mercedes-Benz Sprinter","author":"Frank Vincentz","title":"Bad Bentheim - Hofstiege - Schützenumzug 45 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Bad_Bentheim_-_Hofstiege_-_Sch%C3%BCtzenumzug_45_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-80145754","name":"Scottish Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Simftw","title":"EE img3550730.jpg","source":"https://commons.wikimedia.org/wiki/File:EE_img3550730.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-20158286","name":"Catalunya K-76","model":"","author":"AlfvanBeem","title":"Ambulancia K-76 Generalitat de Catalunya.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_K-76_Generalitat_de_Catalunya.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-38823651","name":"QATB Holden HQ","model":"1972 Holden HQ","author":"sv1ambo","title":"1972 Holden HQ 1 Tonner ambulance (5340715963).jpg","source":"https://commons.wikimedia.org/wiki/File:1972_Holden_HQ_1_Tonner_ambulance_(5340715963).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38827599","name":"Paramedical Services","model":"1988 Ford F-250","author":"sv1ambo","title":"1988 Ford F-250 ambulance - Paramedical Services (5307371929).jpg","source":"https://commons.wikimedia.org/wiki/File:1988_Ford_F-250_ambulance_-_Paramedical_Services_(5307371929).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-84886286","name":"Croce Rossa Parma","model":"","author":"Chris Olszewski","title":"Ambulance of the Italian Red Cross in Parma, 2019.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_of_the_Italian_Red_Cross_in_Parma,_2019.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-7563599","name":"Heath Fire Medic 9","model":"International DuraStar","author":"Ibagli","title":"Heath, Ohio Fire Department Medic 9.JPG","source":"https://commons.wikimedia.org/wiki/File:Heath,_Ohio_Fire_Department_Medic_9.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Heath,_Ohio_Fire_Department_Medic_9.JPG#Licensing","country":"United States","city":"Ohio"},
{"id":"ems-8135488","name":"Citywide Mobile Response 756","model":"Ford E-Series","author":"Henryh1624","title":"Private Ambulance New York City NYC.JPG","source":"https://commons.wikimedia.org/wiki/File:Private_Ambulance_New_York_City_NYC.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United States","city":"New York City"},
{"id":"ems-55117610","name":"Indonesia Ambulance","model":"","author":"AWG97","title":"Indonesian ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Indonesian_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Indonesia","city":""},
{"id":"ems-25216346","name":"Mělník Ambulance","model":"Volkswagen Transporter","author":"Kacir","title":"Sanitka Melnik.jpg","source":"https://commons.wikimedia.org/wiki/File:Sanitka_Melnik.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-27485260","name":"Kemer Ambulance","model":"Mercedes-Benz Sprinter","author":"Барвенковский","title":"Скорая помощь в Кемере.JPG","source":"https://commons.wikimedia.org/wiki/File:%D0%A1%D0%BA%D0%BE%D1%80%D0%B0%D1%8F_%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D1%8C_%D0%B2_%D0%9A%D0%B5%D0%BC%D0%B5%D1%80%D0%B5.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Turkey","city":""},
{"id":"ems-26108105","name":"USIM Ambulance","model":"Toyota HiAce","author":"StraComm USIM","title":"USIM - Health.jpg","source":"https://commons.wikimedia.org/wiki/File:USIM_-_Health.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Malaysia","city":""},
{"id":"ems-24565381","name":"Protection Civile Paris","model":"Renault Master II","author":"Jesmar","title":"Ambulance Protection Civile Paris Gambetta P1010477.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Protection_Civile_Paris_Gambetta_P1010477.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-155069521","name":"Cardiomóvil","model":"Mercedes-Benz Sprinter","author":"Marinna","title":"Cardiomóvil en 2024.jpg","source":"https://commons.wikimedia.org/wiki/File:Cardiom%C3%B3vil_en_2024.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Uruguay","city":""},
{"id":"ems-118537015","name":"Misericordia Valdarno","model":"","author":"Walter Giannetti","title":"Ambulanza Misericordia di San Giovanni Valdarno 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Misericordia_di_San_Giovanni_Valdarno_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-147073156","name":"SAMU Catanduva","model":"","author":"Guilhermerrrr","title":"Unidade de Suporte Avançado SAMU Catanduva.jpg","source":"https://commons.wikimedia.org/wiki/File:Unidade_de_Suporte_Avan%C3%A7ado_SAMU_Catanduva.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Brazil","city":""},
{"id":"ems-163096407","name":"Wuhan Shunjie","model":"Ford Transit","author":"廣九直通車","title":"A 武汉顺捷非急救转运中心 NKTW 鄂AT37U8@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_%E6%AD%A6%E6%B1%89%E9%A1%BA%E6%8D%B7%E9%9D%9E%E6%80%A5%E6%95%91%E8%BD%AC%E8%BF%90%E4%B8%AD%E5%BF%83_NKTW_%E9%84%82AT37U8@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"China","city":""},
{"id":"ems-31942854","name":"Kyowa Ambulance","model":"Volkswagen T2","author":"副局長","title":"Kyouwa amb.jpg","source":"https://commons.wikimedia.org/wiki/File:Kyouwa_amb.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-153912529","name":"FDNY 1389","model":"","author":"Kidfly182","title":"FDNY Ambulance 1389 001.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_1389_001.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-90753175","name":"Scottish Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Paul Townley from Flickr","title":"Scottish Amb Service - 49224638837.jpg","source":"https://commons.wikimedia.org/wiki/File:Scottish_Amb_Service_-_49224638837.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"Scotland"},
{"id":"ems-35680568","name":"Kurume Ambulance","model":"Mercedes-Benz Sprinter","author":"副局長","title":"Amb7 kurumeHP.jpg","source":"https://commons.wikimedia.org/wiki/File:Amb7_kurumeHP.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-20158290","name":"SEM Y98","model":"","author":"Alf van Beem","title":"Ambulancia SEM emergencies mediques car Y98 pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_SEM_emergencies_mediques_car_Y98_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-17673070","name":"Wellington Free Ambulance 441","model":"Mercedes-Benz Sprinter","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance - 441 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_-_441_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-149647866","name":"Croce Rossa Torino","model":"","author":"Kyah117","title":"Ambulanza Croce Rossa - Torino.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Croce_Rossa_-_Torino.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Italy","city":""},
{"id":"ems-35680578","name":"Nissan Patient Transport","model":"Nissan","author":"副局長","title":"HP hansousya.jpg","source":"https://commons.wikimedia.org/wiki/File:HP_hansousya.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-121271830","name":"Arefu Ambulance","model":"Volkswagen T5","author":"-wuppertaler","title":"ROM Arefu Transfagarasan 04.jpg","source":"https://commons.wikimedia.org/wiki/File:ROM_Arefu_Transfagarasan_04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Romania","city":""},
{"id":"ems-11827182","name":"Neonatal Emergency Ambulance","model":"Mercedes-Benz Vario","author":"Luv","title":"Neugeborenen Notarzt.jpg","source":"https://commons.wikimedia.org/wiki/File:Neugeborenen_Notarzt.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":"Bavaria"},
{"id":"ems-4209636","name":"Bremach Ambulance","model":"Bremach","author":"Bremach","title":"Ambulanza Bremach.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Bremach.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulanza_Bremach.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-16180356","name":"ASČR Ambulance","model":"Volkswagen Crafter","author":"autor: ŠJů, Wikimedia Commons","title":"Plaňanská, záchranná služba ASČR.jpg","source":"https://commons.wikimedia.org/wiki/File:Pla%C5%88ansk%C3%A1,_z%C3%A1chrann%C3%A1_slu%C5%BEba_AS%C4%8CR.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-117594263","name":"FDNY 317","model":"","author":"Kidfly182","title":"FDNY Ambulance 317.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_317.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-146098289","name":"Toscana 112","model":"Volkswagen Crafter","author":"Carnby","title":"Ambulanza Toscana 112.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanza_Toscana_112.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-68920736","name":"Manti Ambulance","model":"Ford F-Series Super Duty","author":"An Errant Knight","title":"Manti ambulance in Manti, Utah, Jun 16.jpg","source":"https://commons.wikimedia.org/wiki/File:Manti_ambulance_in_Manti,_Utah,_Jun_16.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-5130885","name":"Charlottesville CARS","model":"Ford F-Series Super Duty","author":"Rtruo85","title":"CARS 1.jpg","source":"https://commons.wikimedia.org/wiki/File:CARS_1.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:CARS_1.jpg#Licensing","country":"United States","city":"Virginia"},
{"id":"ems-145441552","name":"Meximieux Ambulance","model":"","author":"Benoît Prieur","title":"Une ambulance de Meximieux à l'hôpital de la Croix-Rousse en février 2024.jpg","source":"https://commons.wikimedia.org/wiki/File:Une_ambulance_de_Meximieux_%C3%A0_l%27h%C3%B4pital_de_la_Croix-Rousse_en_f%C3%A9vrier_2024.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-44973342","name":"British Red Cross","model":"Land Rover","author":"Harry Mitchell","title":"Red Cross Land Rover (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Red_Cross_Land_Rover_(1).jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-28131136","name":"Montréal Ambulance","model":"Chevrolet Express","author":"Mtlfiredude","title":"MontrealAmbo.jpg","source":"https://commons.wikimedia.org/wiki/File:MontrealAmbo.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Canada","city":""},
{"id":"ems-179196535","name":"DFSK Gelora-E","model":"DFSK Gelora-E","author":"Sulthan Naufal","title":"DFSK Gelora-E B-Type Ambulance Electric Car.jpg","source":"https://commons.wikimedia.org/wiki/File:DFSK_Gelora-E_B-Type_Ambulance_Electric_Car.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Indonesia","city":""},
{"id":"ems-41407072","name":"Madrid Ambulance","model":"","author":"Dickelbers","title":"Ambulances in Madrid.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulances_in_Madrid.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":"Madrid"},
{"id":"ems-60303572","name":"French Ambulance DP-042-ML","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"DP-042-ML 070414 CPS (24328196502).jpg","source":"https://commons.wikimedia.org/wiki/File:DP-042-ML_070414_CPS_(24328196502).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"France","city":""},
{"id":"ems-825110","name":"Bedford A&E Ambulance","model":"Mercedes-Benz Sprinter","author":"User:Benjah-bmm27","title":"Bedford-A&E-ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Bedford-A%26E-ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Bedford-A%26E-ambulance.jpg#Licensing","country":"United Kingdom","city":"England"},
{"id":"ems-161116759","name":"Amber Medical ZJ5758","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A Amber KTW ZJ5758.jpg","source":"https://commons.wikimedia.org/wiki/File:A_Amber_KTW_ZJ5758.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hong Kong","city":""},
{"id":"ems-58565543","name":"Richland Hills Fire Medic 291","model":"Ford F-Series Super Duty","author":"Whiskey5jda","title":"Medic 291.jpg","source":"https://commons.wikimedia.org/wiki/File:Medic_291.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"Texas"},
{"id":"ems-29023889","name":"Wysokie Mazowieckie Ambulance","model":"","author":"Henryk Borawski","title":"Ambulans Wysokie Maz..jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_Wysokie_Maz..jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-28401571","name":"DRK Ortenau","model":"Volkswagen","author":"Alf van Beem","title":"VW Ambulance Deutsches Rotes Kreuz, Rettungsdienst Ortenau pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:VW_Ambulance_Deutsches_Rotes_Kreuz,_Rettungsdienst_Ortenau_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-29579566","name":"SAMU 67 Strasbourg","model":"Renault Master","author":"Kevin. B","title":"Renault Master SMUR, SAMU 67, Strasbourg - octobre 2013.jpg","source":"https://commons.wikimedia.org/wiki/File:Renault_Master_SMUR,_SAMU_67,_Strasbourg_-_octobre_2013.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-11101319","name":"Kraków Ambulance","model":"Ford Transit","author":"SuperTank17","title":"Ford Transit VI-based ambulance on Mickiewicza avenue in Kraków.jpg","source":"https://commons.wikimedia.org/wiki/File:Ford_Transit_VI-based_ambulance_on_Mickiewicza_avenue_in_Krak%C3%B3w.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-19633130","name":"Prague Private Ambulance","model":"Volkswagen T5","author":"Kevin.B","title":"Private ambulance in Prague.JPG","source":"https://commons.wikimedia.org/wiki/File:Private_ambulance_in_Prague.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-41514600","name":"DRK Zuzenhausen","model":"Mercedes-Benz Sprinter","author":"Radosław Drożdżewski (Zwiadowca21)","title":"Zuzenhausen - Ambulance Deutsches Rotes Kreuz Mercedes-Benz HD-BS 8866 2015-07-11 19-42-51.JPG","source":"https://commons.wikimedia.org/wiki/File:Zuzenhausen_-_Ambulance_Deutsches_Rotes_Kreuz_Mercedes-Benz_HD-BS_8866_2015-07-11_19-42-51.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-26117551","name":"DRK Südpfalz","model":"Volkswagen T5","author":"Alf van Beem","title":"VW DRK-Rettungsdienst Südpfalz pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:VW_DRK-Rettungsdienst_S%C3%BCdpfalz_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-45134937","name":"DRK Freiburg T5","model":"Volkswagen T5","author":"Alf van Beem","title":"VW Deutsches Rotes Kreuz - Rettungsdienst Freiburg.jpg","source":"https://commons.wikimedia.org/wiki/File:VW_Deutsches_Rotes_Kreuz_-_Rettungsdienst_Freiburg.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-70217353","name":"Kołobrzeg Ambulance","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Kołobrzeg - Ambulans -Mercedes Benz Sprinter - ZKL 01272 - 2015-11-09 12-30-01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ko%C5%82obrzeg_-_Ambulans_-Mercedes_Benz_Sprinter_-_ZKL_01272_-_2015-11-09_12-30-01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-88427807","name":"DRK Cannstatt 1/83-10","model":"Mercedes-Benz Sprinter","author":"Thilo Parg","title":"RTW Cannstatt.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_Cannstatt.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-43197877","name":"Team Heidelberg","model":"Volkswagen T5","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Neckargemünd - Volkswagen Team Heidelberg Ambulance 2015-09-11 18-11-47.JPG","source":"https://commons.wikimedia.org/wiki/File:Neckargem%C3%BCnd_-_Volkswagen_Team_Heidelberg_Ambulance_2015-09-11_18-11-47.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-20158334","name":"Frish Ambulance","model":"Ford","author":"Alf van Beem","title":"Ford ambulanz Frish and a VW ambulanz.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_ambulanz_Frish_and_a_VW_ambulanz.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-8450613","name":"Kamień Pomorski Ambulance","model":"Mercedes-Benz Sprinter","author":"Radosław Drożdżewski (Zwiadowca21)","title":"Mercedes-Benz Sprinter - Ambulans Kamień Pomorski.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_-_Ambulans_Kamie%C5%84_Pomorski.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-110767328","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"crash71100","title":"Mercedes Sprinter Ambulance (49761337746).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Sprinter_Ambulance_(49761337746).jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-26758905","name":"DRK Hamburg","model":"Mercedes-Benz Sprinter","author":"Huhu Uet","title":"RTW Deutsches Rotes Kreuz Hamburg 02.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_Deutsches_Rotes_Kreuz_Hamburg_02.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Germany","city":""},
{"id":"ems-1247829","name":"Dortmund RTW","model":"Mercedes-Benz Sprinter","author":"Zombi - Sven Rüding","title":"DortmundRTW.jpg","source":"https://commons.wikimedia.org/wiki/File:DortmundRTW.jpg","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5","country":"Germany","city":""},
{"id":"ems-38271375","name":"DRK Rellingen","model":"Mercedes-Benz Sprinter","author":"Huhu Uet","title":"RTW Deutsches Rotes Kreuz Rellingen.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_Deutsches_Rotes_Kreuz_Rellingen.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Germany","city":""},
{"id":"ems-60336975","name":"Korean Ambulance 70-4470","model":"","author":"廣九直通車","title":"A RTW 70-4470@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_RTW_70-4470@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"South Korea","city":""},
{"id":"ems-28889892","name":"Mitsubishi L300","model":"Mitsubishi L300","author":"Ominae","title":"L300 Ambulance Philippines side view.JPG","source":"https://commons.wikimedia.org/wiki/File:L300_Ambulance_Philippines_side_view.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Philippines","city":""},
{"id":"ems-39373410","name":"Singapore Emergency Ambulance","model":"Mercedes-Benz Sprinter","author":"Photo by CEphoto, Uwe Aranas or alternatively © CEphoto, Uwe Aranas","title":"Singapore Central-Fire-Station-04.jpg","source":"https://commons.wikimedia.org/wiki/File:Singapore_Central-Fire-Station-04.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-5807868","name":"Töölö Hospital","model":"Mercedes-Benz Vito","author":"Hehkuviini","title":"Toolon sairaala 1.JPG","source":"https://commons.wikimedia.org/wiki/File:Toolon_sairaala_1.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":""},
{"id":"ems-45341938","name":"Chapala Fire","model":"Ford E-Series","author":"AlejandroLinaresGarcia","title":"2015ConstitutionDayChapala 87.JPG","source":"https://commons.wikimedia.org/wiki/File:2015ConstitutionDayChapala_87.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Mexico","city":""},
{"id":"ems-31461368","name":"Białystok Transport T","model":"","author":"Henryk Borawski","title":"Ambulans transportowy T w Białymstoku 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_transportowy_T_w_Bia%C5%82ymstoku_1.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-41373883","name":"DRK Sinsheim","model":"Mercedes-Benz Sprinter","author":"Radosław Drożdżewski (Zwiadowca21)","title":"Siensheim - Mercedes-Benz Sprinter Deutsches Rotes Kreuz HD RK 51.JPG","source":"https://commons.wikimedia.org/wiki/File:Siensheim_-_Mercedes-Benz_Sprinter_Deutsches_Rotes_Kreuz_HD_RK_51.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-121254708","name":"Semmelweis Neonatal Ambulance","model":"Mercedes-Benz Sprinter","author":"Sir Morosus","title":"Semmelweis University 1st Department of Paediatrics - premature ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Semmelweis_University_1st_Department_of_Paediatrics_-_premature_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-14792687","name":"Moravian-Silesian EMS","model":"Mercedes-Benz Sprinter","author":"Radim Holiš","title":"Zdravotnická záchranná služba Moravskoslezského kraje (02).JPG","source":"https://commons.wikimedia.org/wiki/File:Zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Moravskoslezsk%C3%A9ho_kraje_(02).JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-60303183","name":"St John RX04 UGZ","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"RX04UGZ 110410 CPS (4520226393).jpg","source":"https://commons.wikimedia.org/wiki/File:RX04UGZ_110410_CPS_(4520226393).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-60303290","name":"East of England Colchester","model":"Ford Transit","author":"Chris Sampson","title":"COLCHESTER SNOW 050212-289 CPS (6825260241).jpg","source":"https://commons.wikimedia.org/wiki/File:COLCHESTER_SNOW_050212-289_CPS_(6825260241).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-134720113","name":"Orrskogen Ambulance","model":"","author":"AleWi","title":"Ambulans, Orrskogen, 20230718 - 05.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans,_Orrskogen,_20230718_-_05.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-7874430","name":"Utica Medic 469","model":"Ford E-Series","author":"Ibagli","title":"Utica, OH Medic 469.JPG","source":"https://commons.wikimedia.org/wiki/File:Utica,_OH_Medic_469.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Utica,_OH_Medic_469.JPG#Licensing","country":"United States","city":"Ohio"},
{"id":"ems-76952395","name":"Nissan NV350 Caravan","model":"Nissan NV350 Caravan","author":"Tokumeigakarinoaoshima","title":"The frontview of Nissan NV350 CARAVAN VAN (E26) used as an amburance of Meisei No.2 Hospital.jpg","source":"https://commons.wikimedia.org/wiki/File:The_frontview_of_Nissan_NV350_CARAVAN_VAN_(E26)_used_as_an_amburance_of_Meisei_No.2_Hospital.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-110087832","name":"FDNY 2056","model":"Ford E-Series","author":"Tdorante10","title":"Union Tpke 168 St td (2021-09-12) 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Union_Tpke_168_St_td_(2021-09-12)_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-9554540","name":"Columbus Fire Medic 1","model":"International DuraStar","author":"Ibagli","title":"Columbus Fire Medic 1.JPG","source":"https://commons.wikimedia.org/wiki/File:Columbus_Fire_Medic_1.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Columbus_Fire_Medic_1.JPG#Licensing","country":"United States","city":"Ohio"},
{"id":"ems-23996916","name":"Morro Jable Ambulance","model":"Volkswagen LT","author":"Frank Vincentz","title":"Pájara Morro Jable - Avenida del Saladar - carnival 002 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:P%C3%A1jara_Morro_Jable_-_Avenida_del_Saladar_-_carnival_002_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Spain","city":""},
{"id":"ems-183668973","name":"Mount Elizabeth Novena Hospital","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A NKTW SND3640X.jpg","source":"https://commons.wikimedia.org/wiki/File:A_NKTW_SND3640X.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-64328701","name":"Palma Patient Transport","model":"","author":"Dickelbers","title":"Ambulancia in Palma (Mallorca) 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_in_Palma_(Mallorca)_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Spain","city":""},
{"id":"ems-17219837","name":"Queensland Bariatric Ambulance","model":"","author":"Karamazou at English Wikipedia","title":"QAS Bariatric Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:QAS_Bariatric_Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:QAS_Bariatric_Ambulance.jpg#Licensing","country":"Australia","city":""},
{"id":"ems-17672865","name":"Wellington Free Ambulance DAF","model":"DAF","author":"111 Emergency from New Zealand","title":"Wellington Free Ambulance DAF - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:Wellington_Free_Ambulance_DAF_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-115515036","name":"DMAT Patient Transport","model":"Nissan","author":"副局長","title":"DMAT-1020885.jpg","source":"https://commons.wikimedia.org/wiki/File:DMAT-1020885.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-58929083","name":"Liège Ambulance","model":"Renault Trafic III","author":"Jean Housen","title":"20170515 15 liege.jpg","source":"https://commons.wikimedia.org/wiki/File:20170515_15_liege.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-32214029","name":"Białystok Transport S","model":"","author":"Henryk Borawski","title":"Ambulans transportowy S w Białymstoku 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_transportowy_S_w_Bia%C5%82ymstoku_1.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-58159782","name":"Sycuan Fire Department","model":"","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"Sycuan Band of the Kumeyaay Nation Fire Department Paramedic M63 (23272763913).jpg","source":"https://commons.wikimedia.org/wiki/File:Sycuan_Band_of_the_Kumeyaay_Nation_Fire_Department_Paramedic_M63_(23272763913).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"California"},
{"id":"ems-46471277","name":"1966 Bedford J1","model":"1966 Bedford J1","author":"DeFacto","title":"Bedford J1 Ambulance 1966.jpg","source":"https://commons.wikimedia.org/wiki/File:Bedford_J1_Ambulance_1966.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-15890574","name":"DRK RN 4 85-2","model":"Volkswagen T5","author":"4028mdk09","title":"RN 4 85-2 Rettungswagen.JPG","source":"https://commons.wikimedia.org/wiki/File:RN_4_85-2_Rettungswagen.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-39652941","name":"Boncelles Ambulance","model":"Volkswagen Crafter","author":"Jean Housen","title":"20150418 boncelles092.JPG","source":"https://commons.wikimedia.org/wiki/File:20150418_boncelles092.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-60303793","name":"London LK65 CWV","model":"Renault Master III","author":"Chris Sampson","title":"LK65CWV 030516 CPS (34800616525).jpg","source":"https://commons.wikimedia.org/wiki/File:LK65CWV_030516_CPS_(34800616525).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"London"},
{"id":"ems-39673144","name":"Angeles City Ambulance","model":"Mazda Bongo Friendee","author":"Judgefloro","title":"9217jfNinoy Aquino Hall Angeles Cityfvf 04.JPG","source":"https://commons.wikimedia.org/wiki/File:9217jfNinoy_Aquino_Hall_Angeles_Cityfvf_04.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-80807768","name":"Springville Ambulance 42","model":"Ford F-Series Super Duty","author":"An Errant Knight","title":"Springville ambulance 42 in Springville, Utah, Jul 16.jpg","source":"https://commons.wikimedia.org/wiki/File:Springville_ambulance_42_in_Springville,_Utah,_Jul_16.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-2488927","name":"Crown Heights Hatzalah","model":"Ford E-Series","author":"I, Tariqabjotu","title":"Hatzalah.jpg","source":"https://commons.wikimedia.org/wiki/File:Hatzalah.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"United States","city":"New York City"},
{"id":"ems-4676607","name":"INEM","model":"","author":"Danywiki","title":"Sbv.JPG","source":"https://commons.wikimedia.org/wiki/File:Sbv.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Sbv.JPG#Licensing","country":"Portugal","city":""},
{"id":"ems-5130948","name":"Henrico Fire Medic 5","model":"Freightliner M2","author":"Rtruo85","title":"Henrico fm5 desktop.jpg","source":"https://commons.wikimedia.org/wiki/File:Henrico_fm5_desktop.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Henrico_fm5_desktop.jpg#Licensing","country":"United States","city":"Virginia"},
{"id":"ems-88887914","name":"Fairlawn Fire Medic 3621","model":"International DuraStar","author":"Raymond Wambsgans","title":"Fairlawn Fire Medic 3621 - 11198795835.jpg","source":"https://commons.wikimedia.org/wiki/File:Fairlawn_Fire_Medic_3621_-_11198795835.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"Ohio"},
{"id":"ems-79464863","name":"DRK Wiesloch","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Wiesloch - Deutsches Rotes Kreuz - Mercedes-Benz Sprinter (2014) - HD-BS 8890 - 2019-06-02 11-52-52.jpg","source":"https://commons.wikimedia.org/wiki/File:Wiesloch_-_Deutsches_Rotes_Kreuz_-_Mercedes-Benz_Sprinter_(2014)_-_HD-BS_8890_-_2019-06-02_11-52-52.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-178946742","name":"St John Ambulance","model":"MAN TGE","author":"Paul Townley from Merseyside, UK","title":"StJohnsAmbulance.jpg","source":"https://commons.wikimedia.org/wiki/File:StJohnsAmbulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:StJohnsAmbulance.jpg#Licensing","country":"United Kingdom","city":""},
{"id":"ems-32257758","name":"Białystok P5","model":"","author":"Henryk Borawski","title":"Ambulans P5 w Białymstoku.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_P5_w_Bia%C5%82ymstoku.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-130722085","name":"Brazilian Ambulance","model":"","author":"Sintegrity","title":"Ambulância - Brasil 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambul%C3%A2ncia_-_Brasil_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Brazil","city":""},
{"id":"ems-54179646","name":"Humber Super Snipe","model":"1964 Humber Super Snipe","author":"Sicnag","title":"1964 Humber Super Snipe Series V Ambulance (30530316770).jpg","source":"https://commons.wikimedia.org/wiki/File:1964_Humber_Super_Snipe_Series_V_Ambulance_(30530316770).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38829999","name":"ACT Ambulance Service","model":"1995 GMC 2500 SLE","author":"sv1ambo","title":"1995 GMC 2500 SLE ambulance (14703570127).jpg","source":"https://commons.wikimedia.org/wiki/File:1995_GMC_2500_SLE_ambulance_(14703570127).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38830005","name":"NSW Ambulance 277","model":"1996 GMC 2500","author":"sv1ambo","title":"1996 GMC 2500 ambulance (5350700490).jpg","source":"https://commons.wikimedia.org/wiki/File:1996_GMC_2500_ambulance_(5350700490).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-56813494","name":"Whatcom Medic One M2","model":"Ford E-Series","author":"Alex Smith from Fort Collins, CO, United States","title":"Whatcom Medic One- M2 Ambulance (17041538570).jpg","source":"https://commons.wikimedia.org/wiki/File:Whatcom_Medic_One-_M2_Ambulance_(17041538570).jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":""},
{"id":"ems-57758039","name":"UMKE Ambulance","model":"","author":"CeeGee","title":"UMKE-Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:UMKE-Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Turkey","city":""},
{"id":"ems-108232254","name":"Akron Fire Medic 4","model":"Ford E350","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Akron Fire Department Medic 4 Wheeled Coach Ford E350 (48722841228).jpg","source":"https://commons.wikimedia.org/wiki/File:Akron_Fire_Department_Medic_4_Wheeled_Coach_Ford_E350_(48722841228).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-150817512","name":"FDNY 2221","model":"","author":"Kidfly182","title":"FDNY Ambulance 2221.jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_2221.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-2829796","name":"Sušice Ambulance","model":"Volkswagen T5","author":"GuentherZ","title":"GuentherZ 2007-09-24 1167 Susice Ambulanzfahrzeug.jpg","source":"https://commons.wikimedia.org/wiki/File:GuentherZ_2007-09-24_1167_Susice_Ambulanzfahrzeug.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Czechia","city":""},
{"id":"ems-75519378","name":"Servicios Sanitarios A Coruña","model":"Volkswagen Crafter","author":"Antonio Vera","title":"ServiciosSanitariosACoruña(6340-HKF) - Flickr - antoniovera1.jpg","source":"https://commons.wikimedia.org/wiki/File:ServiciosSanitariosACoru%C3%B1a(6340-HKF)_-_Flickr_-_antoniovera1.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Spain","city":""},
{"id":"ems-16473539","name":"TransCare 905","model":"Ford E-Series","author":"English836 at English Wikipedia","title":"TransCare 905.jpg","source":"https://commons.wikimedia.org/wiki/File:TransCare_905.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York State"},
{"id":"ems-11469873","name":"Fratellanza Militare Firenze 69","model":"Volkswagen Crafter","author":"User:Mattes","title":"Firenze - ambulanza Fratellanza Militare Firenze (no. 69).jpg","source":"https://commons.wikimedia.org/wiki/File:Firenze_-_ambulanza_Fratellanza_Militare_Firenze_(no._69).jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Firenze_-_ambulanza_Fratellanza_Militare_Firenze_(no._69).jpg#Licensing","country":"Italy","city":""},
{"id":"ems-32042013","name":"1972 Ford Transit","model":"1972 Ford Transit","author":"allen watkin from London, UK","title":"Old ambulance (1392100813).jpg","source":"https://commons.wikimedia.org/wiki/File:Old_ambulance_(1392100813).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-11125692","name":"Barska Street Ambulance","model":"Mercedes-Benz Sprinter","author":"SuperTank17","title":"Mercedes-Benz Sprinter (1995) ambluance on Barska street in Kraków.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_(1995)_ambluance_on_Barska_street_in_Krak%C3%B3w.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-12689385","name":"Lower East Side Hatzalah","model":"Ford E-Series","author":"Bazman1987","title":"USA,NewYork,LowerEastSideHatzalah.jpg","source":"https://commons.wikimedia.org/wiki/File:USA,NewYork,LowerEastSideHatzalah.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-16186983","name":"Darmstadt Intensive Care","model":"Mercedes-Benz Atego","author":"Peter Stehlik PS-2507","title":"Intensivtransport Darmstadt.jpg","source":"https://commons.wikimedia.org/wiki/File:Intensivtransport_Darmstadt.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-5827282","name":"DRK Patient Transport","model":"Ford Transit","author":"Zombi - Sven Rüding","title":"KTW 4 breit.jpg","source":"https://commons.wikimedia.org/wiki/File:KTW_4_breit.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-85458562","name":"Macau Red Cross","model":"Toyota HiMedic","author":"Lok meng wa SS","title":"Macau Red Cross Toyota HiMedic ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Macau_Red_Cross_Toyota_HiMedic_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Macao","city":""},
{"id":"ems-75506512","name":"Dhaka Ambulance","model":"Toyota HiAce","author":"Shadman Samee from Dhaka, Bangladesh","title":"Bangladesh Toyota HiAce H100 Civil Ambulance (23725046225).jpg","source":"https://commons.wikimedia.org/wiki/File:Bangladesh_Toyota_HiAce_H100_Civil_Ambulance_(23725046225).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Bangladesh","city":""},
{"id":"ems-151972867","name":"Ustka Ambulance","model":"Volkswagen Crafter","author":"Klapka paradaja","title":"Ambulans przed szpitalem uzdrowiskowym w Ustce 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_przed_szpitalem_uzdrowiskowym_w_Ustce_01.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Poland","city":""},
{"id":"ems-113795812","name":"Tomaszów Private Ambulance","model":"Volkswagen T5","author":"WrS.tm.pl","title":"Private medical emergency ambulance in Tomaszów Mazowiecki, Poland.jpg","source":"https://commons.wikimedia.org/wiki/File:Private_medical_emergency_ambulance_in_Tomasz%C3%B3w_Mazowiecki,_Poland.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Private_medical_emergency_ambulance_in_Tomasz%C3%B3w_Mazowiecki,_Poland.jpg#Licensing","country":"Poland","city":""},
{"id":"ems-75506620","name":"Bangladesh Ambulance","model":"Toyota HiAce","author":"Shadman Samee from Dhaka, Bangladesh","title":"Toyota Hiace ambulance, Bangladesh. (30372135556).jpg","source":"https://commons.wikimedia.org/wiki/File:Toyota_Hiace_ambulance,_Bangladesh._(30372135556).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Bangladesh","city":""},
{"id":"ems-84031493","name":"GARD Ambulance","model":"Mercedes-Benz Sprinter","author":"Jack7011","title":"RTW GARD.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_GARD.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-63977970","name":"Warsaw Ambulance","model":"Renault Master","author":"MichalPL","title":"Renault Master ambulance in Warsaw, Poland 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Renault_Master_ambulance_in_Warsaw,_Poland_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-118239237","name":"Nissan Paramedic","model":"Nissan Paramedic","author":"Tokumeigakarinoaoshima","title":"Nissan Paramedic (3BF-CS8E26).jpg","source":"https://commons.wikimedia.org/wiki/File:Nissan_Paramedic_(3BF-CS8E26).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-124672025","name":"Osaka Fire Department","model":"Nissan Paramedic","author":"Tokumeigakarinoaoshima","title":"The rearview of Nissan PARAMEDIC (3BF-CS8E26) used as an OSAKA FIRE DEPT. AMBULANCE.jpg","source":"https://commons.wikimedia.org/wiki/File:The_rearview_of_Nissan_PARAMEDIC_(3BF-CS8E26)_used_as_an_OSAKA_FIRE_DEPT._AMBULANCE.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-155119805","name":"Nagasaki Fire Department","model":"Toyota HiMedic","author":"S5A-0043","title":"(JPN-Nagasaki) Nagasaki Fire Department Toyota HiMedic 長崎800さ9285 2024-11-12.jpg","source":"https://commons.wikimedia.org/wiki/File:(JPN-Nagasaki)_Nagasaki_Fire_Department_Toyota_HiMedic_%E9%95%B7%E5%B4%8E800%E3%81%959285_2024-11-12.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Japan","city":""},
{"id":"ems-70949514","name":"Nagaoka Fire Department","model":"Toyota","author":"Rebirth10","title":"Nagaoka City TOYOTA Ambulance Front.jpg","source":"https://commons.wikimedia.org/wiki/File:Nagaoka_City_TOYOTA_Ambulance_Front.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-155260297","name":"Osaka Fire Department","model":"Toyota HiMedic","author":"S5A-0043","title":"(JPN-Osaka) Osaka Fire Department Toyota HiMedic なにわ800せ2399 2024-11-17.jpg","source":"https://commons.wikimedia.org/wiki/File:(JPN-Osaka)_Osaka_Fire_Department_Toyota_HiMedic_%E3%81%AA%E3%81%AB%E3%82%8F800%E3%81%9B2399_2024-11-17.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Japan","city":""},
{"id":"ems-2914853","name":"Warsaw Ambulance","model":"Mercedes-Benz Sprinter","author":"Alina Zienowicz Ala z","title":"POL Warsaw Ambulances001.JPG","source":"https://commons.wikimedia.org/wiki/File:POL_Warsaw_Ambulances001.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Poland","city":""},
{"id":"ems-150095799","name":"New Zealand Emergency Ambulance","model":"Mercedes-Benz Sprinter","author":"Dmattez","title":"Mercedes Sprinter 2023.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Sprinter_2023.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"New Zealand","city":""},
{"id":"ems-82150527","name":"Sapporo Fire Bureau","model":"Toyota HiMedic","author":"Triangle-Heart","title":"Sapporo Fire Bureau Spare Ambulance Toyota Himedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Sapporo_Fire_Bureau_Spare_Ambulance_Toyota_Himedic.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-177386893","name":"Saitama Tobu Fire 1","model":"Toyota HiMedic","author":"Ypy31","title":"Saitama Tobu Fire Bureau Kyukyu Saitama Tobu 1 Toyota Himedic TRH226S.jpg","source":"https://commons.wikimedia.org/wiki/File:Saitama_Tobu_Fire_Bureau_Kyukyu_Saitama_Tobu_1_Toyota_Himedic_TRH226S.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Japan","city":""},
{"id":"ems-72131859","name":"Varaždin Ambulance","model":"","author":"Nxr-at","title":"Ambulances in Croatia VZ Varaždin.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulances_in_Croatia_VZ_Vara%C5%BEdin.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Croatia","city":""},
{"id":"ems-177387919","name":"Saitama Tobu Fire Shiraoka 2","model":"Toyota HiMedic","author":"Ypy31","title":"Saitama Tobu Fire Bureau Kyukyu Shiraoka 2 Toyota Himedic TRH226S.jpg","source":"https://commons.wikimedia.org/wiki/File:Saitama_Tobu_Fire_Bureau_Kyukyu_Shiraoka_2_Toyota_Himedic_TRH226S.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Japan","city":""},
{"id":"ems-189716094","name":"Kungsträdgården Ambulance","model":"","author":"AleWi","title":"Kungsträdgården, ambulans - 20260418 - 05.jpg","source":"https://commons.wikimedia.org/wiki/File:Kungstr%C3%A4dg%C3%A5rden,_ambulans_-_20260418_-_05.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-75506551","name":"Labaid Ambulance Service","model":"Toyota HiMedic","author":"Shadman Samee from Dhaka, Bangladesh","title":"Labaid Ambulance service's Toyota HiMedic (24844941151).jpg","source":"https://commons.wikimedia.org/wiki/File:Labaid_Ambulance_service%27s_Toyota_HiMedic_(24844941151).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Bangladesh","city":""},
{"id":"ems-26780579","name":"Otmíče Ambulance","model":"Volkswagen T5","author":"Honza Groh ( Jagro )","title":"Otmíče, 08.jpg","source":"https://commons.wikimedia.org/wiki/File:Otm%C3%AD%C4%8De,_08.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-21324897","name":"Porto Ambulance","model":"Fiat","author":"AlfvanBeem","title":"Fiat Ambulancia at Porto, portugal pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Fiat_Ambulancia_at_Porto,_portugal_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-20600205","name":"Estonian Ambulance","model":"Mercedes-Benz Sprinter","author":"Kuuskinen","title":"Kiirabi.JPG","source":"https://commons.wikimedia.org/wiki/File:Kiirabi.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Estonia","city":""},
{"id":"ems-193739723","name":"Budapest Ambulance","model":"Mercedes-Benz Sprinter","author":"Globetrotter19","title":"Ambulanz Mercedes-Benz Sprinter, We Love Budapest Picknick, 2026 Stadtwäldchen.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulanz_Mercedes-Benz_Sprinter,_We_Love_Budapest_Picknick,_2026_Stadtw%C3%A4ldchen.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-8907214","name":"Karlovy Vary EMS","model":"Volkswagen Transporter","author":"Marián Birošík","title":"Územní zdravotnická záchranná služba Karlovarského kraje.jpg","source":"https://commons.wikimedia.org/wiki/File:%C3%9Azemn%C3%AD_zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovarsk%C3%A9ho_kraje.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:%C3%9Azemn%C3%AD_zdravotnick%C3%A1_z%C3%A1chrann%C3%A1_slu%C5%BEba_Karlovarsk%C3%A9ho_kraje.jpg#Licensing","country":"Czechia","city":""},
{"id":"ems-75506604","name":"Bangladesh Civil Ambulance","model":"Toyota HiMedic","author":"Shadman Samee from Dhaka, Bangladesh","title":"Bangladesh Toyota Himedic civil ambulance (29448967115).jpg","source":"https://commons.wikimedia.org/wiki/File:Bangladesh_Toyota_Himedic_civil_ambulance_(29448967115).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Bangladesh","city":""},
{"id":"ems-32113075","name":"East of England AY59 BBF","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"AY59BBF-2 040710 CPS (4771843060).jpg","source":"https://commons.wikimedia.org/wiki/File:AY59BBF-2_040710_CPS_(4771843060).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-87716552","name":"DRK Mainz","model":"","author":"Togo.max","title":"RTW DRK Mainz.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_DRK_Mainz.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-195675954","name":"DRK Bad Ems","model":"","author":"Alexis Jazz","title":"Bad Ems, Germany - Ambulance Deutsches Rotes Kreuz Rettungsdienst.jpg","source":"https://commons.wikimedia.org/wiki/File:Bad_Ems,_Germany_-_Ambulance_Deutsches_Rotes_Kreuz_Rettungsdienst.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Germany","city":""},
{"id":"ems-88888194","name":"Huntington Beach Fire Rescue 45","model":"Freightliner M2","author":"California Bear","title":"Huntington FD Rescue 45 - 2323919643.jpg","source":"https://commons.wikimedia.org/wiki/File:Huntington_FD_Rescue_45_-_2323919643.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"California"},
{"id":"ems-5830343","name":"DRK High-Roof Transport","model":"Ford Transit","author":"Zombi - Sven Rüding","title":"KTW 4 hoch.jpg","source":"https://commons.wikimedia.org/wiki/File:KTW_4_hoch.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-72057159","name":"DRK Lathen","model":"Mercedes-Benz T2","author":"Frank Vincentz","title":"Lathen - Hilter Mühle - 200 Jahre 03 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Lathen_-_Hilter_M%C3%BChle_-_200_Jahre_03_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-70049030","name":"FDNY Flushing","model":"Ford F-450","author":"Tdorante10","title":"MTA Main St Northern Bl 38.jpg","source":"https://commons.wikimedia.org/wiki/File:MTA_Main_St_Northern_Bl_38.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-81570545","name":"Fairfax County Fire Station 15","model":"International DuraStar","author":"Famartin","title":"2019-04-28 16 05 16 An ambulance leaving Fairfax County Fire and Rescue Department Station Number 15 in Chantilly, Fairfax County, Virginia.jpg","source":"https://commons.wikimedia.org/wiki/File:2019-04-28_16_05_16_An_ambulance_leaving_Fairfax_County_Fire_and_Rescue_Department_Station_Number_15_in_Chantilly,_Fairfax_County,_Virginia.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Virginia"},
{"id":"ems-47132260","name":"Kennemerland 12-182","model":"Mercedes-Benz Sprinter","author":"Alf van Beem","title":"Mercedes Ambulance Kennemerland unit 12-182 at Hoofddorp.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Ambulance_Kennemerland_unit_12-182_at_Hoofddorp.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Netherlands","city":""},
{"id":"ems-185748420","name":"London Ambulance WO70 HTV","model":"Mercedes-Benz Sprinter","author":"Matt Taylor","title":"WO70 HTV, Pearman Street, London, September 16th 2025.jpg","source":"https://commons.wikimedia.org/wiki/File:WO70_HTV,_Pearman_Street,_London,_September_16th_2025.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"London"},
{"id":"ems-60303137","name":"South Western VX09 BVJ","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"VX09BVJ 310510 CPS (4691057849).jpg","source":"https://commons.wikimedia.org/wiki/File:VX09BVJ_310510_CPS_(4691057849).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-179697294","name":"Batu Pahat Ambulance","model":"","author":"Wiki Farazi","title":"Jalan Pejabat, Batu Pahat 20250210 155728.jpg","source":"https://commons.wikimedia.org/wiki/File:Jalan_Pejabat,_Batu_Pahat_20250210_155728.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Malaysia","city":""},
{"id":"ems-13250243","name":"North West Ambulance Service","model":"Mercedes-Benz Sprinter","author":"Ingy The Wingy","title":"NW-ambo.jpg","source":"https://commons.wikimedia.org/wiki/File:NW-ambo.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-75534442","name":"SASU A4072","model":"Mercedes-Benz Sprinter","author":"Antonio Vera","title":"A4072 Sasu - Flickr - antoniovera1.jpg","source":"https://commons.wikimedia.org/wiki/File:A4072_Sasu_-_Flickr_-_antoniovera1.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Spain","city":""},
{"id":"ems-176390967","name":"Chevrolet Ambulance 41","model":"1976 Chevrolet C-30","author":"Tim Wolfe or J.D. Floyd II","title":"1976 Chevrolet C-30 Springfield Type I Ambulance of the PGFD.jpg","source":"https://commons.wikimedia.org/wiki/File:1976_Chevrolet_C-30_Springfield_Type_I_Ambulance_of_the_PGFD.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:1976_Chevrolet_C-30_Springfield_Type_I_Ambulance_of_the_PGFD.jpg#Licensing","country":"United States","city":""},
{"id":"ems-108233496","name":"Brimfield Fire Medic 1211","model":"Freightliner M2","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Brimfield Fire Department Medic 1211 (15299735072).jpg","source":"https://commons.wikimedia.org/wiki/File:Brimfield_Fire_Department_Medic_1211_(15299735072).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-178387799","name":"Budapest Ambulance","model":"Fiat Ducato","author":"Globetrotter19","title":"Autofreier Tag, Rettungswagen, 2025 Belváros-Lipótváros.jpg","source":"https://commons.wikimedia.org/wiki/File:Autofreier_Tag,_Rettungswagen,_2025_Belv%C3%A1ros-Lip%C3%B3tv%C3%A1ros.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hungary","city":""},
{"id":"ems-202943606","name":"Bethesda-Chevy Chase Rescue","model":"1972 Cadillac","author":"Bethesda Chevy Chase Rescue Squad.","title":"1972 Cadillac ambulance at the Bethesda Chevy Chase Rescue Squad.jpg","source":"https://commons.wikimedia.org/wiki/File:1972_Cadillac_ambulance_at_the_Bethesda_Chevy_Chase_Rescue_Squad.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:1972_Cadillac_ambulance_at_the_Bethesda_Chevy_Chase_Rescue_Squad.jpg#Licensing","country":"United States","city":""},
{"id":"ems-17628011","name":"Protection Civile Strasbourg","model":"Renault Master","author":"Kevin.B","title":"Master Protection Civile Strasbourg 2011.JPG","source":"https://commons.wikimedia.org/wiki/File:Master_Protection_Civile_Strasbourg_2011.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-38823645","name":"Holden WB 1 Tonner","model":"1982 Holden WB","author":"sv1ambo","title":"1982 Holden WB 1 Tonner ambulance (5331175789).jpg","source":"https://commons.wikimedia.org/wiki/File:1982_Holden_WB_1_Tonner_ambulance_(5331175789).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38827615","name":"NSW Ambulance 968","model":"1990 Ford F-250","author":"sv1ambo","title":"1990 Ford F-250 ambulance (5350052459).jpg","source":"https://commons.wikimedia.org/wiki/File:1990_Ford_F-250_ambulance_(5350052459).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38827618","name":"Victorian Snowfields Ambulance","model":"1992 Ford F-150 4WD","author":"sv1ambo","title":"1992 Ford F-150 4WD ambulance (5331799584).jpg","source":"https://commons.wikimedia.org/wiki/File:1992_Ford_F-150_4WD_ambulance_(5331799584).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38830026","name":"GMC Ambulance","model":"1999 GMC Sierra","author":"sv1ambo","title":"1999 GMC ambulance (5331194335).jpg","source":"https://commons.wikimedia.org/wiki/File:1999_GMC_ambulance_(5331194335).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38832077","name":"NSW Ambulance 202","model":"1997 Toyota Land Cruiser","author":"sv1ambo","title":"1997 Toyota LandCruiser 75 series Troopcarrier ambulance (5350749696).jpg","source":"https://commons.wikimedia.org/wiki/File:1997_Toyota_LandCruiser_75_series_Troopcarrier_ambulance_(5350749696).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-118925125","name":"Citroën Acadiane","model":"Citroën Acadiane","author":"Cjp24","title":"Citroën Acadiane, transport médical (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Citro%C3%ABn_Acadiane,_transport_m%C3%A9dical_(1).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-11876514","name":"Weißes Kreuz","model":"Opel Movano A","author":"Stefan Franceschini","title":"WK RTW.jpg","source":"https://commons.wikimedia.org/wiki/File:WK_RTW.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Italy","city":""},
{"id":"ems-16242497","name":"Hospital Antonio Lorena","model":"","author":"AgainErick","title":"Ambulance Peru Cusco Ministerio de Salud Hospital Antonio Lorena Plaza Belén.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Cusco_Ministerio_de_Salud_Hospital_Antonio_Lorena_Plaza_Bel%C3%A9n.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-129260254","name":"Stockholm Patient Transport","model":"","author":"AleWi","title":"Transportambulans på Södermalm i Stockholm, 20220620 - bild 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Transportambulans_p%C3%A5_S%C3%B6dermalm_i_Stockholm,_20220620_-_bild_1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Sweden","city":""},
{"id":"ems-21325814","name":"Protection Civile Paris","model":"Opel Movano","author":"Arnaud Lambert","title":"Opel Movano Protection Civile de Paris.JPG","source":"https://commons.wikimedia.org/wiki/File:Opel_Movano_Protection_Civile_de_Paris.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-50285825","name":"Het Vlaamse Kruis","model":"Mercedes-Benz Sprinter","author":"Jean Housen","title":"20160722 093 libramont.jpg","source":"https://commons.wikimedia.org/wiki/File:20160722_093_libramont.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-93794336","name":"Oldenburg Fire RTW 2","model":"Mercedes-Benz Sprinter","author":"Emergency.germany","title":"RTW 2 BF Oldenburg.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_2_BF_Oldenburg.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-7651365","name":"North West Ambulance Service","model":"Mercedes-Benz Sprinter","author":"John Bradley","title":"North West Amublance Service Vehicle 2.jpg","source":"https://commons.wikimedia.org/wiki/File:North_West_Amublance_Service_Vehicle_2.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":"England"},
{"id":"ems-50722042","name":"Spanish Fork Ambulance","model":"Chevrolet Silverado","author":"An Errant Knight","title":"Spanish Fork ambulance on parade, Jul 15.jpg","source":"https://commons.wikimedia.org/wiki/File:Spanish_Fork_ambulance_on_parade,_Jul_15.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-88866264","name":"ASAP EMS","model":"Freightliner FL-series","author":"Emmett Tullos","title":"Ambulance ASAP EMS - 3439851033.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_ASAP_EMS_-_3439851033.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-37605914","name":"Hiroshima Fire Motomachi","model":"Toyota HiMedic","author":"Yuki08423","title":"Hiroshima City Fire Services Bureau Motomachi substation Hi-Medic ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Hiroshima_City_Fire_Services_Bureau_Motomachi_substation_Hi-Medic_ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-108233498","name":"Brimfield Fire Medic 1212","model":"Freightliner M2","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Brimfield Fire Department Medic 1212 (15300116485).jpg","source":"https://commons.wikimedia.org/wiki/File:Brimfield_Fire_Department_Medic_1212_(15300116485).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-20407458","name":"Tour de France Ambulance","model":"Fiat Ducato","author":"Lionel Allorge","title":"Tour de France 2012 Saint-Rémy-lès-Chevreuse 119.jpg","source":"https://commons.wikimedia.org/wiki/File:Tour_de_France_2012_Saint-R%C3%A9my-l%C3%A8s-Chevreuse_119.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-7765927","name":"Ogawa Red Cross","model":"","author":"Ypy31","title":"OgawaRedCross-Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:OgawaRedCross-Ambulance.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:OgawaRedCross-Ambulance.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-21259694","name":"DRK Schwelm","model":"Mercedes-Benz Sprinter","author":"Frank Vincentz","title":"Schwelm - Heimatfest 2012 359 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Schwelm_-_Heimatfest_2012_359_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-28786757","name":"Paris Fire Brigade","model":"Renault Master","author":"Kevin.B","title":"Renault Master ambulance sapeurs-pompiers de Paris.JPG","source":"https://commons.wikimedia.org/wiki/File:Renault_Master_ambulance_sapeurs-pompiers_de_Paris.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-99595231","name":"Paris Fire VSAV 85","model":"Renault Master II","author":"The LEAF Project","title":"BSPP Ambulance VSAV85 responding.jpg","source":"https://commons.wikimedia.org/wiki/File:BSPP_Ambulance_VSAV85_responding.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-47720735","name":"Chicago Fire Ambulance 50","model":"Ford E-Series","author":"Ejoseph504","title":"A50 A50.jpg","source":"https://commons.wikimedia.org/wiki/File:A50_A50.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-99637991","name":"San Francisco Fire 57","model":"Ford E-Series","author":"Nobuyuki Kondo","title":"San Francisco Fire Department Ambulance 57.jpg","source":"https://commons.wikimedia.org/wiki/File:San_Francisco_Fire_Department_Ambulance_57.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-62071051","name":"Paris Fire VSAV 167","model":"Renault Master","author":"Arnaud Lambert","title":"BSPP Renault Master VSAV 167.jpg","source":"https://commons.wikimedia.org/wiki/File:BSPP_Renault_Master_VSAV_167.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"France","city":""},
{"id":"ems-20601331","name":"Paris Fire VSAV 53","model":"Renault Master II","author":"Arnaud Lambert","title":"Ambulance VSAV53.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_VSAV53.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-39652971","name":"Boncelles Ambulance","model":"Mercedes-Benz Sprinter","author":"Jean Housen","title":"20150418 boncelles091.JPG","source":"https://commons.wikimedia.org/wiki/File:20150418_boncelles091.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Belgium","city":""},
{"id":"ems-59783704","name":"Hospital Virgen de Fátima","model":"","author":"Pitxiquin","title":"Ambulàncies a l'Hospital Regional Virgen de Fátima, Chachapoyas.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambul%C3%A0ncies_a_l%27Hospital_Regional_Virgen_de_F%C3%A1tima,_Chachapoyas.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Peru","city":""},
{"id":"ems-75968985","name":"Phelps Ambulance 3792","model":"","author":"DanielPenfield","title":"PhelpsSauerkrautWeekend2018ParadePhelpsAmbulance3792.jpg","source":"https://commons.wikimedia.org/wiki/File:PhelpsSauerkrautWeekend2018ParadePhelpsAmbulance3792.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York State"},
{"id":"ems-58534974","name":"RAF-22031 Ambulance","model":"RAF-22031","author":"Yuri825","title":"Автомобиль скорой медицинской помощи РАФ-22031 из коллекции музея автомобильной техники УГМК.jpg","source":"https://commons.wikimedia.org/wiki/File:%D0%90%D0%B2%D1%82%D0%BE%D0%BC%D0%BE%D0%B1%D0%B8%D0%BB%D1%8C_%D1%81%D0%BA%D0%BE%D1%80%D0%BE%D0%B9_%D0%BC%D0%B5%D0%B4%D0%B8%D1%86%D0%B8%D0%BD%D1%81%D0%BA%D0%BE%D0%B9_%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D0%B8_%D0%A0%D0%90%D0%A4-22031_%D0%B8%D0%B7_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%BA%D1%86%D0%B8%D0%B8_%D0%BC%D1%83%D0%B7%D0%B5%D1%8F_%D0%B0%D0%B2%D1%82%D0%BE%D0%BC%D0%BE%D0%B1%D0%B8%D0%BB%D1%8C%D0%BD%D0%BE%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B8_%D0%A3%D0%93%D0%9C%D0%9A.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Russia","city":""},
{"id":"ems-27858099","name":"Bundespolizei Patient Transport","model":"Volkswagen T4","author":"User:Mattes","title":"Krankentransportwagen der deutschen Bundespolizei (Volkswagen T4), vorne links.jpg","source":"https://commons.wikimedia.org/wiki/File:Krankentransportwagen_der_deutschen_Bundespolizei_(Volkswagen_T4),_vorne_links.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Germany","city":""},
{"id":"ems-156071200","name":"South East Coast Ambulance Service","model":"Mercedes-Benz Sprinter","author":"HJ Mitchell","title":"Emergency services day 2023 at Brooklands Museum 28.jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_services_day_2023_at_Brooklands_Museum_28.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United Kingdom","city":""},
{"id":"ems-103398103","name":"Egyptian Ambulance","model":"Volkswagen T5","author":"Myousry6666","title":"Ambulances (24).jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulances_(24).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Egypt","city":""},
{"id":"ems-26759065","name":"DRK Wuppertal","model":"Mercedes-Benz Sprinter","author":"Frank Vincentz","title":"Wuppertal - Haspeler Straße 01 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Wuppertal_-_Haspeler_Stra%C3%9Fe_01_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-201599630","name":"NYP Mobile Stroke Unit","model":"","author":"VynedJ","title":"NewYork-Presbyterian EMS Mobile Stroke Treatment Unit 20261002.jpg","source":"https://commons.wikimedia.org/wiki/File:NewYork-Presbyterian_EMS_Mobile_Stroke_Treatment_Unit_20261002.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":"New York City"},
{"id":"ems-52412604","name":"Bremen 91 83-1","model":"Mercedes-Benz","author":"Alf van Beem","title":"Mercedes Rettungsdienst Bremen unit 91 83-1 pic1.jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Rettungsdienst_Bremen_unit_91_83-1_pic1.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-7817466","name":"North West Liverpool","model":"","author":"John Bradley","title":"Nortwest Amubulance Service Vehicles in Liverpool.jpg","source":"https://commons.wikimedia.org/wiki/File:Nortwest_Amubulance_Service_Vehicles_in_Liverpool.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":"England"},
{"id":"ems-20669332","name":"Paris Fire VSAV 71","model":"Renault Master II","author":"Arnaud Lambert","title":"Ambulance VSAV71 des pompiers de Paris.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_VSAV71_des_pompiers_de_Paris.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-6587644","name":"Great Western Ambulance","model":"Mercedes-Benz Sprinter","author":"Ben Mills","title":"GWAS-Ambulance-Bristol-2009.jpg","source":"https://commons.wikimedia.org/wiki/File:GWAS-Ambulance-Bristol-2009.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:GWAS-Ambulance-Bristol-2009.jpg#Licensing","country":"United Kingdom","city":"England"},
{"id":"ems-25848456","name":"New York Ambulance","model":"Ford E-Series","author":"Fxp42","title":"US EMS.jpg","source":"https://commons.wikimedia.org/wiki/File:US_EMS.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-174075503","name":"AHBVPA Rescue 02","model":"","author":"Bvpacodearcos","title":"AHBVPA-ABSC02.jpg","source":"https://commons.wikimedia.org/wiki/File:AHBVPA-ABSC02.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-46889073","name":"Nago Ambulance","model":"Toyota","author":"Photo by CEphoto, Uwe Aranas or alternatively © CEphoto, Uwe Aranas","title":"Nago Okinawa Ambulance-01.jpg","source":"https://commons.wikimedia.org/wiki/File:Nago_Okinawa_Ambulance-01.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-20158322","name":"Transport Sanitari 257","model":"Ford Transit","author":"AlfvanBeem","title":"Ford Ambulancia Transport Sanitari Catelanya car 257 pic2.JPG","source":"https://commons.wikimedia.org/wiki/File:Ford_Ambulancia_Transport_Sanitari_Catelanya_car_257_pic2.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Spain","city":"Barcelona"},
{"id":"ems-50137845","name":"Misericordia Firenze","model":"Fiat Ducato","author":"Leonid","title":"Автомобиль Скорой помощи во Флоренции, Италия.jpg","source":"https://commons.wikimedia.org/wiki/File:%D0%90%D0%B2%D1%82%D0%BE%D0%BC%D0%BE%D0%B1%D0%B8%D0%BB%D1%8C_%D0%A1%D0%BA%D0%BE%D1%80%D0%BE%D0%B9_%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D0%B8_%D0%B2%D0%BE_%D0%A4%D0%BB%D0%BE%D1%80%D0%B5%D0%BD%D1%86%D0%B8%D0%B8,_%D0%98%D1%82%D0%B0%D0%BB%D0%B8%D1%8F.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Italy","city":""},
{"id":"ems-50653871","name":"DRK Wanfried","model":"Mercedes-Benz Sprinter","author":"Christoph Braun","title":"448. Wanfrieder Schützenfest 2016 IMG 1478 edit.jpg","source":"https://commons.wikimedia.org/?curid=50653871","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-157598782","name":"London Private Ambulance","model":"","author":"Private Ambulance by Bob Harvey","title":"Private Ambulance - geograph.org.uk - 7178541.jpg","source":"https://commons.wikimedia.org/wiki/File:Private_Ambulance_-_geograph.org.uk_-_7178541.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"London"},
{"id":"ems-127528636","name":"Philippine Ambulance","model":"","author":"SwarmCheng","title":"Ambulances in the Philippines 011.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulances_in_the_Philippines_011.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-16243747","name":"Downpatrick Ambulance","model":"","author":"Ardfern","title":"Ambulance, Downpatrick, August 2011 (01).JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance,_Downpatrick,_August_2011_(01).JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":""},
{"id":"ems-80908705","name":"DRK Tübingen","model":"","author":"Dktue","title":"RTW des DRK in Tübingen in der Stuttgarter Straße von vorne.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_des_DRK_in_T%C3%BCbingen_in_der_Stuttgarter_Stra%C3%9Fe_von_vorne.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-8919858","name":"Konstancin-Jeziorna Ambulance","model":"Renault Trafic II","author":"Albertyanks Albert Jankowski","title":"Cars 001.JPG","source":"https://commons.wikimedia.org/wiki/File:Cars_001.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Cars_001.JPG#Licensing","country":"Poland","city":""},
{"id":"ems-23363623","name":"Paris Fire VSAV 19","model":"Renault Master II","author":"Arnaud Lambert","title":"Ambulance légère VSAV19 des pompiers de Paris..JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_l%C3%A9g%C3%A8re_VSAV19_des_pompiers_de_Paris..JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-149677155","name":"ASB Munich Intensive Care","model":"Iveco","author":"Renardo la vulpo","title":"München, ASB-Intensivtransport, 1.jpeg","source":"https://commons.wikimedia.org/wiki/File:M%C3%BCnchen,_ASB-Intensivtransport,_1.jpeg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-11941350","name":"Malteser Rettungswagen","model":"Volkswagen Crafter","author":"4028mdk09","title":"Malteser Rettungswagen.JPG","source":"https://commons.wikimedia.org/wiki/File:Malteser_Rettungswagen.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-150095742","name":"New Zealand Emergency Ambulance","model":"Volkswagen Crafter","author":"Dmattez","title":"Volkswagen Crafter 2023.jpg","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_Crafter_2023.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"New Zealand","city":""},
{"id":"ems-76719915","name":"Finger Lakes Ambulance","model":"","author":"DanielPenfield","title":"WayneCountyNewYorkFair2018ParadeFingerLakesAmbulance.jpg","source":"https://commons.wikimedia.org/wiki/File:WayneCountyNewYorkFair2018ParadeFingerLakesAmbulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York State"},
{"id":"ems-174075505","name":"AHBVPA Transport 13","model":"","author":"Bvpacodearcos","title":"AHBVPA-ABTM13.jpg","source":"https://commons.wikimedia.org/wiki/File:AHBVPA-ABTM13.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-67918820","name":"Dublin Ambulance","model":"Chevrolet Express","author":"Michael Rivera","title":"2018 Dublin St. Patrick's Parade 10.jpg","source":"https://commons.wikimedia.org/wiki/File:2018_Dublin_St._Patrick%27s_Parade_10.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-72854876","name":"Yellowstone Ambulance 4476","model":"Ford F-Series Super Duty","author":"Gillfoto","title":"Ambulance 4476.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_4476.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-153869043","name":"North West Ambulance Service","model":"Fiat Ducato","author":"Hullian111","title":"2024 Super League Grand Final North West Ambulance Service 01.jpg","source":"https://commons.wikimedia.org/wiki/File:2024_Super_League_Grand_Final_North_West_Ambulance_Service_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-17672773","name":"Wellington Free Ambulance 420","model":"Mercedes-Benz Sprinter","author":"111 Emergency from New Zealand","title":"WFA 420 - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:WFA_420_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-10955399","name":"Czech Type A Ambulance","model":"Opel","author":"Radim Holiš","title":"Sanitka třídy A.jpg","source":"https://commons.wikimedia.org/wiki/File:Sanitka_t%C5%99%C3%ADdy_A.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-174075513","name":"AHBVPA Rescue 01","model":"","author":"Bvpacodearcos","title":"AHBVPA-ABSC01.jpg","source":"https://commons.wikimedia.org/wiki/File:AHBVPA-ABSC01.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-76721726","name":"Shortsville Ambulance","model":"","author":"DanielPenfield","title":"WayneCountyNewYorkFair2018ParadeShortsvilleAmbulance.jpg","source":"https://commons.wikimedia.org/wiki/File:WayneCountyNewYorkFair2018ParadeShortsvilleAmbulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York State"},
{"id":"ems-11405172","name":"Kazo Fire Bureau","model":"Isuzu","author":"Ypy31","title":"Kazo-supermedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Kazo-supermedic.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Kazo-supermedic.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-30296690","name":"Nikiszowiec Ambulance","model":"Renault Master II","author":"myself ( User:Piotrus )","title":"Nikiszowiec July 2013 odpust 16.JPG","source":"https://commons.wikimedia.org/wiki/File:Nikiszowiec_July_2013_odpust_16.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-60303490","name":"South East Coast RX06 LWC","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"RX06LWC 290812 CPS (8279885217).jpg","source":"https://commons.wikimedia.org/wiki/File:RX06LWC_290812_CPS_(8279885217).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-59370842","name":"FDNY Ambulance","model":"Ford F-Series Super Duty","author":"André Gustavo Stumpf from Brasil","title":"FDNY (6052399463).jpg","source":"https://commons.wikimedia.org/wiki/File:FDNY_(6052399463).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-174967014","name":"LCMC EMS","model":"","author":"Ktkvtsh","title":"LCMC Emergency Medical Services.jpg","source":"https://commons.wikimedia.org/wiki/File:LCMC_Emergency_Medical_Services.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":""},
{"id":"ems-107286703","name":"Osaka Fire A-297","model":"","author":"lasta29","title":"Osaka Municipal Fire Department Ambulance A-297.jpg","source":"https://commons.wikimedia.org/wiki/File:Osaka_Municipal_Fire_Department_Ambulance_A-297.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Japan","city":""},
{"id":"ems-14508859","name":"German Red Cross","model":"","author":"FriedrichWelz","title":"Rettungswagen-Koffer.JPG","source":"https://commons.wikimedia.org/wiki/File:Rettungswagen-Koffer.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Rettungswagen-Koffer.JPG#Licensing","country":"Germany","city":""},
{"id":"ems-112497478","name":"Croce Rossa Italiana","model":"","author":"Ibex73","title":"Croce Rossa Italiana.jpg","source":"https://commons.wikimedia.org/wiki/File:Croce_Rossa_Italiana.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-30384483","name":"SEM Barcelona","model":"","author":"Javierito92","title":"NouSEM.jpg","source":"https://commons.wikimedia.org/wiki/File:NouSEM.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Spain","city":"Barcelona"},
{"id":"ems-118136477","name":"West Metro Fire Medic 16","model":"","author":"Xnatedawgx","title":"Medic 16, West Metro Fire Rescue, Wheat Ridge, Colorado 2022-05-15.jpg","source":"https://commons.wikimedia.org/wiki/File:Medic_16,_West_Metro_Fire_Rescue,_Wheat_Ridge,_Colorado_2022-05-15.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"Colorado"},
{"id":"ems-2881535","name":"Cochabamba Health Centre","model":"","author":"AgainErick","title":"Ambulance Peru Cochabamba.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Cochabamba.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-35551285","name":"Mercedes-Benz Sprinter","model":"Mercedes-Benz Sprinter","author":"order_242 from Chile","title":"Mercedes Benz Sprinter 315 CDi 2013 (15044580646).jpg","source":"https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Sprinter_315_CDi_2013_(15044580646).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Chile","city":""},
{"id":"ems-89095090","name":"Tomaszów EMS","model":"Mercedes-Benz Sprinter","author":"WrS.tm.pl","title":"Ambulance, Tomaszów Mazowiecki, Poland.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance,_Tomasz%C3%B3w_Mazowiecki,_Poland.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Poland","city":""},
{"id":"ems-196580325","name":"SAME Argentina","model":"Mercedes-Benz Sprinter","author":"Just a Man","title":"Ambulancia del SAME Mercedes-Benz Sprinter.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_del_SAME_Mercedes-Benz_Sprinter.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Argentina","city":""},
{"id":"ems-193802950","name":"Ewing Township EMS","model":"Ford F-Series Super Duty","author":"Famartin","title":"2026-06-13 13 14 47 Ewing Township Emergency Medical Services ambulance along Perry Drive in the Mountainview section of Ewing Township, Mercer County, New Jersey.jpg","source":"https://commons.wikimedia.org/wiki/File:2026-06-13_13_14_47_Ewing_Township_Emergency_Medical_Services_ambulance_along_Perry_Drive_in_the_Mountainview_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New Jersey"},
{"id":"ems-87609088","name":"Uruguay 1727","model":"Hyundai","author":"Ganímedes","title":"Ambulancia 1727 Uruguay.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulancia_1727_Uruguay.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Uruguay","city":""},
{"id":"ems-293437","name":"Austrian Red Cross","model":"Volkswagen T4","author":"User:Pflatsch","title":"Rettungswagen Oesterreich.jpg","source":"https://commons.wikimedia.org/wiki/File:Rettungswagen_Oesterreich.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Austria","city":""},
{"id":"ems-145339900","name":"Brazilian Patient Transport","model":"Renault Master III","author":"ASCOM Prefeitura de Votuporanga","title":"Prefeitura adquire nova ambulância para transporte de pacientes (52453557902).jpg","source":"https://commons.wikimedia.org/wiki/File:Prefeitura_adquire_nova_ambul%C3%A2ncia_para_transporte_de_pacientes_(52453557902).jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Prefeitura_adquire_nova_ambul%C3%A2ncia_para_transporte_de_pacientes_(52453557902).jpg#Licensing","country":"Brazil","city":""},
{"id":"ems-47560779","name":"Suzuka Circuit Ambulance","model":"Nissan Caravan","author":"Tokumeigakarinoaoshima","title":"Nissan CARAVAN (E25) used as an ambulance of Suzuka Circuit.JPG","source":"https://commons.wikimedia.org/wiki/File:Nissan_CARAVAN_(E25)_used_as_an_ambulance_of_Suzuka_Circuit.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-133628206","name":"SAMU","model":"","author":"Vinícius de Melo/VGDF","title":"Entrega de ambulâncias do SAMU.jpg","source":"https://commons.wikimedia.org/wiki/File:Entrega_de_ambul%C3%A2ncias_do_SAMU.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Entrega_de_ambul%C3%A2ncias_do_SAMU.jpg#Licensing","country":"Brazil","city":""},
{"id":"ems-101876532","name":"Los Angeles Fire 63","model":"","author":"Chris Yarzab","title":"Los Angeles Fire Department (50601195467).jpg","source":"https://commons.wikimedia.org/wiki/File:Los_Angeles_Fire_Department_(50601195467).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"California"},
{"id":"ems-37145907","name":"Nissan Terrano 4×4","model":"Nissan Terrano 2.5 Di 4×4","author":"order_242 from Chile","title":"Nissan Terrano 2.5 Di 4x4 2012 (15637549058).jpg","source":"https://commons.wikimedia.org/wiki/File:Nissan_Terrano_2.5_Di_4x4_2012_(15637549058).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Chile","city":""},
{"id":"ems-37145821","name":"Chilean Ambulance","model":"Peugeot Boxer","author":"order_242 from Chile","title":"Peugeot Boxer Tole 2.2 HDi 2011 (15678177669).jpg","source":"https://commons.wikimedia.org/wiki/File:Peugeot_Boxer_Tole_2.2_HDi_2011_(15678177669).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Chile","city":""},
{"id":"ems-28401526","name":"German Red Cross","model":"Renault","author":"Alf van Beem","title":"Renault Rettungsdienst, Deutsches Rotes Kreuz Kreisverband Südwestpfalz pic1.jpg","source":"https://commons.wikimedia.org/wiki/File:Renault_Rettungsdienst,_Deutsches_Rotes_Kreuz_Kreisverband_S%C3%BCdwestpfalz_pic1.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-68274147","name":"Red Cross Piberschlag","model":"","author":"Pressestelle BFK Urfahr-Umgebung","title":"THL Pflichtbereichsübung in Piberschlag 10.04.2018 (39582539220).jpg","source":"https://commons.wikimedia.org/wiki/File:THL_Pflichtbereichs%C3%BCbung_in_Piberschlag_10.04.2018_(39582539220).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Austria","city":""},
{"id":"ems-108162033","name":"Hospital Authority NC9202","model":"","author":"LN9267","title":"NC9202(Hong Kong Hospital Authority) 05-08-2021.jpg","source":"https://commons.wikimedia.org/wiki/File:NC9202(Hong_Kong_Hospital_Authority)_05-08-2021.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Hong Kong","city":""},
{"id":"ems-3806425","name":"Zürich SRZ","model":"Mercedes-Benz Sprinter","author":"Roland zh , upload on 31. März 2008","title":"Zürich - SRZ Rettungswagen.JPG","source":"https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_SRZ_Rettungswagen.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Switzerland","city":""},
{"id":"ems-26096860","name":"Batalha Ambulance","model":"Volkswagen","author":"Alf van Beem","title":"Volkswagen TDI, Bathala pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_TDI,_Bathala_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Portugal","city":""},
{"id":"ems-29121957","name":"Bratislava TAZ 1203","model":"TAZ 1203","author":"photobeppus","title":"TAZ (Skoda) 1203 in Bratislava (6819313181).jpg","source":"https://commons.wikimedia.org/wiki/File:TAZ_(Skoda)_1203_in_Bratislava_(6819313181).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Slovakia","city":""},
{"id":"ems-59055385","name":"Fiat 238 E","model":"Fiat 238 E","author":"Stribrohorak","title":"FCC Poděbrady 2017 35a. Fiat 238 E, sanitka.jpg","source":"https://commons.wikimedia.org/wiki/File:FCC_Pod%C4%9Bbrady_2017_35a._Fiat_238_E,_sanitka.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-200326693","name":"DRK Limburg","model":"MAN TGE","author":"MarcelX42","title":"Deutsches Rotes Kreuz Kreisverband Limburg MAN TGE 3.160 IAA Transportation (DSC1714).jpg","source":"https://commons.wikimedia.org/wiki/File:Deutsches_Rotes_Kreuz_Kreisverband_Limburg_MAN_TGE_3.160_IAA_Transportation_(DSC1714).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-119559721","name":"Croix-Rouge Besançon","model":"Peugeot Boxer","author":"Yann Btx","title":"VPSP CRF.jpg","source":"https://commons.wikimedia.org/wiki/File:VPSP_CRF.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-71278115","name":"Berlin Notfallrettung","model":"","author":"Matti Blume","title":"Emergency Service, Berlin (P1060124).jpg","source":"https://commons.wikimedia.org/wiki/File:Emergency_Service,_Berlin_(P1060124).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":"Berlin"},
{"id":"ems-149914958","name":"Sliema Ambulance","model":"","author":"Frank Vincentz","title":"Malta - Sliema - Triq Ix-Xatt ta' Tigné 03 ies (cropped).jpg","source":"https://commons.wikimedia.org/wiki/File:Malta_-_Sliema_-_Triq_Ix-Xatt_ta%27_Tign%C3%A9_03_ies_(cropped).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Malta","city":""},
{"id":"ems-150178482","name":"DRK Schwäbisch Hall","model":"","author":"Arths-at","title":"DRK Emergency service vehicles in Landkreis Schwäbisch Hall Crailsheim 01.JPG","source":"https://commons.wikimedia.org/wiki/File:DRK_Emergency_service_vehicles_in_Landkreis_Schw%C3%A4bisch_Hall_Crailsheim_01.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-140680020","name":"Helsinki HE1381","model":"","author":"Ivo Kruusamägi","title":"2023 Iso Mustasaari WMEE 002.jpg","source":"https://commons.wikimedia.org/wiki/File:2023_Iso_Mustasaari_WMEE_002.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Finland","city":""},
{"id":"ems-20419139","name":"Croce Rossa Roma","model":"Fiat","author":"Alf van Beem","title":"Fiat Medicar ablulanza in rome.JPG","source":"https://commons.wikimedia.org/wiki/File:Fiat_Medicar_ablulanza_in_rome.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Italy","city":""},
{"id":"ems-36270174","name":"Protection Civile Lintgen","model":"","author":"최광모","title":"141002Protection Civile Lintgen, Luxembourg23.jpg","source":"https://commons.wikimedia.org/wiki/File:141002Protection_Civile_Lintgen,_Luxembourg23.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Luxembourg","city":""},
{"id":"ems-45472595","name":"Gangneung Ambulance","model":"","author":"최광모 (Choe Kwangmo)","title":"2015년 11월 강원도 강릉시 20151115 DSC05122.JPG","source":"https://commons.wikimedia.org/wiki/File:2015%EB%85%84_11%EC%9B%94_%EA%B0%95%EC%9B%90%EB%8F%84_%EA%B0%95%EB%A6%89%EC%8B%9C_20151115_DSC05122.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"South Korea","city":""},
{"id":"ems-156797769","name":"Japanese Red Cross DMAT","model":"","author":"Syced","title":"Japanese Red Cross Medical Center -24728.jpeg","source":"https://commons.wikimedia.org/wiki/File:Japanese_Red_Cross_Medical_Center_-24728.jpeg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Japan","city":""},
{"id":"ems-128824555","name":"Omaha Fire Medic 34","model":"Freightliner M2","author":"Declan M Martin","title":"Omaha Fire Department M34.jpg","source":"https://commons.wikimedia.org/wiki/File:Omaha_Fire_Department_M34.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Omaha_Fire_Department_M34.jpg#Licensing","country":"United States","city":""},
{"id":"ems-194676922","name":"Hyundai Staria Ambulance","model":"Hyundai Staria","author":"어썰트","title":"스타리아 구급차.jpg","source":"https://commons.wikimedia.org/wiki/File:%EC%8A%A4%ED%83%80%EB%A6%AC%EC%95%84_%EA%B5%AC%EA%B8%89%EC%B0%A8.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"South Korea","city":""},
{"id":"ems-151967016","name":"Croce Verde Baggio","model":"","author":"Sciking","title":"Autolettiga Croce Verde Baggio.jpg","source":"https://commons.wikimedia.org/wiki/File:Autolettiga_Croce_Verde_Baggio.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-11443256","name":"Polonez Cargo Plus","model":"Daewoo-FSO Polonez Cargo Plus","author":"SuperTank17","title":"Daewoo-FSO Polonez Plus Autoform on Marszałka Józefa Piłsudskiego avenue (1).jpg","source":"https://commons.wikimedia.org/wiki/File:Daewoo-FSO_Polonez_Plus_Autoform_on_Marsza%C5%82ka_J%C3%B3zefa_Pi%C5%82sudskiego_avenue_(1).jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Poland","city":""},
{"id":"ems-60303799","name":"East Midlands YX10 ENK","model":"","author":"Chris Sampson","title":"YX10ENK 201016 CPS (35115427325).jpg","source":"https://commons.wikimedia.org/wiki/File:YX10ENK_201016_CPS_(35115427325).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-27047157","name":"Croix-Rouge Française","model":"","author":"Lionel Allorge","title":"Nuit Boréale 2013 377.jpg","source":"https://commons.wikimedia.org/wiki/File:Nuit_Bor%C3%A9ale_2013_377.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"France","city":""},
{"id":"ems-71584965","name":"Falck Pinneberg","model":"","author":"Mef.ellingen","title":"Rettungswagen von Falck Deutschland in Pinneberg.jpg","source":"https://commons.wikimedia.org/wiki/File:Rettungswagen_von_Falck_Deutschland_in_Pinneberg.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-121812412","name":"St John London Pride","model":"Peugeot Boxer","author":"MangakaMaiden Photography","title":"London Pride 2022 - 52203860556.jpg","source":"https://commons.wikimedia.org/wiki/File:London_Pride_2022_-_52203860556.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"London"},
{"id":"ems-194676923","name":"Korean Ambulance","model":"","author":"어썰트","title":"심플한 구급차.jpg","source":"https://commons.wikimedia.org/wiki/File:%EC%8B%AC%ED%94%8C%ED%95%9C_%EA%B5%AC%EA%B8%89%EC%B0%A8.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"South Korea","city":""},
{"id":"ems-147682798","name":"Egyptian Ambulance","model":"","author":"Dickelbers","title":"Ambulance in Egypt 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Egypt_01.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Egypt","city":""},
{"id":"ems-108234068","name":"Lakemore Fire","model":"Ford E-Series","author":"Raymond Wambsgans from Akron Ohio, USA","title":"Lakemore Fire Department Medic (49318395252).jpg","source":"https://commons.wikimedia.org/wiki/File:Lakemore_Fire_Department_Medic_(49318395252).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-47736717","name":"1938 Austin 18","model":"1938 Austin 18","author":"DeFacto","title":"Austin 18 Six Cylinder Ambulance 1938.jpg","source":"https://commons.wikimedia.org/wiki/File:Austin_18_Six_Cylinder_Ambulance_1938.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United Kingdom","city":"England"},
{"id":"ems-158177178","name":"Baltimore Ambulance","model":"","author":"Jonmallard","title":"An Ambulance in Baltimore Jan. 18, 2025.jpg","source":"https://commons.wikimedia.org/wiki/File:An_Ambulance_in_Baltimore_Jan._18,_2025.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"United States","city":""},
{"id":"ems-36377086","name":"DRK Andernach","model":"","author":"Frank Vincentz","title":"Andernach - Konrad-Adenauer-Allee 02 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Andernach_-_Konrad-Adenauer-Allee_02_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-32113004","name":"Emergency Ambulance WA07 RZC","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"WA07RZC-1 250713 CPS (11712313106).jpg","source":"https://commons.wikimedia.org/wiki/File:WA07RZC-1_250713_CPS_(11712313106).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-61514383","name":"First Response 999","model":"Ford E-Series","author":"Tdorante10","title":"Coney Island Surf Av 06.jpg","source":"https://commons.wikimedia.org/wiki/File:Coney_Island_Surf_Av_06.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-38840010","name":"NSW Ambulance 280","model":"1994 Denning Majestic II","author":"sv1ambo","title":"1994 Denning Majestic II coach (5350464138).jpg","source":"https://commons.wikimedia.org/wiki/File:1994_Denning_Majestic_II_coach_(5350464138).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-4770989","name":"Hiroshima Fire Reserve","model":"Mercedes-Benz T1","author":"金ちゃん","title":"20080105 広島 広島市西 救急.JPG","source":"https://commons.wikimedia.org/wiki/File:20080105_%E5%BA%83%E5%B3%B6_%E5%BA%83%E5%B3%B6%E5%B8%82%E8%A5%BF_%E6%95%91%E6%80%A5.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-70568031","name":"Midwood Ambulance 381","model":"Mercedes-Benz Sprinter","author":"Tdorante10","title":"Houston St Varick St td 03.jpg","source":"https://commons.wikimedia.org/wiki/File:Houston_St_Varick_St_td_03.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-2148836","name":"Linköping Ambulance","model":"","author":"Kruosio","title":"Ambulans i Linköping 2007-05-24.JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulans_i_Link%C3%B6ping_2007-05-24.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulans_i_Link%C3%B6ping_2007-05-24.JPG#Licensing","country":"Sweden","city":""},
{"id":"ems-6063128","name":"Lima Clave 5","model":"","author":"AgainErick","title":"Ambulance Peru Lima Clave5.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Peru_Lima_Clave5.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Peru","city":""},
{"id":"ems-60303649","name":"FDNY Ambulance","model":"Ford F-Series Super Duty","author":"Chris Sampson","title":"R-35937 -1 220714 CPS (24332424362).jpg","source":"https://commons.wikimedia.org/wiki/File:R-35937_-1_220714_CPS_(24332424362).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-32113072","name":"South East Coast RX56 DNE","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"RX56DNE 110710 CPS (4783785637).jpg","source":"https://commons.wikimedia.org/wiki/File:RX56DNE_110710_CPS_(4783785637).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-79838004","name":"FDNY Queens","model":"Ford F-Series Super Duty","author":"Tdorante10","title":"Union Tpke 168 St td (2019-06-14) 02.jpg","source":"https://commons.wikimedia.org/wiki/File:Union_Tpke_168_St_td_(2019-06-14)_02.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-11791695","name":"German Patient Transport","model":"Ford Transit","author":"Nefbilder","title":"FordTransitKTW.jpg","source":"https://commons.wikimedia.org/wiki/File:FordTransitKTW.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-60303382","name":"Italian Red Cross 14836","model":"","author":"Chris Sampson","title":"CO-14836 210712 CPS (8278957748).jpg","source":"https://commons.wikimedia.org/wiki/File:CO-14836_210712_CPS_(8278957748).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Italy","city":""},
{"id":"ems-32113052","name":"Emergency Ambulance WA07 DAU","model":"Mercedes-Benz Sprinter","author":"Chris Sampson","title":"WA07DAU 130411 CPS (5643025001).jpg","source":"https://commons.wikimedia.org/wiki/File:WA07DAU_130411_CPS_(5643025001).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-108233967","name":"AFD Medic 4","model":"Chevrolet Express","author":"Raymond Wambsgans from Akron Ohio, USA","title":"AFD Chevrolet Mccoy Miller Medic 4 (9618662020).jpg","source":"https://commons.wikimedia.org/wiki/File:AFD_Chevrolet_Mccoy_Miller_Medic_4_(9618662020).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-101755975","name":"Baltimore Ambulance","model":"Chevrolet Kodiak","author":"Elvert Barnes","title":"68.Parade.BaltimoreMD.10March2019 (51046395981).jpg","source":"https://commons.wikimedia.org/wiki/File:68.Parade.BaltimoreMD.10March2019_(51046395981).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-183668960","name":"Singapore Ambulance SKE967D","model":"","author":"廣九直通車","title":"A NKTW SKE967D@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_NKTW_SKE967D@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-28402864","name":"Medix Emergency Ambulance","model":"","author":"Alf van Beem","title":"Medix Emergency Ambulance at the Hop Farm, England, licence reigistration R394FFG pic1.JPG","source":"https://commons.wikimedia.org/wiki/File:Medix_Emergency_Ambulance_at_the_Hop_Farm,_England,_licence_reigistration_R394FFG_pic1.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United Kingdom","city":"England"},
{"id":"ems-76350156","name":"City Ambulance Saarbrücken","model":"","author":"Alf van Beem","title":"City Ambulance Krankenwagen in Saarbrücken Bild 1.JPG","source":"https://commons.wikimedia.org/wiki/File:City_Ambulance_Krankenwagen_in_Saarbr%C3%BCcken_Bild_1.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:City_Ambulance_Krankenwagen_in_Saarbr%C3%BCcken_Bild_1.JPG#Licensing","country":"Germany","city":""},
{"id":"ems-17672811","name":"Wellington Free Ambulance 431","model":"Mercedes-Benz Sprinter","author":"111 Emergency from New Zealand","title":"WFA 431 at night - Flickr - 111 Emergency.jpg","source":"https://commons.wikimedia.org/wiki/File:WFA_431_at_night_-_Flickr_-_111_Emergency.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"New Zealand","city":""},
{"id":"ems-60303477","name":"Italian Red Cross 15685","model":"","author":"Chris Sampson","title":"CR-15685 280712 CPS (8278972748).jpg","source":"https://commons.wikimedia.org/wiki/File:CR-15685_280712_CPS_(8278972748).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Italy","city":""},
{"id":"ems-24748510","name":"ASB Wuppertal","model":"Volkswagen T5","author":"Frank Vincentz","title":"Wuppertal - Friedrich-Engels-Allee - Karneval 004 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Wuppertal_-_Friedrich-Engels-Allee_-_Karneval_004_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-155243368","name":"Capital Health EMS","model":"","author":"Famartin","title":"2024-11-15 11 50 59 A Capital Health Emergency Medical Services ambulance at Parkside Plaza Shopping Center in Ewing Township, Mercer County, New Jersey.jpg","source":"https://commons.wikimedia.org/wiki/File:2024-11-15_11_50_59_A_Capital_Health_Emergency_Medical_Services_ambulance_at_Parkside_Plaza_Shopping_Center_in_Ewing_Township,_Mercer_County,_New_Jersey.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New Jersey"},
{"id":"ems-183668665","name":"SCDF A114","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX1243G A114@1.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX1243G_A114@1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-133547785","name":"Broken Arrow Fire","model":"Ford F-Series Super Duty","author":"Hu Nhu","title":"Broken Arrow, Oklahoma, Fire Department Vehicle.jpg","source":"https://commons.wikimedia.org/wiki/File:Broken_Arrow,_Oklahoma,_Fire_Department_Vehicle.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-160089656","name":"Laramie Fire 265","model":"","author":"Tony Webster","title":"Laramie Fire Department - Ivinson Hospital - Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Laramie_Fire_Department_-_Ivinson_Hospital_-_Ambulance.jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":""},
{"id":"ems-11846400","name":"Hannover Fire Ambulance Bus","model":"Mercedes-Benz","author":"FDB Frank Brinkmann","title":"GRTW-Hannover.jpg","source":"https://commons.wikimedia.org/wiki/File:GRTW-Hannover.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-183668669","name":"SCDF QX1604Z","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX1604Z@2.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX1604Z@2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-28401564","name":"DRK Saarbrücken","model":"","author":"Alf van Beem","title":"Saarbrucken 2011-18.JPG","source":"https://commons.wikimedia.org/wiki/File:Saarbrucken_2011-18.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-15971044","name":"Partizánske Hospital","model":"Škoda 1203","author":"Midnight Runner","title":"Škoda 1203 NsP Partizánske (2).jpg","source":"https://commons.wikimedia.org/wiki/File:%C5%A0koda_1203_NsP_Partiz%C3%A1nske_(2).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Slovakia","city":""},
{"id":"ems-60303476","name":"Fiat Ducato AM-520YK","model":"Fiat Ducato","author":"Chris Sampson","title":"AM-520YK 270712 CPS (8277915361).jpg","source":"https://commons.wikimedia.org/wiki/File:AM-520YK_270712_CPS_(8277915361).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Italy","city":""},
{"id":"ems-1990630","name":"Malteser Patient Transport","model":"Volkswagen T4","author":"Florian Thillmann","title":"German KTW-MHD-Ko.jpg","source":"https://commons.wikimedia.org/wiki/File:German_KTW-MHD-Ko.jpg","license":"CC BY-SA 2.5","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.5","country":"Germany","city":""},
{"id":"ems-27683957","name":"West Pulaski Fire Rescue 3","model":"Ford Econoline","author":"Feelfreetogetoverit at English Wikipedia (Daniel Thompson)","title":"WPFD Rescue 3.jpg","source":"https://commons.wikimedia.org/wiki/File:WPFD_Rescue_3.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:WPFD_Rescue_3.jpg#Licensing","country":"United States","city":""},
{"id":"ems-50472999","name":"Vantaa KU 6212","model":"","author":"Paju~commonswiki","title":"KU 6212 - Vantaan Korsossa - m.jpg","source":"https://commons.wikimedia.org/wiki/File:KU_6212_-_Vantaan_Korsossa_-_m.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Finland","city":""},
{"id":"ems-38827568","name":"Beaudesert QATB","model":"1972 Ford F-100","author":"sv1ambo","title":"1972 Ford F-100 ambulance (5340701921).jpg","source":"https://commons.wikimedia.org/wiki/File:1972_Ford_F-100_ambulance_(5340701921).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-38828747","name":"Toowoomba QATB","model":"1972 Ford ZF Fairlane 500","author":"sv1ambo","title":"1972 Ford ZF Fairlane 500 ambulance (5341334578).jpg","source":"https://commons.wikimedia.org/wiki/File:1972_Ford_ZF_Fairlane_500_ambulance_(5341334578).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Australia","city":""},
{"id":"ems-23300466","name":"Uetersen RTW","model":"Mercedes-Benz Sprinter","author":"Huhu Uet","title":"RTW Uetersen Notfalleinsatz 01.JPG","source":"https://commons.wikimedia.org/wiki/File:RTW_Uetersen_Notfalleinsatz_01.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Germany","city":""},
{"id":"ems-11518085","name":"ASČR 309","model":"Volkswagen Crafter","author":"Radim Holiš","title":"Asociace samaritánů České republiky 04.JPG","source":"https://commons.wikimedia.org/wiki/File:Asociace_samarit%C3%A1n%C5%AF_%C4%8Cesk%C3%A9_republiky_04.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Czechia","city":""},
{"id":"ems-133872735","name":"SAMU 93","model":"","author":"Kevin.B","title":"Saint-Denis Pleyel - SAMU 93 (SMUR) & VSAV.jpg","source":"https://commons.wikimedia.org/wiki/File:Saint-Denis_Pleyel_-_SAMU_93_(SMUR)_%26_VSAV.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-178970424","name":"Croce Rossa Frosinone","model":"","author":"Luca.Fiorentini04","title":"CRIFrosinone1.jpg","source":"https://commons.wikimedia.org/wiki/File:CRIFrosinone1.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","country":"Italy","city":""},
{"id":"ems-38713301","name":"Leinster Rescue","model":"1988 Land Rover Defender","author":"Mic from Reading - Berkshire, United Kingdom","title":"Arklow, Co Wicklow - Ireland (4572840596).jpg","source":"https://commons.wikimedia.org/wiki/File:Arklow,_Co_Wicklow_-_Ireland_(4572840596).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"Ireland","city":""},
{"id":"ems-183668802","name":"SCDF PA113","model":"Mercedes-Benz Sprinter","author":"廣九直通車","title":"A SCDF RTW QX2539Y PA113@2.jpg","source":"https://commons.wikimedia.org/wiki/File:A_SCDF_RTW_QX2539Y_PA113@2.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-132041528","name":"Hindustan Copper","model":"","author":"Ank Kumar","title":"Ambulance, Hindustan Copper Limited, Ashiana Brahmananda, Jamshedpur, India ( Ank Kumar, Infosys Limited ) 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance,_Hindustan_Copper_Limited,_Ashiana_Brahmananda,_Jamshedpur,_India_(_Ank_Kumar,_Infosys_Limited_)_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"India","city":""},
{"id":"ems-141732978","name":"Verona Fire Brigade Display","model":"Fiat","author":"Adert","title":"VVFF - Santa Barbara 2023 a Verona 03.jpg","source":"https://commons.wikimedia.org/wiki/File:VVFF_-_Santa_Barbara_2023_a_Verona_03.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Italy","city":""},
{"id":"ems-107076617","name":"NYC Health + Hospitals","model":"Ford E-Series","author":"Tdorante10","title":"Union Tpke Utopia Pkwy td (2021-06-28) 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Union_Tpke_Utopia_Pkwy_td_(2021-06-28)_01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-4301962","name":"Croce Rossa Italiana","model":"Bianchi S9","author":"Pava","title":"Bianchi s9 di trequarti.jpg","source":"https://commons.wikimedia.org/wiki/File:Bianchi_s9_di_trequarti.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Bianchi_s9_di_trequarti.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-42401801","name":"Bammental MA SB 1183","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Bammental - Mercedes-Benz MA SB 1183 Rettungsdienst.JPG","source":"https://commons.wikimedia.org/wiki/File:Bammental_-_Mercedes-Benz_MA_SB_1183_Rettungsdienst.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-68258361","name":"Malteser KA-MH 983","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg - Rettungswagen - Mercedes-Benz - KA-MH 983 - 2018-04-06 18-52-34.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg_-_Rettungswagen_-_Mercedes-Benz_-_KA-MH_983_-_2018-04-06_18-52-34.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-73949345","name":"Malteser HD-MH 8301","model":"Mercedes-Benz Sprinter","author":"Photographs by Radosław Drożdżewski (User:Zwiadowca21)","title":"Heidelberg-Wieblingen - Rettungdienst - Malteser Hilfsdienst - Mercedes-Benz Sprinter 516 CDI - GSF - HD-MH 8301 - 2018-05-05 17-59-07.jpg","source":"https://commons.wikimedia.org/wiki/File:Heidelberg-Wieblingen_-_Rettungdienst_-_Malteser_Hilfsdienst_-_Mercedes-Benz_Sprinter_516_CDI_-_GSF_-_HD-MH_8301_-_2018-05-05_17-59-07.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-5798151","name":"DRK Halver","model":"Mercedes-Benz Sprinter","author":"Frank Vincentz","title":"Halver - Schlittenhunderennen 09 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Halver_-_Schlittenhunderennen_09_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-50734819","name":"Wanne RTW","model":"Mercedes-Benz Sprinter","author":"Jordi","title":"Wanne RTW (2).jpg","source":"https://commons.wikimedia.org/wiki/File:Wanne_RTW_(2).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-40404694","name":"Dortmund RTW 2015","model":"Mercedes-Benz Sprinter","author":"Emergency doc","title":"Dortmund-RTW-Generation-2015.JPG","source":"https://commons.wikimedia.org/wiki/File:Dortmund-RTW-Generation-2015.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-115802958","name":"RKiSH Gettorf 93-83-01","model":"Mercedes-Benz Sprinter","author":"Zufallspotter","title":"2022-03-04-RKISH-Gettorf-RTW-93-83-01.jpg","source":"https://commons.wikimedia.org/wiki/File:2022-03-04-RKISH-Gettorf-RTW-93-83-01.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-26199680","name":"RKiSH Schleswig-Holstein","model":"Mercedes-Benz Sprinter","author":"Huhu Uet","title":"RTW RKiSH 01.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_RKiSH_01.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Germany","city":""},
{"id":"ems-6912972","name":"FDNY Haz-Tac 597","model":"Ford F-Series Super Duty","author":"Flame37fighter","title":"FDNY Haz-Tec.JPG","source":"https://commons.wikimedia.org/wiki/File:FDNY_Haz-Tec.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:FDNY_Haz-Tec.JPG#Licensing","country":"United States","city":"New York City"},
{"id":"ems-15069350","name":"FDNY 492","model":"Ford F-Series Super Duty","author":"Phil Wiffen from Cambridge, United Kingdom","title":"IMG 5903 FDNY bus(4842913473).jpg","source":"https://commons.wikimedia.org/?curid=15069350","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":"New York City"},
{"id":"ems-68479016","name":"FDNY 1321","model":"Ford F-Series Super Duty","author":"Tdorante10","title":"Flatlands Av East 50.jpg","source":"https://commons.wikimedia.org/wiki/File:Flatlands_Av_East_50.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":"New York City"},
{"id":"ems-8952305","name":"Obihiro Fire Tri-Heart","model":"Isuzu","author":"NFDFC","title":"ObihiroFD Tri-Heart.jpg","source":"https://commons.wikimedia.org/wiki/File:ObihiroFD_Tri-Heart.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-177224362","name":"GADU Emergências","model":"","author":"Wilfredo Rodríguez (Wilfredor)","title":"Museu Oscar Niemeyer 2000 01.jpg","source":"https://commons.wikimedia.org/wiki/File:Museu_Oscar_Niemeyer_2000_01.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Brazil","city":""},
{"id":"ems-68636099","name":"Springville Ambulance 43","model":"Ford F-Series Super Duty","author":"An Errant Knight","title":"Springville ambulance 43 in parade, Springville, Utah, Jun 16.jpg","source":"https://commons.wikimedia.org/wiki/File:Springville_ambulance_43_in_parade,_Springville,_Utah,_Jun_16.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-56813245","name":"Bellingham Fire A4","model":"","author":"Alex Smith from Fort Collins, CO, United States","title":"Belingham Fire Ambulance 4 (17889767033).jpg","source":"https://commons.wikimedia.org/wiki/File:Belingham_Fire_Ambulance_4_(17889767033).jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"United States","city":""},
{"id":"ems-4671665","name":"Higashikurume Fire","model":"Toyota HiMedic","author":"Ypy31","title":"Higashikurume-himedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Higashikurume-himedic.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Higashikurume-himedic.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-183668964","name":"First Ambulance SMY5894T","model":"","author":"廣九直通車","title":"A NKTW SMY5894T.jpg","source":"https://commons.wikimedia.org/wiki/File:A_NKTW_SMY5894T.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-11366117","name":"Louisville Metro EMS 1255","model":"Ford E-Series","author":"Cbwetter at English Wikipedia","title":"LMEMS 1255 (8).JPG","source":"https://commons.wikimedia.org/wiki/File:LMEMS_1255_(8).JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:LMEMS_1255_(8).JPG#Licensing","country":"United States","city":""},
{"id":"ems-152285031","name":"DRK Hamburg-Harburg","model":"","author":"Arths-at","title":"DRK Hamburg-Harburg Land 01.JPG","source":"https://commons.wikimedia.org/wiki/File:DRK_Hamburg-Harburg_Land_01.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-158894489","name":"Nova Scotia EHS 552","model":"","author":"A Disappearing Act","title":"Nova Scotia Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Nova_Scotia_Ambulance.jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"Canada","city":""},
{"id":"ems-4665383","name":"Southwest Saitama Fire","model":"Toyota HiMedic","author":"Ypy31","title":"Saitamakennanseibu-himedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Saitamakennanseibu-himedic.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Saitamakennanseibu-himedic.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-92723288","name":"FDNY Parade Ambulance","model":"Ford F-Series Super Duty","author":"Terry Ballard from Merrick, New York, USA","title":"Bayside Queens St. Patrick's Day Parade (46585902585).jpg","source":"https://commons.wikimedia.org/wiki/File:Bayside_Queens_St._Patrick%27s_Day_Parade_(46585902585).jpg","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","country":"United States","city":"New York City"},
{"id":"ems-4671652","name":"Tokorozawa Fire","model":"Toyota HiMedic","author":"2008/8/31","title":"Tokorozawa-himedic.jpg","source":"https://commons.wikimedia.org/wiki/File:Tokorozawa-himedic.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Tokorozawa-himedic.jpg#Licensing","country":"Japan","city":""},
{"id":"ems-34733395","name":"Matungao Ambulance","model":"Mitsubishi","author":"Judgefloro","title":"JMatungao9460fvf 06.JPG","source":"https://commons.wikimedia.org/wiki/File:JMatungao9460fvf_06.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-21401568","name":"Malteser Xanten T4","model":"Volkswagen T4","author":"Alf van Beem","title":"Malteser VW Ambulanse, Stadverband Xanten.JPG","source":"https://commons.wikimedia.org/wiki/File:Malteser_VW_Ambulanse,_Stadverband_Xanten.JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-6505862","name":"Bydgoszcz Ambulance","model":"Mercedes-Benz Sprinter","author":"Pawel998","title":"SPRINTER-BYDGOSZCZ.jpg","source":"https://commons.wikimedia.org/wiki/File:SPRINTER-BYDGOSZCZ.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-31836980","name":"SVS Livorno EN 359 DY","model":"Volkswagen T5","author":"Piergiuliano Chesi","title":"Livorno SVS Pubblica Assistenza ambulance EN 359 DY 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Livorno_SVS_Pubblica_Assistenza_ambulance_EN_359_DY_02.JPG","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"Italy","city":""},
{"id":"ems-16056379","name":"FDNY Grand Central","model":"Ford F-Series Super Duty","author":"Kevin.B","title":"FDNY Ambulance Grand Central.JPG","source":"https://commons.wikimedia.org/wiki/File:FDNY_Ambulance_Grand_Central.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":"New York City"},
{"id":"ems-15334274","name":"DRK Heidelberg","model":"","author":"4028mdk09","title":"HD Rettungswagen DRK.jpg","source":"https://commons.wikimedia.org/wiki/File:HD_Rettungswagen_DRK.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-38060094","name":"Gapan City Ambulance","model":"Mitsubishi","author":"Judgefloro","title":"Jf0036SanLorenzo,GapanCityfvf 02.JPG","source":"https://commons.wikimedia.org/wiki/File:Jf0036SanLorenzo,GapanCityfvf_02.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Philippines","city":""},
{"id":"ems-36276461","name":"Paris Fire Brigade Bitche","model":"Renault Master III","author":"최광모","title":"141005Centre de secours Bitche, Paris, France13.jpg","source":"https://commons.wikimedia.org/wiki/File:141005Centre_de_secours_Bitche,_Paris,_France13.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"France","city":""},
{"id":"ems-69783641","name":"Palau Ambulance","model":"","author":"Abasaa","title":"Palauan Ambulance (cropped).JPG","source":"https://commons.wikimedia.org/wiki/File:Palauan_Ambulance_(cropped).JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Palauan_Ambulance_(cropped).JPG#Licensing","country":"Palau","city":""},
{"id":"ems-11900408","name":"ASB Orsenhausen 6/85-1","model":"Volkswagen T5","author":"Nefbilder","title":"SamaOrsenhausen6-85.JPG","source":"https://commons.wikimedia.org/wiki/File:SamaOrsenhausen6-85.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-16652145","name":"SAMU San Juan de los Lagos","model":"Ford E-Series","author":"AlejandroLinaresGarcia","title":"IndependenceDaySanJuan201127.jpg","source":"https://commons.wikimedia.org/wiki/File:IndependenceDaySanJuan201127.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Mexico","city":""},
{"id":"ems-59963400","name":"České Budějovice Ambulance","model":"Ford Transit","author":"Czeva","title":"ČBu, hospital, ambulance (02).jpg","source":"https://commons.wikimedia.org/wiki/File:%C4%8CBu,_hospital,_ambulance_(02).jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Czechia","city":""},
{"id":"ems-5130775","name":"Stafford County Fire M12","model":"Ford E-Series","author":"Rtruo85","title":"SCFR Berea M12.JPG","source":"https://commons.wikimedia.org/wiki/File:SCFR_Berea_M12.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:SCFR_Berea_M12.JPG#Licensing","country":"United States","city":"Virginia"},
{"id":"ems-79377451","name":"Circuit de Wallonie Ambulance","model":"","author":"CircuitDeWallonie2019","title":"Circuit de Wallonie 2019 - Nalinnes - Belgique 43.jpg","source":"https://commons.wikimedia.org/wiki/File:Circuit_de_Wallonie_2019_-_Nalinnes_-_Belgique_43.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Belgium","city":""},
{"id":"ems-18465545","name":"Daimler LRW 178","model":"Daimler","author":"Peter Edgeler","title":"LRW178 Daimler Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:LRW178_Daimler_Ambulance.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United Kingdom","city":"England"},
{"id":"ems-16172700","name":"DRK Herten","model":"","author":"Frank Vincentz","title":"Herten - Kunsthandwerkermarkt 2011 38 ies.jpg","source":"https://commons.wikimedia.org/wiki/File:Herten_-_Kunsthandwerkermarkt_2011_38_ies.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Germany","city":""},
{"id":"ems-198361247","name":"DRK Starkenburg","model":"","author":"Palindrom98","title":"KTW DRK Stabu.jpg","source":"https://commons.wikimedia.org/wiki/File:KTW_DRK_Stabu.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Germany","city":""},
{"id":"ems-41461439","name":"Kitseküla Ambulance","model":"Volkswagen T4","author":"Dmitry G","title":"Volkswagen ambulance in Kitseküla.JPG","source":"https://commons.wikimedia.org/wiki/File:Volkswagen_ambulance_in_Kitsek%C3%BCla.JPG","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Volkswagen_ambulance_in_Kitsek%C3%BCla.JPG#Licensing","country":"Estonia","city":""},
{"id":"ems-183668971","name":"Singapore Ambulance SNA8752X","model":"","author":"廣九直通車","title":"A NKTW SNA8752X.jpg","source":"https://commons.wikimedia.org/wiki/File:A_NKTW_SNA8752X.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""},
{"id":"ems-31594077","name":"Mońki Ambulance","model":"","author":"Henryk Borawski","title":"Ambulans ratunkowy P w Mońkach 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_ratunkowy_P_w_Mo%C5%84kach_1.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Poland","city":""},
{"id":"ems-21103017","name":"Suita Fire Department","model":"","author":"Tokumeigakarinoaoshima","title":"Ambulance of Suita fire dept..JPG","source":"https://commons.wikimedia.org/wiki/File:Ambulance_of_Suita_fire_dept..JPG","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Japan","city":""},
{"id":"ems-172977","name":"Kreis Gütersloh","model":"Mercedes-Benz Sprinter","author":"user:Wiki-observer","title":"Ambulance Germany.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_Germany.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","country":"Germany","city":""},
{"id":"ems-91853306","name":"Herne RTW","model":"Mercedes-Benz Sprinter","author":"dktue","title":"RTW am EVK in Herne.jpg","source":"https://commons.wikimedia.org/wiki/File:RTW_am_EVK_in_Herne.jpg","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","country":"Germany","city":""},
{"id":"ems-19497123","name":"Sitka EMS","model":"Ford F-Series Super Duty","author":"Vultureroost","title":"SitkaEMSatMtEdgecumbeHospitalER.JPG","source":"https://commons.wikimedia.org/wiki/File:SitkaEMSatMtEdgecumbeHospitalER.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United States","city":""},
{"id":"ems-87727171","name":"Gold Cross Ambulance","model":"Ford F-Series Super Duty","author":"An Errant Knight","title":"Ambulance at City Creek Center, Oct 16.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_at_City_Creek_Center,_Oct_16.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-32038490","name":"Land Rover Brooklands","model":"Land Rover","author":"allen watkin from London, UK","title":"Land Rover ambulance (3338041819).jpg","source":"https://commons.wikimedia.org/wiki/File:Land_Rover_ambulance_(3338041819).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United Kingdom","city":"England"},
{"id":"ems-112699704","name":"Indonesian Off-Road Ambulance","model":"","author":"en:United States Agency for International Development","title":"In rural Indonesia USAID convened local governments and businesses to develop off-road ambulances that get women to the hospital in time, no matter how tough the terrain (3).jpg","source":"https://commons.wikimedia.org/wiki/File:In_rural_Indonesia_USAID_convened_local_governments_and_businesses_to_develop_off-road_ambulances_that_get_women_to_the_hospital_in_time,_no_matter_how_tough_the_terrain_(3).jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:In_rural_Indonesia_USAID_convened_local_governments_and_businesses_to_develop_off-road_ambulances_that_get_women_to_the_hospital_in_time,_no_matter_how_tough_the_terrain_(3).jpg#Licensing","country":"Indonesia","city":""},
{"id":"ems-17172840","name":"Komatsu Fire Department","model":"Toyota HiMedic","author":"Hirorinmasa","title":"Komatsu Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Komatsu_Ambulance.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-72574597","name":"Niigata City Fire Bureau","model":"Toyota HiAce","author":"Rebirth10","title":"Niigata City Ambulance.jpg","source":"https://commons.wikimedia.org/wiki/File:Niigata_City_Ambulance.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Japan","city":""},
{"id":"ems-31082827","name":"Kumamoto Fire Services","model":"","author":"hyolee2","title":"Kumamoto City Fire Services Bureau Ambulance.JPG","source":"https://commons.wikimedia.org/wiki/File:Kumamoto_City_Fire_Services_Bureau_Ambulance.JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"Japan","city":""},
{"id":"ems-41319417","name":"Mońki Emergency Ambulance","model":"Mercedes-Benz Sprinter","author":"Henryk Borawski","title":"Ambulans ratunkowy w Mońkach 1.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans_ratunkowy_w_Mo%C5%84kach_1.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-98163328","name":"Tomaszów Ambulance","model":"","author":"WrS.tm.pl","title":"Ambulance in Tomaszów Mazowiecki.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Tomasz%C3%B3w_Mazowiecki.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Ambulance_in_Tomasz%C3%B3w_Mazowiecki.jpg#Licensing","country":"Poland","city":""},
{"id":"ems-140833957","name":"Niebrów Ambulance","model":"Mercedes-Benz Sprinter","author":"WrS.tm.pl","title":"The ambulance in Tomaszów Mazowiecki, in the Niebrów housing estate. In the background, a block of flats at Kwiatowa Street 21.jpg","source":"https://commons.wikimedia.org/wiki/File:The_ambulance_in_Tomasz%C3%B3w_Mazowiecki,_in_the_Niebr%C3%B3w_housing_estate._In_the_background,_a_block_of_flats_at_Kwiatowa_Street_21.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:The_ambulance_in_Tomasz%C3%B3w_Mazowiecki,_in_the_Niebr%C3%B3w_housing_estate._In_the_background,_a_block_of_flats_at_Kwiatowa_Street_21.jpg#Licensing","country":"Poland","city":""},
{"id":"ems-116223754","name":"Warsaw Ambulance","model":"","author":"Raf24~commonswiki","title":"Ambulans, WAW.jpg","source":"https://commons.wikimedia.org/wiki/File:Ambulans,_WAW.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Poland","city":""},
{"id":"ems-37185204","name":"Valdosta Ambulance","model":"Ford F-Series Super Duty","author":"Michael Rivera","title":"2014 Greater Valdosta Community Christmas Parade 011.JPG","source":"https://commons.wikimedia.org/wiki/File:2014_Greater_Valdosta_Community_Christmas_Parade_011.JPG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-26184542","name":"Tri-Towns EMS","model":"Ford F-Series Super Duty","author":"Lee Cannon from Bayville aka West Fenwick, DE, USA","title":"Flintstone, MD Fire & EMS Parade 3 June 2011 (5879198512).jpg","source":"https://commons.wikimedia.org/wiki/File:Flintstone,_MD_Fire_%26_EMS_Parade_3_June_2011_(5879198512).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-58277544","name":"North Las Vegas Fire Rescue 53","model":"","author":"Tomás Del Coro from Las Vegas, Nevada, USA","title":"North Las Vegas Fire Dept. Paramedic 53 Rescue (9360751169).jpg","source":"https://commons.wikimedia.org/wiki/File:North_Las_Vegas_Fire_Dept._Paramedic_53_Rescue_(9360751169).jpg","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","country":"United States","city":""},
{"id":"ems-177187180","name":"Las Vegas Fire Paramedic 5","model":"","author":"Tomás Del Coro from Fabulous Las Vegas, Nevada, USA","title":"Las Vegas Fire Rescue Paramedic 5 (54673556424).jpg","source":"https://commons.wikimedia.org/wiki/File:Las_Vegas_Fire_Rescue_Paramedic_5_(54673556424).jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"United States","city":""},
{"id":"ems-26052992","name":"Memphis Fire Department","model":"","author":"Thomas R Machnitzki ( thomas machnitzki.com )","title":"Memphis Fire Dept ambulance Memphis TN 2013-05-12 018.jpg","source":"https://commons.wikimedia.org/wiki/File:Memphis_Fire_Dept_ambulance_Memphis_TN_2013-05-12_018.jpg","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","country":"United States","city":""},
{"id":"ems-11367184","name":"Ballygowan Ambulance","model":"","author":"Ardfern","title":"Ballygowan roundabout, August 2010 (03).JPG","source":"https://commons.wikimedia.org/wiki/File:Ballygowan_roundabout,_August_2010_(03).JPG","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","country":"United Kingdom","city":""},
{"id":"ems-10291721","name":"Pubbliche Assistenze","model":"Fiat Ducato","author":"Giuseppe Bollanti","title":"LIVREA Pubbliche Assistenze.jpg","source":"https://commons.wikimedia.org/wiki/File:LIVREA_Pubbliche_Assistenze.jpg","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:LIVREA_Pubbliche_Assistenze.jpg#Licensing","country":"Italy","city":""},
{"id":"ems-183668972","name":"Singapore Ambulance SNC7129K","model":"","author":"廣九直通車","title":"A NKTW SNC7129K.jpg","source":"https://commons.wikimedia.org/wiki/File:A_NKTW_SNC7129K.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","country":"Singapore","city":""}
];

;
// Neighbors at the open house. Local origin is on the ground between the shoes.
const Folks = (() => {
  const ink='#302637', ivory='#fff9e9', gold='#ffca3d',red='#ed4540',teal='#22b6a6',sky='#70dbe5',blue='#326ac5',navy='#253b5d',rose='#ff7785',mint='#91d979';
  const shirts=[red,'#ef6e38',teal,gold,blue,rose,'#8950a5',mint,'#186b86',ivory], skins=['#ffe0b7','#ca8452','#915539','#f5b984','#774334','#bd7045','#ffcd9f','#ab6544'], hairColors=['#442727','#973e24','#281e28','#653421','#251c25','#c8652f','#f3b644','#e6d6bc'];
  const paths=new Map();
  function draw(c,x,y,scale,kind='guest',seed=0){
    const k=kind, n=Math.imul((seed|0)^0x3851,2654435761)>>>0;
    const kid=['kid','balloon','kite','icecream','skater','snow'].includes(k);
    const fire=k==='fire'||k==='hose', medic=k==='medic', space=k==='astronaut', wheel=k==='wheelchair', bike=k==='bike', band=k==='band', winter=k==='snow'||k==='santa', santa=k==='santa', clown=k==='clown'||k==='juggle', chef=k==='chef';
    const shirt=fire?'#c8842d':medic||band?navy:chef||space?ivory:santa?red:clown?gold:shirts[(n>>>8)%10];
    const accent=[red,sky,gold,teal,rose,blue][(n>>>14)%6],pants=medic?navy:space?ivory:fire?'#926036':clown?'#3696be':[navy,'#493d68','#346f92','#536647','#8e4554'][n%5];
    const skin=skins[(n>>>17)%8],hair=santa?'#efebe0':clown?red:hairColors[(n>>>21)%8], style=(n>>>25)%8;
    c.save(); c.translate(x,y); c.scale((n&1024)?-scale:scale,scale); c.lineJoin=c.lineCap='round';
    function paint(f,w=1.55,s=ink,p){
      if(f){c.fillStyle=f;p?c.fill(p):c.fill();}
      if(w){c.lineWidth=w;c.strokeStyle=s;p?c.stroke(p):c.stroke();}
    }
    function line(d,f=null,w,s){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      paint(f,w,s,paths.get(d));
    }
    function oval(a,b,r,h,f,w,s){
      c.beginPath();c.ellipse(a,b,r,h,0,0,6.2832);paint(f,w,s);
    }
    const dot=(a,b,r,f,w=0)=>oval(a,b,r,r,f,w);
    function bar(a,b,d,e,w,f){
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);paint(null,w,f);
    }
    function limb(a,b,d,e,w,f){
      bar(a,b,d,e,w+2.8,ink);bar(a,b,d,e,w,f);
    }
    const shadow=(w)=>oval(2,-1,w,3.1,'#462e542f',0);
    const star=(a,b,r,color)=>{
      c.save(); c.translate(a,b); c.scale(r,r);
      line('M0 -1L.3 -.34L1 -.27L.5 .24L.6 .95L0 .61L-.6 .95L-.5 .24L-1 -.27L-.3 -.34Z',color,0);c.restore();
    };
    if(k==='duck'){
      shadow(11);line('M-12 -12Q-6 -9 -2 -11Q4 -15 8 -11Q12 -2 1 -2Q-10 -1 -12 -12Z',gold);
      line('M-8 -9Q-1 -11 2 -9Q0 -4 -6 -7',ivory,1);
      dot(6,-14,5.6,gold,1.5);dot(7,-15,1.25,ink);
      line('M10 -14L16 -13Q14 -9 10 -11Z','#fa7723',1.2);
      if(n%3===0)line('M1 -18Q3 -24 8 -21L11 -18L14 -17L1 -17Z',red,1.3);
      c.restore();return;
    }
    if(k==='dog'||k==='cat'){
      const cat=k==='cat', coat=[ivory,'#ef9d47','#ae5d30','#9697a1',ivory][n%5], spot=cat?'#974321':ink;
      shadow(18);
      if(cat)line('M-8 -9C-22 -5 -24 -26 -19 -23Q-17 -11 -10 -14',coat);
      else line('M-10 -10Q-23 -18 -17 -21L-8 -13',coat);
      line('M-12 -4L-13 -12Q-12 -18 -6 -17L6 -16L12 -11L11 -5Q15 -2 12 -1L6 -1L4 -7L-5 -7L-7 -2Q-14 1 -12 -4Z',coat);
      if(!cat){dot(-6,-13,4,spot);dot(-1,-11,1.8,spot);}
      else line('M-9 -16L-8 -12M-5 -16L-4 -13',null,2,spot);
      line('M2 -15L13 -13L4 -7Z',red,1.2);
      line(cat?'M2 -19L1 -29L7 -25Q11 -26 14 -25L19 -29L18 -20Q20 -13 12 -12Q3 -11 2 -19Z':'M3 -16Q0 -26 8 -26Q16 -28 17 -20L21 -19Q24 -12 14 -12Q5 -11 3 -16Z',coat);
      if(!cat)line('M6 -25Q-2 -27 -2 -17Q0 -11 6 -20Z',spot,1.3);
      if(!cat&&coat===ivory)dot(9,-21,3.3,spot);
      if(cat){bar(5,-17,0,-16,1,ink);bar(16,-17,21,-16,1,ink);}
      dot(10,-20,1.35,ink);dot(15,-20,1.3,ink);dot(cat?13:20,-17,1.8,cat?rose:ink);
      if(!cat){line('M16 -14Q17 -7 13 -10L12 -14Z',rose,1.2);dot(10,-20,.55,ivory);}
      if(n%4===1)line('M3 -25L7 -37L14 -26Z',gold,1.3);
      if(n%4===2&&!cat){line('M1 -25Q2 -32 9 -31Q14 -31 15 -26L20 -24L0 -23Z',red,1.3);star(10,-28,2,gold);}
      c.restore();return;
    }
    if(kid)c.scale(.77,.73);
    shadow(bike?30:wheel?21:15);
    if(k==='skater'){
      dot(-10,-2,2.8,ink);dot(10,-2,2.8,ink);
      line('M-23 -8Q-16 -6 -10 -7L14 -7L24 -10Q24 -3 14 -3L-16 -3Q-23 -3 -23 -8Z',teal);
      c.translate(0,-6);
    }
    if(k==='umbrella'){
      bar(-16,-22,-16,-83,2,ink);
      line('M-52 -59Q-49 -78 -16 -81Q13 -80 20 -59Q11 -63 2 -58Q-8 -63 -16 -58Q-23 -63 -34 -58Q-42 -63 -52 -59Z',red);
      line('M-34 -58Q-34 -72 -16 -81L-16 -58Q-23 -63 -34 -58ZM2 -58Q3 -73 -16 -81Q13 -80 20 -59Q11 -63 2 -58Z',gold,1);
    }
    if(k==='kite'){
      line('M-15 -34Q-53 -59 -44 -89',null,1.2);
      line('M-44 -88L-65 -100L-60 -118L-39 -114Z',red);
      line('M-44 -88L-52 -107L-39 -114ZM-60 -118L-52 -107L-65 -100Z',gold,1.1);
      line('M-44 -89Q-59 -81 -58 -66',null,1.3);line('M-61 -83L-51 -75L-59 -74L-53 -83Z',sky,1.1);
    }
    if(k==='balloon'){
      for(let j=0;j<3;j++){
        const X=-30+j*13,Y=[-69,-83,-64][j];
        bar(-15,-34,X,Y+11,1,ink);oval(X,Y,10,12,[red,teal,gold][j]);oval(X-4,Y-4,2,3,ivory,0);dot(X,Y+12,1.8,ink);
      }
    }
    if(bike){
      for(const X of [-18,20]){dot(X,-13,11.8,ivory,3);dot(X,-13,9,'#c3dcdb');dot(X,-13,2.3,ink);}
      line('M-18 -13L-5 -27L1 -13ZM-5 -27L14 -27L1 -13M20 -13L12 -34L18 -35',null,4.8);
      line('M-18 -13L-5 -27L1 -13ZM-5 -27L14 -27L1 -13M20 -13L12 -34L18 -35',null,2,red);
      c.translate(-4,-7);
    }
    if(wheel){dot(15,-5,4,ink);bar(-14,-8,-16,-32,4,ink);bar(-15,-32,-20,-32,3,ink);bar(-13,-9,14,-8,3,ink);}
    const lively=k==='dancer'||k==='skater'||k==='juggle'||k==='hose'||k==='kid'||k==='kite';
    const stride=lively?12:5+(n%4);
    function shoe(X,Y){
      oval(X+1,Y,5.7,3.2,fire||medic||band?ink:space?'#bcc9cd':accent,1.5);
      bar(X-2,Y+1,X+4,Y+1,1.1,ivory);
    }
    if(wheel||bike){
      limb(-4,-19,9,-18,6,pants);limb(9,-18,bike?4:13,bike?-6:-7,5,pants);shoe(bike?5:15,bike?-6:-7);
      if(bike){limb(-3,-19,-7,-13,5,pants);shoe(-6,-13);}
    }else{
      for(const side of [-1,1]){
        const X=stride*side,Y=lively&&side<0&&k!=='hose'?-10:-4;
        limb(side*4,-21,X,Y-2,6.4,pants);shoe(X,Y);
        if(fire)bar(X-2.8,Y-5,X+2.8,Y-5,2.5,'#ffeb5c');
      }
    }
    if(!fire&&!medic&&!space&&!chef&&!winter&&!clown&&style===2)oval(-10,-44,8,14,hair);
    if(space)line('M-11 -17L-17 -17L-17 -41L-8 -41Z','#a3bdcf');
    line('M-10 -18L-8 -34Q-7 -39 0 -39Q7 -39 9 -34L10 -18Q1 -15 -10 -18Z',shirt);
    if(fire){bar(-8,-22,8,-22,4,'#ffed52');bar(-7,-30,7,-30,2.4,'#ffed52');bar(0,-21,0,-35,1.3,ink);}
    else if(medic||band||space){line('M-6 -35L0 -30L6 -35',ivory,1);line('M-9 -20H9',null,2.8,ink);star(4,-29,3.7,medic?sky:gold);if(medic)bar(-6,-28,-2,-28,1.1,ivory);}
    else if(santa){bar(0,-20,0,-36,4,ivory);bar(-8,-23,8,-23,4,ink);dot(0,-23,2.8,gold);}
    else if(chef||clown){
      for(let j=0;j<3;j++)dot(0,-22-j*4,1.5,clown?red:ink);
      line('M-6 -36L6 -30L6 -36L-6 -30Z',red,1.1);
    }else if((n%3)===0){bar(-8,-26,8,-26,2.5,ivory);bar(-7,-31,7,-31,2.5,ivory);}
    else if(n%3===1)star(0,-28,5,shirt===ivory?red:ivory);
    if(wheel){dot(-6,-12,11.6,'#dee3e6',2.4);dot(-6,-12,8.3,sky,1.3);dot(-6,-12,2.4,navy);line('M-12 -18L0 -6M0 -18L-12 -6',null,1.1);}
    function arm(side,X,Y,bend=0){
      const ex=side*12,ey=-28+bend;
      limb(side*7,-33,ex,ey,5.5,shirt);limb(ex,ey,X,Y,4,fire||space||winter?shirt:skin);
      dot(X,Y,3.2,space?ivory:skin,1.35);
    }
    const raised=k==='juggle'||k==='dancer'||k==='skater';
    if(k!=='camera'){
      if(k==='hose'){arm(-1,5,-24);arm(1,15,-26);}
      else if(bike){arm(-1,13,-28);arm(1,20,-28);}
      else{
        arm(-1,raised?-22:-15,raised?-40:['balloon','kite','umbrella'].includes(k)?-34:-21,raised?-4:0);
        if(k==='icecream'||band)arm(1,18,-32);
        else if(raised||(!wheel&&n%4===0))arm(1,19,-42,-6);
        else arm(1,14,-22);
      }
    }
    if(k==='hose'){
      line('M-42 -3Q-13 2 -12 -13Q-10 -27 15 -25',null,5.5);
      line('M-42 -3Q-13 2 -12 -13Q-10 -27 15 -25',null,2.6,gold);
      limb(12,-25,21,-28,5,navy);
      line('M24 -29Q45 -46 56 -22M25 -28Q40 -42 48 -32',null,2.1,'#43c4e0');dot(57,-18,2.5,sky);dot(54,-31,1.8,blue);dot(47,-15,2.2,sky);
    }
    if(k==='juggle'){
      for(let j=0;j<4;j++){const a=-24+j*16,b=[-52,-77,-83,-57][j];dot(a,b,5.2,[blue,red,mint,rose][j],1.4);dot(a-2,b-2,1.5,ivory);}
      line('M-28 -62L-25 -67M22 -69L19 -74',null,1.1);
    }
    if(k==='icecream'){line('M18 -31L12 -44L23 -44Z',gold);dot(18,-45,5,rose,1.2);dot(18,-51,5.2,mint,1.2);dot(18,-57,4.8,ivory,1.2);dot(22,-39,1.7,rose);}
    c.save();c.translate(0,-47);c.rotate(raised?-.21:kid?.11:((n>>>7)%5-2)*.037);
    if(kid)c.scale(1.11,1.12);
    if(space)dot(0,0,16,ivory,2);
    if(style===3&&!space&&!fire&&!chef&&!band&&!clown&&!winter)dot(-6,-10,6,hair,1.3);
    dot(-10,1,3,skin,1.4);dot(11,1,2.5,skin,1.3);
    line('M-11 -2Q-11 -12 0 -12Q12 -12 12 -1Q15 10 2 11Q-11 11 -11 -2Z',skin);
    if(clown){dot(-11,-4,5,red,1.3);dot(10,-7,4,red,1.3);}
    if(!space&&style!==6){
      line(style%2?'M-10 2Q-16 -10 -6 -12Q8 -17 12 -7L12 -1L8 -6L5 -4L4 -7Q0 -3 -7 -4L-8 1Z':'M-10 2Q-15 -11 -6 -12Q5 -16 12 -9L13 -4Q9 -4 6 -7Q3 -3 -2 -4L0 -7Q-5 -3 -8 -3L-8 1Z',hair,1.2);
      if(style===4||style===0){dot(-8,-8,4.7,hair);dot(-2,-10,5.4,hair);dot(5,-9,4.3,hair);}
    }
    if(santa)line('M-10 1Q-6 5 0 3Q6 2 12 2Q11 15 -1 16Q-12 14 -10 1Z',ivory,1.1);
    if((n>>>9)%6===1&&!space&&!clown){
      dot(-2,1,4.4,'#ffffed40',1.1);dot(8,1,4.3,'#ffffed40',1.1);bar(2,0,4,0,1.1,ink);bar(-9,-1,-6,0,1.1,ink);
    }
    if(raised||n%9===4)line('M-5 1Q-3 -2 -1 1M6 1Q8 -2 10 1',null,1.6);
    else for(const X of [-2,8]){oval(X,.3,1.35,1.9,ink,0);dot(X+.4,-.4,.44,ivory);}
    oval(-6,4,2.1,1.2,'#ec735578',0);
    if(clown)dot(3,3,2.8,red,1);
    if(raised||n%3===1)line('M0 5Q4 6 7 4Q6 9 3 9Q1 9 0 5Z',red,1.2);
    else line('M1 6Q4 8 6 5',null,1.3);
    if(fire){
      line('M-14 -6Q-11 -17 0 -17Q10 -17 12 -7L17 -5L-15 -3L-18 -5Z',n%2?red:gold);
      line('M-6 -7Q-5 -16 -1 -17M-13 -6L11 -8',null,1.2);
      line('M-1 -14L6 -14L7 -9L3 -6L-1 -8Z',ivory,1.2);star(3,-11,2,ink);
    }else if(winter){
      line('M-11 -6Q-11 -23 6 -18L16 -9Q10 -12 11 -5Z',santa?red:accent);
      limb(-11,-6,11,-6,5,ivory);dot(16,-9,4.4,ivory,1.3);
    }else if(chef)line('M-10 -5L-11 -13C-22 -17 -12 -26 -6 -22Q-1 -31 6 -23Q19 -25 11 -14L10 -5Z',ivory);
    else if(space){dot(1,-1,13,'#a7ffff39',1.5);line('M-10 -3Q-9 -8 -5 -10',null,2.5,ivory);}
    else if(band||medic||bike||k==='skater'||(!clown&&n%5===1)){
      if(band){line('M-12 -6L-13 -20L12 -20L11 -6Z',navy);star(2,-14,4,gold);oval(-3,-24,3.8,7,red);}
      line('M-12 -4Q-11 -15 0 -15Q10 -15 12 -6L17 -5Q16 -3 11 -4Z',band?gold:medic?navy:bike?red:accent);if(medic)star(4,-10,3,ivory);
    }else if(clown){line('M-10 -10L-5 -23L4 -11Z',teal);dot(-5,-23,3,gold,1);}
    else if(style===6){line('M-9 -5L-6 -6M6 -6L10 -5',null,2,hair);}
    c.restore();
    if(k==='camera'){arm(-1,-6,-39,-2);arm(1,11,-39,-2);line('M-7 -45H11V-35H-7Z',navy);dot(3,-40,4.6,sky,1.4);dot(3,-40,2.5,ink);dot(8,-43,1,ivory);}
    if(band){line('M5 -40L20 -39L28 -44V-29L20 -35L5 -38Z',gold,1.35);oval(28,-36,2,7,'#de8434',1.1);line('M34 -45V-53L40 -55V-48',null,1.5);dot(32,-45,2.3,ink);dot(38,-48,2.3,ink);}
    c.restore();
  }
  return {draw};
})();

// Original ink & gouache scenery, drawn once for the current spread.
// All distances are in page coordinates. The moving camera stays independent
// of the art and of the alpha masks used for picking partially covered rigs.
const Art=(()=>{
const W=2720,H=1640,ink='#302b3b',chalk='#fff8df',red='#ef5140',blue='#407aa8',gold='#ffca33',teal='#219e91',pinks='#f58b85';
const colors=[red,gold,teal,'#56afd3','#fc9053','#e883a8','#7f95c5'];
const extra=['3911','3912','3917','3918','3919','3910','columbia1929','engine32','tiller','vintage','mpd','sheriff','isp','smithton','utv','3999','plow'];
const sprites={};
function bitmap(id){return sprites[id]||(sprites[id]=new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=()=>{delete sprites[id];no(Error('Missing '+id))};im.src='find-the-rig/'+id+'.webp'}))}
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const rand=(n)=>()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296};
async function paint(level){
 const {w,n,roads,cells,wanted,others,story}=level, snowy=w===6,night=w===8,rain=w===7;
 const images={};await Promise.all([...extra,...wanted,...others].map(async k=>images[k]=await bitmap(k)));
 const factor=Math.min(1.45,Math.max(1,devicePixelRatio*.8)), bg=make(Math.round(W*factor),Math.round(H*factor));
 let c=bg.getContext('2d',{alpha:false}); c.scale(factor,factor);
 let random=rand(5831*n),pick=a=>a[Math.floor(random()*a.length)],r=(a,b)=>a+random()*(b-a);
 const grass=snowy?'#e7f4f8':night?'#397478':rain?'#88b887':'#abd772',shade=snowy?'#95c6df':night?'#16485b':'#6aaf60';
 const dark=night?'#293e56':rain?'#6a7889':'#969eaa',stone=night?'#686b78':snowy?'#ccdbea':'#e9d3ae';
 const leaf=night?['#13474f','#226857','#50926b']:snowy?['#285a5d','#52977c','#f6fcff']:['#2b7854','#56ad54','#9ed951'];
 function set(){c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle'}
 function finish(fill,stroke=ink,t=2){if(fill){c.fillStyle=fill;c.fill()}if(stroke&&t){c.lineWidth=t;c.strokeStyle=stroke;c.stroke()}}
 function b(x,y,a,h,f,s=ink,t=2,rad=0){c.beginPath();if(rad)c.roundRect(x,y,a,h,rad);else c.rect(x,y,a,h);finish(f,s,t)}
 function e(x,y,a,h,f,s=ink,t=2){c.beginPath();c.ellipse(x,y,a,h,0,0,Math.PI*2);finish(f,s,t)}
 function line(p,s=ink,t=2,f=null){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(f)c.closePath();finish(f,s,t)}
 function path(d,f=null,s=ink,t=2){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=t;c.strokeStyle=s;c.stroke(p)}}
 function txt(v,x,y,size,col,width,font='800 '+size+'px Display, sans-serif'){c.font=font;c.fillStyle=col;c.fillText(v,x,y,width)}
 function at(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
 const sh=(x,y,a,h)=>e(x,y,a,h,'#29223736',null);
 const who=(x,y,k,kind,seed=Math.floor(random()*1e6))=>Folks.draw(c,x,y,k,kind,seed);
 function flags(x,y,len,sag=27,lights=false){
  const Y=u=>y+sag*Math.sin(Math.PI*u);let pts=[];
  for(let j=0;j<=30;j++)pts.push(x+len*j/30,Y(j/30));line(pts,ink,2);
  const count=Math.floor(len/(lights?22:33));
  for(let j=0;j<count;j++){
   const f=(j+.5)/count,v=x+len*f,l=Y(f);
   if(lights||night){b(v-3,l,6,7,ink);e(v,l+10,5,7,[gold,chalk,'#ff877b','#9affde'][j%4],ink,1.2)}
   else line([v-12,Y(f-11/len),v+12,Y(f+11/len),v-1,l+23],ink,1.6,[red,chalk,teal,gold,'#79b8df'][j%5]);
  }
 }
 function shrub(x,y,k=1,palette=leaf){
  at(x,y,k,()=>{
   path('M-35 -2 Q-50 -20 -33 -25 Q-36 -40 -19 -39 Q-6 -62 10 -44 Q29 -51 31 -30 Q52 -25 36 -1 Q7 9 -35 -2Z',palette[0]);
   path('M-34 -11Q-41 -27 -25 -25Q-29 -39 -13 -35Q-3 -52 10 -40Q26 -45 25 -26Q42 -28 35 -15Q18 -21 13 -11Q0 -20 -10 -9Q-22 -16 -34 -11',palette[1],null);
   path('M-31 -26 Q-30 -41 -16 -37 Q-6 -55 9 -43Q27 -47 26 -29 Q15 -35 11 -28Q1 -39 -9 -30Q-16 -36 -31 -26',palette[2],null);
   for(const [a,h] of [[-21,-22],[6,-18],[20,-33],[-9,-8]])line([a-5,h-2,a,h+1,a+3,h-4],palette[0],1.7)
  })
 }
 function tree(x,y,k=1,pine=false){
  at(x,y,k,()=>{
   sh(13,0,67,16);
   path('M-16 1L-7 -14L-6 -44L-34 -84L-5 -58L-1 -111L8 -64L34 -84L9 -43L10 -11L21 2Q10 0 6 -4L-3 4L-7 -3Z','#976344');
   line([-6,-6,1,-30,1,-69],'#e7a465',3);
   if(pine)for(let j=0;j<3;j++){
    const y=-42-40*j,a=65-13*j;line([-a,y,0,y-85,a,y,15,y-7,0,y+4,-14,y-8],ink,2,leaf[j?1:0]);
    if(snowy||j===2)line([-a*.82,y-13,0,y-85,a*.82,y-13,12,y-28,0,y-18,-16,y-27],null,0,leaf[2])
   }else{
    shrub(-18,-61,1.34);shrub(28,-69,1.22);shrub(-3,-106,1.48);
    if(w===2||w===0)for(let j=0;j<5;j++)e(r(-38,38),r(-140,-84),4,4,j%2?'#ffc243':'#f97855',ink,1)
   }
   if(night||snowy&&n%2){flags(-49,-101,93,17,true);flags(-38,-73,80,16,true)}
  })
 }
 function flowers(x,y,k){
  at(x,y,k,()=>{for(let a=0;a<11;a++){let g=a*9-46,h=r(-16,1);line([g-4,h,g,h+9,g+6,h-1],shade,3);e(g,h,4,4,pick([chalk,gold,pinks,red]),ink,1);e(g,h,1.7,1.7,gold,null)}})
 }
 function skyline(){
  b(0,0,W,H,grass,null);
  b(0,0,W,201,night?'#29354f':rain?'#8598ac':snowy?'#a8d9e7':'#8ad8ea',null);
  const sun=190+(n*457)%2290;
  e(sun,72,47,47,night?chalk:'#ffda5f',night?'#ded3a4':'#fff8b3',5);
  if(night)for(let i=0;i<120;i++)e(r(0,W),r(0,150),r(1,3),2,chalk,null);
  for(let i=0;i<12;i++)at(i*248+r(-45,45),r(20,129),r(.6,1.5),()=>{
   path('M-68 6Q-73 -11 -48 -11Q-42 -29 -21 -22Q-2 -62 25 -23Q44 -26 48 -8Q81 -13 71 7Z',night?'#465674':rain?'#b0bccc':chalk,null);
   line([-35,15,24,15],night?'#455976':'#d4eff2',4);
  });
  for(let i=0;i<24;i++){const x=r(0,W),y=r(20,112);line([x-9,y-3,x,y+3,x+10,y-3],night?chalk:'#435263',2.2)}
  for(let i=-1;i<10;i++)e(325*i,203,322,r(74,116),night?'#375663':snowy?'#cae4f4':'#73b99b',null);
  // South Jefferson's white mill, old brick shop roofs, grain bins, dormers
  // and the steeples along Washington break up the distant tree line.
  const country=w===3||w===5,roof=snowy?chalk:night?'#324462':'#796375';
  const stoneLine=night?'#233046':'#45546a',sash=night?gold:'#507b92';
  const choices=[...cells[0]].map((type,i)=>({x:i*340+170,type,i}));
  // The taller objects need an open patch of sky behind the first row.
  const rank=t=>'WQiSvsk'.includes(t)?3:'GBX*LDR7T=E'.includes(t)?0:1;
  choices.sort((a,b)=>rank(a.type)-rank(b.type)||((a.i*5+n)%8)-((b.i*5+n)%8));
  // In these three skylines the tall pines would cover the Tin Man lettering.
  const towerColumn={33:5,56:0,60:6}[n];
  if(towerColumn!==undefined)choices.unshift(...choices.splice(choices.findIndex(c=>c.i===towerColumn),1));
  const distant=cells[0].includes('W')?null:choices.shift().x;
  const mill=choices.shift().x,church=choices.shift().x,fest=choices.shift().x;
  function littleWindow(x,y,k=1){
   at(x,y,k,()=>{b(-5,-8,10,17,sash,stoneLine,1.3,2);line([-4,-1,4,-1],chalk,1.2);line([-6,9,6,9],chalk,2)})
  }
  c.save();c.beginPath();c.rect(0,0,W,185);c.clip();
  for(let i=0;i<(country?18:36);i++){
   const x=(i+.25)*W/(country?18:36)+r(-17,17),y=r(112,151);
   const wall=pick(night?['#253c56','#486279']:['#eda476','#f4cb93','#df7966','#a7d3cf','#f9e1ca']);
   at(x,y,r(.82,1.28),()=>{
    b(-36,0,72,78,wall,stoneLine,1.9);
    if(country||i%3){
     b(18,-24,8,22,wall,stoneLine,1.6);line([-42,0,-3,-30,42,0],stoneLine,2.2,snowy?chalk:pick([roof,'#9c5353','#578590']));
     if(i%4===1)e(-3,-11,6,6,sash,chalk,1.4)
    }else{
     b(-39,-22,78,25,wall,stoneLine,1.6);b(-41,-27,82,8,chalk,stoneLine,1.5);
     for(let u=-33;u<=31;u+=13)b(u,-18,8,5,stoneLine,null)
    }
    for(let u=-23;u<25;u+=23)littleWindow(u,14);
    if(i%3===0)awning(-34,26,67,i%2?red:teal)
   })
  }
  c.restore();
  if(distant!=null)at(distant,191,1,()=>tower(true));
  at(mill,186,.98,()=>{
   const flour=night?'#658299':'#efece2';
   // The mill's white corrugated siding, high narrow windows and the
   // landing between the main building and the tall bins.
   b(-91,-110,112,109,flour,stoneLine,2);
   line([21,-110,37,-125,37,-12,21,-1],stoneLine,2,night?'#54627d':'#c1b8af');
   line([-95,-110,-77,-125,37,-125,21,-110],stoneLine,2,roof);
   for(let u=-85;u<18;u+=6)line([u,-107,u,-4],night?'#455a77':'#c6c6be',1);
   for(let v of [-98,-51,-23])for(let u=-74;u<=12;u+=32)littleWindow(u,v,.86);
   b(-79,-85,87,22,flour,null);txt('MILLSTADT',-36,-73,17,night?chalk:stoneLine,83);
   b(-44,-141,66,18,flour,stoneLine,1.7);b(-48,-145,73,5,roof,stoneLine,1.4);
   line([16,-134,95,-117,95,-109,16,-127],stoneLine,1.4,flour);
   for(let i=0;i<2;i++){
    const u=62+i*39,v=-83-i*23;
    b(u-22,v,44,-v,night?'#556e85':'#b8ccce',stoneLine,1.8);
    for(let j=5;j<-v;j+=8)line([u-21,v+j,u+21,v+j],stoneLine,1);
    line([u-25,v,u,v-15,u+25,v],stoneLine,1.8,snowy?chalk:'#80a5b3');
    line([u-12,v+4,u-12,-1],'#ffffff87',4)
   }
   b(-111,-27,125,28,'#a84f3d',stoneLine,1.6)
  });
  if(cells[0].indexOf('Q')<0)at(church,192,1,()=>{
   const brick=night?'#6f4149':'#c67052';
   b(-56,-74,130,70,brick,stoneLine,1.8);
   line([-66,-74,-39,-103,51,-103,84,-74],stoneLine,1.7,roof);
   for(let u=-21;u<60;u+=24)littleWindow(u,-53);
   b(-70,-104,39,105,brick,stoneLine,1.8);
   for(let i of [-58,-43])littleWindow(i,-87);
   b(-73,-113,45,8,chalk,stoneLine,1.7);
   line([-73,-113,-50,-168,-28,-113],stoneLine,1.8,snowy?chalk:'#528574');
   line([-50,-160,-50,-178,-50,-172,-55,-172,-45,-172],stoneLine,2.2)
  });
  if(w===4||w===5||w===9)at(fest,79,.85,()=>{
   // A little duck drifts over the parade in a cluster of balloons.
   for(let i=-2;i<=2;i++){
    const u=i*20,v=-44+i*i*5;
    line([u,v+14,0,23],ink,1.4);e(u,v,13,17,[blue,red,gold,teal,pinks][i+2]);
    e(u-4,v-4,3,5,chalk,null)
   }
   who(-1,22,1.2,'duck',n*11)
  });
  if(w===0||w===2||w===3||w===7||w===8)at(fest,177,1,()=>{
   // The slim radio mast beside the village skyline.
   line([-8,5,0,-153,7,5],stoneLine,1.8,night?'#68768c':'#c6cccc');
   for(let i=0;i<2;i++){
    const v=-132+i*16;line([-14,v,13,v],stoneLine,2);
    for(let u of [-12,0,12])b(u-2,v-6,5,12,chalk,stoneLine,1.3)
   }
   e(0,-151,2.8,2.8,red,ink,1.5)
  });
  for(let i=0;i<53;i++)shrub(i*53,188+r(-5,6),r(.57,1.12));
  for(let i=0;i<5600;i++){
   const x=r(0,W),y=r(213,H);line([x,y,x+5,y-4,x+4,y,x+12,y-3],i%3?'#192d3e18':'#ffffdd56',1.7)
  }
  for(let i=0;i<105;i++){let x=r(0,W),y=r(227,H);for(let j=0;j<5;j++)e(x+r(0,40),y+r(0,12),2.6,2,pick([chalk,'#ffe25c','#e99a86']),null)}
 }
 // Driveways branch from the closest sampled curve. Side paths share the
 // pavement color of their block, even on the snow and night spreads.
 function branches(){
  const links=[];
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const type=cells[j][i];if(!'SBHVQPRMKI*abcdef012345'.includes(type))continue;
   const wide=type==='S',large=wide||'PV*abcdef'.includes(type);
   const dice=rand(n*3943+91*j+827*i);dice();dice();
   const x=170+i*340+(wide?170:0)+(dice()*2-1)*('abcdef*'.includes(type)?28:39),y=345+j*234+dice()*98-48;
   let u,v,min=Infinity;
   for(let [xx,yy] of samples){
    const d=(x-xx)**2+(y-yy)**2;
    if(d<min&&yy>198){u=xx;v=yy;min=d}
   }
   if(min>122**2)links.push({x,y,u,v,size:wide?166:large?86:39,col:large?dark:stone})
  }
  c.save();c.beginPath();c.rect(0,192,W,H);c.clip();
  for(let stroke of [true,false])for(const {x,y,u,v,size,col} of links){
   const d=Math.hypot(u-x,v-y),l=stroke?Math.max(0,1-72/d):Math.max(0,1-54/d);
   line([x,y,x+(u-x)*l,y+(v-y)*l],stroke?'#433a4338':col,size+(stroke?8:0))
  }
  c.restore()
 }
 function welcome(){
  if(night){
   for(let i=0;i<48;i++){
    const x=170+i%8*340,y=345+Math.floor(i/8)*234;
    if(!'HBSN!^>MKIOJ'.includes(cells[Math.floor(i/8)][i%8]))continue;
    e(x,y+5,148,68,'#ffcc431c',null);e(x,y-12,104,56,'#ffb32419',null)
   }
  }
  if(w===5||w===4||w===9||w===0){
   const d=rand(1237*n);
   for(let i=0;i<(w===0?310:550);i++){
    const x=d()*W,y=d()*(H-250)+250;
    line([x,y,x+d()*10-5,y+5],colors[Math.floor(d()*colors.length)]+'aa',2.6)
   }
  }
 }
 // District 39 street names and park signboards. Each small sign is set
 // on a clear verge of a road. Its placement never changes a rig or mask.
 function neighborhoodSigns(){
  const streets=[
   ['E Laurel St','S Breese St','E White St','S Jefferson St'],
   ['W Washington St','S Jefferson St','W White St','E Madison St'],
   ['S Mulberry St','Commercial St','Van Buren St','E Laurel St'],
   ['Concordia Church Rd','Forest Hill School Rd','Town Hall Rd','Millstadt Rd'],
   ['W Parkview Dr','E Washington St','S Jefferson St','S Breese St'],
   ['Saeger Rd','Kropp Rd','Mule Rd','Triple Lakes Rd'],
   ['W Laurel St','S Jackson St','W Elm St','E Madison St'],
   ['E Madison St','Benham Dr','W Washington St','E White St'],
   ['W Parkview Dr','W Laurel St','E Madison St','S Breese St'],
   ['S Jefferson St','E Laurel St','W Parkview Dr','S Breese St']
  ][w];
  const local={
   8:'Breese St',11:'Jefferson St',15:'W White St',21:'S Mulberry St',23:'Van Buren St',
   30:'Commercial St',32:'Concordia Church Rd',33:'Forest Hill School Rd',
   36:'Millstadt Rd',43:'W Parkview Dr',69:'W Laurel St',73:'E Madison St',
   79:'W Washington St',83:'E Madison St',95:'W Parkview Dr',96:'S Breese St'
  };
  const plaques=['EMS STATION','VILLAGE HALL','MILLSTADT','ILLINOIS','VILLAGE PARK',
   'CLOWN WORLD','WEST LAUREL','LAKE AUDREY','FIREMEN’S PARK','DISTRICT 39'];
  const dice=rand(8191*n+9217),seen=[],candidates=jobs.slice();
  for(let j=0;j<3;j++){
   let best,score=-Infinity;
   for(let k=0;k<100;k++){
    const [u,v]=samples[Math.floor(dice()*samples.length)],angle=dice()*Math.PI*2;
    const x=u+Math.cos(angle)*100,y=v+Math.sin(angle)*100;
    if(x<95||x>W-95||y<472||y>H-20||seen.some(a=>Math.hypot(a.x-x,a.y-y)<530))continue;
    if(trucks.some(t=>Math.abs(t.anchorX-x)<198&&Math.abs(t.anchorY-y+80)<145))continue;
    let room=190;
    for(const p of candidates)room=Math.min(room,Math.abs(p.x-x)+Math.abs(p.y-y+54)*1.35);
    if(room>score){best={x,y};score=room}
   }
   if(!best)continue;
   seen.push(best);
   queue(best.x,best.y,()=>{
    sh(1,1,25,5);b(-4,-132,8,134,'#a4b0b3',ink,1.8,3);
    line([-1,-80,-1,-3],chalk,1.5);b(-9,-7,18,9,'#79888e',ink,1.6,2);
    if(j<2){
     const main=local[n]||streets[(w===0||w===5||w===6)?0:n%4];
     const name=j?streets.filter(s=>s!==main)[n%3]:main;
     const width=Math.max(94,name.length*8+28);
     b(-width/2,-128,width,29,'#146348',ink,2.3,4);
     b(3-width/2,-125,width-6,23,null,chalk,1.4,3);txt(name,0,-113,18,chalk,width-14);
     if(j===1){
      line([-21,-82,-9,-94,9,-94,21,-82,21,-64,9,-52,-9,-52,-21,-64],ink,2,'#b82c2b');
      txt('STOP',0,-73,16,chalk,36)
     }else if((n+w)%2===0)who(4,-128,.8,'duck',n+221)
    }else if(w===3||w===2){
     b(-31,-126,62,60,chalk,ink,2.5,4);
     txt('ILLINOIS',0,-114,12,ink,53);line([-29,-105,29,-105],ink,1.5);
     txt(w===3?'163':'158',0,-87,34,ink,51)
    }else{
     b(-67,-130,134,57,'#774831',ink,2.4,6);b(-63,-126,126,49,'#fce7b7',ink,1.4,4);
     villageMark(0,-111,.47);txt(plaques[w],0,-88,16,ink,113);
     if(night||snowy)flags(-63,-78,126,7,true)
    }
   })
  }
 }
 function curbProp(x,y,i){
  at(x,y,.9,()=>{
   sh(0,0,22,6);
   if(i===0){
    b(-12,-44,24,44,red,ink,2,5);b(-15,-36,30,8,'#e76442');b(-19,-27,38,11,red,ink,2,3);
    e(0,-23,8,8,'#ffe149');b(-14,-7,28,6,red);e(0,-45,13,6,red);line([5,-41,5,-35],chalk,2);
   }else if(i===1){
    b(-14,-42,28,40,teal,ink,2,4);b(-17,-46,34,10,ink);b(-8,-42,16,2,chalk,null);line([-8,-31,-8,-7],chalk,2);
   }else if(i===2){
    line([-33,1,-19,-24,1,-15,17,-26,31,1],ink,5);b(-40,-30,80,18,chalk);
    for(let j=-34;j<37;j+=18)line([j,-14,j+7,-28],'#ef6e2e',7);
   }else{
    b(-33,-34,66,35,'#a96742');b(-39,-39,78,9,'#cd9156');flowers(0,-42,.7);line([-28,-25,21,-25],'#edba76',3)
   }
  })
 }
 function ticketBooth(){
  sh(0,1,92,10);
  b(-76,-138,152,137,'#c86e4c',ink,3);
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)b(i*27-68+j%2*6,-132+j*14,23,11,j%2?'#ed9b72':'#a74d45',null);
  b(-84,-150,168,14,chalk,ink,2,4);b(-70,-134,140,37,ink);
  txt(w===5?'TICKETS':'INFO',0,-115,27,chalk,124);
  pane(-60,-83,73,58,night);b(25,-82,39,81,teal);e(34,-43,4,4,gold);awning(-69,-99,140,red)
 }

 const samples=[];
 function streets(){
  const paths=roads.map(road=>{
   const pts=road.split(' ').map(([i,j])=>[170+i*340,329+j*234]);
   for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[a,b]=pts[i];for(let j=0;j<=24;j++)samples.push([x+(a-x)*j/24,y+(b-y)*j/24])}
   const extend=([x,y],[a,b])=>[x+(x-a)*1.9,y+(y-b)*1.9];
   const p=new Path2D();p.moveTo(...extend(pts[0],pts[1]));
   for(let j=0;j<pts.length-1;j++){let [x,y]=pts[j],[a,b]=pts[j+1];p.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2)}
   p.lineTo(...extend(pts.at(-1),pts.at(-2)));return p
  });
  c.save();c.beginPath();c.rect(0,192,W,H);c.clip();
  for(let [width,color] of [[205,shade],[195,stone],[157,'#595369'],[151,chalk],[146,dark],[5,'#fff7cc']]){
   if(width===5)c.setLineDash([39,38]);c.lineWidth=width;c.strokeStyle=color;for(let p of paths)c.stroke(p)
  }
  c.restore();
 }
 function pane(x,y,a,h,lit){
  b(x,y,a,h,'#5a4650',ink,2);b(x+4,y+4,a-8,h-9,lit?'#ffdf7d':'#5794ad',chalk,2);
  line([x+6,y+h-15,x+a-9,y+7,x+a-6,y+13,x+14,y+h-7],null,0,lit?'#fff8bd':'#9ad4da');
  line([x+a/2,y+5,x+a/2,y+h-5],ink,1.8);line([x+5,y+17,x+a-5,y+17],ink,1.8);
  b(x-3,y+h-2,a+6,6,chalk,ink,1.4)
 }
 function awning(x,y,a,col){
  for(let j=0;j<10;j++){
   let p=x+a*j/10,u=a/10,fill=j%2?chalk:col;
   line([p+4,y,p+u+4,y,p+u,y+22,p,y+22],ink,1.4,fill);
   b(p,y+22,u,11,fill,ink,1.5,[0,0,6,6])
  }
 }
 // Open house at 100 East Laurel. The taller, pale block wing has two
 // roll-up doors. A separate red-brick sign stands by the flagpole.
 function stationHouse(){
  const wall='#ebddbc',trim='#fff9e9',brick='#a04c3f',shingles=snowy?trim:'#796a63';
  function wing(x,y,a,h,rise){
   b(x,y,a,h,wall,ink,2.8);b(x,y+h-19,a,19,brick,ink,1.4);
   for(let j=0;j<h-20;j+=12){
    const start=x+((j/12)%2?3:17);
    line([x+2,y+j,x+a-2,y+j],'#b09f844d',1.7);
    for(let u=start;u<x+a;u+=30)line([u,y+j,u,y+j+11],'#947a673a',1.5)
   }
   line([x-12,y,x+rise,y-rise,x+a-rise+25,y-rise,x+a+14,y],ink,2.7,shingles);
   for(let j=4;j<rise-3;j+=6)line([x+j,y-j,x+a+11-j*.7,y-j],snowy?'#aac4d4':'#695c56',1.6);
   b(x-12,y-3,a+26,8,trim,ink,1.7);
   for(let u of [x+6,x+a-7])b(u,y+4,4,h-4,trim,'#806b5f',1)
  }
  sh(3,6,307,21);
  wing(-279,-109,200,109,48);
  for(let u of [-235,-179,-123])pane(u-20,-87,40,53,night);
  line([273,0,300,-21,300,-171,270,-155],ink,2.6,'#ad957c');
  line([290,-25,290,-167],trim,4);
  wing(-96,-158,368,158,53);
  b(-70,-85,50,85,ink);pane(-68,-83,46,49,night);e(-29,-27,3,3,gold);
  for(let u of [-80,-12])b(u,-90,6,90,trim,ink,1.8);
  line([-91,-87,-44,-115,4,-87],ink,4,trim);
  line([-91,-91,-44,-119,4,-91],ink,6);line([-91,-91,-44,-119,4,-91],trim,2.8);
  for(let j=0;j<2;j++){
   const u=9+130*j;
   b(u,-118,112,118,'#253347',ink,3);b(u-4,-126,120,9,'#964c42');
   b(u+4,-114,104,61,'#eae4d4',ink,2);
   for(let k=1;k<6;k++)line([u+6,-114+10*k,u+106,-114+10*k],'#aa9d89',1.5);
   for(let k=0;k<4;k++)b(u+8+k*25,-79,20,14,night?gold:'#4b7487',ink,1.5,2);
   for(let k=0;k<3;k++)who(u+21+32*k,-2,.82,(k+j+n)%3?'medic':'kid');
   for(let x of [u-2,u+113]){b(x-3,-31,6,31,gold);line([x-2,-18,x+2,-20],ink,3)}
   if(w===0)flags(u,-123,112,6)
  }
  b(-73,-150,313,21,'#f9f0d5',ink,1.5,3);
  txt('MILLSTADT  AMBULANCE  SERVICE',83,-139,18,'#203656',297);
  // Flag, stone panel, two brick piers, low landscape lighting.
  const pole=-132;
  line([pole,0,pole,-199],ink,4);line([pole+1,0,pole+1,-199],trim,1.6);e(pole,-199,4,4,gold);
  at(pole,-191,1,()=>{
   path('M0 0C-31 10 -38 -8 -72 1V41C-38 32 -31 50 0 40Z',trim);
   for(let i=0;i<7;i++)at(0,2+i*6,1,()=>path('M0 0C-31 10 -38 -8 -71 1',null,'#c73833',3));
   path('M-1 1Q-14 5 -30 1V22Q-14 26 -1 22Z','#293e66',null);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)e(-4-i*7,6+j*6,1.4,1.4,trim,null)
  });
  b(-277,-48,122,56,'#dac29b',ink,2.2,3);
  for(let u of [-288,-162]){
   b(u,-61,21,71,brick);b(u-2,-63,25,6,trim);
   for(let i=0;i<8;i++)line([u,-50+i*7,u+21,-50+i*7],'#ffb29b',1.2)
  }
  villageMark(-215,-30,.49);txt('AMBULANCE SERVICE',-215,-9,12,ink,97);
  b(-290,6,152,8,'#ccb897',ink,1.5);
  for(let i of [-121,259]){shrub(i,6,.77);flowers(i,6,.71)}
  who(-89,15,.88,'camera');who(-18,11,.92,'dog')
 }
 function structure(type,label){
  if(type==='S'){stationHouse();return}
  const home=type==='H',church=type==='Q',barn=type==='R',a=home?101:133,h=home?103:church?146:137;
  const variant=(Math.floor(c.getTransform().e/93)+n)%3;
  const col=barn?'#c7553d':church?'#b6644d':pick(['#f5b967','#eb9980','#efdbb2','#e48558','#c97751','#80beb8']);
  const roof=snowy?chalk:pick(['#376276','#a3493b','#42516a','#2e7476']);
  sh(4,4,a+30,21);
  line([a,0,a+32,-23,a+32,-h-22,a,-h],ink,2.7,'#975e4e');
  b(-a,-h,a*2,h,col,ink,3,2);b(-a,-13,a*2,13,'#ddbf96',ink,1.7);
  for(let y=-h+7;y<-17;y+=10)for(let x=-a+7+(y%3)*2;x<a-19;x+=26)if(random()<.58)b(x,y,19,5,random()<.5?'#601f2a21':'#ffeac42e',null);
  if(home||church||barn){
   if(home&&variant===1){
    // The broad roof, paired dormers and front porch on East Madison.
    line([-112,-99,-78,-175,80,-175,126,-99],ink,3,roof);b(-112,-106,237,8,chalk);
    for(let d of [-54,54]){
     b(d-20,-149,40,45,chalk);line([d-26,-149,d,-170,d+25,-149],ink,2.5,col);
     pane(d-13,-144,26,31,night)
    }
   }else{
    if(home){b(48,-h-54,27,46,col);b(43,-h-61,37,9,ink)}
    line([-a-12,-h,0,-h-76,a+10,-h],ink,3,col);
    line([0,-h-76,30,-h-94,a+42,-h-24,a+10,-h],ink,3,roof);
    line([-a-12,-h,0,-h-76,a+10,-h],ink,13);line([-a-12,-h,0,-h-76,a+10,-h],chalk,7);
    e(0,-h-32,14,14,night?gold:blue,ink,3);line([0,-h-45,0,-h-19],chalk,3)
   }
   if(church){
    // Brick steeple and lancets like the ones on West Washington.
    const m=c.getTransform(),s=Math.min(1,(m.f/m.d-207)/141);
    at(0,-200,s,()=>{
     b(-31,-60,62,61,col);b(-35,-67,70,9,chalk);
     for(let i of [-13,13])at(i,-11,1,()=>{
      path('M-8 0V-28Q-8 -38 0 -43Q8 -38 8 -28V0Z','#404856',chalk,2.5);
      for(let j=0;j<6;j++)line([-6,-5-j*5,6,-5-j*5],'#9da2a2',1.2)
     });
     line([-36,-66,0,-130,36,-66],ink,2.5,snowy?chalk:'#6a8981');
     line([-12,-66,0,-130,14,-66],ink,1.4,'#88ada2');
     line([0,-126,0,-143],ink,3);line([-7,-137,7,-137],ink,3)
    });
    for(let u of [-93,-56,56,93])at(u,-28,1,()=>{
     path('M-13 0V-70L0 -91L13 -70V0Z',night?gold:'#497396',chalk,3);
     line([0,-1,0,-88,0,-61,-12,-61,13,-61],ink,2);
     b(-17,0,34,6,chalk,ink,1.3)
    });
    b(-40,-98,80,18,'#612c2b',chalk,1.7,3);
    txt(['ST. JAMES','ZION','TRINITY'][variant],0,-88,13,chalk,72)
   }else for(let i of [-1,1])pane(i*(a-36)-20,-h+19,40,h-54,night);
   if(barn){
    b(-63,-107,126,107,'#9d3f36',chalk,3);
    for(let u of [-64,0]){line([u,0,u+64,-107,u+64,0,u,-107],chalk,4)}
    who(-17,3,1.17,'duck');who(15,3,1.04,'duck')
   }else{
    b(-26,-76,52,76,church?'#873835':teal,ink,3);pane(-16,-69,32,33,night);e(15,-26,3,3,gold);
    if(home&&variant!==0){
     for(let u of [-88,-33,33,88])b(u-3,-72,6,73,chalk,ink,1.7);
     line([-104,-71,-84,-96,86,-96,104,-71],ink,2.5,roof);
     b(-104,-73,208,6,chalk,ink,1.7);if(night||snowy)flags(-99,-69,198,7,true);
     if(variant===1)who(-57,-8,1.1,'cat')
    }
    b(-33,-5,66,8,chalk);b(-39,3,78,8,'#ccc4b5')
   }
   shrub(-a+5,6,.84);flowers(a-28,8,.95)
  }else{
   line([-a-7,-h,-a+24,-h-28,a+37,-h-28,a+7,-h],ink,3,snowy?chalk:'#6c6564');
   b(-a-7,-h-5,a*2+14,12,chalk,ink,2);b(-a,-h+8,2*a,6,'#793a37',null);
   if(variant!==1){
    // Raised brick cornice, limestone coping and tall upper-story windows.
    b(-a,-h-63,a*2,61,col,ink,2.7);
    for(let i=-2;i<=2;i++)pane(i*49-14,-h-51,28,38,night);
    path('M-137 -199Q-84 -199 -74 -219H74Q83 -199 137 -199V-192H-137Z',roof,ink,2.3);
    line([-76,-219,78,-219],chalk,5);
    if(variant===0)txt('MILLSTADT',0,-206,15,snowy?ink:chalk,127)
   }
   const local=['VILLAGE HALL','COMMUNITY CENTER','LEE’S HOME CENTER','FARM MARKET','FISH STAND','CLOWN WORLD','MILLSTADT PHARMACY','PUBLIC WORKS','HAPPY DAYS','POST OFFICE'];
   const trim=snowy?'#345066':roof;
   b(-a+9,-h+17,a*2-18,33,trim,ink,2.4,4);
   txt(variant===0?local[w]:label,0,-h+34,24,chalk,2*a-40);
   pane(-a+13,-78,136,63,night);b(28,-77,77,77,trim);pane(37,-66,59,46,true);awning(-a-5,-h+51,2*a+9,pick(colors));
   flowers(-66,4,1.05)
  }
  if(snowy)for(let j=0;j<4;j++)e(r(-a,a),0,32,9,chalk,'#accbd7',1.5)
 }
 // The Tin Man's name is painted in blackletter. These small ink shapes
 // preserve the windmill in the S even without an installed display font.
 function villageMark(u,v,k,paint='#161b2b'){
  at(u,v,k,()=>{
   const glyph=d=>path(d,paint,null);
   // mill
   glyph('M-95 1L-89 -4L-84 -1L-79 -4L-74 -1L-68 -4L-63 -1V16L-60 18L-65 22L-70 19V2L-74 3V16L-72 18L-77 22L-81 19V2L-85 3V17L-83 19L-89 22L-94 19L-92 16V3Z');
   glyph('M-60 0L-54 -4L-50 -2V16L-47 19L-53 22L-57 19V3ZM-58 -9L-53 -14L-49 -10L-54 -6Z');
   for(const x of [-45,-33])at(x,0,1,()=>glyph('M0 -15L7 -21V16L10 19L5 22L0 19Z'));
   // The scroll loops around the windmill axle.
   glyph('M-18 24Q-17 13 -3 15C5 15 -20 1 -11 -13Q-6 -21 3 -17L14 -22Q7 -11 -3 -13C-14 -11 19 4 9 17Q5 23 -6 20Q-14 26 -18 24Z');
   path('M-9 -8C-12 -1 6 8 2 15C9 8 -6 1 -9 -8Z','#f1f4e9',null);
   at(-2,-10,1,()=>{
    c.rotate(-.86);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);path('M-1.5 0V-8H-4V-25H3V0Z',paint,'#f2f5e9',1.3)}
    e(0,0,2.7,2.7,paint,null)
   });
   // tadt
   for(const x of [18,84])at(x,0,1,()=>glyph('M0 -17L7 -14V-5H12V-2H7V16L11 18L6 22L0 19V-2H-4V-5H0Z'));
   glyph('M34 -6Q53 -6 53 2V15L56 18L51 22L46 19Q37 26 32 18Q27 11 39 4ZM39 -1L46 6Q47 -2 39 -1ZM40 8Q33 17 42 17L46 15V13Z');
   glyph('M56 -21L77 -2V17L67 22L58 18V3L68 -3ZM64 5V16L69 18L70 16V1Z')
  })
 }
 function tower(distant=false){
  const m=c.getTransform(),size=distant?.55:Math.min(1.14,(m.f/m.d-6)/336);
  at(0,0,size,()=>{
   const steel='#52657b',light='#e5eced',rail='#304459',shadow='#758da2';
   const tint=c.createLinearGradient(-66,0,66,0);
   for(const [p,h] of [[0,shadow],[.12,'#b4c9d3'],[.28,'#fffdf2'],[.54,'#eef2f1'],[.79,'#cfdee2'],[1,shadow]])tint.addColorStop(p,h);
   const beam=(a,f,d)=>{line(a,rail,d+2.5);line(a,f,d)};
   if(!distant){
    sh(8,0,109,13);
    if(night){e(0,-233,91,106,'#f4df861c',null);e(0,-332,12,12,'#ff59334d',null)}
   }
   // Four laced supports on concrete footings, riser, tie rods and ladder.
   for(const side of [-1,1]){
    beam([side*43,-11,side*30,-176],shadow,4);
    b(side*43-7,-14,14,8,shadow,rail,1.5,2)
   }
   b(-8,-145,16,142,tint,rail,2,5);
   for(let j=1;j<5;j++)b(-9,-29*j,18,4,shadow,rail,1);
   for(let j=0;j<4;j++){
    const u=74-j*6,v=-4-j*42;
    for(const side of [-1,1])line([side*u,v,-side*(u-6),v-42],steel,1.8);
    beam([-u+6,v-42,u-6,v-42],light,2.1)
   }
   for(const side of [-1,1]){
    const u=74*side;
    beam([u,-4,side*50,-172],light,7);
    line([u+1,-4,side*50+1,-172],shadow,2);
    b(u-10,-7,21,9,'#ccc1ac',ink,1.7,2);b(u-7,-11,14,5,steel,ink,1)
   }
   line([-60,-22,-38,-169,-47,-169,-69,-22],steel,2);
   for(let j=0;j<20;j++)line([-69+1.1*j,-22-j*7.3,-60+1.1*j,-22-j*7.3],steel,1.2);
   // Rounded bowl below the cylindrical riveted tank.
   path('M-65 -171C-62 -99 62 -99 65 -171Z',shadow,rail,2.8);
   path('M-63 -170Q-52 -113 19 -128Q45 -136 53 -172Z',tint,null);
   for(let u of [-47,-22,22,47])path('M'+u+' -166Q'+u*.83+' -133 0 -119',null,'#52658277',1.3);
   path('M-65 -296Q0 -313 65 -296V-171Q0 -157 -65 -171Z',tint,ink,2.8);
   path('M-64 -297Q-6 -285 64 -297V-282Q-11 -290 -64 -281Z','#627a8b77',null);
   for(const v of [-272,-202,-179]){
    path('M-64 '+v+'Q0 '+(v-8)+' 64 '+v,null,'#5b72877d',1.3);
    for(let u=-60;u<=60;u+=6)e(u,v-2+u*u/1024,.9,.9,steel,null)
   }
   for(let j=0;j<3;j++){
    const v=[-296,-272,-202,-179][j],bottom=[-272,-202,-179][j];
    for(let u of [-52,52])line([u,v,u,bottom],'#52658261',1.2)
   }
   // Ribbed conical cap and finial.
   path('M-72 -294L-2 -320H2L72 -294Q0 -305 -72 -294Z',tint,ink,2.6);
   path('M-2 -318L-59 -296L-31 -299Z',light,null);
   for(let u of [-57,-34,-14,8,29,50])line([u,-299+u*u/810,0,-319],'#617386b0',1.4);
   path('M-71 -293Q0 -305 71 -293',null,rail,4);
   if(snowy)path('M-70 -296Q0 -308 70 -296',null,'#fffef7',4);
   b(-5,-325,10,6,light,ink,1.6,2);line([0,-332,0,-325],ink,2.2);
   e(0,-332,3.2,3.3,red,ink,1.4);
   // The arched small caps and blackletter are separate, as on the tank.
   for(const [i,ch] of [...'VILLAGE OF'].entries()){
    const u=(i-4.5)*10.1;
    at(u,-254+u*u*.0024,1,()=>{c.rotate(u*.0048);txt(ch,0,0,14,'#171e30',10.2,'bold 14px Arial,sans-serif')})
   }
   villageMark(0,-225,.61);
   // Wraparound catwalk, railing and the occasional feathered observer.
   for(const v of [-186,-178,-170])path('M-77 '+v+'Q0 '+(v+13)+' 77 '+v,null,rail,v===-170?5:1.9);
   path('M-77 -171Q0 -158 77 -171',null,light,2);
   for(let j=-6;j<7;j++){
    const u=Math.sin(j*Math.PI/12)*77,v=-179.5-u*u/912;
    line([u,v,u,v+16],rail,2);if(night||snowy&&n%2)e(u,v,2.7,3.5,[gold,chalk,red,teal][(j+6)%4],ink,1)
   }
   if(!distant){
    if(n%2===0)who(58,-185,.68,n%4?'duck':'cat',n*193);
    if(w===0||w===4||w===9)flags(-63,-83,126,13);
    if(n%3===0)who(-42,4,.73,'dog',n*427)
   }
  })
 }
 function tent(label,col,index=0){
  sh(0,0,114,15);
  for(let x of [-91,91]){b(x,-111,6,111,chalk);line([x-11,-5,x+15,-5],ink,3)}
  who(0,-15,1.04,index?'chef':'medic');b(-87,-38,174,37,col);b(-93,-43,186,9,chalk);
  for(let i=0;i<9;i++){let l=i*20-90;line([l,-101,l+20,-101,0,-155],ink,1.6,i%2?chalk:col);b(l,-100,20,12,i%2?chalk:col,ink,1.8,[0,0,7,7])}
  b(-77,-102,154,27,chalk,ink,2,4);txt(label,0,-88,20,ink,139);
  for(let x of [-64,-46,42,60]){b(x,-53,13,12,chalk);e(x+6,-55,7,7,pick(colors))}
  line([0,-155,0,-188],ink,3);line([1,-187,40,-179,1,-168],ink,2,col)
 }
 function cone(x,y,k=1){at(x,y,k,()=>{b(-17,-5,34,7,'#fb692f');line([-12,-5,0,-39,12,-5],ink,2,'#ff7324');line([-8,-15,7,-15,4,-22,-5,-22],null,0,chalk)})}
 function car(x,y,k,col){
  at(x,y,k,()=>{
   sh(0,0,102,13);
   path('M-92 -11V-37Q-89 -50 -66 -52L-43 -82Q-34 -87 8 -86Q26 -86 54 -53Q96 -49 98 -29L94 -10Z',col,ink,3);
   path('M-50 -53L-33 -77H-11V-53Z M-3 -77H10Q22 -77 43 -53H-3Z','#365267');
   line([-37,-62,-30,-73,-23,-73],chalk,2);line([-7,-47,-7,-19,38,-19,46,-48],ink,1.7);b(-78,-39,10,6,red);b(79,-40,14,9,chalk,ink,2,3);
   line([1,-43,10,-43],ink,3);for(let i of [-58,62]){e(i,-13,19,19,ink);e(i,-13,11,11,'#bcc8c8');e(i,-13,4,4,chalk)}
  })
 }
 function picnic(){
  at(-45,0,1,()=>{line([0,-13,0,-111],ink,6);path('M-81 -99Q-29 -162 31 -142Q76 -126 88 -99Z',red,ink,2.6);path('M-41 -99L6 -147L34 -99',chalk);e(4,-147,6,5,gold)});
  for(let x of [-60,55])line([x-17,1,x+18,-38,x+45,2],'#634330',11);
  b(-108,-43,216,13,'#bb7545');b(-100,-20,200,10,'#df9b57');
  for(let i=-2;i<3;i++){e(i*36,-45,16,6,chalk);e(i*36,-49,11,6,pick([red,gold,'#d89157']))}
 }
 function water(fountain){
  for(let j=0;j<3;j++)e(0,-24,147-j*9,68-j*6,[stone,chalk,night?'#4a95a1':'#6cd2d5'][j],ink,1.8);
  for(let j=0;j<20;j++){let a=r(-113,90),h=r(-50,5);line([a,h,a+20,h],chalk,2)}
  if(fountain){
   b(-15,-114,30,92,chalk);e(0,-30,42,12,chalk);e(0,-96,48,14,chalk);e(0,-99,44,10,teal);e(0,-130,16,16,gold);
   for(let i of [-1,1])for(let a of [67,87,111]){const d='M0 -111 Q'+(a*i)+' -183 '+(a*i)+' -22';path(d,null,teal,5);path(d,null,chalk,2)}
  }else{shrub(-103,-58,.75);shrub(85,25,.7)}
  who(-54,-14,.95,'duck');who(-19,15,.68,'duck')
 }
 function stage(){
  sh(0,1,137,16);b(-131,-21,262,25,'#a56844');b(-126,-149,252,128,red);
  for(let i=0;i<11;i++)line([-120+i*24,-141,-120+i*24,-28],'#c5413e',7);
  awning(-131,-171,262,teal);
  for(let i=-2;i<3;i++) who(i*48,-21,1.19,i%2?'dancer':'band');
  for(let i of [-1,1]){b(112*i-18,-66,36,60,ink);e(112*i,-31,14,14,'#555969');e(112*i,-53,6,6,'#bfc5bb')}
 }
// District 39 landmarks, interpreted as picture-book spreads. Groundwork
// precedes the road strokes, keeping field edges behind the shoulders.
function townGround(){
 c.save();
 c.beginPath();c.rect(0,190,W,H);c.clip();
 const rnd=rand(76319+n*739),jitter=(a,z)=>a+(z-a)*rnd();
 if(w===1){
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const t=cells[j][i];
   if(!'0123BVPEXU*abcdef'.includes(t))continue;
   const x=i*340-9,y=211+234*j;
   b(x,y,358,238,'#e7b982','#c38e6c',3,28);
   b(x+7,y+6,344,225,'#f4d8a6','#fff2c9',3,21);
   for(let a=1;a<8;a++)line([x+44*a,y+9,x+44*a,y+226],'#bb825037',2);
   for(let a=1;a<5;a++)line([x+10,y+46*a,x+347,y+46*a],'#bb825037',2);
   for(let a=0;a<18;a++)b(x+28+jitter(0,296),y+14+jitter(0,199),jitter(3,12),3,'#9b652837',null);
  }
 }else if(w===2){
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   if(!'456PV*abcdef'.includes(cells[j][i]))continue;
   const x=i*340-18,y=188+234*j;
   b(x,y,385,266,'#c1ae91','#96896d',2,48);
   for(let a=0;a<182;a++){const u=jitter(19,361),v=jitter(12,249);line([x+u,y+v,x+u+jitter(2,7),y+v-1],a%3?'#f7e4bb8a':'#6d626558',2)}
   for(let a of [0,15])line([x+37,y+146+a,x+75,y+134+a,x+259,y+121+a,x+340,y+99+a],'#735b4547',6);
  }
 }else if(w===3){
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const x=i*680+jitter(-54,20),y=190+j*468+jitter(-39,21);
   const p=(i*7+j*11+n)%4;
   const plow=['#f5c85f','#e4a060','#9fca54','#bedb65'][p],furrow=['#cc8f43','#b76d49','#689740','#7da645'][p];
   c.save();c.beginPath();c.roundRect(x,y,711,475,[85,75,107,39]);c.clip();
   b(x,y,711,475,plow,null);
   for(let a=-540;a<1120;a+=26){
    const dir=(i+n)%2?1:-1;
    let u=x+a;
    path('M'+u+' '+y+'q'+(dir*212)+' 258 '+(dir*276)+' 482',null,furrow,9);
    for(let h=4;h<472;h+=25){
     const t=h/482,stem=u+dir*(424*t-148*t*t),v=y+516*t-34*t*t;
     if(stem<x-25||stem>x+741)continue;
     line([stem-9,v-3,stem,v+2,stem+8,v-8],p<2?'#ffe89b':'#dcef86',3);
    }
   }
   c.restore();
  }
 }
 c.restore();
}
function town(type){
 const brick='#b95b41',putty='#f8deae',pine='#195b51',slate='#375675',glass='#7cc6d1',metal='#c5d3d3',wood='#b87345';
 const q=(n-1)%10;
 const pos=c.getTransform(),col=Math.round((pos.e/factor-170)/340),row=Math.round((pos.f/factor-345)/234);
 // Each storefront on a block has its own tenant. The featured one is
 // selected by its place in the spread, not by a fresh random draw.
 const order=cells.slice(0,row).join('').split(type).length-1+cells[row].slice(0,col).split(type).length-1;
 const sign=(label,x,y,a,h,color,letter=chalk,size=h*.68)=>{
  b(x-a/2,y-h/2,a,h,color,ink,2.3,4);b(x-a/2+4,y-h/2+4,a-8,h-8,null,letter,1.1,3);
  txt(label,x,y+1,size,letter,a-19)
 };
 function masonry(x,y,a,h,col){
  b(x,y,a,h,col,ink,2.5);
  for(let j=0;j<h-7;j+=10)for(let i=0;i<a-23;i+=23){
   if(random()<.73)b(x+2+i+(j%20?6:0),y+j+2,17,6,random()<.5?'#542e301d':'#fff0cd3d',null);
  }
 }
 function shell(a,h,trim,wall){
  sh(6,6,a+19,21);
  line([a,-h,a+23,-h-22,a+23,-23,a,0],ink,2.4,'#8d544a');
  masonry(-a,-h,a*2,h,wall);
  line([-a-6,-h,-a+20,-h-22,a+30,-h-22,a+6,-h],ink,2.4,'#78727a');
  b(-a-6,-h-5,2*a+12,12,trim,ink,2.4,2);
  b(-a+1,-13,a*2-2,13,putty);
  for(let x=-a+6;x<a-10;x+=19)b(x,-h+8,10,7,trim,ink,1.2);
 }
 function door(x,y,col){
  b(x-21,y-74,42,74,col,ink,2.5);
  b(x-16,y-69,32,46,glass);line([x-15,y-45,x+5,y-68],chalk,2.8);
  e(x+13,y-17,2.7,2.7,gold,ink,1);
  b(x-28,y-3,56,6,putty);
 }
 function crate(x,y,a,label){
  b(x-a/2,y-a*.78,a,a*.78,'#d5944f',ink,2,2);
  b(x-a*.085,y-a*.78,a*.17,a*.78,'#ffd18a',null);
  line([x-a*.45,y-a*.65,x+a*.45,y-a*.65],ink,1.4);
  if(label)txt(label,x,y-a*.32,a*.3,ink,a*.77);
 }
 function rim(x,y,a,col){
  e(x,y,a,a,'#353342',ink,3);
  for(let i=0;i<14;i++)at(x,y,1,()=>{c.rotate(i*Math.PI/7);line([a*.17,-a*.95,-a*.04,-a*.83],'#666372',a*.07)});
  e(x,y,a*.62,a*.62,col,ink,2.5);e(x,y,a*.24,a*.24,chalk,ink,2);
  for(let i=0;i<6;i++)e(x+a*.415*Math.cos(i*1.047),y+a*.415*Math.sin(i*1.047),a*.049,a*.049,ink,null)
 }
 function corn(x,y,k){
  at(x,y,k,()=>{
   line([0,0,-1,-59],pine,3);
   path('M0 -21Q-15 -47 -27 -42Q-10 -38 0 -12M0 -37Q13 -59 25 -49Q11 -49 0 -27','#5eae4b',ink,1.7);
   e(-8,-31,6,12,gold,ink,1.5);line([-10,-23,-9,-37],'#fff092',2);
   line([-7,-65,0,-54,4,-65],wood,2);
  })
 }
 function hay(x,y,a){
  e(x+7,y-a,a+4,a,'#eaa74a',ink,2.3);e(x-4,y-a,a,a,'#f8cd57',ink,2.3);
  for(let j=.3;j<1;j+=.25)e(x-4,y-a,j*a,j*a,null,'#b67637',1.8);
  line([x-a*.84,y-a*.52,x-a*.35,y-a*.34,x+a*.34,y-a*.53],chalk,1.8)
 }
 function parcel(x,y,k){
  at(x,y,k,()=>{
   sh(1,3,77,8);
   b(-50,-33,100,22,red,ink,2,4);line([-50,-17,-79,-53,-87,-53],ink,4);
   for(let p of [-32,32])rim(p,-10,11,metal);
   crate(-24,-34,38,'↑');crate(17,-34,40);crate(-1,-65,34,'↑');
   who(-3,-93,.95,'cat');who(61,3,.8,'dog')
  })
 }
 function daisies(x,y,count){
  for(let j=0;j<count;j++)at(x+16*j,y,r(.63,1.04),()=>{
   line([0,0,1,-59],pine,3);
   path('M0 -25Q-25 -24 -17 -37Q-3 -40 0 -25M0 -36Q25 -37 19 -48Q7 -51 0 -36','#74b742',ink,1.4);
   for(let a=0;a<8;a++)e(Math.cos(a*Math.PI/4)*10,-61+Math.sin(a*Math.PI/4)*10,6,7,gold,ink,1);
   e(0,-61,8,8,'#834432');e(-2,-63,1.8,1.8,putty,null);
  });
 }
 function terrace(){
  b(-154,-42,307,70,'#ead1ac','#ac7c5a',2,11);
  for(let j=-124;j<139;j+=31)line([j,-40,j,26],'#c5a083',1.6);
  line([-150,9,150,9],'#fff4d6',3)
 }
 if('012345'.includes(type))terrace();
 if(type==='0'){
  // Central Bank, Washington St. Eight porch columns and green dogwood sign.
  shell(136,164,putty,brick);
  for(let x of [-118,-48,28,78])pane(x,-130,36,48,false);
  for(let x of [-122,-75,43,86])pane(x,-75,34,52,true);
  door(0,1,pine);
  for(let x of [-128,-98,-68,-38,38,68,98,128]){
   b(x-5,-80,10,80,chalk);b(x-8,-82,16,10,putty);b(x-8,-8,16,9,putty);
  }
  line([-148,-77,-116,-103,108,-103,149,-77],ink,3,pine);
  sign('CENTRAL BANK',0,-98,184,32,pine);
  b(-27,-182,54,58,chalk,ink,2.5,5);e(0,-155,21,21,putty);
  for(let j=0;j<12;j++)at(0,-155,1,()=>{c.rotate(j*Math.PI/6);line([0,-18,0,-16],ink,1.7)});
  line([-8,-159,0,-155,8,-166],ink,3);
  shrub(-119,11,.75);flowers(-104,14,.8);
  who(95,12,1,'guest');who(47,16,.97,'juggle');
  for(let i=0;i<5;i++)e(13+i*6,6-3*i,7,2.7,gold,ink,1);
 }else if(type==='1'){
  // Happy Days, 119 W Washington. Black awning, white brick, big cone.
  shell(113,135,chalk,'#fff2d9');
  line([-124,-136,2,-211,125,-136],ink,3,chalk);
  line([-123,-136,2,-211,124,-136],ink,10);line([-123,-136,2,-211,124,-136],slate,5);
  sign('HAPPY DAYS',0,-151,155,33,'#2f303c',chalk,22);
  pane(-90,-83,109,65,true);door(65,0,red);
  path('M-109 -101H109L118 -77H-117Z',ink);b(-117,-78,235,12,ink,ink,2,4);
  txt('ICE CREAM',0,-85,21,chalk,135);
  who(-37,-36,.79,'chef');b(-99,-37,123,8,chalk);
  line([-124,-10,-148,-80,-98,-80],ink,2.5,'#e99e4f');
  for(let i=0;i<4;i++)line([-142+i*5,-72+13*i,-109-i*4,-76+11*i],chalk,1.7);
  for(let j=0;j<3;j++){const y=-82-20*j;e(-122+(j===2?13:j*2),y,25-j*3,19,pick([chalk,pinks,'#72cfb4']),ink,2.3)}
  e(-103,-144,6,6,red);who(-91,12,1,'dog');e(-68,12,22,7,pinks);e(-71,5,13,9,chalk);
  who(-47,14,1.08,'icecream')
 }else if(type==='2'){
  // Stepped parapet, red and yellow boards at 105 S Jefferson.
  shell(131,137,chalk,'#f2d9b8');
  path('M-133 -136V-155H-90V-178H-54V-194H54V-178H90V-155H133V-136Z','#ce4736',ink,2.7);
  path('M-131 -148H-86V-172H-50V-187H50V-172H86V-148H131',null,gold,4);
  sign('BREADEAUX',-4,-138,190,41,gold,'#7b292d',25);
  for(let x of [-119,35])pane(x,-87,84,64,false);
  door(0,1,red);awning(-137,-111,276,'#dd453b');
  txt('PIZZA',0,-161,16,chalk,83);
  who(-72,8,1.15,'chef');
  for(let i=0;i<6;i++){let x=-39+Math.sin(i*2)*6;b(x,-8-i*8,58,9,i%2?chalk:red,ink,1.5,2)}
  who(-8,-55,1.12,'cat');who(77,13,.9,'bike');
  at(106,-140,.9,()=>{c.rotate(.3);path('M0 35L-29 -19Q0 -37 30 -19Z',gold);path('M-29 -19Q0 -37 30 -19',null,'#be7139',7);for(let [u,v] of [[3,9],[-12,-11],[10,-12]])e(u,v,5,5,red,ink,1)})
 }else if(type==='3'){
  // Other local shopfronts along Washington, Jefferson, White and Laurel.
  const a=([0,4,5,1,2,3,6,4,7,0][q]+order)%8;
  const [label,trim,wall]=[
   ['MILLSTADT PHARMACY',pine,brick],['STUDIO 3','#655688','#efd8b1'],['POST OFFICE',slate,brick],
   ['MILLSTADT FISH STAND','#236e75','#d17958'],['CORNER CUTS',red,putty],['BOLT & CUPP','#955277','#eeb686'],['ART WALK','#236882','#f9c166'],['BLISS FLORAL',teal,'#ffdda4']
  ][a];
  const tall=[0,1,5,6].includes(a);
  shell(133,tall?193:132,chalk,wall);
  if(tall)for(let i=-1;i<2;i++)pane(i*84-23,-171,47,49,i===1);
  door(85,1,trim);pane(-116,-84,152,64,true);
  awning(-125,-100,174,trim);
  sign(label,-2,-111,253,32,trim,chalk,20);
  if(a===2){
   path('M-121 13V-38Q-121 -61 -104 -61H-75Q-51 -61 -51 -38V13Z',blue,ink,2.6);
   b(-114,-45,55,12,ink);b(-103,-53,35,23,chalk);
   line([-103,-53,-85,-40,-68,-53]);who(-42,7,.96,'dog');parcel(27,11,.71);
  }else if(a===3){
   who(-41,-21,.88,'chef');b(-123,-24,166,11,chalk);
   for(let i=0;i<4;i++)who(-103+34*i,12,.9,'cat');
   path('M-105 -40Q-90 -53 -71 -39L-58 -47V-29L-71 -37Q-88 -24 -105 -40Z',teal);e(-97,-40,2,2,ink,null);
  }else if(a===4||a===1){
   b(-138,-82,18,72,chalk,ink,2.5,8);
   for(let i=0;i<5;i++)line([-136,-66+i*11,-122,-75+11*i],i%2?red:blue,5);
   e(-129,-85,12,7,gold);who(-55,12,1.11,'dog');who(-81,13,.9,'dog');who(-26,13,.88,'dog')
  }else if(a===6){
   b(-121,-82,170,81,'#70c1d2',ink,2.4);
   for(let i=0;i<4;i++)path('M-114 -8Q-49 -134 43 -14',null,[pinks,gold,teal,'#e3fff3'][i],21-6*i);
   who(31,8,1,'dancer');for(let j=0;j<4;j++)b(-99+23*j,-12,19,22,colors[j],ink,1.6,3)
  }else{
   b(-117,-21,147,31,wood);flowers(-72,-24,.9);flowers(-14,-24,.85);
   if(a===7)daisies(59,16,5);else who(64,10,1,'wheelchair')
  }
 }else if(type==='4'){
  // MAC Medical. Ten numbered receiving doors, a blue band and west oval.
  shell(150,137,slate,'#e0d4b3');
  for(let j=-144;j<147;j+=10)line([j,-119,j,-75],'#b1a682',1.7);
  b(-149,-91,298,10,'#427da8');
  e(-65,-111,69,26,chalk,slate,2.8);
  txt('MAC',-65,-116,23,slate,91,'italic 900 23px Georgia');txt('MEDICAL',-65,-100,11,slate,85);
  txt('RECEIVING',73,-108,15,slate,108);
  for(let j=0;j<10;j++){
   const x=-142+j*29;
   b(x,-56,24,50,slate,ink,1.8);
   b(x+2,-52,20,j===(q+3)%10?13:40,metal,ink,1.3);
   txt(j+1,x+12,-68,14,ink,19);
   if(j!==(q+3)%10)for(let k=0;k<6;k++)line([x+3,-48+k*6,x+21,-48+k*6],'#687983',1.1);
   b(x,-11,24,7,ink);b(x-3,-19,4,24,gold,ink,1.2);
  }
  who(-130+29*((q+3)%10),-5,.78,'cat');crate(-101,10,38);crate(-63,10,34,'↑');crate(-87,-19,34,'↑');who(122,15,.94,'medic');
 }else if(type==='5'){
  const shop=([2,1,3,0,1,0,1,0,3,2][q]+order)%4;
  const [label,trim,wall]=[['CUSTOM MARBLE','#743f37','#c67852'],['MIKE’S AUTOMOTIVE','#006a99','#e4e6e1'],['SMOTHERS BROS','#925e43','#e3cd9f'],['MOORE ASPHALT','#143d2d','#eae4cf']][shop];
  shell(139,133,chalk,wall);
  if(shop)for(let i=-133;i<139;i+=8)line([i,-128,i,-4],'#8a693338',2);
  line([-142,-131,-39,-166,13,-144,51,-169,147,-133],ink,2.8,trim);
  sign(label,0,-113,235,33,trim,chalk,21);
  const count=shop===0?5:2;
  for(let i=0;i<count;i++){
   const a=195/count,x=i*a-126;
   b(x,-81,a-6,73,'#41495a',ink,2.4);
   for(let k=0;k<(i===1?3:8);k++)b(x+2,-79+8*k,a-10,8,metal,'#637681',1);
   if(i===1)who(x+a/2-4,-7,.76,'dog');
   b(x-5,-28,5,34,gold,ink,1.5,2)
  }
  door(99,0,trim);
  if(!shop){
   for(let j=0;j<3;j++)at(-128+j*27,8,1,()=>{c.rotate(-.17);b(0,-53,43,54,['#e2c8b5','#a2b8c1',chalk][j]);path('M3 -30L15 -38L25 -37L40 -51M16 -37L24 -48M4 -10Q24 -21 29 -10L41 -18',null,'#62586476',1.8)})
   who(-66,-46,.94,'cat')
  }else if(shop===1){
   for(let j=0;j<3;j++)rim(-112+j*31,-7,17,metal);
   rim(-98,-38,16,metal);who(-99,-52,1.02,'duck');who(64,6,1.03,'bike')
  }else{cone(51,11);cone(82,11);parcel(-90,9,.88)}
 }else if(type==='6'){
  const kind=(q+order+1)%4;
  sh(-6,2,132,14);
  if(kind===0||kind===2){
   // Forklift delivering a leaning stack of party supplies.
   const color=kind?gold:'#ffa343';
   b(-108,-110,9,112,slate);b(-98,-92,6,90,metal);
   b(-139,-11,59,6,slate);
   line([-79,-57,-63,-118,4,-118,34,-48],ink,8);
   b(-72,-126,86,9,color);e(-6,-134,7,7,red);
   who(-29,-38,.98,'guest');
   path('M-85 -54H32L49 -43V-14L-83 -12Z',color,ink,3);
   line([-41,-47,-41,-22,2,-22,2,-47],ink,2.1);
   rim(-64,-14,21,metal);rim(29,-14,18,metal);
   for(let j=0;j<3;j++)crate(-117+(j%2)*6,-11-29*j,37,j===1?'↑':'');
   who(-114,-98,1.08,kind?'cat':'duck');
   for(let i=0;i<3;i++)who(65+i*27,12-i*6,.92,kind?'dog':'duck')
  }else{
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)b(-147+j*34,-10-i*14,31,13,'#80523e');
   for(let i=0;i<5;i++)b(-151,-18-i*14,110,6,'#eba968');
   who(-97,-75,1.3,kind===1?'juggle':'dog');
   parcel(46,6,1.15);
  }
 }else if(type==='7'){
  const scene=(order+[0,2,1,2,0,1,2,3,0,3][q])%4;
  if(scene===0){
   // Galvanized farm wind pump and timber trough.
   sh(-14,0,128,14);
   for(let s of [-1,1]){
    line([-25+s*52,0,-25+s*12,-140],ink,8);
    line([-25+s*52,0,-25+s*12,-140],metal,4);
    line([-25+s*46,-12,-25-s*34,-56,-25+s*22,-106],slate,3);
   }
   b(-78,-120,108,9,wood);line([-22,-147,91,-154],ink,6);
   path('M40 -149L94 -176L100 -136Z',red);
   for(let i=0;i<12;i++)at(-25,-152,1,()=>{c.rotate(i*Math.PI/6+.16);line([-3,-10,-10,-74,20,-68,5,-12],ink,1.8,i%3?metal:chalk);line([1,-19,2,-66],blue,1.3)});
   e(-25,-152,13,13,red);e(-25,-152,5,5,gold);
   b(13,-33,103,41,wood,ink,2.2,6);e(65,-31,52,9,'#58cde0');who(61,-31,1.36,'duck');who(80,-24,.73,'duck');
   flowers(-87,12,1.15)
  }else if(scene===1){
   for(let j=0;j<2;j++){
    const x=33+63*j,y=j?-162:-205;
    b(x-38,y,76,-y,metal);e(x,y,38,7,chalk);
    for(let a=y+16;a<-15;a+=16)path('M'+(x-37)+' '+a+'q37 10 74 0',null,'#6c818a',2);
    line([x-43,y,x,y-35,x+43,y],ink,2.4,j?slate:red);
    for(let s of [-1,1])line([x-17+s*6,-1,x-17+s*6,y],ink,2.5);
    for(let h=y+3;h<-9;h+=10)line([x-23,h,x-11,h],ink,1.6)
   }
   at(-44,6,.66,()=>structure('R'));hay(-88,15,27);who(-85,-39,.99,'dog')
  }else if(scene===2){
   for(let i=0;i<3;i++)for(let j=0;j<9;j++)corn(j*32-129+7*(i%2),-100+47*i,r(1,1.38));
   who(-80,-43,1,'cat');who(30,16,1.18,'kite');hay(-47,6,24);who(-41,-37,1.15,'duck')
  }else{
   daisies(-129,-53,16);daisies(-95,-10,14);
   line([-71,-4,-71,-131,-74,-166],wood,8);line([-122,-109,-23,-109],wood,7);
   path('M-86 -117H-59L-25 -122L-22 -98L-51 -99L-43 -65H-97L-92 -101L-119 -98L-122 -119Z',blue);
   e(-73,-134,22,20,'#f2c57e');e(-80,-136,2,2,ink);e(-65,-136,2,2,ink);
   path('M-82 -128Q-74 -120 -63 -128',null,ink,2.3);
   b(-93,-172,42,28,'#e6a235',ink,2,10);e(-72,-149,37,6,gold);
   who(-73,-170,1,'cat');who(23,9,1,'camera')
  }
 }else if(type==='8'){
  // Wagon, orchard tractor, or picnic haystack.
  const mode=(order+[0,2,1,2,0,0,1,2,0,1][q])%3;
  sh(0,5,133,14);
  if(mode===0){
   const color=q%2?'#228065':'#d94935';
   b(-117,-80,154,57,color,ink,3,8);
   b(-87,-136,10,57,'#52525b',ink,2,5);b(-84,-143,17,10,ink,ink,2,3);
   b(-112,-77,22,53,ink);for(let j=0;j<6;j++)line([-111,-69+j*7,-91,-69+j*7],metal,2);
   line([-15,-72,6,-151,89,-151,112,-66],ink,9);
   who(41,-63,1.21,'guest');
   line([2,-159,94,-159,108,-145,-16,-145],ink,2.4,color);
   b(-12,-95,132,53,color,ink,2,14);
   b(-129,-45,31,14,metal);e(-116,-69,8,8,chalk);
   rim(-86,-23,30,gold);rim(63,-50,56,gold);who(-40,-78,.94,'dog');who(117,13,.8,'duck')
  }else if(mode===1){
   b(-121,-42,231,25,'#dc6438',ink,2.5,4);
   for(let x of [-89,72])rim(x,-19,22,metal);
   for(let i=-1;i<=1;i++)hay(i*68-7,-43,33);
   who(-56,-94,1,'dog');who(20,-105,1.17,'duck');who(68,-104,.92,'cat');
   for(let y of [-65,-45])b(-124,y,238,9,'#cd8a51');
   for(let x of [-118,-8,100])b(x,-81,8,60,wood);
   line([112,-27,150,-32],ink,5)
  }else{
   for(let j=0;j<3;j++)for(let i=0;i<=2-j;i++)hay(-74+i*69+j*35,0-59*j,35);
   who(-4,-184,.96,'dog');who(110,9,1.15,'camera');
   who(-98,-52,1.1,'cat');flowers(-80,15,.95)
  }
 }else if(type==='9'){
  const place=['N JEFFERSON ST','CONCORDIA CHURCH RD','FOREST HILL SCHOOL RD','TOWN HALL RD','IMBS STATION RD','MILLSTADT RD','TOWN HALL RD','FOREST HILL SCHOOL RD','CONCORDIA CHURCH RD','MILLSTADT RD'][q];
  for(let s of [-1,1])b(s*83-5,-139,10,141,metal,ink,2.3);
  sign(order?'MILLSTADT':place,0,-118,278,42,pine,chalk,21);
  b(-46,-201,92,69,chalk,ink,3,5);txt('ILLINOIS',0,-188,13,ink,74);txt('163',0,-158,42,ink,79);
  const dir=place.startsWith('FOREST')?-1:1;
  at(0,-82,1,()=>{c.scale(dir,1);path('M-34 -6H7V-14L36 0L7 14V6H-34Z',chalk,ink,2.4)});
  shrub(-110,-6,.94);daisies(55,8,5);
  who(7,14,.97,'bike');who(-59,9,.98,'dog');who(2,-201,.98,'duck');
 }
}

 // The fair travels from the village green to Saeger Road. Its wooden
 // booths and strings of bulbs reappear at the winter carnival.
 function fair(type){
  const snow='#fffcf5',ice='#a6e2ec',frost='#518da5',pine='#237160',navy='#214763',
    orange='#ff883e',plum='#873957',wood='#a75031',cream='#ffe5a9';
  const striped=pick([red,teal,orange,blue,pinks]);
  const pin=(x,y,d=4,f=gold)=>e(x,y,d,d,f,ink,1.6);
  const rail=(a,x=ink,q=5)=>{line(a,ink,q+3);line(a,x,q)};
  const sparkle=(x,y,k,col=gold)=>at(x,y,k,()=>path('M0 -13L3 -4L13 0L3 4L0 13L-3 4L-13 0L-3 -4Z',col,ink,1.6));
  const rim=(x,y,rx,ry,col)=>{e(x,y,rx,ry,null,ink,8);e(x,y,rx,ry,null,col,4)};
  const bulbs=(x,y,count,step=19)=>{for(let j=0;j<count;j++)pin(x+j*step,y,3.7,[chalk,gold,pinks,ice][j%4])};
  function bunting(x,y,len){
   for(let j=0;j<8;j++){
    const dx=x+len*j/8;
    line([dx,y,dx+len/8,y,dx+len/16,y+17],ink,1.6,[red,gold,teal,chalk][j%4]);
   }
  }
  function rosette(x,y,col){
   for(let j=0;j<8;j++)pin(x+Math.cos(j*Math.PI/4)*11,y+Math.sin(j*Math.PI/4)*11,6,col);
   pin(x,y,9,chalk);pin(x,y,4,gold)
  }
  function pennant(x,y,k=1){
   at(x,y,k,()=>{line([0,0,0,-44],ink,3);line([1,-43,43,-31,1,-21],ink,2,striped);pin(0,-45)})
  }
  function lantern(x,y){
   at(x,y,.84,()=>{line([0,0,0,-128],ink,6);b(-7,-9,14,11,ink);b(-13,-127,26,33,gold,ink,2,4);
    line([-16,-126,0,-148,16,-126],ink,2,navy);line([-7,-116,-7,-109],chalk,4);pin(0,-147,4,red)})
  }
  function plank(x,y,a,label,col=red){
   b(x-a/2,y-14,a,28,chalk,ink,2,6);b(x-a/2+4,y-10,a-8,20,null,col,1.7,4);
   txt(label,x,y+1,18,ink,a-16)
  }
  function wheels(){
   for(let d of [-1,1]){pin(76*d,-15,19,ink);pin(76*d,-15,12,chalk);pin(76*d,-15,6,teal)}
  }
  function steam(x,y){
   for(let j=-1;j<=1;j++)at(x+9*j,y-(j===0?7:0),.8,()=>{
    path('M0 0 Q-9 -11 2 -19 T0 -38',null,'#4989a777',6);
    path('M0 0 Q-9 -11 2 -19 T0 -38',null,snow,3)
   })
  }
  sh(4,1,117,14);
  if(type==='g'){ // A gigantic duck leads the parade
   wheels();
   b(-122,-49,244,30,teal,ink,3,8);b(-125,-54,250,11,gold,ink,2,6);
   who(-91,-53,1.12,'dancer');who(95,-52,1.05,'band');
   path('M-71 -108Q-37 -89 -5 -100Q15 -152 49 -117Q85 -84 38 -56Q-56 -41 -71 -108Z',gold,ink,3);
   path('M-49 -91Q-27 -91 -4 -80Q-17 -63 -40 -75',cream);
   pin(31,-125,34,gold);pin(42,-133,5,ink);pin(44,-135,1.8,chalk);
   path('M52 -124Q74 -127 83 -120Q75 -101 50 -113Z',orange);
   path('M-3 -150Q32 -189 56 -147L72 -143L57 -139L-5 -143Z',red);sparkle(25,-154,.8);
   bunting(-115,-48,230);rosette(-101,-31,red);rosette(101,-31,red);who(-58,14,1.35,'duck')
  }else if(type==='h'){ // Carousel with individually bobbing ponies
   e(0,-13,124,20,red);b(-124,-21,248,13,red,ink,2,4);bulbs(-112,-14,13,18.7);
   e(0,-24,124,15,cream);
   b(-12,-145,24,118,teal,ink,2,5);
   for(let i=-1;i<=1;i++){
    const x=i*77;rail([x,-131,x,-26],gold,4);
    at(x,-68+Math.sin(i*1.9+n)*12,.93,()=>{
     path('M-29 1Q-41 -8 -44 9Q-39 4 -34 14L-22 7Z',plum);
     path('M-28 -8Q-12 -16 6 -11L16 -36L19 -47L29 -35L38 -29Q45 -14 23 -20L22 1L36 15L31 21L12 10L-7 9L-24 24L-30 18L-20 6Q-34 3 -28 -8Z',i===1?'#dda173':chalk,ink,2.5);
     path('M3 -11Q0 -37 17 -39L11 -30L14 -21L7 -19Z',plum);
     pin(28,-30,2.5,ink);b(-18,-13,24,16,i?teal:red,ink,2,4);sparkle(-6,-6,.56);
     if(i===0)who(-5,-9,.85,'kid')
    })
   }
   for(let i=0;i<10;i++){const x=i*26-130;line([x,-138,x+26,-138,0,-187],ink,1.4,i%2?chalk:striped)}
   b(-132,-143,264,17,gold,ink,3,4);bulbs(-121,-134,14,18.6);bunting(-125,-126,250);pennant(0,-187,.88)
  }else if(type==='i'){ // Ferris wheel
   const rad=104,cy=-140;
   for(let i=-1;i<=1;i+=2)rail([i*69,-2,0,cy,i*48,-2],teal,9);
   rim(0,cy,rad-25,rad-25,gold);rim(0,cy,rad,rad,red);
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5+n*.1, x=Math.sin(a)*rad,y=cy+Math.cos(a)*rad;
    line([0,cy,x,y],ink,3);
    at(x,y,1,()=>{
     const hue=[red,blue,gold,teal,pinks][j%5];
     line([-15,19,0,0,15,19],ink,3);pin(0,0,4);
     b(-18,8,36,28,ice,ink,2,7);
     path('M-18 20L18 20L14 36L-14 36Z',hue);b(-20,6,40,7,hue,ink,2,4);
     line([-12,17,-8,14],snow,2);pin(0,28,3,chalk)
    })
   }
   pin(0,cy,24,navy);pin(0,cy,18,gold);sparkle(0,cy,1.1,snow);b(-96,-8,192,13,red,ink,2,4);bulbs(-85,-2,10)
  }else if(type==='j'){ // Timber coaster, three linked cars
   const track=x=>-102+49*Math.sin(x*.029-.41);
   for(let j=-4;j<=4;j++){
    const x=j*30,y=track(x);
    if(j<4){line([x,0,x+30,track(x+30),x+30,0,x,y],wood,4)}
    rail([x,1,x,y],cream,5);b(x-8,-8,16,10,ink)
   }
   const points=[];
   for(let x=-120;x<=120;x+=3)points.push(x,track(x));
   const returnTrip='M-120 '+track(-120)+'C-148 -55 -150 -12 -97 -10L100 -10Q138 -10 120 '+track(120);
   path(returnTrip,null,ink,10);path(returnTrip,null,teal,6);
   rail(points,red,12);line(points,chalk,2);
   for(let j=-1;j<2;j++){
    const x=j*35-2;
    at(x,track(x),1,()=>{
     c.rotate(Math.atan(1.421*Math.cos(x*.029-.41)));
     who(0,-3,.74,j===0?'clown':'guest');
     b(-20,-28,40,24,j===0?red:gold,ink,2,5);
     pin(-12,-5,5,navy);pin(12,-5,5,navy);sparkle(0,-17,.62,snow)
    })
   }
   pennant(-34,track(-34)-7);plank(71,-16,120,pick(['WHIRLWIND','LOOP DE LOOP','SKY ROCKET']));
   if(n===59)at(34,-157,.98,()=>{
    c.rotate(.55);
    path('M-93 18Q-64 23 -56 12T-65 4Q-76 17 -35 7',null,navy);
    b(-16,-28,32,28,plum,ink,2,4);b(-16,-12,32,10,gold);
    e(0,0,28,5,plum);sparkle(8,-8,.42,snow)
   })
  }else if(type==='k'){ // Big top
   path('M-116 -4L-104 -113L104 -113L117 -4Z',chalk);
   for(let i=-4;i<=4;i+=2)line([i*24-10,-110,i*24+10,-110,i*27+9,-4,i*27-9,-4],ink,1.4,red);
   path('M-50 -3Q-9 -34 0 -108Q16 -38 50 -3Z',navy);
   for(let j=0;j<10;j++){
    const x=j*26-130,hue=j%2?chalk:red;
    line([x,-110,x+26,-110,0,-199],ink,1.6,hue);e(x+13,-110,13,11,hue)
   }
   pennant(0,-199);plank(0,-109,146,w===4?'BIG TOP':'CLOWN WORLD',teal);
   who(-78,15,1.14,'juggle');who(-7,6,1,'clown');who(79,11,1.02,'dancer');who(105,16,.92,'dog')
  }else if(type==='l'){
   b(-103,-118,206,111,teal,ink,2,7);b(-94,-99,188,62,navy);
   for(let j=-3;j<=3;j++){
    const x=j*25,y=j%2?-71:-49;
    b(x-5,y-15,10,28,cream,ink,1.8,4);
    e(x,y+6,12,5,null,j%2?gold:red,3.5)
   }
   awning(-108,-155,216,striped);plank(0,-118,124,'RING TOSS');
   b(-110,-35,220,31,striped);b(-116,-41,232,8,chalk);
   for(let j=0;j<4;j++)e(-77,-39-j*4,15,5,null,j%2?gold:blue,3);
   e(80,-78,14,6,null,pinks,4);line([98,-78,116,-68],ink,1.9);
   who(99,9,1.1,'kid');who(-25,11,.95,'dog')
  }else if(type==='m'||type==='n'){
   const cocoa=type==='n',special={42:'FRESH PIES',45:'LEMONADE',47:'STRAWBERRIES',56:'POPCORN'}[n];
   const shade=n===45?gold:cocoa?pine:red;
   wheels();rail([-95,-23,-95,-133,95,-133,95,-23],teal,4);
   who(4,-30,1.24,cocoa?'snow':'chef');b(-105,-58,210,34,cocoa?wood:pinks,ink,2,4);b(-109,-64,218,10,chalk);
   awning(-111,-151,222,shade);plank(0,-117,144,cocoa?'HOT COCOA':special||'CANDY CART');
   for(let i of [-74,-45,48,76]){
    if(cocoa){
     rim(i+8,-73,7,6,chalk);b(i-10,-83,20,18,red,ink,2,4);e(i,-83,10,3,wood);pin(i,-83,3,chalk);at(i,-87,.48,()=>steam(0,0))
    }else if(n===42){
     e(i,-70,14,5,wood);e(i,-74,14,8,'#f9b74e');
     for(let d=-5;d<=5;d+=5)line([i+d-2,-77,i+d+1,-72],wood,2);
     at(i,-86,.48,()=>steam(0,0))
    }else if(n===45){
     b(i-10,-90,20,25,gold,ink,2,3);line([i-4,-86,i-4,-79],chalk,3);
     line([i,-81,i+4,-97,i+11,-99],teal,3);
     pin(i-8,-89,7,cream);pin(i-8,-89,4,gold)
    }else if(n===47){
     at(i,-65,1,()=>{
      path('M0 0C-25 -22 -7 -35 0 -27C12 -36 21 -20 0 0Z',red);
      path('M0 -28L-12 -32L-3 -23L0 -19L3 -24L13 -31L4 -29L3 -37Z',pine);
      for(let x of [-6,0,6])line([x,x?-19:-13,x,x?-17:-11],gold,2)
     })
    }else if(n===56){
     line([i-8,-65,i-12,-88,i+12,-88,i+8,-65],ink,2,chalk);
     for(let x of [-6,0,6])line([i+x,-67,i+1.4*x,-87],red,3.5);
     for(let x of [-8,1,8,-3,4])pin(i+x,-98+Math.abs(x),5,x>0?cream:gold)
    }else{
     line([i,-65,i,-88],ink,3);pin(i,-90,12,pick(colors));
     e(i,-90,6,6,null,chalk,2.6);pin(i,-90,2,chalk)
    }
   }
   flags(-89,-31,178,13,cocoa);who(118,6,1,cocoa?'santa':'icecream')
  }else if(type==='o'){
   e(0,-30,132,62,snow,frost,3);e(0,-30,124,54,ice,frost,2);
   for(let j=0;j<12;j++){let x=r(-85,60),y=r(-66,6);line([x,y,x+24,y-6],snow,2.4)}
   path('M-77 -6Q-29 -51 10 -24Q44 8 71 -48',null,snow,3);
   lantern(-118,-14);who(-58,-28,1.03,'dancer');who(42,-51,1,'snow');who(64,-3,1.1,'dancer');who(-9,1,1.14,'duck')
  }else if(type==='p'){
   for(let j=-1;j<=1;j++)at(j*77,Math.abs(j)*9,j===0?1:.68,()=>{
    const hat=j?striped:navy;
    line([-19,-61,-55,-87,-55,-96,-55,-87,-66,-90],wood,5);line([22,-61,57,-84,54,-93,57,-84,68,-89],wood,5);
    for(const [y,d] of [[-37,43],[-85,34],[-126,26]]){e(0,y,d,d,ice);e(4,y-2,d-4,d-4,snow,null)}
    for(const y of [-34,-57,-81])pin(1,y,3.5,ink);
    pin(-9,-130,3,ink);pin(10,-130,3,ink);line([2,-125,29,-121,2,-118],ink,1.3,orange);
    line([-12,-115,0,-110,8,-112],ink,2.3);
    rail([-25,-105,17,-101,24,-76],red,7);
    b(-25,-174,50,26,hat,ink,2,4);b(-32,-151,64,8,hat,ink,2,4);b(-24,-160,48,8,gold)
   });
   who(31,15,.95,'snow');who(119,18,.9,'dog')
  }else if(type==='q'){
   b(-105,-109,210,106,'#c27548',ink,3,6);
   line([-121,-108,0,-185,121,-108],ink,3,'#c27548');
   rail([-119,-102,0,-181,119,-102],chalk,14);
   for(let j=-5;j<=5;j++)pin(j*22,-180+Math.abs(j)*14,5,j%2?red:'#65c891');
   e(0,-130,18,18,ice,chalk,6);line([-17,-130,17,-130,0,-130,0,-147,0,-113],ink,2);
   for(let x of [-74,74])pane(x-19,-77,38,49,true);
   b(-25,-77,50,77,red,ink,2,16);rosette(0,-54,pine);pin(14,-27,4,gold);
   flags(-103,-109,206,21,true);b(-109,-7,218,11,snow,frost,2,7);
   for(let x of [-108,108]){rail([x,-3,x,-87],chalk,8);for(let j=0;j<6;j++)line([x-4,-12-j*13,x+4,-7-j*13],red,4)}
   who(-46,12,.96,'santa');who(-80,12,.9,'cat')
  }else if(type==='r'){
   const brick=(x,y)=>{b(x,y,43,24,ice,frost,2,5);b(x+2,y+2,37,16,snow,null,0,5)};
   for(let j=0;j<4;j++)for(let i=-3;i<=2;i++)brick(i*43+j%2*12,-22-j*24);
   for(let x of [-110,101]){brick(x-21,-116);brick(x-21,-140);pennant(x,-140)}
   for(let x of [-55,0,55])who(x,-82,.95,'snow');
   for(let i=-2;i<=2;i++)brick(i*42-17,-91);
   path('M-32 0V-41Q-3 -89 32 -41V0Z',frost,ink,2);
   who(3,3,1.27,'dog');who(96,3,1.16,'snow');for(let i=0;i<7;i++)pin(-111+i*10,3-10*(i%2),8,snow)
  }else if(type==='s'){
   for(let j of [-1,1])line([j*27,-87,j*70,-47,j*74,-4,j*23,-28],ink,3,red);
   path('M-35 -23C-38 -93 -52 -147 0 -217C51 -153 38 -90 35 -23Z',chalk,ink,3);
   path('M-31 -157Q-20 -195 0 -217Q19 -192 31 -157Z',red);
   pin(0,-109,28,blue);pin(0,-109,22,ice);line([-13,-111,-5,-121,5,-122],chalk,4);
   b(-36,-46,72,15,teal);b(-75,-13,150,16,gold);bulbs(-65,-6,8);
   sparkle(-74,-136,1);sparkle(62,-191,.86);who(96,4,1.09,'astronaut');who(-81,16,1,'kite')
  }else if(type==='t'){
   tree(0,0,1.15,true);
   for(let j=0;j<3;j++)flags(-39-13*j,-149+j*46,78+26*j,18,true);
   sparkle(0,-237,2.2);
   for(let j=-2;j<=2;j++){
    const x=j*43,h=r(26,46);
    b(x-18,-h,36,h,pick([red,teal,pinks,blue]),ink,2,3);line([x,-h,x,-1],gold,5);line([x-16,-h+8,x+16,-h+8],gold,4)
   }
   who(-49,-31,.92,'cat');who(111,11,1,'snow')
  }else if(type==='u'){
   const lane=pick([teal,blue,red]);rail([-128,-24,120,-24],gold,5);
   for(let j=0;j<5;j++){const x=j*48-96;who(x,-22,1.15,j===0?'dog':'kid');e(x,-12,18,23,j%2?lane:gold,ink,2);line([x-12,-18,x+10,-11,x-10,-5],chalk,2)}
   pennant(-124,-26);pennant(124,-26);who(5,19,.86,'duck')
  }else if(type==='v'){
   path('M-31 -76C-159 -214 -58 -265 0 -265C76 -265 146 -198 31 -76Z',striped,ink,3);
   path('M-21 -76C-104 -199 -48 -265 0 -265C57 -265 96 -191 21 -76Z',chalk);
   path('M-9 -76Q-47 -240 0 -265Q46 -235 9 -76Z',gold);
   rail([-28,-76,-20,-14,20,-14,28,-76],wood,2);
   who(1,-9,.97,'guest');b(-28,-31,56,31,wood,ink,2,5);b(-33,-35,66,7,cream);
   bunting(-59,-154,118);plank(0,-180,119,'MILLSTADT');
   who(-66,11,.92,'balloon');who(82,4,.93,'camera')
  }else if(type==='w'){
   rail([-109,-4,-13,-4,3,-11],wood,6);
   b(-100,-23,87,13,red);b(-93,-16,7,12,wood);b(-24,-16,7,12,wood);
   who(-66,-23,.93,'snow');who(-36,-21,.96,'cat');
   line([-12,-19,107,-26],ink,2.3);
   for(let j=0;j<3;j++)who(20+j*43,5-7*(j%2),1.21,'dog');
   for(let j=0;j<3;j++)line([j*45-120,9,j*45-86,9],frost,2.4)
  }else if(type==='x'){
   for(let x of [-113,113]){
    rail([x,-2,x,-131],snow,9);pin(x,-133,9,gold);
    for(let j=0;j<7;j++)line([x-5,-12-j*17,x+5,-8-j*17],red,6)
   }
   flags(-113,-131,226,20,true);flags(-113,-112,226,27,true);
   const event=['MAIN STREET','PIE JUDGING','ROCKET PARK','DUCK DASH','LEMONADE LANE','BEST IN SHOW','BERRY FAIR','BALLOON BRIGADE','BRASS BAND','GRAND FINALE'][n-41];
   plank(0,-143,201,w===6?'WEST LAUREL':w===5?'SAEGER ROAD':event,teal);
   who(-72,2,.96,w===6?'santa':'fire');who(0,-7,1.1,story);who(66,9,.98,'camera')
  }else if(type==='y'){
   for(let i=-2;i<=2;i++)who(i*52,-7+17*Math.cos(i*2),1.12,i?'band':'dancer');
   for(let i=0;i<26;i++)at(r(-130,126),r(-139,-86),1,()=>{c.rotate(r(-1,1));b(0,0,5,11,pick(colors),ink,1)});
   who(-25,23,1.15,'dog')
  }else if(type==='z'){
   // Carved ice duck, complete with an ice crown and a plinth of blue blocks.
   b(-92,-32,184,34,ice,frost,3,8);b(-84,-26,168,17,snow,null,0,6);
   line([-80,-101,-37,-93,3,-105,-6,-137,20,-169,59,-166,70,-137,102,-129,80,-113,62,-113,70,-76,40,-34,-34,-34,-65,-54],frost,3,ice);
   line([-58,-86,-39,-58,15,-60,-14,-83],snow,3,'#72bdde');
   line([5,-113,39,-86,32,-46,58,-77,51,-117,76,-123],snow,3);
   line([16,-167,6,-194,32,-184,47,-203,58,-182,77,-194,62,-164],frost,2,snow);
   pin(46,-145,5,navy);sparkle(-64,-105,1.3,snow);sparkle(73,-102,.85,snow);
   who(-99,14,1.07,'snow');who(26,15,1.3,'duck');who(90,7,.86,'camera')
  }
 }

 function special(type){
  function beacon(x,y){at(x,y,1,()=>{b(-10,-10,20,10,ink);b(-7,-22,14,13,gold,ink,2,[6,6,1,1]);line([-14,-20,-23,-25],gold,4);line([13,-21,20,-29],gold,4);line([-1,-29,0,-38],gold,4)})}
  function floodlight(x,y,k=1){
   at(x,y,k,()=>{line([-25,0,0,-65,23,0],ink,6);b(-4,-152,8,147,'#a2a7b8');b(-33,-180,66,39,'#4c5055',ink,3,6);
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)e(i*19,-168+16*j,7,6,chalk,'#ffb145',2);
    if(night)line([-30,-140,28,-140,100,5,-100,5],null,0,'#fff7a426');
   })
  }
  function utility(label,details){
   sh(0,0,142,21);
   for(const x of [-100,100]){b(x-7,-125,14,125,'#c4d3d5');e(x,0,17,5,ink)}
   line([-137,-113,-95,-154,86,-154,134,-113],ink,3,blue);
   for(let a=-90;a<=90;a+=30)line([a,-149,a*1.31,-116],'#29456b',3);
   b(-136,-117,272,37,teal,ink,3,5);
   txt(label,0,-99,25,chalk,246);beacon(99,-119);
   b(-92,-47,184,46,'#d5dfd8');b(-100,-51,200,12,'#46638a');
   txt(details,0,-22,20,'#214675',166);
   who(-59,-49,.91,'medic');who(42,-44,.92,'fire');cone(-126,16);cone(125,10)
  }
  if(type==='Z'){
   utility('WEATHER TEAM','WIND CHECK');
   b(-101,-236,7,151,chalk);e(-98,-237,8,8,gold);
   for(let i=0;i<5;i++){const a=-97+22*i,y=-216+i*4,h=18-2*i;line([a,y-h,a+22,y-h+6,a+22,y+h+2,a,y+h],ink,1.5,i%2?chalk:red)}
   for(let j=0;j<3;j++)line([46,-218+15*j,118-j*19,-218+15*j],chalk,3)
  }else if(type==='Y'){
   sh(0,0,144,22);path('M-4 -13Q42 17 114 0Q166 -13 103 -28L50 -21Q55 -42 122 -50',null,ink,14);path('M-4 -13Q42 17 114 0Q166 -13 103 -28L50 -21Q55 -42 122 -50',null,gold,9);
   b(-64,-74,113,66,red,ink,3,9);b(-42,-88,72,14,'#a7282d');e(-22,-42,25,25,chalk);line([-22,-42,-8,-55],ink,4);b(15,-61,26,29,ink);beacon(-31,-88);
   for(let i of [-47,31])e(i,-10,15,15,ink);
   who(-101,-3,1.15,'hose');who(87,15,.87,'duck')
  }else if(type===':'){
   sh(0,0,136,17);
   for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
    const x=-127+52*i+j*26,y=-20-j*22;b(x,y,54,26,'#d1a977',ink,1.6,11);
    line([x+7,y+8,x+39,y+5],'#ffe1a4',4);line([x+6,y+16,x+11,y+21],'#996b52',2)
   }who(78,-25,1,'dog');who(-85,-45,1.05,'fire');who(101,28,.9,'umbrella')
  }else if(type==='~'){
   e(0,-23,139,62,'#75bfd1','#47809e',2);e(0,-23,113,46,null,'#aee5de',3);
   for(let i=0;i<4;i++){
    const x=-105+61*i,h=-22+Math.sin(9*i)*21;
    line([x-25,h,x+23,h,x+15,h+14,x-14,h+14],ink,2,pick(colors));line([x-5,h-35,x-5,h,x+18,h],ink,1.5,chalk);line([x-5,h-35,x-5,h,x-21,h],ink,1.5,pick(colors));
   }
   who(113,12,.82,'duck');who(-80,28,1,'umbrella')
  }else if(type==='='){
   water(false);
   for(let j=-8;j<=8;j++){const y=Math.abs(j)*3;b(j*18-9,y-48,18,38,'#cea072');if(j%4===0)b(j*18-5,y-67,9,74,'#945937')}
   line([-144,-46,0,-68,144,-46],'#694331',6);who(-35,-29,.92,'camera');who(51,-24,.95,'dog')
  }else if(type==='J'){
   for(let x of [-112,112])b(x,-128,9,128,'#814331');
   line([-147,-111,-52,-178,83,-178,153,-111],ink,3,'#9f4136');
   for(let i=0;i<12;i++)line([-129+i*24,-114,-52+i*12,-172],'#c9734f',4);
   b(-88,-151,176,26,'#55372d',ink,2,3);txt(n===74?'GOODING SHELTER':'MILLSTADT',0,-137,18,chalk,160);
   flags(-119,-110,241,21);picnic();who(86,17,1,'chef')
  }else if(type==='?'){
   sh(0,0,130,19);b(-104,-82,203,75,gold,ink,3,9);
   for(let j=0;j<8;j++)b(-84+j*9,-66,5,31,'#373746');
   b(4,-69,81,37,ink);txt('POWER',44,-50,22,chalk,72);
   b(-121,-22,236,19,'#7d8592');for(let i of [-66,47]){e(i,-6,20,20,ink);e(i,-6,11,11,chalk)}
   floodlight(116,12,.9);beacon(-80,-82);who(-116,4,1,'fire')
  }else if(type==='O'){
   for(let x of [-100,100])b(x,-154,12,140,'#956141');
   b(-140,-192,280,156,'#192636',ink,4,6);b(-127,-181,254,134,'#31557c',chalk,4,3);
   e(46,-121,39,39,'#ffebb5',null);for(let i=0;i<31;i++)e(r(-118,116),r(-175,-65),2,2,chalk,null);
   who(-48,-64,1.39,'astronaut');who(12,-59,1.15,'dog');
   flags(-132,-219,264,24,true);
   for(let i=0;i<6;i++){const x=i*42-107;who(x,13,.82,'kid');b(x-19,-6,36,24,pick(colors),ink,2,6)}
  }else if(type==='^'){
   for(let i of [-1,1]){b(132*i,-159,6,159,'#733f37');e(132*i+3,-162,8,9,gold)}
   flags(-130,-159,265,25,true);
   for(let j=0;j<5;j++){
    const x=j*50-100,y=-132+Math.sin(j*1.6)*20+j*7;line([x,-144,x,y+18],ink,1.8);e(x,y+20,18,24,pick([gold,red,pinks]),ink,2);
    e(x,y+20,11,23,'#ffe89b',null);b(x-9,y-7,18,6,ink);b(x-10,y+42,20,6,ink);line([x,y+48,x,y+65],red,4)
   }
   who(54,5,.95,'balloon');who(-32,15,1.03,'kid')
  }else if(type==='!'){
   for(let x of [-127,127]){b(x-8,-129,16,129,'#9bb2bd');for(let j=0;j<5;j++)line([x-8,-125+j*24,x+8,-101+j*24,x-8,-101+j*24,x+8,-125+j*24]);cone(x,14)}
   b(-149,-174,298,49,ink,ink,2,7);
   for(let j=0;j<20;j++)for(let y of [-169,-130])e(j*15-142,y,3,3,j%2?chalk:gold,null);
   txt(night?'MILLSTADT  AFTER  DARK':rain?'STORM  TEAM':'WELCOME  CREWS',0,-149,27,chalk,263);
   flags(-133,-123,266,23)
  }else if(type==='>'){
   floodlight(-100,0);floodlight(100,0);
   if(n===85&&firstSign('scoreboard')){
    b(-84,-198,168,59,'#17494a',ink,3,4);
    txt('TUFFY FIELD',0,-182,20,chalk,158);
    txt('HOME   3      GUEST   9',0,-157,16,gold,151)
   }
   for(let j=0;j<3;j++){const y=-82+j*38;b(-117,y,234,42,'#b9b2a7');b(-123,y-3,246,9,chalk);for(let i=0;i<6;i++)who(i*38-95,y,.9,pick(['guest','guest','kid','band','camera']))}
   flags(-111,-150,222,16,true)
  }else if(type==='+')utility('MUTUAL AID','CHECK-IN');
  else if(type==='&'){
   e(0,-37,143,68,'#616876',chalk,5);e(0,-37,121,54,null,gold,4);
   txt('H',0,-39,99,chalk,94);for(let i of [-1,1])beacon(i*112,16);who(-81,-31,1,'medic')
  }
 }
 function weather(){
  if(rain){
   if(n===80)for(let i=0;i<6;i++){
    c.beginPath();c.arc(1902,362,350-i*17,Math.PI,Math.PI*2);c.strokeStyle=[red,'#ff9933',gold,'#7ecc70','#68cfd2','#6d81be'][i];c.lineWidth=18;c.stroke()
   }
   for(let j=0;j<115;j++){
    const x=r(0,W),y=r(209,H);e(x,y,r(18,63),r(4,12),'#acdbe492',null);line([x-16,y+2,x+18,y+2],chalk,1.4)
   }
  }
  if(night)for(let j=0;j<14;j++){
   const x=r(0,W),y=r(25,164),color=pick([gold,'#99ebed',pinks,chalk]);
   for(let i=0;i<12;i++){let a=i*Math.PI/6,k=r(20,62);line([x+Math.sin(a)*13,y+Math.cos(a)*13,x+Math.sin(a)*k,y+Math.cos(a)*k],color,2);e(x+Math.sin(a)*(k+10),y+Math.cos(a)*(k+10),2,2,color,null)}
  }
 }

 const signboards=new Set();
 function firstSign(name){
  if(signboards.has(name))return false;
  signboards.add(name);
  return true
 }
 function extraEvent(type){
  if(type==='A'){
   for(let i of [-1,1]){sh(i*117,0,21,8);b(i*117-7,-151,14,151,'#d2964d');cone(i*92,0)}
   b(-136,-153,272,47,teal,ink,3,7);b(-127,-146,254,33,chalk,ink,1.6,4);
   txt(['OPEN HOUSE','MILLSTADT','SOUTH MULBERRY','IL 163','TOWN FESTIVAL','CLOWN WORLD','SNOW DAY','CREW CHECK-IN','NIGHT LIGHTS','MUTUAL AID'][w],0,-128,26,ink,234);
   flags(-115,-108,230)
  }else if(type==='C'){
   for(let j=0;j<5;j++)cone(j*55-110,Math.sin(j*2)*31-25,1.15);who(-40,29,1,'bike');who(81,22,.92,'dog');who(-98,-36,1,'fire')
  }else if(type==='G'){
   for(let j=0;j<4;j++) shrub(j*65-95,-20+Math.sin(j*2)*13,r(.82,1.33));
   for(let j=0;j<3;j++){b(j*76-114,-5,76,23,'#b66c46');flowers(j*76-72,-9,.89)}
   who(32,-31,1,'cat')
  }else if(type==='T'){
   tree(-64,-27,.95,snowy);tree(33,-52,1.14,w===3||snowy);shrub(84,-6,1.37);flowers(37,21,1);who(-13,17,.87,'dog')
  }else if(type==='D'){
   for(let j=0;j<2;j++){let a=j*148-72;b(a-56,-60,112,11,'#f7e2ab');for(let i=0;i<7;i++)b(a-57+i*17,-73,12,56,chalk,ink,1.5,3)}
   for(let j=0;j<5;j++)who(j*48-90,30*Math.cos(j*1.6),r(.78,1.2),j===2?'kid':'dog')
   for(let j=0;j<3;j++)e(15+j*33,-7+j*13,8,8,pick(colors))
  }else if(type==='E'){
   for(let i=0;i<10;i++)who((i%5-2)*50+r(-9,9),Math.floor(i/5)*44-38,r(.88,1.2),i%3?pick(crowd):story)
  }else if(type==='P'||type==='V'){
   const model=type==='P'?extra[(pc++*3+n)%10]:pick(extra.slice(10));
   const a=type==='P'?287:216,h=a*images[model].height/800;
   if(type==='V'&&random()<.45)car(0,0,1.13,pick(colors));
   else{sh(0,-4,a*.49,14);c.drawImage(images[model],-a/2,-h,a,h)}
   who(a*.36,20,1.02,type==='P'?'fire':'camera');cone(-a*.45,8,.9)
  }else if(type==='U'||type==='L'){
   water(type==='U');
   if(type==='L'&&[73,83,93].includes(n)&&firstSign('lake')){
    for(let x of [-74,74])b(x-3,-117,6,45,'#a96b42');
    b(-87,-127,174,36,'#215862',ink,2.5,5);txt('LAKE AUDREY',0,-107,22,chalk,154);
    who(-58,-127,.92,'duck',n);
    e(57,-41,27,6,chalk);e(57,-45,25,7,red);
    who(57,-44,.85,'dog',n);e(57,-39,23,3,red,null)
   }
  }
  else if(type==='M'||type==='I'||type==='K')tent(type==='M'?pick(['LEMONADE','HOT DOGS','PIE WALK','PANCAKES','POPCORN','BBQ']):type==='I'?(n%2&&firstSign('sundae')?'HAPPY DAYS':'ICE CREAM'):pick(['JUNIOR EMS','HELMET FIT','STICKERS','PUP PATROL']),pick(colors),type!=='K');
  else if(type==='X')picnic();
  else if(type==='N')stage();
  else if(type==='W')tower();
  else if(w>=1&&w<=3&&/[0-9]/.test(type))town(type);
  else if(w>=4&&w<=6&&/[g-z]/.test(type))fair(type);
  else if(w>=7&&'ZY:~=J?O^!>+&'.includes(type))special(type);
  else if('HSBRQ'.includes(type))structure(type,pick(['BAKERY','MARKET','BARBER','BOOKS','FLOWERS','COFFEE']));
 }
 const crowd=['kid','guest','guest','dog','medic','fire','balloon','wheelchair','kid','camera','icecream','bike','guest',story,story];
// Normalized [left, top, right, bottom] of the recognizable detail on each sprite.
// Keep the cab visible too on the yellow Millstadt variants, which share side art.
const rigCues = {
 'r-millstadt':   [.14,.11,.38,.46],
 'r-f550':       [.625,.40,.81,.55], // F550 badge just in front of the door
 'r-transit':    [.65,.46,.84,.62], // 3925
 'r-reserve':    [.59,.43,.78,.61], // 3926
 'r-braun':      [.19,.13,.46,.56],
 'r-green':      [.58,.37,.77,.58],
 'r-columbia':   [.17,.09,.46,.45],
 'r-dupo':       [.095,.075,.41,.57],
 'r-mascoutah':  [.11,.13,.39,.43],
 'r-monroe':     [.09,.18,.38,.45],
 'r-ofallon':    [.15,.12,.415,.45],
 'r-abbott':     [.22,.12,.47,.48],
 'r-medstar':    [.09,.10,.39,.49],
 'r-mehlville':  [.12,.05,.39,.41],
 'r-highland':   [.175,.15,.43,.52],
 'r-granite':    [.10,.12,.34,.57],
 'r-creve':      [.16,.13,.45,.42],
 'r-fenton':     [.12,.09,.38,.43],
 'r-collinsville':[.08,.10,.38,.47],
 'r-edwardsville':[.065,.14,.37,.40],
 'r-university': [.15,.18,.40,.46],
 'r-stcharles':  [.04,.14,.26,.605],
 'r-metrowest':  [.20,.06,.46,.45],
 'r-westcounty': [.145,.13,.445,.48],
 'r-gerald':     [.17,.09,.38,.51],
 'r-medic10':    [.34,.40,.52,.75], // 10 with thin red trim
 'r-childrens':  [.13,.03,.36,.54],
 'r-frontenac':  [.12,.065,.455,.32],
 'r-blackjack':  [.16,.10,.46,.41],
 'r-francois':   [.18,.13,.43,.51],
 'r-robertson':  [.12,.10,.40,.42],
 'r-troy':       [.12,.09,.36,.44],
 'r-alton':      [.125,.11,.38,.47],
 'r-christian':  [.21,.10,.46,.48],
 'r-cardinal':   [.13,.21,.43,.58],
 'r-medic9':     [.03,.36,.22,.59],
 'r-medic2':     [.34,.43,.53,.75],
 'sccad-medic':  [.49,.08,.77,.38],
 'sccad-ambubus':[.37,.29,.71,.53],
 'd-m3935':      [.62,.24,.84,.51],
 'd-m3925':      [.25,.53,.47,.71],
 'd-m3926':      [.26,.63,.45,.79],
 'd-f550':       [.039,.635,.22,.735],
 'd-ram':        [.039,.635,.22,.735],
 'd-mv':         [.039,.635,.22,.735],
 'd-durastar':   [.039,.635,.22,.735],
 'd-teslamedic': [.02,.62,.22,.77],
 'd-teslamd':    [.025,.605,.22,.75],
 'd-arch':       [.275,.46,.48,.74],
 'd-air':        [.33,.47,.56,.74],
 'd-training':   [.65,.28,.90,.57],
 'd-support':    [.40,.32,.67,.66]
};

 // Little incidents in the lanes. Local dice keep extra spectators from
 // moving any of the landmarks or vehicles on the spread.
 function bustle(x,y,kind,seed){
  const dice=rand(Math.imul(seed,11317)^Math.imul(kind+1,75311)^n),one=a=>a[Math.floor(dice()*a.length)];
  const hue=one(colors),trim=one([teal,red,blue,pinks]),brown='#a95931',cream='#ffdfa1',water='#78d4e5',snow='#fffff5';
  const visitor=one([story,story,'camera','wheelchair','guest','guest','kid','medic']);
  const guide=one([['fire','medic'],['guest','bike'],['camera','dog'],['fire','medic'],['dancer','band'],['clown','astronaut'],['snow','santa'],['umbrella','fire'],['band','dancer'],['fire','medic']][w]);
  const kid=snowy?'snow':one(['kid','kid','skater','icecream']);
  function actor(u,v,role,k=1,left=u>0){
   let s=(dice()*1e7)|0;
   // Match the direction bit in Folks so the dog looks at the sandwich.
   if(Boolean(Math.imul(s^0x3851,2654435761)&1024)!==left)s^=1024;
   who(u,v,k,role,s)
  }
  const dot=(u,v,r,f,s=ink,t=1.45)=>e(u,v,r,r,f,s,t);
  const rod=(points,f,d=4)=>{line(points,ink,d+2.6);line(points,f,d)};
  const glint=(u,v,k=1)=>at(u,v,k,()=>path('M0 -8L2 -2L7 0L2 2L0 8L-2 2L-7 0L-2 -2Z',snow,ink,1));
  const ray=(u,v,k=1)=>at(u,v,k,()=>path('M-9 1L-15 -4M-5 -5L-8 -13M1 -6L4 -12',null,night?gold:ink,2));
  const splash=(u,v,k=1)=>at(u,v,k,()=>{
   path('M-49 -4Q-44 -11 -20 -8Q-6 -17 9 -9Q28 -14 28 -8Q57 -9 45 -1Q26 5 4 2Q-24 9 -29 3Q-56 4 -49 -4Z',snowy?'#c8edf4':water,blue,1.5);
   path('M-33 -3H-18M12 0H29M27 -5H34',null,snow,2)
  });
  const ball=(u,v,k=1)=>at(u,v,k,()=>{
   dot(0,0,18,chalk);path('M-18 0Q-16 -15 0 -18Q-8 -7 1 0Q-8 -3 -18 0',hue,ink,1.2);
   path('M1 0Q5 -9 16 -8Q19 -2 17 6Q9 -1 1 0M1 0Q5 13 -1 18Q-10 17 -14 11Q-5 10 1 0',red,ink,1);
   dot(1,0,3,gold);e(-8,-9,4,2,snow,null)
  });
  function cart(u,v,k,col){
   at(u,v,k,()=>{
    sh(2,-2,42,5);
    for(const a of [-24,24]){dot(a,-9,9,ink);dot(a,-9,5,chalk);dot(a,-9,2,trim)}
    b(-39,-30,78,17,col,ink,2,5);b(-41,-32,82,6,cream,ink,1.5,3);
    for(let a=-29;a<=29;a+=14)dot(a,-20,2.7,night?gold:chalk)
   })
  }
  function pennant(u,v,k=1){
   at(u,v,k,()=>{rod([0,0,0,-50],cream,2.6);path('M1 -51Q-12 -57 -26 -48L-20 -42L-25 -36Q-13 -42 1 -35Z',hue);dot(-11,-45,4,gold)})
  }
  at(x,y,.91+dice()*.11,()=>{
   if(dice()<.5)c.scale(-1,1);
   if(night||rain||snowy){
    if(night){e(0,-26,76,45,'#ffc14b1c',null);glint(-59,-68,.8);glint(46,-58,.65)}
    else if(rain)splash(one([-28,23]),1,.86);
    else for(let j=0;j<5;j++)e(j*28-54,dice()*9-4,14,4,snow,'#9ec9d6',1)
   }
   switch(kind){
    case 0: // A picnic thief
     actor(-52,-9,'chef');actor(-20,2,kid);actor(44,-5,'dog',1.28,true);
     at(22,-25,.9,()=>{c.rotate(-.28);b(-19,-6,38,14,cream,ink,1.7,7);rod([-21,0,21,0],brown,6);path('M-15 1L-10 -2L-4 1L1 -2L7 1L13 -1',null,gold,2)});
     ray(-25,-63);path('M53 -39L64 -44M56 -35L72 -37',null,ink,1.5);actor(4,6,'duck',.85,false);break;
    case 1: // Washing day, one sock short
     for(let u of [-55,55])rod([u,-2,u,-75],cream,4);
     path('M-55 -72Q0 -53 55 -72',null,ink,2);
     for(let i=-2;i<=2;i++)at(i*19,-62-i*i*1.3,.95,()=>{
      c.rotate(i*-.09);
      if(i%2)path('M-5 0H6V15L11 18Q16 27 1 25L-4 21Z',i>0?chalk:gold);
      else path('M-5 0H4L12 6L8 13L6 10V24H-7V10L-10 13L-14 7Z',i?hue:trim);
      line([-2,-3,-1,4],brown,3.5)
     });
     actor(-55,3,visitor,.87);actor(-13,-1,'cat');actor(37,4,'dog',1.13,true);
     path('M23 -19L26 -13L15 -3L2 -4Q-5 -11 9 -10Z',gold);break;
    case 2: // The bubble chase
     actor(-52,-1,snowy?'snow':'kid',1.1);actor(52,2,'dancer',.96);actor(16,2,'dog');
     line([-38,-29,-29,-47],ink,2);dot(-28,-48,6,null,teal,2.6);
     for(let i=0;i<11;i++){
      const u=i*7-20,v=-38-dice()*45,d=3+dice()*8;
      dot(u,v,d,'#bef8ff99',blue,1.2);e(u-d*.32,v-d*.4,d*.38,1.55,snow,null);dot(u+d*.43,v+d*.44,1.4,pinks,null)
     }
     b(-32,-13,12,13,hue,ink,1.4,3);glint(5,-70);break;
    case 3: // Crossing guard and the very slow parade
     for(let j=-2;j<=2;j++)line([j*20-9,-13,j*20+4,-13,j*20+12,2,j*20-1,2],null,0,'#fffae0c0');
     actor(-55,-9,guide,.94);rod([-39,-28,-39,-70],chalk,2.3);
     line([-39,-87,-22,-70,-39,-53,-56,-70],ink,2,gold);actor(-39,-63,'duck',.6,false);
     for(let j=0;j<4;j++)actor(-25+j*28,j%2?2:-8,'duck',.76+j*.12,false);
     actor(27,-26,visitor,.84);break;
    case 4: // A dog tests the hose
     splash(24,0,1.15);actor(42,-7,rain?'umbrella':kid,.91);actor(-32,-2,'hose',1.04);
     actor(23,5,'dog',1.12,true);
     for(let i=0;i<7;i++)e(6+dice()*38,-25-dice()*20,2,3,water,blue,1);
     for(let j=0;j<3;j++)e(-51,-4-j*3,20,5,null,gold,2);break;
    case 5: // Pups on wheels
     actor(-61,-3,'skater');actor(42,-35,'bike',.88);actor(-26,-22,guide,.91);
     for(let j=0;j<2;j++)at(j*55-14,3-j*6,.97,()=>{
      actor(0,-10,j?'cat':'dog',1.03,false);
      for(let a of [-12,12])dot(a,-4,4,ink);
      path('M-24 -12Q-17 -9 -6 -10L17 -10L26 -14Q26 -4 15 -5H-17Z',j?trim:gold);
      line([-32,-8,-24,-8],ink,1.4)
     });break;
    case 6: // The neighborhood pet of honor
     actor(-58,2,snowy?'santa':'band',.96);actor(59,0,visitor,.87);
     b(-28,-70,56,45,trim,ink,2,10);
     for(let j=-2;j<=2;j++)dot(j*13,-72-Math.cos(j)*7,6,j%2?hue:gold);
     b(-35,-43,70,13,red,ink,2,6);actor(0,-37,one(['dog','cat','duck']),1.04);
     path('M-16 -66L-18 -81L-8 -74L0 -86L9 -74L17 -81L15 -66Z',gold);dot(0,-73,3,red);
     cart(0,2,1,hue);glint(29,-76);break;
    case 7: // A leaping fish
     splash(-4,-3);actor(-52,-3,'camera');actor(54,0,visitor,.91);
     path('M-24 -13Q-40 -53 -13 -66M12 -59Q39 -49 25 -12',null,water,3);
     at(0,-55,1,()=>{
      c.rotate(-.53);
      path('M-15 0L-31 -10L-28 1L-31 11L-15 4Q5 18 22 0Q5 -15 -15 0Z','#fa8a39');
      path('M-8 -4L-7 -14L5 -8M0 0L-7 6L-10 0',gold);dot(10,-2,3,ink)
     });
     for(let i=0;i<6;i++)dot(33*dice()-15,-7-dice()*24,2.5,water,blue,1);
     actor(8,5,'cat',1.04);ray(-33,-54,.9);break;
    case 8: // The wobbly wedding cake
     actor(-55,-4,'chef');actor(48,1,kid,1.14);cart(-5,3,.94,hue);
     at(-4,-26,1,()=>{
      c.rotate(.11);
      for(let i=0;i<3;i++){
       const a=27-i*6;b(-a,-18,a*2,18,i%2?cream:pinks,ink,2,4);
       for(let j=-a+4;j<a;j+=8)e(j,-16,4.8,5,chalk,ink,1);
       c.translate(2,-17);c.rotate(.12)
      }
      actor(0,0,'duck',.8)
     });
     ray(30,-76,.8);actor(-43,5,'cat',.8);break;
    case 9: // A gust whisks away three hats
     actor(-58,-4,guide,.86);actor(-17,-1,'dancer',.92);actor(44,2,kid);
     path('M-41 -56C-3 -93 10 -42 44 -68Q57 -81 45 -84Q33 -83 41 -76',null,chalk,2.8);
     for(let j=-1;j<=1;j++)at(j*39+6,j===0?-82:-56,.92,()=>{
      c.rotate(j*.64+.2);
      e(0,0,17,5,cream);b(-11,-13,22,13,j?trim:gold,ink,1.6,5);line([-10,-4,10,-4],ink,3)
     });
     actor(9,4,'dog');break;
    case 10: // A spill at the farm stand
     actor(-47,-12,visitor,.93);actor(-12,-20,'chef',.94);actor(54,-3,kid,1.08);
     for(let j=0;j<2;j++)at(j*46-44,-2,1,()=>{
      c.rotate(j?.33:0);b(-22,-27,44,27,cream);
      for(let i=0;i<7;i++){const u=i*6-18,v=-26-(i%2)*5;dot(u,v,6,j?red:'#95ca41');line([u,v-5,u+3,v-10],ink,1.3)}
      for(let v of [-22,-11])b(-24,v,48,9,'#cd7d44',ink,1.5)
     });
     for(let j=0;j<6;j++)dot(20+j*9,dice()*9-3,5,j%2?red:gold);actor(-4,7,'duck');break;
    case 11: // The neighborhood express
     actor(-48,-10,snowy?'snow':'kid',1.1);actor(2,-13,'dog',1.17);actor(39,-13,'cat',.94);
     rod([-60,-8,62,-8],brown,3);
     for(let i=-1;i<=1;i++)cart(i*51,3,.59,i?hue:teal);
     b(52,-39,24,26,red,ink,2,4);b(57,-60,13,25,ink);b(53,-62,22,9,gold,ink,2,3);
     for(let i=0;i<5;i++)dot(59-i*11,-74-Math.sin(i)*8,4+i,night?cream:snow);
     pennant(-73,-12,.61);break;
    case 12: // Cardboard spacewalk
     actor(-57,2,one(['astronaut','camera','kid']),.92);actor(58,-3,'astronaut',.96);
     for(let i of [-1,1])at(i*19,i*4,i===1?1.05:.86,()=>{
      rod([-10,-16,-10,-5,-15,-5],ink,5);rod([10,-16,10,-5,15,-5],ink,5);
      rod([i*13,-32,i*23,-25,i*29,-41],cream,5);dot(i*29,-42,5,hue);
      b(-14,-40,28,27,cream,ink,1.8,3);b(-17,-63,34,25,i===1?hue:trim,ink,2,4);
      for(let u of [-7,7]){dot(u,-53,5,chalk);dot(u+1,-52,2,ink)}
      line([-5,-44,6,-44],ink,2);line([0,-63,i*6,-75],ink,1.8);dot(i*6,-75,4,red);
      b(-10,-33,21,8,teal);dot(-6,-29,2,gold);dot(4,-29,2,red)
     });break;
    case 13: // Marching band with a feathered drummer
     actor(-49,-8,'band',.96);actor(52,0,'band',1);actor(-10,-31,'dancer',1.01);
     b(-26,-35,52,31,hue,ink,2,5);e(0,-35,26,8,chalk);e(0,-5,26,5,gold);
     for(let i=-2;i<2;i++)line([i*12,-29,i*12+6,-10,i*12+12,-29],chalk,2);
     actor(8,-35,'duck');rod([-26,-50,-14,-36],cream,2);dot(-26,-50,4,red);
     actor(22,6,'dog',.97);break;
    case 14: // Tallest block tower on the block
     actor(-53,-3,kid,1.21);actor(53,-6,visitor);actor(-30,-24,'cat');
     for(let j=0;j<5;j++)at(Math.sin(j)*5,-1-j*16,1,()=>{
      c.rotate(j===4?.32:j*.035);
      b(-18,-16,36,16,[trim,gold,hue,cream,red][j],ink,1.7,2);
      for(let i of [-10,10])b(i-3,-13,7,7,chalk,ink,1.2,1)
     });
     actor(8,-79,'duck',.84);ray(31,-58,.78);ball(23,-6,.62);break;
    case 15: // A cat sprouts in the flower garden
     actor(-68,-1,guide,.93);actor(65,-5,visitor,.98);
     for(let i=-1;i<=1;i++)at(i*35,Math.cos(i*2)*6,.9,()=>{
      if(i===0)actor(0,-16,'cat',1.13);
      else for(let j=-1;j<=1;j++){
       const u=j*13,v=-52-Math.cos(j*2)*9;
       line([0,-11,u,v],ink,3);line([0,-24,u,v],teal,2);
       for(let a=0;a<6;a++)dot(u+Math.sin(a*1.05)*6,v+Math.cos(a*1.05)*6,4,snowy?snow:j?hue:gold,ink,1);
       dot(u,v,4,brown)
      }
      line([-15,-18,15,-18,11,0,-11,0],ink,1.8,'#d57e47');b(-17,-22,34,7,cream,ink,1.7,2)
     });break;
    case 16: // The neighborhood tug-of-war
     actor(-53,-15,visitor);actor(47,-16,guide,.92);
     actor(-12,-9,'dancer',1.02);
     actor(-59,3,'dog',1.16);actor(59,3,'dog',1.16);
     rod([-41,-14,1,-10,40,-14],cream,3);path('M0 -11L-10 -19L-9 -4L9 -17L10 -4Z',red);
     ray(-32,-26,.8);ray(34,-26,.7);break;
    case 17: // An ambitious ice cream order
     actor(-53,-2,'icecream',1.14);actor(53,-5,'chef',1.08);
     rod([-26,-23,28,-23],cream,3);b(-8,-16,16,15,water,ink,2,3);
     path('M-28 -37Q0 12 28 -37Z',water);e(0,-36,29,6,chalk);
     for(let j=0;j<5;j++){
      const u=Math.sin(j*.62)*13,v=-37-j*11;
      dot(u,v,11,[pinks,cream,teal,hue,chalk][j]);line([u-6,v-5,u-3,v-6],snow,2)
     }
     dot(5,-92,5,red);path('M5 -96Q2 -102 10 -102',null,ink,1.5);
     e(-25,1,17,4,pinks);dot(-26,-3,9,pinks);actor(31,6,'dog',1);break;
    case 18: // Pet portraits, while you wait
     actor(-57,1,'camera');actor(-24,-10,guide,.96);
     rod([-7,-2,13,-75,37,-2],brown,4);
     b(-8,-68,45,47,cream);b(-5,-65,39,41,chalk,trim,2);
     actor(15,-31,one(['dog','cat','duck']),.81);line([-1,-28,11,-28],trim,1.3);
     actor(58,4,'dog',1.1,true);e(-23,-18,14,8,cream);
     for(let j=-1;j<=1;j++)dot(-23+j*7,-18+Math.cos(j*2)*3,3,j?red:blue);break;
    case 19: // Pinwheel parade
     actor(-64,0,kid,1.17);actor(65,-2,guide,.93);
     for(let i=-1;i<=1;i++){
      const u=i*29,v=-58-Math.cos(i*2)*23;
      rod([i*16,-20,u,v],cream,2);
      at(u,v,1,()=>{
       c.rotate(i*.6+dice());
       for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);path('M0 0L0 -21L14 -8Z',j%2?trim:hue);path('M0 0L14 -8L7 1Z',chalk,ink,1.1)
       }
       dot(0,0,4,gold)
      })
     }
     cart(0,2,.92,teal);actor(24,8,'duck');break;
    case 20: // Three exceptionally well-balanced ducks
     actor(-58,-5,one(['juggle','clown','camera']),.92);actor(52,-2,visitor);
     for(let i=-1;i<=1;i++){
      const k=i?.77:1.16;sh(i*33,3,16,3);ball(i*33,-16*k,k);actor(i*33,-33*k,'duck',1.13,i===1)
     }
     actor(0,-59,'duck',.82,true);ray(18,-80,.7);break;
    case 21: // A hopscotch tournament
     actor(-56,-24,kid,1.08);actor(50,-22,visitor,.92);actor(-56,3,'dog');
     for(let j=0;j<6;j++)for(let i=-(j%2);i<=j%2;i+=2){
      const u=i*12+j*6-16,v=1-j*10;
      line([u-11,v,u+11,v,u+16,v-10,u-6,v-10],chalk,2,[teal,pinks,blue,gold,red,hue][j]);
      dot(u+2,v-5,2.3,chalk,null)
     }
     actor(-7,-13,'skater',1.12);actor(38,5,'duck');break;
    case 22: // A gust gets into the mailbox
     actor(-55,-5,'bike',.92);actor(-9,1,guide,.91);actor(59,2,'dog',1.09,true);
     rod([33,-4,33,-55],brown,6);
     b(13,-60,43,27,blue,ink,2,8);b(11,-60,20,27,ink,ink,2,8);
     rod([41,-45,41,-71,51,-71],red,4);
     for(let j=0;j<5;j++)at(20-j*14,-49-Math.sin(j*.85)*33,.86,()=>{
      c.rotate(j*.73);b(-11,-6,22,13,chalk,ink,1.5);line([-10,-5,0,2,10,-5],blue,1.4);dot(0,2,2,red)
     });break;
    case 23: // Cat rescue at the park
     rod([27,-1,23,-57,42,-74],brown,8);rod([23,-31,1,-58],brown,5);
     shrub(4,-55,.51);shrub(46,-60,.64);shrub(26,-73,.61);
     for(let u of [-47,-29])rod([u,0,u+36,-68],gold,3);
     for(let j=1;j<=6;j++)rod([-47+j*5,-9*j,-29+j*5,-9*j],cream,2.5);
     actor(-57,-2,'fire',.98);actor(55,1,visitor,.94);
     actor(9,-56,'cat',1.1,true);actor(6,4,'dog');ray(-11,-77,.81);break;
   }
  })
 }

 // The same blocks of color turn up on the midway, in the park, and on Main Street.
 // Each silhouette has a second read up close: a giant cone, kettle lid, pennant…
 function disguise(x,y,family,seed){
  const dice=rand(Math.imul(seed^0x7a13,2654435761)),kind=Math.floor(dice()*8),alt=dice()<.5;
  const milk='#fffdf3',silver='#b5c6ce',glass='#254562',black='#242632',navy='#132955',
    lemon='#ffed26',tomato='#d6162a',sky='#93d8ea',copper='#ba7247';
  const [top,body,ribbon,piping]=({
   yellow:['#383849',lemon,black,milk],
   red:[alt?'#ae0d24':tomato,alt?'#b8081d':'#d62030',milk,'#ffda80'],
   white:[milk,milk,alt?navy:'#126dc2',alt?gold:sky],
   dark:[alt?'#1c3362':'#373748',alt?navy:'#252635',alt?'#091936':'#151828',alt?milk:gold],
   air:[milk,alt?navy:milk,alt?milk:tomato,alt?sky:navy]
  })[family];
  const accent=family==='yellow'?lemon:family==='air'&&alt?navy:ribbon===milk?milk:body===milk?ribbon:gold;
  const dot=(u,v,d,f,s=ink,q=1.4)=>e(u,v,d,d,f,s,q);
  const rod=(p,f,d=3)=>{line(p,ink,d+2.6);line(p,f,d)};
  const guest=(u,v,k,t)=>who(u,v,k,t,(dice()*1e7)|0);
  const rim=(u,v,d)=>{dot(u,v,d,black);dot(u,v,d*.66,silver);dot(u,v,d*.4,milk);dot(u,v,d*.17,ink)};
  function panel(u,v,a,h){
   at(u,v,1,()=>{
    b(0,0,a,h,body,ink,1.9,3);
    line([1,1,a-1,1,a-1,h*.44,a*.29,h*.44,a*.13,h*.15,1,h*.15],null,0,top);
    const p=[0,h*.17,a*.14,h*.17,a*.27,h*.44,a,h*.44];
    line(p,piping,h*.26);line(p,ribbon,h*.16);
    if(family==='yellow')line([a*.29,h*.68,a-2,h*.68],lemon,h*.32);
    line([3,h-3,a-3,h-3],'#11192b42',3);
    b(0,0,a,h,null,ink,1.7,3);
    for(let z of [4,a-4])dot(z,h-5,1.5,silver,ink,1)
   })
  }
  function canopy(u,v,k){
   at(u,v,k,()=>{
    for(let j=-4;j<4;j++){
     const f=j%2?top:accent;
     line([j*12,-19,j*15,0,j*15+15,0,j*12+12,-19],ink,1.3,f);
     b(j*15,0,15,10,f,ink,1.4,[0,0,6,6])
    }
    b(-50,-21,100,4,body,ink,1.4,2)
   })
  }
  function pennant(u,v){
   rod([u,v,u,v-47],silver,2);
   line([u+1,v-46,u+25,v-38,u+1,v-30],ink,1.5,body);
   line([u+4,v-43,u+4,v-33],ribbon,3)
  }
  function creamCone(u,v,k){
   at(u,v,k,()=>{
    path('M-11 -22H11L1 0Z','#f4b759');
    line([-6,-17,4,-10,0,-6,-3,-11,6,-17],copper,1.6);
    dot(-6,-22,8,alt?'#8eddb2':'#ff9b9a');dot(6,-22,8,alt?'#f799aa':'#9e663c');
    dot(0,-32,9,milk);dot(1,-41,3.6,tomato);line([-4,-34,-1,-37],gold,1.5)
   })
  }
  function fruit(u,v,k){
   at(u,v,k,()=>{
    e(0,0,13,9,lemon);line([-7,-3,-2,-5,3,-5],milk,2);
    path('M4 -8Q10 -17 17 -13Q12 -5 4 -8Z',teal,ink,1.4)
   })
  }
  function drink(u,v){
   line([u-5,v-13,u+6,v-13,u+4,v,u-4,v],ink,1.4,lemon);
   line([u,v-9,u+2,v-19,u+6,v-21],tomato,1.6);e(u-3,v-13,3,4,milk,ink,1)
  }
  at(x,y,1,()=>{
   if(dice()<.5)c.scale(-1,1);
   sh(0,0,60,6);
   switch(kind){
    case 0: // The fresh-squeezed lemonade trailer
     rod([-65,-13,-54,-13,-52,-6],silver,3);
     path('M-53 -13V-41Q-53 -66 -30 -66H34Q51 -66 51 -47V-13Z',top);
     if(family==='yellow')path('M-52 -40L-31 -32H-53Z',lemon,null);
     b(-9,-58,51,29,glass,ink,2,5);
     for(let u of [-4,33])line([u,-55,u+5,-49],sky,2);
     guest(17,-22,.51,'chef');panel(-53,-34,104,23);
     canopy(16,-58,.5);drink(2,-34);drink(33,-34);b(-13,-35,58,5,milk,ink,1.5,2);
     fruit(-32,-48,1);fruit(-29,-65,1.19);
     rim(-18,-10,10);rim(6,-10,10);b(49,-23,6,8,red,ink,1.4,2);break;
    case 1: // The ice cream van has a curved cab and a scoop on its roof.
     path('M-61 -12V-37Q-61 -54 -43 -55H19Q34 -55 43 -35L58 -30Q65 -27 63 -13Z',top);
     b(-51,-48,52,21,glass,ink,1.6,4);
     for(let i=0;i<3;i++)creamCone(i*15-40,-27,.41);
     path('M9 -33V-48H21Q30 -48 36 -33Z',glass);
     line([18,-44,13,-39,13,-36],sky,2.4);
     panel(-61,-30,124,19);b(-54,-31,61,4,silver,ink,1.4,2);
     line([6,-49,6,-15,30,-15,36,-31],ink,1.3);b(11,-29,7,3,ink);
     b(55,-26,8,7,gold,ink,1.2,2);b(47,-16,19,5,silver,ink,1.4,2);
     rim(-36,-11,11);rim(37,-11,11);
     at(-24,-54,.93,()=>{c.rotate(-.27);creamCone(0,0,1)});
     b(-37,-58,27,5,accent,ink,1.5,2);break;
    case 2: // Covered picnic table, with one uninvited guest
     for(let u of [-41,41]){
      rod([u,-2,u,-62],silver,3);rod([u-8,-1,u+6,-26],black,4);rod([u+8,-1,u-6,-26],black,4)
     }
     guest(-18,-16,.77,alt?'kid':'snow');guest(23,-16,.78,'kid');
     panel(-54,-31,108,22);b(-57,-33,114,5,top,ink,1.7,2);
     drink(-38,-33);drink(36,-33);
     e(5,-36,14,4,milk);e(5,-39,11,5,'#df9945');line([-1,-40,1,-36,6,-41,8,-37],copper,1.4);
     canopy(0,-66,1);guest(-30,4,.86,alt?'cat':'dog');break;
    case 3: // A scale model of the village water tower rides in the parade.
     for(let u of [-40,40])rim(u,-9,9);
     for(let s of [-1,1]){
      rod([s*19,-30,s*14,-66],silver,3);line([s*19,-32,-s*15,-63],ink,2)
     }
     path('M-23 -79Q-11 -101 16 -88Q23 -85 23 -79V-62Q3 -49 -23 -62Z',body);
     e(0,-79,23,4,top);b(-24,-67,48,6,ribbon,piping,1.4,2);dot(0,-92,2.6,tomato);
     guest(-41,-24,.72,'band');guest(41,-21,.82,'dancer');
     panel(-59,-29,118,19);
     for(let i=-3;i<=3;i++)dot(i*16,-28,4.5,i%2?accent:top);
     guest(1,-28,.74,'duck');break;
    case 4: // Lawn chairs, a fan's pennant and a picnic cooler
     for(let i of [-1,1])at(i*34,0,1,()=>{
      c.rotate(i*.075);
      rod([-19,-1,17,-25],silver,3);rod([19,-1,-17,-25],silver,3);
      rod([-19,-25,-22,-57,22,-57,19,-25],silver,3);
      panel(-20,-56,40,28);b(-23,-27,46,7,top,ink,1.7,2);
      for(let u of [-17,17])line([u,-53,u,-32],accent,2)
     });
     pennant(-50,-30);guest(36,-25,.9,alt?'cat':'dog');
     panel(-24,-27,48,27);b(-26,-31,52,7,top,ink,2,2);
     rod([-10,-16,-10,-11,10,-11,10,-16],silver,2);drink(-12,-31);break;
    case 5: // Barbecue smoker, complete with a rack of corn
     rod([-59,-12,52,-12],silver,5);
     for(let i of [-1,1]){rod([i*25,-13,i*25,-34],black,5);rim(i*33,-9,9)}
     b(-43,-74,12,46,black,ink,1.7,3);b(-47,-77,20,6,silver,ink,1.5,2);
     for(let j=0;j<3;j++)e(-39-j*8,-82-j*3,5+j*2,4+j,'#fffaeee0',ink,1);
     path('M-43 -34Q-43 -59 -24 -59H20Q40 -59 40 -34Z',top);
     panel(-41,-40,81,20);line([-42,-41,41,-41],silver,2.7);
     rod([-8,-51,-8,-55,8,-55,8,-51],silver,2);dot(-22,-49,5,milk);line([-22,-49,-19,-51],red,1.4);
     b(37,-33,28,5,body,ink,1.6,2);
     for(let u of [46,58]){e(u,-39,5,9,gold);line([u-3,-42,u+3,-42,u-3,-39,u+2,-39],copper,1.2)}
     break;
    case 6: // The bike helmet fitting booth
     for(let u of [-48,48]){rod([u,-2,u,-68],silver,3);b(u-7,-5,14,5,black,ink,1.5,2)}
     b(-46,-68,92,41,top);b(-43,-59,86,34,glass);
     guest(0,-15,.76,'guest');
     for(let j of [-2,-1,1,2])at(j*21,-30,.89,()=>{
      const f=j%2?body:accent;
      path('M-11 0Q-10 -15 0 -15Q12 -15 12 -2L4 -6H-1L-4 1Z',f,ink,1.9);
      line([-6,-3,0,1,7,-4],silver,1.9);line([-5,-10,1,-11],ink,1.6)
     });
     panel(-52,-29,104,27);b(-55,-32,110,6,milk,ink,1.7,2);
     canopy(0,-64,.95);break;
    case 7: // A little biplane ride, complete with a four-legged pilot
     for(let i of [-1,1]){rod([i*12,-29,i*31,-7],silver,4);rim(i*31,-7,7)}
     path('M-57 -37Q-72 -74 -52 -68L-35 -50H38Q50 -49 50 -29Q38 -16 -4 -23L-49 -32Z',body);
     path('M-57 -37L-48 -33L-49 -52L-56 -62L-62 -61Z',top);
     line([-56,-40,2,-35,15,-38,43,-38],piping,9);
     line([-56,-40,2,-35,15,-38,43,-38],ribbon,6);
     b(34,-52,14,29,top,ink,1.9,4);
     e(55,-37,4,30,black);dot(53,-37,7,silver);dot(55,-37,3,gold);
     guest(-6,-46,.85,alt?'dog':'cat');
     for(let u of [-23,20])rod([u,-38,u-3,-73],silver,3);
     b(-38,-78,75,8,top,ink,1.9,4);b(-33,-35,66,8,body,ink,1.9,4);
     line([-28,-32,29,-32],ribbon,2.2);break
   }
  })
 }

 const jobs=[],trucks=[];let oi=0,pc=0;
 const queue=(x,y,draw)=>jobs.push({x,y,draw});
 set();skyline();if(w>=1&&w<=3)townGround();streets();if(w>=7)weather();branches();welcome();
 // The hand-set lots describe the neighborhoods. Their edges are shared:
 // vehicles and people congregate by a sidewalk, stall, or bit of shade.
 cells.forEach((row,j)=>[...row].forEach((type,i)=>{
  if(type==='_')return;
  const slot=j*8+i,wide=type==='S',original='abcdef*'.includes(type),hasRig=original||level.extras.includes(slot);
  const seed=(n*24847+slot*57571)^Math.imul(n+slot+5,710741);
  random=rand(seed);random();random();
  const cx=170+i*340,cy=345+j*234,sign=random()<.5?-1:1;
  const x=Math.round(cx+(wide?170:0)+(hasRig?-sign*r(35,81):r(-43,43)));
  const y=Math.round(cy+(hasRig?r(-56,4):r(-48,50)));
  const k=r(.82,1.05);
  if(!original&&'SBQMINAK'.includes(type)){
   const a=wide?328:145;
   b(x-a,y-96,a*2,141,wide?dark:stone,'#52423c36',1.8,19)
  }
  if(hasRig){
   const index=level.hides.indexOf(slot),correct=index>=0,id=correct?wanted[index]:others[oi++],im=images[id];
   const cover=correct?level.marks[index]:pick('abcdef');
   let width=2*Math.round((133-1.6*w+r(-6,6))/2);
   if(Atlas.family(id)==='air'||id==='sccad-ambubus')width=160;
   const height=Math.round(width*im.height/im.width);
   // Keep another vehicle's foreground out of the identifying patch. The
   // candidate nearest the composition's preferred spot wins, every visit.
   let ax,ay,px=cx+sign*r(26,109),py=cy+r(-76,81),best=Infinity;
   for(let a=0;a<52;a++){
    const xx=Math.round(Math.max(width/2+6,Math.min(W-width/2-6,a?cx+r(-103,103):px)));
    const yy=Math.round(Math.min(H-20,a?cy+r(-80,88):py));
    const dist=Math.hypot(xx-px,yy-py);
    if(dist>=best||trucks.some(t=>Math.abs(t.anchorX-xx)<(t.width+width)/2+115&&Math.abs(t.anchorY-yy)<Math.max(t.height,height)+123))continue;
    ax=xx;ay=yy;best=dist;if(!dist)break
   }
   if(ax==null){ax=cx;ay=cy}
   trucks.push({slot,id,im,correct,cover,x:ax-width/2,y:ay-height,width,height,anchorX:ax,anchorY:ay,cue:rigCues[id],seed});
  }
  const s=Math.floor(random()*1e7);
  // A search vehicle has exactly the same surroundings as a comparison rig.
  // Avoid the old giveaway of a gray box and two painted parking lines.
  const prop=original?pick(['G','T','K','P','E','P','V','D','I','X','M','C','T','P','E','G']):type;
  queue(x,y,()=>{random=rand(s);at(0,0,k*(original?.88:1),()=>extraEvent(prop))});
  const base=y+r(28,93),m=Math.floor(r(4,8))+Math.floor(w/4);
  for(let h=0;h<m;h++){
   const kind=h===0&&i%3===0?story:pick(crowd),s=Math.floor(r(1,1e6)),dx=r(-162,162)+(wide?r(-125,125):0),u=r(.67,1.02);
   queue(x+dx,base+r(-29,37),()=>who(0,0,u,kind,s));
  }
  if((i*7+j+n)%2===0)queue(x-129,y+49,()=>curbProp(0,0,(i+3*j+n)%4));
  if(random()<.64){const side=pick([-1,1]);queue(x+side*(wide?290:137),y+22,()=>shrub(0,0,.95))}
  if(random()<.29)queue(x+129,y+41,()=>{b(-3,-128,6,128,ink);b(-12,-151,24,26,night?gold:chalk,ink,2,5);b(-16,-154,32,6,ink);e(0,-160,5,6,ink)});
  // Repeat the target palettes in ordinary objects. The same treatment
  // surrounds bystanders, comparison vehicles and search vehicles alike.
  const noise=rand(seed^0xa5b9);
  if(noise()<.71){
   const family=Atlas.family(wanted[Math.floor(noise()*wanted.length)]);
   const u=cx+(noise()-.5)*264,v=cy+(noise()-.5)*205;
   queue(u,v,()=>disguise(0,0,family,seed));
  }
  // Small overlapping scenes break up the rows and the open road verges.
  const add=(u,v,z)=>{
   const kind=Math.floor(random()*24),key=seed+z*719;
   queue(u,v,()=>bustle(0,0,kind,key));
  };
  add(cx+r(-138,125),Math.min(H-8,cy+r(43,141)),1);
  if((slot+n)%3!==0)add(cx+r(-165,155),cy+r(-115,-23),2);
  if(random()<.55){
   const model=pick(extra),color=pick(['#fff523','#f8e52c','#eee6c9','#f1463e',chalk,'#52b9df']);
   const a=r(127,184),h=images[model].height*a/images[model].width,motors=random()<.59;
   queue(cx+r(-127,145),cy+r(-90,111),()=>{
    if(motors){sh(0,-4,a*.48,7);c.drawImage(images[model],-a/2,-h,a,h)}
    else car(0,0,.72,color)
   })
  }
 }));

 neighborhoodSigns();
 jobs.sort((a,b)=>a.y-b.y);for(const j of jobs)at(j.x,j.y,1,j.draw);
 if(night||rain){b(0,0,W,H,night?'#15214632':'#3345611a',null)}
 if(night)for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  if(!'BHMNK!O^>'.includes(cells[j][i]))continue;
  const x=i*340+170,y=345+j*234;
  for(let k=0;k<7;k++){const a=x-100+k*33,b=y+25+17*Math.sin(k+.7);e(a,b,10,4,'#ffae4963',null);e(a,b,4,2,'#fff395',null)}
 }
 if(snowy||rain)for(let i=0;i<980;i++){const x=r(0,W),y=r(0,H);if(snowy)e(x,y,2,2,'#fff9',null);else line([x,y,x-6,y+12],'#eefbff94',1.6)}
 // Print grain is fixed to the page as the reader moves the magnifying glass.
 const tile=make(140,140),tc=tile.getContext('2d'),grain=tc.createImageData(140,140);
 for(let j=0;j<grain.data.length;j+=4){let a=random()<.5?255:0;grain.data.set([a,a,a,Math.floor(random()*14)],j)}
 tc.putImageData(grain,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);
 // Occlusion is built from two movable pieces of scenery. A stall can
 // hide the cab, for example, with the crowd in front hiding the wheels.
 // Fit them to the silhouette, leaving this model's own ID cue legible.
 const part=make(464,450),low=make(560,384),silhouette=make(180,150);
 const panel=canvas=>canvas.getContext('2d',{willReadFrequently:true});
 const sidePaint=panel(part),bottomPaint=panel(low),body=panel(silhouette);
 function clear(ctx,x,y){
  c=ctx;c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.scale(2,2);c.translate(x,y);set()
 }
 function foliage(){
  shrub(-32,1,.89);shrub(5,-4,1.28);shrub(35,1,.79);
  if(!snowy)flowers(-7,-11,.87);
 }
 function coverArt(t){
  const col=pick([red,teal,blue,gold,pinks,'#eee642','#ed6940']);
  switch(t.cover){
   case 'a':
    tree(0,0,r(.71,.94),snowy||w===3);foliage();who(-37,11,.83,pick(crowd));break;
   case 'b':
    for(let j=0;j<7;j++)who((j%4)*34-53+6*(j>>2),-18+Math.floor(j/4)*25+r(-5,5),r(.83,1.03),j===2?'balloon':pick(['fire','umbrella','guest','band','kid','medic','camera','chef']));
    break;
   case 'c':
    at(0,1,r(.66,.88),()=>{if(random()<.52)ticketBooth();else tent(pick(['POPCORN','ICE CREAM','PUP TREATS','TICKETS','TACOS','PIZZA','LEMONADE']),col,1)});
    if(random()<.5)who(35,12,.86,'kid');else shrub(-32,7,.71);
    break;
   case 'd':{
    if(random()<.36)car(0,0,r(.7,.93),col);
    else{
     const v=images[pick(extra.slice(0,15))],a=r(160,192);sh(0,-2,a*.46,8);
     c.drawImage(v,-a/2,-a*v.height/v.width,a,a*v.height/v.width)
    }
    who(-31,8,.92,pick(['fire','kid','medic','bike']));break
   }
   case 'e':
    shrub(-8,-20,1.17);foliage();who(28,6,.91,pick(['dog','kid','cat','guest']));
    if(random()<.67){b(-53,-17,102,17,'#af6641');flowers(-2,-19,.97)}
    break;
   case 'f':
    // A balloon seller, with a cart full of balloons and a queue.
    for(let j=0;j<8;j++){
     let x=-40+24*(j%4)+r(-4,4),y=-89+(j>>2)*27+r(-8,7);
     line([x,y,-5,-33],ink,1);e(x,y,16,20,pick(colors));e(x-6,y-7,3,6,'#fffd',null)
    }
    b(-55,-42,111,36,col,ink,2,5);b(-59,-43,119,7,chalk);
    for(const x of [-39,37]){e(x,-5,10,10,ink);e(x,-5,6,6,chalk)}
    who(40,9,.94,'balloon');who(-41,6,.97,'kid')
  }
 }
 function rail(a,h){
  const x=a*r(.34,.66);
  switch(Math.floor(r(0,7))){
   case 0:
    for(let j=-1;j<=1;j++)shrub(x+j*46,r(-4,1),r(.76,1.07));
    flowers(x,-18,.89);break;
   case 1:
    b(x-76,-33,152,11,'#b47a56');b(x-76,-15,152,9,'#ad6741');
    for(let j=-4;j<=4;j++)b(x+17*j-6,-48,12,48,chalk,ink,1.3,4);
    who(x-28,7,.88,'dog');break;
   case 2:
    for(const u of [x-39,x+29]){
     b(u-33,-33,66,33,'#a96448');b(u-36,-34,72,7,'#d39063');
     line([u-27,-7,u+27,-25,u-27,-25,u+27,-7],'#f3b56e',3);flowers(u,-40,.74)
    }
    break;
   case 3:
    for(let j=-2;j<=2;j++)who(x+j*28,r(-5,7),r(.68,.9),pick(['medic','kid','guest','fire','wheelchair','camera']));
    break;
   case 4:
    car(x,0,.68,pick([gold,teal,red,blue,'#f1f6e4','#d64230']));break;
   case 5:
    who(x-37,0,.9,pick(['bike','skater','band']));who(x+31,3,.96,'bike');who(x-5,5,.89,'dog');break;
   default:
    if(snowy){
     for(let j=-2;j<=2;j++){e(x+j*33,-7,29,30+r(-5,7),'#c4dbf4');e(x+j*33,-20,29,20,'#f8ffff',null)}
    }else{
     for(let i of [-57,55]){line([x+i,-41,x+i-9,0,x+i+11,0,x+i,-41],ink,4)}
     b(x-73,-43,146,26,chalk,ink,2,2);
     for(let j=-63;j<67;j+=20)line([x+j,-21,x+j+10,-39],'#f06c31',9);
    }
  }
 }
 // The target order mirrors the cards, independent of screen position.
 const order=t=>t.correct?level.hides.indexOf(t.slot):wanted.length;
 trucks.sort((a,b)=>order(a)-order(b));
 for(const t of trucks){
  random=rand(t.seed^0x6509);
  const {width:a,height:h,cue}=t;
  const dir=cue[0]+cue[2]<1?1:-1;
  const overY=h+Math.round(r(3,14)),edge=dir<0?0:a;
  clear(sidePaint,116,188);coverArt(t);
  const tall=sidePaint.getImageData(0,0,part.width,part.height).data;
  clear(bottomPaint,58,164);rail(a,h);
  const short=bottomPaint.getImageData(0,0,low.width,low.height).data;
  body.clearRect(0,0,a,h);body.drawImage(t.im,0,0,a,h);
  const raw=body.getImageData(0,0,a,h).data;
  const sample=[],opaque=[],mark=new Uint8Array(a*h);
  let total=0,core=0;
  for(let y=0;y<h;y++)for(let x=0;x<a;x++){
   const p=y*a+x;if(raw[p*4+3]<132)continue;
   opaque.push(p);total++;
   if((x+.5)/a>=cue[0]&&(x+.5)/a<=cue[2]&&(y+.5)/h>=cue[1]&&(y+.5)/h<=cue[3]){mark[p]=1;core++}
   if(!(x%3)&&!(y%3))sample.push(p)
  }
  // Work in source coordinates. Avoid transparent parts of the illustrated
  // vehicle and reject cover that reaches the number or distinctive stripe.
  const tallRows=Array.from({length:h},(_,y)=>(y+188-overY)*part.width*8+3);
  const lowRows=Array.from({length:h},(_,y)=>(y+164-h)*low.width*8+3);
  const floor=Math.max(.289*total,1040);
  const goal=Math.max(.298,.39-.011*w+r(-.014,.014),1100/total);
  const pref=r(.14,.4)*a;
  let best=Infinity,left=0,down=0;
  const step=3;
  const nx=1+Math.ceil((a*.86+63)/step),ny=1+Math.ceil((72+h*.30)/step);
  const side=new Uint8Array(nx*sample.length),bottom=new Uint8Array(ny*sample.length);
  for(let j=0;j<sample.length;j++){
   let p=sample[j],x=p%a,y=(p/a)|0;
   for(let i=0;i<nx;i++){
    const u=x+116-edge+dir*(i*step-63);
    if(u>=0&&u<232&&tall[tallRows[y]+8*u]>=88)side[i*sample.length+j]=1
   }
   for(let i=0;i<ny;i++){
    const v=i*step-Math.round(.30*h);
    if(short[lowRows[y]+8*(x+58-v*low.width)]>=88)bottom[i*sample.length+j]=1
   }
  }
  const guard=[];
  for(let p=0;p<mark.length;p++){
   if(mark[p])guard.push(p);
   else if(t.id==='r-f550'&&p%a>=a*.59&&p%a<=a*.73&&p/a<h*.17&&raw[p*4+3]>=132)guard.push(p)
  }
  // Check every protected pixel, including small numbers and roof lights,
  // even though the estimate of total cover uses a coarser sampling grid.
  const allowedX=[],allowedY=[];
  for(let i=0;i<nx;i++){
   const offset=116-edge+dir*(i*step-63);
   if(!guard.some(p=>{
    const u=p%a+offset;
    return u>=0&&u<232&&tall[tallRows[(p/a)|0]+8*u]>=44
   }))allowedX.push(i)
  }
  for(let j=0;j<ny;j++){
   const offset=58-(j*step-Math.round(.30*h))*low.width;
   if(!guard.some(p=>short[lowRows[(p/a)|0]+8*(p%a+offset)]>=44))allowedY.push(j)
  }
  for(const i of allowedX)for(const j of allowedY){
   let visible=0;
   for(let m=0,si=i*sample.length,bi=j*sample.length;m<sample.length;m++){
    if(!(side[m+si]|bottom[m+bi]))visible++
   }
   const inward=i*step-63,dy=j*step-Math.round(.30*h);
   const cost=Math.abs(visible/sample.length-goal)+Math.abs(inward-pref)*.00036+Math.abs(dy-24)*.00022;
   if(cost>=best)continue;
   // Thin pickets or balloon strings can fall between sample points.
   // Count the whole silhouette before committing to a tight placement.
   if(visible/sample.length<floor/total+.08){
    let open=0;
    for(const p of opaque){
     const y=(p/a)|0,x=p%a,u=x+116-edge+dir*inward;
     if(u>=0&&u<232&&tall[tallRows[y]+8*u]>=88)continue;
     if(short[lowRows[y]+8*(x+58-dy*low.width)]>=88)continue;
     if(++open>=floor)break;
    }
    if(open<floor)continue;
   }
   best=cost;left=edge-dir*inward;down=dy;
  }
  if(!allowedY.length)down=90;
  if(!allowedX.length)left=edge+dir*90;
  // Store only the actual foreground bounds. Scenery and the rig are drawn
  // separately, so zooming uses the original resolution of the lettering.
  const x1=Math.min(-78,left-106),x2=Math.max(a+78,left+106);
  const top=Math.min(overY-167,h+down-102,h-83);
  const layer=make((x2-x1)*2,(h+Math.max(38,down+18)-top)*2);
  clear(panel(layer),-x1,-top);
  c.drawImage(part,left-116,overY-188,232,225);
  c.drawImage(low,-58,h+down-164,280,192);
  let fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
  const clearAt=p=>fg[8*(((p/a)|0)*2*a+p%a)+3]<96;
  if(opaque.filter(clearAt).length/total>goal+.026){
   // Centered markings occasionally need a second edge. A street planter
   // hides the other end without covering the number in the middle.
   const frame=c;clear(sidePaint,116,188);
   shrub(0,-26,1);shrub(-15,-4,.73);shrub(15,-5,.8);
   b(-33,-19,66,22,'#c57b4d',ink,2,3);flowers(0,-23,.73);
   const trim=c.getImageData(0,0,part.width,part.height).data;
   let reach=null,score=Infinity;
   for(let x=-30;x<a+30;x+=2){
    if(x>a*.43&&x<a*.57)continue;
    const covered=p=>{
     const u=p%a+116-x;
     return u>=0&&u<232&&trim[(Math.floor(p/a)+188-h-5)*8*part.width+8*u+3]>64
    };
    if(guard.some(covered))continue;
    let count=0;
    for(const p of opaque)if(clearAt(p)&&!covered(p))count++;
    if(count<floor)continue;
    const cost=Math.abs(count/total-goal);
    if(cost<score){score=cost;reach=x}
   }
   c=frame;
   if(reach!=null){
    c.drawImage(part,reach-116,h+5-188,232,225);
    fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
   }
  }

  // The rotor and tail can extend above a planter. Frame an exposed
  // silhouette with a vertical fair banner beside the protected detail.
  if(opaque.filter(clearAt).length>total*.49){
   const hist=new Uint16Array(a);
   let lo=a,hi=0,visible=0;
   for(const p of guard){lo=Math.min(lo,p%a);hi=Math.max(hi,p%a)}
   for(const p of opaque)if(clearAt(p)){hist[p%a]++;visible++}
   let x0=0,rightEdge=a;
   while(visible>goal*total){
    const L=x0<lo-3,R=rightEdge>hi+4;
    if(!L&&!R)break;
    const right=!L||(R&&rightEdge-hi>lo-x0);
    const cut=right?hist[rightEdge-1]:hist[x0];
    if(visible-cut<floor+40)break;
    visible-=cut;
    if(right)rightEdge--;else x0++;
   }
   function pennant(x,width){
    b(x+width/2-3,-17,6,h+26,ink);
    b(x,-13,width,h+14,teal,ink,2,3);
    for(let i=0;i<3;i++)line([x+3,1+i*10,x+width/2,7+i*10,x+width-3,1+i*10],i===1?gold:chalk,4);
    e(x+width/2,-18,4,4,gold);
   }
   if(x0>0)pennant(-9,x0+9);
   if(rightEdge<a)pennant(rightEdge,a+9-rightEdge);
   fg=c.getImageData(-x1*2,-top*2,a*2,h*2).data;
  }
  let count=0,clearCue=0;
  const hit=new Uint8Array(a*h);
  for(let y=0;y<h;y++)for(let x=0;x<a;x++){
   const p=y*a+x;
   if(raw[p*4+3]<132||fg[8*(y*2*a+x)+3]>=96)continue;
   hit[p]=1;count++;if(mark[p])clearCue++;
  }
  Object.assign(t,{view:layer,left:t.x+x1,top:t.y+top,ratio:count/total,core:clearCue/core,hit})
 }
 return {bg,trucks};
}
function draw(ctx,page){
 ctx.drawImage(page.bg,0,0,W,H);
 for(const t of page.trucks){
  ctx.fillStyle='#302b3b41';ctx.beginPath();ctx.ellipse(t.anchorX,t.anchorY-1,t.width*.47,5,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(t.im,t.x,t.y,t.width,t.height);
  ctx.drawImage(t.view,t.left,t.top,t.view.width/2,t.view.height/2)
 }
}
return {W,H,paint,draw,bitmap};
})();

;
// Every block is laid out separately, read west to east and north to south.
// Two digits per road control point (column / row). The letter at each search
// position sets a foreground cover: tree, crowd, booth, car, hedge, balloons.
// * = comparison vehicle, S_ = station and its occupied second lot.
const Atlas = (() => {
 const worlds=['Station Open House','Downtown Millstadt','South Mulberry','Route 163','Town Festival','Theme Park','Winter Snow Day','Storm Response','Night Lights','Mega Mutual Aid Scene'];
 const pages=[];
 // Closest fleet matches first, by cab, window placement, stripe geometry and markings.
 // Keep the vehicle IDs literal so adding to RIGS cannot change these relationships.
 function nearTwins(id){
  const ranked={
   __proto__:null,
   'r-millstadt':'r-f550 d-ram d-mv d-teslamedic r-metrowest',
   'r-f550':'r-millstadt d-ram d-durastar d-teslamd r-metrowest',
   'r-transit':'r-reserve r-ofallon r-metrowest r-francois r-green',
   'r-reserve':'r-transit r-metrowest r-ofallon r-francois r-gerald',
   'r-braun':'r-green r-mascoutah r-gerald r-francois r-medic10',
   'r-green':'r-braun r-transit r-gerald r-mascoutah r-medic10',
   'r-columbia':'r-alton r-abbott r-christian r-ofallon r-gerald',
   // Match the side stripe, window and cab roof before falling back to a similar color.
   'r-dupo':'r-fenton r-troy r-creve r-granite r-mehlville',
   'r-mascoutah':'r-gerald r-ofallon r-medstar r-medic10 r-francois',
   'r-monroe':'r-mehlville r-edwardsville r-fenton r-granite r-troy',
   'r-ofallon':'r-reserve r-gerald r-alton r-francois r-transit r-metrowest',
   'r-abbott':'r-alton r-columbia r-francois r-ofallon r-medstar',
   'r-medstar':'r-mascoutah r-cardinal r-francois r-medic10 r-gerald',
   'r-mehlville':'r-monroe r-edwardsville r-highland r-medic2 r-creve',
   'r-highland':'r-medic2 r-mehlville r-edwardsville r-creve r-robertson',
   'r-granite':'r-fenton r-troy r-collinsville r-monroe r-dupo',
   'r-creve':'r-dupo r-highland r-fenton r-medic2 r-blackjack',
   'r-fenton':'r-troy r-granite r-dupo r-mehlville r-monroe',
   'r-collinsville':'r-granite r-troy r-fenton r-robertson r-blackjack',
   'r-edwardsville':'r-mehlville r-blackjack r-robertson r-medic2 r-monroe',
   'r-university':'r-medic9 r-mehlville r-robertson r-edwardsville r-stcharles',
   'r-stcharles':'r-robertson r-westcounty r-medic2 r-frontenac r-edwardsville',
   'r-metrowest':'r-reserve r-transit r-ofallon r-francois r-f550',
   'r-westcounty':'r-stcharles r-robertson r-blackjack r-mehlville r-granite',
   'r-gerald':'r-mascoutah r-francois r-medic10 r-ofallon r-alton',
   'r-medic10':'r-gerald r-mascoutah r-francois r-ofallon r-alton r-medic2',
   'r-childrens':'r-christian r-frontenac r-columbia r-stcharles r-university',
   'r-frontenac':'r-christian r-stcharles r-blackjack r-robertson r-childrens',
   'r-blackjack':'r-robertson r-edwardsville r-westcounty r-medic2 r-frontenac',
   'r-francois':'r-gerald r-ofallon r-reserve r-medic10 r-mascoutah r-transit',
   'r-robertson':'r-stcharles r-blackjack r-westcounty r-edwardsville r-mehlville',
   'r-troy':'r-fenton r-granite r-collinsville r-dupo r-mehlville',
   'r-alton':'r-abbott r-ofallon r-columbia r-gerald r-medic10',
   'r-christian':'r-childrens r-frontenac r-columbia r-stcharles r-robertson',
   'r-cardinal':'r-medstar r-francois r-mascoutah r-medic10 sccad-ambubus',
   'r-medic9':'r-university r-medic2 r-monroe r-fenton r-dupo',
   'r-medic2':'r-mehlville r-highland r-blackjack r-medic9 r-medic10',
   // The two SCCAD bodies share the heart, red wave and blue surround.
   'sccad-medic':'sccad-ambubus r-abbott r-columbia r-christian r-francois',
   'sccad-ambubus':'sccad-medic r-transit r-green r-cardinal',
   // The International cabs cannot be distinguished reliably when partially hidden.
   // Only one of them may occur in a match list, never opposite the other.
   'd-m3935':'d-ram d-f550 d-mv d-teslamedic d-teslamd',
   'd-m3925':'d-m3926 d-support d-training r-ofallon r-metrowest',
   'd-m3926':'d-m3925 d-training d-support r-ofallon r-metrowest',
   'd-f550':'d-ram d-mv d-teslamedic d-m3935 d-teslamd',
   'd-ram':'d-f550 d-durastar d-teslamedic d-m3935 d-teslamd',
   'd-mv':'d-f550 d-ram d-teslamedic d-teslamd d-m3935',
   'd-durastar':'d-f550 d-ram d-teslamedic d-teslamd d-m3935',
   'd-teslamedic':'d-teslamd d-f550 d-ram d-mv d-m3935',
   'd-teslamd':'d-teslamedic d-durastar d-f550 d-ram d-m3935',
   'd-arch':'d-air',
   'd-air':'d-arch',
   'd-training':'d-support d-m3926 d-m3925 sccad-medic',
   'd-support':'d-training d-m3925 d-m3926 sccad-medic'
  };
  return ranked[id] ? ranked[id].split(' ') : [];
 }
 function world(w,script){
  for(const line of script.trim().split('\n')){
   const [title,story,roads,layout,request]=line.split('|'),cells=layout.split(' ');
   if(cells.length!==6||cells.some(s=>s.length!==8))throw Error(title+' · '+cells.filter(s=>s.length!==8));
   const n=pages.length+1, marks=[...cells.join('')].filter(c=>'abcdef'.includes(c));
   const ids=Object.keys(RIGS), wanted=request.split(' ').map(i=>ids[+i]);
   if(!marks.length||marks.length!==wanted.length||wanted.some(v=>!v)||new Set(wanted.map(identity)).size!==marks.length)throw Error('Check fleet '+title);
   // Rigs from the same fleet can share a page only if a visible
   // feature tells them apart. Two near-identical International bodies,
   // or two renderings of the same unit, would make a guess unavoidable.
   const all=cells.join(''), extras=[];
   const room=[...all].flatMap((type,slot)=>'S_~L=U&abcdef*'.includes(type)?[]:[slot]);
   const mix=k=>{let z=Math.imul(n*196613+k,0x45d9f3b);z=Math.imul(z^(z>>>16),0x45d9f3b);return(z^(z>>>16))>>>0};
   room.sort((a,b)=>mix(a)-mix(b));
   // Keep the original landmarks. These rigs tuck into the edge of the
   // crowd, a stand or a shop instead of taking a whole lot of their own.
   extras.push(...room.slice(0,17));
   const choices=ids.filter(id=>!wanted.some(t=>identity(t)===identity(id)));
   const others=[],count=all.split('*').length-1+extras.length;
   function add(pick){
    if(!pick)throw Error('Not enough distinct rigs on '+title);
    others.push(pick);
    for(let j=choices.length-1;j>=0;j--) if(identity(choices[j])===identity(pick))choices.splice(j,1);
   }
   // Give every target first choice of its closest available counterpart.
   // Then add second choices before filling the rest of the street.
   for(let pass=0;pass<2;pass++)for(const id of wanted){
    const twin=nearTwins(id).find(t=>choices.includes(t));
    if(twin)add(twin);
   }
   while(others.length<count){
    const i=others.length,match=family(wanted[i%wanted.length]);
    const similar=choices.filter(id=>family(id)===match);
    const pool=similar.length&&i<Math.max(8,wanted.length*3)?similar:choices;
    add(pool[mix(301+i)%pool.length]);
   }
   // Distribute the close matches across the scene, away from a fixed row.
   for(let j=others.length-1;j>0;j--){
    const i=mix(1100+j)%(j+1);
    [others[i],others[j]]=[others[j],others[i]];
   }
   // On the first visit, none of the old answers work. The next two
   // searches use disjoint lots in this same hand-drawn neighborhood.
   const sites=[...all].flatMap((type,i)=>type==='*'||extras.includes(i)?[i]:[]);
   sites.sort((a,b)=>mix(a+741)-mix(b+741));
   const spots=[0,1,2].map(r=>sites.slice(r*marks.length,(r+1)*marks.length));
   pages.push({n,w,title,story,roads:roads.split('/'),cells,wanted,others,extras,marks,spots,round:0,hides:spots[0]});

  }
 }
 function identity(id){return ['d-mv','d-durastar'].includes(id)?'International':RIGS[id].slice(0,2).join('/')}
 function family(id){
  if(id==='d-arch'||id==='d-air')return 'air';
  if(id.startsWith('d-')&&RIGS[id][2]==='#fff128'||['r-millstadt','r-f550','r-metrowest'].includes(id))return 'yellow';
  if(['r-childrens','r-christian','r-frontenac'].includes(id))return 'dark';
  if(id.startsWith('sccad')||RIGS[id][2].startsWith('#fff')||id==='r-columbia')return 'white';
  return 'red';
 }
 world(0,`
Welcome to the Bay|balloon|01 21 42 72/20 21 34 35/04 34 54 75|QTHS_TWH KM*PEVTX DTIXG*MN P*TEKVP* GMACDTCE HGc*PXIT|0
Pancake Breakfast|chef|00 12 33 34 65/03 23 42 51 70/44 64 74|TS_HTWQG *MEITPXV XG*T*KDM VMTPNTEe AXP*GTIC TDKEMVXT|2
Wash Day|hose|02 12 43 73/40 41 43 65/14 34 52 71|HWTQTS_G TGIP*XMP DVTECdGV MXPTKMTP *DH*T*NC XATVIPGT|3
Puppy Parade|dog|20 22 14 05/02 22 41 71/43 52 55/14 34 53 73|WQTHGTBM S_PD*NTV KXT*DME* PGCITVGP MTDPbKA* *TLXVPHT|7
Ladder Truck Picnic|fire|03 23 32 60/10 22 24 35/42 63 75/00 11 41 71|THPS_WTG *DCTTP*B VQfNTMXP PIXT**DG GMTPXV*I T*AHCEPT|1
The Lost Lunchbox|icecream|00 21 41 53 55/02 23 43 72/60 52 34 15|S_GTQWMH KM*TMPV* XTDPG*NC TaPXETDM RCNT*PVI TDKX*XGT|4
Junior Medic Day|medic|01 21 32 34 15/20 41 62 75/03 23 54 74|WBMHTS_T *VTDEP*M TPI*K*GT CXND*XTP T*PGEVcI MHTXKCDT|6
Balloons on Breese|juggle|10 12 24 45/02 22 41 51 73/14 34 53 65|GTWS_QHB TdPDVI*G X*TMBHPE *KXNeTEV TPH*DC*M M*ITEGXP|39 8
Sirens and Sundaes|camera|00 22 42 63 74/04 34 42 50/21 31 61 71|BGS_WHQM *ATVEP*T TaMCXGK* PMDT*VN* XG*TEMPI IVfDKTHX|40 9
The Crew Photo|dancer|01 31 42 62 70/10 23 25/02 13 34 74/50 52 45|QMTHS_WT DP*A*TVM TbCKMP*V BXGT*DIN PdVXCT** HMTIG*PE|41 10
`);
 world(1,`
Jefferson and Washington|camera|01 31 51 71/30 32 34 35/04 24 44 74/60 63 65|3H30Q2W3 *VP*T*VK HfX3ME*G T1GBdPTI *NMV*KM* E3HTXGBC|35 34
The Sundae Spill|icecream|02 22 42 72/10 12 15/50 52 54 75/04 34 53 73|TQW3HBT3 1IX*H*GM 3*C*VKPI EGNXMXaI *bHP*TE* VMX2D*GK|43 49
Pennies at Central Bank|juggle|01 21 41 51 72/00 12 14 15/03 23 43 63 70/40 43 45|B3T30WTH G*MV*A*X XP2KG*HV *TBc*GVP KV*EDNXe THUMX*3G|51 18
Pizza Box Relay|chef|00 20 22 24 45/01 31 61 72/50 52 54 55/03 23 34 64 74|W3BTV*GQ *K*EPXbT T3X2MX*H V*GIXT*P HMA3*ECT *dGPV3XN|13 5
West White Mail Run|bike|20 22 25/60 62 64 65/02 32 52 72/05 24 54 74|THBT3Q3W VEPBMG*V *C*KD*XE 3GEV*MHf aPTX*TV* KG3HGN*X|14 27
At the Fish Stand|duck|10 11 31 61 70/40 42 43 45/03 23 43 73/60 62 64 75|BQ0WHT3B *PV*MXE* H1I*TLGX McGDT*XT 3XT*EN*3 P*bK3VH*|22 21
Main Street Mural|dancer|00 22 42 62 70/30 31 33 35/01 21 51 71/04 34 64 75|HW3GQB3T T*PN*E*V 3X*GCT*P dHG3BVTK E*GV*aMX TDMX3H*I|30 29
Clock on the Corner|band|10 13 15/02 12 42 52 72/50 52 54 65/04 24 53 63 73|QBB3W3HT G*VT0K3a *PC*TE*X BHN*GTVP Xe*KITM* T3GD*MVE|38 44
Flowers on East Washington|balloon|01 31 41 71/20 21 23 25/70 61 64 65/04 24 44 74|WHBT3GQ3 T*VAcP*I 3X*GGTN* K3C*0GHV *E*MP*bX DTGM*IG3|46 20
The Breese Street Band|fire|00 11 21 51 71/10 12 14 25/03 23 53 73/50 52 54 55/04 34 65|Q3HTW3BX PV*D*AE* *MHG3TK3 X*NC*P*V 3GT*EH1f *Me2*GIT|15 42
`);
 world(2,`
Laurel to Mulberry|skater|40 41 43 45/01 21 41 71/03 23 43 73/20 22 25|TWHHHTQ3 G*Pc*G*E HDX*VHGL T*KC*V*C XM6bTHDG S_TG*K6X|16 50
The Tin Man Detour|kite|01 31 61 71/20 23 25/50 52 54 55/04 24 44 74|BHQG3WHT K*V*VPE* TGMX6*CG *aPIXG*6 GVE*bTM* H3TDTXKH|17 37
The Van Buren Pond|duck|03 23 43 44 55/10 12 14 15/50 51 31 01/70 72 74 65|TTGHHQGT *VC*6TV* HXG*4TLG 6*XEdCLT TPK*G*Vf *CMXKDH*|25 31
The Ten Dock Challenge|medic|20 21 23 25/01 21 51 71/04 24 54 74/60 62 63 65|T4TT5GWH M*P*G*VK 6GTV*IH6 b*5GXT*P *X6*TEc* GDTHXM6T|33 32
South Mulberry Freight|dog|00 21 41 61 70/10 11 14 15/03 13 33 63 73/50 53 55|G35T6H4G *K*PV*M* 6XTV*HT6 *Ca6E*PG GHK*LCD* T6MeGTX5|23 47
Pallet Pileup|juggle|10 11 13 15/02 22 42 62 72/40 41 43 45/70 63 65/04 14 44 74|HGT4GT5H 6*TV*K6d *MP*6GX* TV5E*DDL c*XG*K*V GHG6PH*M|24 48
Mike’s Tire Roll|bike|02 22 32 62 72/00 11 12 14 25/50 52 55/04 24 44 64 73|T4G6TTWH 65X*VH*A P*T*MC*V G6HT*VbT *EK*P*6X DGfD65*G|11 45
Custom Marble Mix-Up|camera|30 32 33 35/01 31 51 71/03 33 43 63 74/60 61 64 65|WGT5HHQT *V6*K*T* XM4E5XGC *dP6V*MA GM*TGPH6 H6GT*a*X|12 28
The White Fence Wiggle|balloon|00 12 14 15/02 12 42 72/40 42 45/60 61 64 75/04 24 54 74|HTGQW3GT D*HLXK*V *P*V6*CT DfG*M4TH E*6PT*c* T5KXG6*C|19 26
Commercial Street Convoy|hose|20 22 23 25/01 21 51 71/50 52 53 55/03 13 43 63 72/04 34 54 75|QGWTHT45 V*P*6E*M 6T*HKGT6 *CbT*P*X T6G*MV5* GXA6dT*H|36 27
`);
 world(3,`
North on Illinois 163|kite|30 32 34 35/02 22 32 52 72/60 62 64 75|7TTR9T7G T*6PG*8R *VM*aK*P R7X*TGb8 G8T9*LV* XfDHG*TT|1 43 44
Concordia Crossing|camera|20 21 23 25/01 21 41 61 71/50 52 55/04 24 44 74|WHTTGQ7R M*V*9c*E 8RGPT*6T Te7*T88X *PC*GMT* XG8HDdT7|51 18 42
The Forest Hill Bend|dog|50 51 42 34 35/01 21 41 51/03 23 33 53 75|T77T9RTQ V*K*T*8H 6G*T*L7M *aP*VE8T R8T9c*GX GDKf7*HT|6 33 39
Corn Maze Carpool|juggle|10 11 13 15/02 12 42 72/60 62 63 65/04 24 54 74|8G7TGRT7 T*9K*87V *PE*V*aM 7fT*LGV6 *6P8*X*G TDMGc7HT|7 34 47
Two Ducks and a Tractor|duck|00 21 31 51 61 72/30 32 34 35/04 34 54 64 75|TR7GTT8H *MP9*V*T LLG*8KGa eLX*TH7T *V6*CE*P G8D9R*bX|15 49 41
The Millstadt Road Mile|bike|00 12 32 52 73/20 22 24 25/60 62 65/05 24 44 64 74|GQTH7TTR 8P*T9G*X *V*fC*M* 7T6*HLcG TM*8*9PK RbGTD*X7|23 22 3
The Hay Wagon Shortcut|balloon|40 41 43 45/01 21 41 61 71/03 23 43 63 74/10 13 15|R7GT8QT7 V*P*9*Af T6HR*GXG *Kc8*V*P G*9Tb8*C 7TGDXE*H|31 37 46
Sunflowers at the Turn|icecream|20 21 32 34 45/00 11 21 51 71/50 52 54 65/04 24 44 74|TQ7GT8RH *M*V9*PK 8Gc*GH7G 76L*bX*V *PE*G*8a DTR7*TKX|0 38 19
Crest of the Hill|skater|50 52 43 45/10 12 14 05/02 32 52 72/04 24 44 64 74|7R8TT9WH A*TcX*KG *6P*V*EM Gd8R*DG8 9*V*PT*f GT8HX*7L|8 14 45
The Country Loop|fire|30 31 42 54 55/00 11 31 51 72/03 13 33 53 63 70/10 12 14 35/05 25 54 74|G7THQGRT *MP*9*K8 6aGT*R7T *V*E8f*P G8C*VG*C 7G9Tc*XH|2 36 48
`);

 world(4,`
Main Street March|band|00 21 31 61 73/03 33 51 60/22 23 14 15/04 24 55 75|BWHQBAxG *yPga*y* lE*XMT*I K*GNgEyM *uT*bPX* HmVDGhcG|10 9 29
Pies on the Green|chef|10 12 23 35/00 20 31 32 52 72/04 44 62 70/21 41 45|QBWTvHHB G*MI*XKy TP*lm*b* mM*XNgxG *eIM*GE* hAlGl*aD|25 17 26
Kites Over Rocket Park|kite|02 12 41 50/00 32 33 44 65/05 14 34 73/61 63 75|TvHsiWmG uPa*TD*l *G*xyu*D MxUT*KEm G*Ilc*v* bAN*yXPT|40 21 24
The Duck Dash|duck|04 23 42 51 71/10 32 54 55/20 22 34 14 05/61 62 64 74|BWHTgMQT *VPL*L*e DULgE*Mm y*IGmb*X xK*P*uDT *HfNXAlB|16 50 32
Lemonade Lane|icecream|01 21 41 63 75/12 23 25/00 10 32 33 52 70/04 34 53 73|HQBvWMmx x*Mm*M*I yPlG*Ihu *dN*XMK* GmTfXV*E HM*PcT*D|13 5 4
Dogs on Parade|dog|00 11 21 24 05/02 12 32 53 73/30 41 61 72/45 54 64 75|DGWQTHlH D*m*EPD* aGxy*uM* M*DgDP*K Vl*TD*he GxN*DyfT|11 20 30
Strawberry Jubilee|dancer|20 12 14 35/03 13 32 41 70/11 31 43 75/51 52 64 65|HiGWQGHB M*mX*MlN *bTPIG*E hXTNg*c* Du*IM*P* A*eKyGmM|12 28 35
The Balloon Brigade|balloon|00 20 32 35/01 12 33 64 73/05 24 34 51 60/40 51 71|HvTQBWvE xD*Al*M* *gP*fuTy Du*GmP*l XlE*I*ad *KGMTN*G|27 19 25
A Brass Band Encore|band|01 31 40 60/10 21 33 44 54 75/04 13 43 72/42 52 64 65|QWByiGGH *xgPTd*m My*Ey*XP *u*NIx*l TcA*y*MG h*XHlKf*|21 34 26
The Big Confetti Finale|juggle|00 11 41 63 73/03 23 32 52 70/30 31 24 15/50 53 55/04 44 74|vBWHikQT *l*gy*Nm fGx*XPl* y*Nm*b*P *uTE*ITc HxM*hXEG|29 42 48
`);
 world(5,`
Clown World on Saeger Road|clown|01 11 31 43 73/10 21 24 35/50 42 14 05/20 30 51 71|TiTjvHRG *Al*km*s P*hX*dy* f*GIj*NT *Em*G*lu GlVcaMPE|37 36 49 44
The Carousel Bell|kid|00 22 24 45/02 42 51 70/40 51 63 65/04 34 43 74|vHTikTsh l*b*G*xm *hGgIj*f M*DN*ul* cHE*m*XP Gx*KdGVG|45 51 18 33
Coaster Camera Club|camera|20 21 13 05/00 21 41 72/40 53 74/03 13 34 55/35 44 52 71|TjTsjvGi P*ml*b*I *Aeh*Nm* g*x*fEMT Tm*Ik*Gd TKCuP*hX|0 6 15 50
Ring Toss Ruckus|juggle|01 22 42 70/10 31 44 65/30 41 62 73/04 24 43 55/54 64 75|HiGkTjHG l*Il*hm* dEx*l*Vb M*PfTu*D lm*y*GN* *aGIPmxM|8 7 47 5
Sky Wheel Snacks|icecream|00 20 42 44 35/02 32 43 73/11 22 04/60 51 33 15/52 62 65|TiHvkHjG *IPxm*Pl e*mI*G*h uNl*g*c* Tb*uIM*D AdVXGhl*|16 22 3 13
Popcorn Planet|astronaut|10 22 24 15/01 21 31 61 70/50 32 33 45/03 13 43 64 74|jsTvTsiH e*Tk*N*M *uhI*sl* PG*dA*mf m*Il*g*P kEXaGMCx|24 23 43 28
The Duck Boat Derby|duck|00 12 33 54 75/20 21 33 35/01 21 41 51 73/04 24 51 60|TgikGTHv P*Am*c*L d*LUL*LX *hEg*gm* bTK*l*NI u*fVTPmG|32 31 1 4
A Parade of Pups|dog|10 11 41 52 72/00 21 22 14 05/30 33 44 55/03 23 43 74/70 61 63 65|GvTijDRH *Dk*aPm* Dh*yl*T* l*DXI*cE Pbg*N*Gm GuGfA*KP|40 39 20 12
The Runaway Hat|kite|02 22 33 65/10 41 62 75/00 11 13 25/04 24 53 71/40 41 52 54|vkGiHjTH *lPm*Gd* e*Ig*Nu* jh*Du*Xc *j*Vl*bG GmlKTyGA|27 33 46 41
Last Ride at Clown World|dancer|01 21 32 42 61 70/00 12 24 45/20 32 34 25/50 52 64 75/03 33 54 74|jTskvijH h*m*gb*P *GufN*hl I*Ax*G*E *ceD*lm* PGXTVlKg|10 9 11 14
`);
 world(6,`
First Snow on Laurel|snow|00 20 51 71/02 32 41 60/10 21 23 15/05 14 44 73/40 43 55|THWQtHqB p*n*GH*T *GXro*wd o*Pw*rf* Ge*o*nHP qGxVPTbp|35 38 30 17
The Cocoa Queue|chef|01 21 34 45/20 11 13 05/03 22 42 61 70/40 42 63 74/14 54 65|QWtBqHTH Tna*MX*n *p*wn*Pr ox*cTG*f *nEV*b*M GpTqHGpH|2 18 45 26
Sled Dog Express|dog|10 22 31 51 70/01 22 43 74/30 32 13 15/60 52 54 45/04 24 64 75|HqTWtQGt w*P*aDw* n*eGX*o* Tpr*D*wV *xG*fb*n qVHPGwoP|34 47 7 48
Snow Fort Headquarters|medic|00 11 23 35/02 12 32 51 71/30 41 42 65/05 24 44 63 72|WHtTqHRQ r*pr*b*K *zTG*Pc* w*N*aT*o T*rpe*Pn xGVnoGpD|42 16 40 49
The Tin Man Freeze|camera|00 10 32 43 63 75/01 21 24 05/30 51 61 72/04 24 42 51 60|HTpWQqTH *oa*z*wP TrGNT*c* *TKp*Gn* dw*X*b*V qnGzxwHp|43 3 23 1
Snowball Ballet|dancer|10 11 24 55/03 23 32 61 70/20 31 42 74/50 53 44 25/04 34 64 65|tWHTqQtH *pn*r*VP Do*fT*ca *xN*o*TP w*Gr*n*z HnwGoXGd|51 39 31 9
The Ice Carvers|fire|00 11 41 52 55/02 22 44 65/30 32 14 05/40 52 71/03 33 53 74|QTHWqtpH *zVp*N*r pG*nz*c* w*bKo*Gx *PpT*dn* HrzKwXeG|6 19 46 10
Santa’s Snack Stop|santa|01 21 41 52 71/00 12 14 35/02 32 44 75/30 41 43 55/60 63 34 05|tHqQWHqT n*V*f*nP *Xtp*ew* zD*bM*Kr *aGo*nw* HwTxPGTG|14 41 22 11
West Laurel Lights|santa|00 11 31 61 70/10 21 13 05/02 23 43 73/30 41 42 64 75/04 34 55|qHTWQqHt *xT*nb*w p*Vw*oc* H*pN*T*x *eVT*fqP znKHwVGt|5 4 20 0
Winter Carnival|band|20 12 13 24 45/00 21 42 72/01 12 43 53 74/40 51 63 65/05 24 44 71|tiQHqWtB *rh*p*t* x*en*o*P T*Nb*dfz M*w*ogTP HnTGVpXq|30 29 44 2
`);

 world(7,`
Weather Watch|umbrella|02 22 41 71/00 12 34 45/25 43 53 70/14 44 74|WZ*HBQ*T *KaC*PZb TPS_!**E cJ*MYEG* GK*dTX*: ZP*eKTVM|38 15 36 35 37
Sandbag Relay|fire|10 12 33 45/01 21 51 72/03 13 32 52 75/05 24 44 63|TRTHRHTW *C*dTK*G ZbPX*:Ga *Y~*MJ*P cK*YP*~T T*GfK*TJ|21 12 8 50 17
Lake Audrey Ducks|duck|00 21 32 35/03 23 42 61 70/40 51 63 75/04 24 54 74|ZG=LL=KT a*:TL~*b PGM*YCX* *TPK*d*G JYEcT*V: C*f*ZJ*P|25 28 13 32 24
Gooding Picnic Shelter|dog|00 11 21 52 72/70 51 33 14 05/20 32 44 65/03 23 43 74|WHTZTGHT J*M!aV*T *EX:J*PG cY*TG*bC T:*dYX*J *ePK*V*G|9 22 49 6 26
Power Cart Parade|bike|04 33 42 60/01 21 43 64 75/30 21 12 15/50 52 54 45|Q*HTBB*T *ZdP*V!a VT*?CY*G b*CJ*PT* *?VfE*MX T:K*P*cZ|31 51 43 27 48
Rain Gauge Race|juggle|20 11 04/02 32 43 63 75/40 51 61 72/15 23 43 45|TRZ*R*TH a*K~MTE* :*P*Zc*Y Jd~*CG*M *V?b*YKT G*P*XfC*|39 20 5 29 33
Umbrella Exchange|umbrella|03 22 31 60/30 32 42 44 65/00 12 24 35/61 63 74|BHTJ*QBH *b*EJ*MP TC*Ke*TY aJE*ZP*c *V:X*J*C DP*f*G*T|40 46 16 30 36
The Creek Footbridge|medic|01 31 43 65/10 21 23 05/40 61 62 74/02 22 44 54|WTGLT*JH *aY=K*PC Z*P~*d*T *E*L:MGb V?*Y*TP* *cJG*f:*|41 47 7 38 37
Windy on Washington|kite|00 22 42 53 75/02 22 34 55/30 42 51 70/04 14 32 62 73|HTWB*HQG *Z*P?aC* eECT*M*J *PKc*YT* G*bf*VZC ?:V*JD*T|3 23 1 0 45
Here Comes the Rainbow|dancer|01 11 32 52 71/10 12 23 44 75/50 52 34 25/04 24 53 73|TS_WH*ZR a*PG!*K* *V:Tb*YJ M*dP?E*T *K*eXG*f VGJ*UC*D|4 17 44 8 14
`);
 world(8,`
Light Up Laurel|camera|01 31 52 72/20 12 34 55/40 32 34 15/04 24 53 63 70|HHT^HQHW *d*V!K*T AGPXbM*J e*K*O*BT T*fE*X*G N*!P*aIM|12 18 10 42 15
Midnight Matinee|guest|02 11 40/01 22 42 63 73/20 32 35/04 24 54 72|TOHBT^QH b*M*XG*C T*!PEaK* *cTX*O*I P*GV*Xfe H*N*K*GT|34 19 25 24 50
Moon over Lake Audrey|duck|00 21 41 72/15 23 12 10/50 42 43 65/03 24 54 73|T^*==LWT *GC*LTb! a=~TE*X* *P*M*K*d Gf*VTX*C O*IT*N*c|28 2 11 32 13
Glow Stick Band|band|04 13 31 40/01 21 41 52 75/20 22 34 45/05 13 43 73|HWTNQT^B *!PaX*IG T*d*ME*b *TP*KN*J c*MVC*D* X*eI*P*T|21 35 41 33 39
Twilight at Tuffy Field|skater|00 02 22 52 71/20 31 43 35/15 23 43 63 75/40 51 61 63|Q*>GTNTH K*!*Xa*P TGVb*G*C *e*M>*TK P*TfV*X* I*J*Ed*G|51 43 49 9 40
Firemen’s Park Lanterns|balloon|03 22 32 50/01 21 43 55/60 52 63 74/05 14 44 72|THGWTHTG *^KP*!Ea TU*eV*I* *GdX*P*f c*K*N*TM C*J*^*XG|6 26 46 17 48
Main Street Pajama Party|icecream|00 11 41 61 73/30 32 14 25/02 12 43 53 75/50 52 44 45|BHQB^TWH *d*P!T*a GTc*KOM* *X*EN*IP T*f*Xb*G *MPT*CK*|7 27 5 0 3
Flashlight Tag|kid|01 11 22 42 60/10 21 34 45/30 32 43 74/15 23 43 62 70|*HQ^*TWH !a*S_G*P T*N*dcV* *MTC*!*X Pe*IK*fG D*PG*E*T|15 42 34 12 18
After Dark Fly-In|astronaut|10 21 23 45/04 24 43 63 74/01 21 42 61 70/50 52 54 35|W^TH+*ZB *bP*C&T* E*f*MVd! *G*J**TC Kc*P&*a* *XGT*P*N|48 22 28 2 19
The Tin Man Shines|fire|00 12 33 53 65/02 22 41 71/20 22 14 05/40 52 62 74|QTGHWTHB *d*^N!a* *Vf*K*TX b*IP*E*G P*M*^*c* GT*X!*VP|31 37 45 35 16
`);
 world(9,`
The Visiting Fleet|medic|01 21 32 52 70/10 12 24 45/30 42 33 15/04 24 53 64 75/60 62 73|WS_!TH+Z *aP*K*b* V*!d*E*C *P*Xc*G* f*C*J*eM T*V*N**P|14 38 44 36 10 23
Breakfast for a Hundred|chef|04 14 33 53 71/10 22 42 75/01 21 31 50/30 32 24 25/40 51 64 55|Q*WT*BHT M*b!M**K a*X*PeXM *JIc*V*d ET*X*M*P *f*K*N*T|47 21 8 1 50 24
Water Team Welcome|hose|02 12 22 31 60/00 12 23 45/20 42 63 75/40 41 43 35/04 24 54 72|T+ZL==TW d*P*~b*C *Y*V*Ea* K*X*Y*T* c*PJ*e*V *T*f*IG*|30 29 13 20 4 11
Show and Shine|camera|03 13 31 50/00 22 52 63 75/10 11 32 35/40 52 54 65/04 24 44 73|GH*+*!QT *b*CT*a* P*N*fPV* *!Ve*G*! c*P*K*dX *TM*EP*T|25 32 15 42 27 49
West Parkview Rally|dog|01 11 42 52 71/10 12 33 55/20 21 14 05/04 24 43 74/60 62 54 35|*>T*HT>G a*P*!*KG *ECb*Xf* T*J*P*+* d*V*Ic*D *eP*GN*M|18 6 26 22 28 34
Roll Call on Breese|fire|00 21 31 52 72/10 12 23 05/40 32 24 35/03 23 43 64 75/50 62 54 45|HWS_T+QT *P*fa*!* c*K*G*PE *!d*P**C *V*Jb*X* T*eN*P*M|33 39 31 37 43 35
Rotor Roundup|astronaut|02 12 31 41 70/00 21 22 44 55/20 42 53 74/04 24 63 75/50 61 62 45|Z*W+*RTH *c*&*T*a P*Vb*C** *&*M*fG* !*K*Pe*J **Td**EP|49 40 46 9 44 36
Illinois Meets Missouri|band|04 23 32 51 70/00 21 41 62 74/30 32 24 15/01 12 33 53 75/40 42 44 55|WQ*H+*BT *a*N*d*K V*b*P*I* *P*cf*E* **T!**CM *X*e*PG*|3 16 47 0 38 51
Last Call for Ice Cream|icecream|00 11 31 50/02 22 43 63 75/10 22 24 45/40 52 61 71/05 14 34 54 73|HT*Z*GQW *M*a!**I c*P*b*X* **N*e**P I*d*TI*f *C*+**VM|50 17 1 8 7 45
All Together in Millstadt|dancer|01 21 41 61 70/00 12 24 45/20 32 43 65/40 52 63 75/03 23 43 73/05 14 44 54 72|WS_*+*QT *a*N**d* P**V*b*! *c**P**G **!e**f* M*P**E*X|0 2 3 7 6 37
`);

 function variant(page,round=0){
  const base=pages[page.n-1],i=Number.isInteger(round)&&round>=0?round%base.spots.length:0;
  return i?{...base,hides:base.spots[i],round:i}:base;
 }
 return {worlds,pages,identity,family,variant,nearTwins};
})();

;
// A contact sheet of the existing Rig Vault pictures, kept separate from the illustrated streets.
const Postcards = (() => {
  let closePage = null;
  const imageFor = v => 'rig-vault/' + v.id + '.webp';
  const titleFor = v => [v.name,v.unit].filter(Boolean).join(' · ');
  const regionFor = v => [...new Set([v.city,v.country].filter(Boolean))].join(', ');
  function open(levelNumber, wonIds, onWin, onExit) {
    if (closePage) return;
    const blocks = [levelNumber-1,(levelNumber-1+37)%100];
    const cards = blocks.flatMap(block => VAULT.slice(block*10,block*10+10));
    const sheet = document.createElement('dialog');
    sheet.id='rigPostcards';
    sheet.setAttribute('aria-label','Rig Vault postcards');
    sheet.innerHTML=`
      <div class="pc-mast">
        <button type="button" class="pc-exit">‹ Back</button>
        <strong>Rig Vault <i>Postcards</i></strong>
        <span class="pc-page"></span>
      </div>
      <div class="pc-content">
        <div class="pc-task">
          <div class="pc-ref">
            <button type="button" class="pc-detail" aria-label="Inspect the target and see photo credits">
              <img alt=""><span>View</span>
            </button>
            <div class="pc-copy" aria-live="polite">
              <b class="pc-action"></b>
              <strong class="pc-title"></strong>
              <div class="pc-area"></div>
            </div>
          </div>
          <div class="pc-progress"><span class="pc-count"></span><progress max="20"></progress></div>
          <div class="pc-help" role="status"></div>
          <button type="button" class="pc-mode">Inspect photos</button>
        </div>
        <div class="pc-grid" aria-label="Postcards to match"></div>
      </div>
      <div class="pc-inspect" hidden>
        <div class="pc-photo">
          <button type="button" class="pc-dismiss">‹ Back to cards</button>
          <img alt="">
          <strong></strong>
          <div class="pc-caption"></div>
          <div class="pc-credit"></div>
        </div>
      </div>`;
    const get = s => sheet.querySelector(s);
    const owned = new Set(wonIds);
    const done = new Set(cards.filter(v=>owned.has(v.id)).map(v=>v.id));
    // A fixed permutation keeps the album in place while the requested photo changes.
    const order = cards.map((_,i)=>cards[(i*7+levelNumber*3)%20]);
    const targets = cards.map((_,i)=>cards[(i*11+levelNumber*13)%20]);
    let target, inspecting=false, focusCard, mistake, replay=0;
    const board=get('.pc-grid'), mode=get('.pc-mode'), viewer=get('.pc-inspect');
    get('.pc-page').textContent='Page '+levelNumber;
    const tiles=order.map((v,i)=>{
      const tile=document.createElement('button'), img=new Image();
      tile.type='button';
      tile.className='pc-tile';
      tile.dataset.rig=v.id;
      img.alt=''; img.src=imageFor(v);
      tile.append(img);
      tile.onclick=()=>{
        if(inspecting||!target||done.has(v.id)) return inspect(v,tile);
        if(mistake) mistake.classList.remove('pc-miss');
        if(v!==target){
          mistake=tile;
          tile.classList.add('pc-miss');
          get('.pc-help').textContent='That’s another rig. Check the photo again.';
          return;
        }
        done.add(v.id);
        if(!owned.has(v.id)){owned.add(v.id);onWin(v.id);}
        render(true);
      };
      tile.setAttribute('aria-label','Card '+(i+1)+' · '+titleFor(v));
      board.append(tile);
      return tile;
    });
    function render(found=false){
      target=targets.find(v=>!done.has(v.id));
      if(mistake) mistake.classList.remove('pc-miss');
      const ref=target||targets[targets.length-1];
      get('.pc-detail img').src=imageFor(ref);
      get('.pc-detail img').alt=titleFor(ref);
      get('.pc-action').textContent=!target?'Complete':inspecting?'Photo credits':'Find this photo';
      get('.pc-title').textContent=target?titleFor(ref):'All 20 matched!';
      get('.pc-area').textContent=target?regionFor(ref):'Page '+levelNumber;
      get('.pc-count').textContent=done.size+' / 20';
      get('progress').value=done.size;
      get('.pc-help').textContent=inspecting||!target?'Choose a photo to see its credit.':found?'A match! Look for the next one.':'Choose the matching postcard.';
      mode.textContent=!target?'Play again':inspecting?'Keep matching':'Inspect photos';
      order.forEach((v,i)=>{
        tiles[i].classList.toggle('pc-found',done.has(v.id));
        tiles[i].setAttribute('aria-label','Card '+(i+1)+' · '+titleFor(v)+(done.has(v.id)?' · matched':''));
      });
    }
    function inspect(v,from){
      focusCard=from;
      get('.pc-photo img').src=imageFor(v);
      get('.pc-photo img').alt=titleFor(v);
      get('.pc-photo strong').textContent=titleFor(v);
      get('.pc-caption').textContent=[v.model,regionFor(v)].filter(Boolean).join(' · ');
      get('.pc-credit').textContent=[[v.title,v.author,v.license].filter(Boolean).join(' · '),v.source,v.licenseUrl].filter(Boolean).join('\n');
      viewer.hidden=false;
      get('.pc-content').inert=get('.pc-mast').inert=true;
      get('.pc-dismiss').focus({preventScroll:true});
      viewer.scrollTop=0;
    }
    get(".pc-detail").onclick=()=>inspect(target||targets[targets.length-1],get(".pc-detail"));
    mode.onclick=()=>{
      if(!target){
        done.clear();
        replay++;
        // Change the requested order on each replay.
        targets.push(...targets.splice(0,(replay%9)*2+1));
        inspecting=false;
      }else inspecting=!inspecting;
      render();
    };
    const leave=()=>{
      if(!viewer.hidden){
        viewer.hidden=true;
        get('.pc-content').inert=get('.pc-mast').inert=false;
        focusCard.focus({preventScroll:true});
        return;
      }
      closePage=null;
      sheet.close();
      sheet.remove();
      onExit();
    };
    get('.pc-exit').onclick=get('.pc-dismiss').onclick=leave;
    sheet.addEventListener('cancel',ev=>ev.preventDefault());
    closePage=leave;
    render();
    document.body.append(sheet);
    sheet.showModal();
  }
  return {open,back(){if(!closePage)return false;closePage();return true;}};
})();

(() => {
'use strict';
const KEY='mems.findtherig.v1', $=id=>document.getElementById(id), canvas=$('field'),ctx=canvas.getContext('2d'),{W,H}=Art;
const icons={
 family:'M15 20v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a4 4 0 0 1 0 7.5M18 14q4 1 4 6',
 clock:'M10 2h4M12 2v3 M18 6l2-2 M12 9v4l3 2 M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
 pause:'M8 5v14M16 5v14',photo:'M2 5h20v15H2z M3 17l6-6 5 5 3-3 5 5 M17 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',close:'M5 5l14 14M19 5L5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 bulb:'M9 18h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9M10 21h4M12 17v-5l-2-2m2 2 2-2',
 star:'M12 1l3.4 7 7.6 1-5.5 5.4 1.3 7.6L12 18.4 5.2 22l1.3-7.6L1 9l7.6-1Z'
};
const icon=(k,f='none')=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+f+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:k==='star'?1.35:2.2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
for(const i of document.querySelectorAll('[data-icon]'))i.innerHTML=icon(i.dataset.icon);
const stars=n=>[0,1,2].map(i=>icon('star',i<n?'#ffca33':'#e6ddcc')).join('');
let save={stars:{},album:{},timed:true,level:1,current:null},persistent=true;
try{
 const data=JSON.parse(localStorage.getItem("district39.arcade.find-the-rig."+(KEY))||'null');
 if(data&&data.album&&data.stars&&Number.isInteger(data.level))save=data;
}catch{persistent=false}
// Existing books have no round counter. Their stars and unfinished searches
// stay valid because the requested vehicle IDs are the same in every round.
if(!save.rounds||typeof save.rounds!=='object')save.rounds={};
let searchId=null;
let page,level,found,hints,elapsed,finished,focusUntil=0,focus=null,seq=0,active=true,notice,zoom=1,dx=0,dy=0,fit=1,V=0,U=0,dpr=1,usable=0;
const pointers=new Map();
// Short, locally synthesized toy button and award sounds. No media downloads.
let audio;
const soundOn=()=>save.sound!==false;
function unlockSound(){
 if(!soundOn()||!active)return;
 try{
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)return;
  audio??=new Engine();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function pop(kind='tap'){
 if(!soundOn()||!active||document.hidden||!audio||audio.state!=='running')return;
 try{
  const osc=audio.createOscillator(),volume=audio.createGain(),now=audio.currentTime;
  const [from,to,length,gain]=({tap:[590,280,.044,.032],miss:[230,120,.11,.047],
   pup:[410,990,.18,.065],win:[540,1500,.25,.065],find:[450,980,.11,.067]})[kind];
  osc.type=kind==='pup'?'triangle':'sine';
  osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+length*.83);
  volume.gain.setValueAtTime(.0001,now);volume.gain.exponentialRampToValueAtTime(gain,now+.009);
  volume.gain.exponentialRampToValueAtTime(.0001,now+length);
  osc.connect(volume);volume.connect(audio.destination);osc.start();osc.stop(now+length+.02)
 }catch{}
}
for(const k of ['pointerdown','keydown'])document.addEventListener(k,unlockSound,{capture:true,passive:true});
document.addEventListener('click',ev=>{if(ev.target.closest('button')&&!ev.target.closest('#sound'))pop()},true);
function soundButton(){
 $('sound').textContent=soundOn()?'Sound on':'Sound off';
 $('sound').setAttribute('aria-pressed',String(soundOn()))
}
$('sound').onclick=()=>{save.sound=!soundOn();soundButton();unlockSound();pop();store()};
soundButton();
function cheer(x,y,msg){
 const tag=document.createElement('div'),box=canvas.getBoundingClientRect();
 tag.className='spark';tag.textContent=msg;
 tag.style.left=(box.left+Math.max(67,Math.min(V-67,x)))+'px';
 tag.style.top=(box.top+Math.max(55,y-18))+'px';
 document.body.append(tag);setTimeout(()=>tag.remove(),980)
}

// Scout is painted once at print resolution and shares the scene transform.
function paintPup(out){
 const c=out.getContext('2d'),line='#1d2530',white='#fffaf1',red='#eb4430',gold='#ffc426';
 c.save();c.scale(out.width/100,out.height/100);c.lineJoin=c.lineCap='round';
 function paint(f,w=2.6){c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke()}}
 function d(s,f,w=2.6){const path=new Path2D(s);c.fillStyle=f;c.fill(path);if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(path)}}
 function oval(x,y,a,b,f,w=2.6){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);paint(f,w)}
 oval(51,92,40,5,'#192b3c38',0);
 d('M70 78 Q94 85 92 61 Q95 57 97 65 Q101 94 70 91Z',white);
 d('M31 55 Q70 53 79 77 Q83 92 67 92 H36 Q25 83 31 55Z',white);
 oval(66,77,7,6,line,0);oval(59,68,4,3,line,0);
 d('M31 72 Q24 78 27 85 C16 86 18 95 24 95 H36 Q42 95 41 75 M50 73 L49 85 Q39 96 53 96 H63 Q66 93 62 79',white);
 d('M25 58 L59 56 L56 69 L30 73Z',red);oval(40,73,5,6,gold,2);
 d('M23 30 C10 45 21 69 43 66 C68 70 83 48 65 27Z',white);
 d('M30 31 C6 27 4 65 14 65 Q25 65 30 31Z',line);
 d('M62 29 Q84 29 81 59 Q77 70 68 58Z',line);
 oval(54,42,9,12,line,0);oval(32,43,3.5,5,line,0);oval(33,41,1.4,1.5,white,0);oval(55,42,2.2,2.4,white,0);
 oval(23,49,2,2,line,0);oval(64,52,3,3,line,0);
 d('M32 58 Q38 76 48 62 L47 55Z','#fb7984',2);
 d('M40 49 C21 44 22 66 39 58 C54 67 62 44 40 49Z',white,2);
 oval(39,51,6.2,4,line,0);
 d('M15 32 C12 1 64 -5 72 28Z',gold);
 d('M29 25 Q28 11 37 7 Q25 8 21 28Z','#fff588',0);
 d('M8 32 L74 24 Q84 25 78 31 L11 38 Q2 39 8 32Z',gold);
 d('M34 12 L44 8 L55 12 L55 24 Q48 30 44 30 Q35 27 34 23Z',red,2);
 c.fillStyle=white;c.textAlign='center';c.font='bold 12px sans-serif';c.fillText('39',44.5,23);
 c.restore()
}
const pup=document.createElement('canvas');
pup.width=pup.height=256;paintPup(pup);
for(const el of document.querySelectorAll('.pup'))paintPup(el);
save.paws??={};save.best??={};
let tracking=false;
function settlePup(scene){
 // Look for an opening next to the crowd. Leave the rigs and the complete
 // footprints of their identification patches clear in every round.
 let best=-Infinity;
 for(let i=0;i<90;i++){
  const key=level.n*643+level.round*197+i*109;
  const x=63+(Math.imul(key^0x4726,1741981)>>>0)%(W-126);
  const y=261+(Math.imul(key^0xbe31,147739)>>>0)%(H-349);
  const near=Math.min(...scene.trucks.map(t=>Math.hypot(Math.max(Math.abs(t.anchorX-x)-t.width/2,0),Math.max(Math.abs(t.anchorY-t.height/2-y)-t.height/2,0))));
  const score=-Math.abs(near-74);
  if(score>best){scene.scout={x,y};best=score}
 }
}
function pupStatus(){
 const got=!!save.paws[level.n];
 document.body.classList.toggle('tracking',tracking);
 $('scout').title=tracking?'Return to results':got?'View paw prints':'Spot Scout';
 $('scout').classList.toggle('got',got);
 $('scout').querySelector('span').textContent=tracking?'Finish':got?'Found':'Scout';
 $('scout').setAttribute('aria-label',tracking?'Finish level':got?'Scout found. View paw prints':'Spot Scout the station dog');
 $('track').hidden=got;
}
function drawPup(){
 if(!page.scout||run)return;
 const {x,y}=page.scout;
 ctx.drawImage(pup,x-24,y-24,48,48);
 if(save.paws[level.n]){
  ctx.lineWidth=4;ctx.strokeStyle='#0f6555';ctx.beginPath();ctx.arc(x,y,33,0,Math.PI*2);ctx.stroke()
 }
}
function trail(el,base,entries,highlight=true){
 const nodes=[];
 for(let i=1;i<=10;i++){
  const n=base+i,mark=document.createElement('span');
  mark.className=highlight&&n===level.n?'here':entries[n]?'won':'';
  nodes.push(mark)
 }
 el.replaceChildren(...nodes)
}
function dogClue(){
 const {x,y}=page.scout;
 say('Scout is in the '+['top','middle','bottom'][Math.floor(y*3/H)]+' row, '+['left side','near the center','right side'][Math.floor(x*3/W)]+'.')
}
$('scout').onclick=()=>{
 if(!page||run)return;
 if(tracking){tracking=false;pupStatus();say('');$('results').showModal();return}
 const got=save.paws[level.n];
 $('dogTitle').textContent=got?'Scout found!':'Spot Scout!';
 $('pawRecord').textContent=Object.keys(save.paws).length+' / 100 paw prints';
 $('dogHint').hidden=!!got;
 $('dogBack').textContent=got?'Back to the hunt':'Keep looking';
 trail($('paws'),level.w*10,save.paws,false);
 $('puppy').showModal()
};
$('dogBack').onclick=()=>$('puppy').close();
$('dogHint').onclick=()=>{$('puppy').close();dogClue()};
$('track').onclick=()=>{
 $('results').close();tracking=true;pupStatus();position();say('Find Scout or tap Finish. Your stars are saved.')
};
function stamp(){
 save.paws[level.n]=true;pop('pup');pupStatus();store();draw();
 if(tracking){
  tracking=false;pupStatus();say('');$('results').showModal()
 }else say('Scout spotted! '+Object.keys(save.paws).length+' / 100 paw prints.')
}
function campaignBadge(rating){
 const cleared=Atlas.pages.slice(level.w*10,level.w*10+10).filter(p=>save.stars[p.n]).length;
 let record='';
 if(rating===3&&save.timed&&wholeTime){
  const previous=save.best[level.n];
  if(previous==null||elapsed<previous){save.best[level.n]=elapsed;record=previous!=null?'Personal best!':'Perfect search!'}
  else record='Best '+timeText(previous)
 }
 $('rank').textContent=(record?record+'  ·  ':'')+(cleared===10?'World '+(level.w+1)+' complete!':cleared+' / 10 in '+Atlas.worlds[level.w]);
 trail($('route'),level.w*10,save.stars);
 pupStatus()
}

// Short games borrow the actual page artwork. They never replace a player's
// campaign save, even when a phone suspends the app during a handoff.
let run=null,teamSize=2,wholeTime=true;
const teams=['Red','Blue','Gold','Green'],tints=['#df4535','#3976c6','#ffbf24','#18846d'];
const day=()=>{const now=new Date();return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)};
for(const b of document.querySelectorAll('[data-team]'))b.onclick=()=>{
 teamSize=+b.dataset.team;
 for(const choice of document.querySelectorAll('[data-team]'))choice.setAttribute('aria-pressed',String(+choice.dataset.team===teamSize))
};
function banner(){
 const strip=$('relay').querySelector('canvas'),c=strip.getContext('2d'),bg=page.bg;
 c.drawImage(bg,0,0,bg.width,bg.height*.39,0,0,strip.width,strip.height);
 c.fillStyle='#16293529';c.fillRect(0,0,strip.width,strip.height);
 c.drawImage(pup,755,32,219,219);
 Art.bitmap('r-millstadt').then(im=>{
  if($('relay').open)c.drawImage(im,132,8,603,241)
 })
}
function challenges(){
 if(!page||tracking)return;
 if(run){back();return}
 modal()?.close();banner();
 const best=save.daily?.day===day()?save.daily.stars:0;
 $('dailyScore').textContent=best?'Today’s best · '+best+' / 9 stars':'Three stops · New each day';
 $('relay').showModal()
}
$('family').onclick=challenges;
$('playTogether').onclick=()=>run?leaveRun():challenges();
function game(players){
 const today=day(),daily=players===1,seed=daily?today*37:Math.floor(Math.random()*1e8);
 const stops=Array.from({length:daily?3:players*2},(_,i)=>{
  // Each player gets one early and one late stop. Within each leg the
  // offsets visit distinct scenes in a consistent difficulty range.
  const n=daily?1+i*33+((seed+i*17)%(i===2?34:33)):1+Math.floor(i/players)*50+((seed+i*13)%50);
  const p=Atlas.pages[n-1];
  return {n,round:(seed+i)%3,id:p.wanted[(seed+i*19)%p.wanted.length]}
 });
 store();
 run={players,daily,today,stops,turn:0,points:Array(players).fill(0),misses:0};
 document.body.classList.add('playing');
 $('playTogether').textContent=daily?'End daily hunt':'End relay';
 nextTurn()
}
function nextTurn(){
 run.misses=0;const stop=run.stops[run.turn];
 start(stop.n)
}
function leaveRun(){
 run=null;document.body.classList.remove('playing');
 $('playTogether').innerHTML=icon('family')+' Challenges';
 $('turnHelp').hidden=true;
 $('family').querySelector('span').textContent='Challenges';
 $('family').setAttribute('aria-label','Family relay and daily hunt');
 $('family').title='Family relay and daily hunt';
 start(save.level,true)
}
function runLabel(){
 const {turn,players,daily,points,stops}=run,i=turn%players;
 const name=daily?'Daily hunt':teams[i]+' team';
 $('world').textContent=name+'  ·  '+(turn+1)+' / '+stops.length;
 const worth=Math.max(1,3-hints-run.misses);
 $('family').querySelector('span').textContent=worth+' ★';
 $('family').title=name+' • '+worth+' stars remaining';
 $('family').setAttribute('aria-label','Pause '+name+' • '+worth+' stars remaining');
 $('turnHelp').hidden=false;
 $('turnHelp').textContent=name+' • '+points[i]+' stars earned. Find the rig shown below the scene. Hints and wrong rigs cost a star. This stop is worth '+worth+(worth===1?' star.':' stars.')
}
function endTurn(){
 const {players,daily,points,today,stops,turn}=run,i=turn%players;
 const score=Math.max(1,3-hints-run.misses);
 points[i]+=score;
 run.turn++;
 const done=run.turn===stops.length,next=run.turn%players,high=Math.max(...points);
 const leaders=teams.slice(0,players).filter((_,j)=>points[j]===high);
 if(done&&daily)save.daily={day:today,stars:Math.max(high,save.daily?.day===today?save.daily.stars:0)};
 $('passLabel').textContent=(daily?'Daily hunt':teams[i]+' team')+'   •   +'+score+(score===1?' star':' stars');
 $('passTitle').textContent=done?(daily?(high===9?'Perfect day!':'Route complete!'):leaders.length===1?leaders[0]+' wins!':'It’s a tie!'):
  daily?'Stop '+(run.turn+1)+' of 3':'Pass to '+teams[next];
 $('passCopy').textContent=done?(daily?'Today’s best is '+save.daily.stars+' of 9. Try a new route tomorrow.':leaders.join(' & ')+' earned '+high+' of 6 stars.'):
  'Next up • '+Atlas.pages[stops[run.turn].n-1].title;
 $('ticket').replaceChildren(...points.map((value,j)=>{
  const el=document.createElement('section');
  el.style.setProperty('--team',tints[j]);el.classList.toggle('on',done?value===high:j===next);
  el.innerHTML='<small>'+(daily?'Today':teams[j])+'</small><b>'+value+' ★</b>';return el
 }));
 $('pass').textContent=done?'Play again':daily?'Next stop':'Ready';
 $('pass').onclick=()=>done?game(players):nextTurn();
 $('handoff').showModal();store()
}
$('goRelay').onclick=()=>game(teamSize);
$('goDaily').onclick=()=>game(1);
$('endRun').onclick=leaveRun;

function store(){
 if(level&&!run)save.current=finished?null:{found:[...found],hints,elapsed,searchId,wholeTime};
 try{localStorage.setItem("district39.arcade.find-the-rig."+(KEY),JSON.stringify(save))}catch{persistent=false}
}
function say(s){clearTimeout(notice);$('toast').textContent=s;notice=setTimeout(()=>$('toast').textContent='',2600)}
const timeText=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds)%60).padStart(2,'0');
const elapsedText=()=>timeText(elapsed);
function labels(){
 for(const s of document.querySelectorAll('#targets.many strong')){
  s.style.removeProperty('font-size');
  const size=parseFloat(getComputedStyle(s).fontSize);
  if(s.scrollWidth>s.clientWidth&&s.clientWidth>0){
   s.style.fontSize=Math.max(10,Math.floor(size*s.clientWidth/s.scrollWidth))+'px'
  }
 }
}
function clock(){
 $('timer').querySelector('span').textContent=save.timed?elapsedText():'Off';
 $('timer').setAttribute('aria-pressed',String(!!save.timed));
}
let last=performance.now();
const modal=()=>document.querySelector('dialog[open]');
setInterval(()=>{
 const now=performance.now();
 if(active&&page&&!finished&&!document.hidden&&!modal()&&save.timed){elapsed+=Math.min(now-last,500)/1000;clock()}
 last=now;
 if(focus&&now>focusUntil){focus=null;draw()}
},200);
function clamp(){
 dx=usable>=W*zoom?(usable-W*zoom)/2:Math.min(0,Math.max(usable-W*zoom,dx));
 dy=U>=H*zoom?(U-H*zoom)/2:Math.min(0,Math.max(U-H*zoom,dy))
}
function position(s=fit,x=W/2,y=H/2){
 zoom=Math.min(5.6,Math.max(fit,s));dx=usable/2-x*zoom;dy=U/2-y*zoom;draw()
}
function measure(initial=false){
 const r=canvas.getBoundingClientRect();
 const shapeChanged=Math.abs(V/Math.max(U,1)-r.width/Math.max(r.height,1))>.25;const x=(usable/2-dx)/zoom,y=(U/2-dy)/zoom,q=zoom/fit;
 V=r.width;U=r.height;dpr=Math.min(devicePixelRatio||1,2.5,4100/Math.max(1,V,U));
 // On small screens the zoom strip floats above the canvas. Leave space
 // to bring the entire right edge of the scene out from behind it.
 const strip=document.querySelector('.zoom').getBoundingClientRect();
 usable=strip.top<r.bottom&&strip.bottom>r.top?Math.max(V/2,strip.left-r.left-5):V;
 canvas.width=Math.round(V*dpr);canvas.height=Math.round(U*dpr);fit=Math.min(usable/W,U/H);
 if(initial||shapeChanged){const s=Math.max(V/W,U/H);position(s,W/2,Math.min(H/2,U/(2*s)+35))}
 else position(fit*q,x,y)
}
function draw(){
 clamp();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);if(!page)return;
 ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*dx,dpr*dy);ctx.imageSmoothingEnabled=true;
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();Art.draw(ctx,page);drawPup();ctx.restore();
 if(focus?.area){
  const {x,y,w,h}=focus.area;
  ctx.save();ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,36);
  ctx.lineWidth=6/zoom;ctx.strokeStyle='#142537';ctx.stroke();
  ctx.lineWidth=3.5/zoom;ctx.setLineDash([13/zoom,6/zoom]);ctx.strokeStyle='#ffda24';ctx.stroke();
  ctx.restore()
 }
 for(const t of page.trucks){
  const marked=found.has(t.id);if(!marked&&focus!==t)continue;
  ctx.save();ctx.translate(t.anchorX,t.anchorY-t.height*.47);
  const width=Math.max(6,3.2/zoom);
  ctx.beginPath();ctx.ellipse(0,0,t.width*.57,t.height*.67,0,0,7);ctx.lineWidth=width*1.9;ctx.strokeStyle='#142537';ctx.stroke();
  ctx.lineWidth=width;ctx.strokeStyle=marked?'#7affc9':'#ffda24';ctx.stroke();
  if(marked){ctx.translate(t.width*.4,-t.height*.47);ctx.scale(width/6,width/6);ctx.beginPath();ctx.arc(0,0,23,0,7);ctx.fillStyle='#117359';ctx.fill();ctx.strokeStyle='#fff8e7';ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-3,9);ctx.lineTo(13,-9);ctx.stroke()}
  ctx.restore()
 }
}
function magnify(z,x=usable/2,y=U/2){
 const prev=zoom;zoom=Math.max(fit,Math.min(5.6,z));dx=x-(x-dx)*zoom/prev;dy=y-(y-dy)*zoom/prev;draw()
}
function tap(x,y){
 if(!page||!active||modal()||(finished&&!tracking))return;
 const px=(x-dx)/zoom,py=(y-dy)/zoom;
 if(!run&&Math.abs(px-page.scout.x)<=25&&Math.abs(py-page.scout.y)<=25){
  if(!save.paws[level.n])stamp();else say('Scout already has a paw print here.');
  return
 }
 if(tracking){say('Find the Dalmatian with the yellow helmet.');return}
 const t=page.trucks.find(t=>{
  const a=Math.floor(px-t.x),b=Math.floor(py-t.y);
  return a>=0&&b>=0&&a<t.width&&b<t.height&&t.hit[a+b*t.width]
 });
 if(!t){say('Try a rig. Zoom in to read the markings.');return}
 if(!t.correct||(run&&!level.wanted.includes(t.id))){
  pop('miss');
  if(run){run.misses++;runLabel();say('Look closely! '+Math.max(1,3-hints-run.misses)+' ★ left on this turn.');return}
  say(RIGS[t.id][0]+' · '+RIGS[t.id][1]+'. Keep looking!');return}
 if(found.has(t.id)){say('You’ve already found this one.');return}
 found.add(t.id);focus=null;if(searchId===t.id)searchId=null;cards();draw();finished=found.size===level.wanted.length;
 pop(finished?'win':'find');
 if(finished&&run){say('');endTurn();return}
 if(finished){
  const rating=Math.max(1,3-hints);
  save.rounds[level.n]=(level.round+1)%level.spots.length;
  save.stars[level.n]=Math.max(save.stars[level.n]||0,rating);
  save.level=level.n===Atlas.pages.length?1:level.n+1;
  const dialog=$('results'),end=level.n===Atlas.pages.length,all=Object.keys(save.stars).length===Atlas.pages.length;
  dialog.querySelector('small').textContent='Level '+level.n+'  ·  '+level.title;
  dialog.querySelector('h2').textContent=end&&all?'Every rig found!':found.size>1?'All rigs found!':'You found it!';
  $('stars').innerHTML=stars(rating);$('stars').setAttribute('aria-label',rating+(rating===1?' star':' stars'));
  dialog.querySelector('p').textContent=(save.timed?elapsedText()+'   ·   ':'')+hints+' hint'+(hints===1?'':'s')+'   ·   '+rating+' of 3 stars';
  $('next').textContent=end?'Level map':level.n%10===0?'Next world':'Next level';
  campaignBadge(rating);albumLabel();say('');dialog.showModal()
 }else {say('');cheer(x,y,'Found!  '+found.size+' / '+level.wanted.length)}
 store()
}
function cards(){
 $('targets').replaceChildren();
 const count=level.wanted.length;
 $('targets').className=(count>=3||count===2&&innerWidth<951?'many':'')+(count===2?' pair':'');
 $('count').textContent=found.size+'/'+count;
 for(const id of level.wanted){
  const [name,unit]=RIGS[id],done=found.has(id),bt=document.createElement('button');
  bt.className='target'+(done?' done':'');bt.title=(done?'Found · ':'')+name+' · '+unit+' · Inspect';
  bt.setAttribute('aria-label',bt.title);
  const img=page.trucks.find(t=>t.id===id).im.cloneNode();img.alt='';
  const span=document.createElement('span'),strong=document.createElement('strong');span.textContent=name;
  const small=$('targets').classList.contains('many');
  const short={'Ambulance':'SCCAD','Pediatric Transport':'Pediatric','Training rig':'Training','Support unit':'Support','F-550 Concept':'F-550','Ram Concept':'Ram','International MV':'MV','International 4300':'4300','Tesla Type I':'Tesla I','Air ambulance':'Air','Heritage 147':'147','Braun Classic':'Braun'};
  strong.textContent=unit.includes(' • ')?(small?(name.startsWith('University')?'Univ. City':id==='r-monroe'?'Monroe':id==='r-medstar'?'MedStar':name.split(' ')[0]):unit):(small?short[unit]||unit:unit);span.append(strong);bt.append(img,span);
  bt.onclick=()=>{const d=$('inspect');d.querySelector('h2').textContent=name;d.querySelector('img').src=img.src;d.querySelector('img').alt=name+' '+unit;d.querySelector('p').textContent=unit;d.querySelector('small').textContent=done?'Found':'Find this rig';d.showModal()};
  $('targets').append(bt)
 }
 labels()
}
async function start(n,restore=false){
 const token=++seq;
 modal()?.close();say('');canvas.removeAttribute('data-level');$('loading').hidden=false;page=null;pointers.clear();focus=null;finished=false;
 const base=Atlas.pages[n-1]||Atlas.pages[0];
 tracking=false;
 const stop=run?.stops[run.turn];
 const scene=Atlas.variant(base,stop?stop.round:save.rounds[base.n]);
 level=stop?{...scene,wanted:[stop.id]}:scene;
 if(!run)save.level=level.n;
 $('loading').textContent='Opening the picture book…';
 const prev=restore?save.current:null;wholeTime=!!save.timed&&prev?.wholeTime!==false;searchId=prev?.searchId||null;
 found=new Set(level.wanted.filter(id=>prev?.found?.includes(id)));hints=+prev?.hints||0;elapsed=+prev?.elapsed||0;
 if(found.size===level.wanted.length)found.clear();
 $('world').textContent='World '+(level.w+1)+'   /   '+Atlas.worlds[level.w];$('title').textContent=level.n+'. '+level.title;clock();
 try{
  await document.fonts.load('800 26px Display');
  const picture=await Art.paint(scene);
  if(token!==seq)return;
  page=picture;if(run)runLabel();else{settlePup(page);pupStatus()}cards();measure(true);$('loading').hidden=true;canvas.dataset.level=String(level.n);last=performance.now();store();
  if(!persistent)say('Progress is temporary on this device.')
 }catch(error){$('loading').textContent='Couldn’t open this scene. Choose Restart in the pause menu.';console.error(error)}
}
function map(w=level.w){
 if(run)return;
 const d=$('book');if(!d.open){modal()?.close();d.showModal()}
 const swept=Atlas.pages.slice(w*10,w*10+10).filter(l=>save.paws[l.n]).length;
 $('ribbon').textContent=Atlas.worlds[w]+'  •  '+swept+' / 10 paw prints';
 $('worlds').replaceChildren();$('levels').replaceChildren();
 Atlas.worlds.forEach((name,i)=>{
  if(!Atlas.pages.some(p=>p.w===i))return;
  const b=document.createElement('button');b.textContent=(i+1)+'. '+name;b.dataset.world=i;b.classList.toggle('complete',Atlas.pages.slice(i*10,i*10+10).every(l=>save.stars[l.n]));b.setAttribute('aria-current',String(w===i));b.onclick=()=>map(i);$('worlds').append(b)
 });
 Atlas.pages.filter(l=>l.w===w).forEach(l=>{
  const b=document.createElement('button');b.dataset.level=l.n;b.className=level.n===l.n?'current':'';b.title=l.title;b.setAttribute('aria-label',l.n+'. '+l.title+', '+(save.stars[l.n]||0)+' stars');
  if(save.paws[l.n]){b.classList.add('spotted');b.setAttribute('aria-label',b.getAttribute('aria-label')+', Scout found')}
  if(save.best[l.n]!=null)b.setAttribute('aria-label',b.getAttribute('aria-label')+', best '+timeText(save.best[l.n]));
  b.innerHTML=l.n+'<i>'+stars(save.stars[l.n]||0)+'</i>';b.onclick=()=>start(l.n);$('levels').append(b)
 });
 $('record').textContent=Object.keys(save.stars).length+' / '+Atlas.pages.length+' levels   ·   '+Object.values(save.stars).reduce((a,b)=>a+b,0)+' stars   ·   '+Object.values(save.album).flat().length+' postcard matches'
}
function back(){
 if(Postcards.back())return true;
 if($('handoff').open){leaveRun();return true}
 if(tracking){if(modal())modal().close();else{tracking=false;pupStatus();say('');$('results').showModal()}return true}
 if($('results').open){map();return true}
 if(modal()){modal().close();if(finished&&!run)$('results').showModal();return true}
 if(run)runLabel();$('guide').showModal();return true
}
function exit(){store();window.parent.postMessage("district39:exit",window.location.origin)}
window.district39Back=back;
(function searchRemote(field,choose,pan,scale,usableWidth,unlockSound){
  const cursor=document.createElement('i');
  cursor.id='search-pointer';
  cursor.setAttribute('aria-hidden','true');
  cursor.style.cssText='pointer-events:none;position:fixed;z-index:10;width:22px;height:22px;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #ffdc38;box-shadow:0 0 0 2px #102234,inset 0 0 0 2px #102234';
  document.body.append(cursor);
  let x,y,level,pressed='',next=0,enabled=true,last='',time=0,streak=0;
  const hide=()=>{cursor.hidden=true};
  function reset(){
    hide();
    level=null;pressed=last='';next=0;streak=0;
  }
  reset();
  window.addEventListener('pointerdown',reset,true);
  window.addEventListener('resize',reset);
  window.addEventListener('district39lifecycle',event=>{enabled=event.detail?.active!==false;reset()});
  window.addEventListener('district39arcadeexit',()=>{enabled=false;reset()});
  const focus=button=>{
    hide();
    button?.focus();
    button?.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  const buttons=root=>[...root.querySelectorAll('button:not(:disabled)')].filter(b=>
    !b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
  function select(key){
    if(!enabled||document.hidden||!field.dataset.level)return;
    const accept=key==='Enter',active=document.activeElement;
    const modal=active?.closest('dialog[open]')||[...document.querySelectorAll('dialog[open]')].pop();
    // TV consumes OK before the game's document-level key listener runs.
    if(accept)unlockSound();
    const step=/Left|Up/.test(key)?-1:1;
    const zooming=key==='ZoomIn'||key==='ZoomOut';
    if(modal||active?.matches('button')){
      last='';
      if(zooming&&modal)return;
      const controls=buttons(modal||document),i=controls.indexOf(active);
      if(accept){(controls[i]||controls[0])?.click();return}
      if(!modal&&(zooming||(active.closest('header')&&key==='ArrowDown')||
         (active.closest('footer')&&key==='ArrowUp'))){
        field.focus({preventScroll:true});
      }else{
        focus(controls[i<0?0:(i+step+controls.length)%controls.length]);
        return;
      }
    }
    const bounds=field.getBoundingClientRect();
    const width=usableWidth();
    if(level!==field.dataset.level){
      // Keep the camera where a touch, a hint or the mouse left it.
      level=field.dataset.level;x=width/2;y=bounds.height/2;last='';
    }
    if(zooming)scale(key==='ZoomIn'?1.45:1/1.45,x,y);
    if(!accept&&!zooming){
      // Single nudges have a small step. A held direction crosses a large
      // scene quickly, then scrolls the picture under the ring at an edge.
      const now=performance.now();
      streak=key===last&&now-time<420?streak+1:1;
      time=now;
      const size=Math.min(width,bounds.height);
      const distance=streak===1?4:Math.max(5,Math.round(size/(streak<5?55:30)));
      const horizontal=/Left|Right/.test(key);
      const limit=horizontal?width:bounds.height;
      const to=(horizontal?x:y)+step*distance;
      const edge=Math.min(42,Math.max(15,size*.07));
      const delta=-step*Math.max(32,distance*3);
      const scrolling=(step<0?to<edge:to>limit-edge)&&pan(horizontal?delta:0,horizontal?0:delta);
      if(!scrolling){
        if(horizontal)x=Math.max(2,Math.min(width-2,to));
        else if(to<0||to>bounds.height){
          // Hand off to buttons only after reaching the actual map boundary.
          y=to<0?3:bounds.height-3;
          // Daily and relay hunts hide the campaign map.
          const target=document.getElementById(to<0?'map':'hint');
          focus(target.getClientRects().length?target:document.getElementById('family'));return;
        }else y=to;
      }
    }
    last=key;
    cursor.style.left=(bounds.left+x)+'px';
    cursor.style.top=(bounds.top+y)+'px';
    const showing=!cursor.hidden;
    cursor.hidden=false;
    if(accept&&showing){
      choose(x,y);
      if(document.querySelector('dialog[open]'))hide();
    }
  }
  window.district39SearchKey=select;
  function poll(now){
    if(!enabled||document.hidden)return;
    let pad;
    try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')}catch{return}
    if(!pad){pressed='';return}
    const down=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>=.5;
    const key=down(0)?'Enter':down(7)?'ZoomIn':down(6)?'ZoomOut':
      down(14)||pad.axes[0]<-.55?'ArrowLeft':down(15)||pad.axes[0]>.55?'ArrowRight':
      down(12)||pad.axes[1]<-.55?'ArrowUp':down(13)||pad.axes[1]>.55?'ArrowDown':'';
    if(key&&(key!==pressed||(key!=='Enter'&&now>=next))){
      if(!pressed||key!=='Enter')select(key);
      next=now+(pressed!==key?300:key.startsWith('Zoom')?240:60);
    }
    pressed=key;
    schedule();
  }
  let pending=false;
  function schedule(){
    if(pending)return;
    pending=true;requestAnimationFrame(now=>{pending=false;poll(now)});
  }
  for(const event of ['gamepadconnected','district39lifecycle','pageshow'])window.addEventListener(event,schedule);
  document.addEventListener('visibilitychange',schedule);
  schedule();
})(canvas,tap,(x,y)=>{
      const beforeX=dx,beforeY=dy;
      dx+=x;dy+=y;clamp();
      if(beforeX===dx&&beforeY===dy)return false;
      draw();return true;
    },(factor,x,y)=>magnify(zoom*factor,x,y),()=>usable,unlockSound);
window.addEventListener('district39lifecycle',e=>{active=e.detail?.active!==false;if(!active){pointers.clear();store()}});
window.addEventListener('district39arcadeexit',()=>{active=false;pointers.clear();store()});
window.addEventListener('pagehide',store);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pointers.clear();store()}});
for(const b of document.querySelectorAll('.close,#resume,#inspect .yellow'))b.onclick=back;
for(const d of document.querySelectorAll('dialog'))d.oncancel=e=>{e.preventDefault();back()};
$('again').onclick=()=>{
 save.rounds[level.n]=(level.round+1)%level.spots.length;
 start(level.n)
};
$('retry').onclick=()=>start(level.n);
$('leave').onclick=exit;$('home').onclick=$('pause').onclick=back;
$('timer').onclick=()=>{save.timed=!save.timed;if(!save.timed)wholeTime=false;clock();store();say(save.timed?'Timer on':'Timer off. Take your time!')};
$('map').onclick=$('browse').onclick=()=>map();
function albumLabel(){
 const count=save.album[level.n]?.length||0;
 $('bonus').querySelector('span').textContent='Bonus photo hunt · '+count+' / 20 postcards';
}
$('album').onclick=$('bonus').onclick=()=>{
 if(!page)return;
 const ids=save.album[level.n]??=[];
 Postcards.open(level.n,ids,id=>{ids.push(id);store()},()=>{albumLabel();if(!finished)canvas.focus()})
};
$('next').onclick=()=>level.n===Atlas.pages.length?map():start(level.n+1);
$('hint').onclick=()=>{
 if(tracking){dogClue();return}
 if(!page||finished||focus?.correct)return;
 const t=page.trucks.find(t=>level.wanted.includes(t.id)&&!found.has(t.id));if(!t)return;
 hints++;if(run)runLabel();focusUntil=performance.now()+5800;
 if(searchId!==t.id){
  // Fixed districts prevent the middle of a hint from giving away the rig.
  const col=Math.floor(t.anchorX*3/W),row=Math.floor(t.anchorY*3/H);
  const left=Math.max(12,col*W/3-95),right=Math.min(W-12,(col+1)*W/3+95);
  const top=Math.max(12,row*H/3-95),bottom=Math.min(H-12,(row+1)*H/3+95);
  const area={x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top};
  searchId=t.id;focus={area};
  position(Math.min(usable/(area.w+42),U/(area.h+42)),area.x,area.y);
  say('Search this block. Tap Hint again for the rig.')
 }else{
  focus=t;
  position(Math.min(usable/290,U/205),t.anchorX,t.anchorY-t.height*.5);
  say('Check the rig inside the yellow ring.')
 }
 store()
};
$('plus').onclick=()=>magnify(zoom*1.45);$('minus').onclick=()=>magnify(zoom/1.45);$('fit').onclick=()=>position();
const point=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
function pinch(){
 const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
let moved=false,origin;
// This surface consumes pointerup directly. Suppress the delayed synthetic
// mouse click, which would otherwise land on a just-opened result button.
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
canvas.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);origin=point(e);pointers.set(e.pointerId,origin);moved=pointers.size>1;
};
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return;
 const p=point(e);
 if(pointers.size>1){
  const a=pinch();pointers.set(e.pointerId,p);const b=pinch();moved=true;dx+=b.x-a.x;dy+=b.y-a.y;magnify(zoom*b.d/a.d,b.x,b.y)
 }else{
  if(!moved&&Math.hypot(origin.x-p.x,origin.y-p.y)<5)return;
  moved=true;pointers.set(e.pointerId,p);dx+=p.x-old.x;dy+=p.y-old.y;draw()
 }
};
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return;const p=point(e);
 if(!moved&&!pointers.size&&Math.hypot(origin.x-p.x,origin.y-p.y)<7)tap(p.x,p.y)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=point(e);magnify(zoom*Math.exp(-Math.sign(e.deltaY)*Math.min(.28,Math.abs(e.deltaY)*.005)),p.x,p.y)},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();back();return}
 if(modal()||!page)return;
 const key=e.key;if(['+','=','-','0','h','H'].includes(key))$(key==='-'?'minus':key==='0'?'fit':key.toLowerCase()==='h'?'hint':'plus').click();
 if(key.startsWith('Arrow')){e.preventDefault();dx+=key==='ArrowLeft'?64:key==='ArrowRight'?-64:0;dy+=key==='ArrowUp'?64:key==='ArrowDown'?-64:0;draw()}
});
new ResizeObserver(()=>{if(page){cards();measure()}}).observe(canvas);
start(save.level,true)
})();
