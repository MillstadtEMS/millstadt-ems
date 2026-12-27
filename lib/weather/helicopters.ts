// Public, fixed regional snapshots. Never pass a visitor's request, credentials,
// position, or a dispatch identifier to the aircraft data service.
const region = "https://api.adsb.lol/v2/point/38.46/-90.09/87";
const interval = 180_000; // At most 480 lookups in 24 hours per warm instance.
const byteLimit = 2_000_000;
export const aircraftSource = {
  name: "ADSB.lol",
  url: "https://www.adsb.lol/docs/open-data/api",
  license: "ODbL 1.0",
  licenseUrl: "https://opendatacommons.org/licenses/odbl/1-0/",
} as const;

export type PublicHelicopter = {
  id: string;
  label: string;
  type: string;
  lat: number;
  lon: number;
  positionAt: string;
  provider?: string;
  fleet?: Fleet;
  altitudeFt: number | null;
  speedKt: number | null;
  trackDeg: number | null;
};
export type HelicopterSnapshot = {
  state: "ok" | "limited" | "unavailable";
  now: number;
  checkedAt: string;
  aircraft: PublicHelicopter[];
};

// FAA Part 135 (21 Dec 2026) cross-checked against the registry (22 Dec):
// valid rotorcraft, same tail, serial and model. Do not infer from callsigns.
// https://www.faa.gov/about/officeorg/headquartersoffices/avs/faa-certificated-aircraft-operators-legal-part-135-holders
// https://www.faa.gov/licenses_certificates/aircraft_certification/aircraft_registry/releasable_aircraft_download
// Only six QMLA tails have independent ARCH history. See docs/aircraft-markers.md.
const operatorNames = {
  "arch": "Air Methods LLC · ARCH association",
  "air-evac": "Air Evac EMS Inc.",
  "survival-flight": "Viking Aviation LLC · Survival Flight",
  "air-methods": "Air Methods LLC",
} as const;
type Fleet = keyof typeof operatorNames;
const fleets = new Map<string, Fleet>();
function register(fleet: Fleet, rows: string) {
  for (const key of rows.trim().split(/\s+/)) fleets.set(key, fleet);
}
register("arch", `
  N110SL:A02DCE:EC45 N218AM:A1D746:B407 N223SH:A1EDBE:EC30 N246AM:A24655:B407 N404AM:A4BB89:B407
  N813AM:AB148D:EC30
`);
register("air-evac", `
  N101AE:A00870:B06 N102AE:A00C27:B407 N103AE:A00FDE:B06 N104AE:A01395:B407 N106AE:A01B03:B06
  N107AE:A01EBA:B407 N108AE:A02271:B06 N108GR:A02312:B407 N109GR:A026C9:EC30 N113AE:A0375D:B06
  N118AE:A049F0:B06 N119AE:A04DA7:B06 N12AE:A0515E:B06 N130AE:A07B36:B06 N132AE:A082A4:B06
  N133AE:A0865B:B06 N134AE:A08A12:B06 N138AE:A098EE:B06 N164AE:A1008F:B06 N165AE:A10446:B06
  N166AE:A107FD:B06 N176AE:A12F7C:B06 N1807:A143F9:B06 N1821:A14A95:B06 N190AE:A16830:B407
  N192AE:A16F9E:B06 N193AE:A17355:B407 N196AE:A17E7A:B407 N225AE:A1F399:B06 N228MT:A1FFDE:EC35
  N229AE:A20275:B06 N233AE:A213AA:B06 N239AE:A229F4:B06 N248AE:A24DBC:B06 N24AE:A22DAB:B06
  N269AE:A2A071:B06 N271AE:A2AA38:B06 N277AE:A2C082:B06 N27AE:A2A428:B06 N285AE:A2E093:B06
  N288AE:A2EBB8:B06 N290AE:A2F57F:B06 N292AE:A2FCED:B06 N293AE:A300A4:B06 N294GR:A304FC:B407
  N296AE:A30BC9:B06 N299AE:A316EE:B06 N29AE:A2F326:B06 N311AE:A34A8D:B06 N314AE:A355B2:B06
  N315AE:A35969:B06 N315RX:A35AF1:EC35 N318AE:A3648E:B06 N319AE:A36845:B06 N325AE:A380E8:B06
  N327AE:A38856:B06 N32AE:A36BFC:B06 N334AE:A3A4B0:B06 N336AE:A3AC1E:B06 N337AE:A3AFD5:B06
  N338AE:A3B38C:B06 N342AE:A3C4C1:B407 N345GR:A3D087:B407 N346GR:A3D43E:B407 N355AE:A3F765:B06
  N365AE:A41EE4:B407 N395AE:A49561:B06 N39AE:A48075:B407 N402AE:A4B414:B06 N404AE:A4BB82:B06
  N407AE:A4C6A7:B06 N408AE:A4CA5E:B06 N409AE:A4CE15:B06 N410AE:A4D425:B06 N414AE:A4E301:B06
  N415AE:A4E6B8:B06 N416AE:A4EA6F:B06 N417AE:A4EE26:B06 N418AE:A4F1DD:B06 N420AE:A4FBA4:B06
  N422AE:A50312:B06 N423AE:A506C9:B06 N424AE:A50A80:B06 N426AE:A511EE:B06 N429AE:A51D13:B06
  N430AE:A52323:B06 N431AE:A526DA:B06 N434AE:A531FF:B06 N435AE:A535B6:B06 N436AE:A5396D:B06
  N437AE:A53D24:B06 N438AE:A540DB:B06 N43AE:A520CA:B06 N440AE:A54AA2:B06 N444AE:A5597E:B06
  N445AE:A55D35:B06 N447AE:A564A3:B06 N454AE:A580FD:B06 N460AE:A599A0:B06 N464AE:A5A87C:B06
  N465AE:A5AC33:B06 N467AE:A5B3A1:B06 N469AE:A5BB0F:B06 N471AE:A5C4D6:B06 N473AE:A5CC44:B06
  N479AE:A5E28E:B06 N480AE:A5E89E:B407 N481AE:A5EC55:B407 N483AE:A5F3C3:B06 N484AE:A5F77A:B06
  N485AE:A5FB31:B407 N486AE:A5FEE8:B06 N488AE:A60656:B407 N489AE:A60A0D:B407 N48AE:A5E645:B06
  N491AE:A613D4:B407 N493AE:A61B42:B407 N494AE:A61EF9:B407 N495AE:A622B0:B407 N496AE:A62667:B407
  N497AE:A62A1E:B407 N499AE:A6318C:B407 N524MT:A698EF:EC35 N528MT:A6A7CB:B407 N52AE:A6869A:B06
  N531MT:A6B549:EC35 N539AE:A6D1E1:B06 N53AE:A6AE19:B06 N547AE:A6F1F2:B06 N54AE:A6D598:B06
  N552AE:A706DE:B06 N553AE:A70A95:B06 N558AE:A71D28:B06 N559AE:A720DF:B06 N563AE:A73214:B06
  N567AE:A740F0:B06 N574AE:A75D4A:B06 N588AE:A793A5:B06 N589AE:A7975C:B06 N595AE:A7AFFF:B06
  N59AE:A79B13:B06 N606AH:A7DD91:B407 N63AE:A83B68:B06 N649AE:A886AF:B407 N652AE:A8942D:B407
  N660AE:A8B43E:B407 N661AE:A8B7F5:EC30 N662AE:A8BBAC:EC30 N684AE:A91218:B06 N68AE:A900E3:B06
  N715AE:A98EA5:B407 N726AE:A9B9DB:B407 N727AE:A9BD92:B407 N728AE:A9C149:B407 N729AE:A9C500:B06
  N730AE:A9CB10:B407 N740AE:A9F28F:EC30 N741AE:A9F646:EC30 N773AE:AA7431:B407 N782AE:AA97F9:B06
  N783AE:AA9BB0:B06 N785AE:AAA31E:B06 N794AE:AAC6E6:EC30 N795AE:AACA9D:EC30 N82AH:AB2E8A:EC30
  N83AE:AB5606:B06 N861LH:ABD390:EC30 N862LH:ABD747:EC30 N863LH:ABDAFE:EC30 N870AE:ABF65B:B407
  N871AE:ABFA12:B407 N883AE:AC28FF:EC35 N884AE:AC2CB6:EC35 N886AE:AC3424:B06 N887AE:AC37DB:B06
  N88AE:AC1B81:B06 N891GT:AC49B3:EC30 N894GT:AC54D8:EC30 N897SE:AC60EA:EC30 N906GF:AC8612:B407
  N907GF:AC89C9:B407 N908GF:AC8D80:B407 N911AE:AC9A67:B407 N96AE:AD59D2:B06 N991AE:ADD65F:B06
`);
register("survival-flight", `
  N114SF:A03CA5:B06 N161SF:A0F6FB:B06 N173SF:A125E8:B407 N179SF:A13C32:B407 N184SF:A1511E:B407
  N229SF:A20406:B407 N267SF:A29A94:B407 N314SF:A35743:B407 N3191:A36ABB:B407 N390SF:A4845F:B407
  N407SF:A4C838:B407 N416SF:A4EC00:B407 N464SF:A5AA0D:B407 N519SF:A68474:B407 N561SF:A72C37:B407
  N723SF:A9B047:B407 N749SF:AA158F:B407 N793SF:AAC4C0:B407 N811SF:AB0EA9:B06 N820SF:AB3271:B407
  N834SF:AB68CC:B407 N835SF:AB6C83:B407 N920SF:ACBFC0:B407 N921SF:ACC377:B407 N923SF:ACCAE5:B407
  N932SF:ACEEAD:B407
`);
register("air-methods", `
  N100HN:A00570:EC35 N101HF:A00920:B407 N101VU:A00A59:EC45 N102HN:A00CDE:EC35 N103VU:A011C7:EC45
  N105AM:A01753:B407 N105VU:A01935:EC35 N106VU:A01CEC:EC30 N108LN:A02373:AS50 N108VU:A0245A:EC35
  N109LN:A0272A:AS50 N110VU:A02E21:EC35 N113AH:A03760:EC45 N113AM:A03764:B407 N118LN:A04AF2:AS50
  N11FQ:A02A66:EC30 N11KQ:A02ACA:EC30 N11UQ:A02BAB:EC30 N11XQ:A02BF6:EC30 N11YQ:A02C0F:EC30
  N120AM:A053BE:AS50 N124AM:A0629A:B429 N129AR:A07531:A109 N130KR:A07C22:EC30 N131HN:A07FA4:EC45
  N131LN:A07FEF:EC30 N132HN:A0835B:EC35 N133LN:A0875D:EC30 N134LN:A08B14:EC30 N135AM:A08DD0:B407
  N135CJ:A08DFF:EC35 N135CM:A08E02:EC35 N135ED:A08E2C:EC35 N135HN:A08E80:EC45 N135LC:A08EC1:EC35
  N135LF:A08EC4:EC35 N135NK:A08EFA:EC35 N135TG:A08F74:EC35 N135TJ:A08F76:EC35 N135WJ:A08FC1:EC35
  N136KY:A09273:EC35 N136MF:A09294:EC35 N136VA:A09357:EC35 N137AM:A0953E:EC35 N137HN:A095EE:EC30
  N138AH:A098F1:EC45 N138HN:A099A5:EC35 N139HN:A09D5C:EC35 N139TJ:A09E52:EC35 N142AH:A0AA26:EC45
  N145HC:A0B5F5:EC45 N145LF:A0B643:EC45 N145SJ:A0B6DC:EC45 N145TJ:A0B6F5:EC45 N146HC:A0B9AC:EC45
  N146HH:A0B9B1:EC45 N150AM:A0CA3B:B407 N151AC:A0CDE9:EC30 N151LN:A0CEED:EC30 N152AM:A0D1A9:B407
  N15460:A0DC4E:A139 N155SC:A0DE55:BK17 N158AM:A0E7F3:B407 N159AM:A0EBAA:B407 N160AM:A0F1BA:B407
  N163BF:A0FCF2:EC35 N184AM:A14F94:B407 N189AM:A16227:B407 N193AM:A1735C:B407 N1984S:A188D8:EC45
  N200HN:A192BF:EC35 N208AM:A1AFC7:B407 N208SH:A1B153:EC30 N209LF:A1B472:EC30 N213SH:A1C63F:EC30
  N214AM:A1C86A:B407 N216SH:A1D164:EC30 N222HN:A1E92B:EC35 N222SH:A1EA07:EC30 N223AM:A1EC32:B407
  N224AM:A1EFE9:B407 N229AM:A2027C:B407 N230AH:A20888:AS50 N230AM:A2088C:EC35 N230TJ:A20A32:EC30
  N238AM:A22644:A109 N239SH:A22B87:EC30 N240SH:A23197:EC30 N242SH:A23905:EC30 N244AM:A23EE7:EC35
  N244SH:A24073:EC30 N245AM:A2429E:EC30 N250AM:A2578A:AS50 N250KF:A25865:BK17 N253AM:A262AF:EC35
  N253LF:A263A3:AS50 N255LF:A26B11:AS50 N257AM:A2718B:AS50 N259AM:A278F9:EC30 N25AM:A25531:B407
  N261AM:A282C0:EC35 N267AM:A2990A:AS50 N272MJ:A2AF06:B407 N273AM:A2B1AD:EC35 N274CC:A2B58D:EC45
  N278AM:A2C440:B407 N279AM:A2C7F7:AS50 N284AM:A2DCE3:B407 N28WS:A2CDA7:EC35 N292AM:A2FCF4:B407
  N293AM:A300AB:B407 N300HN:A3200E:EC35 N301AM:A32315:B407 N306LF:A3369C:EC30 N317AM:A360DE:EC30
  N321LN:A3730E:EC35 N325AM:A380EF:EC30 N327CH:A3888B:EC30 N328CH:A38C42:EC30 N329AM:A38FCB:EC30
  N332AM:A39D49:EC30 N335AM:A3A86E:EC30 N336AM:A3AC25:EC30 N338AM:A3B393:B407 N339AM:A3B74A:EC30
  N341AM:A3C111:EC30 N344AM:A3CC36:EC30 N350LF:A3E5CD:AS50 N350MV:A3E5F4:AS50 N353AM:A3EFFE:EC30
  N354CF:A3F3E1:AS50 N355AM:A3F76C:AS50 N355CF:A3F798:AS50 N357AM:A3FEDA:B407 N358AM:A40291:EC30
  N362AH:A413C2:EC35 N365UC:A420A4:EC45 N372AL:A43B44:B407 N372AM:A43B45:B407 N374AL:A442B2:B407
  N382AM:A462C4:EC30 N3831:A468EA:AS50 N383AM:A4667B:B407 N3842:A46CC4:EC35 N388AM:A4790E:EC30
  N390AM:A482D5:EC30 N391LG:A48781:AS50 N398AM:A4A08D:B407 N399LG:A4A539:AS50 N404LL:A4BC82:B407
  N405TJ:A4C0E6:EC35 N407AM:A4C6AE:B407 N407HC:A4C754:B407 N407LS:A4C7AD:B407 N407TX:A4C861:B407
  N408LL:A4CB5E:B407 N408LM:A4CB5F:B407 N408LN:A4CB60:B407 N409LM:A4CF16:B407 N410W:A4D614:EC30
  N418TY:A4F398:AS50 N4204:A4FE83:AS50 N423CH:A506FE:EC35 N425AM:A50E3E:EC30 N4282:A51BF5:AS50
  N429BF:A51D2D:B429 N429HF:A51DC3:B429 N434AM:A53206:B407 N445SL:A55ECB:B407 N4497Y:A56F70:AS50
  N450AM:A57228:B407 N455AM:A584BB:EC35 N458AM:A58FE0:B407 N459AM:A59397:B407 N470RA:A5C292:B407
  N470WC:A5C311:B407 N473RA:A5CDB7:B407 N490H:A610C7:AS50 N491LG:A614D0:AS50 N492AE:A6178B:EC35
  N493LG:A61C3E:AS50 N494LG:A61FF5:AS50 N496LG:A62763:AS50 N504LH:A649CE:EC35 N506LF:A6513A:EC30
  N507AM:A653FD:AS50 N508AM:A657B4:AS50 N527BF:A6A30E:EC35 N528AM:A6A6B2:B407 N529AM:A6AA69:B429
  N530LN:A6B174:EC35 N533AM:A6BB9E:AS50 N533LC:A6BC8F:EC35 N534LN:A6C050:EC35 N535LN:A6C407:EC35
  N53AM:A6AE20:B407 N54178:A6DF11:AS50 N544AM:A6E6D4:AS50 N545KF:A6EB66:EC45 N549AM:A6F967:EC35
  N54HK:A6D64C:B407 N551AM:A7032E:AS50 N551HU:A703E4:EC35 N552TJ:A7088B:EC35 N574AM:A75D51:AS50
  N577LF:A7696A:EC30 N578AM:A76C2D:EC45 N579AM:A76FE4:EC35 N585CH:A788B5:EC45 N586AM:A78C3E:EC35
  N587MH:A79104:EC45 N597LG:A7B869:AS50 N600HN:A7C7FB:EC35 N615LF:A80251:EC35 N624AM:A82525:BK17
  N625PA:A82A16:B407 N629AM:A837B8:AS50 N635TJ:A85201:EC45 N642AM:A86CB5:B407 N645AM:A877DA:B407
  N64UP:A864B2:BK17 N654AM:A89BA2:B407 N660AM:A8B445:B407 N673AM:A8E6E9:B407 N678NC:A8FA9F:EC45
  N686AM:A9198D:B407 N693AM:A935E7:B407 N694AM:A9399E:B407 N696AM:A9410C:B407 N697AM:A944C3:B407
  N703AC:A95FB6:EC30 N712SL:A98516:B429 N728AM:A9C150:EC30 N732HM:A9D334:EC35 N736AM:A9E161:EC30
  N738AM:A9E8CF:EC35 N741AC:A9F644:EC30 N741AM:A9F64D:B407 N743AM:A9FDBB:B407 N759BH:AA3B99:EC45
  N766ME:AA58EA:EC45 N772AL:AA7080:B407 N773AL:AA7437:B407 N775AL:AA7BA5:B407 N776AL:AA7F5C:B407
  N779LF:AA8B76:EC45 N780GS:AA912D:EC30 N781AC:AA9440:B429 N78NC:AA8F5C:EC45 N7940K:AAC943:EC30
  N798AC:AAD5C0:EC30 N7UC:A951A1:A109 N800HN:AAE299:EC35 N805LF:AAF570:AS50 N807LF:AAFCDE:AS50
  N808LF:AB0095:AS50 N810LF:AB0A5C:AS50 N811LV:AB0E21:EC35 N812LV:AB11D8:EC35 N814LN:AB193F:EC35
  N814LV:AB1946:EC45 N814SM:AB19D4:AS50 N817LV:AB246B:EC35 N819LF:AB2BCB:EC35 N81LN:AB080A:EC35
  N831ME:AB5D29:EC35 N852LN:ABAFCD:B407 N855CH:ABBA25:EC30 N861NC:ABD3BD:B429 N862NC:ABD774:B429
  N863NC:ABDB2B:EC35 N864NC:ABDEE2:EC35 N865CH:ABE1A4:EC35 N865NC:ABE299:EC35 N877CR:AC1099:EC35
  N87AM:ABF409:B412 N901CF:AC731B:AS50 N901NM:AC741B:B407 N902CF:AC76D2:AS50 N902CH:AC76D4:MD90
  N902LC:AC7797:MD90 N903CF:AC7A89:AS50 N908AC:AC8CE7:EC35 N908KB:AC8DC7:B429 N910U:AC986D:EC30
  N911AL:AC9A6D:B407 N911BH:AC9A83:EC45 N911CN:AC9AA1:B407 N911DX:AC9AC3:B429 N911ED:AC9ACA:B429
  N911EF:AC9ACC:EC35 N911KX:AC9B59:B429 N911NM:AC9B9A:B429 N911UG:AC9C2B:EC35 N912BF:AC9E38:EC35
  N912CC:AC9E4E:EC45 N912EF:AC9E83:EC35 N913SM:ACA36C:AS50 N914SM:ACA723:AS50 N914TH:ACA738:EC35
  N915AC:ACA941:EC35 N920U:ACBFEC:EC30 N925MD:ACD1D4:B407 N927AM:ACD837:B407 N930U:ACE76B:EC30
  N935AC:ACF83F:EC35 N941AM:AD10EB:B407 N944AM:AD1C10:EC45 N947MD:AD2840:B407 N952AL:AD3C20:EC35
  N953AL:AD3FD7:EC35 N953LF:AD40CC:B429 N954AL:AD438E:EC35 N956AL:AD4AFC:EC35 N956AM:AD4AFD:B407
  N957AL:AD4EB3:EC35 N958AL:AD526A:EC35 N959AL:AD5621:EC35 N971EC:AD87C3:EC35 N972AC:AD8B16:EC45
  N975SC:AD97CB:B407 N979AM:ADA520:EC30 N982LF:ADB392:EC45 N984ME:ADBB18:EC45 N986LF:ADC26E:EC35
  N987RH:ADC6A4:EC45 N98YJ:ADAAFA:B407 N996LF:ADE9ED:A139 N998AM:ADF067:EC35 N99AM:ADD056:B407
  N99YJ:ADD279:B407
`);
// Revalidate the list before this cutoff. Expired data must never brand a pin.
const registrationExpiry = Date.UTC(2027, 5, 1);
function identify(tail: string, address: string, model: string, now: number) {
  // Even a pin retained for the full four-minute window must expire on time.
  const fleet = now + 240_000 < registrationExpiry && fleets.get([tail, address, model].join(":"));
  return fleet ? { fleet, provider: "FAA operator · " + operatorNames[fleet] } : {};
}

