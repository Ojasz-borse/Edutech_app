import { GradeTier } from '@/api/contracts';

export type SyllabusSubject = 'ALL' | 'Mathematics' | 'Science' | 'English' | 'Social Studies';

export interface SyllabusQuestion {
  id: string;
  tier: GradeTier;
  subject: Exclude<SyllabusSubject, 'ALL'>;
  chapter: string;
  prompt: string;
  options: string[];
  correct_answer: string;
}

const RAW_BANK: SyllabusQuestion[] = [
  // ================= TIER 1: GRADES 1–4 =================
  // Mathematics (12)
  { id: 't1_m1', tier: 1, subject: 'Mathematics', chapter: 'Shapes & Space', prompt: 'How many corners does a rectangle have?', options: ['2', '3', '4', '6'], correct_answer: '4' },
  { id: 't1_m2', tier: 1, subject: 'Mathematics', chapter: 'Place Value', prompt: 'What is the place value of 7 in 472?', options: ['7', '70', '700', '2'], correct_answer: '70' },
  { id: 't1_m3', tier: 1, subject: 'Mathematics', chapter: 'Addition', prompt: 'What is 45 + 38?', options: ['73', '83', '85', '93'], correct_answer: '83' },
  { id: 't1_m4', tier: 1, subject: 'Mathematics', chapter: 'Subtraction', prompt: 'What is 92 - 47?', options: ['45', '55', '43', '35'], correct_answer: '45' },
  { id: 't1_m5', tier: 1, subject: 'Mathematics', chapter: 'Multiplication', prompt: 'What is 8 × 9?', options: ['64', '72', '81', '63'], correct_answer: '72' },
  { id: 't1_m6', tier: 1, subject: 'Mathematics', chapter: 'Division', prompt: 'If 24 chocolates are shared equally among 6 kids, each gets:', options: ['3', '4', '5', '6'], correct_answer: '4' },
  { id: 't1_m7', tier: 1, subject: 'Mathematics', chapter: 'Fractions', prompt: 'If a pizza has 8 slices and you eat 3, what fraction is left?', options: ['3/8', '5/8', '4/8', '1/8'], correct_answer: '5/8' },
  { id: 't1_m8', tier: 1, subject: 'Mathematics', chapter: 'Time', prompt: 'How many minutes are in 2 hours?', options: ['60', '90', '120', '180'], correct_answer: '120' },
  { id: 't1_m9', tier: 1, subject: 'Mathematics', chapter: 'Measurement', prompt: '1 kilogram is equal to how many grams?', options: ['100 g', '500 g', '1000 g', '10 g'], correct_answer: '1000 g' },
  { id: 't1_m10', tier: 1, subject: 'Mathematics', chapter: 'Money', prompt: 'How many 50-paise coins make ₹2?', options: ['2', '4', '5', '8'], correct_answer: '4' },
  { id: 't1_m11', tier: 1, subject: 'Mathematics', chapter: 'Patterns', prompt: 'Next number in 12, 16, 20, 24, ___:', options: ['26', '28', '30', '32'], correct_answer: '28' },
  { id: 't1_m12', tier: 1, subject: 'Mathematics', chapter: 'Geometry', prompt: 'Which 3D shape looks like a dice?', options: ['Sphere', 'Cone', 'Cube', 'Cylinder'], correct_answer: 'Cube' },

  // Science / EVS (10)
  { id: 't1_s1', tier: 1, subject: 'Science', chapter: 'Plants', prompt: 'Which part of the plant absorbs water from the soil?', options: ['Leaf', 'Stem', 'Root', 'Flower'], correct_answer: 'Root' },
  { id: 't1_s2', tier: 1, subject: 'Science', chapter: 'Animals', prompt: 'Which animal is an omnivore (eats both plants and meat)?', options: ['Cow', 'Bear', 'Lion', 'Deer'], correct_answer: 'Bear' },
  { id: 't1_s3', tier: 1, subject: 'Science', chapter: 'Water', prompt: 'Water turning into water vapour on heating is called:', options: ['Freezing', 'Evaporation', 'Melting', 'Condensation'], correct_answer: 'Evaporation' },
  { id: 't1_s4', tier: 1, subject: 'Science', chapter: 'Solar System', prompt: 'Which planet is closest to the Sun?', options: ['Venus', 'Earth', 'Mercury', 'Mars'], correct_answer: 'Mercury' },
  { id: 't1_s5', tier: 1, subject: 'Science', chapter: 'Human Body', prompt: 'Which organ pumps blood to all parts of our body?', options: ['Lungs', 'Brain', 'Heart', 'Stomach'], correct_answer: 'Heart' },
  { id: 't1_s6', tier: 1, subject: 'Science', chapter: 'Magnets', prompt: 'Which material is attracted by a magnet?', options: ['Wood', 'Plastic', 'Iron', 'Glass'], correct_answer: 'Iron' },
  { id: 't1_s7', tier: 1, subject: 'Science', chapter: 'Food', prompt: 'Milk, eggs, and pulses are rich in:', options: ['Proteins', 'Only Sugar', 'Plastic', 'Salt'], correct_answer: 'Proteins' },
  { id: 't1_s8', tier: 1, subject: 'Science', chapter: 'Light', prompt: 'A shadow is formed when an object blocks:', options: ['Sound', 'Light', 'Air', 'Water'], correct_answer: 'Light' },
  { id: 't1_s9', tier: 1, subject: 'Science', chapter: 'Air', prompt: 'Which gas do humans breathe in to stay alive?', options: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Helium'], correct_answer: 'Oxygen' },
  { id: 't1_s10', tier: 1, subject: 'Science', chapter: 'Habitats', prompt: 'A cactus grows well in which habitat?', options: ['Desert', 'Ocean', 'Snow', 'Pond'], correct_answer: 'Desert' },

  // English (7)
  { id: 't1_e1', tier: 1, subject: 'English', chapter: 'Nouns', prompt: 'Which word is a proper noun?', options: ['city', 'Delhi', 'river', 'boy'], correct_answer: 'Delhi' },
  { id: 't1_e2', tier: 1, subject: 'English', chapter: 'Opposites', prompt: 'What is the opposite of "Brave"?', options: ['Strong', 'Coward', 'Happy', 'Kind'], correct_answer: 'Coward' },
  { id: 't1_e3', tier: 1, subject: 'English', chapter: 'Plurals', prompt: 'What is the plural of "Child"?', options: ['Childs', 'Children', 'Childrens', 'Childes'], correct_answer: 'Children' },
  { id: 't1_e4', tier: 1, subject: 'English', chapter: 'Adjectives', prompt: 'Find the adjective: "She wore a bright red dress."', options: ['She', 'wore', 'bright', 'dress'], correct_answer: 'bright' },
  { id: 't1_e5', tier: 1, subject: 'English', chapter: 'Articles', prompt: 'Fill in: "I saw ___ elephant at the zoo."', options: ['a', 'an', 'the', 'none'], correct_answer: 'an' },
  { id: 't1_e6', tier: 1, subject: 'English', chapter: 'Verbs', prompt: 'Past tense of "Go" is:', options: ['Goes', 'Gone', 'Went', 'Going'], correct_answer: 'Went' },
  { id: 't1_e7', tier: 1, subject: 'English', chapter: 'Pronouns', prompt: 'Replace "Rohan" with a pronoun: "Rohan is my friend."', options: ['She', 'He', 'It', 'They'], correct_answer: 'He' },

  // Social Studies (6)
  { id: 't1_ss1', tier: 1, subject: 'Social Studies', chapter: 'India', prompt: 'What is the capital of India?', options: ['Mumbai', 'New Delhi', 'Kolkata', 'Chennai'], correct_answer: 'New Delhi' },
  { id: 't1_ss2', tier: 1, subject: 'Social Studies', chapter: 'Festivals', prompt: 'Which festival is known as the Festival of Lights?', options: ['Holi', 'Diwali', 'Eid', 'Pongal'], correct_answer: 'Diwali' },
  { id: 't1_ss3', tier: 1, subject: 'Social Studies', chapter: 'Directions', prompt: 'The Sun rises in which direction?', options: ['West', 'North', 'East', 'South'], correct_answer: 'East' },
  { id: 't1_ss4', tier: 1, subject: 'Social Studies', chapter: 'National Symbols', prompt: 'Which is the national bird of India?', options: ['Sparrow', 'Peacock', 'Eagle', 'Parrot'], correct_answer: 'Peacock' },
  { id: 't1_ss5', tier: 1, subject: 'Social Studies', chapter: 'Transport', prompt: 'Which vehicle runs on tracks?', options: ['Bus', 'Train', 'Ship', 'Aeroplane'], correct_answer: 'Train' },
  { id: 't1_ss6', tier: 1, subject: 'Social Studies', chapter: 'Community', prompt: 'Who stitches our clothes?', options: ['Carpenter', 'Tailor', 'Plumber', 'Cobbler'], correct_answer: 'Tailor' },

  // ================= TIER 2: GRADES 5–8 =================
  // Mathematics (12)
  { id: 't2_m1', tier: 2, subject: 'Mathematics', chapter: 'Fractions', prompt: 'What is 2/3 + 1/6?', options: ['3/9', '5/6', '1/2', '3/6'], correct_answer: '5/6' },
  { id: 't2_m2', tier: 2, subject: 'Mathematics', chapter: 'Decimals', prompt: 'What is 0.25 × 40?', options: ['1', '10', '100', '2.5'], correct_answer: '10' },
  { id: 't2_m3', tier: 2, subject: 'Mathematics', chapter: 'Ratios', prompt: 'Simplify the ratio 18 : 24:', options: ['2 : 3', '3 : 4', '4 : 5', '6 : 8'], correct_answer: '3 : 4' },
  { id: 't2_m4', tier: 2, subject: 'Mathematics', chapter: 'Percentages', prompt: 'What is 15% of 300?', options: ['30', '45', '50', '60'], correct_answer: '45' },
  { id: 't2_m5', tier: 2, subject: 'Mathematics', chapter: 'Integers', prompt: 'What is (-6) × (-7)?', options: ['-42', '42', '-13', '13'], correct_answer: '42' },
  { id: 't2_m6', tier: 2, subject: 'Mathematics', chapter: 'Algebra', prompt: 'If 4x + 3 = 27, find x:', options: ['4', '5', '6', '7'], correct_answer: '6' },
  { id: 't2_m7', tier: 2, subject: 'Mathematics', chapter: 'Triangles', prompt: 'Two angles of a triangle are 50° and 60°. Find the third:', options: ['60°', '70°', '80°', '90°'], correct_answer: '70°' },
  { id: 't2_m8', tier: 2, subject: 'Mathematics', chapter: 'Area & Perimeter', prompt: 'Area of a rectangle with length 12 cm and breadth 5 cm is:', options: ['17 cm²', '34 cm²', '60 cm²', '120 cm²'], correct_answer: '60 cm²' },
  { id: 't2_m9', tier: 2, subject: 'Mathematics', chapter: 'Exponents', prompt: 'What is the value of 2⁵?', options: ['10', '16', '32', '64'], correct_answer: '32' },
  { id: 't2_m10', tier: 2, subject: 'Mathematics', chapter: 'Square Roots', prompt: 'What is √144?', options: ['11', '12', '13', '14'], correct_answer: '12' },
  { id: 't2_m11', tier: 2, subject: 'Mathematics', chapter: 'Profit & Loss', prompt: 'CP = ₹200, SP = ₹250. Profit percentage is:', options: ['20%', '25%', '30%', '50%'], correct_answer: '25%' },
  { id: 't2_m12', tier: 2, subject: 'Mathematics', chapter: 'Data Handling', prompt: 'Find the mean of 4, 8, 12, 16:', options: ['8', '10', '12', '14'], correct_answer: '10' },

  // Science (12)
  { id: 't2_s1', tier: 2, subject: 'Science', chapter: 'Acids & Bases', prompt: 'Which acid is found in lemon juice?', options: ['Hydrochloric acid', 'Citric acid', 'Sulfuric acid', 'Nitric acid'], correct_answer: 'Citric acid' },
  { id: 't2_s2', tier: 2, subject: 'Science', chapter: 'Heat', prompt: 'Heat travels from the Sun to Earth by:', options: ['Conduction', 'Convection', 'Radiation', 'Evaporation'], correct_answer: 'Radiation' },
  { id: 't2_s3', tier: 2, subject: 'Science', chapter: 'Electricity', prompt: 'Which metal is commonly used for electric wires?', options: ['Iron', 'Copper', 'Lead', 'Zinc'], correct_answer: 'Copper' },
  { id: 't2_s4', tier: 2, subject: 'Science', chapter: 'Cell', prompt: 'Who discovered the cell in 1665?', options: ['Newton', 'Robert Hooke', 'Darwin', 'Einstein'], correct_answer: 'Robert Hooke' },
  { id: 't2_s5', tier: 2, subject: 'Science', chapter: 'Microorganisms', prompt: 'Yeast is used in baking bread because it produces:', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correct_answer: 'Carbon dioxide' },
  { id: 't2_s6', tier: 2, subject: 'Science', chapter: 'Force & Pressure', prompt: 'The SI unit of Force is:', options: ['Joule', 'Pascal', 'Newton', 'Watt'], correct_answer: 'Newton' },
  { id: 't2_s7', tier: 2, subject: 'Science', chapter: 'Sound', prompt: 'Sound cannot travel through:', options: ['Solids', 'Liquids', 'Gases', 'Vacuum'], correct_answer: 'Vacuum' },
  { id: 't2_s8', tier: 2, subject: 'Science', chapter: 'Light', prompt: 'Angle of incidence is always equal to:', options: ['90°', 'Angle of reflection', '0°', '180°'], correct_answer: 'Angle of reflection' },
  { id: 't2_s9', tier: 2, subject: 'Science', chapter: 'Combustion', prompt: 'Which gas is essential for combustion (burning)?', options: ['Nitrogen', 'Oxygen', 'Argon', 'Neon'], correct_answer: 'Oxygen' },
  { id: 't2_s10', tier: 2, subject: 'Science', chapter: 'Respiration', prompt: 'In plants, exchange of gases takes place through:', options: ['Roots', 'Stomata', 'Flowers', 'Seeds'], correct_answer: 'Stomata' },
  { id: 't2_s11', tier: 2, subject: 'Science', chapter: 'Friction', prompt: 'Ball bearings are used in machines to:', options: ['Increase friction', 'Reduce friction', 'Stop motion', 'Add weight'], correct_answer: 'Reduce friction' },
  { id: 't2_s12', tier: 2, subject: 'Science', chapter: 'Coal & Petroleum', prompt: 'Which of these is a renewable source of energy?', options: ['Coal', 'Petroleum', 'Solar energy', 'Natural gas'], correct_answer: 'Solar energy' },

  // English (6)
  { id: 't2_e1', tier: 2, subject: 'English', chapter: 'Tenses', prompt: 'Choose the correct tense: "She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], correct_answer: 'goes' },
  { id: 't2_e2', tier: 2, subject: 'English', chapter: 'Synonyms', prompt: 'Synonym of "Enormous" is:', options: ['Tiny', 'Huge', 'Weak', 'Fast'], correct_answer: 'Huge' },
  { id: 't2_e3', tier: 2, subject: 'English', chapter: 'Prepositions', prompt: 'Fill in: "The cat jumped ___ the wall."', options: ['in', 'over', 'between', 'under'], correct_answer: 'over' },
  { id: 't2_e4', tier: 2, subject: 'English', chapter: 'Active/Passive', prompt: 'Passive voice of "Ram wrote a letter":', options: ['A letter was written by Ram', 'A letter is written by Ram', 'Ram writes a letter', 'A letter wrote Ram'], correct_answer: 'A letter was written by Ram' },
  { id: 't2_e5', tier: 2, subject: 'English', chapter: 'Adverbs', prompt: 'Find the adverb: "He solved the puzzle easily."', options: ['He', 'solved', 'puzzle', 'easily'], correct_answer: 'easily' },
  { id: 't2_e6', tier: 2, subject: 'English', chapter: 'Idioms', prompt: '"A piece of cake" means:', options: ['Very difficult', 'Very easy', 'Delicious', 'Expensive'], correct_answer: 'Very easy' },

  // Social Studies (6)
  { id: 't2_ss1', tier: 2, subject: 'Social Studies', chapter: 'History', prompt: 'The Revolt of 1857 first broke out at:', options: ['Delhi', 'Meerut', 'Kanpur', 'Jhansi'], correct_answer: 'Meerut' },
  { id: 't2_ss2', tier: 2, subject: 'Social Studies', chapter: 'Geography', prompt: 'Which is the longest river in India?', options: ['Yamuna', 'Ganga', 'Godavari', 'Narmada'], correct_answer: 'Ganga' },
  { id: 't2_ss3', tier: 2, subject: 'Social Studies', chapter: 'Civics', prompt: 'Who is the head of the State Government in India?', options: ['Prime Minister', 'Chief Minister', 'Governor', 'Mayor'], correct_answer: 'Chief Minister' },
  { id: 't2_ss4', tier: 2, subject: 'Social Studies', chapter: 'Geography', prompt: 'Which layer of the Earth is the outermost solid layer?', options: ['Core', 'Mantle', 'Crust', 'Magma'], correct_answer: 'Crust' },
  { id: 't2_ss5', tier: 2, subject: 'Social Studies', chapter: 'History', prompt: 'Who built the Red Fort in Delhi?', options: ['Akbar', 'Shah Jahan', 'Babur', 'Aurangzeb'], correct_answer: 'Shah Jahan' },
  { id: 't2_ss6', tier: 2, subject: 'Social Studies', chapter: 'Civics', prompt: 'Minimum age to vote in India is:', options: ['16 years', '18 years', '21 years', '25 years'], correct_answer: '18 years' },

  // ================= TIER 3: GRADES 9–10 =================
  // Mathematics (12)
  { id: 't3_m1', tier: 3, subject: 'Mathematics', chapter: 'Real Numbers', prompt: 'HCF of 24 and 36 is:', options: ['6', '8', '12', '72'], correct_answer: '12' },
  { id: 't3_m2', tier: 3, subject: 'Mathematics', chapter: 'Polynomials', prompt: 'Degree of the polynomial 4x³ - 2x² + 7x - 1 is:', options: ['1', '2', '3', '4'], correct_answer: '3' },
  { id: 't3_m3', tier: 3, subject: 'Mathematics', chapter: 'Quadratic Equations', prompt: 'Roots of x² - 7x + 12 = 0 are:', options: ['2, 6', '3, 4', '-3, -4', '1, 12'], correct_answer: '3, 4' },
  { id: 't3_m4', tier: 3, subject: 'Mathematics', chapter: 'Arithmetic Progressions', prompt: '10th term of AP: 2, 5, 8, 11, ... is:', options: ['26', '29', '32', '35'], correct_answer: '29' },
  { id: 't3_m5', tier: 3, subject: 'Mathematics', chapter: 'Trigonometry', prompt: 'Value of sin²45° + cos²45° is:', options: ['0', '1/2', '1', '2'], correct_answer: '1' },
  { id: 't3_m6', tier: 3, subject: 'Mathematics', chapter: 'Trigonometry', prompt: 'If tan θ = 1, then θ equals:', options: ['30°', '45°', '60°', '90°'], correct_answer: '45°' },
  { id: 't3_m7', tier: 3, subject: 'Mathematics', chapter: 'Coordinate Geometry', prompt: 'Midpoint of (2, 4) and (6, 8) is:', options: ['(3, 5)', '(4, 6)', '(8, 12)', '(2, 2)'], correct_answer: '(4, 6)' },
  { id: 't3_m8', tier: 3, subject: 'Mathematics', chapter: 'Circles', prompt: 'A tangent to a circle intersects it in how many points?', options: ['0', '1', '2', 'Infinite'], correct_answer: '1' },
  { id: 't3_m9', tier: 3, subject: 'Mathematics', chapter: 'Probability', prompt: 'Probability of getting a head when tossing a fair coin is:', options: ['0', '1/4', '1/2', '1'], correct_answer: '1/2' },
  { id: 't3_m10', tier: 3, subject: 'Mathematics', chapter: 'Mensuration', prompt: 'Volume of a sphere of radius r is:', options: ['4πr²', '(4/3)πr³', '(2/3)πr³', 'πr²h'], correct_answer: '(4/3)πr³' },
  { id: 't3_m11', tier: 3, subject: 'Mathematics', chapter: 'Triangles', prompt: 'In a right triangle, a² + b² = c² is:', options: ['Euclid’s Lemma', 'Pythagoras Theorem', 'Heron’s Formula', 'Thales Theorem'], correct_answer: 'Pythagoras Theorem' },
  { id: 't3_m12', tier: 3, subject: 'Mathematics', chapter: 'Statistics', prompt: 'The most frequently occurring observation in data is called:', options: ['Mean', 'Median', 'Mode', 'Range'], correct_answer: 'Mode' },

  // Science (12)
  { id: 't3_s1', tier: 3, subject: 'Science', chapter: 'Laws of Motion', prompt: 'A 5 kg mass accelerates at 4 m/s². Net force is:', options: ['9 N', '1.25 N', '20 N', '40 N'], correct_answer: '20 N' },
  { id: 't3_s2', tier: 3, subject: 'Science', chapter: 'Electricity', prompt: 'SI unit of Electrical Resistance is:', options: ['Ampere', 'Volt', 'Ohm', 'Watt'], correct_answer: 'Ohm' },
  { id: 't3_s3', tier: 3, subject: 'Science', chapter: 'Chemical Reactions', prompt: 'CaO + H₂O → Ca(OH)₂ is a:', options: ['Decomposition reaction', 'Combination reaction', 'Displacement reaction', 'Redox only'], correct_answer: 'Combination reaction' },
  { id: 't3_s4', tier: 3, subject: 'Science', chapter: 'Carbon Compounds', prompt: 'General formula of Alkanes is:', options: ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙHₙ'], correct_answer: 'CₙH₂ₙ₊₂' },
  { id: 't3_s5', tier: 3, subject: 'Science', chapter: 'Life Processes', prompt: 'Which blood vessel carries oxygenated blood from lungs to heart?', options: ['Aorta', 'Pulmonary vein', 'Pulmonary artery', 'Vena cava'], correct_answer: 'Pulmonary vein' },
  { id: 't3_s6', tier: 3, subject: 'Science', chapter: 'Optics', prompt: 'Power of a lens of focal length +0.5 m is:', options: ['+0.5 D', '+2 D', '-2 D', '+5 D'], correct_answer: '+2 D' },
  { id: 't3_s7', tier: 3, subject: 'Science', chapter: 'Gravitation', prompt: 'Value of acceleration due to gravity (g) on Earth is:', options: ['6.67 m/s²', '9.8 m/s²', '1.6 m/s²', '12.4 m/s²'], correct_answer: '9.8 m/s²' },
  { id: 't3_s8', tier: 3, subject: 'Science', chapter: 'Atoms & Molecules', prompt: 'Avogadro’s number is approximately:', options: ['6.022 × 10²³', '3.14 × 10⁸', '9.8 × 10²', '1.6 × 10⁻¹⁹'], correct_answer: '6.022 × 10²³' },
  { id: 't3_s9', tier: 3, subject: 'Science', chapter: 'Tissues', prompt: 'Which plant tissue transports water from roots to leaves?', options: ['Phloem', 'Xylem', 'Parenchyma', 'Collenchyma'], correct_answer: 'Xylem' },
  { id: 't3_s10', tier: 3, subject: 'Science', chapter: 'Heredity', prompt: 'Who is known as the Father of Genetics?', options: ['Charles Darwin', 'Gregor Mendel', 'Louis Pasteur', 'Watson'], correct_answer: 'Gregor Mendel' },
  { id: 't3_s11', tier: 3, subject: 'Science', chapter: 'Metals & Non-Metals', prompt: 'Which metal is liquid at room temperature?', options: ['Sodium', 'Mercury', 'Iron', 'Aluminium'], correct_answer: 'Mercury' },
  { id: 't3_s12', tier: 3, subject: 'Science', chapter: 'Work & Energy', prompt: 'Kinetic energy of a body of mass m and velocity v is:', options: ['mv', 'mgh', '½mv²', 'ma'], correct_answer: '½mv²' },

  // English (6)
  { id: 't3_e1', tier: 3, subject: 'English', chapter: 'Grammar', prompt: 'Identify the figure of speech: "The wind whispered through the trees."', options: ['Simile', 'Metaphor', 'Personification', 'Alliteration'], correct_answer: 'Personification' },
  { id: 't3_e2', tier: 3, subject: 'English', chapter: 'Modals', prompt: 'Choose the correct modal: "You ___ wear a seatbelt while driving."', options: ['might', 'must', 'could', 'would'], correct_answer: 'must' },
  { id: 't3_e3', tier: 3, subject: 'English', chapter: 'Literature', prompt: 'Who wrote "The Road Not Taken"?', options: ['William Wordsworth', 'Robert Frost', 'John Keats', 'W.B. Yeats'], correct_answer: 'Robert Frost' },
  { id: 't3_e4', tier: 3, subject: 'English', chapter: 'Reported Speech', prompt: 'He said, "I am busy." -> He said that he ___ busy.', options: ['is', 'was', 'were', 'will be'], correct_answer: 'was' },
  { id: 't3_e5', tier: 3, subject: 'English', chapter: 'Determiners', prompt: '"___ knowledge is a dangerous thing."', options: ['A little', 'Few', 'Many', 'Several'], correct_answer: 'A little' },
  { id: 't3_e6', tier: 3, subject: 'English', chapter: 'Vocabulary', prompt: 'Antonym of "Optimistic" is:', options: ['Hopeful', 'Pessimistic', 'Cheerful', 'Confident'], correct_answer: 'Pessimistic' },

  // Social Studies (6)
  { id: 't3_ss1', tier: 3, subject: 'Social Studies', chapter: 'History', prompt: 'The French Revolution began in which year?', options: ['1776', '1789', '1815', '1917'], correct_answer: '1789' },
  { id: 't3_ss2', tier: 3, subject: 'Social Studies', chapter: 'Geography', prompt: 'Black soil in India is ideal for growing:', options: ['Wheat', 'Cotton', 'Tea', 'Jute'], correct_answer: 'Cotton' },
  { id: 't3_ss3', tier: 3, subject: 'Social Studies', chapter: 'Political Science', prompt: 'Which country has a two-party system?', options: ['India', 'USA', 'China', 'France'], correct_answer: 'USA' },
  { id: 't3_ss4', tier: 3, subject: 'Social Studies', chapter: 'Economics', prompt: 'Which sector is also called the Service Sector?', options: ['Primary', 'Secondary', 'Tertiary', 'Quaternary'], correct_answer: 'Tertiary' },
  { id: 't3_ss5', tier: 3, subject: 'Social Studies', chapter: 'History', prompt: 'Who wrote "Hind Swaraj"?', options: ['B.G. Tilak', 'Mahatma Gandhi', 'Subhas Chandra Bose', 'Nehru'], correct_answer: 'Mahatma Gandhi' },
  { id: 't3_ss6', tier: 3, subject: 'Social Studies', chapter: 'Economics', prompt: 'In India, who issues currency notes?', options: ['SBI', 'RBI', 'Finance Ministry', 'SEBI'], correct_answer: 'RBI' },
];

export const CBSE_QUESTION_BANK = RAW_BANK;

export function shuffleQuestions<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Returns a shuffled, non-repeating deck of questions for the given tier & subject.
 */
export function getSyllabusDeck(tier: GradeTier, subject: SyllabusSubject): SyllabusQuestion[] {
  const bySubject =
    subject === 'ALL' ? RAW_BANK : RAW_BANK.filter((q) => q.subject === subject);
  const tierFirst = bySubject.filter((q) => q.tier === tier);
  const others = bySubject.filter((q) => q.tier !== tier);
  return [...shuffleQuestions(tierFirst), ...shuffleQuestions(others)];
}
