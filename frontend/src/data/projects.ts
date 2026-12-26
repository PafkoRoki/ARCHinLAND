import IgorImage1 from '../assets/projekty/Igor1.1.jpg'
import IgorHover from '../assets/projekty/Igor1.0.jpg'
import IgorGarazImage from '../assets/projekty/Igor-garaz.1.jpg'
import IgorGarazHover from '../assets/projekty/Igor-garaz.0.jpg'
import IgorBlizniakImage from '../assets/projekty/Igor-blizniak.1.jpg'
import IgorBlizniakHover from '../assets/projekty/Igor-blizniak.0.jpg'
import IgorSzeregowiecImage from '../assets/projekty/Igor-szeregowiec.1.jpg'
import IgorSzeregowiecHover from '../assets/projekty/Igor-szeregowiec.0.jpg'
import DorotaImage1 from '../assets/projekty/Dorota1.1.jpg'
import DorotaHover from '../assets/projekty/Dorota1.0.jpg'
import DorotaBok from '../assets/projekty/Dorota1.2.jpg'
import nastjaImage1 from '../assets/projekty/Nastja1.1.jpg'
import NastjaHover from '../assets/projekty/Nastja1.0.jpg'
import NastjaGarazImage from '../assets/projekty/Nastja-garaz.1.jpg'
import NastjaGarazHover from '../assets/projekty/Nastja-garaz.0.jpg'
import NastjaBlizniakImage from '../assets/projekty/Nastja-blizniak.1.jpg'
import NastjaBlizniakHover from '../assets/projekty/Nastja-blizniak.0.jpg'
import NastjaSzeregowiecImage from '../assets/projekty/Nastja-szeregowiec.1.jpg'
import NastjaSzeregowiecHover from '../assets/projekty/Nastja-szeregowiec.0.jpg'
import ErykHover from '../assets/projekty/Eryk1.0.jpg'
import ErykBok from '../assets/projekty/Eryk1.2.jpg'
import ErykSalon from '../assets/projekty/Eryk-salon.jpg'
import ErykGarazHover from '../assets/projekty/Eryk-garaz.0.jpg'
import ErykBlizniakHover from '../assets/projekty/Eryk-blizniak.0.jpg'
import ErykSzeregowiecHover from '../assets/projekty/Eryk-szeregowiec.0.jpg'
import ErykThumb from '../assets/projekty/Eryk1.1.jpg'
import ErykGarazThumb from '../assets/projekty/Eryk-garaz.1.jpg'
import ErykBlizniakThumb from '../assets/projekty/Eryk-blizniak.1.jpg'
import ErykSzeregowiecThumb from '../assets/projekty/Eryk-szeregowiec.1.jpg'
import ErykSzeregowiecGora from '../assets/projekty/Eryk-szeregowiec.2.jpg'
import ErykSzeregowiecBok from '../assets/projekty/Eryk-szeregowiec.3.jpg'
import DarekImage1 from '../assets/projekty/Darek1.1.jpg'
import DarekHover from '../assets/projekty/Darek1.0.jpg'
import DarekBok from '../assets/projekty/Darek1.2.jpg'
import BorysImage1 from '../assets/projekty/Borys1.1.jpg'
import BorysHover from '../assets/projekty/Borys1.0.jpg'
import BorysGarazImage from '../assets/projekty/Borys-garaz.1.jpg'
import BorysGarazHover from '../assets/projekty/Borys-garaz.0.jpg'
import BorysBlizniakImage from '../assets/projekty/Borys-blizniak.1.jpg'
import BorysBlizniakHover from '../assets/projekty/Borys-blizniak.0.jpg'
import BorysSzeregowiecImage from '../assets/projekty/Borys-szeregowiec.1.jpg'
import BorysSzeregowiecHover from '../assets/projekty/Borys-szeregowiec.0.jpg'

/** Punkt na działce [m]: x w prawo, y w głąb działki. */
export type Point = [number, number];

/** Rysunek z podpisem, np. "Przekrój". */
export interface Drawing {
  src: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  // Etykieta na karcie. "do 70m²" tylko dla domów o pow. zabudowy do 70 m².
  // Wersje z garażem, bliźniak i szeregowiec dostają swoją etykietę w withVariants.
  category:
    | "do 70m²" | "Tradycyjny" | "Stodoła" | "Parterowy" | "Strzecha"
    | "Z garażem" | "Bliźniak" | "Szeregowiec";

