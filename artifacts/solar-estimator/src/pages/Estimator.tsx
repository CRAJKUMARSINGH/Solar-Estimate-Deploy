import { useState } from "react";
import { ESTIMATES, SystemMode, Estimate } from "@/data/estimates";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Sun, Zap, MapPin, Printer, FileText, TrendingDown, IndianRupee, ChevronDown, ChevronUp, CheckCircle, XCircle, Info, ArrowRight, Mail } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LabelList, Cell } from 'recharts';
import { motion, AnimatePresence } from "framer-motion";

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
};

const VENDOR_COLORS = {
  adani: "hsl(38 95% 48%)",
  tata: "hsl(215 25% 27%)",
  generic: "hsl(215 14% 34%)"
};

const MODE_LABELS: Record<SystemMode, { en: string; hi: string }> = {
  'on-grid': { en: "On-Grid", hi: "ऑन-ग्रिड" },
  'off-grid': { en: "Off-Grid", hi: "ऑफ-ग्रिड" },
  'hybrid': { en: "Hybrid", hi: "हाइब्रिड" },
};

const ANNUAL_TARIFF = 7.50;
const SUBSIDY_ELIGIBLE_MODES: SystemMode[] = ['on-grid', 'hybrid'];

/* ─── Capacity scaling ───────────────────────────────────────────────────── */
const CAPACITY_OPTIONS = [1, 2, 3, 5] as const;
type CapacityKw = typeof CAPACITY_OPTIONS[number];

/**
 * Cost scale factors relative to the 3 kW baseline.
 * Smaller systems cost more per kW (mobilisation overhead);
 * larger systems benefit from volume pricing.
 */
const CAPACITY_COST_SCALE: Record<CapacityKw, number> = {
  1: 0.39,
  2: 0.72,
  3: 1.00,
  5: 1.55,
};

/** PM Surya Ghar CFA slabs (residential, DCR modules, grid-connected) */
function subsidyForCapacity(kw: CapacityKw): number {
  if (kw <= 1) return 30000;   // ₹30,000/kW × 1 kW
  if (kw <= 2) return 60000;   // ₹30,000/kW × 2 kW
  return 78000;                // ₹30,000×2 + ₹18,000×1 — capped at 3 kW for residential
}

function scaleEstimate(est: Estimate, kw: CapacityKw): Estimate {
  const costFactor = CAPACITY_COST_SCALE[kw];
  const genFactor = kw / 3;
  const scaledCost = Math.round(est.totalCost * costFactor / 500) * 500;
  const scaledGen  = Math.round(est.annualGeneration * genFactor);
  return {
    ...est,
    capacity: `${kw} kW`,
    totalCost: scaledCost,
    annualGeneration: scaledGen,
    costPerKwp: Math.round(scaledCost / kw / 100) * 100,
    paybackYears: +(scaledCost / (scaledGen * ANNUAL_TARIFF)).toFixed(1),
    items: est.items.map(item => ({
      ...item,
      amount: item.amount > 0 ? Math.round(item.amount * costFactor / 500) * 500 : 0,
    })),
  };
}

/* ─── Subsidy payback helper ──────────────────────────────────────────────── */
function subsidyPayback(totalCost: number, subsidy: number, annualGen: number) {
  const effective = totalCost - subsidy;
  const annualSavings = annualGen * ANNUAL_TARIFF;
  return +(effective / annualSavings).toFixed(1);
}