// Some reports omit the A7 category. Use exact helicopter designators only
// (FAA JO 7360.1J, Appendix A), independently of the operator lookup above.
const rotorTypes = new Set([
  "A109", "A119", "A139", "AS50", "AS55", "B06", "B06T", "B105", "B212", "B222",
  "B230", "B407", "B412", "B427", "B429", "B430", "B47G", "B47J", "B47T", "B505",
  "B525", "BK17", "EC20", "EC30", "EC35", "EC45", "EC55", "EC75", "H269", "H500",
  "MD52", "MD90", "R22", "R44", "R66", "S76", "S92",
]);

function bounded(value: unknown, min: number, max: number) {
  return typeof value === "number" && value >= min && value <= max ? value : null;
}
function code(value: unknown) {
  return typeof value === "string" && /^[a-z0-9-]{1,10}$/i.test(value.trim()) ? value.trim().toUpperCase() : "";
}
function within100Miles(lat: number, lon: number) {
  const rad = Math.PI / 180;
  const a = Math.sin((lat - 38.46) * rad / 2) ** 2
    + Math.cos(38.46 * rad) * Math.cos(lat * rad) * Math.sin((lon + 90.09) * rad / 2) ** 2;
  return a <= Math.sin(160934.4 / (2 * 6371000)) ** 2;
}

