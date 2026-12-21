import { GradeTier } from '@/api/contracts';

export interface PracticalReagent {
  id: string;
  formula: string;
  name: string;
  color: string;
  targetMl: number;
}

export interface CbsePractical {
  id: string;
  tier: GradeTier;
  title: string;
  aim: string;
  equation: string;
  reagents: [PracticalReagent, PracticalReagent];
  initialColor: string;
  balancedColor: string;
  excessAColor: string;
  excessBColor: string;
  precipitateColor?: string;
  balancedTitle: string;
  balancedObs: string;
  excessAObs: string;
  excessBObs: string;
  defaultQuestion: string;
}

export const CBSE_PRACTICALS: CbsePractical[] = [
  // ================= TIER 1: GRADES 1–4 (10 PRACTICALS) =================
  {
    id: 't1_p1', tier: 1, title: '1. Sugar Dissolving in Water',
    aim: 'Observe how 20 mL Water dissolves 10 mL Sugar Syrup.',
    equation: 'Sugar (Solid) + Water (Liquid) → Clear Sweet Solution',
    reagents: [
      { id: 'H2O', formula: 'Water', name: 'Warm Water', color: '#38BDF8', targetMl: 20 },
      { id: 'SUGAR', formula: 'Sugar', name: 'Sugar Solution', color: '#FDE68A', targetMl: 10 },
    ],
    initialColor: '#38BDF8', balancedColor: '#7DD3FC', excessAColor: '#0284C7', excessBColor: '#FCD34D',
    balancedTitle: 'SOLUBLE MIXTURE!', balancedObs: 'Sugar dissolved completely into a clear solution!',
    excessAObs: 'Lots of water — very mild sweetness.', excessBObs: 'Too much sugar! Extra sugar settles at the bottom.',
    defaultQuestion: 'Why does sugar disappear when stirred in water?',
  },
  {
    id: 't1_p2', tier: 1, title: '2. Lemon & Baking Soda Fizz',
    aim: 'Mix 20 mL Lemon Juice with 10 mL Baking Soda.',
    equation: 'Citric Acid + Baking Soda → CO₂ Bubbles!',
    reagents: [
      { id: 'LEMON', formula: 'Lemon', name: 'Lemon Juice', color: '#FACC15', targetMl: 20 },
      { id: 'SODA', formula: 'Soda', name: 'Baking Soda', color: '#F472B6', targetMl: 10 },
    ],
    initialColor: '#FACC15', balancedColor: '#FDE047', excessAColor: '#EAB308', excessBColor: '#EC4899',
    balancedTitle: 'FIZZY BUBBLES!', balancedObs: 'Fun fizzy gas bubbles rose to the top!',
    excessAObs: 'Extra sour lemon juice left over.', excessBObs: 'Huge foam eruption! Beaker nearly overflowed!',
    defaultQuestion: 'What gas makes the bubbles when lemon juice meets baking soda?',
  },
  {
    id: 't1_p3', tier: 1, title: '3. Primary Color Mixing',
    aim: 'Mix 20 mL Blue Dye with 20 mL Yellow Dye.',
    equation: 'Blue + Yellow → Green',
    reagents: [
      { id: 'BLUE', formula: 'Blue', name: 'Blue Food Color', color: '#2563EB', targetMl: 20 },
      { id: 'YELLOW', formula: 'Yellow', name: 'Yellow Food Color', color: '#FACC15', targetMl: 20 },
    ],
    initialColor: '#2563EB', balancedColor: '#10B981', excessAColor: '#1D4ED8', excessBColor: '#84CC16',
    balancedTitle: 'BRIGHT GREEN!', balancedObs: 'Equal Blue + Yellow made bright Emerald Green!',
    excessAObs: 'Too much Blue — dark teal-blue.', excessBObs: 'Too much Yellow — light lime-green.',
    defaultQuestion: 'Which two primary colors mix to make green?',
  },
  {
    id: 't1_p4', tier: 1, title: '4. Salt Water Density',
    aim: 'Mix 20 mL Water with 20 mL Strong Salt Solution.',
    equation: 'Water + Salt → High Density Brine',
    reagents: [
      { id: 'H2O', formula: 'Water', name: 'Tap Water', color: '#38BDF8', targetMl: 20 },
      { id: 'SALT', formula: 'Salt', name: 'Salt Brine', color: '#E2E8F0', targetMl: 20 },
    ],
    initialColor: '#38BDF8', balancedColor: '#60A5FA', excessAColor: '#0EA5E9', excessBColor: '#CBD5E1',
    balancedTitle: 'DENSE SALT WATER!', balancedObs: 'Salty water is denser — objects like eggs float in it!',
    excessAObs: 'Mostly fresh water — objects sink.', excessBObs: 'Super-saturated salt crystals at bottom!',
    defaultQuestion: 'Why does an egg float in salty water but sink in tap water?',
  },
  {
    id: 't1_p5', tier: 1, title: '5. Sand & Water (Insoluble)',
    aim: 'Mix 20 mL Water with 10 mL Fine Sand.',
    equation: 'Sand + Water → Suspension (Settles Down)',
    reagents: [
      { id: 'H2O', formula: 'Water', name: 'Clean Water', color: '#38BDF8', targetMl: 20 },
      { id: 'SAND', formula: 'Sand', name: 'Fine Sand', color: '#D97706', targetMl: 10 },
    ],
    initialColor: '#38BDF8', balancedColor: '#7DD3FC', excessAColor: '#0EA5E9', excessBColor: '#B45309',
    precipitateColor: '#D97706',
    balancedTitle: 'SEDIMENTATION!', balancedObs: 'Sand does not dissolve — it settles at the bottom!',
    excessAObs: 'Clear water with little sand.', excessBObs: 'Thick muddy sand layer at the bottom!',
    defaultQuestion: 'Why does sand settle at the bottom instead of dissolving?',
  },
  {
    id: 't1_p6', tier: 1, title: '6. Oil & Water Layers',
    aim: 'Pour 20 mL Water and 10 mL Cooking Oil.',
    equation: 'Oil + Water → Two Separate Layers',
    reagents: [
      { id: 'H2O', formula: 'Water', name: 'Colored Water', color: '#3B82F6', targetMl: 20 },
      { id: 'OIL', formula: 'Oil', name: 'Cooking Oil', color: '#FBBF24', targetMl: 10 },
    ],
    initialColor: '#3B82F6', balancedColor: '#60A5FA', excessAColor: '#2563EB', excessBColor: '#F59E0B',
    balancedTitle: 'OIL FLOATS ON TOP!', balancedObs: 'Oil is lighter than water and does not mix!',
    excessAObs: 'Thin oil film on water.', excessBObs: 'Thick yellow oil layer floating on top!',
    defaultQuestion: 'Why does cooking oil always float on top of water?',
  },
  {
    id: 't1_p7', tier: 1, title: '7. Turmeric Magic Indicator',
    aim: 'Mix 20 mL Turmeric Water with 10 mL Soap Water.',
    equation: 'Turmeric + Soap (Base) → Reddish-Brown',
    reagents: [
      { id: 'TURM', formula: 'Haldi', name: 'Turmeric Water', color: '#FACC15', targetMl: 20 },
      { id: 'SOAP', formula: 'Soap', name: 'Soap Solution', color: '#E2E8F0', targetMl: 10 },
    ],
    initialColor: '#FACC15', balancedColor: '#DC2626', excessAColor: '#EAB308', excessBColor: '#991B1B',
    balancedTitle: 'MAGIC RED COLOR!', balancedObs: 'Turmeric turned bright red in soap water!',
    excessAObs: 'Still yellow — add more soap water.', excessBObs: 'Very deep dark red solution!',
    defaultQuestion: 'Why does a turmeric stain turn red when washed with soap?',
  },
  {
    id: 't1_p8', tier: 1, title: '8. Plant Water Absorption',
    aim: 'Mix 20 mL Water with 10 mL Red Ink for stem test.',
    equation: 'Colored Water → Travels Up Plant Stem',
    reagents: [
      { id: 'H2O', formula: 'Water', name: 'Fresh Water', color: '#38BDF8', targetMl: 20 },
      { id: 'INK', formula: 'Red Ink', name: 'Red Dye', color: '#EF4444', targetMl: 10 },
    ],
    initialColor: '#38BDF8', balancedColor: '#F87171', excessAColor: '#60A5FA', excessBColor: '#DC2626',
    balancedTitle: 'STEM TRANSPORT!', balancedObs: 'Red water is ready to color white flower petals!',
    excessAObs: 'Very pale pink water.', excessBObs: 'Deep crimson dye!',
    defaultQuestion: 'How does water reach the leaves and flowers of a plant?',
  },
  {
    id: 't1_p9', tier: 1, title: '9. Ice Melting & Water States',
    aim: 'Add 20 mL Ice Water and 20 mL Warm Water.',
    equation: 'Ice (Solid) + Heat → Liquid Water',
    reagents: [
      { id: 'ICE', formula: 'Ice H₂O', name: 'Chilled Water', color: '#BAE6FD', targetMl: 20 },
      { id: 'WARM', formula: 'Warm H₂O', name: 'Warm Water', color: '#F97316', targetMl: 20 },
    ],
    initialColor: '#BAE6FD', balancedColor: '#38BDF8', excessAColor: '#E0F2FE', excessBColor: '#FB923C',
    balancedTitle: 'WARM LIQUID!', balancedObs: 'Ice melted into room-temperature liquid water!',
    excessAObs: 'Still icy cold!', excessBObs: 'Hot steaming water!',
    defaultQuestion: 'What are the three states of water?',
  },
  {
    id: 't1_p10', tier: 1, title: '10. Milk & Vinegar Curdling',
    aim: 'Mix 20 mL Warm Milk with 10 mL Vinegar.',
    equation: 'Milk + Acid → Solid Curds (Paneer)',
    reagents: [
      { id: 'MILK', formula: 'Milk', name: 'Warm Milk', color: '#F8FAFC', targetMl: 20 },
      { id: 'VIN', formula: 'Vinegar', name: 'Vinegar', color: '#FDE68A', targetMl: 10 },
    ],
    initialColor: '#F8FAFC', balancedColor: '#FEF3C7', excessAColor: '#F1F5F9', excessBColor: '#FCD34D',
    precipitateColor: '#FFFFFF',
    balancedTitle: 'CURDS FORMED!', balancedObs: 'Milk proteins clumped into white curds at the bottom!',
    excessAObs: 'Milk has not curdled yet — add more vinegar.', excessBObs: 'Strong vinegar smell with thick curds!',
    defaultQuestion: 'Why does milk curdle when lemon juice or vinegar is added?',
  },

  // ================= TIER 2: GRADES 5–8 (10 PRACTICALS) =================
  {
    id: 't2_p1', tier: 2, title: '1. Acid-Base Neutralization',
    aim: 'Neutralize 20 mL HCl using 20 mL NaOH.',
    equation: 'HCl + NaOH → NaCl + H₂O + Heat',
    reagents: [
      { id: 'HCL', formula: 'HCl', name: 'Hydrochloric Acid', color: '#EF4444', targetMl: 20 },
      { id: 'NAOH', formula: 'NaOH', name: 'Sodium Hydroxide', color: '#8B5CF6', targetMl: 20 },
    ],
    initialColor: '#EF4444', balancedColor: '#14B8A6', excessAColor: '#DC2626', excessBColor: '#7C3AED',
    balancedTitle: 'NEUTRALIZED (pH 7)', balancedObs: 'Exact 1:1 neutralization achieved! Solution turned teal.',
    excessAObs: 'Excess HCl! Solution remains acidic (pH ~2).', excessBObs: 'Excess NaOH! Strongly basic (pH ~12) & hot!',
    defaultQuestion: 'What are the products of an acid-base neutralization reaction?',
  },
  {
    id: 't2_p2', tier: 2, title: '2. China Rose Indicator',
    aim: 'Test 20 mL China Rose extract with 10 mL Lemon Acid.',
    equation: 'China Rose + Acid → Dark Pink (Magenta)',
    reagents: [
      { id: 'ROSE', formula: 'Hibiscus', name: 'China Rose Extract', color: '#F472B6', targetMl: 20 },
      { id: 'ACID', formula: 'Acid', name: 'Citric Acid', color: '#FACC15', targetMl: 10 },
    ],
    initialColor: '#F472B6', balancedColor: '#DB2777', excessAColor: '#EC4899', excessBColor: '#BE185D',
    balancedTitle: 'MAGENTA INDICATOR!', balancedObs: 'China rose indicator turned deep magenta in acid!',
    excessAObs: 'Light pink — add more acid.', excessBObs: 'Very intense dark magenta!',
    defaultQuestion: 'What color does China rose indicator turn in basic solutions?',
  },
  {
    id: 't2_p3', tier: 2, title: '3. Separating Salt & Sand',
    aim: 'Dissolve 20 mL Water into 10 mL Salt-Sand Mix.',
    equation: 'Salt (Soluble) + Sand (Insoluble) → Filtrate',
    reagents: [
      { id: 'MIX', formula: 'Salt+Sand', name: 'Salt-Sand Mix', color: '#D97706', targetMl: 10 },
      { id: 'H2O', formula: 'Water', name: 'Distilled Water', color: '#38BDF8', targetMl: 20 },
    ],
    initialColor: '#D97706', balancedColor: '#7DD3FC', excessAColor: '#B45309', excessBColor: '#0EA5E9',
    precipitateColor: '#D97706',
    balancedTitle: 'READY TO FILTER!', balancedObs: 'Salt dissolved in water; sand settled for filtration!',
    excessAObs: 'Too much sand — add more water.', excessBObs: 'Clear salt solution above settled sand.',
    defaultQuestion: 'Which two methods separate salt, sand, and water?',
  },
  {
    id: 't2_p4', tier: 2, title: '4. Rusting of Iron',
    aim: 'Expose 20 mL Iron Salt to 10 mL Moist Air/Water.',
    equation: '4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O (Rust)',
    reagents: [
      { id: 'FE', formula: 'Fe', name: 'Iron Filings', color: '#64748B', targetMl: 20 },
      { id: 'MOIST', formula: 'H₂O+O₂', name: 'Moist Oxygen', color: '#38BDF8', targetMl: 10 },
    ],
    initialColor: '#64748B', balancedColor: '#B45309', excessAColor: '#475569', excessBColor: '#92400E',
    precipitateColor: '#9A3412',
    balancedTitle: 'RUST FORMED!', balancedObs: 'Reddish-brown iron oxide (rust) formed!',
    excessAObs: 'Dry iron — needs moisture to rust.', excessBObs: 'Heavy rusting in excess moisture!',
    defaultQuestion: 'What two conditions are essential for iron to rust?',
  },
  {
    id: 't2_p5', tier: 2, title: '5. Yeast Fermentation',
    aim: 'Mix 20 mL Sugar Solution with 10 mL Yeast.',
    equation: 'Glucose —[Yeast]→ Alcohol + CO₂↑',
    reagents: [
      { id: 'GLUC', formula: 'Sugar', name: 'Warm Sugar Sol.', color: '#FDE68A', targetMl: 20 },
      { id: 'YEAST', formula: 'Yeast', name: 'Yeast Culture', color: '#D97706', targetMl: 10 },
    ],
    initialColor: '#FDE68A', balancedColor: '#FBBF24', excessAColor: '#FEF3C7', excessBColor: '#B45309',
    balancedTitle: 'CO₂ FERMENTATION!', balancedObs: 'Yeast respired anaerobically, releasing CO₂ bubbles!',
    excessAObs: 'Slow fermentation — add more yeast.', excessBObs: 'Rapid foamy CO₂ overflow!',
    defaultQuestion: 'Why is yeast used in baking bread and cakes?',
  },
  {
    id: 't2_p6', tier: 2, title: '6. Copper-Zinc Displacement',
    aim: 'Add 10 mL Zinc to 20 mL Blue CuSO₄.',
    equation: 'CuSO₄ + Zn → ZnSO₄ + Cu↓',
    reagents: [
      { id: 'CUSO4', formula: 'CuSO₄', name: 'Copper Sulfate', color: '#2563EB', targetMl: 20 },
      { id: 'ZN', formula: 'Zn', name: 'Zinc Granules', color: '#94A3B8', targetMl: 10 },
    ],
    initialColor: '#2563EB', balancedColor: '#CBD5E1', excessAColor: '#3B82F6', excessBColor: '#64748B',
    precipitateColor: '#B45309',
    balancedTitle: 'COPPER DISPLACED!', balancedObs: 'Blue CuSO₄ turned clear as reddish Copper settled!',
    excessAObs: 'Solution still blue — add more Zinc.', excessBObs: 'Excess Zinc settled with Copper.',
    defaultQuestion: 'Why can Zinc displace Copper from Copper Sulfate?',
  },
  {
    id: 't2_p7', tier: 2, title: '7. Conductivity of Liquids',
    aim: 'Test 20 mL Distilled Water with 10 mL Lemon Electrolyte.',
    equation: 'Water + Ions (H⁺) → Conducts Electricity',
    reagents: [
      { id: 'H2O', formula: 'H₂O', name: 'Distilled Water', color: '#BAE6FD', targetMl: 20 },
      { id: 'ELEC', formula: 'H⁺ Ions', name: 'Lemon Electrolyte', color: '#FACC15', targetMl: 10 },
    ],
    initialColor: '#BAE6FD', balancedColor: '#38BDF8', excessAColor: '#E0F2FE', excessBColor: '#FDE047',
    balancedTitle: 'CIRCUIT CONDUCTING!', balancedObs: 'Adding ions made water a good conductor of electricity!',
    excessAObs: 'Distilled water alone is a poor conductor.', excessBObs: 'Strong electrolyte — high current!',
    defaultQuestion: 'Why does distilled water not conduct electricity while tap water does?',
  },
  {
    id: 't2_p8', tier: 2, title: '8. Baking Soda + Vinegar',
    aim: 'React 20 mL Vinegar with 10 mL Baking Soda.',
    equation: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑',
    reagents: [
      { id: 'VIN', formula: 'CH₃COOH', name: 'Vinegar', color: '#F59E0B', targetMl: 20 },
      { id: 'SODA', formula: 'NaHCO₃', name: 'Baking Soda', color: '#F472B6', targetMl: 10 },
    ],
    initialColor: '#F59E0B', balancedColor: '#FBBF24', excessAColor: '#D97706', excessBColor: '#EC4899',
    balancedTitle: 'CO₂ EFFERVESCENCE!', balancedObs: 'Crisp CO₂ gas bubbles without overflowing!',
    excessAObs: 'Mild fizz; extra vinegar remains.', excessBObs: 'Massive foam overflow!',
    defaultQuestion: 'How can you test that the gas evolved is CO₂?',
  },
  {
    id: 't2_p9', tier: 2, title: '9. Limewater CO₂ Test',
    aim: 'Bubble 10 mL CO₂ Gas into 20 mL Limewater.',
    equation: 'Ca(OH)₂ + CO₂ → CaCO₃↓ (Milky) + H₂O',
    reagents: [
      { id: 'LIME', formula: 'Ca(OH)₂', name: 'Limewater', color: '#E2E8F0', targetMl: 20 },
      { id: 'CO2', formula: 'CO₂', name: 'CO₂ Gas', color: '#94A3B8', targetMl: 10 },
    ],
    initialColor: '#E2E8F0', balancedColor: '#FFFFFF', excessAColor: '#CBD5E1', excessBColor: '#F8FAFC',
    precipitateColor: '#FFFFFF',
    balancedTitle: 'TURNED MILKY!', balancedObs: 'Insoluble white CaCO₃ precipitate turned limewater milky!',
    excessAObs: 'Faint milkiness — pass more CO₂.', excessBObs: 'Excess CO₂ clears milkiness into Ca(HCO₃)₂!',
    defaultQuestion: 'Why does limewater turn milky when CO₂ is passed through it?',
  },
  {
    id: 't2_p10', tier: 2, title: '10. Magnesium Ribbon Combustion',
    aim: 'React 20 mL MgO Ash with 10 mL Water + Litmus.',
    equation: 'MgO + H₂O → Mg(OH)₂ (Basic)',
    reagents: [
      { id: 'MGO', formula: 'MgO', name: 'Magnesium Oxide', color: '#E2E8F0', targetMl: 20 },
      { id: 'LIT', formula: 'Red Litmus', name: 'Litmus Water', color: '#EF4444', targetMl: 10 },
    ],
    initialColor: '#E2E8F0', balancedColor: '#2563EB', excessAColor: '#94A3B8', excessBColor: '#1D4ED8',
    balancedTitle: 'BASIC OXIDE (BLUE)!', balancedObs: 'Metal oxide MgO turned red litmus blue!',
    excessAObs: 'Cloudy suspension.', excessBObs: 'Deep royal blue basic solution!',
    defaultQuestion: 'Are metallic oxides generally acidic or basic in nature?',
  },

  // ================= TIER 3: GRADES 9–10 (10 PRACTICALS) =================
  {
    id: 't3_p1', tier: 3, title: '1. pH & Universal Indicator',
    aim: 'Neutralize 20 mL Dil. HCl with 20 mL Dil. NaOH.',
    equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    reagents: [
      { id: 'HCL', formula: 'HCl', name: '0.1M HCl', color: '#EF4444', targetMl: 20 },
      { id: 'NAOH', formula: 'NaOH', name: '0.1M NaOH', color: '#8B5CF6', targetMl: 20 },
    ],
    initialColor: '#EF4444', balancedColor: '#10B981', excessAColor: '#DC2626', excessBColor: '#6D28D9',
    balancedTitle: 'pH 7.0 (GREEN)', balancedObs: 'Universal indicator turned green at pH 7.0!',
    excessAObs: 'pH ~1.5 (Red) — excess H⁺ ions.', excessBObs: 'pH ~12.5 (Violet) — excess OH⁻ ions!',
    defaultQuestion: 'What is the pH of a neutral salt solution like NaCl?',
  },
  {
    id: 't3_p2', tier: 3, title: '2. Double Displacement (BaSO₄)',
    aim: 'Mix 20 mL Na₂SO₄ with 20 mL BaCl₂.',
    equation: 'Na₂SO₄ + BaCl₂ → BaSO₄↓ (White) + 2NaCl',
    reagents: [
      { id: 'NA2SO4', formula: 'Na₂SO₄', name: 'Sodium Sulfate', color: '#BAE6FD', targetMl: 20 },
      { id: 'BACL2', formula: 'BaCl₂', name: 'Barium Chloride', color: '#E2E8F0', targetMl: 20 },
    ],
    initialColor: '#BAE6FD', balancedColor: '#F8FAFC', excessAColor: '#7DD3FC', excessBColor: '#CBD5E1',
    precipitateColor: '#FFFFFF',
    balancedTitle: 'WHITE BaSO₄ PRECIPITATE!', balancedObs: 'Instant white BaSO₄ precipitate formed by ion exchange!',
    excessAObs: 'Partial precipitation — add more BaCl₂.', excessBObs: 'Dense white precipitate settled!',
    defaultQuestion: 'Why is BaCl₂ + Na₂SO₄ called a double displacement reaction?',
  },
  {
    id: 't3_p3', tier: 3, title: '3. Fe + CuSO₄ Displacement',
    aim: 'Immerse 10 mL Iron (Fe) in 20 mL CuSO₄.',
    equation: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)',
    reagents: [
      { id: 'CUSO4', formula: 'CuSO₄', name: 'Copper Sulfate', color: '#2563EB', targetMl: 20 },
      { id: 'FE', formula: 'Fe', name: 'Iron Nails', color: '#64748B', targetMl: 10 },
    ],
    initialColor: '#2563EB', balancedColor: '#10B981', excessAColor: '#3B82F6', excessBColor: '#059669',
    precipitateColor: '#B45309',
    balancedTitle: 'PALE GREEN FeSO₄!', balancedObs: 'Blue CuSO₄ turned pale green FeSO₄ with Copper deposit!',
    excessAObs: 'Still blue — more Iron needed.', excessBObs: 'Deep green FeSO₄ with heavy Copper coating!',
    defaultQuestion: 'Why does the blue color of CuSO₄ change to pale green?',
  },
  {
    id: 't3_p4', tier: 3, title: '4. Quicklime + Water (Exothermic)',
    aim: 'Add 20 mL Water to 10 mL Quicklime (CaO).',
    equation: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat',
    reagents: [
      { id: 'CAO', formula: 'CaO', name: 'Quicklime', color: '#E2E8F0', targetMl: 10 },
      { id: 'H2O', formula: 'H₂O', name: 'Water', color: '#38BDF8', targetMl: 20 },
    ],
    initialColor: '#E2E8F0', balancedColor: '#F8FAFC', excessAColor: '#CBD5E1', excessBColor: '#BAE6FD',
    balancedTitle: 'EXOTHERMIC SLAKED LIME!', balancedObs: 'Vigorous hissing & heat released forming Ca(OH)₂!',
    excessAObs: 'Thick hot paste — add more water.', excessBObs: 'Dilute limewater solution.',
    defaultQuestion: 'Why is the reaction of quicklime with water exothermic?',
  },
  {
    id: 't3_p5', tier: 3, title: '5. Catalytic H₂O₂ Decomposition',
    aim: 'Decompose 20 mL H₂O₂ with 10 mL MnO₂.',
    equation: '2H₂O₂ —[MnO₂]→ 2H₂O + O₂↑',
    reagents: [
      { id: 'H2O2', formula: 'H₂O₂', name: 'Hydrogen Peroxide', color: '#38BDF8', targetMl: 20 },
      { id: 'MNO2', formula: 'MnO₂', name: 'MnO₂ Catalyst', color: '#10B981', targetMl: 10 },
    ],
    initialColor: '#38BDF8', balancedColor: '#0EA5E9', excessAColor: '#0284C7', excessBColor: '#059669',
    balancedTitle: 'STEADY O₂ GAS!', balancedObs: 'MnO₂ catalyzed rapid oxygen evolution!',
    excessAObs: 'Slow decomposition.', excessBObs: 'Violent foaming & steam overflow!',
    defaultQuestion: 'What is the role of MnO₂ in H₂O₂ decomposition?',
  },
  {
    id: 't3_p6', tier: 3, title: '6. Acetic Acid + NaHCO₃',
    aim: 'React 20 mL Ethanoic Acid with 10 mL NaHCO₃.',
    equation: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑',
    reagents: [
      { id: 'CH3COOH', formula: 'CH₃COOH', name: 'Ethanoic Acid', color: '#F59E0B', targetMl: 20 },
      { id: 'NAHCO3', formula: 'NaHCO₃', name: 'Sod. Bicarbonate', color: '#F472B6', targetMl: 10 },
    ],
    initialColor: '#F59E0B', balancedColor: '#FBBF24', excessAColor: '#D97706', excessBColor: '#EC4899',
    balancedTitle: 'CO₂ BRISK EFFERVESCENCE!', balancedObs: 'Brisk CO₂ effervescence confirms carboxylic acid!',
    excessAObs: 'Vinegar odour persists.', excessBObs: 'Rapid CO₂ foam overflow!',
    defaultQuestion: 'How does NaHCO₃ distinguish ethanoic acid from ethanol?',
  },
  {
    id: 't3_p7', tier: 3, title: '7. Zn + HCl Hydrogen Gas',
    aim: 'React 10 mL Zinc with 20 mL Dil. HCl.',
    equation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂↑',
    reagents: [
      { id: 'HCL', formula: 'HCl', name: 'Dilute HCl', color: '#EF4444', targetMl: 20 },
      { id: 'ZN', formula: 'Zn', name: 'Zinc Granules', color: '#94A3B8', targetMl: 10 },
    ],
    initialColor: '#EF4444', balancedColor: '#CBD5E1', excessAColor: '#DC2626', excessBColor: '#64748B',
    balancedTitle: 'H₂ GAS (POP TEST)!', balancedObs: 'Colorless H₂ bubbles evolved — burns with a pop sound!',
    excessAObs: 'Excess acid remains.', excessBObs: 'Rapid H₂ evolution & heat!',
    defaultQuestion: 'How do we test for Hydrogen gas in the laboratory?',
  },
  {
    id: 't3_p8', tier: 3, title: '8. Soap in Soft vs Hard Water',
    aim: 'Mix 20 mL Hard Water (Ca²⁺) with 10 mL Soap.',
    equation: 'Soap + Ca²⁺/Mg²⁺ → Insoluble Scum',
    reagents: [
      { id: 'HARD', formula: 'Ca²⁺ H₂O', name: 'Hard Water', color: '#BAE6FD', targetMl: 20 },
      { id: 'SOAP', formula: 'Soap', name: 'Soap Solution', color: '#FDE68A', targetMl: 10 },
    ],
    initialColor: '#BAE6FD', balancedColor: '#E2E8F0', excessAColor: '#7DD3FC', excessBColor: '#FEF3C7',
    precipitateColor: '#F8FAFC',
    balancedTitle: 'CURDY SCUM FORMED!', balancedObs: 'Hard water ions formed insoluble white scum instead of lather!',
    excessAObs: 'No lather at all.', excessBObs: 'Excess soap finally starts lathering!',
    defaultQuestion: 'Why does soap not form good lather in hard water?',
  },
  {
    id: 't3_p9', tier: 3, title: '9. True Solution vs Colloid',
    aim: 'Disperse 10 mL Starch in 20 mL Boiling Water.',
    equation: 'Starch + Water → Translucent Colloid (Tyndall)',
    reagents: [
      { id: 'H2O', formula: 'H₂O', name: 'Boiling Water', color: '#38BDF8', targetMl: 20 },
      { id: 'STARCH', formula: 'Starch', name: 'Starch Paste', color: '#F8FAFC', targetMl: 10 },
    ],
    initialColor: '#38BDF8', balancedColor: '#CBD5E1', excessAColor: '#7DD3FC', excessBColor: '#E2E8F0',
    balancedTitle: 'COLLOIDAL SOL!', balancedObs: 'Translucent colloid formed — scatters light (Tyndall effect)!',
    excessAObs: 'Very dilute sol.', excessBObs: 'Thick opaque starch gel!',
    defaultQuestion: 'How do you distinguish a true solution from a colloid?',
  },
  {
    id: 't3_p10', tier: 3, title: '10. Esterification (Fruity Smell)',
    aim: 'Heat 20 mL Ethanol with 10 mL Acetic Acid.',
    equation: 'CH₃COOH + C₂H₅OH —[H⁺]→ CH₃COOC₂H₅ + H₂O',
    reagents: [
      { id: 'ETH', formula: 'C₂H₅OH', name: 'Ethanol', color: '#BAE6FD', targetMl: 20 },
      { id: 'ACID', formula: 'CH₃COOH', name: 'Glacial Acetic', color: '#F59E0B', targetMl: 10 },
    ],
    initialColor: '#BAE6FD', balancedColor: '#FDE68A', excessAColor: '#7DD3FC', excessBColor: '#F59E0B',
    balancedTitle: 'SWEET FRUITY ESTER!', balancedObs: 'Sweet-smelling ethyl ethanoate ester formed!',
    excessAObs: 'Needs more acetic acid.', excessBObs: 'Strong vinegar smell masks ester.',
    defaultQuestion: 'What is the characteristic smell of an ester?',
  },
];
