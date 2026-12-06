require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { sequelize } = require('./config/db');
const Product = require('./models/Product');

const OUT = path.join(__dirname, '..', 'frontend', 'public', 'products');
const EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

// sku -> product name
const ITEMS = {
  'DC-B01': 'ESP32 Starter Kit',
  'DC-B02': 'Mini Game Console',
  'DC-B03': 'Radio Pair',
  'DC-B04': 'LED Strip Kit',
  'DC-B05': 'Mini Robot Car',
  'DC-S01': 'Air Monitor',
  'DC-S02': 'Mini Oscilloscope',
  'DC-S03': 'Room Sensor Pack',
  'DC-S04': 'Plant Probe',
  'DC-S05': 'Heat Camera',
  'DC-D01': 'Dot Clock',
  'DC-D02': 'Fume Fan',
  'DC-D03': 'Helping Hands',
  'DC-D04': 'Mini Printer',
  'DC-D05': 'E-Ink Frame',
  'DC-A01': 'Pocket Synth',
  'DC-A02': 'Switch Tester',
  'DC-A03': 'USB Mic',
  'DC-C01': 'Tool Roll',
  'DC-C02': 'Cable Case',
};

if (process.argv.includes('--list')) {
  Object.entries(ITEMS).forEach(([sku, name]) => console.log(`${sku}.jpg  ->  ${name}`));
  process.exit(0);
}

const localFile = (sku) => EXTS.map((x) => sku + x).find((f) => fs.existsSync(path.join(OUT, f)));

(async () => {
  let db = false;
  try {
    await sequelize.authenticate();
    db = true;
  } catch {
    console.log('(database not reachable - start PostgreSQL and run this again to link the photos)');
  }

  let ok = 0;
  for (const [sku, name] of Object.entries(ITEMS)) {
    const file = localFile(sku);
    if (!file) {
      console.log(`- ${sku}  ${name}: no photo yet`);
      continue;
    }
    try {
      if (db) await Product.update({ image: `/products/${file}` }, { where: { sku } });
      console.log(`✓ ${sku}  ${name}  ->  ${file}`);
      ok++;
    } catch (e) {
      console.log(`✗ ${sku}  ${name}: ${e.message}`);
    }
  }

  console.log(`\n${ok}/${Object.keys(ITEMS).length} products now have a photo.`);
  if (ok < Object.keys(ITEMS).length) console.log('Missing ones: add them by hand (name the file <SKU>.jpg) or in Admin > Products > Edit > Upload image.');
  if (db) await sequelize.close();
})();