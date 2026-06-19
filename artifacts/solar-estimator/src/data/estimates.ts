export type SystemMode = 'on-grid' | 'off-grid' | 'hybrid';
export type VendorId = 'adani' | 'tata' | 'generic';

export interface EstimateLineItem {
  categoryEn: string;
  categoryHi: string;
  specification: string;
  specificationHi: string;
  amount: number;
}

export interface Estimate {
  id: string;
  mode: SystemMode;
  vendorId: VendorId;
  vendorName: string;
  refNumber: string;
  capacity: string;
  date: string;
  items: EstimateLineItem[];
  totalCost: number;
  annualGeneration: number;
  paybackYears: number;
  costPerKwp: number;
}

const CATEGORIES = [
  { en: "Solar PV Modules",      hi: "सोलर पीवी मॉड्यूल" },
  { en: "Inverter & Controller", hi: "इन्वर्टर एवं कंट्रोलर" },
  { en: "Battery Bank",          hi: "बैटरी बैंक" },
  { en: "Mounting Structure",    hi: "माउंटिंग स्ट्रक्चर" },
  { en: "Wiring, BOS & Metering",hi: "वायरिंग, बीओएस एवं मीटरिंग" },
  { en: "Installation & Civil",  hi: "स्थापना एवं सिविल कार्य" },
];

