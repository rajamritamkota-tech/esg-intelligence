import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════
   RAmritam_ESGAI v3.0 — ONE-ARMY ESG INTELLIGENCE PLATFORM
   Consultant • Tracker • Report Generator • Decarbonization Planner
   Built for Raj Amritam | VANTAGECO ESGmetric Pvt. Ltd.
   Frameworks: GHG Protocol, BRSR, GRI, TCFD, IFRS S2, TNFD LEAP,
   India CCTS 2026, Verra VCS, Gold Standard, SBTi
═══════════════════════════════════════════════════════════════════ */

// ═══════ EMISSION FACTORS DATABASE (35+ sources) ═══════
const EF = {
  diesel_stat: { f: 2.68, u: "kgCO₂e/L", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  petrol_stat: { f: 2.31, u: "kgCO₂e/L", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  coal: { f: 2.42, u: "kgCO₂e/kg", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  naturalGas: { f: 2.04, u: "kgCO₂e/m³", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  lpg: { f: 1.51, u: "kgCO₂e/kg", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  furnaceOil: { f: 3.15, u: "kgCO₂e/L", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  biomass: { f: 0.03, u: "kgCO₂e/kg", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  kerosene: { f: 2.54, u: "kgCO₂e/L", s: 1, c: "Stationary Combustion", sr: "IPCC 2021" },
  diesel_fleet: { f: 2.68, u: "kgCO₂e/L", s: 1, c: "Mobile Combustion", sr: "IPCC 2021" },
  petrol_fleet: { f: 2.31, u: "kgCO₂e/L", s: 1, c: "Mobile Combustion", sr: "IPCC 2021" },
  cng_fleet: { f: 2.09, u: "kgCO₂e/kg", s: 1, c: "Mobile Combustion", sr: "IPCC 2021" },
  r22: { f: 1810, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "IPCC AR5" },
  r410a: { f: 2088, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "IPCC AR5" },
  r134a: { f: 1430, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "IPCC AR5" },
  r32: { f: 675, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "IPCC AR5" },
  sf6: { f: 22800, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "IPCC AR5" },
  co2_fire: { f: 1, u: "kgCO₂e/kg", s: 1, c: "Fugitive Emissions", sr: "Direct" },
  cement_calc: { f: 525, u: "kgCO₂e/t", s: 1, c: "Process Emissions", sr: "IPCC 2021" },
  lime_calc: { f: 785, u: "kgCO₂e/t", s: 1, c: "Process Emissions", sr: "IPCC 2021" },
  elec_india: { f: 708, u: "kgCO₂e/MWh", s: 2, c: "Purchased Electricity", sr: "CEA 2023" },
  elec_re: { f: 0, u: "kgCO₂e/MWh", s: 2, c: "Renewable Energy", sr: "Market-based" },
  steam: { f: 70, u: "kgCO₂e/GJ", s: 2, c: "Purchased Steam", sr: "GHG Protocol" },
  water: { f: 0.344, u: "kgCO₂e/kL", s: 3, c: "Cat 1: Purchased Goods", sr: "GHG Protocol" },
  paper: { f: 0.92, u: "kgCO₂e/kg", s: 3, c: "Cat 1: Purchased Goods", sr: "DEFRA 2023" },
  cement_buy: { f: 900, u: "kgCO₂e/t", s: 3, c: "Cat 1: Purchased Goods", sr: "IPCC" },
  steel_buy: { f: 1850, u: "kgCO₂e/t", s: 3, c: "Cat 1: Purchased Goods", sr: "World Steel" },
  waste_land: { f: 0.58, u: "kgCO₂e/kg", s: 3, c: "Cat 5: Waste", sr: "IPCC 2021" },
  waste_recy: { f: 0.02, u: "kgCO₂e/kg", s: 3, c: "Cat 5: Waste", sr: "DEFRA 2023" },
  waste_incin: { f: 0.93, u: "kgCO₂e/kg", s: 3, c: "Cat 5: Waste", sr: "IPCC 2021" },
  waste_comp: { f: 0.01, u: "kgCO₂e/kg", s: 3, c: "Cat 5: Waste", sr: "DEFRA 2023" },
  wastewater: { f: 0.23, u: "kgCO₂e/m³", s: 3, c: "Cat 5: Waste", sr: "IPCC 2021" },
  flight_dom: { f: 0.255, u: "kgCO₂e/pkm", s: 3, c: "Cat 6: Business Travel", sr: "DEFRA 2023" },
  flight_intl: { f: 0.195, u: "kgCO₂e/pkm", s: 3, c: "Cat 6: Business Travel", sr: "DEFRA 2023" },
  train: { f: 0.041, u: "kgCO₂e/pkm", s: 3, c: "Cat 6: Business Travel", sr: "DEFRA 2023" },
  hotel: { f: 31.1, u: "kgCO₂e/night", s: 3, c: "Cat 6: Business Travel", sr: "DEFRA 2023" },
  comm_car_p: { f: 0.171, u: "kgCO₂e/km", s: 3, c: "Cat 7: Employee Commute", sr: "DEFRA 2023" },
  comm_car_d: { f: 0.168, u: "kgCO₂e/km", s: 3, c: "Cat 7: Employee Commute", sr: "DEFRA 2023" },
  comm_bus: { f: 0.089, u: "kgCO₂e/km", s: 3, c: "Cat 7: Employee Commute", sr: "DEFRA 2023" },
  comm_metro: { f: 0.033, u: "kgCO₂e/km", s: 3, c: "Cat 7: Employee Commute", sr: "DEFRA 2023" },
  comm_bike: { f: 0.114, u: "kgCO₂e/km", s: 3, c: "Cat 7: Employee Commute", sr: "DEFRA 2023" },
  freight_road: { f: 0.107, u: "kgCO₂e/tkm", s: 3, c: "Cat 4/9: Transport", sr: "DEFRA 2023" },
  freight_rail: { f: 0.028, u: "kgCO₂e/tkm", s: 3, c: "Cat 4/9: Transport", sr: "DEFRA 2023" },
  freight_ship: { f: 0.016, u: "kgCO₂e/tkm", s: 3, c: "Cat 4/9: Transport", sr: "DEFRA 2023" },
};

const EF_LABELS = { diesel_stat: "Diesel (Stationary)", petrol_stat: "Petrol (Stationary)", coal: "Coal", naturalGas: "Natural Gas (PNG)", lpg: "LPG", furnaceOil: "Furnace Oil", biomass: "Biomass/Briquette", kerosene: "Kerosene", diesel_fleet: "Fleet Diesel", petrol_fleet: "Fleet Petrol", cng_fleet: "CNG Fleet", r22: "Refrigerant R-22", r410a: "Refrigerant R-410A", r134a: "Refrigerant R-134A", r32: "Refrigerant R-32", sf6: "SF₆ (Switchgear)", co2_fire: "CO₂ Fire Ext.", cement_calc: "Cement Calcination", lime_calc: "Lime Calcination", elec_india: "Grid Electricity (India)", elec_re: "Renewable Energy", steam: "Purchased Steam/Heat", water: "Water Supply", paper: "Paper/Stationery", cement_buy: "Cement Purchased", steel_buy: "Steel Purchased", waste_land: "Waste to Landfill", waste_recy: "Waste Recycled", waste_incin: "Waste Incinerated", waste_comp: "Waste Composted", wastewater: "Wastewater", flight_dom: "Domestic Flights", flight_intl: "International Flights", train: "Rail Travel", hotel: "Hotel Stays", comm_car_p: "Commute Car (Petrol)", comm_car_d: "Commute Car (Diesel)", comm_bus: "Commute Bus", comm_metro: "Commute Metro", comm_bike: "Commute Bike/2W", freight_road: "Road Freight", freight_rail: "Rail Freight", freight_ship: "Sea Freight" };

const EF_UNITS = { diesel_stat: "L", petrol_stat: "L", coal: "kg", naturalGas: "m³", lpg: "kg", furnaceOil: "L", biomass: "kg", kerosene: "L", diesel_fleet: "L", petrol_fleet: "L", cng_fleet: "kg", r22: "kg", r410a: "kg", r134a: "kg", r32: "kg", sf6: "kg", co2_fire: "kg", cement_calc: "t", lime_calc: "t", elec_india: "MWh", elec_re: "MWh", steam: "GJ", water: "kL", paper: "kg", cement_buy: "t", steel_buy: "t", waste_land: "kg", waste_recy: "kg", waste_incin: "kg", waste_comp: "kg", wastewater: "m³", flight_dom: "pkm", flight_intl: "pkm", train: "pkm", hotel: "nights", comm_car_p: "km", comm_car_d: "km", comm_bus: "km", comm_metro: "km", comm_bike: "km", freight_road: "tkm", freight_rail: "tkm", freight_ship: "tkm" };

// ═══════ AUTO-CATEGORIZER ═══════
const RULES = [
  { kw: ["diesel", "hsd", "genset", "dg set", "generator"], ek: "diesel_stat" }, { kw: ["petrol", "gasoline", "ms fuel"], ek: "petrol_stat" },
  { kw: ["coal", "anthracite", "bituminous"], ek: "coal" }, { kw: ["natural gas", "png", "piped gas"], ek: "naturalGas" },
  { kw: ["lpg", "propane", "cylinder gas"], ek: "lpg" }, { kw: ["furnace oil", "fo ", "heavy oil"], ek: "furnaceOil" },
  { kw: ["biomass", "briquette", "wood chip", "agri residue"], ek: "biomass" }, { kw: ["kerosene", "mtti"], ek: "kerosene" },
  { kw: ["fleet diesel", "truck fuel", "vehicle diesel", "transport fuel"], ek: "diesel_fleet" },
  { kw: ["fleet petrol", "company car", "car petrol"], ek: "petrol_fleet" }, { kw: ["cng", "compressed natural"], ek: "cng_fleet" },
  { kw: ["r22", "r-22", "hcfc-22", "refrigerant 22"], ek: "r22" }, { kw: ["r410a", "r-410a"], ek: "r410a" },
  { kw: ["r134a", "r-134a"], ek: "r134a" }, { kw: ["r32", "r-32"], ek: "r32" }, { kw: ["sf6", "switchgear"], ek: "sf6" },
  { kw: ["electricity", "power", "kwh", "mwh", "grid", "bijli", "ebill"], ek: "elec_india" },
  { kw: ["solar", "wind", "renewable", "green energy"], ek: "elec_re" }, { kw: ["steam", "district heat"], ek: "steam" },
  { kw: ["water", "paani", "jal", "water supply"], ek: "water" }, { kw: ["paper", "stationery", "printing"], ek: "paper" },
  { kw: ["cement purchase", "concrete", "ready mix"], ek: "cement_buy" }, { kw: ["steel", "iron", "tmt", "rebar"], ek: "steel_buy" },
  { kw: ["waste", "garbage", "landfill", "kachra", "solid waste"], ek: "waste_land" }, { kw: ["recycle", "recycled"], ek: "waste_recy" },
  { kw: ["compost", "organic waste", "food waste", "wet waste"], ek: "waste_comp" },
  { kw: ["flight", "air travel", "domestic flight", "havaai"], ek: "flight_dom" },
  { kw: ["international flight", "intl flight", "abroad"], ek: "flight_intl" },
  { kw: ["train", "railway", "rail travel"], ek: "train" }, { kw: ["hotel", "accommodation", "stay", "lodge"], ek: "hotel" },
  { kw: ["commute", "employee travel", "car commute", "daily travel"], ek: "comm_car_p" },
  { kw: ["bus commute", "bus travel"], ek: "comm_bus" }, { kw: ["metro", "subway"], ek: "comm_metro" },
  { kw: ["bike", "two wheeler", "motorcycle", "2w"], ek: "comm_bike" },
  { kw: ["road transport", "truck transport", "logistics", "road freight"], ek: "freight_road" },
  { kw: ["wastewater", "sewage", "effluent", "stp"], ek: "wastewater" },
  { kw: ["incinerat", "burn waste"], ek: "waste_incin" },
];

// ═══════ CARBON PRICES ═══════
const CCP = { india_ccts: { p: 12, cur: "USD", l: "India CCTS 2026" }, verra: { p: 8, cur: "USD", l: "Verra VCS" }, gold: { p: 18, cur: "USD", l: "Gold Standard" }, eu_ets: { p: 65, cur: "EUR", l: "EU ETS" }, vol: { p: 10, cur: "USD", l: "Voluntary Avg" }, sbti: { p: 75, cur: "USD", l: "SBTi ICP" } };

// ═══════ ESG QUESTIONS ═══════
const ESGQ = {
  E: [{ id: "e1", q: "GHG emissions tracked with reduction targets set?", w: 12 }, { id: "e2", q: "Energy efficiency programs implemented?", w: 10 }, { id: "e3", q: "Renewable energy > 20% of total?", w: 10 }, { id: "e4", q: "Water recycling & management system?", w: 8 }, { id: "e5", q: "Zero waste / waste minimization goals?", w: 8 }, { id: "e6", q: "Air quality monitoring & reporting?", w: 6 }, { id: "e7", q: "Biodiversity impact assessment conducted?", w: 8 }, { id: "e8", q: "Environmental compliance (no violations)?", w: 10 }, { id: "e9", q: "Climate risk assessment (TCFD aligned)?", w: 8 }, { id: "e10", q: "Circular economy initiatives?", w: 6 }],
  S: [{ id: "s1", q: "OH&S management system (ISO 45001)?", w: 10 }, { id: "s2", q: "Fair wages & labor practices?", w: 8 }, { id: "s3", q: "D&I policy with measurable targets?", w: 7 }, { id: "s4", q: "Community engagement & CSR programs?", w: 6 }, { id: "s5", q: "Employee training & upskilling?", w: 7 }, { id: "s6", q: "Data privacy & cybersecurity (ISO 27001)?", w: 6 }, { id: "s7", q: "Human rights due diligence?", w: 6 }, { id: "s8", q: "Supply chain social audit?", w: 6 }],
  G: [{ id: "g1", q: "Independent directors > 50% of board?", w: 8 }, { id: "g2", q: "Anti-corruption & bribery policy?", w: 8 }, { id: "g3", q: "Enterprise risk management framework?", w: 7 }, { id: "g4", q: "ESG-linked executive compensation?", w: 6 }, { id: "g5", q: "Whistleblower protection mechanism?", w: 6 }, { id: "g6", q: "Transparent ESG reporting to stakeholders?", w: 7 }, { id: "g7", q: "Board-level ESG committee?", w: 6 }]
};

// ═══════ EHS ITEMS ═══════
const EHS = [
  { id: "ec", l: "Environmental Clearance (MoEFCC)", g: "E" }, { id: "cte", l: "CTE/CTO from SPCB", g: "E" }, { id: "hwm", l: "Hazardous Waste Management Rules 2016", g: "E" },
  { id: "air", l: "Air Act 1981 Compliance", g: "E" }, { id: "water_act", l: "Water Act 1974 Compliance", g: "E" }, { id: "noise", l: "Noise Pollution Rules 2000", g: "E" },
  { id: "ewaste", l: "E-Waste Management Rules 2022", g: "E" }, { id: "plastic", l: "Plastic Waste Management Rules 2016", g: "E" },
  { id: "factory", l: "Factories Act 1948", g: "H" }, { id: "boiler", l: "Indian Boilers Act 1923", g: "H" }, { id: "fire", l: "Fire Safety NOC", g: "H" },
  { id: "elect", l: "Electrical Safety (IE Rules 1956)", g: "H" }, { id: "building", l: "Building & Construction Safety", g: "H" },
  { id: "msds", l: "MSDS for All Chemicals", g: "S" }, { id: "ppe", l: "PPE Compliance & Training", g: "S" }, { id: "erp", l: "Emergency Response Plan", g: "S" },
  { id: "firstaid", l: "First Aid & Medical Facility", g: "S" }, { id: "permit", l: "Work Permit System", g: "S" },
  { id: "iso14", l: "ISO 14001 (EMS)", g: "M" }, { id: "iso45", l: "ISO 45001 (OH&S)", g: "M" }, { id: "brsr", l: "BRSR Reporting (SEBI)", g: "M" },
  { id: "iso50", l: "ISO 50001 (Energy Mgmt)", g: "M" }, { id: "sa8k", l: "SA 8000 / Social Accountability", g: "M" },
];

// ═══════ INDUSTRY BENCHMARKS ═══════
const BENCH = {
  Manufacturing: { intensity: 0.85, esg: 55 }, IT: { intensity: 0.12, esg: 68 }, "Power & Energy": { intensity: 2.5, esg: 42 }, Cement: { intensity: 1.8, esg: 45 },
  Steel: { intensity: 2.2, esg: 40 }, Pharma: { intensity: 0.35, esg: 58 }, FMCG: { intensity: 0.28, esg: 62 }, Automotive: { intensity: 0.65, esg: 55 },
  Construction: { intensity: 1.1, esg: 48 }, Mining: { intensity: 3.0, esg: 38 }, Textiles: { intensity: 0.55, esg: 50 }, "Real Estate": { intensity: 0.4, esg: 52 },
  Education: { intensity: 0.08, esg: 65 }, Healthcare: { intensity: 0.25, esg: 60 }, Default: { intensity: 0.5, esg: 50 }
};

// ═══════ DECARB MEASURES ═══════
const DECARB = [
  { id: "d1", cat: "Energy", m: "Switch to 100% renewable electricity", savings_pct: 30, cost: "Medium", timeline: "12-24 months", scope: 2 },
  { id: "d2", cat: "Energy", m: "Install rooftop solar (1 MW)", savings_pct: 15, cost: "High", timeline: "6-12 months", scope: 2 },
  { id: "d3", cat: "Energy", m: "LED lighting retrofit (100%)", savings_pct: 5, cost: "Low", timeline: "3-6 months", scope: 2 },
  { id: "d4", cat: "Energy", m: "HVAC optimization & smart controls", savings_pct: 8, cost: "Medium", timeline: "6-12 months", scope: 2 },
  { id: "d5", cat: "Energy", m: "Energy audit & ISO 50001 implementation", savings_pct: 10, cost: "Medium", timeline: "6-12 months", scope: 2 },
  { id: "d6", cat: "Fleet", m: "EV transition for company fleet (50%)", savings_pct: 8, cost: "High", timeline: "24-36 months", scope: 1 },
  { id: "d7", cat: "Fleet", m: "Fleet route optimization & telematics", savings_pct: 3, cost: "Low", timeline: "3-6 months", scope: 1 },
  { id: "d8", cat: "Fuel", m: "Switch from coal/FO to natural gas", savings_pct: 12, cost: "High", timeline: "12-24 months", scope: 1 },
  { id: "d9", cat: "Fuel", m: "Biomass co-firing (20%)", savings_pct: 5, cost: "Medium", timeline: "6-12 months", scope: 1 },
  { id: "d10", cat: "Waste", m: "Zero waste to landfill program", savings_pct: 4, cost: "Low", timeline: "12-18 months", scope: 3 },
  { id: "d11", cat: "Waste", m: "Composting & biogas from organic waste", savings_pct: 2, cost: "Low", timeline: "6-12 months", scope: 3 },
  { id: "d12", cat: "Supply", m: "Supplier engagement (SBTi-aligned)", savings_pct: 10, cost: "Medium", timeline: "24-36 months", scope: 3 },
  { id: "d13", cat: "Water", m: "Rainwater harvesting & recycling", savings_pct: 2, cost: "Low", timeline: "6-12 months", scope: 3 },
  { id: "d14", cat: "Travel", m: "Virtual meetings policy (reduce 50% travel)", savings_pct: 3, cost: "Low", timeline: "1-3 months", scope: 3 },
  { id: "d15", cat: "Refrigerant", m: "Low-GWP refrigerant transition (R-32/R-290)", savings_pct: 4, cost: "Medium", timeline: "12-24 months", scope: 1 },
  { id: "d16", cat: "Carbon", m: "Carbon offset / credit purchase", savings_pct: 10, cost: "Variable", timeline: "Immediate", scope: 0 },
];

// ═══════ SDG ALIGNMENT MAP ═══════
const SDGS = [
  { id: 1, g: "No Poverty", ic: "🏘️", c: "#e5243b", ops: ["Fair wages to workers & suppliers", "Community livelihood programs", "Inclusive procurement from local MSMEs"] },
  { id: 2, g: "Zero Hunger", ic: "🌾", c: "#dda63a", ops: ["Employee meal programs", "Agricultural supply chain sustainability", "Food waste reduction & composting"] },
  { id: 3, g: "Good Health", ic: "❤️", c: "#4c9f38", ops: ["Occupational health & safety (ISO 45001)", "Employee wellness programs", "Air & water quality management around facility"] },
  { id: 4, g: "Quality Education", ic: "📚", c: "#c5192d", ops: ["Employee training & skill development", "Community education initiatives", "Sustainability awareness programs"] },
  { id: 5, g: "Gender Equality", ic: "⚧", c: "#ff3a21", ops: ["Women in leadership targets", "Equal pay audits", "Anti-harassment policies (POSH Act)"] },
  { id: 6, g: "Clean Water", ic: "💧", c: "#26bde2", ops: ["Water recycling & zero liquid discharge", "Rainwater harvesting", "Wastewater treatment (STP/ETP)"] },
  { id: 7, g: "Clean Energy", ic: "⚡", c: "#fcc30b", ops: ["Renewable energy procurement (solar/wind)", "Energy efficiency programs", "ISO 50001 implementation"] },
  { id: 8, g: "Decent Work", ic: "💼", c: "#a21942", ops: ["Living wage compliance", "Safe working conditions", "No child/forced labor in supply chain"] },
  { id: 9, g: "Industry & Innovation", ic: "🏗️", c: "#fd6925", ops: ["Clean technology adoption", "R&D in sustainable processes", "Circular economy integration"] },
  { id: 10, g: "Reduced Inequalities", ic: "⚖️", c: "#dd1367", ops: ["D&I policy with targets", "Supplier diversity program", "Accessible infrastructure"] },
  { id: 11, g: "Sustainable Cities", ic: "🏙️", c: "#fd9d24", ops: ["Green building (IGBC/GRIHA/LEED)", "Sustainable transport for employees", "Urban biodiversity initiatives"] },
  { id: 12, g: "Responsible Consumption", ic: "♻️", c: "#bf8b2e", ops: ["Zero waste to landfill program", "Product lifecycle assessment", "Sustainable packaging"] },
  { id: 13, g: "Climate Action", ic: "🌍", c: "#3f7e44", ops: ["GHG reduction targets (SBTi)", "TCFD-aligned climate disclosure", "Carbon neutrality roadmap"] },
  { id: 14, g: "Life Below Water", ic: "🐟", c: "#0a97d9", ops: ["Zero marine pollution from operations", "Sustainable water discharge", "No microplastic use"] },
  { id: 15, g: "Life on Land", ic: "🌲", c: "#56c02b", ops: ["Biodiversity assessment (TNFD LEAP)", "Afforestation & green belt", "No-net-deforestation commitment"] },
  { id: 16, g: "Peace & Justice", ic: "🕊️", c: "#00689d", ops: ["Anti-corruption policy", "Whistleblower mechanism", "Transparent governance & reporting"] },
  { id: 17, g: "Partnerships", ic: "🤝", c: "#19486a", ops: ["Industry sustainability consortiums", "Government-private partnerships", "SDG reporting & disclosure"] },
];

// ═══════ REPORT FRAMEWORK TEMPLATES ═══════
const RPT_TYPES = [
  { k: "ghg", l: "📊 GHG Inventory", cat: "Core", desc: "GHG Protocol based Scope 1/2/3 inventory report" },
  { k: "brsr", l: "📋 BRSR (SEBI)", cat: "India", desc: "Business Responsibility & Sustainability Report — SEBI mandatory" },
  { k: "gri", l: "📘 GRI Standards", cat: "Global", desc: "Global Reporting Initiative 2021 Universal + Topic Standards" },
  { k: "tcfd", l: "🌡️ TCFD", cat: "Climate", desc: "Task Force on Climate-related Financial Disclosures" },
  { k: "ifrs_s2", l: "📐 IFRS S2", cat: "Global", desc: "IFRS Sustainability Disclosure Standard S2 — Climate" },
  { k: "issb", l: "📏 ISSB", cat: "Global", desc: "International Sustainability Standards Board — Full Suite" },
  { k: "csrd", l: "🇪🇺 CSRD/ESRS", cat: "EU", desc: "Corporate Sustainability Reporting Directive — EU ESRS" },
  { k: "cdp", l: "🌐 CDP", cat: "Global", desc: "Carbon Disclosure Project — Climate Change Questionnaire" },
  { k: "esg", l: "🌍 ESG Assessment", cat: "Core", desc: "Comprehensive ESG scoring with peer benchmarking" },
  { k: "eia", l: "🌳 EIA Screening", cat: "India", desc: "Environmental Impact Assessment — MoEFCC 2006" },
  { k: "tnfd", l: "🦋 TNFD LEAP", cat: "Nature", desc: "Taskforce on Nature-related Financial Disclosures — LEAP" },
  { k: "decarb", l: "▽ Decarbonization", cat: "Strategy", desc: "SBTi-aligned decarbonization roadmap & pathway" },
  { k: "sdg", l: "🎯 SDG Alignment", cat: "Global", desc: "UN SDG mapping to company operations & impact" },
  { k: "iso14", l: "🏭 ISO 14001", cat: "Mgmt", desc: "Environmental Management System audit checklist" },
  { k: "ccts", l: "🇮🇳 India CCTS", cat: "India", desc: "Carbon Credit Trading Scheme readiness assessment" },
];

// ═══════ COLORS ═══════
const C = {
  bg: "#05080f", c1: "#0a1020", c2: "#0e1630", bd: "#15213a",
  a: "#00e5b0", a2: "#3d8bfd", a3: "#a78bfa", w: "#ffb347", d: "#ff5c5c",
  t: "#e4eaf4", tm: "#7e92b0", td: "#3d5070",
  s1: "#ff6b6b", s2: "#ffd93d", s3: "#4dabf7", g: "#00e5b0"
};

const fmt = n => { if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + "M"; if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + "K"; return n.toFixed(n < 10 ? 2 : 1) };
const tCO2 = kg => (kg / 1000).toFixed(3);
const pct = (a, b) => b > 0 ? (a / b * 100).toFixed(1) : 0;

// ═══════ COMPONENTS ═══════
function Gau({ v, l, sz = 100, col }) {
  const r = (sz - 12) / 2, ci = 2 * Math.PI * r, off = ci - (Math.min(v, 100) / 100) * ci;
  const rt = v >= 80 ? "Excellent" : v >= 60 ? "Good" : v >= 40 ? "Average" : v >= 20 ? "Poor" : "Critical";
  const rc = v >= 80 ? C.g : v >= 60 ? C.a2 : v >= 40 ? C.w : C.d;
  const cc = col || rc;
  return (<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
    <svg width={sz} height={sz}><circle cx={sz / 2} cy={sz / 2} r={r} fill="none" stroke={C.bd} strokeWidth="6" />
      <circle cx={sz / 2} cy={sz / 2} r={r} fill="none" stroke={cc} strokeWidth="6" strokeDasharray={ci} strokeDashoffset={off} strokeLinecap="round" transform={`rotate(-90 ${sz / 2} ${sz / 2})`} style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)" }} />
      <text x={sz / 2} y={sz / 2 - 3} textAnchor="middle" fill={C.t} fontSize={sz > 80 ? "16" : "12"} fontWeight="900" fontFamily="inherit">{Math.round(v)}</text>
      <text x={sz / 2} y={sz / 2 + 11} textAnchor="middle" fill={cc} fontSize="8" fontWeight="700" fontFamily="inherit">{rt}</text></svg>
    <span style={{ color: C.tm, fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{l}</span></div>);
}

function Donut({ segs, sz = 100, label }) {
  const r = 36, ci = 2 * Math.PI * r, tot = segs.reduce((a, s) => a + s.v, 0) || 1; let cum = 0;
  return (<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
    <svg width={sz} height={sz} viewBox="0 0 100 100">{segs.map((s, i) => {
      const p = s.v / tot, da = p * ci, o = -cum * ci; cum += p;
      return <circle key={i} cx="50" cy="50" r={r} fill="none" stroke={s.c} strokeWidth="10" strokeDasharray={`${da} ${ci - da}`} strokeDashoffset={o} transform="rotate(-90 50 50)" style={{ transition: "all 1s ease-out" }} />;
    })
    }<text x="50" y="47" textAnchor="middle" fill={C.t} fontSize="12" fontWeight="900" fontFamily="inherit">{tCO2(tot)}</text>
      <text x="50" y="58" textAnchor="middle" fill={C.td} fontSize="7" fontFamily="inherit">tCO₂e</text></svg>
    {label && <span style={{ fontSize: 9, color: C.tm, fontWeight: 700, letterSpacing: 1 }}>{label}</span>}</div>);
}

function Pill({ c, children }) { return <span style={{ display: "inline-flex", padding: "2px 7px", borderRadius: 5, fontSize: 8, fontWeight: 800, background: `${c}15`, color: c, letterSpacing: .5, alignItems: "center", gap: 2 }}>{children}</span> }

// ═══════ MAIN APP ═══════
export default function App() {
  const [tab, setTab] = useState("dash");
  const [co, setCo] = useState({ name: "", sector: "", location: "", period: "FY 2025-26", revenue: "", employees: "", base_year: "FY 2024-25", target_year: "FY 2029-30", target_pct: "42" });
  const [entries, setEntries] = useState([]);
  const [addK, setAddK] = useState(""); const [addQ, setAddQ] = useState("");
  const [raw, setRaw] = useState(""); const [parsed, setParsed] = useState([]);
  const [esgA, setEsgA] = useState({}); const [ehsA, setEhsA] = useState({});
  const [leap, setLeap] = useState({ site: "", eco: "", prot: "", species: "", impacts: "", mit: "", area: "" });
  // TNFD Interactive Assessment
  const [tnfdEco, setTnfdEco] = useState({}); const [tnfdImpacts, setTnfdImpacts] = useState([]); const [tnfdMit, setTnfdMit] = useState({});
  const [tnfdAddImpact, setTnfdAddImpact] = useState({ impact: "", type: "Direct", mag: 3, like: 3, rev: "Reversible" });
  const [ccS, setCcS] = useState("india_ccts"); const [ccR, setCcR] = useState(0);
  const [decSel, setDecSel] = useState({});
  const [actions, setActions] = useState([]); const [actIn, setActIn] = useState({ title: "", assignee: "", due: "", priority: "High", status: "Open" });
  const [chat, setChat] = useState([]); const [chatI, setChatI] = useState(""); const [aiL, setAiL] = useState(false);
  const [rptType, setRptType] = useState("ghg"); const [rptGen, setRptGen] = useState(""); const [rptLoading, setRptLoading] = useState(false);
  const [sdgSel, setSdgSel] = useState({});
  const chatR = useRef(null);
  useEffect(() => { chatR.current?.scrollIntoView({ behavior: "smooth" }) }, [chat]);

  // ──── Compute ────
  const T = entries.reduce((a, e) => { a[`s${e.scope}`] += e.em; a.tot += e.em; return a }, { s1: 0, s2: 0, s3: 0, tot: 0 });
  const rev = parseFloat(co.revenue) || 0, emp = parseFloat(co.employees) || 0;
  const intR = rev > 0 ? T.tot / 1000 / rev : 0, intE = emp > 0 ? T.tot / 1000 / emp : 0;
  const byCat = entries.reduce((a, e) => { a[e.cat] = (a[e.cat] || 0) + e.em; return a }, {});
  const bench = BENCH[co.sector] || BENCH.Default;

  // ESG
  const cESG = p => { const qs = ESGQ[p]; const tw = qs.reduce((a, q) => a + q.w, 0); const sc = qs.reduce((a, q) => a + (esgA[q.id] ? q.w : 0), 0); return tw > 0 ? sc / tw * 100 : 0 };
  const eE = cESG("E"), eS = cESG("S"), eG = cESG("G"), eT = eE * .4 + eS * .3 + eG * .3;

  // EHS
  const ehsD = EHS.filter(e => ehsA[e.id]).length, ehsP = ehsD / EHS.length * 100;
  const ehsGaps = EHS.filter(e => !ehsA[e.id]);

  // Decarb
  const decTotal = Object.keys(decSel).filter(k => decSel[k]).reduce((a, k) => { const d = DECARB.find(x => x.id === k); return a + (d ? d.savings_pct : 0) }, 0);
  const decSavings = T.tot * (decTotal / 100);

  // CC
  const ccP = CCP[ccS]; const ccV = ccR * ccP.p; const ccINR = ccV * (ccP.cur === "EUR" ? 92 : 84);

  // ──── Add Entry ────
  const addE = (ek, q) => {
    const ef = EF[ek]; if (!ef || !q) return; const qn = parseFloat(q); const em = qn * ef.f;
    setEntries(p => [...p, { id: Date.now() + Math.random(), ek, label: EF_LABELS[ek] || ek, qty: qn, scope: ef.s, cat: ef.c, em, ef }])
  };
  const rmE = id => setEntries(p => p.filter(e => e.id !== id));

  // ──── Smart Parse ────
  const doParse = () => {
    const ls = raw.split("\n").filter(l => l.trim()); const res = [];
    for (const line of ls) {
      const lo = line.toLowerCase().trim(); const nm = lo.match(/([\d,]+\.?\d*)/); const q = nm ? parseFloat(nm[1].replace(/,/g, "")) : 0; let ok = false;
      for (const r of RULES) { if (r.kw.some(k => lo.includes(k))) { const ef = EF[r.ek]; res.push({ raw: line, ek: r.ek, label: EF_LABELS[r.ek], qty: q, unit: EF_UNITS[r.ek], scope: ef.s, cat: ef.c, em: q * ef.f }); ok = true; break } }
      if (!ok && q > 0) res.push({ raw: line, ek: null, label: "⚠️ Unrecognized", qty: q, unit: "?", scope: 0, cat: "Unknown", em: 0 })
    } setParsed(res)
  };
  const confirmP = () => { parsed.filter(p => p.ek && p.qty > 0).forEach(p => addE(p.ek, p.qty)); setParsed([]); setRaw("") };

  // ──── Actions ────
  const addAction = () => { if (!actIn.title.trim()) return; setActions(p => [...p, { ...actIn, id: Date.now() }]); setActIn({ title: "", assignee: "", due: "", priority: "High", status: "Open" }) };

  // ──── AI recommendations engine (local) ────
  const getRecommendations = () => {
    const recs = [];
    if (T.s1 > 0) { const topS1 = entries.filter(e => e.scope === 1).sort((a, b) => b.em - a.em); if (topS1[0]) recs.push({ type: "Scope 1", sev: "High", text: `Biggest Scope 1 source: ${topS1[0].label} (${tCO2(topS1[0].em)} tCO₂e). ${topS1[0].ek.includes("diesel") ? "DG set ko solar+battery se replace karein." : topS1[0].ek.includes("coal") ? "Coal se gas ya biomass pe switch karein." : topS1[0].ek.includes("r22") || topS1[0].ek.includes("r410") ? "Low-GWP refrigerant (R-32/R-290) pe transition karein." : "Reduction strategy identify karein."}` }) }
    if (T.s2 > 0) {
      const rePct = entries.filter(e => e.ek === "elec_re").reduce((a, e) => a + e.qty, 0); const gridQ = entries.filter(e => e.ek === "elec_india").reduce((a, e) => a + e.qty, 0);
      if (gridQ > 0 && rePct / (gridQ + rePct) < 0.2) recs.push({ type: "Scope 2", sev: "High", text: `Renewable energy share low (${(rePct / (gridQ + rePct) * 100).toFixed(0)}%). Rooftop solar ya OPEX-based green PPA adopt karein for 30-40% savings.` })
    }
    if (T.s3 > T.tot * 0.5) recs.push({ type: "Scope 3", sev: "Medium", text: `Value chain emissions ${(T.s3 / T.tot * 100).toFixed(0)}% hai total ka. Supplier engagement program start karein — top 20 suppliers ko SBTi targets ke liye encourage karein.` });
    if (eT < 50) recs.push({ type: "ESG", sev: "High", text: `ESG score ${eT.toFixed(0)} hai — industry average ${bench.esg} se neeche. Priority: ${eE < 50 ? "Environmental compliance & monitoring" : ""}${eS < 50 ? " Social safeguards" : ""}${eG < 50 ? " Governance framework" : ""} strengthen karein.` });
    if (ehsP < 70) recs.push({ type: "EHS", sev: "Critical", text: `EHS compliance ${ehsP.toFixed(0)}% — ${ehsGaps.length} gaps hain. Priority gaps: ${ehsGaps.slice(0, 3).map(g => g.l).join(", ")}. Non-compliance ka legal risk hai.` });
    if (intR > 0 && intR > bench.intensity * 1.2) recs.push({ type: "Intensity", sev: "Medium", text: `Carbon intensity (${intR.toFixed(3)} tCO₂e/₹Cr) industry benchmark (${bench.intensity}) se ${((intR / bench.intensity - 1) * 100).toFixed(0)}% zyada hai. Efficiency improvement needed.` });
    if (entries.length === 0) recs.push({ type: "Data", sev: "Info", text: "Abhi koi GHG data add nahi hua. GHG Inventory ya Smart Input tab se data add karein analysis shuru karne ke liye." });
    const wasteE = entries.filter(e => e.ek === "waste_land"); if (wasteE.length > 0) recs.push({ type: "Waste", sev: "Low", text: `${(wasteE.reduce((a, e) => a + e.qty, 0) / 1000).toFixed(1)} tonnes waste landfill ja raha hai. Composting + recycling se 60-80% divert ho sakta hai.` });
    return recs;
  };

  // ──── AI Chat ────
  const sendAI = async () => {
    if (!chatI.trim() || aiL) return; const msg = chatI.trim(); setChatI(""); setChat(p => [...p, { r: "user", c: msg }]); setAiL(true);
    const ctx = `You are RAmritam_ESGAI v4.0 — the most advanced ESG Intelligence Agent. Complete consultant + tracker + report generator.
Company: ${co.name || "N/A"} | Sector: ${co.sector || "N/A"} | Location: ${co.location || "N/A"} | Period: ${co.period}
Revenue: ₹${co.revenue || "N/A"} Cr | Employees: ${co.employees || "N/A"} | Target: ${co.target_pct}% reduction by ${co.target_year}
GHG: Total=${tCO2(T.tot)}t (S1=${tCO2(T.s1)}t, S2=${tCO2(T.s2)}t, S3=${tCO2(T.s3)}t) | Intensity: ${intR.toFixed(4)} tCO₂e/₹Cr, ${intE.toFixed(2)} tCO₂e/FTE
ESG: ${eT.toFixed(0)}/100 (E:${eE.toFixed(0)} S:${eS.toFixed(0)} G:${eG.toFixed(0)}) | EHS: ${ehsP.toFixed(0)}% (${ehsGaps.length} gaps)
Decarb: ${decTotal}% planned | CC: $${fmt(ccV)} (${ccR}t@${ccS}) | SDGs: ${SDGS.filter(s => sdgSel[s.id]).map(s => `${s.id}:${s.g}`).join(",") || "None"}
Top emissions: ${Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k}:${tCO2(v)}t`).join(",")}

REPORT FRAMEWORKS YOU CAN GENERATE: GHG Protocol, BRSR(SEBI all 9 principles), GRI 2021(Universal+Topic), TCFD(4 pillars/11 recs), IFRS S2(climate), ISSB(S1+S2), CSRD/ESRS(E1-E5,S1-S4,G1), CDP(C0-C12), ESG Assessment, EIA(MoEFCC 2006), TNFD LEAP, Decarbonization(SBTi), SDG Alignment(17 goals), ISO 14001, India CCTS.

SDG ALIGNMENT: For any report or recommendation, always link to relevant SDGs:
SDG 6(Water), SDG 7(Energy), SDG 8(Work), SDG 9(Industry), SDG 11(Cities), SDG 12(Consumption), SDG 13(Climate), SDG 14(Oceans), SDG 15(Land), SDG 16(Governance), SDG 17(Partnerships).

Indian EFs: Grid=0.708 tCO₂/MWh(CEA 2023), Diesel=2.68 kgCO₂e/L, Petrol=2.31, LPG=1.51 kgCO₂e/kg, Coal=2.42 kgCO₂e/kg.
India CCTS 2026: BEE nodal, Prakriti 2026 announced, obligated sectors: Power/Steel/Cement/Refinery/Aluminium, CCC tradeable on exchanges, est $10-15/tCO₂e.

Respond in Hinglish. Be precise, use tables. Act as senior sustainability consultant. If raw data given, auto-classify Scope 1/2/3 and calculate. Always end with SDG linkage.`;
    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyC7_5Q_TyGQAWaN2C079-xwBw-lPgVUHd4", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: ctx }] }, contents: [...chat.slice(-12).map(m => ({ role: m.r === "assistant" ? "model" : "user", parts: [{ text: m.c }] })), { role: "user", parts: [{ text: msg }] }] })
      });
      const d = await res.json(); const t = d.candidates?.[0]?.content?.parts?.[0]?.text || "Error.";
      setChat(p => [...p, { r: "assistant", c: t }])
    } catch (e) { setChat(p => [...p, { r: "assistant", c: "Error: " + e.message }]) } setAiL(false)
  };

  // ──── Report Generator (All Frameworks) ────
  const COMMON_DATA = `Company: ${co.name || "N/A"} | Sector: ${co.sector || "N/A"} | Location: ${co.location || "N/A"} | Period: ${co.period}
Revenue: ₹${co.revenue || "N/A"} Cr | Employees: ${co.employees || "N/A"} | Target: ${co.target_pct}% reduction by ${co.target_year}
GHG: Total=${tCO2(T.tot)}tCO₂e (S1=${tCO2(T.s1)}t, S2=${tCO2(T.s2)}t, S3=${tCO2(T.s3)}t)
Entries: ${entries.slice(0, 15).map(e => `${e.label}:${e.qty}${EF_UNITS[e.ek] || ""}=${tCO2(e.em)}t(S${e.scope})`).join("|")}
Intensity: ${intR.toFixed(4)} tCO₂e/₹Cr, ${intE.toFixed(2)} tCO₂e/FTE
ESG: ${eT.toFixed(0)}/100 (E:${eE.toFixed(0)} S:${eS.toFixed(0)} G:${eG.toFixed(0)}) | EHS: ${ehsP.toFixed(0)}% (${ehsGaps.length} gaps: ${ehsGaps.slice(0, 5).map(g => g.l).join(",")})
Decarb: ${decTotal}% planned | CC: ${ccR}t @ ${ccS} = $${fmt(ccV)}
LEAP: Site=${leap.site || "N/A"} | Ecosystems=${leap.eco || "N/A"} | Species=${leap.species || "N/A"}
SDGs selected: ${SDGS.filter(s => sdgSel[s.id]).map(s => `SDG${s.id}:${s.g}`).join(",") || "None"}`;

  const genReport = async () => {
    if (rptLoading) return; setRptLoading(true); setRptGen("");
    const P = {
      ghg: `Generate GHG Inventory Report (GHG Protocol Corporate Standard):
SECTIONS: 1.Executive Summary 2.Organizational Boundary(equity/control approach) 3.Operational Boundary(S1/S2/S3) 4.Base Year(${co.base_year}) 5.Scope 1-Direct(stationary,mobile,fugitive,process) 6.Scope 2-Indirect Energy(location/market-based) 7.Scope 3-Value Chain(all 15 categories) 8.Total Emissions & Intensity Metrics 9.Uncertainty & Data Quality Assessment 10.Reduction Targets(SBTi aligned) 11.Methodology & EF Sources 12.Verification Statement
${COMMON_DATA}
Show formulas: Activity Data × EF = Emissions. Reference IPCC/CEA/DEFRA factors.`,

      brsr: `Generate BRSR Report (SEBI Format — All 9 Principles):
SECTIONS: Section A-General Disclosures | Section B-Management & Process | Section C-Principle-wise Performance:
P1(Ethics) P2(Product Safety) P3(Employee Wellbeing) P4(Stakeholder Engagement) P5(Human Rights) P6(Environment-GHG,Energy,Water,Waste,Biodiversity,EIA) P7(Public Policy) P8(Inclusive Growth) P9(Consumer Value)
For P6: Essential Indicators(energy,water,emissions,waste) + Leadership Indicators(LCA,EPR,biodiversity offsets)
${COMMON_DATA}
Format as BRSR disclosure tables. Use SEBI Listing Regulation format. Include Principle 6 Essential + Leadership indicators.`,

      gri: `Generate GRI Standards Report (GRI 2021 Universal + Topic Standards):
SECTIONS using GRI structure:
GRI 2: General Disclosures (2-1 to 2-30: org details, governance, strategy, stakeholder engagement)
GRI 3: Material Topics (3-1 to 3-3: materiality assessment process, list of material topics)
Topic Standards:
GRI 302: Energy (302-1 to 302-5)
GRI 303: Water (303-1 to 303-5)
GRI 305: Emissions (305-1 to 305-7: S1,S2,S3,intensity,reductions,ODS,NOx)
GRI 306: Waste (306-1 to 306-5)
GRI 403: OH&S (403-1 to 403-10)
GRI 404: Training (404-1 to 404-3)
GRI 405: Diversity (405-1, 405-2)
GRI 201: Economic (201-1 to 201-4)
${COMMON_DATA}
Format each disclosure with: GRI Code | Disclosure Title | Our Response | Data/Evidence.`,

      tcfd: `Generate TCFD Report (Task Force on Climate-related Financial Disclosures):
SECTIONS — 4 Pillars, 11 Recommendations:
GOVERNANCE: (a)Board oversight of climate risks (b)Management's role in climate risk assessment
STRATEGY: (a)Climate risks & opportunities identified (b)Impact on business,strategy,financial planning (c)Resilience under 1.5°C,2°C,4°C scenarios
RISK MANAGEMENT: (a)Process for identifying climate risks (b)Process for managing climate risks (c)Integration into overall risk management
METRICS & TARGETS: (a)Metrics used — GHG S1/S2/S3, carbon intensity, energy intensity (b)Scope 1,2,3 emissions (c)Targets — SBTi, net-zero pathway, interim targets
Include: Physical risks(acute/chronic), Transition risks(policy,technology,market,reputation), Opportunities(resource efficiency,energy source,products,markets,resilience)
Scenario analysis: Conservative(4°C), Paris-aligned(2°C), Net-Zero(1.5°C)
${COMMON_DATA}`,

      ifrs_s2: `Generate IFRS S2 Climate-related Disclosures Report:
SECTIONS per IFRS S2 (Sustainability Disclosure Standard):
1.GOVERNANCE: Climate governance structure, board competencies, management processes, integration in strategy
2.STRATEGY: Climate risks/opportunities(physical+transition), current/anticipated financial effects, climate resilience(scenario analysis 1.5°C/2°C/4°C), transition plans
3.RISK MANAGEMENT: Process for climate risk identification/assessment/prioritization/monitoring, integration with enterprise risk
4.METRICS & TARGETS: Cross-industry metrics(S1/S2/S3 emissions per GHG Protocol, carbon intensity, internal carbon price, climate-related capex), industry-specific metrics, SBTi targets, interim & long-term targets, progress tracking
Include financed emissions if applicable. Reference SASB industry standards.
${COMMON_DATA}`,

      issb: `Generate ISSB Full Sustainability Disclosure (IFRS S1 + S2):
IFRS S1 — General Requirements: Sustainability governance, strategy integration, risk management, metrics
IFRS S2 — Climate: All 4 pillars (Governance,Strategy,Risk Mgmt,Metrics)
Connected financial statement linkage. Value chain considerations.
Transition plan disclosure. Climate scenario analysis. Industry-based metrics (SASB).
${COMMON_DATA}`,

      csrd: `Generate CSRD/ESRS Report (EU Corporate Sustainability Reporting Directive):
SECTIONS per European Sustainability Reporting Standards:
ESRS 1: General Requirements (double materiality)
ESRS 2: General Disclosures (governance, strategy, IRO management, metrics)
ESRS E1: Climate Change (GHG emissions, energy, targets, transition plan)
ESRS E2: Pollution (air/water/soil pollution management)
ESRS E3: Water & Marine Resources
ESRS E4: Biodiversity & Ecosystems (TNFD LEAP integration)
ESRS E5: Resource Use & Circular Economy
ESRS S1: Own Workforce
ESRS S2: Workers in Value Chain
ESRS G1: Business Conduct
Double Materiality Assessment: Impact materiality + Financial materiality
${COMMON_DATA}
Apply EU Taxonomy alignment where applicable.`,

      cdp: `Generate CDP Climate Change Questionnaire Response:
SECTIONS per CDP structure:
C0: Introduction (org profile)
C1: Governance (board/management oversight)
C2: Risks & Opportunities (identification process, risk types, financial impact)
C3: Business Strategy (integration, scenario analysis, transition plan)
C4: Targets & Performance (emissions targets, SBTi, progress)
C5: Emissions Methodology (consolidation, gases, standards)
C6: Emissions Data (S1,S2,S3 by category, biogenic)
C7: Emissions Breakdown (by business/geography/activity)
C8: Energy (consumption, generation, efficiency)
C9: Additional Metrics
C10: Verification
C11: Carbon Pricing (ICP, ETS participation, India CCTS readiness)
C12: Engagement (supply chain, policy, public advocacy)
${COMMON_DATA}`,

      esg: `Generate Comprehensive ESG Assessment:
1.ESG Overview & Rating Methodology (E:40%,S:30%,G:30%)
2.Environmental: GHG(S1/S2/S3),energy,water,waste,biodiversity,compliance
3.Social: OH&S,labor,D&I,community,training,data privacy,human rights
4.Governance: Board,ethics,risk mgmt,ESG compensation,whistleblower,transparency
5.ESG Score Card with industry benchmarking(${co.sector}:avg=${bench.esg})
6.Materiality Matrix 7.Risk Heat Map 8.Improvement Roadmap 9.SDG Alignment
${COMMON_DATA}`,

      eia: `Generate EIA Screening Report (MoEFCC EIA Notification 2006):
1.Project Description & Justification 2.Baseline Environmental Status(air,water,noise,soil,ecology,socio-economic)
3.Impact Identification(construction+operation phase) 4.Impact Assessment Matrix(magnitude×significance)
5.Environmental Management Plan(EMP) 6.Mitigation Measures(avoid→minimize→restore→offset)
7.Environmental Monitoring Plan(parameters,frequency,responsibility) 8.Risk Assessment
9.Public Consultation Summary 10.Compliance with Conditions
${COMMON_DATA}
Site: ${leap.site || co.location} | Ecosystems: ${leap.eco || "N/A"} | Protected: ${leap.prot || "N/A"} | Species: ${leap.species || "N/A"}`,

      tnfd: `Generate TNFD LEAP Biodiversity Assessment Report:
Full TNFD LEAP Framework:
L-LOCATE: Site geo-coordinates, ecosystem types, proximity to KBAs/protected areas, dependency mapping
E-EVALUATE: Ecosystem condition assessment, species inventory, habitat quality, ecosystem services valuation
A-ASSESS: Impact significance matrix(direct/indirect/cumulative), nature-related risks(physical,transition,systemic), materiality
P-PREPARE: Mitigation hierarchy(Avoid→Minimize→Restore→Offset), targets, disclosure metrics, monitoring KPIs
Include: Biodiversity footprint, no-net-loss/net-gain commitment, IUCN species status
${COMMON_DATA}
Site: ${leap.site || "N/A"} | Area: ${leap.area || "N/A"}ha | Ecosystems: ${leap.eco || "N/A"} | Species: ${leap.species || "N/A"} | Impacts: ${leap.impacts || "N/A"} | Mitigation: ${leap.mit || "N/A"}`,

      decarb: `Generate Decarbonization Strategy (SBTi-aligned):
1.Current Baseline(${tCO2(T.tot)}tCO₂e) 2.Science-Based Target(${co.target_pct}% by ${co.target_year}, 1.5°C pathway)
3.Reduction Measures: ${DECARB.filter(d => decSel[d.id]).map(d => `${d.m}(-${d.savings_pct}%,${d.cost},${d.timeline})`).join("|") || "Auto-recommend"}
4.Year-by-Year Emission Pathway 5.Investment & ROI Analysis
6.Carbon Credit Strategy(India CCTS,VCS,GS) 7.Residual Emissions & Offset Plan 8.Monitoring & MRV
Decarb potential: ${decTotal}% | Savings: ${tCO2(decSavings)}t
${COMMON_DATA}`,

      sdg: `Generate SDG Alignment Report for ${co.name || "the company"}:
Map ALL 17 UN Sustainable Development Goals to company operations.
For each SDG: (a)Relevance to ${co.sector || "sector"} (b)Current initiatives (c)KPIs & metrics (d)Gaps & opportunities (e)Targets
Selected priority SDGs: ${SDGS.filter(s => sdgSel[s.id]).map(s => `SDG${s.id}:${s.g}`).join(",") || "All 17"}
Highlight: Direct contributions, Indirect contributions, Value chain impact
Include SDG Impact Matrix showing High/Medium/Low alignment per goal.
${COMMON_DATA}`,

      iso14: `Generate ISO 14001:2015 EMS Gap Assessment:
SECTIONS per ISO 14001 clauses:
4.Context of Organization(interested parties,scope,EMS)
5.Leadership(policy,roles,responsibilities)
6.Planning(risks,environmental aspects,objectives,compliance obligations)
7.Support(resources,competence,awareness,communication,documented info)
8.Operation(operational planning,emergency preparedness)
9.Performance Evaluation(monitoring,internal audit,management review)
10.Improvement(nonconformity,corrective action,continual improvement)
Current EHS compliance: ${ehsP.toFixed(0)}% | Gaps: ${ehsGaps.map(g => g.l).join(",")}
${COMMON_DATA}`,

      ccts: `Generate India CCTS Readiness Assessment:
1.CCTS Overview(BEE framework,Prakriti 2026 announcement)
2.Applicability Check(obligated entity status for ${co.sector || "sector"})
3.Current Emissions Baseline(PAT cycle alignment)
4.MRV System Readiness(monitoring,reporting,verification)
5.Carbon Credit Certificate(CCC) Generation Potential
6.Trading Strategy(designated exchanges,bilateral)
7.International Credit Integration(VCS/GS portability)
8.Compliance Timeline & Action Plan
9.Financial Impact Analysis(carbon pricing scenarios $10-50/tCO₂e)
Current: ${tCO2(T.tot)}tCO₂e | Reduction potential: ${decTotal}% | CC value: $${fmt(ccV)}
${COMMON_DATA}`
    };

    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyC7_5Q_TyGQAWaN2C079-xwBw-lPgVUHd4", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: `You are RAmritam_ESGAI — expert sustainability report generator. Generate professional, detailed reports. Use tables where appropriate. Include specific data points, calculations, and framework references. Company: ${co.name || "N/A"} | ${co.sector || "N/A"} | ${co.location || "N/A"}. Respond in Hinglish with professional English technical terms. Every report must end with SDG Alignment section mapping to relevant SDGs with specific operational links.` }] }, contents: [{ role: "user", parts: [{ text: P[rptType] || P.ghg }] }] })
      });
      const d = await res.json(); setRptGen(d.candidates?.[0]?.content?.parts?.[0]?.text || "Report generation failed.")
    } catch (e) { setRptGen("Error: " + e.message) } setRptLoading(false)
  };

  // ──── Export: PDF (Print) ────
  const exportPDF = () => {
    if (!rptGen) return;
    const rptTitle = RPT_TYPES.find(r => r.k === rptType)?.l || "Report";
    const sdgBadges = SDGS.filter(s => sdgSel[s.id]).map(s => `<span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;background:${s.c}20;color:${s.c};margin:2px">${s.ic} SDG ${s.id}: ${s.g}</span>`).join("");
    const scopeRows = entries.map(e => `<tr><td style="padding:4px 8px;border:1px solid #ddd">S${e.scope}</td><td style="padding:4px 8px;border:1px solid #ddd">${e.label}</td><td style="padding:4px 8px;border:1px solid #ddd">${e.qty.toLocaleString()} ${EF_UNITS[e.ek] || ""}</td><td style="padding:4px 8px;border:1px solid #ddd">${e.ef.f} ${e.ef.u}</td><td style="padding:4px 8px;border:1px solid #ddd;font-weight:700">${tCO2(e.em)} tCO₂e</td></tr>`).join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${rptTitle} — ${co.name || "Company"}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800;900&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'DM Sans',system-ui,sans-serif;color:#1a1a2e;padding:40px 50px;line-height:1.7;font-size:12px}
@media print{body{padding:20px 30px}@page{margin:15mm 12mm;size:A4}}
.header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #00d4aa;padding-bottom:16px;margin-bottom:24px}
.logo{display:flex;align-items:center;gap:10px}
.logo-box{width:40px;height:40px;border-radius:8px;background:linear-gradient(135deg,#00d4aa,#3d8bfd);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:16px}
.logo-text{font-size:18px;font-weight:900;letter-spacing:0.5px}
.logo-sub{font-size:8px;color:#666;letter-spacing:2px;text-transform:uppercase}
.meta{text-align:right;font-size:10px;color:#666}
.title{font-size:20px;font-weight:900;color:#0a1020;margin-bottom:6px;padding:12px 0;border-bottom:1px solid #e0e0e0}
.subtitle{font-size:10px;color:#666;margin-bottom:20px}
.kpi-row{display:flex;gap:12px;margin:16px 0}
.kpi{flex:1;padding:12px;border-radius:8px;border:1px solid #e8e8e8;border-left:4px solid #00d4aa}
.kpi-label{font-size:8px;color:#888;text-transform:uppercase;letter-spacing:1px;font-weight:700}
.kpi-val{font-size:18px;font-weight:900;color:#1a1a2e;margin-top:4px}
.kpi-sub{font-size:9px;color:#999;margin-top:2px}
.content{white-space:pre-wrap;font-size:11.5px;line-height:1.8;color:#333;margin:20px 0;page-break-inside:auto}
table{width:100%;border-collapse:collapse;font-size:10px;margin:12px 0}
th{background:#f0f4f8;padding:6px 8px;text-align:left;border:1px solid #ddd;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:0.5px}
td{padding:4px 8px;border:1px solid #ddd}
.sdg-section{margin:16px 0;padding:12px;background:#f8fffe;border-radius:8px;border:1px solid #e0f5ee}
.sdg-title{font-size:11px;font-weight:800;color:#00a885;margin-bottom:8px}
.footer{margin-top:30px;padding-top:12px;border-top:2px solid #e0e0e0;display:flex;justify-content:space-between;font-size:8px;color:#999}
.disclaimer{margin-top:20px;padding:10px;background:#fff8f0;border-radius:6px;border:1px solid #ffe0b2;font-size:9px;color:#8d6e63;line-height:1.5}
.section-break{page-break-before:auto;margin-top:16px}
</style></head><body>
<div class="header">
<div class="logo"><div class="logo-box">RA</div><div><div class="logo-text">RAmritam_ESGAI</div><div class="logo-sub">ESG Intelligence Platform • VANTAGECO ESGmetric Pvt. Ltd.</div></div></div>
<div class="meta">Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}<br/>Period: ${co.period}<br/>Confidential</div>
</div>
<div class="title">${rptTitle} Report</div>
<div class="subtitle">${co.name || "Company"} | ${co.sector || "Sector"} | ${co.location || "Location"} | ${co.period}</div>
<div class="kpi-row">
<div class="kpi"><div class="kpi-label">Total Emissions</div><div class="kpi-val">${tCO2(T.tot)} tCO₂e</div><div class="kpi-sub">S1:${tCO2(T.s1)}t | S2:${tCO2(T.s2)}t | S3:${tCO2(T.s3)}t</div></div>
<div class="kpi" style="border-left-color:#3d8bfd"><div class="kpi-label">ESG Score</div><div class="kpi-val">${eT.toFixed(0)}/100</div><div class="kpi-sub">E:${eE.toFixed(0)} | S:${eS.toFixed(0)} | G:${eG.toFixed(0)}</div></div>
<div class="kpi" style="border-left-color:#ffb347"><div class="kpi-label">EHS Compliance</div><div class="kpi-val">${ehsP.toFixed(0)}%</div><div class="kpi-sub">${ehsD}/${EHS.length} items compliant</div></div>
<div class="kpi" style="border-left-color:#a78bfa"><div class="kpi-label">Carbon Intensity</div><div class="kpi-val">${intR > 0 ? intR.toFixed(3) : "—"}</div><div class="kpi-sub">tCO₂e / ₹Cr Revenue</div></div>
</div>
${entries.length > 0 ? `<div class="section-break"><h3 style="font-size:13px;color:#1a1a2e;margin-bottom:8px">GHG Emissions Inventory Summary</h3>
<table><thead><tr><th>Scope</th><th>Source</th><th>Activity Data</th><th>Emission Factor</th><th>Emissions</th></tr></thead><tbody>${scopeRows}</tbody>
<tfoot><tr style="font-weight:900;background:#f0f8ff"><td colspan="4" style="padding:6px 8px;border:1px solid #ddd">TOTAL</td><td style="padding:6px 8px;border:1px solid #ddd">${tCO2(T.tot)} tCO₂e</td></tr></tfoot></table></div>` : ""}
<div class="content">${rptGen.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
${sdgBadges ? `<div class="sdg-section"><div class="sdg-title">🎯 SDG Alignment</div>${sdgBadges}</div>` : ""}
<div class="disclaimer">⚠️ Disclaimer: This report is generated by RAmritam_ESGAI using AI-assisted analysis. Data accuracy depends on user inputs. Emission factors sourced from IPCC 2021, CEA India 2023, DEFRA 2023. This report should be reviewed by qualified professionals before use in regulatory filings or public disclosures. Not a substitute for third-party verification/assurance.</div>
<div class="footer"><span>Generated by RAmritam_ESGAI v4.0 | VANTAGECO ESGmetric Pvt. Ltd.</span><span>Frameworks: GHG Protocol, ${RPT_TYPES.find(r => r.k === rptType)?.l || ""}</span><span>Page 1</span></div>
</body></html>`;
    const w = window.open("", "_blank", "width=900,height=700"); if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 600) }
  };

  // ──── Export: DOC ────
  const exportDOC = () => {
    if (!rptGen) return;
    const rptTitle = RPT_TYPES.find(r => r.k === rptType)?.l || "Report";
    const sdgText = SDGS.filter(s => sdgSel[s.id]).map(s => `SDG ${s.id}: ${s.g}`).join(" | ");
    const entriesText = entries.map(e => `${e.label}: ${e.qty} ${EF_UNITS[e.ek] || ""} → ${tCO2(e.em)} tCO₂e (Scope ${e.scope})`).join("\n");
    const docContent = `
${rptTitle} REPORT
${"═".repeat(60)}
Company: ${co.name || "N/A"}
Sector: ${co.sector || "N/A"}
Location: ${co.location || "N/A"}
Period: ${co.period}
Revenue: ₹${co.revenue || "N/A"} Crore | Employees: ${co.employees || "N/A"}
Generated: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
Report by: RAmritam_ESGAI v4.0 | VANTAGECO ESGmetric Pvt. Ltd.
${"═".repeat(60)}

KEY PERFORMANCE INDICATORS
${"─".repeat(40)}
Total GHG Emissions: ${tCO2(T.tot)} tCO₂e
  Scope 1 (Direct): ${tCO2(T.s1)} tCO₂e (${pct(T.s1, T.tot)}%)
  Scope 2 (Energy): ${tCO2(T.s2)} tCO₂e (${pct(T.s2, T.tot)}%)
  Scope 3 (Value Chain): ${tCO2(T.s3)} tCO₂e (${pct(T.s3, T.tot)}%)
Carbon Intensity: ${intR > 0 ? intR.toFixed(4) : "N/A"} tCO₂e/₹Cr Revenue
Per Employee: ${intE > 0 ? intE.toFixed(2) : "N/A"} tCO₂e/FTE
ESG Score: ${eT.toFixed(0)}/100 (E:${eE.toFixed(0)} S:${eS.toFixed(0)} G:${eG.toFixed(0)})
EHS Compliance: ${ehsP.toFixed(0)}% (${ehsD}/${EHS.length} items)
Decarb Potential: -${decTotal}%
Target: -${co.target_pct}% by ${co.target_year}

${entries.length > 0 ? `GHG INVENTORY DETAILS\n${"─".repeat(40)}\n${entriesText}\n` : ""}
${"═".repeat(60)}
REPORT CONTENT
${"═".repeat(60)}

${rptGen}

${"═".repeat(60)}
SDG ALIGNMENT
${"─".repeat(40)}
${sdgText || "No SDGs selected — use SDG tab to map goals"}

${"═".repeat(60)}
METHODOLOGY & SOURCES
${"─".repeat(40)}
• GHG Protocol Corporate Standard (WRI/WBCSD)
• Emission Factors: IPCC 2021, CEA India 2023, DEFRA 2023
• ESG Methodology: GRI 2021 + BRSR (SEBI) weighted scoring
• Framework: ${rptTitle}
• Tool: RAmritam_ESGAI v4.0

DISCLAIMER
${"─".repeat(40)}
This report is generated by AI-assisted analysis. Data accuracy
depends on user inputs. Should be reviewed by qualified professionals
before regulatory filings. Not a substitute for third-party assurance.

© VANTAGECO ESGmetric Pvt. Ltd. | Contact: rajamritam@gmail.com
`;
    const blob = new Blob([docContent], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${(co.name || "Company").replace(/\s+/g, "_")}_${rptType.toUpperCase()}_Report_${co.period.replace(/\s+/g, "")}.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url)
  };

  // ──── Export: TXT ────
  const exportTXT = () => {
    if (!rptGen) return;
    const blob = new Blob([rptGen], { type: "text/plain" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = `${(co.name || "Company").replace(/\s+/g, "_")}_${rptType.toUpperCase()}_${co.period.replace(/\s+/g, "")}.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url)
  };
  const inp = { width: "100%", padding: "8px 10px", background: C.bg, border: `1px solid ${C.bd}`, borderRadius: 7, color: C.t, fontSize: 11, fontFamily: "inherit", outline: "none", boxSizing: "border-box" };
  const lbl = { fontSize: 9, color: C.tm, fontWeight: 700, marginBottom: 2, display: "block", letterSpacing: 1, textTransform: "uppercase" };
  const card = { background: C.c1, border: `1px solid ${C.bd}`, borderRadius: 12, padding: 16 };
  const cardT = { fontSize: 12, fontWeight: 900, color: C.t, marginBottom: 12, display: "flex", alignItems: "center", gap: 6, letterSpacing: .3 };
  const btn = v => ({
    padding: "8px 16px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 800, fontFamily: "inherit", letterSpacing: .5,
    background: v === "p" ? `linear-gradient(135deg,${C.a},#00b890)` : v === "d" ? `linear-gradient(135deg,${C.d},#cc3030)` : v === "w" ? `linear-gradient(135deg,${C.w},#e08530)` : v === "a2" ? `linear-gradient(135deg,${C.a2},#2a6cd4)` : C.bd, color: "#fff"
  });
  const chk = on => ({ display: "flex", alignItems: "center", gap: 7, padding: "6px 10px", borderRadius: 7, cursor: "pointer", background: on ? `${C.a}0d` : C.bg, border: `1px solid ${on ? C.a + "44" : "transparent"}` });
  const chkB = on => ({ width: 16, height: 16, borderRadius: 4, border: `2px solid ${on ? C.a : C.td}`, background: on ? C.a : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#fff", flexShrink: 0 });

  const recs = getRecommendations();

  const TABS = [{ id: "dash", l: "Dashboard", ic: "◈" }, { id: "ghg", l: "GHG", ic: "⬡" }, { id: "smart", l: "Smart⚡", ic: "⚡" }, { id: "esg", l: "ESG", ic: "◎" }, { id: "ehs", l: "EHS", ic: "△" },
  { id: "carbon", l: "Credits", ic: "◆" }, { id: "decarb", l: "Decarb", ic: "▽" }, { id: "leap", l: "TNFD", ic: "❋" }, { id: "sdg", l: "SDG", ic: "🎯" }, { id: "consult", l: "Consult", ic: "★" }, { id: "actions", l: "Actions", ic: "☑" },
  { id: "report", l: "Reports", ic: "⊞" }, { id: "ai", l: "AI Agent", ic: "◉" }];

  return (<div style={{ minHeight: "100vh", background: C.bg, color: C.t, fontFamily: "'DM Sans','Outfit',system-ui,sans-serif" }}>
    {/* HEADER */}
    <div style={{ background: `linear-gradient(135deg,${C.c1} 0%,#0d1535 50%,${C.c1} 100%)`, borderBottom: `1px solid ${C.bd}`, padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg,${C.a},${C.a2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: "#fff" }}>RA</div>
        <div><div style={{ fontSize: 13, fontWeight: 900 }}>R<span style={{ color: C.a }}>A</span>mritam<span style={{ color: C.a2 }}>_</span><span style={{ color: C.a }}>ESG</span><span style={{ color: C.a2 }}>AI</span><span style={{ fontSize: 8, color: C.td, marginLeft: 4 }}>v4.0</span></div>
          <div style={{ fontSize: 7, color: C.td, letterSpacing: 2 }}>CONSULTANT • TRACKER • REPORT GENERATOR</div></div></div>
      <div style={{ display: "flex", gap: 1, background: C.bg, borderRadius: 9, padding: 2, flexWrap: "wrap" }}>
        {TABS.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{
          padding: "5px 9px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 9, fontWeight: 700, fontFamily: "inherit",
          background: tab === t.id ? `linear-gradient(135deg,${C.a},${C.a2})` : "transparent", color: tab === t.id ? "#fff" : C.td
        }}>{t.ic} {t.l}</button>)}
      </div></div>

    <div style={{ padding: "14px 16px", maxWidth: 1280, margin: "0 auto" }}>

      {/* ═══ DASHBOARD ═══ */}
      {tab === "dash" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Setup */}
        <div style={card}><div style={cardT}>◈ Project Setup</div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr", gap: 8 }}>
            {[{ k: "name", l: "Company", ph: "Ambuja Cement" }, { k: "sector", l: "Sector", ph: "Manufacturing" }, { k: "location", l: "Location", ph: "Nawada, Bihar" }, { k: "period", l: "Period", ph: "FY 2025-26" },
            { k: "revenue", l: "Revenue ₹Cr", ph: "500" }, { k: "employees", l: "Employees", ph: "1200" }, { k: "target_pct", l: "Target %", ph: "42" }, { k: "target_year", l: "Target Year", ph: "FY 2029-30" }].map(f =>
              <div key={f.k}><label style={lbl}>{f.l}</label><input style={inp} value={co[f.k]} onChange={e => setCo({ ...co, [f.k]: e.target.value })} placeholder={f.ph} /></div>)}
          </div></div>

        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10 }}>
          {[{ l: "Total Emissions", v: `${tCO2(T.tot)} t`, c: C.w, sub: `S1:${pct(T.s1, T.tot)}% S2:${pct(T.s2, T.tot)}% S3:${pct(T.s3, T.tot)}%` },
          { l: "ESG Score", v: `${eT.toFixed(0)}/100`, c: eT >= 60 ? C.g : C.w, sub: `E:${eE.toFixed(0)} S:${eS.toFixed(0)} G:${eG.toFixed(0)}` },
          { l: "EHS", v: `${ehsP.toFixed(0)}%`, c: ehsP >= 80 ? C.g : ehsP >= 50 ? C.w : C.d, sub: `${ehsGaps.length} gaps` },
          { l: "Intensity/Rev", v: intR > 0 ? `${intR.toFixed(3)}` : "—", c: C.a2, sub: "tCO₂e/₹Cr" },
          { l: "Decarb Path", v: `-${decTotal}%`, c: C.g, sub: `${tCO2(decSavings)}t saveable` },
          { l: "CC Value", v: ccR > 0 ? `$${fmt(ccV)}` : "—", c: C.a3, sub: ccR > 0 ? `₹${fmt(ccINR)}` : "Set in Credits" }].map((k, i) =>
            <div key={i} style={{ ...card, borderLeft: `3px solid ${k.c}`, padding: 12 }}>
              <div style={{ fontSize: 8, color: C.td, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>{k.l}</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: k.c }}>{k.v}</div>
              <div style={{ fontSize: 9, color: C.tm, marginTop: 2 }}>{k.sub}</div></div>)}
        </div>

        {/* Charts + Recommendations */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <div style={card}><div style={cardT}>Scope Mix</div>
            {T.tot > 0 ? <Donut segs={[{ v: T.s1, c: C.s1 }, { v: T.s2, c: C.s2 }, { v: T.s3, c: C.s3 }]} sz={120} />
              : <div style={{ textAlign: "center", color: C.td, padding: 20, fontSize: 10 }}>Add GHG data</div>}
            <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 8 }}>
              {[{ l: "S1", c: C.s1 }, { l: "S2", c: C.s2 }, { l: "S3", c: C.s3 }].map(s => <div key={s.l} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: s.c }} /><span style={{ fontSize: 8, color: C.tm }}>{s.l}</span></div>)}
            </div></div>

          <div style={card}><div style={cardT}>ESG vs Benchmark</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14 }}>
              <Gau v={eT} l="Your ESG" sz={90} />
              <Gau v={bench.esg} l="Industry" sz={90} col={C.a2} />
            </div></div>

          <div style={card}><div style={cardT}>SBTi Target Path</div>
            <div style={{ padding: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: C.tm, marginBottom: 4 }}>
                <span>{co.base_year}</span><span>{co.target_year}</span></div>
              <div style={{ height: 8, background: C.bd, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 4, background: `linear-gradient(90deg,${C.a},${C.a2})`, width: `${Math.min(decTotal / (parseFloat(co.target_pct) || 42) * 100, 100)}%`, transition: "width 1s" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, marginTop: 4 }}>
                <span style={{ color: C.g }}>Planned: -{decTotal}%</span>
                <span style={{ color: C.w }}>Target: -{co.target_pct}%</span>
              </div></div></div>
        </div>

        {/* Quick Recommendations */}
        {recs.length > 0 && <div style={card}><div style={cardT}>★ AI Consultant Recommendations</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {recs.slice(0, 5).map((r, i) => <div key={i} style={{ padding: "8px 12px", background: C.bg, borderRadius: 8, borderLeft: `3px solid ${r.sev === "Critical" ? C.d : r.sev === "High" ? C.w : r.sev === "Medium" ? C.a2 : C.g}`, fontSize: 11, color: C.tm, lineHeight: 1.6 }}>
              <Pill c={r.sev === "Critical" ? C.d : r.sev === "High" ? C.w : r.sev === "Medium" ? C.a2 : C.g}>{r.sev} • {r.type}</Pill>
              <span style={{ marginLeft: 8 }}>{r.text}</span></div>)}</div></div>}

        {/* SDG + Frameworks */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={card}><div style={cardT}>🎯 SDG Alignment</div>
            {SDGS.filter(s => sdgSel[s.id]).length > 0 ? <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                {SDGS.filter(s => sdgSel[s.id]).map(s => <span key={s.id} style={{ display: "inline-flex", padding: "2px 6px", borderRadius: 4, fontSize: 8, fontWeight: 800, background: `${s.c}18`, color: s.c }}>{s.ic} {s.id}: {s.g}</span>)}
              </div>
              <div style={{ marginTop: 6, fontSize: 9, color: C.td }}>{SDGS.filter(s => sdgSel[s.id]).length}/17 SDGs mapped → SDG tab se manage karein</div>
            </div> : <div style={{ fontSize: 10, color: C.td, padding: 8 }}>SDG tab se goals select karein</div>}
          </div>
          <div style={card}><div style={cardT}>📚 15 Report Frameworks</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {["GHG Protocol", "BRSR", "GRI 2021", "TCFD", "IFRS S2", "ISSB", "CSRD/ESRS", "CDP", "TNFD LEAP", "India CCTS", "SBTi", "MoEFCC EIA", "ISO 14001", "SDG", "Decarbonization"].map(f =>
                <Pill key={f} c={C.a}>{f}</Pill>)}
            </div>
            <div style={{ marginTop: 6, fontSize: 9, color: C.td }}>Reports tab se generate karein</div>
          </div></div>
      </div>}

      {/* ═══ GHG INVENTORY ═══ */}
      {tab === "ghg" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={cardT}>⬡ GHG Inventory — Complete Scope 1/2/3</div></div>
          <div style={{ background: C.bg, borderRadius: 9, padding: 12, marginBottom: 12, border: `1px solid ${C.a}22` }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 8 }}>
              <div><label style={lbl}>Emission Source</label>
                <select style={{ ...inp, cursor: "pointer" }} value={addK} onChange={e => setAddK(e.target.value)}>
                  <option value="">— Select Source —</option>
                  {[1, 2, 3].map(s => <optgroup key={s} label={`━━ Scope ${s} ━━`}>
                    {Object.entries(EF).filter(([, v]) => v.s === s).map(([k]) => <option key={k} value={k}>{EF_LABELS[k]} ({EF_UNITS[k]})</option>)}
                  </optgroup>)}</select></div>
              <div><label style={lbl}>Quantity {addK ? `(${EF_UNITS[addK] || ""})` : ""}  </label>
                <input style={inp} type="number" placeholder="Enter quantity" value={addQ} onChange={e => setAddQ(e.target.value)} /></div>
              <div style={{ display: "flex", alignItems: "flex-end" }}><button style={btn("p")} onClick={() => { addE(addK, addQ); setAddK(""); setAddQ("") }}>＋ Add</button></div>
            </div>
            {addK && EF[addK] && <div style={{ marginTop: 6, fontSize: 9, color: C.td }}>EF: {EF[addK].f} {EF[addK].u} | {EF[addK].sr} | {EF[addK].c}</div>}
          </div>

          {entries.length > 0 ? <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
            <thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
              {["Scope", "Category", "Source", "Qty", "Unit", "EF", "kgCO₂e", "tCO₂e", ""].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: C.td, fontWeight: 700, fontSize: 8, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
            <tbody>{entries.map(e => <tr key={e.id} style={{ borderBottom: `1px solid ${C.bd}06` }}>
              <td style={{ padding: "5px 8px" }}><Pill c={e.scope === 1 ? C.s1 : e.scope === 2 ? C.s2 : C.s3}>S{e.scope}</Pill></td>
              <td style={{ padding: "5px 8px", color: C.td, fontSize: 9 }}>{e.cat}</td>
              <td style={{ padding: "5px 8px", fontWeight: 700, fontSize: 11 }}>{e.label}</td>
              <td style={{ padding: "5px 8px", color: C.a2 }}>{e.qty.toLocaleString()}</td>
              <td style={{ padding: "5px 8px", color: C.td, fontSize: 9 }}>{EF_UNITS[e.ek]}</td>
              <td style={{ padding: "5px 8px", color: C.td, fontSize: 9 }}>{e.ef.f}</td>
              <td style={{ padding: "5px 8px", fontWeight: 700, color: C.w }}>{e.em.toFixed(1)}</td>
              <td style={{ padding: "5px 8px", fontWeight: 700 }}>{tCO2(e.em)}</td>
              <td style={{ padding: "5px 8px" }}><button onClick={() => rmE(e.id)} style={{ background: "none", border: "none", color: C.d, cursor: "pointer", fontSize: 12 }}>✕</button></td>
            </tr>)}</tbody></table></div> : <div style={{ textAlign: "center", color: C.td, padding: 30, fontSize: 11 }}>Add sources above or use Smart Input ⚡</div>}
        </div>
        {entries.length > 0 && <div style={{ ...card, textAlign: "center", background: `linear-gradient(135deg,${C.c1},#0d1535)` }}>
          <div style={{ fontSize: 9, color: C.td, letterSpacing: 2 }}>TOTAL CARBON FOOTPRINT — {co.period}</div>
          <div style={{ fontSize: 36, fontWeight: 900, background: `linear-gradient(135deg,${C.w},${C.d})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: "6px 0" }}>{tCO2(T.tot)} tCO₂e</div>
          <div style={{ fontSize: 9, color: C.td }}>S1:{tCO2(T.s1)}t ({pct(T.s1, T.tot)}%) | S2:{tCO2(T.s2)}t ({pct(T.s2, T.tot)}%) | S3:{tCO2(T.s3)}t ({pct(T.s3, T.tot)}%) | {entries.length} sources | GHG Protocol</div>
        </div>}</div>}

      {/* ═══ SMART INPUT ═══ */}
      {tab === "smart" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>⚡ Smart Auto-Categorizer</div>
          <p style={{ fontSize: 10, color: C.tm, marginBottom: 10, lineHeight: 1.6 }}>Raw data paste karo — system auto Scope 1/2/3 categorize karega. Ek line me ek item likho.</p>
          <div style={{ marginBottom: 8, padding: 8, background: C.bg, borderRadius: 7, fontSize: 9, color: C.td, lineHeight: 2 }}>
            <strong style={{ color: C.a }}>Format:</strong> Diesel 5000 Litres | Electricity 1200 MWh | LPG 800 kg | Water 3000 kL | Flights 15000 km | Waste 2000 kg | R22 5 kg | Coal 10000 kg | Hotel 120 nights</div>
          <textarea style={{ ...inp, height: 130, lineHeight: 1.8 }} value={raw} onChange={e => setRaw(e.target.value)} placeholder="Yahan raw data paste karein..." />
          <div style={{ marginTop: 8 }}><button style={btn("p")} onClick={doParse}>⚡ Auto-Categorize</button></div></div>
        {parsed.length > 0 && <div style={card}><div style={cardT}>📋 Review & Confirm</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}><thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
            {["", "Raw", "Detected", "Scope", "Qty", "kgCO₂e"].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: C.td, fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
            <tbody>{parsed.map((p, i) => <tr key={i} style={{ borderBottom: `1px solid ${C.bd}06`, background: p.ek ? "transparent" : `${C.d}06` }}>
              <td style={{ padding: "5px 8px" }}>{p.ek ? <Pill c={C.g}>✓</Pill> : <Pill c={C.d}>✗</Pill>}</td>
              <td style={{ padding: "5px 8px", color: C.td, fontSize: 9 }}>{p.raw}</td>
              <td style={{ padding: "5px 8px", fontWeight: 700 }}>{p.label}</td>
              <td style={{ padding: "5px 8px" }}>{p.scope > 0 ? <Pill c={p.scope === 1 ? C.s1 : p.scope === 2 ? C.s2 : C.s3}>S{p.scope}</Pill> : "—"}</td>
              <td style={{ padding: "5px 8px", color: C.a2 }}>{p.qty} {p.unit}</td>
              <td style={{ padding: "5px 8px", fontWeight: 700, color: C.w }}>{p.em.toFixed(1)}</td></tr>)}</tbody></table>
          <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
            <button style={btn("p")} onClick={confirmP}>✓ Confirm All → GHG Inventory</button>
            <button style={btn()} onClick={() => setParsed([])}>Cancel</button>
            <span style={{ fontSize: 9, color: C.td, alignSelf: "center" }}>{parsed.filter(p => p.ek).length} matched, {parsed.filter(p => !p.ek).length} unrecognized</span></div></div>}
      </div>}

      {/* ═══ ESG ═══ */}
      {tab === "esg" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {Object.entries(ESGQ).map(([p, qs]) => <div key={p} style={card}>
          <div style={cardT}>{p === "E" ? "🌿 Environmental (40%)" : p === "S" ? "👥 Social (30%)" : "🏛️ Governance (30%)"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
            {qs.map(q => <div key={q.id} style={chk(esgA[q.id])} onClick={() => setEsgA(p => ({ ...p, [q.id]: !p[q.id] }))}>
              <div style={chkB(esgA[q.id])}>{esgA[q.id] && "✓"}</div>
              <span style={{ fontSize: 10, color: esgA[q.id] ? C.t : C.tm, flex: 1 }}>{q.q}</span>
              <Pill c={C.a2}>W:{q.w}</Pill></div>)}</div></div>)}
        <div style={{ ...card, textAlign: "center" }}><div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
          <Gau v={eT} l="Overall" sz={120} /><Gau v={eE} l="ENV" sz={80} col={C.g} /><Gau v={eS} l="SOC" sz={80} col={C.a2} /><Gau v={eG} l="GOV" sz={80} col={C.a3} />
        </div><div style={{ marginTop: 8, fontSize: 9, color: C.td }}>Weighted E(40%)+S(30%)+G(30%) | Industry Avg: {bench.esg} | Aligned: GRI+BRSR+TCFD</div></div>
      </div>}

      {/* ═══ EHS ═══ */}
      {tab === "ehs" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[{ g: "E", t: "🌍 Environmental" }, { g: "H", t: "⚠️ Health & Safety" }, { g: "S", t: "🔧 Occupational" }, { g: "M", t: "📋 Management Systems" }].map(gr =>
          <div key={gr.g} style={card}><div style={cardT}>{gr.t}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {EHS.filter(e => e.g === gr.g).map(item => <div key={item.id} style={chk(ehsA[item.id])} onClick={() => setEhsA(p => ({ ...p, [item.id]: !p[item.id] }))}>
                <div style={chkB(ehsA[item.id])}>{ehsA[item.id] && "✓"}</div>
                <span style={{ fontSize: 10, color: ehsA[item.id] ? C.t : C.tm, flex: 1 }}>{item.l}</span>
                <Pill c={ehsA[item.id] ? C.g : C.d}>{ehsA[item.id] ? "OK" : "GAP"}</Pill></div>)}</div></div>)}
        <div style={{ ...card, textAlign: "center" }}><Gau v={ehsP} l="EHS Compliance" sz={120} />
          <div style={{ marginTop: 6, fontSize: 10, color: C.tm }}>{ehsD}/{EHS.length} compliant | {ehsGaps.length} gaps</div></div>
      </div>}

      {/* ═══ CARBON CREDITS ═══ */}
      {tab === "carbon" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>◆ Carbon Credit Estimator</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div><label style={lbl}>Reduction (tCO₂e/yr)</label>
              <input style={inp} type="number" placeholder="e.g. 500" value={ccR || ""} onChange={e => setCcR(parseFloat(e.target.value) || 0)} />
              {T.tot > 0 && <div style={{ fontSize: 8, color: C.td, marginTop: 2 }}>Current: {tCO2(T.tot)}t | Decarb potential: {tCO2(decSavings)}t</div>}</div>
            <div><label style={lbl}>Market Scheme</label>
              <select style={{ ...inp, cursor: "pointer" }} value={ccS} onChange={e => setCcS(e.target.value)}>
                {Object.entries(CCP).map(([k, v]) => <option key={k} value={k}>{v.l} — {v.cur} {v.p}/t</option>)}</select></div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center" }}>
              <div style={{ fontSize: 8, color: C.td, letterSpacing: 1 }}>ESTIMATED VALUE</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.a }}>{ccP.cur === "EUR" ? "€" : "$"}{fmt(ccV)}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.a2 }}>≈ ₹{fmt(ccINR)}</div></div></div></div>

        {ccR > 0 && <div style={card}><div style={cardT}>📊 Market Comparison</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}><thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
            {["Market", "Price", "Value", "₹ Value", "Type"].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: C.td, fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
            <tbody>{Object.entries(CCP).map(([k, v]) => {
              const vl = ccR * v.p, ir = vl * (v.cur === "EUR" ? 92 : 84); return (
                <tr key={k} style={{ borderBottom: `1px solid ${C.bd}06`, background: k === ccS ? `${C.a}08` : "transparent" }}>
                  <td style={{ padding: "5px 8px", fontWeight: 700 }}>{v.l}</td>
                  <td style={{ padding: "5px 8px", color: C.a2 }}>{v.cur === "EUR" ? "€" : "$"}{v.p}/t</td>
                  <td style={{ padding: "5px 8px", fontWeight: 700, color: C.a }}>{v.cur === "EUR" ? "€" : "$"}{fmt(vl)}</td>
                  <td style={{ padding: "5px 8px", color: C.w }}>₹{fmt(ir)}</td>
                  <td style={{ padding: "5px 8px" }}><Pill c={k.includes("ets") || k.includes("ccts") ? C.w : k.includes("sbti") ? C.a3 : C.a2}>{k.includes("ets") || k.includes("ccts") ? "Compliance" : k.includes("sbti") ? "Internal" : "Voluntary"}</Pill></td></tr>)
            })}</tbody></table></div>}
      </div>}

      {/* ═══ DECARB ═══ */}
      {tab === "decarb" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>▽ Decarbonization Roadmap — Select Measures</div>
          <div style={{ marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 10, color: C.tm }}>Select applicable measures. Total potential: <strong style={{ color: C.a }}>-{decTotal}%</strong> ({tCO2(decSavings)} tCO₂e)</span>
            <div style={{ fontSize: 10, color: C.tm }}>Target: <strong style={{ color: C.w }}>-{co.target_pct}%</strong> by {co.target_year}</div></div>
          {["Energy", "Fleet", "Fuel", "Waste", "Supply", "Water", "Travel", "Refrigerant", "Carbon"].map(cat => {
            const items = DECARB.filter(d => d.cat === cat); if (items.length === 0) return null;
            return <div key={cat} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.a2, marginBottom: 6, letterSpacing: 1 }}>{cat.toUpperCase()}</div>
              {items.map(d => <div key={d.id} style={{ ...chk(decSel[d.id]), marginBottom: 3 }} onClick={() => setDecSel(p => ({ ...p, [d.id]: !p[d.id] }))}>
                <div style={chkB(decSel[d.id])}>{decSel[d.id] && "✓"}</div>
                <span style={{ fontSize: 10, color: decSel[d.id] ? C.t : C.tm, flex: 1 }}>{d.m}</span>
                <Pill c={C.g}>-{d.savings_pct}%</Pill>
                <Pill c={d.cost === "Low" ? C.g : d.cost === "Medium" ? C.w : C.d}>{d.cost}</Pill>
                <Pill c={C.a2}>{d.timeline}</Pill>
                {d.scope > 0 && <Pill c={d.scope === 1 ? C.s1 : d.scope === 2 ? C.s2 : C.s3}>S{d.scope}</Pill>}
              </div>)}</div>
          })}
        </div>
        <div style={{ ...card, textAlign: "center" }}>
          <div style={{ fontSize: 9, color: C.td, letterSpacing: 2 }}>DECARBONIZATION POTENTIAL</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: C.g, margin: "4px 0" }}>-{decTotal}% → {tCO2(T.tot - decSavings)} tCO₂e</div>
          <div style={{ height: 10, background: C.bd, borderRadius: 5, overflow: "hidden", maxWidth: 400, margin: "8px auto" }}>
            <div style={{ height: "100%", borderRadius: 5, background: `linear-gradient(90deg,${C.a},${C.a2})`, width: `${Math.min(decTotal / (parseFloat(co.target_pct) || 42) * 100, 100)}%`, transition: "width 1s" }} />
          </div>
          <div style={{ fontSize: 9, color: C.td }}>Progress: {(decTotal / (parseFloat(co.target_pct) || 42) * 100).toFixed(0)}% of {co.target_pct}% target | Residual offset needed: {Math.max(0, parseFloat(co.target_pct) - decTotal).toFixed(0)}%</div>
        </div></div>}

      {/* ═══ TNFD LEAP ═══ */}
      {tab === "leap" && (() => {
        // Ecosystem types with auto-risk
        const ECO_TYPES = [
          { id: "tdf", l: "Tropical Dry Deciduous Forest", risk: 4, sens: "High", ic: "🌳" },
          { id: "twf", l: "Tropical Wet Evergreen Forest", risk: 5, sens: "Critical", ic: "🌴" },
          { id: "mangrove", l: "Mangrove / Coastal Wetland", risk: 5, sens: "Critical", ic: "🌊" },
          { id: "wetland", l: "Freshwater Wetland / Marsh", risk: 4, sens: "High", ic: "💧" },
          { id: "grassland", l: "Grassland / Savanna", risk: 3, sens: "Medium", ic: "🌾" },
          { id: "scrub", l: "Scrubland / Degraded Land", risk: 2, sens: "Low", ic: "🏜️" },
          { id: "agri", l: "Agricultural Land", risk: 1, sens: "Low", ic: "🌱" },
          { id: "river", l: "River / Riparian Zone", risk: 4, sens: "High", ic: "🏞️" },
          { id: "mountain", l: "Mountain / Hill Ecosystem", risk: 3, sens: "Medium", ic: "⛰️" },
          { id: "urban", l: "Urban / Peri-urban Green", risk: 2, sens: "Low", ic: "🏙️" },
          { id: "desert", l: "Arid / Semi-arid", risk: 2, sens: "Low", ic: "🏜️" },
          { id: "coral", l: "Coral Reef / Marine", risk: 5, sens: "Critical", ic: "🐠" },
        ];
        const selEco = ECO_TYPES.filter(e => tnfdEco[e.id]);
        const avgRisk = selEco.length > 0 ? selEco.reduce((a, e) => a + e.risk, 0) / selEco.length : 0;
        const riskLabel = avgRisk >= 4 ? "Critical" : avgRisk >= 3 ? "High" : avgRisk >= 2 ? "Medium" : "Low";
        const riskColor = avgRisk >= 4 ? C.d : avgRisk >= 3 ? C.w : avgRisk >= 2 ? C.a2 : C.g;

        // Impact scoring
        const impactScore = (mag, like) => mag * like;
        const impactLevel = s => s >= 16 ? "Critical" : s >= 9 ? "Major" : s >= 4 ? "Moderate" : "Minor";
        const impactColor = s => s >= 16 ? C.d : s >= 9 ? C.w : s >= 4 ? C.a2 : C.g;

        // Mitigation hierarchy
        const MIT_STEPS = [
          { id: "avoid", l: "AVOID", ic: "🚫", desc: "Prevent impact entirely", c: C.d, ex: "Relocate project, change design, no-go zones" },
          { id: "minimize", l: "MINIMIZE", ic: "📉", desc: "Reduce magnitude/duration", c: C.w, ex: "Dust suppression, noise barriers, seasonal restrictions" },
          { id: "restore", l: "RESTORE", ic: "🌿", desc: "Rehabilitate ecosystem", c: C.a2, ex: "Re-vegetation, habitat restoration, wetland creation" },
          { id: "offset", l: "OFFSET", ic: "💚", desc: "Compensate residual impacts", c: C.g, ex: "Biodiversity offsets, conservation banking, tree plantation" },
        ];

        // LEAP completion
        const leapDone = {
          L: !!(leap.site && leap.area && selEco.length > 0),
          E: !!(leap.species && selEco.length > 0),
          A: tnfdImpacts.length > 0,
          P: MIT_STEPS.some(m => tnfdMit[m.id]),
        };
        const leapPct = Object.values(leapDone).filter(Boolean).length / 4 * 100;

        return <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          {/* LEAP Progress Tracker */}
          <div style={card}><div style={cardT}>❋ TNFD LEAP Biodiversity Assessment — Interactive</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 6 }}>
              {[{ id: "L", l: "LOCATE", ic: "📍", c: C.a, d: "Site & ecosystems mapped" }, { id: "E", l: "EVALUATE", ic: "🔬", c: C.a2, d: "Dependencies & species assessed" },
              { id: "A", l: "ASSESS", ic: "⚖️", c: C.w, d: "Impact significance scored" }, { id: "P", l: "PREPARE", ic: "📋", c: C.a3, d: "Mitigation hierarchy planned" }].map(s =>
                <div key={s.id} style={{ padding: 12, background: leapDone[s.id] ? `${s.c}0d` : C.bg, borderRadius: 9, textAlign: "center", borderTop: `3px solid ${leapDone[s.id] ? s.c : C.bd}`, border: leapDone[s.id] ? `1px solid ${s.c}33` : `1px solid transparent` }}>
                  <div style={{ fontSize: 22 }}>{s.ic}</div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: leapDone[s.id] ? s.c : C.td, marginTop: 3, letterSpacing: 2 }}>{s.l}</div>
                  <div style={{ fontSize: 8, color: C.td, marginTop: 2 }}>{s.d}</div>
                  <div style={{ marginTop: 6 }}>{leapDone[s.id] ? <Pill c={s.c}>✓ Done</Pill> : <Pill c={C.td}>Pending</Pill>}</div>
                </div>)}
            </div>
            <div style={{ height: 6, background: C.bd, borderRadius: 3, overflow: "hidden", marginTop: 4 }}>
              <div style={{ height: "100%", borderRadius: 3, background: `linear-gradient(90deg,${C.a},${C.a2})`, width: `${leapPct}%`, transition: "width .8s" }} />
            </div>
            <div style={{ fontSize: 9, color: C.tm, textAlign: "center", marginTop: 3 }}>LEAP Completion: <strong style={{ color: C.a }}>{leapPct.toFixed(0)}%</strong> ({Object.values(leapDone).filter(Boolean).length}/4 stages)</div>
          </div>

          {/* L — LOCATE */}
          <div style={{ ...card, borderLeft: `4px solid ${C.a}` }}>
            <div style={cardT}><span style={{ color: C.a }}>L</span> — LOCATE: Interface with Nature</div>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8, marginBottom: 12 }}>
              <div><label style={lbl}>📍 Site Description & Coordinates</label>
                <textarea style={{ ...inp, height: 65, resize: "vertical" }} value={leap.site} onChange={e => setLeap({ ...leap, site: e.target.value })} placeholder="50 acre industrial site at 24.88°N, 85.45°E, Nawada Bihar. Adjacent to seasonal river Dhoba Nala. Surrounded by agricultural land on 3 sides..." /></div>
              <div><label style={lbl}>📐 Site Area (hectares)</label>
                <input style={inp} type="number" value={leap.area} onChange={e => setLeap({ ...leap, area: e.target.value })} placeholder="20" />
                <label style={{ ...lbl, marginTop: 8 }}>🛡️ Protected / Sensitive Areas Nearby</label>
                <textarea style={{ ...inp, height: 40, resize: "vertical" }} value={leap.prot} onChange={e => setLeap({ ...leap, prot: e.target.value })} placeholder="Rajgir WLS (15km), Kakolat Falls (10km)..." /></div>
            </div>

            <label style={lbl}>🌳 Ecosystem Types Present (Select all that apply)</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 5, marginBottom: 8 }}>
              {ECO_TYPES.map(e => <div key={e.id} style={{ ...chk(tnfdEco[e.id]), borderLeft: `3px solid ${e.risk >= 4 ? C.d : e.risk >= 3 ? C.w : e.risk >= 2 ? C.a2 : C.g}` }}
                onClick={() => setTnfdEco(p => ({ ...p, [e.id]: !p[e.id] }))}>
                <div style={chkB(tnfdEco[e.id])}>{tnfdEco[e.id] && "✓"}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: tnfdEco[e.id] ? C.t : C.tm, fontWeight: 700 }}>{e.ic} {e.l}</div>
                  <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
                    <Pill c={e.risk >= 4 ? C.d : e.risk >= 3 ? C.w : C.a2}>Risk:{e.risk}/5</Pill>
                    <Pill c={e.sens === "Critical" ? C.d : e.sens === "High" ? C.w : C.a2}>{e.sens}</Pill>
                  </div></div></div>)}
            </div>

            {selEco.length > 0 && <div style={{ padding: 10, background: C.bg, borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><span style={{ fontSize: 10, color: C.tm }}>Selected: <strong style={{ color: C.t }}>{selEco.length}</strong> ecosystems</span>
                <span style={{ fontSize: 10, color: C.tm, marginLeft: 12 }}>Composite Sensitivity: </span><Pill c={riskColor}>{riskLabel} ({avgRisk.toFixed(1)}/5)</Pill></div>
              <div style={{ display: "flex", gap: 3 }}>{selEco.map(e => <span key={e.id} style={{ fontSize: 14 }}>{e.ic}</span>)}</div>
            </div>}
          </div>

          {/* E — EVALUATE */}
          <div style={{ ...card, borderLeft: `4px solid ${C.a2}` }}>
            <div style={cardT}><span style={{ color: C.a2 }}>E</span> — EVALUATE: Dependencies & Biodiversity</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div><label style={lbl}>🐾 Key Species Observed / Expected</label>
                <textarea style={{ ...inp, height: 70, resize: "vertical" }} value={leap.species} onChange={e => setLeap({ ...leap, species: e.target.value })} placeholder="List species with IUCN status if known:&#10;Indian Peafowl (LC)&#10;Nilgai (LC)&#10;Bengal Monitor (LC)&#10;Indian Pond Heron (LC)&#10;Common Kingfisher (LC)&#10;45+ butterfly species..." /></div>
              <div><label style={lbl}>🌳 Ecosystem Services Dependencies</label>
                <textarea style={{ ...inp, height: 70, resize: "vertical" }} value={leap.eco} onChange={e => setLeap({ ...leap, eco: e.target.value })} placeholder="What ecosystem services does your operation depend on:&#10;Water supply (river/groundwater)&#10;Air quality regulation&#10;Pollination (if agricultural)&#10;Flood regulation (wetland)&#10;Soil stability..." /></div>
            </div>
            {selEco.length > 0 && <div style={{ marginTop: 10, padding: 10, background: C.bg, borderRadius: 8 }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: C.a2, marginBottom: 6, letterSpacing: 1 }}>ECOSYSTEM SENSITIVITY MATRIX</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
                <thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
                  {["Ecosystem", "Risk Score", "Sensitivity", "Key Concern"].map(h => <th key={h} style={{ padding: "5px 8px", textAlign: "left", color: C.td, fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
                <tbody>{selEco.map(e => <tr key={e.id} style={{ borderBottom: `1px solid ${C.bd}08` }}>
                  <td style={{ padding: "5px 8px", fontWeight: 700 }}>{e.ic} {e.l}</td>
                  <td style={{ padding: "5px 8px" }}><div style={{ display: "flex", gap: 2 }}>{[1, 2, 3, 4, 5].map(i => <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: i <= e.risk ? (e.risk >= 4 ? C.d : e.risk >= 3 ? C.w : C.a2) : C.bd, transition: "all .3s" }} />)}</div></td>
                  <td style={{ padding: "5px 8px" }}><Pill c={e.sens === "Critical" ? C.d : e.sens === "High" ? C.w : e.sens === "Medium" ? C.a2 : C.g}>{e.sens}</Pill></td>
                  <td style={{ padding: "5px 8px", fontSize: 9, color: C.tm }}>{e.risk >= 4 ? "Protected/threatened habitat — avoid direct impact" : e.risk >= 3 ? "Significant biodiversity — minimize footprint" : "Low sensitivity — standard measures sufficient"}</td>
                </tr>)}</tbody></table></div>}
          </div>

          {/* A — ASSESS */}
          <div style={{ ...card, borderLeft: `4px solid ${C.w}` }}>
            <div style={cardT}><span style={{ color: C.w }}>A</span> — ASSESS: Impact Significance Matrix</div>
            <p style={{ fontSize: 10, color: C.tm, marginBottom: 10 }}>Add each identified impact → score Magnitude (1-5) × Likelihood (1-5) → auto-calculate significance level.</p>

            {/* Add Impact Form */}
            <div style={{ background: C.bg, borderRadius: 9, padding: 12, marginBottom: 12, border: `1px solid ${C.w}22` }}>
              <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr", gap: 6 }}>
                <div><label style={lbl}>Impact Description</label>
                  <input style={inp} value={tnfdAddImpact.impact} onChange={e => setTnfdAddImpact({ ...tnfdAddImpact, impact: e.target.value })} placeholder="e.g. Habitat fragmentation due to site clearing" /></div>
                <div><label style={lbl}>Type</label>
                  <select style={{ ...inp, cursor: "pointer" }} value={tnfdAddImpact.type} onChange={e => setTnfdAddImpact({ ...tnfdAddImpact, type: e.target.value })}>
                    <option>Direct</option><option>Indirect</option><option>Cumulative</option></select></div>
                <div><label style={lbl}>Magnitude (1-5)</label>
                  <select style={{ ...inp, cursor: "pointer" }} value={tnfdAddImpact.mag} onChange={e => setTnfdAddImpact({ ...tnfdAddImpact, mag: parseInt(e.target.value) })}>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} — {n === 1 ? "Negligible" : n === 2 ? "Minor" : n === 3 ? "Moderate" : n === 4 ? "Major" : "Severe"}</option>)}</select></div>
                <div><label style={lbl}>Likelihood (1-5)</label>
                  <select style={{ ...inp, cursor: "pointer" }} value={tnfdAddImpact.like} onChange={e => setTnfdAddImpact({ ...tnfdAddImpact, like: parseInt(e.target.value) })}>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} — {n === 1 ? "Rare" : n === 2 ? "Unlikely" : n === 3 ? "Possible" : n === 4 ? "Likely" : "Certain"}</option>)}</select></div>
                <div><label style={lbl}>Reversibility</label>
                  <select style={{ ...inp, cursor: "pointer" }} value={tnfdAddImpact.rev} onChange={e => setTnfdAddImpact({ ...tnfdAddImpact, rev: e.target.value })}>
                    <option>Reversible</option><option>Partially</option><option>Irreversible</option></select></div>
              </div>
              <button style={{ ...btn("w"), marginTop: 8 }} onClick={() => { if (!tnfdAddImpact.impact.trim()) return; setTnfdImpacts(p => [...p, { ...tnfdAddImpact, id: Date.now(), score: impactScore(tnfdAddImpact.mag, tnfdAddImpact.like) }]); setTnfdAddImpact({ impact: "", type: "Direct", mag: 3, like: 3, rev: "Reversible" }) }}>
                ＋ Add Impact to Matrix</button>
            </div>

            {/* Impact Matrix Table */}
            {tnfdImpacts.length > 0 ? <div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
                <thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
                  {["Impact", "Type", "Magnitude", "Likelihood", "Score", "Significance", "Reversibility", ""].map(h => <th key={h} style={{ padding: "5px 8px", textAlign: "left", color: C.td, fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
                <tbody>{tnfdImpacts.sort((a, b) => b.score - a.score).map(imp => <tr key={imp.id} style={{ borderBottom: `1px solid ${C.bd}08`, background: imp.score >= 16 ? `${C.d}06` : imp.score >= 9 ? `${C.w}04` : "transparent" }}>
                  <td style={{ padding: "5px 8px", fontWeight: 700, fontSize: 11 }}>{imp.impact}</td>
                  <td style={{ padding: "5px 8px" }}><Pill c={imp.type === "Direct" ? C.d : imp.type === "Indirect" ? C.w : C.a2}>{imp.type}</Pill></td>
                  <td style={{ padding: "5px 8px" }}><div style={{ display: "flex", gap: 2 }}>{[1, 2, 3, 4, 5].map(i => <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: i <= imp.mag ? C.w : C.bd }} />)}</div></td>
                  <td style={{ padding: "5px 8px" }}><div style={{ display: "flex", gap: 2 }}>{[1, 2, 3, 4, 5].map(i => <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: i <= imp.like ? C.a2 : C.bd }} />)}</div></td>
                  <td style={{ padding: "5px 8px", fontSize: 16, fontWeight: 900, color: impactColor(imp.score) }}>{imp.score}</td>
                  <td style={{ padding: "5px 8px" }}><Pill c={impactColor(imp.score)}>{impactLevel(imp.score)}</Pill></td>
                  <td style={{ padding: "5px 8px" }}><Pill c={imp.rev === "Irreversible" ? C.d : imp.rev === "Partially" ? C.w : C.g}>{imp.rev}</Pill></td>
                  <td style={{ padding: "5px 8px" }}><button onClick={() => setTnfdImpacts(p => p.filter(x => x.id !== imp.id))} style={{ background: "none", border: "none", color: C.d, cursor: "pointer", fontSize: 12 }}>✕</button></td>
                </tr>)}</tbody></table>

              {/* Risk Heat Map */}
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 9, fontWeight: 800, color: C.w, marginBottom: 8, letterSpacing: 1 }}>NATURE RISK HEAT MAP (Magnitude × Likelihood)</div>
                <div style={{ display: "grid", gridTemplateColumns: "30px repeat(5,1fr)", gap: 2 }}>
                  <div />
                  {[1, 2, 3, 4, 5].map(l => <div key={l} style={{ textAlign: "center", fontSize: 8, color: C.td, fontWeight: 700, padding: 3 }}>L{l}</div>)}
                  {[5, 4, 3, 2, 1].map(m => <>{[<div key={`m${m}`} style={{ fontSize: 8, color: C.td, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>M{m}</div>,
                  ...([1, 2, 3, 4, 5].map(l => {
                    const sc = m * l; const hits = tnfdImpacts.filter(i => i.mag === m && i.like === l).length;
                    return <div key={`${m}-${l}`} style={{
                      height: 32, borderRadius: 4, background: sc >= 16 ? `${C.d}${hits ? "cc" : "33"}` : sc >= 9 ? `${C.w}${hits ? "cc" : "33"}` : sc >= 4 ? `${C.a2}${hits ? "cc" : "33"}` : `${C.g}${hits ? "cc" : "22"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: hits ? 12 : 9, fontWeight: hits ? 900 : 400, color: hits ? "#fff" : C.td, border: hits ? `2px solid ${impactColor(sc)}` : "none"
                    }}>{hits || sc}</div>
                  }))
                  ]}</>)}
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 6, justifyContent: "center" }}>
                  {[{ l: "Minor (1-3)", c: C.g }, { l: "Moderate (4-8)", c: C.a2 }, { l: "Major (9-15)", c: C.w }, { l: "Critical (16-25)", c: C.d }].map(x =>
                    <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 3 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: x.c }} /><span style={{ fontSize: 8, color: C.tm }}>{x.l}</span></div>)}
                </div></div>

              {/* Summary */}
              <div style={{ marginTop: 12, padding: 10, background: C.bg, borderRadius: 8, display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
                {[{ l: "Total Impacts", v: tnfdImpacts.length, c: C.t }, { l: "Critical", v: tnfdImpacts.filter(i => i.score >= 16).length, c: C.d },
                { l: "Major", v: tnfdImpacts.filter(i => i.score >= 9 && i.score < 16).length, c: C.w }, { l: "Irreversible", v: tnfdImpacts.filter(i => i.rev === "Irreversible").length, c: C.d }].map((s, i) =>
                  <div key={i} style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 900, color: s.c }}>{s.v}</div><div style={{ fontSize: 8, color: C.td, fontWeight: 700, letterSpacing: 1 }}>{s.l}</div></div>)}
              </div></div>
              : <div style={{ textAlign: "center", color: C.td, padding: 20, fontSize: 10 }}>Add impacts using the form above → each gets auto-scored on the significance matrix</div>}
          </div>

          {/* P — PREPARE */}
          <div style={{ ...card, borderLeft: `4px solid ${C.a3}` }}>
            <div style={cardT}><span style={{ color: C.a3 }}>P</span> — PREPARE: Mitigation Hierarchy</div>
            <p style={{ fontSize: 10, color: C.tm, marginBottom: 10 }}>Follow the mitigation hierarchy: Avoid first → then Minimize → Restore → finally Offset residual impacts.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {MIT_STEPS.map((m, idx) => <div key={m.id} style={{ background: tnfdMit[m.id] ? `${m.c}0a` : C.bg, borderRadius: 9, padding: 12, border: `1px solid ${tnfdMit[m.id] ? m.c + "44" : "transparent"}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, cursor: "pointer" }} onClick={() => setTnfdMit(p => ({ ...p, [m.id]: p[m.id] ? { ...p[m.id], active: !p[m.id].active } : { active: true, measures: "" } }))}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: `${m.c}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{m.ic}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: m.c, letterSpacing: 1 }}>{idx + 1}. {m.l}</div>
                    <div style={{ fontSize: 9, color: C.tm }}>{m.desc}</div></div>
                  <div style={{ fontSize: 8, color: C.td }}>Examples: {m.ex}</div>
                  <Pill c={tnfdMit[m.id]?.active ? m.c : C.td}>{tnfdMit[m.id]?.active ? "Active" : "Click to add"}</Pill>
                </div>
                {tnfdMit[m.id]?.active && <textarea style={{ ...inp, height: 50, resize: "vertical", marginTop: 4 }} value={tnfdMit[m.id]?.measures || ""}
                  onChange={e => setTnfdMit(p => ({ ...p, [m.id]: { ...p[m.id], measures: e.target.value } }))}
                  placeholder={`${m.l} measures likho... e.g. ${m.ex}`} />}
              </div>)}
            </div>
            <div style={{ marginTop: 10 }}><label style={lbl}>🌱 Overall Mitigation Summary</label>
              <textarea style={{ ...inp, height: 50, resize: "vertical" }} value={leap.mit} onChange={e => setLeap({ ...leap, mit: e.target.value })} placeholder="Overall biodiversity mitigation strategy summary..." /></div>
          </div>

          {/* Overall TNFD Score */}
          <div style={{ ...card, textAlign: "center", background: `linear-gradient(135deg,${C.c1},#0d1530)` }}>
            <div style={{ fontSize: 9, color: C.td, letterSpacing: 2, marginBottom: 6 }}>TNFD LEAP ASSESSMENT SUMMARY</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 10 }}>
              <Gau v={leapPct} l="LEAP Progress" sz={100} col={C.a} />
              <div style={{ textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
                <div style={{ fontSize: 10, color: C.tm }}>Site: <strong style={{ color: C.t }}>{leap.area || "—"} ha</strong> | Ecosystems: <strong style={{ color: C.t }}>{selEco.length}</strong></div>
                <div style={{ fontSize: 10, color: C.tm }}>Sensitivity: <Pill c={riskColor}>{riskLabel}</Pill></div>
                <div style={{ fontSize: 10, color: C.tm }}>Impacts: <strong style={{ color: C.t }}>{tnfdImpacts.length}</strong> ({tnfdImpacts.filter(i => i.score >= 16).length} critical)</div>
                <div style={{ fontSize: 10, color: C.tm }}>Mitigation: <strong style={{ color: C.t }}>{MIT_STEPS.filter(m => tnfdMit[m.id]?.active).length}/4</strong> hierarchy steps</div>
              </div></div>
            <div style={{ fontSize: 9, color: C.td }}>Reports tab → "🦋 TNFD LEAP" select karke full assessment report generate + download karein (PDF/DOC)</div>
          </div>
        </div>
      })()}

      {/* ═══ SDG ALIGNMENT ═══ */}
      {tab === "sdg" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>🎯 UN SDG Alignment — Map Operations to Goals</div>
          <p style={{ fontSize: 10, color: C.tm, marginBottom: 10, lineHeight: 1.6 }}>Select relevant SDGs jo aapki company operations se align hote hain. AI Report Generator automatically selected SDGs ko company activities se map karega.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {SDGS.map(s => <div key={s.id} style={{ ...chk(sdgSel[s.id]), borderLeft: `3px solid ${s.c}`, flexDirection: "column", alignItems: "flex-start", gap: 4 }}
              onClick={() => setSdgSel(p => ({ ...p, [s.id]: !p[s.id] }))}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
                <div style={chkB(sdgSel[s.id])}>{sdgSel[s.id] && "✓"}</div>
                <span style={{ fontSize: 10, fontWeight: 800, color: s.c }}>{s.ic} SDG {s.id}</span>
                <span style={{ fontSize: 9, color: sdgSel[s.id] ? C.t : C.tm, flex: 1 }}>{s.g}</span>
              </div>
              <div style={{ paddingLeft: 24, display: "flex", flexDirection: "column", gap: 2 }}>
                {s.ops.map((o, i) => <span key={i} style={{ fontSize: 8, color: C.td, lineHeight: 1.4 }}>• {o}</span>)}
              </div></div>)}
          </div></div>

        <div style={card}><div style={cardT}>📊 SDG Coverage Summary</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: C.a }}>{SDGS.filter(s => sdgSel[s.id]).length}</div>
              <div style={{ fontSize: 9, color: C.td }}>SDGs Selected</div></div>
            <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 4 }}>
              {SDGS.filter(s => sdgSel[s.id]).map(s =>
                <span key={s.id} style={{ display: "inline-flex", padding: "3px 8px", borderRadius: 5, fontSize: 9, fontWeight: 800, background: `${s.c}20`, color: s.c, gap: 3 }}>
                  {s.ic} SDG {s.id}: {s.g}</span>)}
              {SDGS.filter(s => sdgSel[s.id]).length === 0 && <span style={{ fontSize: 10, color: C.td }}>Koi SDG select nahi hua — oopar se relevant SDGs select karein</span>}
            </div></div>
          <div style={{ marginTop: 10, padding: 8, background: C.bg, borderRadius: 7, fontSize: 9, color: C.td, borderLeft: `3px solid ${C.a}` }}>
            💡 Reports tab me "🎯 SDG Alignment" report type select karke detailed SDG mapping report generate kar sakte hain.</div>
        </div></div>}

      {/* ═══ CONSULTANT ═══ */}
      {tab === "consult" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>★ AI Consultant — Auto Recommendations</div>
          {recs.length > 0 ? <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {recs.map((r, i) => <div key={i} style={{ padding: "10px 14px", background: C.bg, borderRadius: 9, borderLeft: `4px solid ${r.sev === "Critical" ? C.d : r.sev === "High" ? C.w : r.sev === "Medium" ? C.a2 : r.sev === "Low" ? C.g : C.tm}`, lineHeight: 1.7 }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                <Pill c={r.sev === "Critical" ? C.d : r.sev === "High" ? C.w : r.sev === "Medium" ? C.a2 : C.g}>{r.sev}</Pill>
                <Pill c={C.a2}>{r.type}</Pill></div>
              <div style={{ fontSize: 11, color: C.tm }}>{r.text}</div></div>)}
          </div> : <div style={{ textAlign: "center", color: C.td, padding: 30 }}>Data add karein — recommendations auto-generate honge</div>}
        </div>

        <div style={card}><div style={cardT}>📊 Benchmarking — {co.sector || "Industry"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: C.bg, borderRadius: 9, padding: 14 }}>
              <div style={{ fontSize: 9, color: C.td, letterSpacing: 1, marginBottom: 6 }}>CARBON INTENSITY</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><div style={{ fontSize: 18, fontWeight: 900, color: intR > bench.intensity ? C.d : C.g }}>{intR > 0 ? intR.toFixed(3) : "—"}</div><div style={{ fontSize: 9, color: C.td }}>Your tCO₂e/₹Cr</div></div>
                <div style={{ fontSize: 11, color: C.tm }}>vs</div>
                <div style={{ textAlign: "right" }}><div style={{ fontSize: 18, fontWeight: 900, color: C.a2 }}>{bench.intensity}</div><div style={{ fontSize: 9, color: C.td }}>Industry Avg</div></div></div>
              {intR > 0 && <div style={{ marginTop: 8, fontSize: 10, color: intR > bench.intensity ? C.d : C.g, fontWeight: 700 }}>
                {intR > bench.intensity ? `⚠ ${((intR / bench.intensity - 1) * 100).toFixed(0)}% above benchmark` : `✓ ${((1 - intR / bench.intensity) * 100).toFixed(0)}% below benchmark`}</div>}
            </div>
            <div style={{ background: C.bg, borderRadius: 9, padding: 14 }}>
              <div style={{ fontSize: 9, color: C.td, letterSpacing: 1, marginBottom: 6 }}>ESG SCORE</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><div style={{ fontSize: 18, fontWeight: 900, color: eT > bench.esg ? C.g : C.w }}>{eT.toFixed(0)}</div><div style={{ fontSize: 9, color: C.td }}>Your Score</div></div>
                <div style={{ fontSize: 11, color: C.tm }}>vs</div>
                <div style={{ textAlign: "right" }}><div style={{ fontSize: 18, fontWeight: 900, color: C.a2 }}>{bench.esg}</div><div style={{ fontSize: 9, color: C.td }}>Industry Avg</div></div></div>
              {eT > 0 && <div style={{ marginTop: 8, fontSize: 10, color: eT > bench.esg ? C.g : C.w, fontWeight: 700 }}>
                {eT > bench.esg ? `✓ ${(eT - bench.esg).toFixed(0)} points above benchmark` : `⚠ ${(bench.esg - eT).toFixed(0)} points below benchmark`}</div>}
            </div></div></div>
      </div>}

      {/* ═══ ACTIONS ═══ */}
      {tab === "actions" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>☑ Action Items Tracker</div>
          <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
            <div><label style={lbl}>Action Item</label><input style={inp} value={actIn.title} onChange={e => setActIn({ ...actIn, title: e.target.value })} placeholder="e.g. Install solar panels on Unit 2" /></div>
            <div><label style={lbl}>Assignee</label><input style={inp} value={actIn.assignee} onChange={e => setActIn({ ...actIn, assignee: e.target.value })} placeholder="Name" /></div>
            <div><label style={lbl}>Due Date</label><input style={inp} type="date" value={actIn.due} onChange={e => setActIn({ ...actIn, due: e.target.value })} /></div>
            <div style={{ display: "flex", alignItems: "flex-end" }}><button style={btn("p")} onClick={addAction}>＋ Add</button></div>
          </div>

          {actions.length > 0 ? <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
            <thead><tr style={{ borderBottom: `2px solid ${C.bd}` }}>
              {["Action", "Assignee", "Due", "Priority", "Status", ""].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: C.td, fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
            <tbody>{actions.map(a => <tr key={a.id} style={{ borderBottom: `1px solid ${C.bd}06` }}>
              <td style={{ padding: "5px 8px", fontWeight: 700 }}>{a.title}</td>
              <td style={{ padding: "5px 8px", color: C.tm }}>{a.assignee}</td>
              <td style={{ padding: "5px 8px", color: C.a2 }}>{a.due}</td>
              <td style={{ padding: "5px 8px" }}><Pill c={a.priority === "High" ? C.d : a.priority === "Medium" ? C.w : C.g}>{a.priority}</Pill></td>
              <td style={{ padding: "5px 8px" }}><select style={{ ...inp, width: "auto", padding: "3px 6px", fontSize: 9 }} value={a.status}
                onChange={e => { setActions(p => p.map(x => x.id === a.id ? { ...x, status: e.target.value } : x)) }}><option>Open</option><option>In Progress</option><option>Done</option><option>Blocked</option></select></td>
              <td style={{ padding: "5px 8px" }}><button onClick={() => setActions(p => p.filter(x => x.id !== a.id))} style={{ background: "none", border: "none", color: C.d, cursor: "pointer", fontSize: 12 }}>✕</button></td>
            </tr>)}</tbody></table> : <div style={{ textAlign: "center", color: C.td, padding: 20, fontSize: 11 }}>No actions yet. EHS gaps & decarb measures se auto-suggestions aayenge.</div>}

          {ehsGaps.length > 0 && <div style={{ marginTop: 12 }}><div style={{ fontSize: 10, fontWeight: 800, color: C.w, marginBottom: 6 }}>⚠️ Suggested from EHS Gaps:</div>
            {ehsGaps.slice(0, 5).map(g => <div key={g.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 10px", background: C.bg, borderRadius: 7, marginBottom: 3 }}>
              <span style={{ fontSize: 10, color: C.tm }}>Obtain: {g.l}</span>
              <button style={{ ...btn("w"), padding: "4px 10px", fontSize: 9 }} onClick={() => setActions(p => [...p, { id: Date.now(), title: `Obtain: ${g.l}`, assignee: "", due: "", priority: "High", status: "Open" }])}>＋ Add</button>
            </div>)}</div>}
        </div></div>}

      {/* ═══ REPORTS ═══ */}
      {tab === "report" && <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={card}><div style={cardT}>⊞ AI Report Generator — All Frameworks & Standards</div>
          <p style={{ fontSize: 10, color: C.tm, marginBottom: 12, lineHeight: 1.6 }}>Har ek global & Indian framework ke liye dedicated report template. Select karein → AI generate karega professional report using all your platform data + SDG alignment.</p>

          {/* Framework Categories */}
          {["Core", "Global", "Climate", "India", "EU", "Nature", "Strategy", "Mgmt"].map(cat => {
            const items = RPT_TYPES.filter(r => r.cat === cat); if (items.length === 0) return null;
            return <div key={cat} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: C.a2, marginBottom: 6, letterSpacing: 1.2 }}>{cat.toUpperCase()}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {items.map(r => <button key={r.k} onClick={() => setRptType(r.k)} style={{
                  padding: "8px 14px", borderRadius: 8, border: rptType === r.k ? `2px solid ${C.a}` : `1px solid ${C.bd}`, cursor: "pointer",
                  background: rptType === r.k ? `${C.a}15` : C.bg, color: rptType === r.k ? C.a : C.tm, fontSize: 10, fontWeight: 700, fontFamily: "inherit",
                  display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, minWidth: 140, textAlign: "left",
                }}>
                  <span style={{ fontWeight: 800 }}>{r.l}</span>
                  <span style={{ fontSize: 8, color: C.td, fontWeight: 400 }}>{r.desc}</span>
                </button>)}
              </div></div>
          })}

          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4, flexWrap: "wrap" }}>
            <button style={btn("a2")} onClick={genReport} disabled={rptLoading}>{rptLoading ? "⏳ Generating..." : "⚡ Generate " + RPT_TYPES.find(r => r.k === rptType)?.l + " Report"}</button>
            <span style={{ fontSize: 9, color: C.td }}>Selected: <strong style={{ color: C.a }}>{RPT_TYPES.find(r => r.k === rptType)?.l}</strong></span>
            <span style={{ fontSize: 8, color: C.td, borderLeft: `1px solid ${C.bd}`, paddingLeft: 8 }}>Output: 📥PDF  📥DOC  📥TXT  📋Copy</span>
          </div>
        </div>

        {rptGen && <div style={card}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={cardT}>📄 {RPT_TYPES.find(r => r.k === rptType)?.l} Report — {co.name || "Company"}</div>
          <div style={{ display: "flex", gap: 4 }}>
            <button style={{ ...btn("d"), padding: "5px 10px", fontSize: 9, background: "linear-gradient(135deg,#e53935,#c62828)" }} onClick={exportPDF}>📥 PDF</button>
            <button style={{ ...btn("a2"), padding: "5px 10px", fontSize: 9 }} onClick={exportDOC}>📥 DOC</button>
            <button style={{ ...btn("w"), padding: "5px 10px", fontSize: 9 }} onClick={exportTXT}>📥 TXT</button>
            <button style={{ ...btn("p"), padding: "5px 10px", fontSize: 9 }} onClick={() => { navigator.clipboard.writeText(rptGen) }}>📋 Copy</button>
            <button style={{ ...btn(), padding: "5px 10px", fontSize: 9 }} onClick={() => setRptGen("")}>✕</button></div></div>
          <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
            <div style={{ padding: "6px 12px", background: `${C.a}10`, borderRadius: 7, border: `1px solid ${C.a}30`, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 18 }}>📥</span>
              <div><div style={{ fontSize: 10, fontWeight: 800, color: C.a }}>Download Options</div>
                <div style={{ fontSize: 8, color: C.tm }}>PDF → Professional branded report with KPIs, tables, SDG badges | DOC → Editable Word document | TXT → Plain text</div></div>
            </div></div>
          <div style={{ background: C.bg, borderRadius: 9, padding: 16, fontSize: 11, color: C.tm, lineHeight: 1.8, whiteSpace: "pre-wrap", maxHeight: 500, overflow: "auto", borderLeft: `3px solid ${C.a}` }}>{rptGen}</div>
        </div>}

        {/* Framework Quick Reference */}
        <div style={card}><div style={cardT}>📚 Framework Quick Reference</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { f: "GHG Protocol", d: "Scope 1(direct) → Scope 2(energy) → Scope 3(value chain). Corporate Standard + Scope 3 Standard.", c: C.s1 },
              { f: "BRSR (SEBI)", d: "9 Principles. Mandatory for top-1000 listed cos. Essential + Leadership indicators. P6 = Environment.", c: C.w },
              { f: "GRI 2021", d: "Universal Standards(GRI 2,3) + Topic Standards(200/300/400 series). Double materiality approach.", c: C.a2 },
              { f: "TCFD", d: "4 Pillars: Governance, Strategy, Risk Management, Metrics & Targets. Climate scenario analysis.", c: C.a },
              { f: "IFRS S2", d: "Climate disclosures. Connected to financial statements. Superseding TCFD. Industry-based metrics (SASB).", c: C.a3 },
              { f: "CSRD/ESRS", d: "EU directive. ESRS E1-E5(env), S1-S4(social), G1(governance). Double materiality. EU Taxonomy.", c: "#ffd93d" },
              { f: "CDP", d: "C0-C12 sections. Climate Change questionnaire. Scoring A to D-. Supply chain program.", c: C.g },
              { f: "TNFD LEAP", d: "L(Locate)→E(Evaluate)→A(Assess)→P(Prepare). Nature-related risks. Biodiversity footprint.", c: "#56c02b" },
              { f: "India CCTS", d: "BEE nodal. Carbon Credit Certificates. Obligated entities: Power,Steel,Cement,Refinery,Aluminium.", c: "#ff9f43" },
              { f: "SBTi", d: "Science-Based Targets. 1.5°C aligned. Near-term(5-10yr) + Long-term(net-zero). Scope 1+2+3 coverage.", c: C.d },
            ].map((fw, i) => <div key={i} style={{ padding: "8px 12px", background: C.bg, borderRadius: 8, borderLeft: `3px solid ${fw.c}` }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: fw.c, marginBottom: 3 }}>{fw.f}</div>
              <div style={{ fontSize: 9, color: C.td, lineHeight: 1.5 }}>{fw.d}</div>
            </div>)}
          </div></div>
      </div>}

      {/* ═══ AI AGENT ═══ */}
      {tab === "ai" && <div style={{ display: "flex", flexDirection: "column", gap: 0, height: "calc(100vh - 100px)" }}>
        <div style={{ ...card, flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={cardT}>◉ RAmritam AI Agent — Your ESG Consultant</div>
          <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column", gap: 6, paddingRight: 4 }}>
            {chat.length === 0 && <div style={{ textAlign: "center", padding: 24, color: C.td }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>◉</div>
              <div style={{ fontSize: 13, fontWeight: 900, color: C.t, marginBottom: 6 }}>RAmritam_ESGAI v3.0 Ready</div>
              <div style={{ fontSize: 10, color: C.tm, maxWidth: 460, margin: "0 auto", lineHeight: 1.7 }}>
                One-Army ESG Tool — 15 Framework Reports (GHG/BRSR/GRI/TCFD/IFRS S2/ISSB/CSRD/CDP/TNFD/SBTi/EIA/CCTS/ISO/SDG), Smart Auto-Categorizer, Carbon Credits, Decarb Planner. Sab ek jagah.</div>
              <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center" }}>
                {["Diesel 5000L, Electricity 1200MWh — emissions calculate karo", "TCFD report generate karo 4 pillars ke saath", "GRI 2021 disclosure draft karo", "BRSR Principle 6 report banao",
                  "IFRS S2 climate disclosure prepare karo", "CSRD/ESRS compliance check karo", "CDP questionnaire response draft karo", "India CCTS 2026 readiness assess karo",
                  "SDG alignment map karo company operations se", "SBTi 1.5°C target pathway banao", "ISO 14001 gap assessment karo", "EIA screening report generate karo"].map(q =>
                    <button key={q} onClick={() => setChatI(q)} style={{ padding: "4px 9px", borderRadius: 6, border: `1px solid ${C.bd}`, background: C.bg, color: C.td, fontSize: 9, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>{q}</button>)}
              </div></div>}
            {chat.map((m, i) => <div key={i} style={{ display: "flex", justifyContent: m.r === "user" ? "flex-end" : "flex-start", gap: 5, alignItems: "flex-start" }}>
              {m.r === "assistant" && <div style={{ width: 22, height: 22, borderRadius: 6, background: `linear-gradient(135deg,${C.a},${C.a2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, color: "#fff", flexShrink: 0, marginTop: 2 }}>RA</div>}
              <div style={{
                maxWidth: "80%", padding: "9px 13px", borderRadius: m.r === "user" ? "11px 11px 2px 11px" : "11px 11px 11px 2px",
                background: m.r === "user" ? `linear-gradient(135deg,${C.a},#00a885)` : C.c2, border: m.r === "assistant" ? `1px solid ${C.bd}` : "none",
                color: C.t, fontSize: 11, lineHeight: 1.7, whiteSpace: "pre-wrap"
              }}>{m.c}</div></div>)}
            {aiL && <div style={{ display: "flex", gap: 4, padding: 8, alignItems: "center" }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, background: `linear-gradient(135deg,${C.a},${C.a2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, color: "#fff" }}>RA</div>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: C.a, animation: `pulse 1.2s ease-in-out ${i * .2}s infinite` }} />)}</div>}
            <div ref={chatR} /></div>
          <div style={{ display: "flex", gap: 6, paddingTop: 8, borderTop: `1px solid ${C.bd}` }}>
            <input style={{ ...inp, flex: 1 }} value={chatI} onChange={e => setChatI(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendAI()} placeholder="Raw data, report request, ya koi bhi ESG question..." />
            <button style={btn("p")} onClick={sendAI} disabled={aiL}>{aiL ? "⏳" : "Send ➤"}</button></div></div></div>}

    </div>
    <style>{`@keyframes pulse{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.2)}}*{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.bg}}::-webkit-scrollbar-thumb{background:${C.bd};border-radius:2px}input:focus,textarea:focus,select:focus{border-color:${C.a}!important;box-shadow:0 0 0 2px ${C.a}18}button:hover{opacity:.92}@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800;900&display=swap');`}</style>
  </div>);
}
