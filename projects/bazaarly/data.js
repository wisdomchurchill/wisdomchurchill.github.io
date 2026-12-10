/* Demo catalogue. Every product, brand and review here is made up for the demo. */
window.CATEGORIES = [
  { id: 'electronics', name: 'Electronics', ground: '#E7ECFF' },
  { id: 'computers', name: 'Computers', ground: '#E3F4F2' },
  { id: 'home', name: 'Home & Kitchen', ground: '#FFF0E1' },
  { id: 'fashion', name: 'Fashion', ground: '#FDE8EE' },
  { id: 'sports', name: 'Sports & Outdoors', ground: '#E8F3E2' },
  { id: 'books', name: 'Books', ground: '#F3ECFA' },
  { id: 'toys', name: 'Toys & Games', ground: '#FFF6D6' },
  { id: 'beauty', name: 'Beauty', ground: '#FBEAE4' }
];

/* id, title, brand, category, price, listPrice, rating, reviews, art, colour A, colour B, fast delivery, bought last month */
const RAW = [
  ['p01', 'Arc 300 wireless noise-cancelling headphones', 'Sonora', 'electronics', 129.99, 179.99, 4.6, 8421, 'headphones', '#2B2D42', '#EF476F', true, 3000],
  ['p02', 'Pulse mini Bluetooth speaker, waterproof', 'Sonora', 'electronics', 39.99, 54.99, 4.4, 12650, 'speaker', '#118AB2', '#FFD166', true, 5000],
  ['p03', 'Nova 6 smartphone, 128 GB, unlocked', 'Kestrel', 'electronics', 349.0, 399.0, 4.3, 2210, 'phone', '#3A3F58', '#7AA5FF', true, 800],
  ['p04', 'Tempo fitness watch with heart-rate tracking', 'Kestrel', 'electronics', 89.5, 119.0, 4.2, 5630, 'watch', '#1F7A8C', '#0B132B', true, 2000],
  ['p05', 'Snapline mirrorless camera with 24 mm lens', 'Optica', 'electronics', 649.0, 749.0, 4.7, 980, 'camera', '#4A4E69', '#9AD1D4', false, 200],
  ['p06', 'Halo over-ear studio headphones', 'Sonora', 'electronics', 74.0, null, 4.1, 1904, 'headphones', '#F4F1DE', '#3D405B', false, 400],
  ['p07', 'Fieldbook 14 laptop, 16 GB RAM, 512 GB SSD', 'Lumen', 'computers', 799.0, 949.0, 4.5, 3120, 'laptop', '#8D99AE', '#1D3557', true, 1000],
  ['p08', 'Quiet 75 mechanical keyboard, hot-swappable', 'Typeworks', 'computers', 94.99, 109.99, 4.8, 4402, 'keyboard', '#22223B', '#F2A541', true, 1000],
  ['p09', 'Fieldbook 13 Air, ultralight', 'Lumen', 'computers', 649.0, null, 4.4, 1288, 'laptop', '#CBD2E0', '#2E86AB', false, 300],
  ['p10', 'Rally wireless game controller', 'Typeworks', 'computers', 49.99, 59.99, 4.5, 7012, 'gamepad', '#2D3142', '#EF8354', true, 2000],
  ['p11', 'Brewday ceramic mug, 350 ml', 'Kiln & Co', 'home', 18.99, 24.0, 4.7, 2380, 'mug', '#E76F51', '#6B4226', true, 4000],
  ['p12', 'Rapid boil electric kettle, 1.7 L', 'Hearth', 'home', 34.5, 42.0, 4.5, 6110, 'kettle', '#DDE5ED', '#264653', true, 3000],
  ['p13', 'Dune bedside lamp with warm dimming', 'Hearth', 'home', 42.0, null, 4.3, 911, 'lamp', '#F4A261', '#5C4033', false, 500],
  ['p14', 'Loft lounge chair, oak legs', 'Norrland', 'home', 219.0, 279.0, 4.6, 640, 'chair', '#2A9D8F', '#8B5E3C', false, 100],
  ['p15', 'Snake plant in matte pot, 40 cm', 'Greenroom', 'home', 27.0, null, 4.4, 1530, 'plant', '#3E8E41', '#EDE6DB', true, 2000],
  ['p16', 'Everyday insulated bottle, 750 ml', 'Hearth', 'home', 22.0, 29.0, 4.8, 18304, 'bottle', '#3D5A80', '#E0FBFC', true, 10000],
  ['p17', 'Stride runner sneakers', 'Pace', 'fashion', 84.0, 110.0, 4.4, 3950, 'sneaker', '#F7F7F2', '#2B2D42', true, 2000],
  ['p18', 'Cotton crew-neck tee, relaxed fit', 'Common Thread', 'fashion', 16.0, null, 4.3, 9020, 'tshirt', '#264653', '#E9C46A', true, 6000],
  ['p19', 'Sol polarised sunglasses', 'Pace', 'fashion', 29.99, 45.0, 4.2, 2210, 'sunglasses', '#2B2D42', '#355070', true, 1000],
  ['p20', 'Commuter backpack, 24 L, water-resistant', 'Common Thread', 'fashion', 59.0, 75.0, 4.7, 5240, 'backpack', '#6D597A', '#E56B6F', true, 2000],
  ['p21', 'Trail runner sneakers, all-terrain grip', 'Pace', 'fashion', 96.0, null, 4.5, 1180, 'sneaker', '#E76F51', '#264653', false, 500],
  ['p22', 'Adjustable dumbbells, pair, 2-12 kg', 'Ironleaf', 'sports', 119.0, 149.0, 4.6, 2702, 'dumbbell', '#343A40', '#ADB5BD', true, 900],
  ['p23', 'Match-grade football, size 5', 'Ironleaf', 'sports', 24.99, null, 4.5, 4300, 'ball', '#FFFFFF', '#1D3557', true, 3000],
  ['p24', 'Ridge 2-person camping tent', 'Northpeak', 'sports', 139.0, 169.0, 4.4, 860, 'tent', '#F4A261', '#264653', false, 300],
  ['p25', 'Trailhead hydration pack, 12 L', 'Northpeak', 'sports', 48.0, 60.0, 4.3, 702, 'backpack', '#2A9D8F', '#F4A261', true, 400],
  ['p26', 'The Quiet Engineer: notes on building software', 'Westbrook Press', 'books', 21.99, 28.0, 4.8, 3302, 'book', '#1D3557', '#F1FAEE', true, 2000],
  ['p27', 'Salt and Smoke: a West African cookbook', 'Westbrook Press', 'books', 32.0, null, 4.9, 1820, 'book', '#E63946', '#FFE8D6', true, 1000],
  ['p28', 'Small Gardens, Big Harvests', 'Fernleaf Books', 'books', 18.5, 22.0, 4.6, 940, 'book', '#386641', '#F2E8CF', false, 400],
  ['p29', 'The Long Coast: a novel', 'Fernleaf Books', 'books', 14.99, null, 4.4, 5120, 'book', '#003049', '#FCBF49', true, 3000],
  ['p30', 'Wooden building blocks, 60 pieces', 'Playforge', 'toys', 34.99, 44.99, 4.8, 6730, 'blocks', '#E63946', '#457B9D', true, 3000],
  ['p31', 'Clear purple game controller, wired', 'Playforge', 'toys', 22.0, null, 4.1, 1340, 'gamepad', '#FFB703', '#023047', false, 500],
  ['p32', 'Training football set, 3 balls', 'Playforge', 'toys', 15.5, 19.0, 4.5, 2280, 'ball', '#FB8500', '#FFFFFF', true, 1000],
  ['p33', 'Amber and cedar eau de parfum, 50 ml', 'Maison Lio', 'beauty', 58.0, 72.0, 4.5, 1610, 'perfume', '#E9C46A', '#2A2A2A', true, 700],
  ['p34', 'Fresh linen eau de toilette, 30 ml', 'Maison Lio', 'beauty', 34.0, null, 4.2, 860, 'perfume', '#A8DADC', '#F1FAEE', false, 300],
  ['p35', 'Shea body butter, unscented, 200 ml', 'Karite Lab', 'beauty', 12.5, 16.0, 4.7, 4720, 'mug', '#F4E3C1', '#8C6A43', true, 3000],
  ['p36', 'Amber serum bottles, travel set', 'Karite Lab', 'beauty', 19.0, null, 4.3, 590, 'bottle', '#B5838D', '#FFCDB2', false, 200]
];

