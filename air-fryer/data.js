// All the app's content: allergens, recipes, batch cooking plans and air fryer basics.
// Every recipe lists the allergen codes it contains in `tags`. The app also scans each
// recipe's words for allergen keywords as a second check.
// Temperatures are in °C. The app shows °F next to them.
// Step timers: { t: 'what to do', min: minutes, temp: °C }.

window.AF = {};

AF.groups = {
  greens:  { icon: '🥬', name: 'Leafy greens' },
  veg:     { icon: '🥕', name: 'Vegetables' },
  berries: { icon: '🫐', name: 'Berries' },
  nuts:    { icon: '🌰', name: 'Nuts' },
  oil:     { icon: '🫒', name: 'Olive oil' },
  grains:  { icon: '🌾', name: 'Whole grains' },
  fish:    { icon: '🐟', name: 'Fish' },
  beans:   { icon: '🫘', name: 'Beans & lentils' },
  poultry: { icon: '🍗', name: 'Chicken & turkey' }
};

AF.allergens = [
  { id: 'peanut',    name: 'Peanuts',   words: ['peanut', 'peanut butter', 'satay', 'groundnut'] },
  { id: 'treenut',   name: 'Tree nuts', words: ['nut', 'almond', 'walnut', 'pecan', 'cashew', 'pistachio', 'hazelnut', 'macadamia', 'brazil nut', 'pine nut', 'almond meal'] },
  { id: 'shellfish', name: 'Shellfish', words: ['prawn', 'shrimp', 'crab', 'lobster', 'mussel', 'scallop', 'oyster', 'calamari', 'squid'] },
  { id: 'fish',      name: 'Fish',      words: ['fish', 'salmon', 'tuna', 'sardine', 'cod', 'mackerel', 'trout', 'barramundi', 'snapper', 'flathead', 'basa', 'hoki'] },
  { id: 'egg',       name: 'Eggs',      words: ['egg', 'mayo', 'mayonnaise'] },
  { id: 'dairy',     name: 'Dairy',     words: ['milk', 'yogurt', 'yoghurt', 'cheese', 'parmesan', 'feta', 'butter', 'cream', 'tzatziki'], except: ['coconut milk', 'almond milk', 'oat milk', 'soy milk'] },
  { id: 'gluten',    name: 'Gluten',    words: ['wheat', 'wholemeal', 'bread', 'breadcrumb', 'panko', 'toast', 'pasta', 'spaghetti', 'barley', 'rye', 'oats', 'oat', 'couscous', 'wrap', 'pita', 'cracker', 'soy sauce', 'flour'] },
  { id: 'soy',       name: 'Soy',       words: ['soy', 'soya', 'tofu', 'edamame', 'miso', 'tamari'] },
  { id: 'sesame',    name: 'Sesame',    words: ['sesame', 'tahini', 'hummus'] },
  { id: 'mustard',   name: 'Mustard',   words: ['mustard', 'dijon'] },
  { id: 'celery',    name: 'Celery',    words: ['celery', 'celeriac'] },
  { id: 'mushroom',  name: 'Mushrooms', words: ['mushroom'] }
];

AF.cats = [['all', 'All'], ['breakfast', 'Breakfast'], ['mains', 'Mains'], ['sides', 'Sides'], ['snacks', 'Snacks'], ['batch', 'Batch cook']];

