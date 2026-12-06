require('dotenv').config();
const { sequelize } = require('./config/db');
const { Product, User } = require('./models');

const P = (sku, name, tagline, category, price, stock, accent, specs, tags, extra = {}) => ({
  sku,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  tagline,
  description: `${tagline}. Tested on the bench and built to live on your desk. Every order comes with a printed guide card and a 1-year warranty.`,
  category,
  price,
  stock,
  accent,
  specs: specs.map(([k, v]) => ({ k, v })),
  tags,
  ...extra,
});

const products = [
  // ---------- BOARDS ----------
  P('DC-B01', 'ESP32 Starter Kit', 'Smart board, breadboard and 40 parts in one case', 'Boards', 6900, 40, '#ff5a1f',
    [['Chip', 'ESP32-S3'], ['Wireless', 'Wi-Fi + Bluetooth'], ['Parts', '40 components'], ['Case', 'Labelled tray']],
    ['esp32', 'iot', 'starter', 'beginner'], { featured: true, sold: 120, rating: 4.8 }),
  P('DC-B02', 'Mini Game Console', 'Pocket game board with a screen, buttons and buzzer', 'Boards', 5400, 25, '#7c5cff',
    [['Chip', 'RP2040'], ['Screen', '1.3" OLED'], ['Buttons', '6'], ['Power', 'USB-C or battery']],
    ['game', 'oled', 'retro'], { featured: true, sold: 64, rating: 4.7 }),
  P('DC-B03', 'Radio Pair', 'Two radios that talk up to 3 km without internet', 'Boards', 9800, 18, '#00c2a8',
    [['Radio', 'LoRa 433 MHz'], ['Range', 'Up to 3 km'], ['Included', '2 radios + antennas'], ['Battery', '18650 holder']],
    ['lora', 'radio', 'iot'], { sold: 33, rating: 4.6 }),
  P('DC-B04', 'LED Strip Kit', 'Colour LED strip with a Wi-Fi controller and frame', 'Boards', 3200, 60, '#ff3d81',
    [['LEDs', '60 pixels, 1 m'], ['Control', 'Phone app or code'], ['Power', '5 V USB-C'], ['Frame', 'Frosted acrylic']],
    ['led', 'light', 'ambient'], { sold: 90, rating: 4.5 }),
  P('DC-B05', 'Mini Robot Car', 'Palm-size robot car that you program yourself', 'Boards', 7500, 15, '#f5b700',
    [['Drive', '2 motors'], ['Sensors', 'Distance + line'], ['Brain', 'ESP32'], ['Build', 'No soldering']],
    ['robot', 'car', 'kit'], { sold: 41, rating: 4.4 }),

  // ---------- SENSORS ----------
  P('DC-S01', 'Air Monitor', 'Desk monitor for CO2, temperature and humidity', 'Sensors', 8900, 30, '#00c2a8',
    [['Measures', 'CO2, temp, humidity'], ['Range', '400-5000 ppm'], ['Screen', 'E-ink'], ['Battery', '30 days']],
    ['air', 'co2', 'health'], { featured: true, sold: 77, rating: 4.9 }),
  P('DC-S02', 'Mini Oscilloscope', 'Pocket USB scope to see electric signals', 'Sensors', 14500, 12, '#ff5a1f',
    [['Speed', '2 MHz'], ['Channels', '1'], ['Probe', 'Clip probe included'], ['Software', 'Works in browser']],
    ['scope', 'signal', 'test'], { featured: true, sold: 28, rating: 4.7 }),
  P('DC-S03', 'Room Sensor Pack', 'Motion, light, sound and temperature on one board', 'Sensors', 4600, 45, '#7c5cff',
    [['Sensors', '4-in-1'], ['Connection', 'Plug and play'], ['Voltage', '3.3 or 5 V'], ['Size', '30 x 30 mm']],
    ['motion', 'sensor', 'room'], { sold: 58, rating: 4.5 }),
  P('DC-S04', 'Plant Probe', 'Tells you when your plant needs water', 'Sensors', 2400, 70, '#3ddc84',
    [['Type', 'Rust-free probe'], ['Output', 'Analog + digital'], ['Cable', '1 m'], ['Coating', 'Waterproof']],
    ['plant', 'soil', 'garden'], { sold: 102, rating: 4.3 }),
  P('DC-S05', 'Heat Camera', 'Small sensor that sees warm objects in the dark', 'Sensors', 10900, 14, '#ff3d81',
    [['Grid', '8 x 8 pixels'], ['Range', '0-80 C'], ['Speed', '10 frames/sec'], ['Connection', 'I2C']],
    ['thermal', 'camera', 'heat'], { sold: 19, rating: 4.6 }),

  // ---------- DESK ----------
  P('DC-D01', 'Dot Clock', 'Dot-matrix desk clock with weather and alarm', 'Desk', 11900, 22, '#ff5a1f',
    [['Display', '64 x 16 LEDs'], ['Time', 'Auto sync by Wi-Fi'], ['Case', 'Aluminium'], ['Modes', 'Clock, weather, timer']],
    ['clock', 'dot', 'retro'], { featured: true, sold: 51, rating: 4.9 }),
  P('DC-D02', 'Fume Fan', 'Quiet fan that keeps solder smoke away from your face', 'Desk', 3800, 35, '#00c2a8',
    [['Airflow', '20 CFM'], ['Filter', 'Carbon'], ['Noise', 'Under 35 dB'], ['Power', 'USB 5 V']],
    ['solder', 'fan', 'filter'], { sold: 47, rating: 4.4 }),
  P('DC-D03', 'Helping Hands', 'Weighted stand with arms to hold your board while you work', 'Desk', 2900, 50, '#f5b700',
    [['Arms', '4 bendy arms'], ['Base', 'Steel, 800 g'], ['Light', 'Clip-on LED'], ['Lens', '3x magnifier']],
    ['stand', 'solder', 'tools'], { sold: 66, rating: 4.5 }),
  P('DC-D04', 'Mini Printer', 'Pocket printer for notes, tickets and to-do slips', 'Desk', 8400, 20, '#7c5cff',
    [['Paper', '58 mm roll'], ['Connection', 'Bluetooth + USB'], ['Speed', '60 mm/s'], ['Battery', '1500 mAh']],
    ['printer', 'receipt', 'notes'], { featured: true, sold: 38, rating: 4.6 }),
  P('DC-D05', 'E-Ink Frame', 'Photo frame that changes your picture once a day', 'Desk', 13500, 10, '#3ddc84',
    [['Screen', '5.8" e-ink'], ['Changes', 'Once a day'], ['Battery', '3 months'], ['Upload', 'By Wi-Fi']],
    ['eink', 'photo', 'frame'], { sold: 16, rating: 4.7 }),

  // ---------- AUDIO ----------
  P('DC-A01', 'Pocket Synth', 'Tiny 8-bit music maker with a step sequencer', 'Audio', 6200, 28, '#ff3d81',
    [['Voices', '4'], ['Steps', '16'], ['Output', 'Speaker + 3.5 mm'], ['Power', '2 AAA batteries']],
    ['synth', 'music', 'retro'], { featured: true, sold: 44, rating: 4.8 }),
  P('DC-A02', 'Switch Tester', '12 keyboard switches to press, test and fidget with', 'Audio', 2200, 80, '#f5b700',
    [['Switches', '12 types'], ['Board', 'Swap any switch'], ['Base', 'Brushed metal'], ['Sound', 'Clicky to silent']],
    ['switch', 'keyboard', 'fidget'], { sold: 130, rating: 4.6 }),
  P('DC-A03', 'USB Mic', 'Stick-size USB microphone with pop filter', 'Audio', 5100, 24, '#00c2a8',
    [['Pattern', 'Cardioid'], ['Quality', '24-bit / 48 kHz'], ['Connection', 'USB-C'], ['Mute', 'Touch button']],
    ['mic', 'usb', 'voice'], { sold: 36, rating: 4.4 }),

  // ---------- CARRY ----------
  P('DC-C01', 'Tool Roll', 'Canvas roll with 14 slots for your small tools', 'Carry', 3600, 40, '#f5b700',
    [['Material', 'Waxed canvas'], ['Slots', '14'], ['Closure', 'Leather strap'], ['Size', '28 x 20 cm']],
    ['tools', 'bag', 'organise'], { sold: 55, rating: 4.7 }),
  P('DC-C02', 'Cable Case', 'Hard case that keeps cables and SD cards sorted', 'Carry', 2700, 55, '#7c5cff',
    [['Shell', 'Hard EVA'], ['Inside', 'Elastic + mesh'], ['Size', '24 x 14 cm'], ['Weight', '170 g']],
    ['cable', 'case', 'travel'], { sold: 72, rating: 4.5 }),
];