  image: string;
  // Drugie zdjęcie na karcie w katalogu, pokazywane po najechaniu (to samo ujęcie). Opcjonalne.
  imageHover?: string;

  usableArea: number;
  buildingArea: number;
  residentialArea: number;
  totalArea: number;

  floors: number | "Antresola";
  rooms: number;

  roofType: "▲" | "◆" | "▬";
  roofAngle: number;

  garage: 0 | 1 | 2;

  plotWidth: number;
  plotLength: number;

  standard: "WT 2021" | "Energooszczędny";

  description?: string;

  // ----- Karta projektu (układ jak archi-projekt.com.pl) — wszystko opcjonalne,
  // brakujące pola/sekcje po prostu się nie wyświetlą.

  // Krótka lista pomieszczeń, np. "3 pokoje, łazienka, kuchnia z jadalnią, garderoba"
  roomsSummary?: string;

  // Zestawienie pomieszczeń per kondygnacja (sekcja "Rzuty").
  // plan = obrazek rzutu, area = metraż (bez niego sama nazwa), extraArea = pow. całkowita w nawiasie.
  floorRooms?: {
    name: string; // "Parter", "Poddasze", "Piętro"...
    plan?: string;
    rooms: { name: string; area?: number; extraArea?: number }[];
  }[];

  // Sekcja "Technologia i konstrukcja" (kąt dachu bierze się z roofAngle)
  technology?: {
    walls?: string;          // Ściany
    ceiling?: string;        // Strop
    roofCovering?: string;   // Pokrycie dachu
    roofInsulation?: string; // Ocieplenie poddasza / dachu
    wallInsulation?: string; // Ocieplenie ścian
    plaster?: string;        // Tynk
    foundation?: string;     // Fundamenty
    heating?: string;        // Ogrzewanie
  };

  // Sekcja "Powierzchnie i wymiary" (m², m³, m)
  garageArea?: number;
  boilerRoomArea?: number;
  atticArea?: number;
  terraceArea?: number;
  netArea?: number;
  roofArea?: number;
  heatedVolume?: number;
  houseSize?: [number, number]; // wymiary budynku po obrysie ścian [m]
  buildingHeight?: number;
  eavesHeight?: number;

  // Sekcja "Działka i elewacje": plan zagospodarowania działki (elewacje biorą się z gallery.elevations).
  // Bez obrazka pokazuje się schemat z minimalnymi wymiarami działki.
  plotImage?: string;
  // Obrys zabudowy na schemacie działki [m]: punkty od lewego dolnego rogu działki, droga na dole.
  footprint?: Point[];
  // Zadaszenia na schemacie działki [m], linia przerywana; łamane otwarte, kończą się na ścianach domu.
  canopies?: Point[][];

  // Szacunkowe koszty budowy [zł], systemem zleconym: [minimalne, średnie] dla każdego etapu i rok wyceny.
  // Wyliczone z ilości w modelu Revit (arkusz "Kosztorys SSZ, dom z Catalog.rvt" na Dysku, folder 0_Projekty gotowe).
  costs?: {
    year: string;
    shell: [number, number];         // I. Stan surowy zamknięty
    finishing: [number, number];     // II. Roboty wykończeniowe
    installations: [number, number]; // III. Instalacje
  };

  gallery: {
    visualizations: string[];
    floorPlans: Drawing[]; // rysunki pod rzutami kondygnacji: dach, przekrój, aksonometrie
    elevations: Drawing[];
  };

  // Pełny URL embed ze Sketchfaba (przycisk "Embed" -> skopiuj src z iframe),
  // np. "https://sketchfab.com/models/<UID>/embed". Opcjonalne.
  sketchfabUrl?: string;

  // URL do PDF z rysunkami (z watermarkiem) do pobrania
  drawingsPdfUrl?: string;

  // Wersje domu (patrz withVariants niżej): family = slug wersji podstawowej
  family?: string;
  variant?: Variant;
}

// Domy z katalogu mają po 4 wersje. Każda wersja to osobna karta i osobny adres:
//   /projekty/eryk, /projekty/eryk-z-garazem, /projekty/eryk-blizniak, /projekty/eryk-szeregowiec
export type Variant = "podstawowy" | "garaz" | "blizniak" | "szeregowiec";

export const VARIANTS: Variant[] = ["podstawowy", "garaz", "blizniak", "szeregowiec"];

export const VARIANT_LABELS: Record<Variant, string> = {
  podstawowy: "Podstawowy",
  garaz: "Z garażem",
  blizniak: "Bliźniak",
  szeregowiec: "Szeregowiec",
};