AF.recipes = [
  // ---------- Breakfast ----------
  { id: 'egg-muffins', name: 'Spinach and capsicum egg muffins', cat: 'breakfast', mins: 20, makes: 'Makes 6 muffins (3 breakfasts)', batch: true,
    keeps: { fridge: 4, freezer: 2 }, drawer: 'Both drawers, 3 cups in each', tags: ['egg', 'dairy'], mind: ['greens', 'veg'],
    ingredients: ['6 eggs', '¼ cup milk', '1 cup baby spinach, chopped', '½ red capsicum, finely diced', '2 spring onions, sliced', 'Salt and pepper', 'Olive oil spray', '6 silicone muffin cups'],
    steps: [
      { t: 'Spray the silicone muffin cups with a little olive oil.' },
      { t: 'Divide the spinach, capsicum and spring onion between the cups.' },
      { t: 'Whisk the eggs, milk, salt and pepper in a jug, then pour into the cups until each is three-quarters full.' },
      { t: 'Put 3 cups in each drawer and air fry until set in the middle. Use the Copy button so both drawers get the same settings.', min: 14, temp: 160 },
      { t: 'Check one: the middle should be firm, not runny. If not, give them 2 more minutes.' },
      { t: 'Let them cool for 5 minutes, then pop them out of the cups.' }
    ],
    serve: 'Have 2 with a slice of wholegrain toast. Reheat from the fridge at 160°C for 4 minutes.',
    why: 'Leafy greens are one of the MIND diet\'s most important foods. Eggs add protein to keep you full until lunch.' },

  { id: 'baked-oats', name: 'Blueberry baked oats', cat: 'breakfast', mins: 20, makes: 'Makes 2 breakfasts', batch: true,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Big drawer, in a small oven-safe dish', tags: ['gluten', 'dairy', 'egg'], mind: ['grains', 'berries'],
    ingredients: ['1 cup rolled oats', '1 cup milk', '1 egg', '1 ripe banana, mashed', '½ tsp cinnamon', '½ tsp baking powder', '¾ cup blueberries, fresh or frozen'],
    steps: [
      { t: 'Mash the banana in a bowl. Stir in the egg, milk, oats, cinnamon and baking powder.' },
      { t: 'Fold in the blueberries and pour into a small oven-safe dish that fits in the big drawer.' },
      { t: 'Air fry until golden on top and set in the middle.', min: 15, temp: 170 },
      { t: 'Let it sit for 5 minutes. Eat half now and keep half in the fridge for another day.' }
    ],
    serve: 'Add a spoon of plain yogurt on top. Eat it cold or warm it in the microwave for 1 minute.',
    why: 'Blueberries are rich in flavonoids, which help protect brain cells. Oats are a whole grain that keeps you full.' },

  { id: 'tomato-toast', name: 'Mushrooms and tomatoes on toast', cat: 'breakfast', mins: 12, makes: 'Serves 1', batch: false,
    keeps: { fridge: 0, freezer: 0 }, drawer: 'Big drawer', tags: ['mushroom', 'gluten'], mind: ['veg', 'greens', 'grains', 'oil'],
    ingredients: ['4 mushrooms, thickly sliced', '6 cherry tomatoes, halved', '1 tsp olive oil', 'Pinch of dried oregano', 'Salt and pepper', '1 handful baby spinach', '1 slice wholegrain bread'],
    steps: [
      { t: 'Toss the mushrooms and tomatoes with the olive oil, oregano, salt and pepper.' },
      { t: 'Spread them in the big drawer and air fry. Shake the drawer halfway.', min: 8, temp: 180 },
      { t: 'While they cook, toast the bread.' },
      { t: 'Put the spinach on the toast and pile the hot mushrooms and tomatoes on top. The heat wilts the spinach.' }
    ],
    serve: 'Add a poached or boiled egg to make it more filling.',
    why: 'Cooking tomatoes with olive oil helps your body take in their goodness.' },

  { id: 'baked-apple', name: 'Cinnamon baked apple with yogurt', cat: 'breakfast', mins: 15, makes: 'Serves 1', batch: false,
    keeps: { fridge: 2, freezer: 0 }, drawer: 'Small drawer', tags: ['dairy', 'treenut'], mind: ['nuts'],
    ingredients: ['1 apple', '½ tsp cinnamon', '¾ cup plain Greek yogurt', '1 tbsp chopped walnuts', 'A few raspberries or blueberries'],
    steps: [
      { t: 'Cut the apple in half and scoop out the core with a teaspoon.' },
      { t: 'Sprinkle the cut sides with cinnamon and put them cut side up in the small drawer.' },
      { t: 'Air fry until soft when poked with a knife.', min: 12, temp: 180 },
      { t: 'Serve warm with yogurt, walnuts and berries on top.' }
    ],
    serve: 'It\'s also a good dessert after dinner.',
    why: 'Walnuts are the nut highest in plant omega-3 fats, which the brain needs.' },

  // ---------- Mains ----------
  { id: 'lemon-salmon', name: 'Lemon pepper salmon with green beans', cat: 'mains', mins: 15, makes: 'Serves 2 (or 1 tonight, 1 tomorrow)', batch: false,
    keeps: { fridge: 2, freezer: 0 }, drawer: 'Salmon in the big drawer, beans in the small one', tags: ['fish'], mind: ['fish', 'veg', 'oil'],
    ingredients: ['2 salmon fillets', '1 lemon', '2 tsp olive oil', 'Cracked black pepper and salt', '200 g green beans, ends trimmed', '1 clove garlic, crushed'],
    steps: [
      { t: 'Rub the salmon with 1 tsp olive oil, the zest of half the lemon, pepper and salt.' },
      { t: 'Toss the beans with the rest of the oil and the garlic.' },
      { t: 'Salmon in the big drawer at 200°C for 9 minutes. Beans in the small drawer at 190°C for 7 minutes. Press the sync button so they finish together.', min: 9, temp: 200 },
      { t: 'The salmon is done when it flakes easily with a fork. Squeeze lemon juice over everything.' }
    ],
    serve: 'Add a microwave pouch of brown rice or quinoa.',
    why: 'Salmon is full of omega-3 fats, which are part of the structure of brain cells. MIND asks for fish at least once a week.' },

  { id: 'herb-chicken', name: 'Garlic and herb chicken thighs', cat: 'mains', mins: 25, makes: 'Makes 4 meals', batch: true,
    keeps: { fridge: 4, freezer: 3 }, drawer: 'Both drawers, single layer', tags: [], mind: ['poultry', 'oil'],
    ingredients: ['1 kg skinless chicken thigh fillets', '2 tbsp olive oil', '3 cloves garlic, crushed', '2 tsp dried mixed herbs', '1 tsp smoked paprika', 'Juice of 1 lemon', 'Salt and pepper'],
    steps: [
      { t: 'Put everything except the chicken in a big bowl and stir. Add the chicken and turn it to coat.' },
      { t: 'Lay the chicken flat in both drawers, not overlapping. Use the Copy button so both drawers match.' },
      { t: 'Air fry, turning the pieces over halfway.', min: 18, temp: 200 },
      { t: 'Cut the thickest piece open. It should be white all the way through with clear juices. If you have a meat thermometer, it should read 75°C.' },
      { t: 'Eat some now. Let the rest cool, slice it, and pack it into 3 containers for the fridge or freezer.' }
    ],
    serve: 'Monday with roast veg, Tuesday in a wholemeal wrap with salad, Wednesday on a big salad, Thursday with brown rice and broccoli.',
    why: 'MIND counts chicken as a good protein, twice a week or more. Thighs stay juicy when reheated.' },

  { id: 'chicken-broccoli', name: 'Chicken, broccoli and capsicum bites', cat: 'mains', mins: 20, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Big drawer', tags: ['soy', 'gluten'], mind: ['poultry', 'veg', 'oil'],
    ingredients: ['2 chicken breasts, cut into bite-size pieces', '1 head broccoli, cut into small florets', '1 red capsicum, cut into chunks', '1 tbsp olive oil', '1 tbsp salt-reduced soy sauce', '1 tsp garlic powder'],
    steps: [
      { t: 'Toss everything together in a bowl.' },
      { t: 'Spread it out in the big drawer.' },
      { t: 'Air fry, shaking the drawer halfway.', min: 14, temp: 190 },
      { t: 'Check a piece of chicken is white all the way through. If not, give it 2 to 3 more minutes.' }
    ],
    serve: 'Serve with a microwave pouch of brown rice.',
    why: 'One drawer, a whole meal: protein and two kinds of vegetable together.' },

  { id: 'crumbed-fish', name: 'Crispy crumbed fish with lemon', cat: 'mains', mins: 15, makes: 'Serves 2', batch: false,
    keeps: { fridge: 1, freezer: 0 }, drawer: 'Big drawer', tags: ['fish', 'egg', 'gluten'], mind: ['fish', 'grains'],
    ingredients: ['2 white fish fillets (flathead, basa or hoki)', '1 egg', '½ cup wholemeal breadcrumbs or panko', '1 tsp lemon zest', '1 tbsp chopped parsley', 'Salt and pepper', 'Olive oil spray', 'Lemon wedges'],
    steps: [
      { t: 'Beat the egg in a shallow bowl. Mix the breadcrumbs, lemon zest, parsley, salt and pepper on a plate.' },
      { t: 'Dip each fillet in egg, then press it into the crumbs on both sides.' },
      { t: 'Spray the drawer and the fish with a little olive oil. Lay the fish in the big drawer.' },
      { t: 'Air fry until golden. No need to turn.', min: 10, temp: 200 },
      { t: 'The fish is done when it flakes with a fork. Serve with lemon.' }
    ],
    serve: 'Make it a meal with sweet potato wedges in the small drawer and a side salad.',
    why: 'Air frying gives you the crunch of fish and chips without deep frying, which MIND says to limit.' },

  { id: 'turkey-meatballs', name: 'Turkey and spinach meatballs', cat: 'mains', mins: 25, makes: 'Makes about 20 (4 meals)', batch: true,
    keeps: { fridge: 3, freezer: 3 }, drawer: 'Both drawers, single layer', tags: ['egg', 'gluten'], mind: ['poultry', 'greens'],
    ingredients: ['500 g turkey or chicken mince', '1 cup baby spinach, finely chopped', '1 egg', '⅓ cup wholemeal breadcrumbs', '2 cloves garlic, crushed', '1 tsp dried oregano', 'Salt and pepper', 'Olive oil spray'],
    steps: [
      { t: 'Mix everything in a bowl with your hands.' },
      { t: 'Roll into balls about the size of a golf ball. Wet hands stop it sticking.' },
      { t: 'Spray the drawers and lay the meatballs in one layer across both. Use the Copy button.' },
      { t: 'Air fry, shaking halfway.', min: 12, temp: 190 },
      { t: 'Cut one open. It should be cooked through with no pink.' },
      { t: 'Cool the rest and freeze 5 to a bag, so you can grab one meal at a time.' }
    ],
    serve: 'Warm a jar of tomato pasta sauce, add 5 meatballs and serve on wholemeal spaghetti with a side salad.',
    why: 'Turkey is a lean protein that counts toward the MIND poultry goal, and the spinach hides in there nicely.' },

  { id: 'chickpea-bowl', name: 'Crispy chickpea and sweet potato bowl', cat: 'mains', mins: 25, makes: 'Serves 2', batch: true,
    keeps: { fridge: 4, freezer: 0 }, drawer: 'Sweet potato in the big drawer, chickpeas in the small one', tags: ['dairy'], mind: ['beans', 'veg', 'greens', 'oil'],
    ingredients: ['1 medium sweet potato, cut into 2 cm cubes', '1 tin (400 g) chickpeas, drained and patted dry', '1 tbsp olive oil', '1 tsp ground cumin', '1 tsp smoked paprika', '2 handfuls baby spinach', '¼ cup plain yogurt mixed with lemon juice'],
    steps: [
      { t: 'Toss the sweet potato with half the oil and half the spices. Do the same with the chickpeas.' },
      { t: 'Sweet potato in the big drawer at 200°C for 20 minutes. Chickpeas in the small drawer at 200°C for 15 minutes. Press sync so they finish together. Shake both halfway.', min: 20, temp: 200 },
      { t: 'Put spinach in two bowls, top with the hot sweet potato and chickpeas, and drizzle with the lemony yogurt.' }
    ],
    serve: 'Keep the second bowl in the fridge for tomorrow\'s lunch, with the yogurt in a separate little container.',
    why: 'Beans and chickpeas are a MIND star: fibre and B vitamins that feed healthy gut bacteria. Aim for 4 serves a week.' },

  { id: 'stuffed-capsicum', name: 'Rice and bean stuffed capsicums', cat: 'mains', mins: 20, makes: 'Serves 2', batch: true,
    keeps: { fridge: 3, freezer: 2 }, drawer: 'Big drawer', tags: [], mind: ['beans', 'grains', 'veg'],
    ingredients: ['2 large capsicums', '1 pouch (250 g) microwave brown rice', '1 tin (400 g) black beans, drained', '1 cup tomato passata', '1 tsp ground cumin', '1 tsp smoked paprika', 'Handful of fresh coriander or parsley'],
    steps: [
      { t: 'Cut the capsicums in half from top to bottom and pull out the seeds.' },
      { t: 'Heat the rice in the microwave as the packet says. Mix it in a bowl with the beans, passata and spices.' },
      { t: 'Fill the capsicum halves and stand them in the big drawer.' },
      { t: 'Air fry until the capsicum is soft and the filling is hot.', min: 15, temp: 180 },
      { t: 'Sprinkle with the herbs.' }
    ],
    serve: 'Two halves make a meal. Add a dollop of plain yogurt if you like.',
    why: 'Brown rice and beans together give you a whole grain and a bean serve in one easy dish.' },

  { id: 'salmon-patties', name: 'Salmon and potato patties', cat: 'mains', mins: 25, makes: 'Makes 8 patties (4 meals)', batch: true,
    keeps: { fridge: 3, freezer: 3 }, drawer: 'Both drawers', tags: ['fish', 'egg', 'gluten'], mind: ['fish'],
    ingredients: ['2 tins (210 g each) red or pink salmon, drained', '2 medium potatoes, peeled and diced', '1 egg', '3 spring onions, sliced', '2 tbsp chopped parsley', '½ cup wholemeal breadcrumbs', 'Zest of 1 lemon', 'Olive oil spray'],
    steps: [
      { t: 'Microwave the diced potato in a covered bowl with a splash of water for 6 to 8 minutes until soft. Drain and mash.' },
      { t: 'Mix in the salmon (soft bones and all, they\'re good calcium), egg, spring onion, parsley, lemon zest and half the breadcrumbs.' },
      { t: 'Shape into 8 patties and press both sides into the rest of the crumbs.' },
      { t: 'Spray and lay 4 in each drawer. Use the Copy button. Turn them over halfway.', min: 12, temp: 200 },
      { t: 'Eat 2 now. Cool the rest and freeze 2 to a bag with baking paper between them.' }
    ],
    serve: 'Serve with a big green salad or the roast broccoli. Reheat from frozen at 180°C for 10 minutes.',
    why: 'Tinned salmon is cheap, keeps in the pantry, and gives you the same brain-friendly omega-3s as fresh.' },

  { id: 'paprika-drumsticks', name: 'Smoky paprika drumsticks with corn', cat: 'mains', mins: 30, makes: 'Serves 2 to 3', batch: true,
    keeps: { fridge: 3, freezer: 3 }, drawer: 'Chicken in the big drawer, corn in the small one', tags: [], mind: ['poultry', 'veg', 'oil'],
    ingredients: ['6 chicken drumsticks', '1 tbsp olive oil', '2 tsp smoked paprika', '1 tsp garlic powder', '½ tsp salt', '2 corn cobs, cut in half'],
    steps: [
      { t: 'Rub the drumsticks with the oil, paprika, garlic powder and salt.' },
      { t: 'Drumsticks in the big drawer at 200°C for 24 minutes. Corn in the small drawer at 200°C for 12 minutes. Press sync so both finish together. Turn the chicken halfway.', min: 24, temp: 200 },
      { t: 'Check the chicken near the bone: juices should run clear, or a meat thermometer should read 75°C.' }
    ],
    serve: 'Add a side salad or roast veg. Leftover drumsticks are good cold for lunch.',
    why: 'Drumsticks are cheap and hard to overcook. Corn counts as a vegetable.' },

  { id: 'lentil-burgers', name: 'Lentil and walnut burgers', cat: 'mains', mins: 25, makes: 'Makes 6 patties (3 meals)', batch: true,
    keeps: { fridge: 4, freezer: 3 }, drawer: 'Both drawers', tags: ['egg', 'gluten', 'treenut'], mind: ['beans', 'nuts', 'grains', 'veg'],
    ingredients: ['1 tin (400 g) brown lentils, drained and rinsed', '½ cup rolled oats', '⅓ cup walnuts, finely chopped', '1 carrot, grated', '1 egg', '1 tsp ground cumin', '1 clove garlic, crushed', 'Olive oil spray'],
    steps: [
      { t: 'Mash the lentils roughly with a fork. Mix in everything else.' },
      { t: 'Shape into 6 patties. If they feel too wet, add a little more oats.' },
      { t: 'Spray and lay 3 in each drawer. Use the Copy button. Turn halfway.', min: 12, temp: 190 },
      { t: 'Eat 2 now and freeze the rest with baking paper between them.' }
    ],
    serve: 'Serve in a wholemeal roll with lettuce and tomato, or with salad.',
    why: 'Lentils, walnuts and oats together hit three MIND food groups in one patty.' },

  { id: 'garlic-prawns', name: 'Garlic prawns with broccolini', cat: 'mains', mins: 12, makes: 'Serves 2', batch: false,
    keeps: { fridge: 1, freezer: 0 }, drawer: 'Prawns in the big drawer, broccolini in the small one', tags: ['shellfish'], mind: ['fish', 'veg', 'oil'],
    ingredients: ['300 g raw peeled prawns', '1 bunch broccolini', '1½ tbsp olive oil', '3 cloves garlic, crushed', 'Pinch of chilli flakes (optional)', '1 lemon', 'Chopped parsley'],
    steps: [
      { t: 'Toss the prawns with 1 tbsp oil, the garlic, chilli and a pinch of salt. Toss the broccolini with the rest of the oil.' },
      { t: 'Prawns in the big drawer at 200°C for 6 minutes. Broccolini in the small drawer at 200°C for 6 minutes. Use the Copy button.', min: 6, temp: 200 },
      { t: 'Prawns are done when they\'ve curled and turned pink all over. Squeeze over lemon and add parsley.' }
    ],
    serve: 'Serve with brown rice or wholemeal pasta tossed in a little olive oil.',
    why: 'Prawns count toward the MIND fish and seafood goal and cook in minutes.' },

  { id: 'chicken-wraps', name: 'Greek chicken wraps', cat: 'mains', mins: 20, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Big drawer', tags: ['gluten', 'dairy'], mind: ['poultry', 'greens', 'veg', 'grains', 'oil'],
    ingredients: ['400 g chicken tenderloins', '1 tbsp olive oil', '1 tsp dried oregano', 'Juice of ½ lemon', '2 wholemeal wraps', '2 handfuls lettuce or rocket', '1 tomato and ½ cucumber, sliced', '3 tbsp tzatziki or plain Greek yogurt'],
    steps: [
      { t: 'Toss the chicken with the oil, oregano, lemon juice and a pinch of salt.' },
      { t: 'Lay it in the big drawer and air fry, turning halfway.', min: 11, temp: 200 },
      { t: 'Check the thickest piece is white all the way through.' },
      { t: 'Warm the wraps for 1 minute in the drawer if you like. Fill with lettuce, tomato, cucumber, chicken and tzatziki.' }
    ],
    serve: 'Keep leftover chicken in the fridge for a wrap tomorrow.',
    why: 'Salad in a wrap is an easy way to get leafy greens in every day.' },

  { id: 'loaded-sweet-potato', name: 'Loaded sweet potato with beans', cat: 'mains', mins: 40, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Big drawer', tags: ['dairy'], mind: ['beans', 'veg', 'greens'],
    ingredients: ['2 medium sweet potatoes', '1 tin (400 g) four bean mix, drained', '1 cup tomato salsa or passata', '1 tsp ground cumin', '2 handfuls baby spinach', '2 tbsp plain yogurt', 'Spring onion, sliced'],
    steps: [
      { t: 'Scrub the sweet potatoes and prick them all over with a fork.' },
      { t: 'Put them in the big drawer and air fry until soft right through.', min: 35, temp: 200 },
      { t: 'While they cook, warm the beans, salsa and cumin in a pot or the microwave. Stir in the spinach until it wilts.' },
      { t: 'Split the sweet potatoes open, spoon the beans in, and top with yogurt and spring onion.' }
    ],
    serve: 'It\'s a full meal on its own.',
    why: 'Sweet potatoes cook beautifully in an air fryer, and beans make it filling.' },

  { id: 'med-barramundi', name: 'Barramundi with tomatoes and olives', cat: 'mains', mins: 15, makes: 'Serves 2', batch: false,
    keeps: { fridge: 1, freezer: 0 }, drawer: 'Big drawer, in a small oven-safe dish', tags: ['fish'], mind: ['fish', 'veg', 'oil'],
    ingredients: ['2 barramundi fillets', '1 punnet cherry tomatoes, halved', '1 zucchini, sliced into rounds', '10 olives', '1 tbsp olive oil', '1 tsp dried oregano', 'Salt and pepper', '1 lemon'],
    steps: [
      { t: 'Toss the tomatoes, zucchini, olives, oil and oregano in a small oven-safe dish that fits the big drawer.' },
      { t: 'Air fry the vegetables on their own first.', min: 5, temp: 190 },
      { t: 'Season the fish and lay it on top of the vegetables. Air fry again.', min: 9, temp: 190 },
      { t: 'The fish is done when it flakes with a fork. Squeeze over lemon.' }
    ],
    serve: 'Add crusty wholegrain bread to soak up the juices.',
    why: 'Fish, tomatoes, olive oil and olives: this is the Mediterranean heart of the MIND diet.' },

  // ---------- Sides ----------
  { id: 'lemon-broccoli', name: 'Crispy lemon broccoli with almonds', cat: 'sides', mins: 12, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Small drawer', tags: ['treenut'], mind: ['veg', 'nuts', 'oil'],
    ingredients: ['1 head broccoli, cut into florets', '1 tbsp olive oil', '1 clove garlic, crushed', 'Salt and pepper', '1 tbsp flaked almonds', 'Squeeze of lemon'],
    steps: [
      { t: 'Toss the broccoli with the oil, garlic, salt and pepper.' },
      { t: 'Air fry, shaking halfway.', min: 8, temp: 190 },
      { t: 'Add the almonds and cook a little longer. Watch closely, as nuts burn quickly.', min: 2, temp: 190 },
      { t: 'Squeeze over lemon and serve.' }
    ],
    serve: 'Goes with any fish or chicken.',
    why: 'Air-fried broccoli gets crispy edges, which even broccoli doubters tend to like.' },

  { id: 'wedges', name: 'Sweet potato wedges', cat: 'sides', mins: 25, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Small drawer', tags: [], mind: ['veg', 'oil'],
    ingredients: ['1 large sweet potato, cut into wedges (skin on)', '1 tbsp olive oil', '½ tsp smoked paprika', '½ tsp garlic powder', 'Salt'],
    steps: [
      { t: 'Toss the wedges with the oil and spices.' },
      { t: 'Spread them out in the drawer. Don\'t pile them up or they go soft.' },
      { t: 'Air fry, shaking halfway, until golden at the edges.', min: 20, temp: 200 }
    ],
    serve: 'A healthier swap for hot chips with fish or chicken.',
    why: 'You get the crunch of chips without deep frying.' },

  { id: 'roast-veg', name: 'Big batch roast vegetables', cat: 'sides', mins: 25, makes: 'Makes 4 serves', batch: true,
    keeps: { fridge: 4, freezer: 0 }, drawer: 'Both drawers', tags: [], mind: ['veg', 'oil'],
    ingredients: ['500 g pumpkin, cut into 3 cm chunks', '2 zucchini, cut into thick rounds', '1 red capsicum, cut into chunks', '1 red onion, cut into wedges', '2 tbsp olive oil', '1 tsp dried rosemary or mixed herbs', 'Salt and pepper'],
    steps: [
      { t: 'Toss all the vegetables with the oil, herbs, salt and pepper.' },
      { t: 'Split them between both drawers. Use the Copy button so they match.' },
      { t: 'Air fry, shaking both drawers halfway.', min: 18, temp: 190 },
      { t: 'Cool and pack into containers. They\'re great hot, cold in a salad, or stirred through pasta.' }
    ],
    serve: 'Have them with the garlic chicken, or toss with rocket and chickpeas for lunch.',
    why: 'MIND asks for vegetables every day. A ready box in the fridge makes that easy.' },

  { id: 'brussels', name: 'Balsamic Brussels sprouts', cat: 'sides', mins: 18, makes: 'Serves 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Small drawer', tags: [], mind: ['veg', 'oil'],
    ingredients: ['300 g Brussels sprouts, trimmed and halved', '1 tbsp olive oil', 'Salt and pepper', '1 tsp balsamic vinegar'],
    steps: [
      { t: 'Toss the sprouts with the oil, salt and pepper.' },
      { t: 'Air fry, shaking halfway, until browned and tender.', min: 14, temp: 190 },
      { t: 'Drizzle with balsamic vinegar and serve.' }
    ],
    serve: 'Lovely with chicken or salmon.',
    why: 'Air frying makes sprouts sweet and nutty instead of bitter.' },

  { id: 'kale-chips', name: 'Kale chips', cat: 'sides', mins: 10, makes: 'Serves 2 as a snack', batch: false,
    keeps: { fridge: 0, freezer: 0 }, drawer: 'Big drawer', tags: [], mind: ['greens', 'oil'],
    ingredients: ['1 bunch kale', '2 tsp olive oil', 'Pinch of salt', 'Pinch of smoked paprika (optional)'],
    steps: [
      { t: 'Strip the kale leaves off the stalks and tear into chip-size pieces. Dry them well.' },
      { t: 'Rub the oil, salt and paprika into the leaves with your hands.' },
      { t: 'Air fry at a low heat, shaking halfway. Kale is light, so don\'t overfill the drawer.', min: 7, temp: 150 },
      { t: 'They crisp up more as they cool. Eat them the same day.' }
    ],
    serve: 'A crunchy snack instead of potato chips.',
    why: 'A whole bunch of leafy greens in a bowl of chips.' },

  // ---------- Snacks ----------
  { id: 'roast-chickpeas', name: 'Crunchy roasted chickpeas', cat: 'snacks', mins: 20, makes: 'Makes 4 snacks', batch: true,
    keeps: { fridge: 0, freezer: 0, jar: 5 }, drawer: 'Small drawer', tags: [], mind: ['beans', 'oil'],
    ingredients: ['1 tin (400 g) chickpeas, drained', '1 tbsp olive oil', '1 tsp smoked paprika', '½ tsp garlic powder', '½ tsp salt'],
    steps: [
      { t: 'Pat the chickpeas very dry with a tea towel. Pull off any loose skins.' },
      { t: 'Toss with the oil and spices.' },
      { t: 'Air fry, shaking every 5 minutes, until crunchy.', min: 15, temp: 200 },
      { t: 'Let them cool completely, then keep in a jar on the bench.' }
    ],
    serve: 'A handful when you feel like something salty and crunchy.',
    why: 'A bean serve you can grab instead of chips or biscuits.' },

  { id: 'spiced-nuts', name: 'Warm spiced nuts', cat: 'snacks', mins: 10, makes: 'Makes 6 handfuls', batch: true,
    keeps: { fridge: 0, freezer: 0, jar: 14 }, drawer: 'Small drawer', tags: ['treenut'], mind: ['nuts', 'oil'],
    ingredients: ['1 cup walnuts', '1 cup raw almonds', '1 tsp olive oil', '½ tsp cinnamon', 'Pinch of salt'],
    steps: [
      { t: 'Toss the nuts with the oil, cinnamon and salt.' },
      { t: 'Air fry at a low heat, shaking halfway. Stay nearby: nuts go from golden to burnt quickly.', min: 6, temp: 160 },
      { t: 'Cool completely, then store in a jar.' }
    ],
    serve: 'One small handful (about 30 g) is one MIND serve. Aim for 5 a week.',
    why: 'Nuts give you vitamin E and healthy fats that help protect the brain.' },

  { id: 'berry-crumble', name: 'Berry crumble cups', cat: 'snacks', mins: 15, makes: 'Makes 2', batch: false,
    keeps: { fridge: 3, freezer: 0 }, drawer: 'Small drawer, in 2 ramekins', tags: ['gluten', 'treenut'], mind: ['berries', 'grains', 'nuts', 'oil'],
    ingredients: ['1½ cups frozen mixed berries', '¼ cup rolled oats', '2 tbsp almond meal', '1 tbsp olive oil', '½ tsp cinnamon', 'Sweetener to taste (optional)'],
    steps: [
      { t: 'Divide the berries between 2 small oven-safe ramekins.' },
      { t: 'Rub the oats, almond meal, oil, cinnamon and sweetener together with your fingers and sprinkle on top.' },
      { t: 'Air fry until the top is golden and the berries are bubbling.', min: 12, temp: 180 },
      { t: 'Let them cool for a few minutes. They\'re very hot.' }
    ],
    serve: 'A warm dessert. Add a spoon of plain yogurt.',
    why: 'Satisfies a sweet tooth with berries instead of cake or biscuits.' },

  { id: 'pita-chips', name: 'Wholemeal pita chips with hummus', cat: 'snacks', mins: 8, makes: 'Serves 2', batch: false,
    keeps: { fridge: 0, freezer: 0, jar: 3 }, drawer: 'Big drawer', tags: ['gluten', 'sesame'], mind: ['grains', 'beans', 'oil'],
    ingredients: ['2 wholemeal pita breads', '1 tbsp olive oil', 'Pinch of salt and dried oregano', '½ cup hummus', 'Carrot and cucumber sticks'],
    steps: [
      { t: 'Brush the pita with oil, sprinkle with salt and oregano, and cut each into 8 triangles.' },
      { t: 'Air fry, shaking halfway, until crisp.', min: 5, temp: 180 },
      { t: 'Serve with hummus and vegetable sticks.' }
    ],
    serve: 'Good to have out when friends drop in.',
    why: 'Hummus is made from chickpeas, so dipping counts toward your beans.' }
];

