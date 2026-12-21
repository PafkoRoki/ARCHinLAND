import IgorImage1 from '../assets/projekty/Igor1.jpg'
import IgorGarazImage from '../assets/projekty/Igor-garaz.jpg'
import IgorBlizniakImage from '../assets/projekty/Igor-blizniak.jpg'
import IgorSzeregowiecImage from '../assets/projekty/Igor-szeregowiec.jpg'
import DorotaImage1 from '../assets/projekty/Dorota1.1.jpg'
import DorotaHover from '../assets/projekty/Dorota1.0.jpg'
import DorotaBok from '../assets/projekty/Dorota1.2.jpg'
import nastjaImage1 from '../assets/projekty/Nastja1.jpg'
import NastjaGarazImage from '../assets/projekty/Nastja-garaz.jpg'
import NastjaBlizniakImage from '../assets/projekty/Nastja-blizniak.jpg'
import NastjaSzeregowiecImage from '../assets/projekty/Nastja-szeregowiec.jpg'
import ErykHover from '../assets/projekty/Eryk1.0.jpg'
import ErykBok from '../assets/projekty/Eryk1.2.jpg'
import ErykImage6 from '../assets/projekty/Eryk6.jpg'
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
import BorysImage1 from '../assets/projekty/Borys1.jpg'
import BorysGarazImage from '../assets/projekty/Borys-garaz.jpg'
import BorysBlizniakImage from '../assets/projekty/Borys-blizniak.jpg'
import BorysSzeregowiecImage from '../assets/projekty/Borys-szeregowiec.jpg'

export interface Project {
  id: string;
  name: string;
  slug: string;
  category: "do 70m²" | "Tradycyjny" | "Stodoła" | "Parterowy" | "Strzecha";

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
  // plan = obrazek rzutu (np. ErykImage2), extraArea = pow. całkowita w nawiasie.
  floorRooms?: {
    name: string; // "Parter", "Poddasze", "Piętro"...
    plan?: string;
    rooms: { name: string; area: number; extraArea?: number }[];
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
  buildingHeight?: number;
  eavesHeight?: number;

  // Sekcja "Działka i elewacje": plan zagospodarowania działki (elewacje biorą się z gallery.elevations).
  // Bez obrazka pokazuje się schemat z minimalnymi wymiarami działki.
  plotImage?: string;

  // Szacunkowy koszt stanu surowego [zł]
  rawStateCost?: number;

  gallery: {
    visualizations: string[];
    floorPlans: string[];
    elevations: string[];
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
  gallery: { visualizations: [image, ...shots], floorPlans: [], elevations: [] },
});

// Garaż jest ten sam we wszystkich domach z wersjami [m²]. Mają go wersje: z garażem, bliźniak i szeregowiec
// (dane jednego segmentu). Pow. zabudowy tych wersji to buildingAreaWithGarage danego domu (obrys z Catalog.dwg).
const GARAGE_USABLE_AREA = 29.82;

/**
 * Z wersji podstawowej robi 4 wersje domu. Każda bierze dane podstawowej, a różnice wpisuje się
 * w `overrides` (np. inna powierzchnia, zdjęcie, rysunki dla bliźniaka).
 * Rysunki i PDF podstawowej wersji zostają tylko przy niej, bo dotyczą wolnostojącego domu bez garażu;
 * pozostałe wersje pokazują swoje rysunki dopiero, gdy wpisze się je w overrides.
 * Dopóki wersja nie ma własnego zdjęcia, pokazuje zdjęcie podstawowej.
 */
function withVariants(
  base: Project & { buildingAreaWithGarage: number },
  overrides: Partial<Record<Variant, Partial<Project>>> = {}
): Project[] {
  return VARIANTS.map((variant) => {
    const own: Partial<Project> =
      variant === "podstawowy"
        ? {}
        : {
            garage: 1,
            garageArea: GARAGE_USABLE_AREA,
            buildingArea: base.buildingAreaWithGarage,
            floorRooms: undefined,
            plotImage: undefined,
            drawingsPdfUrl: undefined,
            gallery: { visualizations: base.gallery.visualizations, floorPlans: [], elevations: [] },
          };
    return {
      ...base,
      ...own,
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
    plotWidth: 20,
    plotLength: 28,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/f031c0e298f74d72bffa57cc8f346c1b/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [ErykThumb, ErykBok, ErykImage6],
      floorPlans: [
        "/projekty/eryk/rysunki/01.webp",  // Rzut parteru
        "/projekty/eryk/rysunki/03.webp",  // Rzut piętra
        "/projekty/eryk/rysunki/05.webp",  // Rzut dachu
        "/projekty/eryk/rysunki/02.webp",  // Aksonometria parteru
        "/projekty/eryk/rysunki/04.webp",  // Aksonometria piętra
        "/projekty/eryk/rysunki/06.webp",  // Przekrój
        "/projekty/eryk/rysunki/07.webp",  // Aksonometria 3D z przekrojem
      ],
      elevations: [
        "/projekty/eryk/rysunki/08.webp",  // Elewacja 1
        "/projekty/eryk/rysunki/09.webp",  // Elewacja 2
        "/projekty/eryk/rysunki/10.webp",  // Elewacja 3
        "/projekty/eryk/rysunki/11.webp",  // Elewacja 4
        "/projekty/eryk/rysunki/12.webp",  // Aksonometria zewnętrzna
      ],
    },
    drawingsPdfUrl: "/projekty/eryk/Eryk-rysunki.pdf",
  }, {
    garaz: { ...photo(ErykGarazThumb), imageHover: ErykGarazHover, sketchfabUrl: sketchfab("27db819af7ed47c5a51f2d3c60287f42") },
    blizniak: { ...photo(ErykBlizniakThumb), imageHover: ErykBlizniakHover, sketchfabUrl: sketchfab("9428a9ac0e604b169f5aa740f9d9b25b") },
    szeregowiec: { ...photo(ErykSzeregowiecThumb, ErykSzeregowiecGora, ErykSzeregowiecBok), imageHover: ErykSzeregowiecHover, sketchfabUrl: sketchfab("6407c0561baa4ca0ba9b9261698930c3") },
  }),

  ...withVariants({
    id: "i-001",
    name: "IGOR",
    slug: "igor",
    category: "do 70m²",
    image: IgorImage1,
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
    plotWidth: 22,
    plotLength: 30,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/ee3ad68e9bd242ea980e04a0d437ad9d/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [IgorImage1],
      floorPlans: [],
      elevations: [],
    },
  }, {
    garaz: photo(IgorGarazImage),
    blizniak: { ...photo(IgorBlizniakImage), sketchfabUrl: sketchfab("4aad425d335b482b89b87696461f08bd") },
    szeregowiec: { ...photo(IgorSzeregowiecImage), sketchfabUrl: sketchfab("e6ea181b1cc4450a83f27f4236204b0a") },
  }),