const VARIANT_CATEGORY: Record<Exclude<Variant, "podstawowy">, Project["category"]> = {
  garaz: "Z garażem",
  blizniak: "Bliźniak",
  szeregowiec: "Szeregowiec",
};

const VARIANT_NAME: Record<Variant, string> = {
  podstawowy: "",
  garaz: " z garażem",
  blizniak: " bliźniak",
  szeregowiec: " szeregowiec",
};

const VARIANT_SLUG: Record<Variant, string> = {
  podstawowy: "",
  garaz: "-z-garazem",
  blizniak: "-blizniak",
  szeregowiec: "-szeregowiec",
};

const VARIANT_ID: Record<Variant, string> = {
  podstawowy: "",
  garaz: "-g",
  blizniak: "-b",
  szeregowiec: "-s",
};

/** Adres osadzenia modelu ze Sketchfaba (konto ARCHinLAND) po jego identyfikatorze. */
const sketchfab = (uid: string) =>
  `https://sketchfab.com/models/${uid}/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark`;

/** Własne zdjęcie wersji: zdjęcie na karcie i pierwsza wizualizacja w galerii; dalej dodatkowe ujęcia (z góry, z boku). */
const photo = (image: string, ...shots: string[]): Partial<Project> => ({
  image,
  imageHover: undefined, // szary render tylko własny, nie z wersji podstawowej
  gallery: { visualizations: [image, ...shots], floorPlans: [], elevations: [] },
});

// Garaż jest ten sam we wszystkich domach z wersjami [m²]. Mają go wersje: z garażem, bliźniak i szeregowiec
// (dane jednego segmentu). Pow. zabudowy tych wersji to buildingAreaWithGarage danego domu (obrys z Catalog.dwg).
const GARAGE_USABLE_AREA = 29.82;

// Minimalna działka [m]: szerokość wzdłuż drogi i głębokość. Obrysy z Catalog.dwg są w tym takie same dla
// Eryka, Igora, Borysa i Nastji. Do granicy: 4 m od ściany z oknami, 3 m od ściany bez okien (WT, par. 12).
// Lewa ściana domu, front i tył (także tył garażu) mają okna, prawa ściana domu i bok garażu nie.
// Szerokość: podstawowy 4 + 7,88 + 3; z garażem 4 + 12,08 + 3; bliźniak 4 + 12,08 (garaż w granicy);
// szeregowiec 12,08 (segment środkowy, obie ściany w granicy).
// Głębokość: podstawowy 4 + 8,68 + 4; z garażem o 1 m więcej, bo garaż wystaje za tylną ścianę domu.
const MIN_PLOT: Record<Variant, Pick<Project, "plotWidth" | "plotLength">> = {
  podstawowy: { plotWidth: 14.88, plotLength: 16.68 },
  garaz: { plotWidth: 19.08, plotLength: 17.68 },
  blizniak: { plotWidth: 16.08, plotLength: 17.68 },
  szeregowiec: { plotWidth: 12.08, plotLength: 17.68 },
};

// Obrysy zabudowy z Catalog.dwg [m], punkt 0,0 = lewy przedni róg domu (bez ścianek bocznych).
// Eryk i Borys mają prosty obrys, Igor i Nastja mają ścianki boczne wysunięte o 1 m. Pole obrysu = pow. zabudowy.
type Outlines = { basic: Point[]; withGarage: Point[] };

const GARAGE_OUTLINE: Point[] = [
  [7.34, 8.68], [7.34, 9.68], [12.08, 9.68], [12.08, -1], [11.54, -1], [11.54, 1.26], [7.88, 1.26], [7.88, 0],
];

const OUTLINE_PLAIN: Outlines = {
  basic: [[0, 0], [0, 8.68], [7.88, 8.68], [7.88, 0]],
  withGarage: [[0, 0], [0, 8.68], ...GARAGE_OUTLINE],
};

const OUTLINE_SIDE_WALLS: Outlines = {
  basic: [[0, -1], [0, 8.68], [7.43, 8.68], [7.43, 9.68], [7.88, 9.68], [7.88, 0], [0.45, 0], [0.45, -1]],
  withGarage: [[0, -1], [0, 8.68], ...GARAGE_OUTLINE, [0.45, 0], [0.45, -1]],
};