export function publicPositions(payload: unknown, now: number): PublicHelicopter[] {
  if (!payload || typeof payload !== "object" || !("now" in payload) || !("ac" in payload) ||
      !Array.isArray(payload.ac)) throw new Error("Invalid aircraft snapshot");
  // A provider error can arrive with HTTP 200 and an empty aircraft array.
  if ("msg" in payload && payload.msg !== "No error") throw new Error("Aircraft feed error");
  const captured = bounded(payload.now, now - 30_000, now + 2_000);
  if (captured == null) throw new Error("Aircraft snapshot out of date");

  const rows = new Map<string, PublicHelicopter>();
  const withheld = new Set<string>();
  for (const record of payload.ac) {
    if (!record || typeof record !== "object") continue;
    const id = code(record.hex);
    if (!/^[A-F0-9]{6}$/.test(id) || withheld.has(id)) continue;
    // readsb dbFlags bit 1 military, bit 4 PIA, bit 8 LADD. Allow only
    // unflagged or "interesting" alone, including across duplicate observations.
    if ((record.dbFlags !== undefined && record.dbFlags !== 0 && record.dbFlags !== 2) ||
        record.military || record.pia || record.ladd || record.privacy) {
      rows.delete(id);
      withheld.add(id);
      continue;
    }
    const type = code(record.t);
    if (record.category !== "A7" && !rotorTypes.has(type)) continue;
    const lat = bounded(record.lat, -90, 90);
    const lon = bounded(record.lon, -180, 180);
    const age = bounded(record.seen_pos, 0, 60);
    if (lat == null || lon == null || age == null || !within100Miles(lat, lon)) continue;
    const positionMs = Math.min(now, Math.floor(captured - age * 1000));
    if (now - positionMs >= 60_000) continue;
    const positionAt = new Date(positionMs).toISOString();
    const previous = rows.get(id);
    if (previous && previous.positionAt >= positionAt) continue;
    const registration = code(record.r);
    const track = bounded(record.track, 0, 360);
    rows.set(id, {
      id, label: registration || id, type: type || "Helicopter", lat, lon, positionAt,
      altitudeFt: bounded(record.alt_baro, -2000, 60000),
      speedKt: bounded(record.gs, 0, 500),
      trackDeg: track === 360 ? 0 : track,
      ...identify(registration, id, type, now),
    });
  }
  return [...rows.values()];
}

