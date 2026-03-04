export interface Address {
  id: string;
  line1: string;
  line2?: string;
  city: string;
  county?: string;
  postcode: string;
}

export const SW1A_1AA_ADDRESSES: Address[] = [
  { id: "addr_1", line1: "10 Downing Street", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_2", line1: "11 Downing Street", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_3", line1: "12 Downing Street", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_4", line1: "1 Horse Guards Road", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_5", line1: "Treasury Building", line2: "1 Horse Guards Road", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_6", line1: "Cabinet Office", line2: "70 Whitehall", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_7", line1: "Foreign Office", line2: "King Charles Street", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_8", line1: "Ministry of Defence", line2: "Main Building, Whitehall", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_9", line1: "Banqueting House", line2: "Whitehall", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_10", line1: "Horse Guards Parade", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_11", line1: "The Cenotaph", line2: "Whitehall", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
  { id: "addr_12", line1: "Dover House", line2: "Whitehall", city: "London", county: "Westminster", postcode: "SW1A 1AA" },
];

export const M1_1AE_ADDRESSES: Address[] = [
  { id: "addr_m1", line1: "1 Piccadilly", city: "Manchester", county: "Greater Manchester", postcode: "M1 1AE" },
  { id: "addr_m2", line1: "Piccadilly Gardens", city: "Manchester", county: "Greater Manchester", postcode: "M1 1AE" },
  { id: "addr_m3", line1: "3 Piccadilly Place", city: "Manchester", county: "Greater Manchester", postcode: "M1 1AE" },
  { id: "addr_m4", line1: "Gateway House", line2: "Piccadilly South", city: "Manchester", county: "Greater Manchester", postcode: "M1 1AE" },
];

export const BS1_4DJ_ADDRESSES: Address[] = [
  { id: "addr_b1", line1: "1 Temple Way", city: "Bristol", county: "Avon", postcode: "BS1 4DJ" },
  { id: "addr_b2", line1: "Cabot Circus", line2: "Glass Walk", city: "Bristol", county: "Avon", postcode: "BS1 4DJ" },
  { id: "addr_b3", line1: "Bristol Bus Station", line2: "Marlborough Street", city: "Bristol", county: "Avon", postcode: "BS1 4DJ" },
];
