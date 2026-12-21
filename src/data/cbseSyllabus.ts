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
            { id: 'w1m2b', prompt: 'How many corners does a circle have?', options: ['0', '1', '2', '4'], answer: '0' },
            { id: 'w1m2c', prompt: 'A dice is an example of which 3D shape?', options: ['Cone', 'Sphere', 'Cube', 'Cylinder'], answer: 'Cube' },
            { id: 'w1m2d', prompt: 'Which shape has 4 equal sides?', options: ['Triangle', 'Square', 'Circle', 'Oval'], answer: 'Square' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Numbers & Place Value (1 to 1000)',
          keyConcepts: ['Counting in tens', 'Hundreds, Tens, Ones', 'Comparing numbers'],
          worksheet: [
            { id: 'w1m3', prompt: 'What is the place value of 5 in 352?', options: ['5', '50', '500', '2'], answer: '50' },
            { id: 'w1m4', prompt: 'Which number is greater: 489 or 498?', options: ['489', '498', 'Equal', 'None'], answer: '498' },
            { id: 'w1m4b', prompt: 'What comes just before 100?', options: ['98', '99', '101', '90'], answer: '99' },
            { id: 'w1m4c', prompt: '3 hundreds + 4 tens + 6 ones =', options: ['364', '346', '436', '643'], answer: '346' },
            { id: 'w1m4d', prompt: 'Which is the smallest 3-digit number?', options: ['100', '101', '999', '111'], answer: '100' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Halves and Quarters (Fair Share)',
          keyConcepts: ['Half (1/2)', 'Quarter (1/4)', 'Three-quarters (3/4)'],
          worksheet: [
            { id: 'w1m5', prompt: 'If a roti is cut into 2 equal parts, each part is:', options: ['1/4', '1/2', '1/3', '2/2'], answer: '1/2' },
            { id: 'w1m6', prompt: 'How many quarters make 1 whole?', options: ['2', '3', '4', '8'], answer: '4' },
            { id: 'w1m6b', prompt: 'What is half of 12 apples?', options: ['4', '5', '6', '8'], answer: '6' },
            { id: 'w1m6c', prompt: 'If 1/4 of a chocolate is eaten, how much is left?', options: ['1/4', '2/4', '3/4', '4/4'], answer: '3/4' },
            { id: 'w1m6d', prompt: 'Two halves together make:', options: ['1 quarter', '1 whole', '3 quarters', '0'], answer: '1 whole' },
          ],
        },
        {
          chapterNo: 4,
          title: 'Time, Measurement & Patterns',
          keyConcepts: ['Reading clock', 'cm & m', 'Litres & mL', 'Number patterns'],
          worksheet: [
            { id: 'w1m7', prompt: '1 metre is equal to how many centimetres?', options: ['10 cm', '100 cm', '1000 cm', '50 cm'], answer: '100 cm' },
            { id: 'w1m8', prompt: 'Complete the pattern: 5, 10, 15, 20, ___', options: ['22', '24', '25', '30'], answer: '25' },
            { id: 'w1m8b', prompt: 'How many hours are in 1 full day?', options: ['12', '24', '36', '60'], answer: '24' },
            { id: 'w1m8c', prompt: 'Which unit is used to measure milk in a bottle?', options: ['Kilogram', 'Metre', 'Litre', 'Hour'], answer: 'Litre' },
            { id: 'w1m8d', prompt: 'Complete: 100, 90, 80, 70, ___', options: ['50', '60', '65', '75'], answer: '60' },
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
            { id: 'w1e2b', prompt: 'Which part of a plant grows under the soil?', options: ['Leaf', 'Branch', 'Root', 'Fruit'], answer: 'Root' },
            { id: 'w1e2c', prompt: 'A cow eats only plants. It is a:', options: ['Carnivore', 'Herbivore', 'Omnivore', 'Insect'], answer: 'Herbivore' },
            { id: 'w1e2d', prompt: 'Which bird cannot fly?', options: ['Pigeon', 'Crow', 'Ostrich', 'Sparrow'], answer: 'Ostrich' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Water, Food & Shelter',
          keyConcepts: ['Sources of water', 'Balanced food', 'Types of houses'],
          worksheet: [
            { id: 'w1e3', prompt: 'Which is the purest natural source of water?', options: ['Rainwater', 'Sea water', 'Pond water', 'Drain water'], answer: 'Rainwater' },
            { id: 'w1e4', prompt: 'Fruits and vegetables protect us from diseases. They are:', options: ['Protective food', 'Junk food', 'Fats', 'Sweets'], answer: 'Protective food' },
            { id: 'w1e4b', prompt: 'An igloo is a house made of:', options: ['Mud', 'Bricks', 'Snow/Ice', 'Wood'], answer: 'Snow/Ice' },
            { id: 'w1e4c', prompt: 'We should drink ___ water to stay healthy.', options: ['Dirty', 'Clean & boiled', 'Salty', 'Muddy'], answer: 'Clean & boiled' },
            { id: 'w1e4d', prompt: 'Which food gives us quick energy?', options: ['Rice & Chapati', 'Plastic', 'Salt', 'Water'], answer: 'Rice & Chapati' },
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
            { id: 'w1en3', prompt: 'Which word is a noun (naming word)?', options: ['Jump', 'Happy', 'School', 'Slowly'], answer: 'School' },
            { id: 'w1en4', prompt: 'Fill in: "She ___ a red apple."', options: ['eat', 'eats', 'eating', 'eaten'], answer: 'eats' },
            { id: 'w1en5', prompt: 'What is the opposite of "Hot"?', options: ['Warm', 'Cold', 'Sunny', 'Dry'], answer: 'Cold' },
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
            { id: 'w2m1', prompt: 'What is 1/2 + 1/3?', options: ['2/5', '5/6', '1/6', '3/5'], answer: '5/6' },
            { id: 'w2m2', prompt: 'Convert 7/4 into a mixed fraction:', options: ['1 3/4', '1 1/4', '2 1/4', '3 1/4'], answer: '1 3/4' },
            { id: 'w2m2b', prompt: 'Which fraction is equivalent to 2/5?', options: ['4/10', '3/10', '4/15', '6/10'], answer: '4/10' },
            { id: 'w2m2c', prompt: 'What is 0.75 as a fraction in simplest form?', options: ['1/4', '2/3', '3/4', '7/5'], answer: '3/4' },
            { id: 'w2m2d', prompt: 'What is 3/4 - 1/2?', options: ['1/4', '2/2', '1/2', '3/8'], answer: '1/4' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Ratios, Proportions & Percentages',
          keyConcepts: ['Simplifying ratios', 'Unitary method', 'Percentage conversion'],
          worksheet: [
            { id: 'w2m3', prompt: 'Express 3/4 as a percentage:', options: ['25%', '50%', '75%', '80%'], answer: '75%' },
            { id: 'w2m4', prompt: 'If 5 pens cost ₹50, what is the cost of 8 pens?', options: ['₹60', '₹70', '₹80', '₹90'], answer: '₹80' },
            { id: 'w2m4b', prompt: 'Simplify the ratio 20 : 35:', options: ['4 : 7', '5 : 7', '2 : 3', '4 : 5'], answer: '4 : 7' },
            { id: 'w2m4c', prompt: 'What is 20% of 150?', options: ['20', '25', '30', '35'], answer: '30' },
            { id: 'w2m4d', prompt: 'A car travels 120 km in 2 hours. Its speed is:', options: ['40 km/h', '50 km/h', '60 km/h', '80 km/h'], answer: '60 km/h' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Integers & Linear Equations',
          keyConcepts: ['Negative numbers', 'Solving for x', 'Transposition'],
          worksheet: [
            { id: 'w2m5', prompt: 'Solve: 3x - 5 = 16', options: ['5', '6', '7', '8'], answer: '7' },
            { id: 'w2m6', prompt: 'What is (-12) + (-8)?', options: ['-20', '-4', '4', '20'], answer: '-20' },
            { id: 'w2m6b', prompt: 'What is (-9) × 4?', options: ['36', '-36', '-13', '13'], answer: '-36' },
            { id: 'w2m6c', prompt: 'Solve: 2x + 10 = 30', options: ['5', '10', '15', '20'], answer: '10' },
            { id: 'w2m6d', prompt: 'Which integer is greater: -5 or -12?', options: ['-5', '-12', 'Equal', '0'], answer: '-5' },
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
            { id: 'w2s2b', prompt: 'Blue litmus turns ___ in an acidic solution.', options: ['Green', 'Red', 'Yellow', 'Black'], answer: 'Red' },
            { id: 'w2s2c', prompt: 'Which base is used in antacid tablets to treat acidity?', options: ['HCl', 'Milk of Magnesia', 'Vinegar', 'Citric acid'], answer: 'Milk of Magnesia' },
            { id: 'w2s2d', prompt: 'Which acid is present in curd?', options: ['Acetic acid', 'Lactic acid', 'Formic acid', 'Sulfuric acid'], answer: 'Lactic acid' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Electricity, Magnets & Light',
          keyConcepts: ['Open/Closed circuits', 'Conductors', 'Reflection of light'],
          worksheet: [
            { id: 'w2s3', prompt: 'Which of these is an insulator?', options: ['Copper', 'Iron', 'Rubber', 'Aluminium'], answer: 'Rubber' },
            { id: 'w2s4', prompt: 'A plane mirror always forms a:', options: ['Virtual & erect image', 'Real & inverted image', 'Magnified image', 'No image'], answer: 'Virtual & erect image' },
            { id: 'w2s4b', prompt: 'A safety device that melts when excess current flows is:', options: ['Switch', 'Fuse', 'Battery', 'Bulb'], answer: 'Fuse' },
            { id: 'w2s4c', prompt: 'Like poles of two magnets:', options: ['Attract', 'Repel', 'Melt', 'Disappear'], answer: 'Repel' },
            { id: 'w2s4d', prompt: 'White light splits into how many colors in a prism?', options: ['5', '6', '7', '8'], answer: '7' },
          ],
        },
        {
          chapterNo: 3,
          title: 'Cell Structure & Microorganisms',
          keyConcepts: ['Plant vs Animal cell', 'Beneficial bacteria', 'Vaccines'],
          worksheet: [
            { id: 'w2s5', prompt: 'Which structure is present in plant cells but absent in animal cells?', options: ['Nucleus', 'Cell wall', 'Cytoplasm', 'Cell membrane'], answer: 'Cell wall' },
            { id: 'w2s6', prompt: 'Which microorganism helps turn milk into curd?', options: ['Lactobacillus', 'Amoeba', 'Virus', 'Yeast'], answer: 'Lactobacillus' },
            { id: 'w2s6b', prompt: 'Which organelle controls all activities of the cell?', options: ['Vacuole', 'Nucleus', 'Ribosome', 'Cell wall'], answer: 'Nucleus' },
            { id: 'w2s6c', prompt: 'Penicillin (first antibiotic) was discovered by:', options: ['Alexander Fleming', 'Louis Pasteur', 'Edward Jenner', 'Robert Hooke'], answer: 'Alexander Fleming' },
            { id: 'w2s6d', prompt: 'Malaria is caused by a protozoan carried by:', options: ['Housefly', 'Female Anopheles mosquito', 'Cockroach', 'Bee'], answer: 'Female Anopheles mosquito' },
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
            { id: 'w2ss3', prompt: 'When did the Constitution of India come into effect?', options: ['15 Aug 1947', '26 Jan 1950', '2 Oct 1948', '26 Nov 1949'], answer: '26 Jan 1950' },
            { id: 'w2ss4', prompt: 'The Upper House of the Indian Parliament is:', options: ['Lok Sabha', 'Rajya Sabha', 'Vidhan Sabha', 'Supreme Court'], answer: 'Rajya Sabha' },
            { id: 'w2ss5', prompt: 'Which Fundamental Right abolishes untouchability?', options: ['Right to Equality', 'Right to Freedom', 'Right to Education', 'Right to Property'], answer: 'Right to Equality' },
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
            { id: 'w3m2b', prompt: 'Sum of zeroes of 2x² - 8x + 6 = 0 is:', options: ['4', '-4', '3', '6'], answer: '4' },
            { id: 'w3m2c', prompt: 'Product of zeroes of x² - 5x + 6 = 0 is:', options: ['5', '-5', '6', '-6'], answer: '6' },
            { id: 'w3m2d', prompt: 'A quadratic polynomial can have at most how many zeroes?', options: ['1', '2', '3', '4'], answer: '2' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Trigonometry & Coordinate Geometry',
          keyConcepts: ['sin, cos, tan ratios', 'Distance formula', 'Midpoint formula'],
          worksheet: [
            { id: 'w3m3', prompt: 'What is the value of sin 30° + cos 60°?', options: ['0', '1/2', '1', '√3'], answer: '1' },
            { id: 'w3m4', prompt: 'Distance of point (3, 4) from origin (0, 0) is:', options: ['3', '4', '5', '7'], answer: '5' },
            { id: 'w3m4b', prompt: 'What is the value of tan 45°?', options: ['0', '1/√3', '1', '√3'], answer: '1' },
            { id: 'w3m4c', prompt: 'Coordinates of the origin are:', options: ['(1, 1)', '(0, 0)', '(0, 1)', '(1, 0)'], answer: '(0, 0)' },
            { id: 'w3m4d', prompt: 'sec²θ - tan²θ is equal to:', options: ['0', '1', '-1', '2'], answer: '1' },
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
            { id: 'w3s2b', prompt: 'Chemical formula of Plaster of Paris is:', options: ['CaSO₄·2H₂O', 'CaSO₄·½H₂O', 'CaCO₃', 'CaO'], answer: 'CaSO₄·½H₂O' },
            { id: 'w3s2c', prompt: 'Which non-metal is a good conductor of electricity?', options: ['Sulfur', 'Graphite', 'Phosphorus', 'Iodine'], answer: 'Graphite' },
            { id: 'w3s2d', prompt: 'Rancidity of oily food is prevented by adding:', options: ['Acids', 'Antioxidants / Nitrogen', 'Water', 'Sugar'], answer: 'Antioxidants / Nitrogen' },
          ],
        },
        {
          chapterNo: 2,
          title: 'Laws of Motion, Electricity & Optics',
          keyConcepts: ['F = ma', 'Ohm’s Law V = IR', 'Focal length & Refraction'],
          worksheet: [
            { id: 'w3s3', prompt: 'According to Ohm’s Law, if V = 12V and R = 4Ω, current I is:', options: ['2 A', '3 A', '4 A', '48 A'], answer: '3 A' },
            { id: 'w3s4', prompt: 'SI unit of Electric Power is:', options: ['Joule', 'Volt', 'Watt', 'Ohm'], answer: 'Watt' },
            { id: 'w3s4b', prompt: '1 kWh is equal to how many Joules?', options: ['3.6 × 10⁶ J', '3.6 × 10³ J', '1000 J', '60 J'], answer: '3.6 × 10⁶ J' },
            { id: 'w3s4c', prompt: 'A convex lens of focal length +25 cm has power:', options: ['+2 D', '+4 D', '-4 D', '+0.25 D'], answer: '+4 D' },
            { id: 'w3s4d', prompt: 'Rate of change of momentum is directly proportional to:', options: ['Velocity', 'Applied Force', 'Mass', 'Distance'], answer: 'Applied Force' },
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
            { id: 'w3ss3', prompt: 'The Jallianwala Bagh incident took place in:', options: ['Delhi', 'Amritsar', 'Lahore', 'Lucknow'], answer: 'Amritsar' },
            { id: 'w3ss4', prompt: 'Which amendment introduced Panchayati Raj in India?', options: ['42nd', '73rd', '86th', '91st'], answer: '73rd' },
            { id: 'w3ss5', prompt: 'Who founded the Swaraj Party in 1923?', options: ['C.R. Das & Motilal Nehru', 'Bhagat Singh', 'Sardar Patel', 'Tilak'], answer: 'C.R. Das & Motilal Nehru' },
          ],
        },
      ],
    },
  ],
};