export const ESTIMATES: Estimate[] = [

  // ─── ON-GRID ──────────────────────────────────────────────────────────────

  {
    id: 'adani-on-grid',
    mode: 'on-grid',
    vendorId: 'adani',
    vendorName: 'Adani',
    refNumber: 'SE-UDR-OG-ADN-001',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 6050,
    totalCost: 148000,
    paybackYears: 3.3,
    costPerKwp: 148000 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Adani 545W BiHiKu6 Mono-PERC, 6 modules, BIS certified, 25yr performance warranty",
        specificationHi: "अदानी 545W BiHiKu6 मोनो-PERC, 6 मॉड्यूल, BIS प्रमाणित, 25 वर्ष परफॉर्मेंस वारंटी",
        amount: 72000
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Adani 3kW string inverter, 97.2% efficiency, WiFi monitoring, IP65, 10yr warranty",
        specificationHi: "अदानी 3kW स्ट्रिंग इन्वर्टर, 97.2% दक्षता, WiFi मॉनिटरिंग, IP65, 10 वर्ष वारंटी",
        amount: 22000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "N/A — grid-tied system",
        specificationHi: "लागू नहीं — ग्रिड-टाइड सिस्टम",
        amount: 0
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Hot-dip galvanised GI, wind zone IV compliant, 10yr corrosion warranty",
        specificationHi: "हॉट-डिप गैल्वेनाइज्ड GI, पवन क्षेत्र IV अनुपालक, 10 वर्ष संक्षारण वारंटी",
        amount: 15000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "4mm² ISI DC cable, ACDB/DCDB, earthing, lightning arrestor, AVVNL net meter",
        specificationHi: "4mm² ISI DC केबल, ACDB/DCDB, अर्थिंग, लाइटनिंग अरेस्टर, AVVNL नेट मीटर",
        amount: 21000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Terrace prep, cable conduit, commissioning, 1yr comprehensive AMC",
        specificationHi: "छत की तैयारी, केबल कंड्यूट, कमीशनिंग, 1 वर्ष व्यापक AMC",
        amount: 18000
      },
    ]
  },

  {
    id: 'tata-on-grid',
    mode: 'on-grid',
    vendorId: 'tata',
    vendorName: 'Tata Power Solar',
    refNumber: 'SE-UDR-OG-TPS-002',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 6050,
    totalCost: 165500,
    paybackYears: 3.6,
    costPerKwp: 165500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tata Power Solar 545W Mono-PERC, 6 modules, IEC 61215/61730, Made in India, 30yr warranty",
        specificationHi: "टाटा पावर सोलर 545W मोनो-PERC, 6 मॉड्यूल, IEC 61215/61730, मेड इन इंडिया, 30 वर्ष वारंटी",
        amount: 79500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Tata Power Solar 3kW, 97.5% efficiency, app monitoring, TUV certified, 10yr warranty",
        specificationHi: "टाटा पावर सोलर 3kW, 97.5% दक्षता, ऐप मॉनिटरिंग, TUV प्रमाणित, 10 वर्ष वारंटी",
        amount: 25000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "N/A — grid-tied system",
        specificationHi: "लागू नहीं — ग्रिड-टाइड सिस्टम",
        amount: 0
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Stainless steel fittings, powder-coated GI, 15yr corrosion warranty",
        specificationHi: "स्टेनलेस स्टील फिटिंग्स, पाउडर-कोटेड GI, 15 वर्ष संक्षारण वारंटी",
        amount: 17000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "6mm² Polycab/Havells ISI cable, premium ACDB/DCDB, Type-II SPD, AVVNL net meter",
        specificationHi: "6mm² Polycab/Havells ISI केबल, प्रीमियम ACDB/DCDB, Type-II SPD, AVVNL नेट मीटर",
        amount: 24000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Full installation, commissioning, 1yr comprehensive AMC",
        specificationHi: "पूर्ण स्थापना, कमीशनिंग, 1 वर्ष व्यापक AMC",
        amount: 20000
      },
    ]
  },

  {
    id: 'generic-on-grid',
    mode: 'on-grid',
    vendorId: 'generic',
    vendorName: 'Generic/Local',
    refNumber: 'SE-UDR-OG-GEN-003',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 5700,
    totalCost: 114500,
    paybackYears: 2.7,
    costPerKwp: 114500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tier-2 Chinese 535W Mono-PERC, 6 modules, IEC 61215 certified, 25yr linear performance",
        specificationHi: "Tier-2 चीनी 535W मोनो-PERC, 6 मॉड्यूल, IEC 61215 प्रमाणित, 25 वर्ष रैखिक परफॉर्मेंस",
        amount: 55500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Growatt/Solis 3kW, 97% efficiency, app monitoring, 5yr warranty extendable",
        specificationHi: "Growatt/Solis 3kW, 97% दक्षता, ऐप मॉनिटरिंग, 5 वर्ष वारंटी (विस्तारयोग्य)",
        amount: 16000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "N/A — grid-tied system",
        specificationHi: "लागू नहीं — ग्रिड-टाइड सिस्टम",
        amount: 0
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Standard hot-dip galvanised GI structure",
        specificationHi: "मानक हॉट-डिप गैल्वेनाइज्ड GI स्ट्रक्चर",
        amount: 12000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "Standard 4mm² DC cables, ACDB/DCDB, earthing, net meter included",
        specificationHi: "मानक 4mm² DC केबल, ACDB/DCDB, अर्थिंग, नेट मीटर सहित",
        amount: 17000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Basic installation and commissioning",
        specificationHi: "बुनियादी स्थापना एवं कमीशनिंग",
        amount: 14000
      },
    ]
  },

  // ─── OFF-GRID ─────────────────────────────────────────────────────────────

  {
    id: 'adani-off-grid',
    mode: 'off-grid',
    vendorId: 'adani',
    vendorName: 'Adani',
    refNumber: 'SE-UDR-OF-ADN-004',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 5500,
    totalCost: 278000,
    paybackYears: 6.2,
    costPerKwp: 278000 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Adani 545W BiHiKu6 Mono-PERC, 6 modules, BIS certified, 25yr performance warranty",
        specificationHi: "अदानी 545W BiHiKu6 मोनो-PERC, 6 मॉड्यूल, BIS प्रमाणित, 25 वर्ष परफॉर्मेंस वारंटी",
        amount: 72000
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Adani 3kW off-grid PCU, MPPT charge controller, pure sine wave output",
        specificationHi: "अदानी 3kW ऑफ-ग्रिड PCU, MPPT चार्ज कंट्रोलर, प्योर साइन वेव आउटपुट",
        amount: 35000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "LiFePO4 48V 100Ah, 3000 cycles, 10yr warranty, ~4.8kWh capacity",
        specificationHi: "LiFePO4 48V 100Ah, 3000 साइकिल, 10 वर्ष वारंटी, ~4.8kWh क्षमता",
        amount: 120000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Hot-dip galvanised GI, wind zone IV compliant, 10yr corrosion warranty",
        specificationHi: "हॉट-डिप गैल्वेनाइज्ड GI, पवन क्षेत्र IV अनुपालक, 10 वर्ष संक्षारण वारंटी",
        amount: 15000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "4mm² ISI DC cable, ACDB/DCDB, earthing, lightning arrestor",
        specificationHi: "4mm² ISI DC केबल, ACDB/DCDB, अर्थिंग, लाइटनिंग अरेस्टर",
        amount: 14000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Terrace prep, cable conduit, battery housing, commissioning, 1yr AMC",
        specificationHi: "छत की तैयारी, केबल कंड्यूट, बैटरी हाउसिंग, कमीशनिंग, 1 वर्ष AMC",
        amount: 22000
      },
    ]
  },

  {
    id: 'tata-off-grid',
    mode: 'off-grid',
    vendorId: 'tata',
    vendorName: 'Tata Power Solar',
    refNumber: 'SE-UDR-OF-TPS-005',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 5500,
    totalCost: 312500,
    paybackYears: 6.9,
    costPerKwp: 312500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tata Power Solar 545W Mono-PERC, 6 modules, IEC 61215/61730, Made in India",
        specificationHi: "टाटा पावर सोलर 545W मोनो-PERC, 6 मॉड्यूल, IEC 61215/61730, मेड इन इंडिया",
        amount: 79500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Tata Power Solar 3kW PCU, premium MPPT technology, IP54 rated",
        specificationHi: "टाटा पावर सोलर 3kW PCU, प्रीमियम MPPT तकनीक, IP54 रेटेड",
        amount: 40000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "LiFePO4 48V 100Ah, 3000 cycles, 10yr warranty, ~4.8kWh capacity",
        specificationHi: "LiFePO4 48V 100Ah, 3000 साइकिल, 10 वर्ष वारंटी, ~4.8kWh क्षमता",
        amount: 135000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Stainless steel fittings, powder-coated GI, 15yr corrosion warranty",
        specificationHi: "स्टेनलेस स्टील फिटिंग्स, पाउडर-कोटेड GI, 15 वर्ष संक्षारण वारंटी",
        amount: 17000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "6mm² Polycab/Havells ISI cable, premium ACDB/DCDB, Type-II SPD",
        specificationHi: "6mm² Polycab/Havells ISI केबल, प्रीमियम ACDB/DCDB, Type-II SPD",
        amount: 16000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Full installation, battery housing, commissioning, 1yr comprehensive AMC",
        specificationHi: "पूर्ण स्थापना, बैटरी हाउसिंग, कमीशनिंग, 1 वर्ष व्यापक AMC",
        amount: 25000
      },
    ]
  },

  {
    id: 'generic-off-grid',
    mode: 'off-grid',
    vendorId: 'generic',
    vendorName: 'Generic/Local',
    refNumber: 'SE-UDR-OF-GEN-006',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 5200,
    totalCost: 172500,
    paybackYears: 4.1,
    costPerKwp: 172500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tier-2 Chinese 535W Mono-PERC, 6 modules, IEC 61215 certified",
        specificationHi: "Tier-2 चीनी 535W मोनो-PERC, 6 मॉड्यूल, IEC 61215 प्रमाणित",
        amount: 55500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Generic 3kW PCU, standard MPPT charge controller",
        specificationHi: "जेनेरिक 3kW PCU, मानक MPPT चार्ज कंट्रोलर",
        amount: 28000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "Lead-Acid Exide 150Ah×4, 2yr warranty, replacement required every 3–4 yrs",
        specificationHi: "लेड-एसिड Exide 150Ah×4, 2 वर्ष वारंटी, हर 3-4 वर्ष में बदलाव आवश्यक",
        amount: 48000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Standard hot-dip galvanised GI structure",
        specificationHi: "मानक हॉट-डिप गैल्वेनाइज्ड GI स्ट्रक्चर",
        amount: 12000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "Standard 4mm² DC cables, basic surge protection",
        specificationHi: "मानक 4mm² DC केबल, बुनियादी सर्ज प्रोटेक्शन",
        amount: 11000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Basic installation and commissioning",
        specificationHi: "बुनियादी स्थापना एवं कमीशनिंग",
        amount: 18000
      },
    ]
  },

  // ─── HYBRID ───────────────────────────────────────────────────────────────

  {
    id: 'adani-hybrid',
    mode: 'hybrid',
    vendorId: 'adani',
    vendorName: 'Adani',
    refNumber: 'SE-UDR-HY-ADN-007',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 6050,
    totalCost: 238000,
    paybackYears: 5.2,
    costPerKwp: 238000 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Adani 545W BiHiKu6 Mono-PERC, 6 modules, BIS certified, 25yr performance warranty",
        specificationHi: "अदानी 545W BiHiKu6 मोनो-PERC, 6 मॉड्यूल, BIS प्रमाणित, 25 वर्ष परफॉर्मेंस वारंटी",
        amount: 72000
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Adani 3kW hybrid inverter, smart energy management, grid-export capable",
        specificationHi: "अदानी 3kW हाइब्रिड इन्वर्टर, स्मार्ट एनर्जी मैनेजमेंट, ग्रिड-एक्सपोर्ट सक्षम",
        amount: 42000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "LiFePO4 48V 50Ah, 2.4kWh usable, 10yr warranty, backup ~2–4hrs",
        specificationHi: "LiFePO4 48V 50Ah, 2.4kWh उपयोगी क्षमता, 10 वर्ष वारंटी, ~2-4 घंटे बैकअप",
        amount: 75000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Hot-dip galvanised GI, wind zone IV compliant, 10yr corrosion warranty",
        specificationHi: "हॉट-डिप गैल्वेनाइज्ड GI, पवन क्षेत्र IV अनुपालक, 10 वर्ष संक्षारण वारंटी",
        amount: 15000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "4mm² ISI DC cable, ACDB/DCDB, earthing, AVVNL hybrid net meter",
        specificationHi: "4mm² ISI DC केबल, ACDB/DCDB, अर्थिंग, AVVNL हाइब्रिड नेट मीटर",
        amount: 14000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Terrace prep, cable conduit, commissioning, 1yr comprehensive AMC",
        specificationHi: "छत की तैयारी, केबल कंड्यूट, कमीशनिंग, 1 वर्ष व्यापक AMC",
        amount: 20000
      },
    ]
  },

  {
    id: 'tata-hybrid',
    mode: 'hybrid',
    vendorId: 'tata',
    vendorName: 'Tata Power Solar',
    refNumber: 'SE-UDR-HY-TPS-008',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 6050,
    totalCost: 268500,
    paybackYears: 5.9,
    costPerKwp: 268500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tata Power Solar 545W Mono-PERC, 6 modules, IEC 61215/61730, Made in India",
        specificationHi: "टाटा पावर सोलर 545W मोनो-PERC, 6 मॉड्यूल, IEC 61215/61730, मेड इन इंडिया",
        amount: 79500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Tata Power Solar 3kW hybrid, premium grid-support features, app monitoring",
        specificationHi: "टाटा पावर सोलर 3kW हाइब्रिड, प्रीमियम ग्रिड-सपोर्ट फीचर्स, ऐप मॉनिटरिंग",
        amount: 48000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "LiFePO4 48V 50Ah, 2.4kWh usable, 10yr warranty, backup ~2–4hrs",
        specificationHi: "LiFePO4 48V 50Ah, 2.4kWh उपयोगी क्षमता, 10 वर्ष वारंटी, ~2-4 घंटे बैकअप",
        amount: 85000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Stainless steel fittings, powder-coated GI, 15yr corrosion warranty",
        specificationHi: "स्टेनलेस स्टील फिटिंग्स, पाउडर-कोटेड GI, 15 वर्ष संक्षारण वारंटी",
        amount: 17000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "6mm² Polycab/Havells ISI cable, premium ACDB/DCDB, hybrid net meter",
        specificationHi: "6mm² Polycab/Havells ISI केबल, प्रीमियम ACDB/DCDB, हाइब्रिड नेट मीटर",
        amount: 16000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Full installation, commissioning, 1yr comprehensive AMC",
        specificationHi: "पूर्ण स्थापना, कमीशनिंग, 1 वर्ष व्यापक AMC",
        amount: 23000
      },
    ]
  },

  {
    id: 'generic-hybrid',
    mode: 'hybrid',
    vendorId: 'generic',
    vendorName: 'Generic/Local',
    refNumber: 'SE-UDR-HY-GEN-009',
    capacity: '3 kW',
    date: 'June 2025',
    annualGeneration: 5700,
    totalCost: 156500,
    paybackYears: 3.7,
    costPerKwp: 156500 / 3,
    items: [
      {
        categoryEn: CATEGORIES[0].en, categoryHi: CATEGORIES[0].hi,
        specification:   "Tier-2 Chinese 535W Mono-PERC, 6 modules, IEC 61215 certified",
        specificationHi: "Tier-2 चीनी 535W मोनो-PERC, 6 मॉड्यूल, IEC 61215 प्रमाणित",
        amount: 55500
      },
      {
        categoryEn: CATEGORIES[1].en, categoryHi: CATEGORIES[1].hi,
        specification:   "Generic 3kW hybrid inverter, grid-tied with battery backup",
        specificationHi: "जेनेरिक 3kW हाइब्रिड इन्वर्टर, ग्रिड-टाइड, बैटरी बैकअप सहित",
        amount: 32000
      },
      {
        categoryEn: CATEGORIES[2].en, categoryHi: CATEGORIES[2].hi,
        specification:   "Lead-Acid Exide 150Ah×2, 2.88kWh, 2yr warranty, replacement every 3–4 yrs",
        specificationHi: "लेड-एसिड Exide 150Ah×2, 2.88kWh, 2 वर्ष वारंटी, हर 3-4 वर्ष में बदलाव आवश्यक",
        amount: 30000
      },
      {
        categoryEn: CATEGORIES[3].en, categoryHi: CATEGORIES[3].hi,
        specification:   "Standard hot-dip galvanised GI structure",
        specificationHi: "मानक हॉट-डिप गैल्वेनाइज्ड GI स्ट्रक्चर",
        amount: 12000
      },
      {
        categoryEn: CATEGORIES[4].en, categoryHi: CATEGORIES[4].hi,
        specification:   "Standard 4mm² DC cables, basic ACDB/DCDB, net metering capable",
        specificationHi: "मानक 4mm² DC केबल, बुनियादी ACDB/DCDB, नेट मीटरिंग सक्षम",
        amount: 12000
      },
      {
        categoryEn: CATEGORIES[5].en, categoryHi: CATEGORIES[5].hi,
        specification:   "Basic installation and commissioning",
        specificationHi: "बुनियादी स्थापना एवं कमीशनिंग",
        amount: 15000
      },
    ]
  },
];