  ...withVariants({
    id: "b-001",
    name: "BORYS",
    slug: "borys",
    category: "do 70m²",
    image: BorysImage1,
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
    plotWidth: 20,
    plotLength: 28,
    standard: "WT 2021",
    sketchfabUrl: sketchfab("eee6c4333c9c4a588641c4afdc9ec1ad"),
    gallery: {
      visualizations: [BorysImage1],
      floorPlans: [],
      elevations: [],
    },
  }, {
    garaz: { ...photo(BorysGarazImage), sketchfabUrl: sketchfab("01c216d79d5144a2b156ea12f1a5387d") },
    blizniak: { ...photo(BorysBlizniakImage), sketchfabUrl: sketchfab("1efe0e6842bb4ed6b70002f1484f770a") },
    szeregowiec: { ...photo(BorysSzeregowiecImage), sketchfabUrl: sketchfab("f5818c9fa08c45d08c59ef0acbd6597b") },
  }),

  ...withVariants({
    id: "n-001",
    name: "NASTJA",
    slug: "nastja",
    category: "do 70m²",
    image: nastjaImage1,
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
    plotWidth: 22,
    plotLength: 30,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/070bb56b3d4347e081efe243e89d1506/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [nastjaImage1],
      floorPlans: [],
      elevations: [],
    },
  }, {
    garaz: photo(NastjaGarazImage),
    blizniak: { ...photo(NastjaBlizniakImage), sketchfabUrl: sketchfab("c321a51408534476be549744cc740380") },
    szeregowiec: { ...photo(NastjaSzeregowiecImage), sketchfabUrl: sketchfab("bde3592fada8476785199cd50f27a119") },
  }),

  {
    id: "d-001",
    name: "DOROTA",
    slug: "dorota",
    category: "Strzecha",
    image: DorotaImage1,
    imageHover: DorotaHover,
    usableArea: 144.72,
    buildingArea: 81.36,
    residentialArea: 144.72,
    totalArea: 93.77,
    floors: 2,
    rooms: 5,
    roofType: "▲",
    roofAngle: 45,
    garage: 0,
    plotWidth: 20,
    plotLength: 28,
    standard: "WT 2021",
    sketchfabUrl: "https://sketchfab.com/models/3dec385d67934b17b1039550c07298e1/embed?autostart=0&annotations_visible=0&preload=0&transparent=0&ui_theme=dark",
    gallery: {
      visualizations: [DorotaImage1, DorotaBok],
      floorPlans: [],
      elevations: [],
    },
  },
  
  {
    id: "d-002",
    name: "DAREK",
    slug: "darek",
    category: "do 70m²",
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

]