// Batch cooking plans: cook once, eat all week.
AF.plans = [
  { id: 'sunday', name: 'Sunday chicken and veg', time: 'About 1 hour', gives: '4 dinners and 4 snacks',
    intro: 'Cook three things in a row on Sunday and dinner is mostly sorted until Thursday.',
    recipes: ['herb-chicken', 'roast-veg', 'roast-chickpeas'],
    order: [
      'Chop the vegetables and coat the chicken first, so everything is ready to go.',
      'Cook the chicken in both drawers (18 minutes). Set it aside to cool.',
      'Cook the roast vegetables in both drawers (18 minutes).',
      'Cook the chickpeas in one drawer (15 minutes) while you pack up the chicken and veg.',
      'Once everything has cooled (within 2 hours), pack it into containers and put it in the fridge.'
    ],
    week: [
      ['Sunday', 'Garlic chicken with roast vegetables'],
      ['Monday', 'Chicken in a wholemeal wrap with salad'],
      ['Tuesday', 'Roast veg and chickpeas on rocket with olive oil and lemon'],
      ['Wednesday', 'Chicken with brown rice and steamed broccoli'],
      ['Thursday', 'Freeze any chicken left by now, or eat it on a salad']
    ],
    shop: ['1 kg skinless chicken thigh fillets', '500 g pumpkin', '2 zucchini', '1 red capsicum', '1 red onion', '1 lemon', '1 head garlic', '1 tin (400 g) chickpeas', 'Rocket or salad leaves', 'Wholemeal wraps', 'Microwave brown rice', '1 head broccoli', 'Pantry: olive oil, dried mixed herbs, smoked paprika, garlic powder'] },

  { id: 'freezer', name: 'Freezer stock-up', time: 'About 1½ hours', gives: 'About 10 meals for the freezer',
    intro: 'Fill the freezer with ready meals for nights when you can\'t be bothered cooking. Much better than frozen dinners from the shop.',
    recipes: ['turkey-meatballs', 'salmon-patties', 'lentil-burgers'],
    order: [
      'Microwave the potatoes for the salmon patties first, so they can cool while you work.',
      'Mix and roll the meatballs. Cook them in both drawers (12 minutes).',
      'Mix and shape the salmon patties. Cook them in both drawers (12 minutes).',
      'Mix and shape the lentil burgers. Cook them in both drawers (12 minutes).',
      'Cool everything. Freeze in labelled bags: 5 meatballs, or 2 patties, per bag.'
    ],
    week: [
      ['Any night', '5 meatballs in tomato sauce on wholemeal spaghetti'],
      ['Any night', '2 salmon patties with salad or roast broccoli'],
      ['Any night', '2 lentil burgers in a wholemeal roll with salad'],
      ['To reheat', 'From frozen: 180°C for 10 minutes, until hot all the way through']
    ],
    shop: ['500 g turkey or chicken mince', '2 tins (210 g each) red or pink salmon', '1 tin (400 g) brown lentils', '2 medium potatoes', '1 carrot', 'Baby spinach', '1 bunch spring onions', '1 bunch parsley', '1 lemon', '3 eggs', 'Wholemeal breadcrumbs', 'Rolled oats', 'Walnuts', 'Freezer bags and baking paper', 'Pantry: garlic, dried oregano, ground cumin, olive oil spray'] },

  { id: 'breakfasts', name: 'Breakfasts and snacks for the week', time: 'About 45 minutes', gives: '5 breakfasts and plenty of snacks',
    intro: 'Have breakfast ready to grab and good snacks on the bench, so you\'re never tempted by biscuits or skipping meals.',
    recipes: ['egg-muffins', 'baked-oats', 'spiced-nuts'],
    order: [
      'Make the egg muffin mix and cook them in both drawers (14 minutes).',
      'Mix the baked oats and cook them in the big drawer (15 minutes).',
      'While the oats cook, do the nuts in the small drawer (6 minutes). Stay close, they burn quickly.',
      'Cool everything. Muffins and oats go in the fridge, nuts in a jar.'
    ],
    week: [
      ['Monday', '2 egg muffins and a slice of wholegrain toast'],
      ['Tuesday', 'Baked oats with yogurt'],
      ['Wednesday', '2 egg muffins'],
      ['Thursday', 'Baked oats with yogurt'],
      ['Friday', '2 egg muffins'],
      ['Snacks', 'A small handful of spiced nuts with a piece of fruit']
    ],
    shop: ['7 eggs', 'Milk (about 1¼ cups)', 'Baby spinach', '1 red capsicum', '1 bunch spring onions', 'Rolled oats', '1 banana', 'Blueberries, fresh or frozen', 'Plain Greek yogurt', '1 cup walnuts', '1 cup raw almonds', 'Wholegrain bread', 'Silicone muffin cups (one-off)', 'Pantry: cinnamon, baking powder, olive oil spray'] }
];