// Real product photos live in frontend/public/products/<SKU>.jpg.
// Get them with:  npm run images   (see the top of fetch-images.js)
// Any product whose photo file is missing is left empty so you can upload one in Admin > Products.
const fs = require('fs');
const path = require('path');
const PHOTO_DIR = path.join(__dirname, '..', 'frontend', 'public', 'products');
products.forEach((p) => {
  const f = ['.jpg', '.jpeg', '.png', '.webp'].map((x) => p.sku + x).find((n) => fs.existsSync(path.join(PHOTO_DIR, n)));
  if (!p.image && f) p.image = `/products/${f}`;
});

async function seed() {
  await sequelize.authenticate();
  console.log('Connected. Re-creating tables (old data is removed)...');
  await sequelize.sync({ force: true }); // drops and creates users, products, orders, order_items

  await Product.bulkCreate(products);
  await User.create({ name: 'Muhammad Talha', email: 'admin@dotcart.com', password: 'admin123', role: 'admin' });
  await User.create({ name: 'Talha Customer', email: 'talha@dotcart.com', password: 'talha123' });

  console.log(`Seeded ${products.length} products + 2 users`);
  console.log('Admin login -> admin@dotcart.com / admin123');
  console.log('User login  -> talha@dotcart.com / talha123');
  await sequelize.close();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});