const FEATURES = {
  electronics: ['Up to 30 hours of battery on a single charge', 'Pairs with phones, tablets and laptops in seconds', 'USB-C fast charging: 10 minutes gives 3 hours', 'Two-year limited warranty'],
  computers: ['Built for long work sessions with a cool, quiet design', 'Works with Windows, macOS and Linux', 'Full-size layout with low-latency connection', 'One-year limited warranty'],
  home: ['Made from durable, food-safe materials', 'Easy to clean; dishwasher safe where noted', 'Designed to fit small kitchens and shared flats', 'Ships in plastic-free packaging'],
  fashion: ['Breathable, everyday fabric that holds its shape', 'True to size; see the size guide for measurements', 'Machine washable on a cool cycle', 'Free returns within 30 days'],
  sports: ['Built for training at home or outdoors', 'Weather-resistant materials and reinforced seams', 'Lightweight and easy to pack', 'Tested for durability over hundreds of sessions'],
  books: ['Paperback, 320 pages', 'Includes notes and an index', 'Printed on responsibly sourced paper', 'Also available as an e-book'],
  toys: ['Recommended for ages 6 and up', 'Non-toxic, child-safe materials', 'Encourages creative and cooperative play', 'Storage box included'],
  beauty: ['Dermatologist-tested formula', 'Free from parabens and sulphates', 'Not tested on animals', 'Recyclable packaging']
};

const SAMPLE_REVIEWS = [
  ['Ama K.', 5, 'Better than I expected', 'Arrived a day early and works exactly as described. The build quality feels solid for the price.'],
  ['Daniel O.', 4, 'Good value', 'Does the job well. Took a few minutes to set up, but no problems since.'],
  ['Priya S.', 5, 'Bought a second one', 'I liked it so much I ordered another as a gift. Packaging was tidy too.'],
  ['Kofi M.', 3, 'Fine, not amazing', 'Works, but the colour is slightly darker than the pictures. Still keeping it.'],
  ['Lena W.', 4, 'Would recommend', 'Clear instructions and it feels like it will last. Delivery tracking was accurate.']
];

window.PRODUCTS = RAW.map(([id, title, brand, category, price, listPrice, rating, reviews, art, a, b, fast, bought], i) => ({
  id, title, brand, category, price, listPrice, rating, reviews, art, a, b, fast, bought,
  features: FEATURES[category],
  reviewList: [0, 1, 2, 3, 4].map(k => SAMPLE_REVIEWS[(i + k) % SAMPLE_REVIEWS.length]).slice(0, 3 + (i % 3)),
  stock: [3, 12, 40, 7, 25][i % 5]
}));
