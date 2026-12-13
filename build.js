// Joins PM2.5 values (read from the GISTDA "เช็คฝุ่น" screenshots, 13 Dec 2026 08:00) to open boundaries
// and writes data/pm25-data.js for the web map. Run: node build.js
const fs = require('fs');

const provincePM = {
  'ชัยนาท': 55.7, 'ปทุมธานี': 54.7, 'นครปฐม': 53.4, 'นนทบุรี': 51.8, 'ชลบุรี': 51.8,
  'สมุทรสาคร': 50.6, 'บุรีรัมย์': 50.4, 'พระนครศรีอยุธยา': 50.0, 'สุโขทัย': 49.5, 'สุพรรณบุรี': 49.5,
  'อ่างทอง': 49.2, 'กรุงเทพมหานคร': 49.1, 'พิษณุโลก': 49.0, 'สมุทรสงคราม': 48.8,
};

const districtPM = {
  'ดอนเมือง': 58.8, 'สายไหม': 57.7, 'บางเขน': 54.5, 'หลักสี่': 54.5, 'คลองสามวา': 53.3, 'ทวีวัฒนา': 52.0,
  'หนองแขม': 51.9, 'บางแค': 51.4, 'ลาดพร้าว': 51.0, 'คันนายาว': 50.8, 'บางบอน': 50.5, 'จตุจักร': 50.5,
  'ตลิ่งชัน': 50.5, 'บางซื่อ': 50.0, 'บึงกุ่ม': 49.7, 'มีนบุรี': 49.7, 'หนองจอก': 49.4, 'ภาษีเจริญ': 49.3,
  'บางพลัด': 48.7, 'บางกอกน้อย': 48.7, 'บางขุนเทียน': 47.7, 'ดุสิต': 47.6, 'บางกอกใหญ่': 47.5, 'จอมทอง': 47.5,
  'พระนคร': 47.2, 'พญาไท': 47.0, 'วังทองหลาง': 46.9, 'ธนบุรี': 46.6, 'ลาดกระบัง': 46.6, 'ดินแดง': 46.6,
  'ป้อมปราบศัตรูพ่าย': 46.4, 'สะพานสูง': 46.3, 'บางกะปิ': 46.2, 'สัมพันธวงศ์': 45.9, 'ห้วยขวาง': 45.9,
  'ราชเทวี': 45.7, 'คลองสาน': 45.6, 'ราษฎร์บูรณะ': 45.0, 'ปทุมวัน': 45.0, 'บางคอแหลม': 44.8, 'บางรัก': 44.7,
  'ทุ่งครุ': 44.7, 'สาทร': 44.0, 'วัฒนา': 43.4, 'ยานนาวา': 43.2, 'สวนหลวง': 42.8, 'คลองเตย': 42.8,
  'ประเวศ': 42.2, 'พระโขนง': 41.4, 'บางนา': 41.0,
};

const round = (c) => (typeof c[0] === 'number' ? c.map((v) => +v.toFixed(4)) : c.map(round));
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const norm = (s) => String(s).replace(/^(จังหวัด|เขต)/, '').trim();

const provRaw = load('data/provinces_raw.geojson');
const used = new Set();
const provinces = {
  type: 'FeatureCollection',
  features: provRaw.features.map((f) => {
    const th = norm(f.properties.pro_th);
    const pm = provincePM[th];
    if (pm !== undefined) used.add(th);
    return {
      type: 'Feature',
      properties: { code: f.properties.pro_code, th, en: f.properties.pro_en, pm: pm ?? null },
      geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) },
    };
  }),
};
const missP = Object.keys(provincePM).filter((k) => !used.has(k));

const distRaw = load('data/districts_raw.geojson');
const usedD = new Set();
const districts = {
  type: 'FeatureCollection',
  features: distRaw.features
    .filter((f) => String(f.properties.pro_code) === '10')
    .map((f) => {
      const th = norm(f.properties.amp_th);
      const pm = districtPM[th];
      if (pm !== undefined) usedD.add(th);
      return {
        type: 'Feature',
        properties: { code: f.properties.amp_code, th, en: f.properties.amp_en, pm: pm ?? null },
        geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) },
      };
    }),
};
const missD = Object.keys(districtPM).filter((k) => !usedD.has(k));

console.log('provinces', provinces.features.length, 'with PM', used.size, 'unmatched', missP);
console.log('BKK districts', districts.features.length, 'with PM', usedD.size, 'unmatched', missD);
console.log('districts w/o PM', districts.features.filter((f) => f.properties.pm === null).map((f) => f.properties.th));

fs.writeFileSync(
  'data/pm25-data.js',
  `window.PM25_PROVINCES=${JSON.stringify(provinces)};\nwindow.PM25_BKK_DISTRICTS=${JSON.stringify(districts)};\n`
);
