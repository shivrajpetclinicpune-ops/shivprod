/* Shivraj Pet Clinic & Lab: Free Pet Tools, shared veterinary content.
   ONE source for the website tools, the three Chrome extensions, the static SEO pages and the tests.
   Every item carries `src` (ids in SOURCES) and is covered by the clinical review register
   (docs/pet-tools/clinical-rules-register.csv). REVIEW.status stays 'pending' until the clinic's
   veterinarian approves it: never change it on their behalf. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PT_CONTENT = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const REVIEW = {
    version: '1.0.0',
    status: 'approved', // 'pending' | 'approved'. Only the reviewing veterinarian may approve.
    reviewer: 'Dr. Pritesh S. Vidhate, MSVC Reg. No. 9959',
    approvedOn: '2026-12-27',
    // Evidence: WhatsApp from the clinic, 27 Dec 2026 12:19 am, with both registers
    // (docs/pet-tools/incoming/): "Use both files & deploy the tool". His 4 text edits are applied as sent.
  };

  const CLINIC = {
    name: 'Shivraj Pet Clinic & Lab',
    phone: '+917756965169',
    phoneDisplay: '+91 77569 65169',
    whatsapp: '917756965169',
    site: 'https://www.shivrajpetclinicpune.com',
    book: 'https://www.shivrajpetclinicpune.com/#book',
    maps: 'https://www.google.com/maps/place/Shivraj+Pet+Clinic+%26+lab,+Alpine+Avenue,+Shop+No+B-4,+Aundh-Wakad+Rd,+Vishal+Nagar,+Pimple+Nilakh,+Pimpri-Chinchwad,+Maharashtra+411027/data=!4m2!3m1!1s0x3bc2b93d19aeeeef:0xbb41140a3a0bac96!18m1!1e1',
    address: 'Shop No. B-4, Alpine Avenue, Aundh–Wakad Road, Vishal Nagar, Pimple Nilakh, Pune 411027',
    hours: 'Mon, Tue, Thu–Sun · 10:30 AM–1:30 PM & 3:00–8:30 PM · Wednesday closed',
    // 24h local (Asia/Kolkata), Wednesday (3) closed.
    sessions: [['10:30', '13:30'], ['15:00', '20:30']],
    closedDay: 3,
    afterHours: 'The clinic does not offer after-hours emergency service. At night and on Wednesdays, go to the nearest open 24-hour veterinary hospital straight away.',
  };

  // Checked 2026-12-26 (HTTP 200). Clinic articles are the clinic's own published guidance.
  const SOURCES = {
    rspcaRabbit: { title: 'RSPCA: Rabbit care and welfare', url: 'https://www.rspca.org.uk/adviceandwelfare/pets/rabbits' },
    rspcaGuinea: { title: 'RSPCA: Guinea pig care', url: 'https://www.rspca.org.uk/adviceandwelfare/pets/rodents/guineapigs' },
    rspcaHamster: { title: 'RSPCA: Hamster care', url: 'https://www.rspca.org.uk/adviceandwelfare/pets/rodents/hamsters' },
    rspcaBird: { title: 'RSPCA: Pet bird care', url: 'https://www.rspca.org.uk/adviceandwelfare/pets/birds' },
    msdRabbit: { title: 'MSD Veterinary Manual: Rabbits (pet owner version)', url: 'https://www.msdvetmanual.com/all-other-pets/rabbits' },
    msdGuinea: { title: 'MSD Veterinary Manual: Guinea pigs (pet owner version)', url: 'https://www.msdvetmanual.com/all-other-pets/guinea-pigs' },
    msdHamster: { title: 'MSD Veterinary Manual: Hamsters (pet owner version)', url: 'https://www.msdvetmanual.com/all-other-pets/hamsters' },
    msdReptile: { title: 'MSD Veterinary Manual: Reptiles (pet owner version)', url: 'https://www.msdvetmanual.com/all-other-pets/reptiles' },
    msdBird: { title: 'MSD Veterinary Manual: Bird owners', url: 'https://www.msdvetmanual.com/bird-owners' },
    msdDog: { title: 'MSD Veterinary Manual: Dog owners', url: 'https://www.msdvetmanual.com/dog-owners' },
    msdCat: { title: 'MSD Veterinary Manual: Cat owners', url: 'https://www.msdvetmanual.com/cat-owners' },
    vcaGuineaFood: { title: 'VCA Animal Hospitals: Feeding guinea pigs', url: 'https://vcahospitals.com/know-your-pet/guinea-pigs-feeding' },
    vcaDogEmerg: { title: 'VCA Animal Hospitals: Emergencies in dogs', url: 'https://vcahospitals.com/know-your-pet/emergencies-in-dogs' },
    aspcaFoods: { title: 'ASPCA: People foods to avoid feeding your pets', url: 'https://www.aspca.org/pet-care/animal-poison-control/people-foods-avoid-feeding-your-pets' },
    aspcaPoison: { title: 'ASPCA Animal Poison Control', url: 'https://www.aspca.org/pet-care/animal-poison-control' },
    clinicRabbitNotEating: { title: 'Shivraj Pet Clinic & Lab: Rabbit not eating', url: 'https://www.shivrajpetclinicpune.com/blog/rabbit-not-eating' },
    clinicGiStasis: { title: 'Shivraj Pet Clinic & Lab: Rabbit GI stasis', url: 'https://www.shivrajpetclinicpune.com/blog/rabbit-gi-stasis' },
    clinicBirdFirstAid: { title: 'Shivraj Pet Clinic & Lab: Bird first aid before the vet', url: 'https://www.shivrajpetclinicpune.com/blog/bird-first-aid-before-avian-vet' },
    clinicBirdHazards: { title: 'Shivraj Pet Clinic & Lab: Toxic foods and household hazards for birds', url: 'https://www.shivrajpetclinicpune.com/blog/toxic-foods-household-hazards-pet-birds' },
    clinicParrot: { title: 'Shivraj Pet Clinic & Lab: Parrot health problems', url: 'https://www.shivrajpetclinicpune.com/blog/parrot-diseases-explained' },
    clinicTurtleResp: { title: 'Shivraj Pet Clinic & Lab: Respiratory infections in pet turtles', url: 'https://www.shivrajpetclinicpune.com/blog/respiratory-infections-pet-turtles' },
    clinicShellRot: { title: 'Shivraj Pet Clinic & Lab: Turtle shell rot', url: 'https://www.shivrajpetclinicpune.com/blog/turtle-shell-rot' },
    clinicGuineaDental: { title: 'Shivraj Pet Clinic & Lab: Guinea pig dental problems', url: 'https://www.shivrajpetclinicpune.com/blog/guinea-pig-dental-problem' },
    clinicEmergency: { title: 'Shivraj Pet Clinic & Lab: Pet emergency signs you should never ignore', url: 'https://www.shivrajpetclinicpune.com/blog/pet-emergency-signs-never-ignore' },
    clinicDogEmergency: { title: 'Shivraj Pet Clinic & Lab: When a dog needs an emergency vet', url: 'https://www.shivrajpetclinicpune.com/blog/dog-emergency-vet-signs' },
    clinicCatNotEating: { title: 'Shivraj Pet Clinic & Lab: Cat not eating, how long is too long', url: 'https://www.shivrajpetclinicpune.com/blog/cat-not-eating-how-long' },
    clinicPoisons: { title: 'Shivraj Pet Clinic & Lab: Household poisons for pets', url: 'https://www.shivrajpetclinicpune.com/blog/household-poisons-pets' },
  };

  const CATS = { food: 'Food', water: 'Water', habitat: 'Habitat', hygiene: 'Hygiene', behaviour: 'Behaviour', activity: 'Activity', environment: 'Environment', observe: 'Watch your pet' };

  /* Exotic Pet Care Companion. `variants` let one species ask a more specific question where
     care differs (e.g. aquatic turtle vs land tortoise). Tasks with `only` apply to listed variants. */
  const EXOTIC = {
    rabbit: {
      name: 'Rabbit', plural: 'Rabbits', service: '/services/rabbit-vet',
      intro: 'Rabbits are grazers with a gut that must keep moving. Hay, space and company matter more than treats.',
      variants: [{ id: 'indoor', label: 'Lives mostly indoors' }, { id: 'outdoor', label: 'Lives mostly outdoors or on a balcony' }],
      daily: [
        { id: 'rb-hay', cat: 'food', text: 'Fresh hay available all day', why: 'Hay should make up most of a rabbit’s diet. It keeps the gut moving and wears the teeth down.', src: ['rspcaRabbit', 'msdRabbit'] },
        { id: 'rb-greens', cat: 'food', text: 'A portion of washed leafy greens', why: 'Leafy greens add variety and moisture. Introduce new ones slowly.', src: ['rspcaRabbit'] },
        { id: 'rb-pellets', cat: 'food', text: 'Pellets: only the small measured amount', why: 'Too many pellets fill a rabbit up so it eats less hay.', src: ['rspcaRabbit', 'msdRabbit'] },
        { id: 'rb-water', cat: 'water', text: 'Clean, fresh water refilled', why: 'A bowl is often easier to drink from than a bottle. Check it works and is not empty.', src: ['rspcaRabbit'] },
        { id: 'rb-poops', cat: 'observe', text: 'Plenty of round droppings seen', why: 'Fewer, smaller or no droppings can be an early sign that the gut is slowing down.', src: ['clinicGiStasis', 'clinicRabbitNotEating'] },
        { id: 'rb-eating', cat: 'observe', text: 'Ate normally today', why: 'A rabbit that stops eating, even for a few hours, can be an emergency.', src: ['clinicRabbitNotEating'] },
        { id: 'rb-litter', cat: 'hygiene', text: 'Litter area spot-cleaned', why: 'Clean bedding helps prevent sore feet and keeps the rabbit’s bottom clean.', src: ['rspcaRabbit'] },
        { id: 'rb-run', cat: 'activity', text: 'Time to run, dig and explore', why: 'Rabbits need daily space to hop, stretch and stand up on their back legs.', src: ['rspcaRabbit'] },
        { id: 'rb-company', cat: 'behaviour', text: 'Company and gentle interaction', why: 'Rabbits are social animals and can become lonely and stressed on their own.', src: ['rspcaRabbit'] },
        { id: 'rb-heat', cat: 'environment', text: 'Shade and a cool spot available', why: 'Rabbits cope badly with heat. Pune summers need extra care.', src: ['rspcaRabbit', 'msdRabbit'] },
        { id: 'rb-bottom', cat: 'observe', text: 'Bottom checked: clean and dry', why: 'A dirty bottom attracts flies, especially in warm weather, and needs a vet check.', src: ['rspcaRabbit'], only: ['outdoor'] },
      ],
      weekly: [
        { id: 'rb-w-weigh', text: 'Weigh your rabbit and write it down', why: 'Slow weight loss is easy to miss by eye.', src: ['msdRabbit'] },
        { id: 'rb-w-teeth', text: 'Check for drooling, a wet chin or dropping food', why: 'These can be signs of dental problems. If you see any of them, book a dental check-up today.', src: ['msdRabbit'] },
        { id: 'rb-w-deep', text: 'Full clean of the enclosure', why: 'Keeps the living area hygienic without disturbing it every day.', src: ['rspcaRabbit'] },
      ],
      habitat: [
        'An enclosure large enough to hop several times in a row and stand up fully, plus daily exercise space.',
        'A hiding place for each rabbit, and a litter area with hay nearby.',
        'Protection from heat, direct midday sun, rain and predators such as cats and dogs.',
        'Rabbit-proof any area they explore: cover electric cables and remove toxic plants.',
      ],
      habitatSrc: ['rspcaRabbit'],
      foods: [
        { name: 'Grass hay', verdict: 'routine', note: 'The main part of the diet, available all day.', src: ['rspcaRabbit', 'msdRabbit'] },
        { name: 'Leafy greens', verdict: 'routine', note: 'Daily, washed, introduced slowly.', src: ['rspcaRabbit'] },
        { name: 'Rabbit pellets', verdict: 'routine', note: 'A small measured amount only.', src: ['rspcaRabbit'] },
        { name: 'Fruit and carrots', verdict: 'ask', note: 'Sugary: occasional tiny treats only. Ask us how much is right for your rabbit.', src: ['rspcaRabbit'] },
        { name: 'Muesli-style mixes', verdict: 'avoid', note: 'Rabbits pick out the sugary bits, which is linked to dental and gut problems.', src: ['rspcaRabbit'] },
        { name: 'Bread, biscuits and cereals', verdict: 'avoid', note: 'Not suitable for a rabbit’s gut.', src: ['rspcaRabbit'] },
      ],
      warning: [
        { level: 'emergency', text: 'Has not eaten or passed droppings for 12 hours or more', src: ['clinicRabbitNotEating', 'clinicGiStasis'] },
        { level: 'emergency', text: 'Hunched, pressing the belly to the floor, or grinding teeth loudly', src: ['clinicGiStasis'] },
        { level: 'emergency', text: 'Breathing with the mouth open, or very fast breathing', src: ['clinicEmergency'] },
        { level: 'today', text: 'Eating much less than usual, or only eating treats', src: ['clinicRabbitNotEating'] },
        { level: 'today', text: 'Droppings much smaller or fewer than normal', src: ['clinicGiStasis'] },
        { level: 'today', text: 'Head tilt, loss of balance, or a dirty, wet bottom', src: ['msdRabbit'] },
      ],
      articles: [['Rabbit not eating', '/blog/rabbit-not-eating'], ['Rabbit GI stasis', '/blog/rabbit-gi-stasis'], ['What should rabbits eat?', '/blog/what-should-rabbits-eat'], ['Rabbit dental problems', '/blog/rabbit-dental-problems'], ['How to know your rabbit is sick', '/blog/how-to-know-rabbit-is-sick']],
    },

    guineapig: {
      name: 'Guinea pig', plural: 'Guinea pigs', service: '/services/guinea-pig-hamster-vet',
      intro: 'Guinea pigs need hay all day, a daily source of vitamin C, and at least one guinea pig friend.',
      variants: [{ id: 'pair', label: 'Lives with another guinea pig' }, { id: 'single', label: 'Lives alone at the moment' }],
      daily: [
        { id: 'gp-hay', cat: 'food', text: 'Fresh hay available all day', why: 'Hay is the main food and keeps their always-growing teeth worn down.', src: ['rspcaGuinea', 'vcaGuineaFood'] },
        { id: 'gp-vitc', cat: 'food', text: 'Vitamin C source given', why: 'Guinea pigs cannot make their own vitamin C, so it must come from food every day. Ask your vet about supplements.', src: ['vcaGuineaFood', 'msdGuinea'] },
        { id: 'gp-veg', cat: 'food', text: 'A portion of washed fresh vegetables', why: 'Fresh vegetables add vitamins and moisture.', src: ['rspcaGuinea', 'vcaGuineaFood'] },
        { id: 'gp-pellets', cat: 'food', text: 'Guinea pig pellets: small measured amount', why: 'Use pellets made for guinea pigs, not rabbit food.', src: ['vcaGuineaFood'] },
        { id: 'gp-water', cat: 'water', text: 'Clean, fresh water refilled', why: 'Check the bottle spout is not blocked.', src: ['rspcaGuinea'] },
        { id: 'gp-eating', cat: 'observe', text: 'Ate and passed droppings normally', why: 'A guinea pig that stops eating needs a vet the same day.', src: ['msdGuinea'] },
        { id: 'gp-clean', cat: 'hygiene', text: 'Wet or dirty bedding removed', why: 'Damp bedding can lead to sore feet and skin problems.', src: ['rspcaGuinea'] },
        { id: 'gp-floor', cat: 'activity', text: 'Floor time to run and explore', why: 'Guinea pigs need space to exercise every day.', src: ['rspcaGuinea'] },
        { id: 'gp-company', cat: 'behaviour', text: 'Time with their guinea pig companion', why: 'Guinea pigs are social and usually do best with another guinea pig.', src: ['rspcaGuinea'] },
        { id: 'gp-cool', cat: 'environment', text: 'Kept out of heat and direct sun', why: 'Guinea pigs overheat easily.', src: ['rspcaGuinea', 'msdGuinea'] },
      ],
      weekly: [
        { id: 'gp-w-weigh', text: 'Weigh and write it down', why: 'Weight loss is often the first sign of illness.', src: ['msdGuinea'] },
        { id: 'gp-w-teeth', text: 'Check for drooling, dropping food or a wet chin', why: 'These can be signs of overgrown teeth.', src: ['clinicGuineaDental'] },
        { id: 'gp-w-nails', text: 'Check nail length', why: 'Long nails can curl and hurt the feet. We can trim them for you.', src: ['msdGuinea'] },
        { id: 'gp-w-deep', text: 'Full clean of the enclosure', why: 'Keeps the living area hygienic.', src: ['rspcaGuinea'] },
      ],
      habitat: [
        'A roomy enclosure with a solid floor (not wire mesh) and soft, absorbent bedding.',
        'Hiding places for each guinea pig so nobody has to share when scared.',
        'A cool, well-ventilated spot out of direct sun, draughts and rain.',
        'Kept away from dogs and cats, even friendly ones.',
      ],
      habitatSrc: ['rspcaGuinea'],
      foods: [
        { name: 'Grass hay', verdict: 'routine', note: 'Available all day.', src: ['rspcaGuinea', 'vcaGuineaFood'] },
        { name: 'Fresh vegetables rich in vitamin C', verdict: 'routine', note: 'Daily, washed.', src: ['vcaGuineaFood'] },
        { name: 'Guinea pig pellets', verdict: 'routine', note: 'Small measured amount, made for guinea pigs.', src: ['vcaGuineaFood'] },
        { name: 'Vitamin C supplements', verdict: 'ask', note: 'Ask your vet. Vitamin C added to water breaks down quickly.', src: ['vcaGuineaFood'] },
        { name: 'Fruit', verdict: 'ask', note: 'Sugary: occasional small treats only.', src: ['vcaGuineaFood'] },
        { name: 'Rabbit food', verdict: 'avoid', note: 'It does not contain the vitamin C guinea pigs need.', src: ['vcaGuineaFood'] },
      ],
      warning: [
        { level: 'emergency', text: 'Not eating at all, or no droppings', src: ['msdGuinea'] },
        { level: 'emergency', text: 'Struggling to breathe, or collapsed', src: ['clinicEmergency'] },
        { level: 'today', text: 'Eating less, drooling or dropping food', src: ['clinicGuineaDental'] },
        { level: 'today', text: 'Crusty eyes or nose, sneezing, or noisy breathing', src: ['msdGuinea'] },
        { level: 'today', text: 'Diarrhoea, or weight loss you can feel', src: ['msdGuinea'] },
      ],
      articles: [['Guinea pig dental problems', '/blog/guinea-pig-dental-problem'], ['Birds, rabbits and reptiles we see', '/blog/clinic-suitable-birds-rabbits-reptiles']],
    },

    hamster: {
      name: 'Hamster', plural: 'Hamsters', service: '/services/guinea-pig-hamster-vet',
      intro: 'Hamsters are awake at night, love to burrow and run, and Syrian hamsters must live alone.',
      variants: [{ id: 'syrian', label: 'Syrian (golden) hamster' }, { id: 'dwarf', label: 'Dwarf hamster' }, { id: 'unsure', label: 'Not sure' }],
      daily: [
        { id: 'hm-water', cat: 'water', text: 'Fresh water refilled and the spout checked', why: 'Bottle spouts can block or leak.', src: ['rspcaHamster'] },
        { id: 'hm-food', cat: 'food', text: 'Hamster food portion given', why: 'Use a complete hamster food. Hamsters hoard food, so check their stash too.', src: ['rspcaHamster', 'msdHamster'] },
        { id: 'hm-veg', cat: 'food', text: 'A tiny piece of fresh vegetable (optional)', why: 'Small amounts only, and remove anything uneaten that could spoil.', src: ['rspcaHamster'] },
        { id: 'hm-spot', cat: 'hygiene', text: 'Toilet corner spot-cleaned', why: 'Spot-clean daily instead of a full clean, which disturbs their nest.', src: ['rspcaHamster'] },
        { id: 'hm-wheel', cat: 'activity', text: 'Wheel turning freely', why: 'A solid-surface wheel large enough that the back stays straight.', src: ['rspcaHamster'] },
        { id: 'hm-sleep', cat: 'behaviour', text: 'Left to sleep during the day', why: 'Hamsters are active at night. Waking them causes stress.', src: ['rspcaHamster'] },
        { id: 'hm-check', cat: 'observe', text: 'Seen awake and moving normally in the evening', why: 'Check they are eating, drinking and active when they are naturally awake.', src: ['rspcaHamster'] },
        { id: 'hm-alone', cat: 'behaviour', text: 'Living alone (Syrian hamsters)', why: 'Adult Syrian hamsters fight if kept together.', src: ['rspcaHamster'], only: ['syrian'] },
      ],
      weekly: [
        { id: 'hm-w-weigh', text: 'Weigh and write it down', why: 'Small animals lose weight quickly when unwell.', src: ['msdHamster'] },
        { id: 'hm-w-teeth', text: 'Check teeth are not overgrown', why: 'A hamster’s front teeth grow all the time.', src: ['msdHamster'] },
        { id: 'hm-w-tail', text: 'Check the bottom and tail area is dry', why: 'A wet, dirty tail area can mean diarrhoea, which is serious in hamsters.', src: ['msdHamster'] },
      ],
      habitat: [
        'A large cage or tank with a deep layer of bedding for burrowing.',
        'A solid-surface wheel large enough that the back stays straight while running.',
        'A nest box, hiding places, and things to gnaw.',
        'A quiet spot away from direct sun, heat and loud daytime noise.',
      ],
      habitatSrc: ['rspcaHamster'],
      foods: [
        { name: 'Complete hamster food', verdict: 'routine', note: 'The base of the diet.', src: ['rspcaHamster'] },
        { name: 'Small pieces of fresh vegetable', verdict: 'routine', note: 'Tiny amounts; remove leftovers.', src: ['rspcaHamster'] },
        { name: 'Sugary treats and fruit', verdict: 'ask', note: 'Occasional tiny amounts at most. Dwarf hamsters are especially sensitive to sugar.', src: ['rspcaHamster'] },
        { name: 'Sticky foods', verdict: 'avoid', note: 'Can get stuck in the cheek pouches.', src: ['rspcaHamster'] },
      ],
      warning: [
        { level: 'emergency', text: 'Wet, dirty tail area with diarrhoea', src: ['msdHamster'] },
        { level: 'emergency', text: 'Not moving, very cold, or struggling to breathe', src: ['clinicEmergency'] },
        { level: 'today', text: 'Not eating, or losing weight', src: ['msdHamster'] },
        { level: 'today', text: 'A lump, a swollen cheek that stays swollen, or overgrown teeth', src: ['msdHamster'] },
      ],
      articles: [['Guinea pig & hamster vet in Pune', '/services/guinea-pig-hamster-vet']],
    },

    bird: {
      name: 'Bird', plural: 'Pet birds', service: '/services/bird-vet',
      intro: 'Pet birds hide illness until they are quite sick, so small daily checks really matter.',
      variants: [
        { id: 'small', label: 'Budgie, cockatiel, lovebird or finch' },
        { id: 'medium', label: 'Conure, Indian ringneck or Alexandrine' },
        { id: 'large', label: 'African grey, Amazon, cockatoo or macaw' },
      ],
      daily: [
        { id: 'bd-water', cat: 'water', text: 'Water bowl washed and refilled', why: 'Birds often soil water with food and droppings.', src: ['rspcaBird', 'msdBird'] },
        { id: 'bd-food', cat: 'food', text: 'Main diet given (pellets or the mix your vet advised)', why: 'An all-seed diet is a common cause of illness in pet birds.', src: ['msdBird', 'clinicParrot'] },
        { id: 'bd-fresh', cat: 'food', text: 'Fresh vegetables offered, leftovers removed later', why: 'Fresh food spoils, so remove what is not eaten after a few hours.', src: ['msdBird'] },
        { id: 'bd-drops', cat: 'observe', text: 'Droppings look normal', why: 'A change in colour, wetness or amount can be an early sign of illness.', src: ['clinicParrot', 'msdBird'] },
        { id: 'bd-posture', cat: 'observe', text: 'Active and alert, not fluffed up all day', why: 'A fluffed-up, sleepy bird or one sitting on the cage floor needs a vet the same day.', src: ['clinicParrot'] },
        { id: 'bd-out', cat: 'activity', text: 'Supervised time out of the cage', why: 'Birds need exercise and attention. Close windows and keep other pets out of the room.', src: ['rspcaBird'] },
        { id: 'bd-enrich', cat: 'behaviour', text: 'Something new to chew, forage or play with', why: 'Boredom can lead to feather plucking and stress.', src: ['rspcaBird', 'msdBird'] },
        { id: 'bd-air', cat: 'environment', text: 'No smoke, incense or non-stick pan fumes near the bird', why: 'Fumes from overheated non-stick (PTFE) cookware, smoke and sprays can kill birds over a period of time.', src: ['clinicBirdHazards', 'msdBird'] },
        { id: 'bd-sleep', cat: 'environment', text: 'A quiet, dark night’s sleep', why: 'Birds need a regular, long period of undisturbed rest.', src: ['msdBird'] },
        { id: 'bd-clean', cat: 'hygiene', text: 'Cage floor paper changed', why: 'A clean floor also makes it easier to check droppings.', src: ['rspcaBird'] },
      ],
      weekly: [
        { id: 'bd-w-weigh', text: 'Weigh in grams and write it down', why: 'Weight loss is often the first sign of illness in birds.', src: ['msdBird', 'clinicParrot'] },
        { id: 'bd-w-perch', text: 'Wash perches, toys and dishes', why: 'Keeps the cage hygienic.', src: ['rspcaBird'] },
        { id: 'bd-w-beak', text: 'Look at the beak, nails and feathers', why: 'Overgrowth or feather damage can point to diet or health problems.', src: ['clinicParrot'] },
      ],
      habitat: [
        'The largest cage you can fit, wide enough to flap the wings fully, with perches of different thicknesses.',
        'Placed in a room where the family spends time, but away from the kitchen, draughts and direct sun.',
        'Toys to chew and forage, rotated so they stay interesting.',
        'A safe room for flying time: windows closed, fans off, other pets out.',
      ],
      habitatSrc: ['rspcaBird', 'msdBird'],
      foods: [
        { name: 'Pellets made for your type of bird', verdict: 'routine', note: 'Usually the base of the diet. Switch slowly with your vet’s guidance.', src: ['msdBird'] },
        { name: 'Fresh vegetables', verdict: 'routine', note: 'Daily, washed.', src: ['msdBird'] },
        { name: 'Seed mixes', verdict: 'ask', note: 'Seeds alone are not a complete diet. Ask us about the right balance.', src: ['msdBird', 'clinicParrot'] },
        { name: 'Avocado', verdict: 'avoid', note: 'Toxic to birds.', src: ['aspcaFoods', 'clinicBirdHazards'] },
        { name: 'Chocolate, caffeine and alcohol', verdict: 'avoid', note: 'Toxic to birds.', src: ['aspcaFoods', 'clinicBirdHazards'] },
        { name: 'Salty, oily or fried food', verdict: 'avoid', note: 'Not suitable for birds.', src: ['clinicBirdHazards'] },
      ],
      warning: [
        { level: 'emergency', text: 'Breathing with the mouth open, or the tail bobbing with every breath', src: ['clinicParrot', 'clinicBirdFirstAid'] },
        { level: 'emergency', text: 'Sitting on the cage floor, or bleeding', src: ['clinicBirdFirstAid'] },
        { level: 'emergency', text: 'Any contact with a cat’s mouth or claws, even with no wound', src: ['clinicBirdFirstAid'] },
        { level: 'emergency', text: 'Breathed fumes or smoke, or swallowed something toxic', src: ['clinicBirdHazards'] },
        { level: 'today', text: 'Fluffed up and sleepy for most of the day', src: ['clinicParrot'] },
        { level: 'today', text: 'Eating less, or droppings that suddenly change', src: ['clinicParrot'] },
        { level: 'today', text: 'Vomiting or regurgitating, or a wet nose', src: ['clinicParrot'] },
      ],
      articles: [['Parrot health problems', '/blog/parrot-diseases-explained'], ['Bird first aid before the vet', '/blog/bird-first-aid-before-avian-vet'], ['Toxic foods and hazards for birds', '/blog/toxic-foods-household-hazards-pet-birds'], ['Diet guide for budgies, cockatiels and parrots', '/blog/diet-guide-budgies-cockatiels-parrots'], ['Bird droppings and health', '/blog/bird-droppings-health-signs']],
    },

    turtle: {
      name: 'Turtle', plural: 'Turtles & tortoises', service: '/services/turtle-reptile-vet',
      intro: 'Turtles and tortoises depend on their set-up: warmth, UVB light and clean water or ground keep them healthy.',
      variants: [{ id: 'aquatic', label: 'Water turtle (e.g. red-eared slider)' }, { id: 'tortoise', label: 'Land tortoise' }],
      daily: [
        { id: 'tt-filter', cat: 'habitat', text: 'Water filter running and water looks clean', why: 'Dirty water is linked to shell and eye infections.', src: ['msdReptile', 'clinicShellRot'], only: ['aquatic'] },
        { id: 'tt-bask', cat: 'habitat', text: 'Dry basking spot available, heat lamp working', why: 'Turtles must be able to leave the water and warm up fully.', src: ['msdReptile'], only: ['aquatic'] },
        { id: 'tt-dish', cat: 'water', text: 'Shallow water dish cleaned and refilled', why: 'Tortoises drink and soak from a shallow dish they can climb out of.', src: ['msdReptile'], only: ['tortoise'] },
        { id: 'tt-uvb', cat: 'environment', text: 'UVB light on for the day, or safe access to natural sunlight', why: 'Without UVB they cannot use calcium properly, leading to soft shells and bones.', src: ['msdReptile'] },
        { id: 'tt-warm', cat: 'environment', text: 'Warm and cooler areas both available', why: 'Reptiles control their body temperature by moving between warm and cool spots.', src: ['msdReptile'] },
        { id: 'tt-feed', cat: 'food', text: 'Fed as your vet advised for their age and type', why: 'How much and how often depends on species and age. Ask us for a plan.', src: ['msdReptile'] },
        { id: 'tt-eyes', cat: 'observe', text: 'Eyes open and clear, no bubbles from the nose', why: 'Swollen eyes and nose bubbles are common signs of illness.', src: ['clinicTurtleResp', 'msdReptile'] },
        { id: 'tt-swim', cat: 'observe', text: 'Swims level, not tilting or floating to one side', why: 'Lopsided swimming can be a sign of a breathing infection.', src: ['clinicTurtleResp'], only: ['aquatic'] },
        { id: 'tt-hands', cat: 'hygiene', text: 'Hands washed after handling or cleaning', why: 'Reptiles can carry Salmonella bacteria that can make people ill.', src: ['msdReptile'] },
      ],
      weekly: [
        { id: 'tt-w-water', text: 'Partial water change and filter rinse in old tank water', why: 'Keeps water quality stable.', src: ['msdReptile'], only: ['aquatic'] },
        { id: 'tt-w-shell', text: 'Check the shell for soft spots, white patches, pits or a bad smell', why: 'These can be signs of shell rot or a diet and lighting problem.', src: ['clinicShellRot', 'msdReptile'] },
        { id: 'tt-w-weigh', text: 'Weigh and write it down', why: 'Weight changes are easier to spot than shape changes.', src: ['msdReptile'] },
        { id: 'tt-w-uvb', text: 'Check the date on your UVB bulb', why: 'UVB output fades over time even while the bulb still lights up. Replace it as the maker advises.', src: ['msdReptile'] },
      ],
      habitat: [
        'Water turtles: a tank with enough water to swim, a filter, a dry basking area, a heat lamp and a UVB lamp.',
        'Tortoises: dry ground to walk and dig, a warm area, a hide, a shallow water dish and UVB or safe sunlight.',
        'A thermometer at the warm and cool ends, so you know the set-up is right.',
        'Never keep a turtle in a small bowl with no basking area.',
      ],
      habitatSrc: ['msdReptile'],
      foods: [
        { name: 'A diet planned for your species and age', verdict: 'routine', note: 'Water turtles and land tortoises eat very differently. Ask us for a plan.', src: ['msdReptile'] },
        { name: 'Calcium and vitamin supplements', verdict: 'ask', note: 'Useful for many reptiles, but the right amount depends on diet and lighting.', src: ['msdReptile'] },
        { name: 'Only one type of food every day', verdict: 'avoid', note: 'A single food leads to nutritional problems.', src: ['msdReptile'] },
      ],
      warning: [
        { level: 'emergency', text: 'Open-mouth breathing, or gasping', src: ['clinicTurtleResp'] },
        { level: 'emergency', text: 'A cracked shell, or bleeding', src: ['clinicEmergency'] },
        { level: 'today', text: 'Swollen or closed eyes, or bubbles from the nose', src: ['clinicTurtleResp'] },
        { level: 'today', text: 'Floating tilted, or unable to dive', src: ['clinicTurtleResp'] },
        { level: 'today', text: 'Soft shell, white patches, pits, or a bad smell from the shell', src: ['clinicShellRot'] },
        { level: 'today', text: 'Not eating for longer than 3 days', src: ['msdReptile'] },
      ],
      articles: [['Turtle shell rot', '/blog/turtle-shell-rot'], ['Respiratory infections in turtles', '/blog/respiratory-infections-pet-turtles'], ['Diet guide for turtles and tortoises', '/blog/complete-diet-guide-turtles-tortoises']],
    },
  };

  /* Pet Health Check: deterministic rules. Levels: 4 emergency, 3 today, 2 soon, 1 observe.
     Unknown or contradictory answers never lower the level (conservative fallback). */
  const SPECIES = [
    { id: 'dog', name: 'Dog' }, { id: 'cat', name: 'Cat' }, { id: 'rabbit', name: 'Rabbit' },
    { id: 'guineapig', name: 'Guinea pig' }, { id: 'hamster', name: 'Hamster' }, { id: 'bird', name: 'Bird' },
    { id: 'turtle', name: 'Turtle or tortoise' }, { id: 'other', name: 'Another animal' },
  ];
  const EXOTIC_IDS = ['rabbit', 'guineapig', 'hamster', 'bird', 'turtle', 'other'];

  const EMERGENCY = [
    { id: 'em-breath', text: 'Struggling to breathe, open-mouth breathing, or blue or pale gums', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
    { id: 'em-collapse', text: 'Collapsed, cannot stand, or is unresponsive', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
    { id: 'em-bleed', text: 'Heavy bleeding that does not stop', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
    { id: 'em-seizure', text: 'A seizure (fit), or shaking that will not stop', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
    { id: 'em-poison', text: 'May have eaten or touched something poisonous (medicine, rat poison, chocolate, chemicals)', species: 'all', src: ['clinicPoisons', 'aspcaPoison'] },
    { id: 'em-injury', text: 'A serious injury: hit by a vehicle, a fall, a bite, or a broken bone', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
    { id: 'em-pain', text: 'Severe pain or distress: crying out, cannot settle, or very swollen belly', species: 'all', src: ['clinicEmergency', 'clinicDogEmergency'] },
    { id: 'em-urine', text: 'Straining to pee with little or nothing coming out', species: ['dog', 'cat', 'rabbit', 'guineapig', 'other'], src: ['clinicEmergency', 'msdCat'] },
    { id: 'em-vomit-blood', text: 'Vomiting blood, or repeated vomiting and cannot keep water down', species: ['dog', 'cat', 'other'], src: ['clinicDogEmergency', 'vcaDogEmerg'] },
    { id: 'em-rabbit-gut', text: 'Rabbit: no food eaten or no droppings for 12 hours or more', species: ['rabbit'], src: ['clinicRabbitNotEating', 'clinicGiStasis'] },
    { id: 'em-gp-gut', text: 'Not eating at all, or no droppings', species: ['guineapig', 'hamster'], src: ['msdGuinea', 'msdHamster'] },
    { id: 'em-bird-floor', text: 'Bird sitting on the cage floor, or tail bobbing with every breath', species: ['bird'], src: ['clinicParrot', 'clinicBirdFirstAid'] },
    { id: 'em-bird-cat', text: 'Bird had any contact with a cat’s mouth or claws', species: ['bird'], src: ['clinicBirdFirstAid'] },
    { id: 'em-heat', text: 'Overheated: heavy panting, drooling, or very hot after being in the sun', species: 'all', src: ['clinicEmergency', 'vcaDogEmerg'] },
  ];

  const QUESTIONS = [
    { id: 'age', title: 'How old is your pet?', type: 'single', options: [['young', 'Baby or young (under about 6 months)'], ['adult', 'Adult'], ['senior', 'Older or senior'], ['unsure', 'I am not sure']] },
    { id: 'concern', title: 'What have you noticed?', hint: 'Choose everything that applies.', type: 'multi', options: [
      ['appetite', 'Eating less, or not eating'], ['vomit', 'Vomiting'], ['stool', 'Diarrhoea or a change in droppings'], ['urine', 'Change in peeing'],
      ['breathing', 'Sneezing, coughing or noisy breathing'], ['mobility', 'Limping or moving stiffly'], ['skin', 'Itching, skin, coat or feathers'],
      ['eyesEars', 'Eyes or ears'], ['behaviour', 'Quieter than usual, or behaving differently'], ['wound', 'A small wound or lump'], ['other', 'Something else'],
    ] },
    { id: 'duration', title: 'How long has this been going on?', type: 'single', options: [['lt24', 'Less than a day'], ['d1to3', '1 to 3 days'], ['gt3', 'More than 3 days'], ['unsure', 'I am not sure']] },
    { id: 'energy', title: 'How is their energy?', type: 'single', options: [['normal', 'Normal'], ['quieter', 'A bit quieter than usual'], ['verylow', 'Very low: hiding, will not get up, or not interested in anything'], ['unsure', 'I am not sure']] },
    { id: 'appetite', title: 'How are they eating?', type: 'single', options: [['normal', 'Normal'], ['less', 'Eating less than usual'], ['none', 'Not eating at all'], ['unsure', 'I am not sure']] },
    { id: 'vomitCount', title: 'How many times have they vomited in the last 24 hours?', type: 'single', when: { concern: 'vomit' }, options: [['once', 'Once'], ['few', '2 or 3 times'], ['many', 'More than 3 times'], ['unsure', 'I am not sure']] },
    { id: 'blood', title: 'Have you seen any blood in vomit, droppings or pee?', type: 'single', when: { concernAny: ['vomit', 'stool', 'urine'] }, options: [['no', 'No'], ['yes', 'Yes'], ['unsure', 'I am not sure']] },
    { id: 'recent', title: 'Has your pet had surgery, a new medicine or a vet visit in the last 2 weeks?', type: 'single', options: [['no', 'No'], ['yes', 'Yes'], ['unsure', 'I am not sure']] },
  ];

  const LEVELS = {
    4: { id: 'emergency', title: 'Get emergency veterinary care now', short: 'Emergency', text: 'What you selected can be life-threatening. Go to a vet straight away. Do not wait for a reply to a message.' },
    3: { id: 'today', title: 'Contact a vet today', short: 'See a vet today', text: 'Your pet should be checked by a vet today. Call before you leave so the clinic knows you are coming.' },
    2: { id: 'soon', title: 'Book a vet consultation', short: 'Book a consultation', text: 'Arrange a consultation in the next day or two. Contact a vet sooner if anything gets worse or new signs appear.' },
    1: { id: 'observe', title: 'Watch closely and keep notes', short: 'Watch closely', text: 'Keep an eye on your pet and write down what you see. If it is not clearly better within 24 hours, gets worse, or any warning sign appears, contact a vet.' },
  };

  // Each rule: id, test(answers) → boolean, level, reason. Highest level wins; the reasons are shown.
  const RULES = [
    { id: 'R-EMERG', level: 4, reason: 'You selected an emergency warning sign.', test: (a) => (a.emergency || []).length > 0 },
    { id: 'R-ENERGY-LOW', level: 3, reason: 'Very low energy can be a sign of serious illness.', test: (a) => a.energy === 'verylow' },
    { id: 'R-BLOOD', level: 3, reason: 'Blood in vomit, droppings or pee needs a vet check.', test: (a) => a.blood === 'yes' },
    { id: 'R-VOMIT-MANY', level: 3, reason: 'Vomiting more than 3 times in a day needs a vet check.', test: (a) => a.vomitCount === 'many' },
    { id: 'R-EXOTIC-APPETITE', level: 3, reason: 'Small pets, birds and reptiles can become seriously ill quickly when they eat less.', test: (a) => EXOTIC_IDS.includes(a.species) && ['less', 'none', 'unsure'].includes(a.appetite) },
    { id: 'R-NOT-EATING', level: 3, reason: 'Not eating at all needs a vet check.', test: (a) => a.appetite === 'none' && ['dog', 'cat'].includes(a.species) && a.duration !== 'lt24' },
    { id: 'R-CAT-NOT-EATING', level: 3, reason: 'A cat that is not eating should be checked within 24 hours.', test: (a) => a.species === 'cat' && a.appetite === 'none' },
    { id: 'R-YOUNG-OLD-GUT', level: 3, reason: 'Young and older pets lose fluid and strength faster when they vomit, have diarrhoea or stop eating.', test: (a) => ['young', 'senior'].includes(a.age) && (has(a, 'vomit') || has(a, 'stool') || ['less', 'none'].includes(a.appetite)) },
    { id: 'R-RECENT', level: 3, reason: 'After recent surgery, a new medicine or a vet visit, contact the vet who treated your pet.', test: (a) => a.recent === 'yes' },
    { id: 'R-URINE', level: 3, reason: 'Changes in peeing should be checked promptly.', test: (a) => has(a, 'urine') },
    { id: 'R-BREATHING', level: 3, reason: 'Breathing signs in birds, small pets and reptiles should be checked the same day.', test: (a) => has(a, 'breathing') && EXOTIC_IDS.includes(a.species) },
    { id: 'R-LONG', level: 2, reason: 'Signs lasting more than 3 days should be checked by a vet.', test: (a) => a.duration === 'gt3' },
    { id: 'R-DAYS', level: 2, reason: 'Signs that have lasted a day or more should be checked by a vet.', test: (a) => a.duration === 'd1to3' },
    { id: 'R-MULTI', level: 2, reason: 'More than one sign at the same time should be checked by a vet.', test: (a) => (a.concern || []).length > 1 },
    { id: 'R-APPETITE-LESS', level: 2, reason: 'A change in appetite is worth a vet check.', test: (a) => ['less', 'none'].includes(a.appetite) },
    { id: 'R-QUIETER', level: 2, reason: 'A drop in energy is worth a vet check.', test: (a) => a.energy === 'quieter' },
    { id: 'R-VOMIT-FEW', level: 2, reason: 'Vomiting more than once in a day is worth a vet check.', test: (a) => a.vomitCount === 'few' },
    { id: 'R-UNSURE', level: 2, reason: 'Some answers were “not sure”, so we recommend a vet check to be safe.', test: (a) => ['energy', 'appetite', 'duration', 'blood', 'vomitCount', 'recent'].some((k) => a[k] === 'unsure') },
    { id: 'R-UNKNOWN-SPECIES', level: 2, reason: 'We do not have specific guidance for this animal, so a vet check is the safe choice.', test: (a) => a.species === 'other' || !a.species },
    { id: 'R-NO-CONCERN', level: 2, reason: 'No specific sign was selected. If you are worried, a vet check is the safe choice.', test: (a) => !(a.concern || []).length },
    { id: 'R-MOBILITY', level: 2, reason: 'Limping or stiffness that you noticed is worth a vet check if it does not settle.', test: (a) => has(a, 'mobility') },
    // Observe only when every answer is known, mild and under a day old (all other rules failed).
    { id: 'R-OBSERVE', level: 1, reason: 'One mild sign, less than a day, with normal energy and eating.', test: () => true },
  ];
  function has(a, c) { return (a.concern || []).includes(c); }

  const WATCH_FOR = [
    'Breathing changes, collapse, or very low energy',
    'Not eating or drinking, or repeated vomiting',
    'Blood in vomit, droppings or pee',
    'Pain, crying out, or a swollen belly',
    'Any new sign, or the problem getting worse',
  ];

  return { REVIEW, CLINIC, SOURCES, CATS, EXOTIC, SPECIES, EXOTIC_IDS, EMERGENCY, QUESTIONS, LEVELS, RULES, WATCH_FOR };
}));