// Air fryer basics. Each section opens and closes.
AF.basics = [
  { title: 'Your Philips dual basket air fryer', items: [
    'It has two drawers: a big one for mains and a smaller one for sides. You can cook in one or both.',
    'Each drawer has its own temperature and time, from 40°C to 200°C and up to 60 minutes.',
    '<b>Sync</b> makes both drawers finish at the same time, even when one needs longer. The longer one starts first and the other starts by itself later.',
    '<b>Copy</b> sets both drawers the same, for when you cook a big batch across both.',
    'There are 8 preset buttons (like chicken, fish and veggies). They\'re fine to use, but the recipes here give you the exact time and temperature.',
    'Using a different air fryer? These recipes still work. With one basket, cook one thing at a time and keep the first warm.'
  ] },
  { title: 'Golden rules', items: [
    'Spread food out in one layer. Piling it up makes it steam instead of crisp.',
    'Shake the drawer or turn food over halfway. The app reminds you.',
    'A light spray or toss of olive oil is all you need.',
    'Check a few minutes early. Smaller pieces cook faster.',
    'Never put baking paper in on its own while preheating. It can blow up into the heater. Only use it with food on top.',
    'Pull the drawer out by the handle and put it on a heat-proof board. It\'s very hot.'
  ] },
  { title: 'Is it cooked?', items: [
    'Chicken and turkey: white all the way through with clear juices. A cheap meat thermometer is worth buying: 75°C in the thickest part.',
    'Fish: flakes easily with a fork and looks opaque, not see-through.',
    'Prawns: curled and pink all over.',
    'Mince (meatballs, patties): no pink in the middle.',
    'Vegetables: a knife slides in easily.',
    'If in doubt, give it 2 more minutes.'
  ] },
  { title: 'Batch cooking and storing', items: [
    'Cool cooked food and get it into the fridge within 2 hours.',
    'Most cooked meals keep 3 to 4 days in the fridge. Fish and prawns are best within 1 to 2 days.',
    'Freeze meals you won\'t eat in 3 days. Most keep 2 to 3 months.',
    'Write what it is and the date on each container or bag with a marker.',
    'Thaw frozen meals in the fridge overnight, or reheat patties and meatballs straight from frozen.',
    'Reheat until steaming hot all the way through. Only reheat leftovers once.'
  ] },
  { title: 'Reheating in the air fryer', items: [
    'Chicken pieces: 180°C for 5 to 6 minutes.',
    'Patties and meatballs from the fridge: 180°C for 5 minutes. From frozen: 180°C for 10 minutes.',
    'Roast vegetables: 180°C for 4 minutes.',
    'Egg muffins: 160°C for 4 minutes.',
    'Use the Reheat preset if you prefer. It\'s better than the microwave for anything you want crispy.'
  ] },
  { title: 'Cleaning', items: [
    'Let the drawers cool first.',
    'Wash the drawers and crisper plates in warm soapy water, or put them in the dishwasher.',
    'Use a soft sponge, never steel wool. It scratches the non-stick coating.',
    'Stuck-on bits? Fill the drawer with warm soapy water and leave it for 10 minutes.',
    'Wipe the outside with a damp cloth. Never put the main unit in water.'
  ] },
  { title: 'Eating well on your own', items: [
    'Try to eat at about the same times each day. A phone alarm for lunch and dinner helps.',
    'Cook once, eat three times. Most recipes here are sized for leftovers.',
    'Keep a ready meal in the freezer for days when you don\'t feel like cooking.',
    'Keep good snacks in sight: a jar of nuts or roasted chickpeas, fruit in a bowl.',
    'Invite someone over. These recipes are easy to double.'
  ] }
];