// Zadaszenia z Catalog.dwg [m], warstwa "0_00 ZADASZENIE", ten sam punkt 0,0 co w obrysach.
// Takie same w Eryku, Igorze, Borysie i Nastji: nad wejściem (z garażem sięga do garażu) i narożne nad tarasem.
const CANOPY_ENTRANCE: Point[] = [[7.88, 0], [7.88, -1], [4.88, -1], [4.88, 0]];
const CANOPY_ENTRANCE_GARAGE: Point[] = [[11.54, -1], [4.88, -1], [4.88, 0]];
const CANOPY_TERRACE: Point[] = [[0, 4.68], [-1.5, 4.68], [-1.5, 10.48], [3.3, 10.48], [3.3, 8.68]];
// Szeregowiec: lewa ściana stoi w granicy, więc zostaje tylko część za domem.
const CANOPY_TERRACE_ROW: Point[] = [[0, 8.68], [0, 10.48], [3.3, 10.48], [3.3, 8.68]];

const CANOPIES: Record<Variant, Point[][]> = {
  podstawowy: [CANOPY_ENTRANCE, CANOPY_TERRACE],
  garaz: [CANOPY_ENTRANCE_GARAGE, CANOPY_TERRACE],
  blizniak: [CANOPY_ENTRANCE_GARAGE, CANOPY_TERRACE],
  szeregowiec: [CANOPY_ENTRANCE_GARAGE, CANOPY_TERRACE_ROW],
};

/** Ustawia obrys na działce: front domu 4 m od drogi, lewa ściana 4 m od granicy (w szeregowcu w granicy). */
const placeOnPlot = (points: Point[], variant: Variant): Point[] => {
  const left = variant === "szeregowiec" ? 0 : 4;
  return points.map(([x, y]): Point => [x + left, y + 4]);
};

/**
 * Z wersji podstawowej robi 4 wersje domu. Każda bierze dane podstawowej, a różnice wpisuje się
 * w `overrides` (np. inna powierzchnia, zdjęcie, rysunki dla bliźniaka).
 * Rysunki i PDF podstawowej wersji zostają tylko przy niej, bo dotyczą wolnostojącego domu bez garażu;
 * pozostałe wersje pokazują swoje rysunki dopiero, gdy wpisze się je w overrides.
 * Dopóki wersja nie ma własnego zdjęcia, pokazuje zdjęcie podstawowej.
 */
function withVariants(
  base: Omit<Project, "plotWidth" | "plotLength"> & { buildingAreaWithGarage: number },
  outlines: Outlines,
  overrides: Partial<Record<Variant, Partial<Project>>> = {}
): Project[] {
  return VARIANTS.map((variant) => {
    const own: Partial<Project> =
      variant === "podstawowy"
        ? {}
        : {
            category: VARIANT_CATEGORY[variant],
            garage: 1,
            garageArea: GARAGE_USABLE_AREA,
            buildingArea: base.buildingAreaWithGarage,
            floorRooms: undefined,
            plotImage: undefined,
            drawingsPdfUrl: undefined,
            // Kosztorys jest tylko dla wersji podstawowej (model Catalog.rvt)
            costs: undefined,
            gallery: { visualizations: base.gallery.visualizations, floorPlans: [], elevations: [] },
          };
    return {
      ...base,
      ...own,
      ...MIN_PLOT[variant],
      footprint: placeOnPlot(variant === "podstawowy" ? outlines.basic : outlines.withGarage, variant),
      canopies: CANOPIES[variant].map((canopy) => placeOnPlot(canopy, variant)),
      ...overrides[variant],
      id: base.id + VARIANT_ID[variant],
      name: base.name + VARIANT_NAME[variant],
      slug: base.slug + VARIANT_SLUG[variant],
      family: base.slug,
      variant,
    };
  });
}

