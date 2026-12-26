# Air medical helicopter markers

A marker shows a reported position. The fleet label identifies an operator in a dated FAA list. An aircraft can move between programs, fly for maintenance or serve as a spare. **Confirm each flight through dispatch.** A marker cannot establish a base, assignment, destination or willingness to accept a request. A missing marker can also reflect coverage gaps or filtering.

## Matching rules

The December 2026 reference list contains **548 distinct helicopters nationwide**. The regional maps use [ADSB.lol](https://www.adsb.lol/docs/open-data/api) positions under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Only positions less than 60 seconds old and within 100 statute miles of Millstadt qualify when the server processes a snapshot.

| Fleet value | FAA Part 135 operator | Aircraft | Marker meaning |
| --- | --- | ---: | --- |
| `arch` | Air Methods LLC (QMLA) | 6 | Documented ARCH association |
| `air-methods` | Air Methods LLC (QMLA) | 331 | Program unspecified |
| `air-evac` | Air Evac EMS Inc. (EVCA) | 185 | Air Evac Lifeteam |
| `survival-flight` | Viking Aviation LLC (2VKA) | 26 | Survival Flight |

The server trims and capitalizes the registration, six-digit hexadecimal ICAO address and aircraft type code. All three must match one row. The server sets `fleet` and `provider` itself. A callsign, registration suffix, owner, nearby base or provider name in the incoming feed cannot establish a match.

The public weather map and Ten-Eight Tools can also show other helicopters without a fleet label. The public endpoint withholds records flagged for military use, privacy or unknown restrictions, including flagged duplicates. The Ten-Eight crew map includes only matches. Flight acceptance is a separate staff report in Ten-Eight.

## Sources and verification

The [FAA Part 135 operator list](https://www.faa.gov/about/officeorg/headquartersoffices/avs/faa-certificated-aircraft-operators-legal-part-135-holders) dated December 21, 2026 identifies the certificate holder. The [FAA aircraft registry](https://www.faa.gov/licenses_certificates/aircraft_certification/aircraft_registry/releasable_aircraft_download) dated December 22 supplies registration status and the ICAO address. Registered owners may differ from operators. The [NTSB operator record](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=6120.1+N184SF+CEN23LA053_Redacted-Rel.pdf&ID=15393678#page=4) connects Viking Aviation's 2VKA certificate to Survival Flight.

[Air Methods](https://www.airmethods.com/air-medical/program/arch-air-medical/) operates ARCH in Illinois and Missouri. Only the following six registrations have separate ARCH evidence in the Flightradar24 aircraft histories reviewed for this list. Those histories document an association and may change. The maps do not query Flightradar24.

| Aircraft history | ICAO address | Type code |
| --- | --- | --- |
| [N110SL](https://www.flightradar24.com/data/aircraft/N110SL) | A02DCE | EC45 |
| [N218AM](https://www.flightradar24.com/data/aircraft/n218am) | A1D746 | B407 |
| [N223SH](https://www.flightradar24.com/data/aircraft/N223SH) | A1EDBE | EC30 |
| [N246AM](https://www.flightradar24.com/data/aircraft/N246AM) | A24655 | B407 |
| [N404AM](https://www.flightradar24.com/data/aircraft/N404AM) | A4BB89 | B407 |
| [N813AM](https://www.flightradar24.com/data/aircraft/N813AM) | AB148D | EC30 |

The marker colors reference [ARCH](https://www.airmethods.com/air-medical/program/arch-air-medical/), [Air Evac Lifeteam](https://www.lifeteam.net/about/our-fleet) and [Survival Flight](https://www.survivalflightinc.com/air-ems/). Individual aircraft paint schemes can vary.

## Updating the list

The matching cutoff is **June 1, 2027 at 00:00 UTC**. Before extending it, repeat the following checks.

1. Download current FAA operator and registration files. Join by registration, verify the serial number and model, and keep valid rotorcraft whose registrations cover the proposed period. Check that each registration and address occurs only once.
2. Review program evidence independently. Keep Air Methods aircraft generic when ARCH evidence is missing or uncertain. In this snapshot N328CH is generic, N281AE and N132LN lack a matching operator entry, and N836SF lacks a matching registry entry.
3. Update both lists together in Ten-Eight `src/air-traffic.ts` and the public site `lib/weather/helicopters.ts`. Compare the complete lists, then update the dates, counts, exclusions and tests in both repositories.
4. Run `node --test tests/air-traffic.test.ts tests/air-crew-traffic.test.ts` in Ten-Eight and `node --import tsx --test scripts/test-helicopters.ts` in the public site. The tests use simulated traffic and do not contact dispatch.