// Common foods, for when you're cooking without a recipe.
AF.chart = [
  ['Chicken breast, whole', 200, '18–20', 'Turn halfway'],
  ['Chicken thigh fillets', 200, '16–18', 'Turn halfway'],
  ['Chicken drumsticks', 200, '22–25', 'Turn halfway'],
  ['Salmon fillet', 200, '8–10', ''],
  ['White fish fillet', 200, '8–10', ''],
  ['Raw prawns', 200, '5–7', ''],
  ['Broccoli or cauliflower', 190, '8–10', 'Shake halfway'],
  ['Green beans or asparagus', 190, '6–8', 'Shake halfway'],
  ['Pumpkin chunks', 190, '15–18', 'Shake halfway'],
  ['Sweet potato wedges', 200, '18–22', 'Shake halfway'],
  ['Potato wedges', 200, '20–25', 'Shake halfway'],
  ['Whole sweet potato', 200, '35–40', 'Prick first'],
  ['Mushrooms', 180, '7–9', 'Shake halfway'],
  ['Corn cob halves', 200, '10–12', 'Turn halfway'],
  ['Chickpeas (dry them well)', 200, '15', 'Shake every 5 min'],
  ['Nuts', 160, '5–6', 'Watch closely'],
  ['Frozen fish fillets', 200, '12–14', 'Turn halfway'],
  ['Frozen vegetables', 190, '10–12', 'Shake halfway']
];