export const projects: Project[] = [
  {
    id: "d-002",
    name: "DAREK",
    slug: "darek",
    category: "Stodoła",
    image: DarekImage1,
    imageHover: DarekHover,
    usableArea: 91.09,
    buildingArea: 89.60,
    residentialArea: 91.09,
    totalArea: 91.09,
    floors: "Antresola",
    rooms: 3,
    roofType: "▲",
    roofAngle: 35,
    garage: 0,
    plotWidth: 22,
    plotLength: 30,
    standard: "WT 2021",    
    sketchfabUrl: "https://sketchfab.com/models/a5fc11f5aba9452385b4ca74a2b8137b/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",    
    gallery: {
      visualizations: [DarekImage1, DarekBok],
      floorPlans: [],
      elevations: [],
    },
  },

  {
    id: "d-001",
    name: "DOROTA",
    slug: "dorota",
    category: "Strzecha",
    image: DorotaImage1,
    imageHover: DorotaHover,
    usableArea: 144.72,
    buildingArea: 82.80, // 7,20 x 11,50 m
    houseSize: [7.2, 11.5],
    residentialArea: 144.72,
    totalArea: 93.77,
    floors: 2,
    rooms: 5,
    roofType: "▲",
    roofAngle: 45,
    garage: 0,
    // Dłuższy bok z wejściem stoi od drogi. Ze wszystkich stron są okna, więc po 4 m do każdej granicy.
    plotWidth: 19.5,
    plotLength: 15.2,
    footprint: [[4, 4], [4, 11.2], [15.5, 11.2], [15.5, 4]],
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/3dec385d67934b17b1039550c07298e1/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [DorotaImage1, DorotaBok],
      floorPlans: [],
      elevations: [],
    },
    // metraże pomieszczeń (area) i rzut poddasza do uzupełnienia
    floorRooms: [
      {
        name: "Parter",
        plan: "/projekty/dorota/rysunki/01.webp",
        rooms: [
          { name: "Salon z jadalnią i kuchnią" },
          { name: "Sypialnia" },
          { name: "Łazienka" },
          { name: "Wiatrołap" },
          { name: "Schowek pod schodami" },
        ],
      },
    ],
  },

  ...withVariants({
    id: "e-001",
    name: "ERYK",
    slug: "eryk",
    category: "do 70m²",
    image: ErykThumb,
    imageHover: ErykHover,
    usableArea: 95.42,
    buildingArea: 68.40,
    buildingAreaWithGarage: 105.52,
    residentialArea: 95.42,
    totalArea: 93.77,
    floors: 2,
    rooms: 3,
    roofType: "▬",
    roofAngle: 5,
    garage: 0,
    standard: "WT 2021",
    costs: {
      year: "2026",
      shell: [284400, 348200],
      finishing: [114200, 140200],
      installations: [78000, 95500],
    },
    sketchfabUrl: "https://sketchfab.com/models/f031c0e298f74d72bffa57cc8f346c1b/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [ErykThumb, ErykBok, ErykSalon],
      floorPlans: [
        { src: "/projekty/eryk/rysunki/05.webp", name: "Rzut dachu" },
        { src: "/projekty/eryk/rysunki/06.webp", name: "Przekrój" },
        { src: "/projekty/eryk/rysunki/07.webp", name: "Przekrój 3D" },
        { src: "/projekty/eryk/rysunki/02.webp", name: "Aksonometria parteru" },
        { src: "/projekty/eryk/rysunki/04.webp", name: "Aksonometria piętra" },
        { src: "/projekty/eryk/rysunki/12.webp", name: "Widok z góry" },
      ],
      elevations: [
        { src: "/projekty/eryk/rysunki/08.webp", name: "Elewacja 1" },
        { src: "/projekty/eryk/rysunki/09.webp", name: "Elewacja 2" },
        { src: "/projekty/eryk/rysunki/10.webp", name: "Elewacja 3" },
        { src: "/projekty/eryk/rysunki/11.webp", name: "Elewacja 4" },
      ],
    },
    // metraże pomieszczeń do uzupełnienia (area)
    floorRooms: [
      {
        name: "Parter",
        plan: "/projekty/eryk/rysunki/01.webp",
        rooms: [
          { name: "Salon z jadalnią i kuchnią" },
          { name: "Łazienka" },
          { name: "Hol" },
          { name: "Wiatrołap" },
        ],
      },
      {
        name: "Piętro",
        plan: "/projekty/eryk/rysunki/03.webp",
        rooms: [
          { name: "Sypialnia" },
          { name: "Sypialnia" },
          { name: "Sypialnia" },
          { name: "Łazienka" },
          { name: "Hol" },
        ],
      },
    ],
    drawingsPdfUrl: "/projekty/eryk/Eryk-rysunki.pdf",
  }, OUTLINE_PLAIN, {
    garaz: { ...photo(ErykGarazThumb, ErykSalon), imageHover: ErykGarazHover, sketchfabUrl: sketchfab("27db819af7ed47c5a51f2d3c60287f42") },
    blizniak: { ...photo(ErykBlizniakThumb, ErykSalon), imageHover: ErykBlizniakHover, sketchfabUrl: sketchfab("9428a9ac0e604b169f5aa740f9d9b25b") },
    szeregowiec: { ...photo(ErykSzeregowiecThumb, ErykSzeregowiecGora, ErykSzeregowiecBok, ErykSalon), imageHover: ErykSzeregowiecHover, sketchfabUrl: sketchfab("6407c0561baa4ca0ba9b9261698930c3") },
  }),

  ...withVariants({
    id: "i-001",
    name: "IGOR",
    slug: "igor",
    category: "do 70m²",
    image: IgorImage1,
    imageHover: IgorHover,
    usableArea: 95.42,
    buildingArea: 69.30,
    buildingAreaWithGarage: 105.97,
    residentialArea: 95.42,
    totalArea: 93.77,
    floors: 2,
    rooms: 3,
    roofType: "▲",
    roofAngle: 45,
    garage: 0,
    boilerRoomArea: 5.74,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/ee3ad68e9bd242ea980e04a0d437ad9d/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [IgorImage1],
      floorPlans: [],
      elevations: [],
    },
  }, OUTLINE_SIDE_WALLS, {
    garaz: { ...photo(IgorGarazImage), imageHover: IgorGarazHover },
    blizniak: { ...photo(IgorBlizniakImage), imageHover: IgorBlizniakHover, sketchfabUrl: sketchfab("4aad425d335b482b89b87696461f08bd") },
    szeregowiec: { ...photo(IgorSzeregowiecImage), imageHover: IgorSzeregowiecHover, sketchfabUrl: sketchfab("e6ea181b1cc4450a83f27f4236204b0a") },
  }),

  ...withVariants({
    id: "b-001",
    name: "BORYS",
    slug: "borys",
    category: "do 70m²",
    image: BorysImage1,
    imageHover: BorysHover,
    usableArea: 95.42,
    buildingArea: 68.40,
    buildingAreaWithGarage: 105.52,
    residentialArea: 95.42,
    totalArea: 93.77,
    floors: 2,
    rooms: 3,
    roofType: "▲",
    roofAngle: 40,
    garage: 0,
    standard: "WT 2021",
    sketchfabUrl: sketchfab("eee6c4333c9c4a588641c4afdc9ec1ad"),
    gallery: {
      visualizations: [BorysImage1],
      floorPlans: [],
      elevations: [],
    },
  }, OUTLINE_PLAIN, {
    garaz: { ...photo(BorysGarazImage), imageHover: BorysGarazHover, sketchfabUrl: sketchfab("01c216d79d5144a2b156ea12f1a5387d") },
    blizniak: { ...photo(BorysBlizniakImage), imageHover: BorysBlizniakHover, sketchfabUrl: sketchfab("1efe0e6842bb4ed6b70002f1484f770a") },
    szeregowiec: { ...photo(BorysSzeregowiecImage), imageHover: BorysSzeregowiecHover, sketchfabUrl: sketchfab("f5818c9fa08c45d08c59ef0acbd6597b") },
  }),

  ...withVariants({
    id: "n-001",
    name: "NASTJA",
    slug: "nastja",
    category: "do 70m²",
    image: nastjaImage1,
    imageHover: NastjaHover,
    usableArea: 95.42,
    buildingArea: 69.30,
    buildingAreaWithGarage: 105.97,
    residentialArea: 95.42,
    totalArea: 93.77,
    floors: 2,
    rooms: 3,
    roofType: "▲",
    roofAngle: 30,
    garage: 0,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/070bb56b3d4347e081efe243e89d1506/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [nastjaImage1],
      floorPlans: [],
      elevations: [],
    },
  }, OUTLINE_SIDE_WALLS, {
    garaz: { ...photo(NastjaGarazImage), imageHover: NastjaGarazHover },
    blizniak: { ...photo(NastjaBlizniakImage), imageHover: NastjaBlizniakHover, sketchfabUrl: sketchfab("c321a51408534476be549744cc740380") },
    szeregowiec: { ...photo(NastjaSzeregowiecImage), imageHover: NastjaSzeregowiecHover, sketchfabUrl: sketchfab("bde3592fada8476785199cd50f27a119") },
  }),
]
// Stan deweloperski = suma trzech etapów: [minimalne, średnie]
export function developerCost(costs: NonNullable<Project["costs"]>): [number, number] {
  return [0, 1].map((i) => costs.shell[i] + costs.finishing[i] + costs.installations[i]) as [number, number];
}

// Koszt w tysiącach zł, bez myślników: "od 477 tys. zł"
export function costFrom(min: number): string {
  return `od ${Math.round(min / 1000).toLocaleString("pl-PL")}\u00a0tys.\u00a0zł`;
}
