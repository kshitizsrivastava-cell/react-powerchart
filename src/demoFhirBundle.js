/**
 * demoFhirBundle.js
 * ──────────────────
 * Real FHIR R4 Bundle for the Docstribe AI demo case.
 *
 * Patient:   DEMO, PATIENT  | DOB 01/01/1958 (Age 68) | Male
 * MRN:       00000001        | FIN: 2026-0415-1847
 * Payer:     Medicare FFS    | Plan: Medicare Part A + B
 * Attending: Dr. Anil Patel, MD
 *
 * Clinical scenario:
 *   Septic shock (R65.21) + AKI (N17.9) + Septic Acute Encephalopathy (G93.41)
 *   + Community-acquired pneumonia (J18.9) + UTI E. coli ESBL+ (N39.0 / B96.20)
 *   + Metabolic acidosis (E87.2)
 *
 * Meds:  Norepinephrine 0.08 mcg/kg/min IV | Vancomycin 1.5g IV | Pip/Tazo 2.25g IV
 *        NS 1050 mL bolus (2 x 1050 mL) | Meropenem (pending ESBL result)
 *
 * Labs:  WBC 18.4 | Lactate 4.2→2.1 | Creatinine 2.8→2.5 (baseline 1.4)
 *        PCT 8.7→5.2 | Bicarb 16 | pH 7.28 | Temp 39.5°C | HR 112 | SpO2 92%
 *        RR 24 | BP 88/52 | GCS 13 | MAP 64
 *
 * Imaging: CT chest — bibasilar infiltrates; CXR — bilateral lower lobe opacities
 * Cultures: Urine E.coli ESBL+ >100K CFU/mL → Meropenem sensitive
 *           Blood cultures ×2 — negative at 48h
 */

