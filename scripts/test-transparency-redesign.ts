import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { publicFinancialDocumentLibrary } from "../lib/financials-hub/public-library";
import { BILLING_ROWS, matchesSearch, documentSearchText, PENDING_SEARCH, reportHref, searchReportSections } from "../lib/financials-hub/transparency-content";
import { TAX_COMPUTATION_DATA } from "../lib/financials-hub/tax-computation-data";
import { notifyCrash, parseCrashInput, CRASH_SUMMARY, type CrashNotice } from "../lib/financials-hub/crash-reporting";

const documents=publicFinancialDocumentLibrary();
test("library navigation and search exclude retired election promotions and keep financial sections",()=>{
  const library=readFileSync("app/financials-information-hub/PublicDocumentLibrary.tsx","utf8");
  assert.doesNotMatch(library,/voter[-_ ]resources|get-out-and-vote|ready to vote|referendum results|election-information/i);
  assert.match(library,/Follow Millstadt EMS/);
  for(const category of ["All documents","Operational"]){
    for(const query of ["voter","ready to vote","referendum results"]){
      assert.deepEqual(searchReportSections(query,category).sectionMatches,[]);
    }
    const {sectionMatches}=searchReportSections("certified ambulance tax extension",category);
    assert.ok(sectionMatches.some(section=>section.id==="district-support"));
  }
});
test("certified 2025 ambulance extension is shown while its correction disclosure stays in the FDMI tab",()=>{
  const overview=readFileSync("app/financials-information-hub/FinancialOverview.tsx","utf8");
  const library=readFileSync("lib/financials-hub/public-library.ts","utf8");
  assert.ok(overview.includes("2025 Certified Ambulance Tax Extension"));
  assert.ok(overview.includes("$278,363.25"));
  assert.ok(!overview.includes("August 29, 2026 at 4:04 PM CDT"));
  assert.ok(!overview.includes("three distributions"));
  assert.ok(library.includes("Correction note (August 29, 2026 at 4:04 PM CDT)"));
  assert.ok(library.includes("three distributions"));
  assert.ok(library.includes("page 57"));
  assert.ok(!overview.includes("Fire District Support"));
});
test("canonical library has 91 unique documents including the draft audit, annual budget pro forma, historical audits, the verified FY 2024–2025 return, FDMI sheet, Illinois records, and money-market statements",()=>{
  assert.equal(documents.length,91);
  assert.equal(new Set(documents.map(d=>d.downloadUrl)).size,91);
  assert.equal(documents.filter(d=>d.kind==="form_990").length,23);
  assert.equal(documents.filter(d=>d.kind==="irs_record").length,1);
  assert.ok(!documents.some(d=>d.kind==="form_990"&&[2018,2026].includes(d.filingYear!)));
  assert.ok(documents.every(d=>!d.attachmentOf));
});
test("ILAG letter of good standing is published under the requested label",()=>{
  const letter=documents.find(d=>d.id==="ilag-letter-of-good-standing-2026-09-24");
  assert.ok(letter);
  assert.equal(letter.title,"ILAG Letter of Good Standing");
  assert.equal(letter.pageCount,1);
  assert.equal(letter.dateLabel,"Letter dated September 24, 2026");
  assert.equal(createHash("sha256").update(readFileSync(`public${letter.downloadUrl}`)).digest("hex"),"afdd24c6d88283fb23a3172aae5cbcc226e977b7a2c1da4368de0b8ea68a8812");
});
test("2026 Illinois annual report is published unchanged and FDMI-specific copy stays inside its disclosure",()=>{
  const report=documents.find(d=>d.id==="state-of-illinois-domestic-corporation-annual-report-2026");
  assert.ok(report);
  assert.equal(report.title,"2026 State of Illinois Domestic Corporation Annual Report");
  assert.equal(report.pageCount,2);
  assert.equal(report.dateLabel,"Filed June 17, 2026");
  assert.equal(createHash("sha256").update(readFileSync(`public${report.downloadUrl}`)).digest("hex"),"23fc1ae5ff8b3ddb19de871fefa2fba86ea363f58e06c88c8c019415ec50841a");
  const page=readFileSync("app/financials-information-hub/PublicDocumentLibrary.tsx","utf8");
  assert.match(page,/settlements\.map\(d=><Disclosure/);
  assert.match(page,/corporateAnnualReports\.map\(d=><Disclosure/);
  assert.doesNotMatch(page,/settlements\.map\(d=><DocumentRow/);
});
test("three money-market source documents open through one combined PDF and one collapsible disclosure",()=>{
  const statement=documents.find(d=>d.id==="money-market-account-2023-01-31-to-2026-08-31");
  assert.ok(statement);
  assert.equal(documents.filter(d=>d.id.startsWith("money-market-")).length,1);
  assert.equal(statement.title,"Money Market Account 01/31/2023 - 08/31/2026");
  assert.equal(statement.periodLabel,"January 31, 2023 through August 31, 2026");
  assert.equal(statement.pageCount,47);
  assert.equal(statement.statusLabel,"Approved public report");
  assert.match(statement.note ?? "",/Account numbers are redacted/);
  assert.match(statement.note ?? "",/two previously posted statement pages followed by the 45-page itemized statement packet/);
  assert.equal(statement.disclaimer,"Since 2023, Millstadt Ambulance Service has used money-market savings to keep sufficient funds available for payroll. Two differently noted transfers were temporary: $30,000 withdrawn February 12, 2024 as “transfer funds” was returned October 9, 2024 as “deposit return,” and $18,000 withdrawn July 31, 2025 as “Mediclaims” was returned August 5, 2025. A $25,000 truck down payment on May 15, 2025 came from savings so the required payment would not leave insufficient funds for payroll.");
  assert.equal(createHash("sha256").update(readFileSync(`public${statement.downloadUrl}`)).digest("hex"),"f29e958f4b6ee74b60d75d59ee2ffc502f2e6f8e6796f459606afacd7c037917");
  const page=readFileSync("app/financials-information-hub/PublicDocumentLibrary.tsx","utf8");
  assert.match(page,/moneyMarketStatements\.map\(d=><Disclosure/);
  assert.match(page,/Combined PDF · 3 source documents/);
  assert.match(page,/d\.disclaimer \? <p className=\{styles\.categoryNote\}>/);
  assert.ok(page.indexOf("<DocumentRow document={d}")<page.indexOf("d.disclaimer ? <p"));
});
test("both fiscal-year dash variants match the pending return, draft audit, and both 2025–2026 pay reports",()=>{
  for(const query of ["2025-2026","2025–2026"]){
    assert.ok(matchesSearch(PENDING_SEARCH,query));
    assert.deepEqual(documents.filter(d=>matchesSearch(documentSearchText(d),query)).map(d=>d.id).sort(),["annual-audit-fy-2025-2026","jennifer-goetz-fy-2025-2026","kenneth-james-fy-2025-2026"]);
  }
});
test("tax years, certified rates and EAV are searchable independently",()=>{
  for(const d of documents.filter(d=>d.kind==="tax_computation")) {
    assert.ok(matchesSearch(documentSearchText(d),String(d.filingYear)));
    assert.ok(matchesSearch(documentSearchText(d),d.taxData!.certifiedRate));
    assert.ok(matchesSearch(documentSearchText(d),"Rate Setting EAV"));
    assert.ok(matchesSearch(documentSearchText(d),d.taxData!.rateSettingEav));
  }
});
test("file metadata and genuine attachment titles are indexed",()=>{
  assert.equal(documents.filter(d=>matchesSearch(documentSearchText(d),'PDF')).length,91);
  const attachment={...documents[0],title:'Approved annual attachment',attachmentOf:'source-parent'};
  assert.ok(matchesSearch(documentSearchText(attachment),'Approved annual attachment'));
  assert.ok(matchesSearch(documentSearchText(attachment),'Attachments'));
});
test("tax data preserves the visually checked source row and exact precision",()=>{
  const extracted=JSON.parse(readFileSync("scripts/fixtures/financials-tax-source-extraction.json","utf8"));
  assert.equal(TAX_COMPUTATION_DATA.length,22);
  for(const data of TAX_COMPUTATION_DATA){
    const original=extracted.find((r:{year:number})=>r.year===data.year);
    const values=original.row.trim().split(/\s+/).slice(2);
    assert.equal(data.certifiedRate,values[4]);
    assert.equal(data.extensionAfterTifEz,values[6]);
    assert.equal(data.rateSettingEav,original.eav.trim().split(/\s+/).at(-1));
    assert.equal(data.sourcePage,Number(original.printedPage));
  }
  assert.equal(TAX_COMPUTATION_DATA[0].certifiedRate,"0.0900");
  assert.equal(TAX_COMPUTATION_DATA[0].extensionAfterTifEz,"$278,363.25");
  assert.equal(TAX_COMPUTATION_DATA[0].rateSettingEav,"309,292,503");
});
test("billing arithmetic and exact supplied revenues",()=>{
  assert.deepEqual(BILLING_ROWS.map(r=>r.revenue),["$296,850.31","$356,491.15","$598,688.61"]);
  for(const r of BILLING_ROWS)assert.equal(Number(r.runs.replaceAll(",",""))-Number(r.transfers),Number(r.nonTransfer));
});
test("four management PDFs match the verified supplied-source hashes",()=>{
  const sha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
  // Captured from the exact supplied PDFs after byte-for-byte verification.
  const approvedHashes:Record<string,string>={
    "KJ FY 25 26.pdf":"48884bec0dff71d10f28a2381f3ba88d096ad7188b1a7712906434fad87d755b",
    "KJ FY 24 25.pdf":"ef2fcf88b2281c0058a0224ebeb5bb736341af7c4de4974ecda7783381a1ab71",
    "JG FY 25 26.pdf":"fa07379f256ca6da3a968b6375fff03aaa6a044d50886f11cdba0b371e49cadb",
    "JG FY 24 25.pdf":"df0c92b77c9f08d9380a2dea5f91fe284e4dc50a8092f582808f0ff04e14a54f",
  };
  for(const d of documents.filter(d=>d.kind==="management_pay")){
    const prefix=d.employee==="Kenneth James"?"KJ":"JG";
    const suffix=d.filingYear===2026?"25 26":"24 25";
    assert.equal(approvedHashes[`${prefix} FY ${suffix}.pdf`],sha("public"+d.downloadUrl));
    assert.equal(d.pageCount,d.employee==="Kenneth James"&&d.filingYear===2025?2:3);
  }
});
test("reports are correctly encoded drafts to the approved recipient",()=>{
  for(const document of [...documents,undefined]) {
    const link=new URL(reportHref(document));
    assert.equal(link.pathname,"webdev@millstadtems.org");
    assert.ok(link.searchParams.get("body")?.includes("https://www.millstadtems.org/financials-information-hub"));
    if(document)assert.ok(link.searchParams.get("subject")?.includes(document.title));
  }
});
test("crash input rejects private payload fields and arbitrary browser strings",()=>{
  assert.deepEqual(parseCrashInput({browserClass:"Safari"}),{browserClass:"Safari"});
  assert.equal(parseCrashInput({browserClass:"Safari",stack:"secret"}),null);
  assert.equal(parseCrashInput({browserClass:"token?secret=1"}),null);
});
test("crash reporting is deduplicated, bounded and mocked; no real email",async()=>{
  const notices:CrashNotice[]=[];const reservations=new Set<string>();let now=0;
  const dependencies={enabled:true,release:"safe-build",now:()=>now,newId:()=>"mock-error-id",reserve:async(key:string)=>{if(reservations.has(key))return false;reservations.add(key);return true;},send:async(notice:CrashNotice)=>{notices.push(notice);}};
  assert.equal((await notifyCrash({browserClass:"Chrome"},dependencies)).status,"sent");
  assert.equal((await notifyCrash({browserClass:"Firefox"},dependencies)).status,"deduplicated");
  assert.equal(notices.length,1);assert.equal(notices[0].summary,CRASH_SUMMARY);
  assert.deepEqual(Object.keys(notices[0]).sort(),["browserClass","errorId","publicRoute","release","summary","timestamp"]);
  now=900001;assert.equal((await notifyCrash({browserClass:"Other"},dependencies)).status,"sent");
  assert.equal((await notifyCrash({browserClass:"Other"},{...dependencies,enabled:false})).status,"disabled");
  assert.equal((await notifyCrash({browserClass:"Other"},{...dependencies,reserve:async()=>{throw Error("no db");}})).status,"unavailable");
  assert.equal((await notifyCrash({browserClass:"Other"},{...dependencies,reserve:async()=>true,send:async()=>{throw Error("mail failure");}})).status,"unavailable");
});
test("visitors cannot obtain the live ledger from the financial library or its search index",()=>{
  const library=readFileSync("app/financials-information-hub/PublicDocumentLibrary.tsx","utf8");
  assert.doesNotMatch(library,/AnnualCallSummary|liveCalls|\/api\/cad\//);
  for(const category of ["Operational","All documents"]){
    for(const query of ["Annual 911 call volume","annual-call-volume"]){
      assert.deepEqual(searchReportSections(query,category).sectionMatches,[]);
    }
  }
});
