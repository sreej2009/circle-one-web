/**
 * MOCK PHOTOGRAPHY — licensed Unsplash stock used as stand-ins until the
 * Circle One Coimbatore shoot is delivered. Replace `src` values with
 * property CDN URLs; every component reads images from here or from data files.
 */
import { unsplash } from '@/lib/images'
import type { ImageAsset } from '@/types'

const img = (id: string, alt: string): ImageAsset => ({ src: unsplash(id), alt })

/** A photo stored in /public/locations. */
export const localImage = (file: string, alt: string): ImageAsset => ({ src: `${import.meta.env.BASE_URL}locations/${file}`, alt })

export const media = {
  hero: img('1529156069898-49953e39b3ac', 'A group of friends sitting together with arms around each other, looking out at the hills'),
  heroKodaikanal: localImage('kodaikanal-hero.webp', 'Terraced fields below a hill village near Kodaikanal'),
  heroOoty: localImage('ooty-hero.webp', 'Rows of tea bushes running up to tall trees near Ooty'),
  dormWood: img('1520277739336-7bf67edfa768', 'Wooden bunk beds with privacy curtains and fresh linen in a dorm'),
  dormWindow: img('1555854877-bab0e564b8d5', 'Metal bunk bed beside a large window with folded towels and a pedestal fan'),
  dormBright: img('1595576508898-0ad5c879a061', 'Bright shared room with beds in a row and teal accents'),
  privateRoom: img('1617098900591-3f90928e8c54', 'Private double room with plants, warm lighting and framed art'),
  privateRoomAlt: img('1522771739844-6a9f6d5f14af', 'Cosy double bed with a bedside lamp and grey linen'),
  readingLight: img('1590073242678-70ee3fc28e8e', 'Bedside reading light and books next to a freshly made bed'),
  washroom: img('1584622650111-993a426fbf0a', 'Clean washroom with glass shower, vanity and mirror'),
  lounge: img('1502672260266-1c1ef2d93688', 'Sunlit common lounge with sofas and plants'),
  loungeWhite: img('1524758631624-e2822e304c36', 'Airy common room with lounge chairs and a reading lamp'),
  kitchen: img('1556910103-1c02745aae4d', 'Guests cooking together in a shared kitchen'),
  cafe: img('1554118811-1e0d58224f24', 'Café seating with plants and big windows'),
  coffeeCheers: img('1495474472287-4d71bcdd2085', 'Three hands raising cups of coffee together'),
  meetPeople: img('1543269865-cbf427effbad', 'Friends talking and laughing around a table'),
  workTogether: img('1522202176988-66273c2fd55f', 'People working on laptops together at a shared table'),
  explore: img('1539635278303-d4002c07eae3', 'A group of travellers sharing a moment on a mountain trail'),
  joinEvents: img('1517457373958-b7bdd4587205', 'A lively crowd under string lights at an evening event'),
  backpacker: img('1503220317375-aaad61436b1b', 'Backpacker looking out over a lake surrounded by mountains'),
  dinnerTable: img('1528605248644-14dd04022da1', 'A long table of friends sharing dinner and laughing'),
  tent: img('1504280390367-361c6d9f38f4', 'View from inside a tent opening onto a forest'),
  van: img('1561361513-2d000a50f0dc', 'Vintage camper van parked by the sea'),
  journal: img('1452421822248-d4c2b47f0c81', 'Travel journal, camera and map on a wooden table'),
  hills: img('1469474968028-56623f02e42e', 'Sunlit hills and valleys at golden hour'),
  keralaBackwaters: img('1602216056096-3b40cc0c9944', 'Houseboat on a palm-lined Kerala backwater'),
  temple: img('1582510003544-4d00b7f74220', 'South Indian temple gopuram against an evening sky'),
  friendsSunset: img('1511632765486-a01980e01a18', 'Friends with arms around each other watching the sunset'),
  map: img('1488646953014-85cb44e25828', 'Map, backpack and travel essentials laid out for a trip'),
  mingle: img('1515169067868-5387ec356754', 'People chatting over drinks at an evening get-together'),
  dinnerLights: img('1527529482837-4698179dc6ce', 'Guests raising a toast under fairy lights'),
  mic: img('1511671782779-c97d3d27a1d4', 'A vintage microphone on stage with warm bokeh lights'),
  acoustic: img('1493225457124-a3eb161ffa5f', 'A performer on stage in front of the audience'),
  boardGame: img('1610890716171-6b1bb98ffd09', 'Board game pieces and dice on a table mid-game'),
  cards: img('1632501641765-e568d28b0015', 'Playing cards, dice and game tokens spread on a table'),
  paint: img('1460661419201-fd4cecdf8a8b', 'Well-used paint brushes covered in colour'),
  hike: img('1551632811-561732d1e306', 'Hikers walking a green mountain trail'),
  yoga: img('1506126613408-eca07ce68773', 'Person in a meditation pose at sunrise'),
  cycling: img('1517649763962-0c623066013b', 'A group of cyclists riding together on the road'),
  concert: img('1470229722913-7c0e2dbbafd3', 'Crowd facing a stage lit in warm light'),
  confetti: img('1492684223066-81342ee5ff30', 'Confetti falling over a crowd at a celebration'),
  workshop: img('1523240795612-9a054b0db644', 'People gathered around a table in a hands-on session'),
} as const