export const DEMO_CLINICAL_NOTE = `
OBSERVATION NOTE — ATTENDING PHYSICIAN ASSESSMENT

DATE: 04/15/2026  TIME: 14:30
PATIENT: DEMO, PATIENT  | MRN: 00000001 | FIN: 2026-0415-1847
DOB: 01/01/1958 | AGE: 68 | SEX: Male
ATTENDING: Dr. Anil Patel, MD | SERVICE: Internal Medicine
PAYER: Medicare FFS

CHIEF COMPLAINT: Fever, altered mental status, hypotension — presented to ED 08:15 AM

HISTORY OF PRESENT ILLNESS:
68-year-old male with PMH of hypertension, type 2 diabetes, and CKD Stage 2 (baseline
Cr 1.4 mg/dL) presenting with a 2-day history of productive cough, subjective fever,
dysuria, and progressive confusion. Per family, patient was found obtunded at home this
morning. EMS noted BP 84/50, HR 118, Temp 39.8°C, SpO2 88% on room air. Initial 2L NS
bolus in the field.

In the ED, patient was febrile to 39.5°C, tachycardic at 112 bpm, hypotensive at 88/52
(MAP 64 after 2100 mL NS resuscitation), RR 24, SpO2 92% on 4L nasal cannula. GCS 13
(E4V4M5). Point-of-care lactate 4.2 mmol/L.

Sepsis protocol activated. Blood cultures ×2 drawn. Urine culture obtained (UA with
large bacteria, >50 WBC, positive nitrites/leukocyte esterase). CXR demonstrated
bilateral lower lobe opacities. CT chest without contrast confirmed bibasilar consolidative
infiltrates with air bronchograms, consistent with pneumonia.

Vancomycin 1.5g IV and Piperacillin-Tazobactam 2.25g IV empirically initiated.
Norepinephrine initiated at 0.08 mcg/kg/min via central venous catheter (right subclavian)
for vasopressor-dependent septic shock.

ASSESSMENT AND PLAN:
1. SEPTIC SHOCK (R65.21) — Vasopressor-dependent. Source: urosepsis vs HAP.
   Cultures pending. Continue norepinephrine, target MAP >65. Lactate trending: 4.2 → 2.1
   mmol/L after 6h resuscitation.

2. ACUTE KIDNEY INJURY (N17.9) — Creatinine 2.8 mg/dL (baseline 1.4 mg/dL).
   KDIGO Stage 2. Pre-renal/sepsis-related. IVF resuscitation ongoing. Foley placed,
   urine output monitoring. Nephrology aware.

3. SEPTIC ENCEPHALOPATHY (G93.41) — GCS 13, patient confused but arousable.
   No focal neurological deficits. CT head negative for acute intracranial pathology.

4. COMMUNITY-ACQUIRED PNEUMONIA (J18.9) — Bilateral lower lobe consolidation on CT
   chest. Empiric coverage with Pip/Tazo. Procalcitonin 8.7 ng/mL (initial).

5. URINARY TRACT INFECTION — E. coli ESBL-positive on urine culture >100K CFU/mL.
   Blood cultures ×2 negative at 48h. De-escalating to Meropenem 1g IV q8h per
   Infectious Disease recommendation. Pip/Tazo discontinued.

6. METABOLIC ACIDOSIS (E87.2) — VBG pH 7.28, Bicarb 16 mEq/L, BE -8.
   Etiology: lactic acidosis from sepsis + uremia contribution. Improving with
   resuscitation (lactate trend favorable).

VITALS TREND:
08:15 — BP 84/50 | HR 118 | Temp 39.8°C | SpO2 88% RA | RR 26 | GCS 12
12:00 — BP 88/52 | HR 112 | Temp 39.5°C | SpO2 92% 4L | RR 24 | GCS 13
18:00 — BP 96/60 | HR 104 | Temp 38.8°C | SpO2 94% 3L | RR 20 | GCS 14

LABS (08:30):
WBC 18.4 K/µL | Hgb 11.2 g/dL | Plt 98 K/µL
Na 134 | K 4.8 | Cl 98 | Bicarb 16 | BUN 42 | Cr 2.8 | Glucose 198
LFTs: AST 52 / ALT 38 / Alk Phos 110 / Total Bilirubin 1.8
INR 1.4 | PTT 38
Lactate 4.2 mmol/L → 2.1 mmol/L (6h)
Procalcitonin 8.7 ng/mL → 5.2 ng/mL (day 2)
VBG: pH 7.28 | pCO2 32 | pO2 58 | HCO3 16 | BE -8 | SpO2 89%

MEDICATIONS:
- Norepinephrine 0.08 mcg/kg/min IV continuous (right subclavian CVC)
- Vancomycin 1.5g IV q12h (switched to Meropenem per ID)
- Meropenem 1g IV q8h (targeted for E. coli ESBL per ID recs)
- Piperacillin-Tazobactam 2.25g IV q6h (discontinued after culture)
- Normal Saline 1050 mL IV bolus ×2 (total 2100 mL)
- Insulin infusion 2 units/h (glucose management)
- Metoprolol 12.5mg PO held (hypotensive)

PROCEDURES PERFORMED:
- Right subclavian central venous catheter insertion (02/16/2026 09:15)
- Arterial line, right radial (02/16/2026 09:30)
- IV medication administration via central vein — continuous vasopressor
- Foley catheter insertion

ALLERGIES: Penicillin (rash)

ASSESSMENT:
68-year-old male with septic shock secondary to ESBL E. coli urosepsis and
community-acquired pneumonia, complicated by AKI (KDIGO Stage 2), septic
encephalopathy, and metabolic acidosis. Vasopressor-dependent. Clinical trajectory
improving on targeted antibiotics and resuscitation. Meets criteria for inpatient
admission under Two-Midnight rule — expected clinical course requires ≥2 nights
of continuous monitoring, IV vasopressors, and IV antibiotics.

PLAN: Admit inpatient. ICU-level monitoring. Repeat labs at 12h. ID follow-up.
Nephrology following for AKI management.

Electronically signed: Dr. Anil Patel, MD  04/15/2026 15:05
`.trim();