/* ─── Share message ───────────────────────────────────────────────────────── */
function buildShareMessage(estimate: Estimate, subsidyAmount: number): string {
  const mode = MODE_LABELS[estimate.mode];
  const isEligible = SUBSIDY_ELIGIBLE_MODES.includes(estimate.mode);
  const annualSavings = estimate.annualGeneration * ANNUAL_TARIFF;
  const effectiveCost = isEligible ? estimate.totalCost - subsidyAmount : estimate.totalCost;
  const effectivePayback = isEligible
    ? subsidyPayback(estimate.totalCost, subsidyAmount, estimate.annualGeneration)
    : estimate.paybackYears;
  const kw = parseInt(estimate.capacity);

  const lines = [
    `☀️ *Solar Power Plant — Cost Estimate*`,
    `📍 Udaipur, Rajasthan`,
    ``,
    `*System:* ${estimate.capacity} ${mode.en} (${mode.hi})`,
    `*Vendor:* ${estimate.vendorName}`,
    `*Ref No:* ${estimate.refNumber}`,
    ``,
    `💰 *Cost Breakdown*`,
    `Gross Estimated Cost: ₹${(estimate.totalCost / 100000).toFixed(2)} Lakh`,
    ...(isEligible ? [
      `PM Surya Ghar Subsidy: −₹${subsidyAmount.toLocaleString('en-IN')}`,
      `*Net Effective Cost: ₹${(effectiveCost / 100000).toFixed(2)} Lakh*`,
    ] : []),
    `Cost per kWp: ₹${Math.round(effectiveCost / kw).toLocaleString('en-IN')}`,
    ``,
    `⚡ *Performance*`,
    `Annual Generation: ${estimate.annualGeneration.toLocaleString('en-IN')} kWh`,
    `Annual Savings: ₹${Math.round(annualSavings).toLocaleString('en-IN')} (@ ₹7.50/kWh)`,
    `Simple Payback: ${effectivePayback} years`,
    ``,
    ...(isEligible ? [
      `✅ Eligible for PM Surya Ghar Muft Bijli Yojana (₹${subsidyAmount.toLocaleString('en-IN')} central subsidy)`,
      ``,
    ] : []),
    `_Note: Preliminary estimate based on Udaipur market rates, June 2025. Final quote subject to site survey._`,
  ];

  return lines.join('\n');
}

