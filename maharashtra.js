// RentMitra: Maharashtra districts and main towns. Add more towns here any time.
export const STATE = 'Maharashtra';
export const DISTRICTS = {
  'Ahilyanagar': ['Ahilyanagar', 'Shirdi', 'Sangamner', 'Kopargaon', 'Shrirampur', 'Rahuri'],
  'Akola': ['Akola', 'Akot', 'Balapur', 'Murtijapur'],
  'Amravati': ['Amravati', 'Achalpur', 'Anjangaon', 'Morshi'],
  'Beed': ['Beed', 'Ambajogai', 'Georai', 'Parli'],
  'Bhandara': ['Bhandara', 'Tumsar', 'Sakoli'],
  'Buldhana': ['Buldhana', 'Khamgaon', 'Malkapur', 'Chikhli'],
  'Chandrapur': ['Chandrapur', 'Ballarpur', 'Warora', 'Bhadravati'],
  'Chhatrapati Sambhajinagar': ['Chhatrapati Sambhajinagar', 'Paithan', 'Gangapur', 'Vaijapur'],
  'Dharashiv': ['Dharashiv', 'Tuljapur', 'Omerga', 'Paranda'],
  'Dhule': ['Dhule', 'Shirpur', 'Dondaicha'],
  'Gadchiroli': ['Gadchiroli', 'Armori', 'Aheri'],
  'Gondia': ['Gondia', 'Tirora', 'Arjuni Morgaon'],
  'Hingoli': ['Hingoli', 'Basmat', 'Kalamnuri'],
  'Jalgaon': ['Jalgaon', 'Bhusawal', 'Chalisgaon', 'Amalner', 'Pachora'],
  'Jalna': ['Jalna', 'Bhokardan', 'Partur'],
  'Kolhapur': ['Kolhapur', 'Jaysingpur', 'Ichalkaranji', 'Kagal', 'Gadhinglaj', 'Shirol', 'Kurundwad', 'Hatkanangle'],
  'Latur': ['Latur', 'Udgir', 'Ahmedpur', 'Nilanga'],
  'Mumbai City': ['Mumbai (South)', 'Dadar', 'Byculla', 'Colaba'],
  'Mumbai Suburban': ['Andheri', 'Borivali', 'Bandra', 'Kurla', 'Ghatkopar', 'Mulund', 'Goregaon'],
  'Nagpur': ['Nagpur', 'Kamptee', 'Hingna', 'Katol'],
  'Nanded': ['Nanded', 'Bhokar', 'Kinwat', 'Deglur'],
  'Nandurbar': ['Nandurbar', 'Shahada', 'Taloda'],
  'Nashik': ['Nashik', 'Malegaon', 'Sinnar', 'Igatpuri', 'Manmad', 'Yeola'],
  'Palghar': ['Palghar', 'Vasai', 'Virar', 'Dahanu', 'Boisar'],
  'Parbhani': ['Parbhani', 'Gangakhed', 'Pathri'],
  'Pune': ['Pune', 'Pimpri-Chinchwad', 'Baramati', 'Talegaon', 'Chakan', 'Hadapsar', 'Shirur'],
  'Raigad': ['Alibag', 'Panvel', 'Karjat', 'Pen', 'Khopoli', 'Mahad'],
  'Ratnagiri': ['Ratnagiri', 'Chiplun', 'Khed', 'Rajapur'],
  'Sangli': ['Sangli', 'Miraj', 'Tasgaon', 'Islampur', 'Vita'],
  'Satara': ['Satara', 'Karad', 'Wai', 'Phaltan', 'Mahabaleshwar'],
  'Sindhudurg': ['Kudal', 'Sawantwadi', 'Malvan', 'Kankavli'],
  'Solapur': ['Solapur', 'Pandharpur', 'Barshi', 'Akkalkot'],
  'Thane': ['Thane', 'Kalyan', 'Dombivli', 'Ulhasnagar', 'Bhiwandi', 'Ambernath', 'Badlapur', 'Navi Mumbai'],
  'Wardha': ['Wardha', 'Hinganghat', 'Arvi'],
  'Washim': ['Washim', 'Karanja', 'Mangrulpir'],
  'Yavatmal': ['Yavatmal', 'Pusad', 'Wani', 'Darwha']
};
export const DISTRICT_NAMES = Object.keys(DISTRICTS).sort();
// Used for old listings that have no district saved yet.
export function districtOfCity(city) {
  for (const d of DISTRICT_NAMES) if (DISTRICTS[d].includes(city)) return d;
  return '';
}

// Taluka (तालुका) levels. Kolhapur district has these 12 talukas.
export const KOLHAPUR_TALUKAS = ['Karveer', 'Gadhinglaj', 'Bhudargad', 'Panhala', 'Kagal', 'Shirol', 'Hatkanangale', 'Ajara', 'Chandgad', 'Gaganbawada', 'Radhanagari', 'Shahuwadi'];
// Taluka of each town. Add more towns here as you add them to DISTRICTS.
const TALUKA_OF_CITY = {
  'Kolhapur': 'Karveer', 'Jaysingpur': 'Shirol', 'Shirol': 'Shirol',
  'Ichalkaranji': 'Hatkanangale', 'Hatkanangle': 'Hatkanangale',
  'Kagal': 'Kagal', 'Gadhinglaj': 'Gadhinglaj',
};
export function talukaOf(city) { return TALUKA_OF_CITY[city] || ''; }