export const DEMO_FHIR_BUNDLE = {
  resourceType: "Bundle",
  id: "docstribe-demo-bundle-001",
  type: "collection",
  timestamp: "2026-04-15T14:30:00Z",
  entry: [
    // ── Patient ────────────────────────────────────────────────────────────────
    {
      fullUrl: "urn:uuid:patient-demo-001",
      resource: {
        resourceType: "Patient",
        id: "patient-demo-001",
        identifier: [
          { system: "http://hospital.demo/mrn", value: "00000001", use: "official" },
          { system: "http://hospital.demo/fin", value: "2026-0415-1847", use: "secondary" },
        ],
        name: [{ family: "DEMO", given: ["PATIENT"], use: "official" }],
        gender: "male",
        birthDate: "1958-01-01",
        address: [{ city: "Demo City", state: "NY", postalCode: "10001" }],
        communication: [{ language: { coding: [{ code: "en" }] }, preferred: true }],
      },
    },

    // ── Practitioner ───────────────────────────────────────────────────────────
    {
      fullUrl: "urn:uuid:practitioner-patel",
      resource: {
        resourceType: "Practitioner",
        id: "practitioner-patel",
        name: [{ family: "Patel", given: ["Anil"], prefix: ["Dr."], suffix: ["MD"] }],
        identifier: [{ system: "http://hl7.org/fhir/sid/us-npi", value: "1234567890" }],
      },
    },

    // ── Encounter ──────────────────────────────────────────────────────────────
    {
      fullUrl: "urn:uuid:encounter-demo-001",
      resource: {
        resourceType: "Encounter",
        id: "encounter-demo-001",
        status: "in-progress",
        class: {
          system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
          code: "IMP",
          display: "inpatient encounter",
        },
        type: [
          {
            coding: [
              {
                system: "http://snomed.info/sct",
                code: "11429006",
                display: "Consultation",
              },
            ],
          },
        ],
        subject: { reference: "urn:uuid:patient-demo-001" },
        participant: [
          {
            type: [
              {
                coding: [
                  {
                    system: "http://terminology.hl7.org/CodeSystem/v3-ParticipationType",
                    code: "ATND",
                    display: "attender",
                  },
                ],
              },
            ],
            individual: { reference: "urn:uuid:practitioner-patel", display: "Dr. Anil Patel, MD" },
          },
        ],
        period: { start: "2026-04-15T08:15:00Z" },
        reasonCode: [
          {
            coding: [
              {
                system: "http://snomed.info/sct",
                code: "76571007",
                display: "Septic shock",
              },
            ],
            text: "Septic shock, AKI, altered mental status",
          },
        ],
        hospitalization: {
          admitSource: {
            coding: [
              {
                system: "http://terminology.hl7.org/CodeSystem/admit-source",
                code: "emd",
                display: "From accident/emergency department",
              },
            ],
          },
        },
        serviceType: {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/service-type",
              code: "57",
              display: "Internal Medicine",
            },
          ],
        },
      },
    },

    // ── Coverage (Medicare FFS) ────────────────────────────────────────────────
    {
      fullUrl: "urn:uuid:coverage-medicare-001",
      resource: {
        resourceType: "Coverage",
        id: "coverage-medicare-001",
        status: "active",
        type: {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
              code: "RETIRE",
              display: "retiree health program",
            },
          ],
          text: "Medicare FFS",
        },
        subscriber: { reference: "urn:uuid:patient-demo-001" },
        beneficiary: { reference: "urn:uuid:patient-demo-001" },
        relationship: {
          coding: [{ system: "http://terminology.hl7.org/CodeSystem/subscriber-relationship", code: "self" }],
        },
        payor: [
          {
            identifier: { system: "http://hl7.org/fhir/sid/us-medicare", value: "1EG4-TE5-MK72" },
            display: "Centers for Medicare & Medicaid Services (CMS) — Medicare FFS",
          },
        ],
        class: [
          { type: { coding: [{ code: "group" }] }, value: "Medicare Part A", name: "Hospital Insurance" },
          { type: { coding: [{ code: "plan" }] }, value: "Medicare Part B", name: "Medical Insurance" },
        ],
      },
    },

    // ── Allergy (Penicillin) ───────────────────────────────────────────────────
    {
      fullUrl: "urn:uuid:allergy-pen-001",
      resource: {
        resourceType: "AllergyIntolerance",
        id: "allergy-pen-001",
        clinicalStatus: {
          coding: [{ system: "http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical", code: "active" }],
        },
        type: "allergy",
        category: ["medication"],
        criticality: "low",
        code: {
          coding: [
            { system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "7980", display: "Penicillin" },
          ],
          text: "Penicillin",
        },
        patient: { reference: "urn:uuid:patient-demo-001" },
        reaction: [
          {
            manifestation: [
              { coding: [{ system: "http://snomed.info/sct", code: "271807003", display: "Skin rash" }] },
            ],
            severity: "mild",
          },
        ],
      },
    },

    // ── Conditions ────────────────────────────────────────────────────────────

    // Septic shock
    {
      fullUrl: "urn:uuid:condition-sep-shock",
      resource: {
        resourceType: "Condition",
        id: "condition-sep-shock",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "R65.21", display: "Severe sepsis with septic shock" }],
          text: "Septic shock",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "Vasopressor-dependent. Source: urosepsis + pneumonia." }],
      },
    },

    // AKI
    {
      fullUrl: "urn:uuid:condition-aki",
      resource: {
        resourceType: "Condition",
        id: "condition-aki",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "N17.9", display: "Acute kidney failure, unspecified" }],
          text: "Acute Kidney Injury — KDIGO Stage 2",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "Creatinine 2.8 mg/dL, baseline 1.4 mg/dL. 2× baseline = KDIGO Stage 2." }],
      },
    },

    // Septic encephalopathy
    {
      fullUrl: "urn:uuid:condition-sae",
      resource: {
        resourceType: "Condition",
        id: "condition-sae",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "G93.41", display: "Metabolic encephalopathy" }],
          text: "Septic Acute Encephalopathy",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "GCS 13. No structural etiology on CT head. Consistent with septic encephalopathy." }],
      },
    },

    // Community-acquired pneumonia
    {
      fullUrl: "urn:uuid:condition-cap",
      resource: {
        resourceType: "Condition",
        id: "condition-cap",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "J18.9", display: "Pneumonia, unspecified organism" }],
          text: "Community-Acquired Pneumonia",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "Bilateral lower lobe consolidation on CT chest with air bronchograms." }],
      },
    },

    // UTI / E.coli
    {
      fullUrl: "urn:uuid:condition-uti",
      resource: {
        resourceType: "Condition",
        id: "condition-uti",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "N39.0", display: "Urinary tract infection, site not specified" }],
          text: "Urinary Tract Infection — E. coli ESBL+",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "Urine culture: E. coli ESBL+ >100K CFU/mL. Sensitive to Meropenem." }],
      },
    },

    // E. coli ESBL (qualifier organism)
    {
      fullUrl: "urn:uuid:condition-ecoli",
      resource: {
        resourceType: "Condition",
        id: "condition-ecoli",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "B96.20", display: "Unspecified Escherichia coli [E. coli] as the cause of diseases classified elsewhere" }],
          text: "E. coli ESBL-positive",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
      },
    },

    // Metabolic acidosis
    {
      fullUrl: "urn:uuid:condition-acidosis",
      resource: {
        resourceType: "Condition",
        id: "condition-acidosis",
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-category", code: "encounter-diagnosis" }] }],
        code: {
          coding: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "E87.2", display: "Acidosis" }],
          text: "Metabolic Acidosis",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        onsetDateTime: "2026-04-15T08:15:00Z",
        note: [{ text: "VBG pH 7.28, Bicarb 16, BE -8. Lactic + uremic components." }],
      },
    },

    // ── Observations ──────────────────────────────────────────────────────────

    // Lactate initial
    {
      fullUrl: "urn:uuid:obs-lactate-1",
      resource: {
        resourceType: "Observation",
        id: "obs-lactate-1",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "32693-4", display: "Lactate [Moles/volume] in Blood" }], text: "Lactate" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:30:00Z",
        valueQuantity: { value: 4.2, unit: "mmol/L", system: "http://unitsofmeasure.org", code: "mmol/L" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "HH", display: "Critical high" }] }],
        referenceRange: [{ high: { value: 2.0, unit: "mmol/L" } }],
      },
    },

    // Lactate 6h repeat
    {
      fullUrl: "urn:uuid:obs-lactate-2",
      resource: {
        resourceType: "Observation",
        id: "obs-lactate-2",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "32693-4", display: "Lactate [Moles/volume] in Blood" }], text: "Lactate" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T14:30:00Z",
        valueQuantity: { value: 2.1, unit: "mmol/L", system: "http://unitsofmeasure.org", code: "mmol/L" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H", display: "High" }] }],
      },
    },

    // Creatinine initial
    {
      fullUrl: "urn:uuid:obs-cr-1",
      resource: {
        resourceType: "Observation",
        id: "obs-cr-1",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "2160-0", display: "Creatinine [Mass/volume] in Serum or Plasma" }], text: "Creatinine" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:30:00Z",
        valueQuantity: { value: 2.8, unit: "mg/dL", system: "http://unitsofmeasure.org", code: "mg/dL" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "HH" }] }],
        note: [{ text: "Baseline Creatinine 1.4 mg/dL (2× baseline — KDIGO Stage 2)" }],
      },
    },

    // Creatinine repeat
    {
      fullUrl: "urn:uuid:obs-cr-2",
      resource: {
        resourceType: "Observation",
        id: "obs-cr-2",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "2160-0", display: "Creatinine [Mass/volume] in Serum or Plasma" }], text: "Creatinine" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-16T08:00:00Z",
        valueQuantity: { value: 2.5, unit: "mg/dL", system: "http://unitsofmeasure.org", code: "mg/dL" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // WBC
    {
      fullUrl: "urn:uuid:obs-wbc",
      resource: {
        resourceType: "Observation",
        id: "obs-wbc",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "6690-2", display: "Leukocytes [#/volume] in Blood by Automated count" }], text: "WBC" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:30:00Z",
        valueQuantity: { value: 18.4, unit: "K/µL", system: "http://unitsofmeasure.org", code: "10*3/uL" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // Procalcitonin initial
    {
      fullUrl: "urn:uuid:obs-pct-1",
      resource: {
        resourceType: "Observation",
        id: "obs-pct-1",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "33959-8", display: "Procalcitonin [Mass/volume] in Serum or Plasma" }], text: "Procalcitonin" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:30:00Z",
        valueQuantity: { value: 8.7, unit: "ng/mL", system: "http://unitsofmeasure.org", code: "ng/mL" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "HH" }] }],
      },
    },

    // Procalcitonin day 2
    {
      fullUrl: "urn:uuid:obs-pct-2",
      resource: {
        resourceType: "Observation",
        id: "obs-pct-2",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "33959-8", display: "Procalcitonin [Mass/volume] in Serum or Plasma" }], text: "Procalcitonin" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-16T08:00:00Z",
        valueQuantity: { value: 5.2, unit: "ng/mL", system: "http://unitsofmeasure.org", code: "ng/mL" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // Blood pressure
    {
      fullUrl: "urn:uuid:obs-bp",
      resource: {
        resourceType: "Observation",
        id: "obs-bp",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "vital-signs" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "85354-9", display: "Blood pressure panel" }], text: "Blood Pressure" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        component: [
          { code: { coding: [{ system: "http://loinc.org", code: "8480-6", display: "Systolic blood pressure" }] }, valueQuantity: { value: 88, unit: "mmHg" } },
          { code: { coding: [{ system: "http://loinc.org", code: "8462-4", display: "Diastolic blood pressure" }] }, valueQuantity: { value: 52, unit: "mmHg" } },
        ],
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "LL" }] }],
      },
    },

    // Heart rate
    {
      fullUrl: "urn:uuid:obs-hr",
      resource: {
        resourceType: "Observation",
        id: "obs-hr",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "vital-signs" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "8867-4", display: "Heart rate" }], text: "Heart Rate" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        valueQuantity: { value: 112, unit: "bpm", system: "http://unitsofmeasure.org", code: "/min" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // SpO2
    {
      fullUrl: "urn:uuid:obs-spo2",
      resource: {
        resourceType: "Observation",
        id: "obs-spo2",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "vital-signs" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "59408-5", display: "Oxygen saturation in Arterial blood by Pulse oximetry" }], text: "SpO2" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        valueQuantity: { value: 92, unit: "%", system: "http://unitsofmeasure.org", code: "%" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "L" }] }],
      },
    },

    // Temperature
    {
      fullUrl: "urn:uuid:obs-temp",
      resource: {
        resourceType: "Observation",
        id: "obs-temp",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "vital-signs" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "8310-5", display: "Body temperature" }], text: "Temperature" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        valueQuantity: { value: 39.5, unit: "°C", system: "http://unitsofmeasure.org", code: "Cel" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // Respiratory rate
    {
      fullUrl: "urn:uuid:obs-rr",
      resource: {
        resourceType: "Observation",
        id: "obs-rr",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "vital-signs" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "9279-1", display: "Respiratory rate" }], text: "Respiratory Rate" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        valueQuantity: { value: 24, unit: "breaths/min", system: "http://unitsofmeasure.org", code: "/min" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "H" }] }],
      },
    },

    // GCS
    {
      fullUrl: "urn:uuid:obs-gcs",
      resource: {
        resourceType: "Observation",
        id: "obs-gcs",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "exam" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "9269-2", display: "Glasgow coma score total" }], text: "GCS Total" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T12:00:00Z",
        valueQuantity: { value: 13, unit: "{score}", system: "http://unitsofmeasure.org" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "L" }] }],
      },
    },

    // VBG pH
    {
      fullUrl: "urn:uuid:obs-vbg-ph",
      resource: {
        resourceType: "Observation",
        id: "obs-vbg-ph",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "2746-6", display: "pH of Venous blood" }], text: "VBG pH" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:45:00Z",
        valueQuantity: { value: 7.28, unit: "[pH]", system: "http://unitsofmeasure.org" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "LL" }] }],
      },
    },

    // Bicarbonate
    {
      fullUrl: "urn:uuid:obs-bicarb",
      resource: {
        resourceType: "Observation",
        id: "obs-bicarb",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "laboratory" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "1963-8", display: "Bicarbonate [Moles/volume] in Serum" }], text: "Bicarbonate" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T08:30:00Z",
        valueQuantity: { value: 16, unit: "mEq/L", system: "http://unitsofmeasure.org", code: "meq/L" },
        interpretation: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation", code: "L" }] }],
      },
    },

    // ── Medications ──────────────────────────────────────────────────────────

    // Norepinephrine
    {
      fullUrl: "urn:uuid:med-norepi",
      resource: {
        resourceType: "MedicationRequest",
        id: "med-norepi",
        status: "active",
        intent: "order",
        medicationCodeableConcept: {
          coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "7512", display: "Norepinephrine" }],
          text: "Norepinephrine",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        dosageInstruction: [
          {
            text: "0.08 mcg/kg/min IV continuous via CVC",
            route: { coding: [{ system: "http://snomed.info/sct", code: "47625008", display: "Intravenous route" }] },
            doseAndRate: [{ doseQuantity: { value: 0.08, unit: "mcg/kg/min" } }],
          },
        ],
        note: [{ text: "Vasopressor — septic shock. Target MAP >65 mmHg." }],
      },
    },

    // Vancomycin
    {
      fullUrl: "urn:uuid:med-vanc",
      resource: {
        resourceType: "MedicationRequest",
        id: "med-vanc",
        status: "stopped",
        intent: "order",
        medicationCodeableConcept: {
          coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "11124", display: "Vancomycin" }],
          text: "Vancomycin",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        dosageInstruction: [
          {
            text: "1.5g IV q12h",
            route: { coding: [{ system: "http://snomed.info/sct", code: "47625008" }] },
            doseAndRate: [{ doseQuantity: { value: 1.5, unit: "g" } }],
            timing: { repeat: { frequency: 1, period: 12, periodUnit: "h" } },
          },
        ],
        note: [{ text: "Stopped — switched to Meropenem per ID (ESBL E. coli)" }],
      },
    },

    // Meropenem
    {
      fullUrl: "urn:uuid:med-mero",
      resource: {
        resourceType: "MedicationRequest",
        id: "med-mero",
        status: "active",
        intent: "order",
        medicationCodeableConcept: {
          coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "41493", display: "Meropenem" }],
          text: "Meropenem",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        dosageInstruction: [
          {
            text: "1g IV q8h",
            route: { coding: [{ system: "http://snomed.info/sct", code: "47625008" }] },
            doseAndRate: [{ doseQuantity: { value: 1, unit: "g" } }],
            timing: { repeat: { frequency: 1, period: 8, periodUnit: "h" } },
          },
        ],
        note: [{ text: "Targeted therapy — E.coli ESBL+ urosepsis per ID. Meropenem sensitive." }],
      },
    },

    // Piperacillin-Tazobactam
    {
      fullUrl: "urn:uuid:med-pip-tazo",
      resource: {
        resourceType: "MedicationRequest",
        id: "med-pip-tazo",
        status: "stopped",
        intent: "order",
        medicationCodeableConcept: {
          coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "203134", display: "Piperacillin / Tazobactam" }],
          text: "Piperacillin-Tazobactam",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        dosageInstruction: [
          {
            text: "2.25g IV q6h",
            route: { coding: [{ system: "http://snomed.info/sct", code: "47625008" }] },
            doseAndRate: [{ doseQuantity: { value: 2.25, unit: "g" } }],
            timing: { repeat: { frequency: 1, period: 6, periodUnit: "h" } },
          },
        ],
        note: [{ text: "Empiric — stopped after ESBL confirmed, de-escalated to Meropenem" }],
      },
    },

    // NS bolus
    {
      fullUrl: "urn:uuid:med-ns",
      resource: {
        resourceType: "MedicationRequest",
        id: "med-ns",
        status: "completed",
        intent: "order",
        medicationCodeableConcept: {
          coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "313002", display: "Sodium chloride 0.9%" }],
          text: "Normal Saline 0.9%",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        dosageInstruction: [
          {
            text: "1050 mL IV bolus × 2 (total 2100 mL)",
            route: { coding: [{ system: "http://snomed.info/sct", code: "47625008" }] },
            doseAndRate: [{ doseQuantity: { value: 1050, unit: "mL" } }],
          },
        ],
        note: [{ text: "Sepsis resuscitation bolus — 30 mL/kg (weight 70 kg)" }],
      },
    },

    // ── Procedures ────────────────────────────────────────────────────────────

    // CVC insertion
    {
      fullUrl: "urn:uuid:proc-cvc",
      resource: {
        resourceType: "Procedure",
        id: "proc-cvc",
        status: "completed",
        code: {
          coding: [
            { system: "http://snomed.info/sct", code: "392230005", display: "Insertion of central venous catheter" },
            { system: "http://hl7.org/fhir/sid/icd-10-pcs", code: "02HV33Z", display: "Insertion of Infusion Device into Superior Vena Cava, Percutaneous Approach" },
          ],
          text: "Right subclavian central venous catheter insertion",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        performedDateTime: "2026-04-15T09:15:00Z",
        note: [{ text: "Right subclavian CVC for vasopressor administration. ICD-10-PCS: 02HV33Z" }],
      },
    },

    // Arterial line
    {
      fullUrl: "urn:uuid:proc-aline",
      resource: {
        resourceType: "Procedure",
        id: "proc-aline",
        status: "completed",
        code: {
          coding: [
            { system: "http://snomed.info/sct", code: "392248008", display: "Insertion of arterial line" },
            { system: "http://hl7.org/fhir/sid/icd-10-pcs", code: "03HP3MZ", display: "Insertion of Electrode into Right Radial Artery, Percutaneous Approach" },
          ],
          text: "Right radial arterial line insertion",
        },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        performedDateTime: "2026-04-15T09:30:00Z",
        note: [{ text: "Invasive hemodynamic monitoring. ICD-10-PCS: 03HP3MZ" }],
      },
    },

    // ── Diagnostic Reports ────────────────────────────────────────────────────

    // CT Chest
    {
      fullUrl: "urn:uuid:dr-ct-chest",
      resource: {
        resourceType: "DiagnosticReport",
        id: "dr-ct-chest",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v2-0074", code: "RAD", display: "Radiology" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "24627-2", display: "CT Chest" }], text: "CT Chest Without Contrast" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-15T10:15:00Z",
        conclusion: "Bibasilar consolidative infiltrates with air bronchograms, consistent with community-acquired pneumonia. No pleural effusion. No pulmonary embolism.",
        conclusionCode: [
          { coding: [{ system: "http://snomed.info/sct", code: "233604007", display: "Pneumonia" }] },
        ],
      },
    },

    // Urine culture
    {
      fullUrl: "urn:uuid:dr-urine-culture",
      resource: {
        resourceType: "DiagnosticReport",
        id: "dr-urine-culture",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v2-0074", code: "MB", display: "Microbiology" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "630-4", display: "Bacteria identified in Urine by Culture" }], text: "Urine Culture" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-16T06:00:00Z",
        conclusion: "POSITIVE — E. coli ESBL-producing >100,000 CFU/mL. Sensitivities: Meropenem S (MIC ≤0.25), Ertapenem S, Ceftazidime-Avibactam S. Resistant to: Piperacillin-Tazobactam, Cefepime, Fluoroquinolones, Ampicillin.",
        conclusionCode: [
          { coding: [{ system: "http://snomed.info/sct", code: "112283007", display: "Escherichia coli" }] },
        ],
      },
    },

    // Blood cultures
    {
      fullUrl: "urn:uuid:dr-blood-culture",
      resource: {
        resourceType: "DiagnosticReport",
        id: "dr-blood-culture",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v2-0074", code: "MB" }] }],
        code: { coding: [{ system: "http://loinc.org", code: "600-7", display: "Bacteria identified in Blood by Culture" }], text: "Blood Cultures ×2" },
        subject: { reference: "urn:uuid:patient-demo-001" },
        encounter: { reference: "urn:uuid:encounter-demo-001" },
        effectiveDateTime: "2026-04-17T08:00:00Z",
        conclusion: "NEGATIVE at 48 hours. No growth. (2 bottles aerobic/anaerobic).",
        conclusionCode: [{ coding: [{ system: "http://snomed.info/sct", code: "260385009", display: "Negative" }] }],
      },
    },
  ],
};

/** Convenience: payer name string extracted from the bundle */
export const DEMO_PAYER_NAME = "Medicare FFS";

/** Summary for display in the Agent Dashboard header */
export const DEMO_PATIENT_SUMMARY = {
  name: "DEMO, PATIENT",
  mrn: "00000001",
  fin: "2026-0415-1847",
  dob: "01/01/1958",
  age: 68,
  sex: "Male",
  payer: "Medicare FFS",
  attending: "Dr. Anil Patel, MD",
  admitDate: "04/15/2026",
  chiefComplaint: "Fever, altered mental status, hypotension",
  primaryDx: "Septic Shock (R65.21)",
};