/* ─── Print view ──────────────────────────────────────────────────────────── */
function PrintWrapper({ estimate, withSubsidy, subsidyAmount }: { estimate: Estimate; withSubsidy: boolean; subsidyAmount: number }) {
  const isSubsidyEligible = SUBSIDY_ELIGIBLE_MODES.includes(estimate.mode);
  const effectiveCost = isSubsidyEligible && withSubsidy ? estimate.totalCost - subsidyAmount : estimate.totalCost;
  const kw = parseInt(estimate.capacity);
  const effectivePayback = isSubsidyEligible && withSubsidy
    ? subsidyPayback(estimate.totalCost, subsidyAmount, estimate.annualGeneration)
    : estimate.paybackYears;

  return (
    <div className="print-page bg-white text-black p-8 font-sans">
      <div className="border-b-2 border-black pb-4 mb-6 text-center">
        <h1 className="text-2xl font-bold uppercase tracking-wider">SOLAR POWER PLANT — PRELIMINARY COST ESTIMATE</h1>
        <h2 className="text-xl font-medium mt-1">सोलर पावर प्लांट — प्रारंभिक लागत अनुमान</h2>
      </div>

      <div className="flex justify-between mb-8 items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">System Mode</p>
          <p className="text-lg font-bold">{MODE_LABELS[estimate.mode].en} / {MODE_LABELS[estimate.mode].hi}</p>
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-500 mt-4">Vendor</p>
          <p className="text-lg font-bold">{estimate.vendorName}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Ref: <span className="font-mono text-black">{estimate.refNumber}</span></p>
          <p className="text-sm text-gray-600">Date: <span className="font-medium text-black">{estimate.date}</span></p>
          <p className="text-sm text-gray-600">Capacity: <span className="font-bold text-black">{estimate.capacity}</span></p>
          <p className="text-sm text-gray-600">Location: <span className="font-medium text-black">Udaipur, Rajasthan</span></p>
        </div>
      </div>

      <table className="w-full text-sm border-collapse border border-gray-300 mb-8">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-300">
            <th className="py-2 px-3 text-left border-r border-gray-300 w-12">Sr.</th>
            <th className="py-2 px-3 text-left border-r border-gray-300 w-1/4">Category (श्रेणी)</th>
            <th className="py-2 px-3 text-left border-r border-gray-300">Specification</th>
            <th className="py-2 px-3 text-right w-32">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {estimate.items.map((item, idx) => (
            <tr key={idx} className="border-b border-gray-300">
              <td className="py-3 px-3 border-r border-gray-300 text-center">{idx + 1}</td>
              <td className="py-3 px-3 border-r border-gray-300">
                <div className="font-medium">{item.categoryEn}</div>
                <div className="text-xs text-gray-600">{item.categoryHi}</div>
              </td>
              <td className="py-3 px-3 border-r border-gray-300">{item.specification}</td>
              <td className="py-3 px-3 text-right font-mono">{item.amount > 0 ? formatCurrency(item.amount) : "N/A"}</td>
            </tr>
          ))}
          <tr className="bg-gray-50 font-bold text-base">
            <td colSpan={3} className="py-3 px-3 text-right border-r border-gray-300 uppercase tracking-wider">Gross Total</td>
            <td className="py-3 px-3 text-right font-mono">{formatCurrency(estimate.totalCost)}</td>
          </tr>
          {isSubsidyEligible && withSubsidy && (
            <>
              <tr className="text-green-700">
                <td colSpan={3} className="py-2 px-3 text-right border-r border-gray-300 text-sm italic">
                  Less: PM Surya Ghar Subsidy ({estimate.capacity} residential, DCR modules)
                </td>
                <td className="py-2 px-3 text-right font-mono text-sm">−{formatCurrency(subsidyAmount)}</td>
              </tr>
              <tr className="bg-green-50 font-bold text-base border-t-2 border-green-400">
                <td colSpan={3} className="py-3 px-3 text-right border-r border-gray-300 uppercase tracking-wider text-green-800">Net Effective Cost</td>
                <td className="py-3 px-3 text-right font-mono text-green-800">{formatCurrency(effectiveCost)}</td>
              </tr>
            </>
          )}
        </tbody>
      </table>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="border border-gray-300 p-3 rounded bg-gray-50 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Cost / kWp</p>
          <p className="font-bold font-mono">{formatCurrency(effectiveCost / kw)}</p>
        </div>
        <div className="border border-gray-300 p-3 rounded bg-gray-50 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Annual Gen.</p>
          <p className="font-bold font-mono">{estimate.annualGeneration} kWh</p>
        </div>
        <div className="border border-gray-300 p-3 rounded bg-gray-50 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Annual Savings</p>
          <p className="font-bold font-mono">{formatCurrency(estimate.annualGeneration * ANNUAL_TARIFF)}</p>
        </div>
        <div className="border border-gray-300 p-3 rounded bg-gray-50 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
            {withSubsidy && isSubsidyEligible ? "Payback (post-subsidy)" : "Est. Payback"}
          </p>
          <p className="font-bold font-mono">{effectivePayback} yrs</p>
        </div>
      </div>

      {isSubsidyEligible && withSubsidy && (
        <div className="border border-green-300 bg-green-50 rounded p-4 mb-6 text-sm">
          <p className="font-bold text-green-800 mb-1">PM Surya Ghar Muft Bijli Yojana — Subsidy Breakdown</p>
          <p className="text-green-700 text-xs mb-1">प्रधानमंत्री सूर्य घर मुफ्त बिजली योजना</p>
          <div className="text-xs text-green-700 space-y-0.5 mt-2">
            {kw >= 1 && <p>First 2 kW slab: ₹30,000/kW × {Math.min(kw, 2)} kW = ₹{(30000 * Math.min(kw, 2)).toLocaleString('en-IN')}</p>}
            {kw >= 3 && <p>3rd kW slab: ₹18,000/kW × 1 kW = ₹18,000</p>}
            <p className="font-bold mt-1">Total Central Subsidy: {formatCurrency(subsidyAmount)}</p>
            <p className="mt-2 text-green-600">Conditions: Residential premises, DCR certified modules, grid-connected system, Rajasthan AVVNL net metering.</p>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 space-y-1 border-t border-gray-300 pt-4">
        <p><strong>Note:</strong> Preliminary estimate based on Udaipur market rates (2024-25). Actual costs may vary after site inspection.</p>
        <p><strong>Disclaimer:</strong> यह एक प्रारंभिक लागत अनुमान है। अंतिम उद्धरण साइट सर्वेक्षण के बाद प्राप्त करें।</p>
      </div>
    </div>
  );
}

/* ─── Subsidy panel ───────────────────────────────────────────────────────── */
function SubsidyPanel({ mode, estimates, subsidyAmount, capacityKw }: {
  mode: SystemMode;
  estimates: Estimate[];
  subsidyAmount: number;
  capacityKw: CapacityKw;
}) {
  const isEligible = SUBSIDY_ELIGIBLE_MODES.includes(mode);
  const kw = capacityKw;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35 }}
      className="mt-6"
    >
      <div className={`rounded-lg border-2 p-5 mb-6 ${isEligible ? 'border-green-400 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
        <div className="flex items-start gap-3">
          {isEligible
            ? <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
            : <XCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          }
          <div className="flex-1">
            <p className={`font-bold text-base ${isEligible ? 'text-green-800' : 'text-amber-800'}`}>
              PM Surya Ghar Muft Bijli Yojana
            </p>
            <p className={`text-sm font-medium mt-0.5 ${isEligible ? 'text-green-700' : 'text-amber-700'}`}>
              प्रधानमंत्री सूर्य घर मुफ्त बिजली योजना
            </p>
            {isEligible ? (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-white/70 rounded p-3 border border-green-200">
                  <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-1">
                    First {Math.min(kw, 2)} kW
                  </p>
                  <p className="text-green-800 font-bold font-mono">₹30,000/kW</p>
                  <p className="text-green-700 font-mono">= ₹{(30000 * Math.min(kw, 2)).toLocaleString('en-IN')}</p>
                </div>
                {kw >= 3 ? (
                  <div className="bg-white/70 rounded p-3 border border-green-200">
                    <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-1">3rd kW (Additional)</p>
                    <p className="text-green-800 font-bold font-mono">₹18,000/kW</p>
                    <p className="text-green-700 font-mono">= ₹18,000</p>
                  </div>
                ) : (
                  <div className="bg-white/40 rounded p-3 border border-green-100 opacity-40">
                    <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-1">3rd kW slab</p>
                    <p className="text-green-700 font-mono text-xs">N/A for {kw} kW system</p>
                  </div>
                )}
                <div className="bg-green-600 text-white rounded p-3 border border-green-700">
                  <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-90">Total Subsidy ({kw} kW)</p>
                  <p className="font-bold font-mono text-xl">{formatCurrency(subsidyAmount)}</p>
                  <p className="text-xs opacity-80 mt-1">Central Government CFA</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-amber-700">
                PM Surya Ghar subsidy applies only to <strong>grid-connected</strong> (On-Grid / Hybrid) residential systems. Off-Grid systems are <strong>not eligible</strong> as they do not feed excess power back to the grid.
                <br /><span className="text-xs mt-1 block">ऑफ-ग्रिड सिस्टम इस सब्सिडी के लिए पात्र नहीं हैं।</span>
              </p>
            )}
            {isEligible && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-green-700">
                <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> DCR (Domestic Content Requirement) modules required</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Residential premises only</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Rajasthan AVVNL net metering</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Disbursed after commissioning &amp; net meter installation</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {isEligible && (
        <>
          <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <IndianRupee className="w-4 h-4" />
            Effective Cost After Subsidy — {MODE_LABELS[mode].en} {MODE_LABELS[mode].hi}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {estimates.map((est, i) => {
              const effectiveCost = est.totalCost - subsidyAmount;
              const annualSavings = est.annualGeneration * ANNUAL_TARIFF;
              const newPayback = subsidyPayback(est.totalCost, subsidyAmount, est.annualGeneration);
              const paybackImprovement = +(est.paybackYears - newPayback).toFixed(1);

              return (
                <motion.div
                  key={est.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                >
                  <Card className="border-border/60 overflow-hidden">
                    <div className="h-1 w-full" style={{ backgroundColor: VENDOR_COLORS[est.vendorId] }} />
                    <CardHeader className="pb-3 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold border rounded-full px-2.5 py-0.5"
                          style={{ borderColor: VENDOR_COLORS[est.vendorId], color: VENDOR_COLORS[est.vendorId] }}>
                          {est.vendorName}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground">{est.capacity}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-4 space-y-3">
                      <div className="bg-muted/40 rounded-lg p-3 space-y-2 text-sm">
                        <div className="flex items-center justify-between text-muted-foreground">
                          <span>Gross Cost</span>
                          <span className="font-mono line-through">{formatCurrency(est.totalCost)}</span>
                        </div>
                        <div className="flex items-center justify-between text-green-600">
                          <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" />PM Surya Ghar</span>
                          <span className="font-mono font-semibold">− {formatCurrency(subsidyAmount)}</span>
                        </div>
                        <div className="border-t border-border pt-2 flex items-center justify-between font-bold text-base">
                          <span>Net Effective Cost</span>
                          <span className="font-mono text-green-700">{formatCurrency(effectiveCost)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center text-xs">
                        <div className="bg-muted/30 rounded p-2">
                          <p className="text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Before</p>
                          <p className="font-mono font-bold text-sm text-foreground">{est.paybackYears} yrs</p>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded p-2">
                          <p className="text-green-600 mb-1 uppercase tracking-wider font-semibold">After</p>
                          <p className="font-mono font-bold text-sm text-green-700">{newPayback} yrs</p>
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 border border-green-200 rounded-full px-2.5 py-1 font-medium">
                          <TrendingDown className="w-3 h-3" />
                          {paybackImprovement} yr faster payback
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2.5 py-1 font-medium">
                          <ArrowRight className="w-3 h-3" />
                          {formatCurrency(effectiveCost / kw)}/kWp effective
                        </span>
                      </div>

                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                        Annual savings: {formatCurrency(annualSavings)}/yr @ ₹{ANNUAL_TARIFF}/kWh AVVNL tariff
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 bg-card border border-border rounded-lg p-5 shadow-sm">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Pre vs Post-Subsidy Cost Comparison
            </h4>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={estimates.map(e => ({
                    name: e.vendorName,
                    id: e.vendorId,
                    gross: e.totalCost,
                    net: e.totalCost - subsidyAmount,
                  }))}
                  margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 500 }} dy={8} />
                  <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} tick={{ fontSize: 11, fontFamily: 'monospace' }} width={68} />
                  <RechartsTooltip
                    cursor={{ fill: 'var(--color-muted)', opacity: 0.2 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-card border border-border shadow-lg p-3 rounded-md text-sm">
                            <p className="font-bold mb-2">{payload[0].payload.name}</p>
                            {payload.map((p, i) => (
                              <p key={i} style={{ color: p.color }} className="font-mono">
                                {p.name === 'gross' ? 'Gross: ' : 'Net: '}{formatCurrency(p.value as number)}
                              </p>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="gross" name="gross" radius={[3, 3, 0, 0]} maxBarSize={50} fill="hsl(220 13% 80%)">
                    <LabelList dataKey="gross" position="top" formatter={(v: number) => formatCurrency(v)} style={{ fontSize: 10, fontFamily: 'monospace', fill: 'var(--color-muted-foreground)' }} />
                  </Bar>
                  <Bar dataKey="net" name="net" radius={[3, 3, 0, 0]} maxBarSize={50}>
                    {estimates.map((est, i) => (
                      <Cell key={i} fill={VENDOR_COLORS[est.vendorId]} />
                    ))}
                    <LabelList dataKey="net" position="top" formatter={(v: number) => formatCurrency(v)} style={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-gray-300 inline-block" /> Gross cost (before subsidy)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" /> Net cost (after PM Surya Ghar)</span>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

/* ─── Main component ──────────────────────────────────────────────────────── */
export default function Estimator() {
  const [activeMode, setActiveMode] = useState<SystemMode>('on-grid');
  const [capacityKw, setCapacityKw] = useState<CapacityKw>(3);
  const [showSubsidy, setShowSubsidy] = useState(false);
  const [printingEstimate, setPrintingEstimate] = useState<{ estimate: Estimate; withSubsidy: boolean } | null>(null);

  const baseEstimates = ESTIMATES.filter(e => e.mode === activeMode);
  const activeEstimates = baseEstimates.map(e => scaleEstimate(e, capacityKw));
  const isSubsidyEligible = SUBSIDY_ELIGIBLE_MODES.includes(activeMode);
  const subsidyAmount = subsidyForCapacity(capacityKw);

  const handlePrint = (estimate: Estimate, withSubsidy: boolean) => {
    setPrintingEstimate({ estimate, withSubsidy });
    setTimeout(() => {
      window.print();
      setPrintingEstimate(null);
    }, 100);
  };

  const chartData = activeEstimates.map(est => ({
    name: est.vendorName,
    id: est.vendorId,
    total: est.totalCost,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      {printingEstimate && (
        <div className="fixed inset-0 bg-white z-50">
          <PrintWrapper
            estimate={printingEstimate.estimate}
            withSubsidy={printingEstimate.withSubsidy}
            subsidyAmount={subsidyAmount}
          />
        </div>
      )}

      {/* Header */}
      <header className="no-print border-b border-border bg-card shadow-sm z-10 sticky top-0">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Sun className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">Solar Power Plant Cost Estimator</h1>
              <p className="text-sm text-muted-foreground font-medium">सोलर पावर प्लांट लागत अनुमान जनरेटर</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-border">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Udaipur, Rajasthan</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="no-print flex-grow container mx-auto px-4 py-8">

        <Tabs value={activeMode} onValueChange={(val) => { setActiveMode(val as SystemMode); setShowSubsidy(false); }} className="w-full">
          <div className="flex justify-center mb-5">
            <TabsList className="bg-card border border-border p-1 shadow-sm h-14">
              <TabsTrigger value="on-grid" className="text-base px-8 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold rounded-sm transition-all">
                On-Grid <span className="ml-2 opacity-80 text-sm font-normal">ऑन-ग्रिड</span>
              </TabsTrigger>
              <TabsTrigger value="off-grid" className="text-base px-8 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold rounded-sm transition-all">
                Off-Grid <span className="ml-2 opacity-80 text-sm font-normal">ऑफ-ग्रिड</span>
              </TabsTrigger>
              <TabsTrigger value="hybrid" className="text-base px-8 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold rounded-sm transition-all">
                Hybrid <span className="ml-2 opacity-80 text-sm font-normal">हाइब्रिड</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Capacity Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-1.5 bg-card border border-border rounded-xl p-1.5 shadow-sm">
              <span className="text-xs font-semibold text-muted-foreground px-2 select-none">
                Capacity / क्षमता:
              </span>
              {CAPACITY_OPTIONS.map(kw => (
                <button
                  key={kw}
                  onClick={() => { setCapacityKw(kw); setShowSubsidy(false); }}
                  className={`px-5 py-1.5 rounded-lg text-sm font-bold transition-all ${
                    capacityKw === kw
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  {kw} kW
                </button>
              ))}
            </div>
          </div>

          <TabsContent value={activeMode} className="mt-0 outline-none">
            {/* 3 Estimate Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {activeEstimates.map((estimate, index) => (
                <motion.div
                  key={`${estimate.id}-${capacityKw}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.35 }}
                >
                  <Card className="h-full flex flex-col border-border/60 shadow-sm hover:shadow-md transition-shadow bg-card overflow-hidden">
                    <CardHeader className="pb-4 relative border-b border-border/40 bg-gray-50/50">
                      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: VENDOR_COLORS[estimate.vendorId] }} />
                      <div className="flex justify-between items-start mb-2">
                        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold" style={{
                          borderColor: VENDOR_COLORS[estimate.vendorId],
                          color: VENDOR_COLORS[estimate.vendorId],
                          backgroundColor: `${VENDOR_COLORS[estimate.vendorId]}10`
                        }}>
                          {estimate.vendorName}
                        </div>
                        <div className="bg-foreground text-background text-xs font-bold px-2 py-1 rounded">
                          {estimate.capacity}
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <div>
                          <CardTitle className="text-2xl font-bold font-mono tracking-tight">{formatCurrency(estimate.totalCost)}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-0.5 font-medium">Total Estimated Cost</p>
                          {isSubsidyEligible && (
                            <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                              <IndianRupee className="w-3 h-3" />
                              Effective {formatCurrency(estimate.totalCost - subsidyAmount)} after PM Surya Ghar
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-4 font-mono">
                        <span>Ref: {estimate.refNumber}</span>
                        <span>{estimate.date}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-grow p-0">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <tbody>
                            {estimate.items.map((item, idx) => (
                              <tr key={idx} className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors">
                                <td className="py-3 px-4 align-top w-[35%] border-r border-border/40 bg-gray-50/30">
                                  <div className="font-semibold text-foreground text-xs">{item.categoryEn}</div>
                                  <div className="text-[10px] text-muted-foreground mt-0.5">{item.categoryHi}</div>
                                </td>
                                <td className="py-3 px-4 align-top">
                                  <div className="text-xs text-foreground/90 leading-snug">{item.specification}</div>
                                  <div className="text-[10px] text-muted-foreground leading-snug mt-0.5 mb-1.5">{item.specificationHi}</div>
                                  <div className="font-mono font-medium text-right text-foreground text-xs">{item.amount > 0 ? formatCurrency(item.amount) : "N/A"}</div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>

                    <CardFooter className="flex flex-col p-4 bg-gray-50/80 border-t border-border/60">
                      <div className="grid grid-cols-2 gap-2 w-full mb-4">
                        <div className="bg-white border border-border p-2 rounded text-center shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Cost/kWp</p>
                          <p className="font-mono text-sm font-bold">{formatCurrency(estimate.costPerKwp)}</p>
                        </div>
                        <div className="bg-white border border-border p-2 rounded text-center shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Annual Gen</p>
                          <p className="font-mono text-sm font-bold flex items-center justify-center gap-1">
                            <Zap className="w-3 h-3 text-amber-500" />
                            {estimate.annualGeneration} <span className="text-[10px] font-sans">kWh</span>
                          </p>
                        </div>
                        <div className="bg-white border border-border p-2 rounded text-center shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Est. Savings</p>
                          <p className="font-mono text-sm font-bold text-green-600">{formatCurrency(estimate.annualGeneration * ANNUAL_TARIFF)}</p>
                        </div>
                        <div className="bg-white border border-border p-2 rounded text-center shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Payback</p>
                          <p className="font-mono text-sm font-bold flex items-center justify-center gap-1">
                            <TrendingDown className="w-3 h-3 text-blue-500" />
                            {estimate.paybackYears} <span className="text-[10px] font-sans">yrs</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 w-full">
                        <Button
                          variant="outline"
                          className="flex-1 border-border bg-white hover:bg-gray-50 font-semibold text-xs"
                          onClick={() => handlePrint(estimate, false)}
                        >
                          <Printer className="w-3.5 h-3.5 mr-1.5" />
                          Print
                        </Button>
                        {isSubsidyEligible && (
                          <Button
                            variant="outline"
                            className="flex-1 border-green-300 bg-green-50 hover:bg-green-100 text-green-700 font-semibold text-xs"
                            onClick={() => handlePrint(estimate, true)}
                          >
                            <Printer className="w-3.5 h-3.5 mr-1.5" />
                            Print + Subsidy
                          </Button>
                        )}
                      </div>

                      <div className="flex gap-2 w-full mt-2">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(buildShareMessage(estimate, subsidyAmount))}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            className="w-full border-[#25d366] bg-[#25d366]/5 hover:bg-[#25d366]/15 text-[#128c4a] font-semibold text-xs"
                          >
                            <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />
                            WhatsApp
                          </Button>
                        </a>
                        <a
                          href={`mailto:?subject=${encodeURIComponent(`Solar Estimate — ${estimate.capacity} ${MODE_LABELS[estimate.mode].en} (${estimate.vendorName}) — Udaipur`)}&body=${encodeURIComponent(buildShareMessage(estimate, subsidyAmount).replace(/\*/g, '').replace(/_/g, ''))}`}
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            className="w-full border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs"
                          >
                            <Mail className="w-3.5 h-3.5 mr-1.5" />
                            Email
                          </Button>
                        </a>
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Comparison Chart */}
            <motion.div
              key={`chart-${activeMode}-${capacityKw}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-10 bg-card border border-border rounded-lg p-6 shadow-sm"
            >
              <h3 className="text-base font-bold mb-5 flex items-center gap-2 text-foreground">
                <FileText className="w-4 h-4 text-muted-foreground" />
                Cost Comparison: {capacityKw} kW {MODE_LABELS[activeMode].en} Systems
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 24, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-foreground)', fontSize: 14, fontWeight: 500 }} dy={10} />
                    <YAxis tickFormatter={(val) => `₹${val / 1000}k`} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12, fontFamily: 'monospace' }} width={80} />
                    <RechartsTooltip
                      cursor={{ fill: 'var(--color-muted)', opacity: 0.2 }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-card border border-border shadow-lg p-3 rounded-md font-mono text-sm">
                              <p className="font-bold font-sans text-foreground mb-1">{payload[0].payload.name}</p>
                              <p className="text-primary">{formatCurrency(payload[0].value as number)}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={80}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={VENDOR_COLORS[entry.id as keyof typeof VENDOR_COLORS]} />
                      ))}
                      <LabelList dataKey="total" position="top" formatter={(val: number) => formatCurrency(val)} style={{ fill: 'var(--color-foreground)', fontSize: 12, fontWeight: 600, fontFamily: 'monospace' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* PM Surya Ghar subsidy toggle */}
            <div className="mt-6">
              <button
                onClick={() => setShowSubsidy(v => !v)}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-lg border-2 font-semibold text-sm transition-all
                  ${isSubsidyEligible
                    ? 'border-green-400 bg-green-50 hover:bg-green-100 text-green-800'
                    : 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800'
                  }`}
              >
                <span className="flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  {isSubsidyEligible
                    ? `PM Surya Ghar Subsidy Impact — ${formatCurrency(subsidyAmount)} saving on ${capacityKw} kW ${MODE_LABELS[activeMode].en} systems`
                    : `PM Surya Ghar Eligibility — ${MODE_LABELS[activeMode].en} mode`}
                  <span className="text-xs font-normal opacity-70">प्रधानमंत्री सूर्य घर मुफ्त बिजली योजना</span>
                </span>
                {showSubsidy ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              <AnimatePresence>
                {showSubsidy && (
                  <SubsidyPanel
                    mode={activeMode}
                    estimates={activeEstimates}
                    subsidyAmount={subsidyAmount}
                    capacityKw={capacityKw}
                  />
                )}
              </AnimatePresence>
            </div>

          </TabsContent>
        </Tabs>

        {/* Footer info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 mb-8">
          <Card className="bg-gray-50/50 border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Site Parameters (Udaipur)</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <ul className="space-y-2 font-mono text-xs">
                <li className="flex justify-between border-b border-border/40 pb-1">
                  <span className="font-sans text-muted-foreground">Coordinates</span>
                  <span className="font-medium text-foreground">24.58°N, 73.68°E</span>
                </li>
                <li className="flex justify-between border-b border-border/40 pb-1">
                  <span className="font-sans text-muted-foreground">Average GHI</span>
                  <span className="font-medium text-foreground">5.8 kWh/m²/day</span>
                </li>
                <li className="flex justify-between border-b border-border/40 pb-1">
                  <span className="font-sans text-muted-foreground">Peak Sun Hours</span>
                  <span className="font-medium text-foreground">5.5 hrs/day</span>
                </li>
                <li className="flex justify-between border-b border-border/40 pb-1">
                  <span className="font-sans text-muted-foreground">Estimated CUF</span>
                  <span className="font-medium text-foreground">20–22%</span>
                </li>
                <li className="flex justify-between border-b border-border/40 pb-1">
                  <span className="font-sans text-muted-foreground">AVVNL Tariff</span>
                  <span className="font-medium text-foreground">₹7.50 / kWh</span>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="font-sans text-muted-foreground">MNRE Benchmark 24-25</span>
                  <span className="font-medium text-foreground">₹49,000 / kWp</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gray-50/50 border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Key Assumptions</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-foreground/80 space-y-2">
              <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                <li>Shadow-free south-facing installation at ~25° tilt assumed.</li>
                <li>Non-3 kW sizes are scaled from the 3 kW baseline with economy-of-scale adjustments.</li>
                <li>Mounting pricing for standard flat terrace. Elevated structures extra.</li>
                <li>Wiring costs assume cable runs up to 15m. Extra length billed on actuals.</li>
                <li>Off-Grid battery life: LiFePO4 = 10yr; Lead-Acid = 3–4yr (replacement cost extra).</li>
                <li>Annual savings calculated at AVVNL domestic tariff ₹7.50/kWh (Jun 2025).</li>
                <li>PM Surya Ghar subsidy: ₹30,000/kW for first 2 kW, ₹18,000 for 3rd kW (max ₹78,000). On-Grid &amp; Hybrid only.</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="text-center border-t border-border pt-6 pb-12">
          <p className="text-xs text-muted-foreground">
            <strong>Disclaimer / अस्वीकरण:</strong> This is a preliminary cost estimate. Final quotes must be obtained from EPC contractors after physical site survey. Prices are indicative of Udaipur market rates as of Q2 2025.
            <br />
            यह एक प्रारंभिक लागत अनुमान उपकरण है। भौतिक साइट सर्वेक्षण के बाद अंतिम उद्धरण सीधे ईपीसी ठेकेदारों से प्राप्त करें।
          </p>
        </div>

      </main>
    </div>
  );
}
