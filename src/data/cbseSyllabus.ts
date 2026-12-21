import { GradeTier } from '@/api/contracts';

export interface WorksheetQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
}

export interface SyllabusChapter {
  chapterNo: number;
  title: string;
  keyConcepts: string[];
  worksheet: WorksheetQuestion[];
}

export interface SubjectSyllabus {
  subject: string;
  chapters: SyllabusChapter[];
}

export const CBSE_SYLLABUS: Record<GradeTier, SubjectSyllabus[]> = {
  1: [
    {
      subject: 'Mathematics',
      chapters: [
        {
          chapterNo: 1,
          title: 'Shapes and Space',
          keyConcepts: ['2D & 3D shapes', 'Inside/Outside', 'Rolling & Sliding'],
          worksheet: [
            { id: 'w1m1', prompt: 'Which shape has 3 sides and 3 corners?', options: ['Square', 'Triangle', 'Circle', 'Rectangle'], answer: 'Triangle' },
            { id: 'w1m2', prompt: 'Which object will roll easily?', options: ['Brick', 'Ball', 'Book', 'Box'], answer: 'Ball' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Numbers & Place Value (1 to 1000)',
          keyConcepts: ['Counting in tens', 'Hundreds, Tens, Ones', 'Comparing numbers'],
          worksheet: [
            { id: 'w1m3', prompt: 'What is the place value of 5 in 352?', options: ['5', '50', '500', '2'], answer: '50' },
            { id: 'w1m4', prompt: 'Which number is greater: 489 or 498?', options: ['489', '498', 'Equal', 'None'], answer: '498' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Halves and Quarters (Fair Share)',
          keyConcepts: ['Half (1/2)', 'Quarter (1/4)', 'Three-quarters (3/4)'],
          worksheet: [
            { id: 'w1m5', prompt: 'If a roti is cut into 2 equal parts, each part is:', options: ['1/4', '1/2', '1/3', '2/2'], answer: '1/2' },
            { id: 'w1m6', prompt: 'How many quarters make 1 whole?', options: ['2', '3', '4', '8'], answer: '4' },
          ],
        },
        {
          chapterNo: 4,
          title: 'Time, Measurement & Patterns',
          keyConcepts: ['Reading clock', 'cm & m', 'Litres & mL', 'Number patterns'],
          worksheet: [
            { id: 'w1m7', prompt: '1 metre is equal to how many centimetres?', options: ['10 cm', '100 cm', '1000 cm', '50 cm'], answer: '100 cm' },
            { id: 'w1m8', prompt: 'Complete the pattern: 5, 10, 15, 20, ___', options: ['22', '24', '25', '30'], answer: '25' },
          ],
        },
      ],
    },
    {
      subject: 'EVS (Science)',
      chapters: [
        {
          chapterNo: 1,
          title: 'Plants & Animals Around Us',
          keyConcepts: ['Parts of a plant', 'Herbivores & Carnivores', 'Habitats'],
          worksheet: [
            { id: 'w1e1', prompt: 'Which part of the plant makes food using sunlight?', options: ['Root', 'Stem', 'Leaf', 'Flower'], answer: 'Leaf' },
            { id: 'w1e2', prompt: 'Which animal lives both on land and in water?', options: ['Lion', 'Frog', 'Eagle', 'Cow'], answer: 'Frog' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Water, Food & Shelter',
          keyConcepts: ['Sources of water', 'Balanced food', 'Types of houses'],
          worksheet: [
            { id: 'w1e3', prompt: 'Which is the purest natural source of water?', options: ['Rainwater', 'Sea water', 'Pond water', 'Drain water'], answer: 'Rainwater' },
            { id: 'w1e4', prompt: 'Fruits and vegetables protect us from diseases. They are:', options: ['Protective food', 'Junk food', 'Fats', 'Sweets'], answer: 'Protective food' },
          ],
        },
      ],
    },
    {
      subject: 'English',
      chapters: [
        {
          chapterNo: 1,
          title: 'Nouns, Verbs & Simple Sentences',
          keyConcepts: ['Naming words', 'Action words', 'Punctuation'],
          worksheet: [
            { id: 'w1en1', prompt: 'Identify the verb in: "The dog runs fast."', options: ['dog', 'runs', 'fast', 'The'], answer: 'runs' },
            { id: 'w1en2', prompt: 'Choose the plural of "Leaf":', options: ['Leafs', 'Leaves', 'Leafes', 'Leavs'], answer: 'Leaves' },
          ],
        },
      ],
    },
  ],
  2: [
    {
      subject: 'Mathematics',
      chapters: [
        {
          chapterNo: 1,
          title: 'Fractions & Decimals',
          keyConcepts: ['Proper/Improper fractions', 'Equivalent fractions', 'Addition of fractions'],
          worksheet: [
            { id: 'w2m1', prompt: 'What is 1/2 + 1/3?', options: ['2/5', '5/6', '3/5', '1/6'], answer: '5/6' },
            { id: 'w2m2', prompt: 'Convert 7/4 into a mixed fraction:', options: ['1 3/4', '1 1/4', '2 1/4', '3 1/4'], answer: '1 3/4' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Ratios, Proportions & Percentages',
          keyConcepts: ['Simplifying ratios', 'Unitary method', 'Percentage conversion'],
          worksheet: [
            { id: 'w2m3', prompt: 'Express 3/4 as a percentage:', options: ['25%', '50%', '75%', '80%'], answer: '75%' },
            { id: 'w2m4', prompt: 'If 5 pens cost ₹50, what is the cost of 8 pens?', options: ['₹60', '₹70', '₹80', '₹90'], answer: '₹80' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Integers & Linear Equations',
          keyConcepts: ['Negative numbers', 'Solving for x', 'Transposition'],
          worksheet: [
            { id: 'w2m5', prompt: 'Solve: 3x - 5 = 16', options: ['5', '6', '7', '8'], answer: '7' },
            { id: 'w2m6', prompt: 'What is (-12) + (-8)?', options: ['-20', '-4', '4', '20'], answer: '-20' },
          ],
        },
      ],
    },
    {
      subject: 'Science',
      chapters: [
        {
          chapterNo: 1,
          title: 'Acids, Bases & Neutralization',
          keyConcepts: ['Litmus & Turmeric indicators', 'pH scale', 'Neutralization'],
          worksheet: [
            { id: 'w2s1', prompt: 'Turmeric turns which color in a basic solution like soap?', options: ['Blue', 'Reddish-brown', 'Green', 'Colorless'], answer: 'Reddish-brown' },
            { id: 'w2s2', prompt: 'Acid + Base gives Salt + ___:', options: ['Oxygen', 'Water', 'Hydrogen', 'Carbon'], answer: 'Water' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Electricity, Magnets & Light',
          keyConcepts: ['Open/Closed circuits', 'Conductors', 'Reflection of light'],
          worksheet: [
            { id: 'w2s3', prompt: 'Which of these is an insulator?', options: ['Copper', 'Iron', 'Rubber', 'Aluminium'], answer: 'Rubber' },
            { id: 'w2s4', prompt: 'A plane mirror always forms a:', options: ['Virtual & erect image', 'Real & inverted image', 'Magnified image', 'No image'], answer: 'Virtual & erect image' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Cell Structure & Microorganisms',
          keyConcepts: ['Plant vs Animal cell', 'Beneficial bacteria', 'Vaccines'],
          worksheet: [
            { id: 'w2s5', prompt: 'Which structure is present in plant cells but absent in animal cells?', options: ['Nucleus', 'Cell wall', 'Cytoplasm', 'Cell membrane'], answer: 'Cell wall' },
            { id: 'w2s6', prompt: 'Which microorganism helps turn milk into curd?', options: ['Lactobacillus', 'Amoeba', 'Virus', 'Yeast'], answer: 'Lactobacillus' },
          ],
        },
      ],
    },
    {
      subject: 'Social Studies',
      chapters: [
        {
          chapterNo: 1,
          title: 'Indian Constitution & Democracy',
          keyConcepts: ['Fundamental Rights', 'Parliament', 'Secularism'],
          worksheet: [
            { id: 'w2ss1', prompt: 'Who is known as the Father of the Indian Constitution?', options: ['Mahatma Gandhi', 'Dr. B.R. Ambedkar', 'Jawaharlal Nehru', 'Sardar Patel'], answer: 'Dr. B.R. Ambedkar' },
            { id: 'w2ss2', prompt: 'How many Fundamental Rights are in the Indian Constitution?', options: ['5', '6', '7', '8'], answer: '6' },
          ],
        },
      ],
    },
  ],
  3: [
    {
      subject: 'Mathematics',
      chapters: [
        {
          chapterNo: 1,
          title: 'Quadratic Equations & Polynomials',
          keyConcepts: ['Zeroes of polynomial', 'Factorization', 'Discriminant'],
          worksheet: [
            { id: 'w3m1', prompt: 'For ax² + bx + c = 0 to have equal roots, discriminant b² - 4ac must be:', options: ['> 0', '< 0', '= 0', '= 1'], answer: '= 0' },
            { id: 'w3m2', prompt: 'Find the zeroes of x² - 9:', options: ['3, -3', '9, -9', '0, 9', '3, 3'], answer: '3, -3' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Trigonometry & Coordinate Geometry',
          keyConcepts: ['sin, cos, tan ratios', 'Distance formula', 'Midpoint formula'],
          worksheet: [
            { id: 'w3m3', prompt: 'What is the value of sin 30° + cos 60°?', options: ['0', '1/2', '1', '√3'], answer: '1' },
            { id: 'w3m4', prompt: 'Distance of point (3, 4) from origin (0, 0) is:', options: ['3', '4', '5', '7'], answer: '5' },
          ],
        },
      ],
    },
    {
      subject: 'Science',
      chapters: [
        {
          chapterNo: 1,
          title: 'Chemical Reactions, Acids & Metals',
          keyConcepts: ['Displacement & Double displacement', 'Reactivity series', 'pH & Salts'],
          worksheet: [
            { id: 'w3s1', prompt: 'Fe + CuSO₄ → FeSO₄ + Cu is an example of:', options: ['Combination', 'Decomposition', 'Displacement', 'Double displacement'], answer: 'Displacement' },
            { id: 'w3s2', prompt: 'Which metal reacts most vigorously with cold water?', options: ['Iron', 'Copper', 'Sodium', 'Silver'], answer: 'Sodium' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Laws of Motion, Electricity & Optics',
          keyConcepts: ['F = ma', 'Ohm’s Law V = IR', 'Focal length & Refraction'],
          worksheet: [
            { id: 'w3s3', prompt: 'According to Ohm’s Law, if V = 12V and R = 4Ω, current I is:', options: ['2 A', '3 A', '4 A', '48 A'], answer: '3 A' },
            { id: 'w3s4', prompt: 'SI unit of Electric Power is:', options: ['Joule', 'Volt', 'Watt', 'Ohm'], answer: 'Watt' },
          ],
        },
      ],
    },
    {
      subject: 'Social Studies',
      chapters: [
        {
          chapterNo: 1,
          title: 'Nationalism in India & Federalism',
          keyConcepts: ['Non-Cooperation Movement', 'Dandi March', 'Three-tier federalism'],
          worksheet: [
            { id: 'w3ss1', prompt: 'In which year did Mahatma Gandhi lead the Dandi Salt March?', options: ['1920', '1930', '1942', '1947'], answer: '1930' },
            { id: 'w3ss2', prompt: 'Which list in the Indian Constitution includes Defence and Foreign Affairs?', options: ['State List', 'Union List', 'Concurrent List', 'Local List'], answer: 'Union List' },
          ],
        },
      ],
    },
  ],
};
