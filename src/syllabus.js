/* The Shop Talk map: four parts, eight stages, sixty days.
   A day is published when its source file exists in src/days (01.md, 02.md, ...). */
const PARTS = [
  { n: 1, name: 'The screen and the sound', from: 1, to: 21, blurb: 'How films, television and songs are made, how they reach your screen and speakers, and how each of them earns money.' },
  { n: 2, name: 'What you wear', from: 22, to: 29, blurb: 'From fiber to finished garment: fabric, denim, sewing, fit, shoes, the fashion business and the chemistry of the wash.' },
  { n: 3, name: 'Things and homes', from: 30, to: 46, blurb: 'Plastics, glass, paper, banknotes, metals and soap. Then houses from the foundation up, furniture, wood and the rules designers use.' },
  { n: 4, name: 'Color, craft and daily systems', from: 47, to: 60, blurb: 'Color science, paint and painting styles, photography and type. Then food, water, scent, jewelry, coffee and a way to read any object.' }
];
const STAGES = [
  { n: 1, part: 1, key: 'Action', name: 'Film and television', from: 1, to: 10, blurb: 'Every job in the credits, in the order the work happens: story, sets, cameras, light, the day on set, costume and makeup, sound, editing and color, and visual effects.' },
  { n: 2, part: 1, key: 'Take one', name: 'Music and audio', from: 11, to: 16, blurb: 'The minimum music theory, how songs are written, what happens in a studio, mixing and mastering, how instruments make sound and how a song pays.' },
  { n: 3, part: 1, key: 'Delivery', name: 'Screens, streaming and the business', from: 17, to: 21, blurb: 'Codecs and the networks that carry them, how screens make color, how a film and a show earn money, and how a live show is built.' },
  { n: 4, part: 2, key: 'Fabric', name: 'Clothes and textiles', from: 22, to: 29, blurb: 'Fibers, yarn and cloth, denim from indigo to distressing, how a factory sews a garment, fit and tailoring, shoes, the fashion calendar and laundry.' },
  { n: 5, part: 3, key: 'Materials', name: 'Materials and everyday objects', from: 30, to: 37, blurb: 'Plastics, glass and ceramics, paper and printing, how money is printed and minted, pens and pencils, kitchen metals, packaging and soap.' },
  { n: 6, part: 3, key: 'Shelter', name: 'Homes and furniture', from: 38, to: 46, blurb: 'House styles, how a house is built and what runs inside its walls, wood and joinery, furniture styles, upholstery, kitchens, interiors and gardens.' },
  { n: 7, part: 4, key: 'Palette', name: 'Color, art and design', from: 47, to: 54, blurb: 'Light and pigment, paint, painting from the Renaissance to now, how to look at a picture, photography, typography and the crafts.' },
  { n: 8, part: 4, key: 'Systems', name: 'Everyday systems', from: 55, to: 60, blurb: 'Food from farm to label, water from tap to drain, perfume, jewelry and watches, coffee and tea, and a capstone on reading any object.' }
];
const D = [
  ['how-a-film-gets-made', 'How a film gets made: from pitch to premiere', 'The five stages of a production and every job in the credits, in the order the work happens.'],
  ['story-and-script', 'Story and script: structure, subject and the page', 'What a screenplay looks like, why one page is about one minute, and the structures writers use.'],
  ['worlds-and-production-design', 'Worlds and production design: sets, locations and props', 'How a film builds a believable world, and the departments that make every object in the frame.'],
  ['cameras-lenses-frames', 'Cinematography I: cameras, lenses and the frame', 'Sensors, focal length, aperture, depth of field, frame rates, aspect ratios and how a shot is described.'],
  ['lighting', 'Cinematography II: light', 'Hard and soft light, key and fill, color temperature, motivated light and the crew that rigs it.'],
  ['a-day-on-set', 'A day on set: crew, call sheets and the words they use', 'The schedule, the call sheet, the order of a take and the jargon you hear between "rolling" and "wrap".'],
  ['costume-hair-makeup', 'Costume, hair, makeup and prosthetics', 'How a character is dressed and built, from the costume bible to a five-hour prosthetic.'],
  ['sound-for-film', 'Sound: on set, Foley, the score and the mix', 'What the boom catches, what is rebuilt later, how a score is written and how the final mix comes together.'],
  ['editing-and-color', 'Editing and color grading', 'Why cuts work, the rules of continuity, how pace is made, and how a film gets its look in the grade.'],
  ['visual-effects', 'Visual effects and animation', 'Practical effects, green screen, LED volumes, CGI and where AI fits, and how an effects shot is built and paid for.'],
  ['sound-notes-scales', 'Sound, notes and scales: the minimum music theory', 'Pitch, octaves, the twelve notes, major and minor, rhythm and tempo, explained for someone who never studied music.'],
  ['writing-a-song', 'Writing a song: chords, structure and hooks', 'Chord progressions, verse and chorus, the hook, and how professional writers work together.'],
  ['the-recording-studio', 'The recording studio', 'Microphones, the control room, the DAW, sessions and what a producer and an engineer each do.'],
  ['mixing-and-mastering', 'Mixing and mastering', 'Balance, EQ, compression and space, the master, and the loudness wars.'],
  ['how-instruments-make-sound', 'How instruments make sound', 'Strings, keys, drums, brass and synthesizers: what vibrates, what amplifies it and why each sounds different.'],
  ['music-money', 'Music money: publishing, masters and streams', 'The two copyrights in every song, who collects what, and what a stream actually pays.'],
  ['how-streaming-works', 'How streaming works', 'Codecs, bitrates, content delivery networks and why your video sharpens a few seconds after it starts.'],
  ['screens', 'Screens: pixels, LCD, OLED and HDR', 'How a screen makes color, what resolution and refresh rate mean, and what HDR changes.'],
  ['how-a-film-earns', 'How a film earns money', 'Release windows, the theater split, streaming deals and why a hit can still lose money.'],
  ['television-business', 'Broadcast, cable and the streaming business', 'Networks, ratings, carriage fees, subscriptions, advertising tiers and how a series gets renewed.'],
  ['live-shows', 'Live shows: concerts, staging and touring', 'Rigging, lighting desks, sound systems, ticketing and the economics of a tour.'],
  ['fibers', 'Fibers: cotton, wool, silk, linen and synthetics', 'Where each fiber comes from, how it behaves and how to read a fiber label.'],
  ['yarn-and-fabric', 'Yarn and fabric: weaving, knitting and weight', 'Spinning, weaves and knits, thread count, fabric weight and finishing.'],
  ['denim', 'Denim: indigo, twill, selvedge and washes', 'How a pair of jeans is made, from the dye vat to the laundry that makes them look worn.'],
  ['how-clothes-are-made', 'How clothes are made', 'Patterns, grading, cutting, sewing lines and the factories that make most of the world\'s clothes.'],
  ['fit-and-tailoring', 'Fit and tailoring', 'How a suit, a shirt and a pair of trousers should fit, and the construction details that signal quality.'],
  ['shoes-and-leather', 'Shoes and leather', 'Tanning, lasts, welts and soles, and how a sneaker differs from a dress shoe.'],
  ['the-fashion-industry', 'The fashion industry', 'Seasons and shows, luxury and fast fashion, licensing, and why a brand costs what it does.'],
  ['dyes-and-laundry', 'Dyes, care labels and the chemistry of laundry', 'How color stays in cloth, what the care symbols mean and what detergent actually does.'],
  ['plastics', 'Plastics', 'Polymers, the resin codes, how things are molded, and what happens to plastic you put in the recycling.'],
  ['glass-and-ceramics', 'Glass and ceramics', 'Sand to window, clay to cup: float glass, tempering, earthenware, stoneware and porcelain.'],
  ['paper-and-printing', 'Paper and printing', 'Pulp, paper weights and finishes, offset against digital printing, and the four inks behind every color page.'],
  ['how-money-is-printed', 'How money is printed and minted', 'Currency paper, intaglio printing, the security features in a banknote, and how coins are struck.'],
  ['stationery', 'Stationery: pencils, pens, ink and notebooks', 'Graphite grades, ballpoint and fountain pens, inks, and how a good notebook is bound.'],
  ['metals-at-home', 'Metals at home', 'Steel, stainless, aluminum, copper and cast iron: what each is good at in a kitchen and a house.'],
  ['packaging', 'Packaging: cans, cartons, bottles and labels', 'How a can is drawn, how a carton keeps milk, and what packaging costs compared with what is inside.'],
  ['soap-and-cosmetics', 'Soap, cosmetics and cleaning products', 'What soap does at the molecular level, how a label lists ingredients, and how a cream is made.'],
  ['house-styles', 'House styles', 'Colonial, Victorian, Craftsman, ranch, modern and more: how to name a house from the street.'],
  ['how-a-house-is-built', 'How a house is built', 'Foundation, framing, sheathing, roof and finishes, in the order a crew builds them.'],
  ['inside-the-walls', 'Inside the walls: plumbing, wiring and HVAC', 'Where water, power and air run in a house, and the trades that install them.'],
  ['wood-and-joinery', 'Wood and joinery', 'Hardwood and softwood, solid wood, veneer, plywood and MDF, and the joints that hold furniture together.'],
  ['furniture-styles', 'Furniture styles', 'Chippendale, Shaker, mid-century modern, Scandinavian and more: how to recognize each one.'],
  ['upholstery-mattresses-rugs', 'Upholstery, mattresses and rugs', 'What is under the fabric of a sofa, how mattresses differ, and how a rug is knotted or tufted.'],
  ['kitchens-and-appliances', 'Kitchens and appliances', 'The work triangle, cabinets and counters, and how a refrigerator, oven and dishwasher work.'],
  ['interior-design', 'Interior design', 'Scale, layers of light, color and the rules designers use to make a room work.'],
  ['gardens-and-landscape', 'Gardens and landscape', 'Soil, plants, lawns, hardscape and the styles of garden design.'],
  ['color-science', 'Color science', 'Light and pigment, additive and subtractive color, RGB, CMYK and Pantone.'],
  ['paint', 'Paint', 'Pigment and binder, oil, acrylic and watercolor, and the finishes of house paint.'],
  ['painting-styles-one', 'Painting styles I: the Renaissance to Impressionism', 'How to recognize the major periods and what each one was trying to do.'],
  ['painting-styles-two', 'Painting styles II: Modernism to now', 'Cubism to contemporary art, and why some paintings sell for so much.'],
  ['how-to-look-at-a-painting', 'How to look at a painting', 'Composition, light, color and brushwork, and a routine for any museum.'],
  ['photography', 'Photography', 'Exposure, composition, lenses and light, from the darkroom to the phone.'],
  ['typography-and-graphic-design', 'Typography and graphic design', 'Serif and sans serif, the anatomy of a letter, grids, and how logos and posters are made.'],
  ['printmaking-sculpture-crafts', 'Printmaking, sculpture and crafts', 'Woodcut to screen print, carving and casting, and the crafts of pottery, glass and weaving.'],
  ['farm-to-supermarket', 'From farm to supermarket', 'How food is grown, processed and shipped, and how to read a food label.'],
  ['water', 'Water, from the tap to the drain', 'Where tap water comes from, how it is treated, and where it goes after the drain.'],
  ['perfume', 'Perfume and scent', 'Notes and accords, concentrations, how a perfumer works and why a fragrance costs what it does.'],
  ['jewelry-and-watches', 'Jewelry and watches', 'Karats, diamonds and their grading, plating, and mechanical against quartz movements.'],
  ['coffee-and-tea', 'Coffee and tea', 'From bean and leaf to cup: varieties, processing, roasting, grinding and brewing.'],
  ['read-any-object', 'Capstone: how to read any object', 'Sixty days in one method: material, process, maker, cost and quality, applied to anything.']
];
const pad2 = n => String(n).padStart(2, '0');
const DAYS = D.map((d, i) => {
  const n = i + 1, stage = STAGES.find(s => n >= s.from && n <= s.to);
  return { n, slug: d[0], title: d[1], blurb: d[2], stage: stage.n, part: stage.part, file: 'day-' + pad2(n) + '-' + d[0] + '.html' };
});
module.exports = { PARTS, STAGES, DAYS, pad2 };
