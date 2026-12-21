import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { MdOutlineBed, MdOutlineGarage, MdOutlineStairs } from "react-icons/md";
import { VARIANT_LABELS, costFrom, developerCost, type Project } from "../data/projects";
import { scrollToTarget } from "../lib/scrollToTarget";
import "./ProjectDetail.css";

/**
 * Karta projektu — układ danych wzorowany na archi-projekt.com.pl:
 *   1. galeria + boks z najważniejszymi danymi (pomieszczenia, powierzchnie, działka, koszt)
 *   2. "Rzuty" — zestawienie pomieszczeń per kondygnacja (project.floorRooms)
 *   3. opis
 *   4. "Technologia i konstrukcja" | "Powierzchnie i wymiary"
 *   5. model 3D
 * Pola opcjonalne opisane są w data/projects.ts; brakujące wiersze/sekcje się nie pokazują.
 */

interface ProjectDetailProps {
  projects: Project[];
}

type GalleryTab = "visualizations" | "floorPlans" | "elevations";

const TAB_LABELS: Record<GalleryTab, string> = {
  visualizations: "Wizualizacje",
  floorPlans: "Rzuty",
  elevations: "Elewacje",
};

const TECHNOLOGY_LABELS: Record<keyof NonNullable<Project["technology"]>, string> = {
  walls: "Ściany",
  ceiling: "Strop",
  roofCovering: "Pokrycie dachu",
  roofInsulation: "Ocieplenie poddasza",
  wallInsulation: "Ocieplenie ścian",
  plaster: "Tynk",
  foundation: "Fundamenty",
  heating: "Ogrzewanie",
};

const ROOF_NAMES: Record<Project["roofType"], string> = {
  "▲": "dwuspadowy",
  "◆": "wielospadowy",
  "▬": "płaski",
};

// do nagłówka "Rzuty parteru i poddasza"
const FLOOR_GENITIVE: Record<string, string> = {
  Parter: "parteru",
  Piętro: "piętra",
  Poddasze: "poddasza",
  "Poddasze do adaptacji": "poddasza",
  "Poddasze użytkowe": "poddasza",
  Antresola: "antresoli",
  Piwnica: "piwnicy",
};

type Spec =[label: string, value: string | undefined];

const num = (value: number, digits = 2) =>
  value.toLocaleString("pl-PL", { maximumFractionDigits: digits });

/** Środek obrysu zabudowy na schemacie działki (bez obrysu: środek działki z CSS). */
const footprintCenter = ({ footprint, plotWidth, plotLength }: Project) => {
  if (!footprint) return undefined;
  const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  return {
    left: `${(middle(footprint.map(([x]) => x)) / plotWidth) * 100}%`,
    top: `${(1 - middle(footprint.map(([, y]) => y)) / plotLength) * 100}%`,
  };
};

const m2 = (value?: number) => (value == null ? undefined : `${num(value)} m²`);
const m3 = (value?: number) => (value == null ? undefined : `${num(value)} m³`);
const m = (value?: number) => (value == null ? undefined : `${num(value)} m`);