async function readJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty snapshot");
  const bytes: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > byteLimit) {
      await reader.cancel();
      throw new Error("Oversized snapshot");
    }
    bytes.push(value);
  }
  return JSON.parse(Buffer.concat(bytes).toString("utf8"));
}

type Entry = { data: HelicopterSnapshot; expires: number };
function result(state: HelicopterSnapshot["state"], now: number, aircraft: PublicHelicopter[] = [], wait = interval): Entry {
  return {
    data: { state, now, checkedAt: new Date(now).toISOString(), aircraft },
    expires: now + wait,
  };
}

async function load(): Promise<Entry> {
  try {
    // Optional dedicated quota on shared hosting. Never forward request headers
    // or expose a project credential in client code, errors or the snapshot.
    const key = process.env.ADSB_LOL_API_KEY?.trim();
    const response = await fetch(region, {
      method: "GET", credentials: "omit", cache: "no-store", redirect: "error",
      headers: { Accept: "application/json", "User-Agent": "MillstadtEMS.org public weather map", ...(key && { "x-api-key": key }) },
      signal: AbortSignal.timeout(6500),
    });
    if (response.status !== 200) {
      await response.body?.cancel();
      const now = Date.now();
      const retry = response.headers.get("retry-after")?.trim() || "";
      const delay = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - now;
      const wait = Number.isFinite(delay) ? Math.max(interval, Math.min(86_400_000, delay)) : interval;
      return result(response.status === 429 ? "limited" : "unavailable", now, [], wait);
    }
    const payload = await readJson(response);
    const now = Date.now();
    return result("ok", now, publicPositions(payload, now));
  } catch {
    return result("unavailable", Date.now());
  }
}

// Coalesce concurrent CDN misses. Preserve the original timestamp and the
// remaining cache lifetime so another edge cannot renew an old position.
let latest: Entry | undefined;
let loading: Promise<Entry> | undefined;
export async function regionalHelicopters() {
  const now = Date.now();
  if (latest && now >= latest.data.now && now < latest.expires) return latest;
  loading ??= load().then(entry => (latest = entry)).finally(() => { loading = undefined; });
  return loading;
}