function SpecList({ items }: { items: Spec[] }) {
  const visible = items.filter(([, value]) => value);
  return (
    <dl className="projectDetail__specList">
      {visible.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProjectDetail({ projects }: ProjectDetailProps) {
  const { slug } = useParams<{ slug: string }>();
  const project = projects.find((p) => p.slug === slug);

  const [activeTab, setActiveTab] = useState<GalleryTab>("visualizations");
  const [activeImage, setActiveImage] = useState(0);
  const [mirrored, setMirrored] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  // Sketchfab wczytujemy dopiero po kliknięciu: to zewnętrzny serwis, który ustawia własne ciasteczka,
  // a bez kliknięcia strona nie łączy się z nim wcale (i nie potrzebuje banera zgody)
  const [show3d, setShow3d] = useState(false);

  useEffect(() => {
    scrollToTarget(0, { immediate: true });
    setMirrored(false);
    setLightbox(null);
    setActiveTab("visualizations");
    setActiveImage(0);
  }, [slug]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  if (!project) {
    return <Navigate to="/projekty" replace />;
  }

  const gallery = project.gallery;
  const availableTabs = (Object.keys(TAB_LABELS) as GalleryTab[]).filter(
    (tab) => gallery?.[tab] && gallery[tab].length > 0
  );

  const images = gallery?.[activeTab] ?? [];

  const handleTabChange = (tab: GalleryTab) => {
    setActiveTab(tab);
    setActiveImage(0);
  };

  // twarde spacje: wymiar nie rozchodzi się do dwóch linijek
  const plot = `${num(project.plotWidth)}\u00a0m\u00a0×\u00a0${num(project.plotLength)}\u00a0m`;
  const floorsLabel =
    project.floors === 1
      ? "parterowy"
      : project.floors === "Antresola"
        ? "z antresolą"
        : `${project.floors} kondygnacje`;

  const technology: Spec[] = [
    ...(Object.keys(TECHNOLOGY_LABELS) as (keyof typeof TECHNOLOGY_LABELS)[]).map(
      (key): Spec => [TECHNOLOGY_LABELS[key], project.technology?.[key]]
    ),
    ["Dach", ROOF_NAMES[project.roofType]],
    ["Kąt nachylenia dachu", `${project.roofAngle}°`],
    ["Standard", project.standard],
  ];

  const dimensions: Spec[] = [
    ["Powierzchnia użytkowa domu", m2(project.usableArea)],
    ["Powierzchnia mieszkalna", m2(project.residentialArea)],
    ["Powierzchnia garażu", m2(project.garageArea)],
    ["Powierzchnia kotłowni", m2(project.boilerRoomArea)],
    ["Powierzchnia strychu", m2(project.atticArea)],
    ["Powierzchnia tarasu", m2(project.terraceArea)],
    ["Powierzchnia zabudowy", m2(project.buildingArea)],
    ["Powierzchnia całkowita", m2(project.totalArea)],
    ["Powierzchnia netto", m2(project.netArea)],
    ["Powierzchnia dachu", m2(project.roofArea)],
    ["Minimalne wymiary działki", plot],
    ["Kubatura ogrzewana", m3(project.heatedVolume)],
    ["Wysokość budynku", m(project.buildingHeight)],
    ["Wysokość okapu", m(project.eavesHeight)],
  ];

  const summary: Spec[] = [
    ["Powierzchnia domu", m2(project.usableArea)],
    ["Powierzchnia zabudowy", m2(project.buildingArea)],
    [
      "Garaż",
      project.garageArea != null
        ? m2(project.garageArea)
        : project.garage === 0
          ? "brak"
          : `${project.garage}-stanowiskowy`,
    ],
    ["Kotłownia", m2(project.boilerRoomArea)],
    ["Min. wymiary działki", plot],
  ];

  // Rzuty: zestawienie pomieszczeń, a bez niego same obrazki rzutów z galerii
  const floors = project.floorRooms ?? [];
  const planImages = gallery?.floorPlans ?? [];
  const floorsTitle =
    floors.length > 0
      ? `Rzuty ${floors.map((floor) => FLOOR_GENITIVE[floor.name] ?? floor.name.toLowerCase()).join(" i ")}`
      : "Rzuty";

  const elevations = gallery?.elevations ?? [];

  // Wersje tego samego domu (podstawowy, z garażem, bliźniak, szeregowiec)
  const variants = project.family
    ? projects.filter((item) => item.family === project.family)
    : [];

  // Podobne: inne domy (bez wersji tego samego), najpierw ta sama kategoria, potem najbliższa powierzchnia
  const similar = projects
    .filter(
      (item) =>
        item.slug !== project.slug &&
        (!project.family || item.family !== project.family) &&
        // z innego domu w wersjach tylko ta sama wersja (bliźniak przy bliźniaku itd.)
        (!item.family || item.variant === (project.variant ?? "podstawowy"))
    )
    .sort(
      (a, b) =>
        Number(a.category !== project.category) - Number(b.category !== project.category) ||
        Math.abs(a.usableArea - project.usableArea) - Math.abs(b.usableArea - project.usableArea)
    )
    .slice(0, 4);

  const mirrorButton = (
    <button
      type="button"
      className={`projectDetail__mirror${mirrored ? " isActive" : ""}`}
      aria-pressed={mirrored}
      onClick={() => setMirrored((value) => !value)}
    >
      <span aria-hidden="true">⇋</span> Lustrzane odbicie
    </button>
  );

  return (
    <section className={`projectDetail${mirrored ? " isMirrored" : ""}`}>
      <div className="projectDetail__breadcrumb">
        <Link to="/projekty">← Wszystkie projekty</Link>
      </div>

      <header className="projectDetail__header">
        <div>
          <span className="projectDetail__eyebrow">
            {project.id.toUpperCase()} · {project.category}
          </span>
          <h1>{project.name}</h1>
        </div>

        <div className="projectDetail__headerStat">
          <span>Powierzchnia użytkowa</span>
          <strong>{m2(project.usableArea)}</strong>
        </div>
      </header>

      {variants.length > 1 && (
        <nav className="projectDetail__variants" aria-label="Wersje projektu">
          {variants.map((item) =>
            item.slug === project.slug ? (
              <span key={item.slug} className="isActive" aria-current="page">
                {VARIANT_LABELS[item.variant!]}
              </span>
            ) : (
              <Link key={item.slug} to={`/projekty/${item.slug}`}>
                {VARIANT_LABELS[item.variant!]}
              </Link>
            )
          )}
        </nav>
      )}

      <div className="projectDetail__top">
        <div className="projectDetail__gallery">
          <div className="projectDetail__mainImage">
            {images.length > 0 ? (
              <img
                src={images[activeImage]}
                alt={`${project.name}, ${TAB_LABELS[activeTab]}`}
              />
            ) : (
              <div className="projectDetail__noImage">
                Brak zdjęć w tej kategorii
              </div>
            )}
          </div>

          {(availableTabs.length > 1 || images.length > 0) && (
            <div className="projectDetail__tabs">
              {availableTabs.length > 1 && availableTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={tab === activeTab ? "isActive" : ""}
                  onClick={() => handleTabChange(tab)}
                >
                  {TAB_LABELS[tab]} ({gallery[tab].length})
                </button>
              ))}
              {mirrorButton}
              {project.drawingsPdfUrl && (
                <a
                  href={project.drawingsPdfUrl}
                  download
                  className="projectDetail__downloadBtn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  PDF
                </a>
              )}
            </div>
          )}

          {images.length > 1 && (
            <div className="projectDetail__thumbs">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  className={index === activeImage ? "isActive" : ""}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="projectDetail__summary">
          <div className="projectDetail__summaryBlock">
            <h3>Pomieszczenia</h3>
            <p>
              {project.roomsSummary ??
                `${project.rooms} pomieszczenia, dom ${floorsLabel}`}
            </p>
          </div>

          <div className="projectDetail__summaryBlock">
            <h3>Powierzchnia</h3>
            <SpecList items={summary} />
          </div>

          {project.costs && (
            <a className="projectDetail__summaryCost" href="#koszty">
              <span>Stan deweloperski</span>
              <strong>{costFrom(developerCost(project.costs)[0])}</strong>
              <small>Szacunek z {project.costs.year} r. Zobacz koszty budowy</small>
            </a>
          )}
        </aside>
      </div>

      <div className="projectDetail__body">
        {/* ---------- Rzuty ---------- */}
        {(floors.length > 0 || planImages.length > 0) && (
          <div className="projectDetail__section">
            <h2 className="projectDetail__title">{floorsTitle}</h2>

            {floors.length > 0 ? (
              <div className="projectDetail__floors">
                {floors.map((floor) => (
                  <div key={floor.name} className="projectDetail__floor">
                    {floor.plan ? (
                      <ZoomImage
                        src={floor.plan}
                        alt={`${project.name}, ${floor.name}`}
                        className="projectDetail__floorPlan"
                        onOpen={setLightbox}
                      />
                    ) : (
                      <div />
                    )}

                    <div className="projectDetail__floorRooms">
                      <div className="projectDetail__floorHead">
                        <h3>{floor.name}</h3>
                        {mirrorButton}
                      </div>
                      <ul>
                        {floor.rooms.map((room, index) => (
                          <li key={`${room.name}-${index}`}>
                            <span>{room.name}</span>
                            <strong>
                              {m2(room.area)}
                              {room.extraArea != null && ` (${m2(room.extraArea)})`}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="projectDetail__floorHead">
                  <span />
                  {mirrorButton}
                </div>
                <div className="projectDetail__plansGrid">
                  {planImages.map((src, index) => (
                    <ZoomImage
                      key={src}
                      src={src}
                      alt={`${project.name}, rzut ${index + 1}`}
                      className="projectDetail__floorPlan"
                      onOpen={setLightbox}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ---------- Opis + tabele ---------- */}
        <div className="projectDetail__section">
          <h2 className="projectDetail__title">Opis</h2>
          <div className="projectDetail__descriptionGrid">
            <div className="projectDetail__description">
              <h3>Układ funkcjonalno-przestrzenny</h3>
              <p>
                {project.description ??
                  `${project.name} to dom ${floorsLabel} o powierzchni użytkowej ${m2(
                    project.usableArea
                  )}, z dachem ${ROOF_NAMES[project.roofType]}m o kącie nachylenia ${
                    project.roofAngle
                  }°.`}
              </p>
            </div>

            <div className="projectDetail__tables">
              <h3>Technologia i konstrukcja</h3>
              <SpecList items={technology} />
              <h3>Powierzchnie i wymiary</h3>
              <SpecList items={dimensions} />
            </div>
          </div>
        </div>

        {/* ---------- Koszty budowy ---------- */}
        {project.costs && <CostTable project={project} costs={project.costs} />}

        {/* ---------- Działka i elewacje ---------- */}
        <div className="projectDetail__section">
          <h2 className="projectDetail__title">Działka i elewacje</h2>
          <div className="projectDetail__facades">
            <div className="projectDetail__plot">
              <h4>Działka</h4>
              {project.plotImage ? (
                <ZoomImage
                  src={project.plotImage}
                  alt={`${project.name}, działka`}
                  className="projectDetail__plotImage"
                  onOpen={setLightbox}
                />
              ) : (
                <div className="projectDetail__plotScheme">
                  <div
                    className="projectDetail__plotRect"
                    style={{ aspectRatio: `${project.plotWidth} / ${project.plotLength}` }}
                  >
                    <span className="projectDetail__plotW">{num(project.plotWidth)} m</span>
                    <span className="projectDetail__plotL">{num(project.plotLength)} m</span>
                    {/* obrys zabudowy w skali działki, droga na dole */}
                    {project.footprint && (
                      <svg
                        className="projectDetail__plotOutline"
                        viewBox={`0 0 ${project.plotWidth} ${project.plotLength}`}
                        aria-hidden="true"
                      >
                        <polygon points={project.footprint.map(([x, y]) => `${x},${project.plotLength - y}`).join(" ")} />
                      </svg>
                    )}
                    <span className="projectDetail__plotHouse" style={footprintCenter(project)}>
                      {m2(project.buildingArea)}
                      <small>pow. zabudowy</small>
                    </span>
                  </div>
                  <p>Minimalne wymiary działki: {plot}</p>
                </div>
              )}
            </div>

            <div className="projectDetail__elevations">
              <h4>Elewacje</h4>
              {elevations.length > 0 ? (
                <div className="projectDetail__elevationsGrid">
                  {elevations.map((src, index) => (
                    <ZoomImage
                      key={src}
                      src={src}
                      alt={`${project.name}, elewacja ${index + 1}`}
                      className="projectDetail__elevation"
                      onOpen={setLightbox}
                    />
                  ))}
                </div>
              ) : (
                <div className="projectDetail__noImage projectDetail__noImage--box">
                  Elewacje wkrótce
                </div>
              )}
            </div>
          </div>
        </div>

        {project.sketchfabUrl && (
          <div className="projectDetail__section projectDetail__model3d">
            <h2 className="projectDetail__title">Model 3D</h2>
            <div className="projectDetail__model3dFrame">
              {show3d ? (
                <iframe
                  title={`Model 3D: ${project.name}`}
                  // po kliknięciu model startuje od razu (bez drugiego kliknięcia w Sketchfab)
                  src={project.sketchfabUrl.replace("autostart=0", "autostart=1")}
                  frameBorder="0"
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className="projectDetail__model3dStart"
                  onClick={() => setShow3d(true)}
                  style={project.image ? { backgroundImage: `url(${project.image})` } : undefined}
                >
                  <span className="projectDetail__model3dStartLabel">Wczytaj model 3D</span>
                  <span className="projectDetail__model3dStartNote">
                    Model otworzy się z serwisu Sketchfab
                  </span>
                </button>
              )}
            </div>
            <p className="projectDetail__model3dCredit">
              Model 3D via{" "}
              <a
                href="https://sketchfab.com"
                target="_blank"
                rel="noreferrer"
              >
                Sketchfab
              </a>
            </p>
          </div>
        )}

        {/* ---------- Podobne projekty ---------- */}
        {similar.length > 0 && (
          <div className="projectDetail__section">
            <h2 className="projectDetail__title">Podobne projekty</h2>
            <div className="projectDetail__similar">
              {similar.map((item) => (
                <Link
                  key={item.slug}
                  to={`/projekty/${item.slug}`}
                  className="similarCard"
                >
                  <div className="similarCard__image">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <span>{item.category}</span>
                  </div>
                  <div className="similarCard__body">
                    <div className="similarCard__head">
                      <h3>{item.name}</h3>
                      <span>Szczegóły »</span>
                    </div>
                    <p className="similarCard__area">
                      {m2(item.usableArea)}
                      {item.garageArea != null && ` + Garaż: ${m2(item.garageArea)}`}
                    </p>
                    <div className="similarCard__attrs">
                      <span title="Pomieszczenia">
                        <MdOutlineBed aria-hidden="true" /> {item.rooms}
                      </span>
                      <span title="Kondygnacje">
                        <MdOutlineStairs aria-hidden="true" />{" "}
                        {item.floors === "Antresola" ? "A" : item.floors}
                      </span>
                      <span title="Garaż">
                        <MdOutlineGarage aria-hidden="true" /> {item.garage}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {lightbox && (
        <div
          className="projectDetail__lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Powiększenie"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" />
          <button type="button" aria-label="Zamknij" onClick={() => setLightbox(null)}>
            ×
          </button>
        </div>
      )}
    </section>
  );
}

function ZoomImage({
  src,
  alt,
  className,
  onOpen,
}: {
  src: string;
  alt: string;
  className: string;
  onOpen: (src: string) => void;
}) {
  return (
    <button
      type="button"
      className={`projectDetail__zoom ${className}`}
      onClick={() => onOpen(src)}
      aria-label={`Powiększ: ${alt}`}
    >
      <img src={src} alt={alt} loading="lazy" />
    </button>
  );
}

// ---------- Koszty budowy: trzy etapy do rozwinięcia i suma (stan deweloperski) ----------
const COST_STAGES = [
  {
    key: "shell",
    name: "I. Stan surowy zamknięty",
    text: "Obejmuje roboty ziemne, fundamenty, ściany nośne i działowe, stropy, schody, konstrukcję i pokrycie dachu, obróbki blacharskie, rynny oraz stolarkę zewnętrzną z montażem. Kwota zawiera 10% rezerwy na elementy, które w projekcie są tylko schematem (wieńce, nadproża, słupy wiaty).",
  },
  {
    key: "finishing",
    name: "II. Roboty wykończeniowe",
    text: "Obejmują drzwi wewnętrzne, tynki gipsowe ścian i sufitów, gładzie i malowanie, wylewki z izolacją termiczną, posadzki z płytek, parapety wewnętrzne, ocieplenie ścian zewnętrznych z elewacją oraz opaskę wokół domu.",
  },
  {
    key: "installations",
    name: "III. Koszty szacunkowe instalacji",
    text: "Instalacja wodno-kanalizacyjna, elektryczna oraz ogrzewanie z pompą ciepła i ogrzewaniem podłogowym. Koszt zależy od przyjętych rozwiązań, dlatego podajemy go ryczałtowo, bez rozpisania na branże.",
  },
] as const;

const zl = (value: number) => Math.round(value).toLocaleString("pl-PL");

function CostTable({ project, costs }: { project: Project; costs: NonNullable<Project["costs"]> }) {
  const total = developerCost(costs);
  return (
    <div className="projectDetail__section" id="koszty">
      <h2 className="projectDetail__title">Koszty budowy</h2>
      <p className="projectDetail__costsLead">
        Systemem zleconym, na podstawie ilości z projektu i średnich cen rynkowych z {costs.year} r.
      </p>

      <div className="projectDetail__costs">
        <div className="projectDetail__costsHead" aria-hidden="true">
          <span />
          <span>Minimalne koszty [zł]</span>
          <span>Średnie koszty [zł]</span>
        </div>

        {COST_STAGES.map((stage) => (
          <details key={stage.key} className="projectDetail__costRow">
            <summary>
              <span className="projectDetail__costName">{stage.name}</span>
              <span className="projectDetail__costValue" data-label="Minimalne">{zl(costs[stage.key][0])}</span>
              <span className="projectDetail__costValue" data-label="Średnie">{zl(costs[stage.key][1])}</span>
            </summary>
            <p>{stage.text}</p>
          </details>
        ))}

        <div className="projectDetail__costTotal">
          <span className="projectDetail__costName">
            Szacunkowe koszty budowy do stanu deweloperskiego dla projektu {project.name}
          </span>
          <span className="projectDetail__costValue" data-label="Minimalne">{zl(total[0])}</span>
          <span className="projectDetail__costValue" data-label="Średnie">{zl(total[1])}</span>
        </div>
      </div>

      <p className="projectDetail__costsNote">
        Ceny orientacyjne. Rzeczywisty koszt zależy od regionu, wykonawcy i wybranych materiałów.
        Nie obejmuje działki, przyłączy, projektu adaptacji ani wykończenia pod klucz.
      </p>
    </div>
  );
}
