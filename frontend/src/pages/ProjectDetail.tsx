import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  VARIANT_LABELS,
  costFrom,
  developerCost,
  type Drawing,
  type Point,
  type Project,
} from "../data/projects";
import { scrollToTarget } from "../lib/scrollToTarget";
import "./ProjectDetail.css";

/**
 * Karta projektu:
 *   1. zdjęcia, a obok panel: nazwa, wersje domu, najważniejsze dane, koszt, kontakt i PDF
 *   2. pasek sekcji przyklejony do góry ekranu
 *   3. rzuty, elewacje, działka z danymi technicznymi, koszty, model 3D
 *   4. kontakt i podobne projekty
 * Pola opcjonalne opisane są w data/projects.ts; sekcje i wiersze bez danych się nie pokazują.
 */

interface ProjectDetailProps {
  projects: Project[];
}

const PHONE = { label: "790 820 114", href: "tel:+48790820114" };
const MAIL = "ARCHinLAND@wp.pl";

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

type Spec = [label: string, value: string | undefined];

const num = (value: number, digits = 2) =>
  value.toLocaleString("pl-PL", { maximumFractionDigits: digits });

/** "ERYK bliźniak" (tak jest w danych) na "Eryk bliźniak". */
const displayName = (name: string) => {
  const [first, ...rest] = name.split(" ");
  return [first[0] + first.slice(1).toLowerCase(), ...rest].join(" ");
};

/** Punkty działki na punkty SVG (w SVG oś y idzie w dół). */
const svgPoints = (points: Point[], plotLength: number) =>
  points.map(([x, y]) => `${x},${plotLength - y}`).join(" ");

/** Środek obrysu zabudowy na schemacie działki (bez obrysu: środek działki z CSS). */
const footprintCenter = ({ footprint, plotWidth, plotLength }: Project) => {
  if (!footprint) return undefined;
  const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  return {
    left: `${(middle(footprint.map(([x]) => x)) / plotWidth) * 100}%`,
    top: `${(1 - middle(footprint.map(([, y]) => y)) / plotLength) * 100}%`,
  };
};

const m2 = (value?: number) => (value == null ? undefined : `${num(value)}\u00a0m²`);
const m3 = (value?: number) => (value == null ? undefined : `${num(value)}\u00a0m³`);
const m = (value?: number) => (value == null ? undefined : `${num(value)}\u00a0m`);

function SpecList({ items }: { items: Spec[] }) {
  return (
    <dl className="projectDetail__specList">
      {items
        .filter(([, value]) => value)
        .map(([label, value]) => (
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

  const [activeImage, setActiveImage] = useState(0);
  const [mirrored, setMirrored] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Sketchfab wczytujemy dopiero po kliknięciu: to zewnętrzny serwis, który ustawia własne ciasteczka,
  // a bez kliknięcia strona nie łączy się z nim wcale (i nie potrzebuje banera zgody)
  const [show3d, setShow3d] = useState(false);

  useEffect(() => {
    scrollToTarget(0, { immediate: true });
    setMirrored(false);
    setLightbox(null);
    setActiveImage(0);
    setShow3d(false);
  }, [slug]);

  // pasek sekcji: podkreślona jest ta, która jest w górnej części ekranu
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    setActiveSection(null);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          setActiveSection((current) =>
            isIntersecting ? target.id : current === target.id ? null : current
          )
        ),
      { rootMargin: "-25% 0px -74% 0px" }
    );
    body.querySelectorAll(":scope > section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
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

  const name = displayName(project.name);
  const { visualizations, floorPlans, elevations } = project.gallery;
  // po przejściu do wersji z mniejszą liczbą zdjęć numer może na chwilę wskazywać poza listę
  const mainImage = visualizations[activeImage] ?? visualizations[0] ?? project.image;
  const floors = project.floorRooms ?? [];

  // twarde spacje: wymiar nie rozchodzi się do dwóch linijek
  const plot = `${num(project.plotWidth)}\u00a0×\u00a0${num(project.plotLength)}\u00a0m`;
  const price = project.costs && costFrom(developerCost(project.costs)[0]);

  const summary: Spec[] = [
    ["Powierzchnia użytkowa", m2(project.usableArea)],
    ["Garaż", m2(project.garageArea)],
    ["Powierzchnia zabudowy", m2(project.buildingArea)],
    ["Kondygnacje", project.floors === "Antresola" ? "parter z antresolą" : `${project.floors}`],
    ["Minimalna działka", plot],
  ];

  const specs: Spec[] = [
    ["Powierzchnia użytkowa domu", m2(project.usableArea)],
    ["Powierzchnia garażu", m2(project.garageArea)],
    ["Powierzchnia kotłowni", m2(project.boilerRoomArea)],
    ["Powierzchnia strychu", m2(project.atticArea)],
    ["Powierzchnia tarasu", m2(project.terraceArea)],
    ["Powierzchnia zabudowy", m2(project.buildingArea)],
    ["Wymiary budynku", project.houseSize && `${project.houseSize.map((side) => num(side)).join("\u00a0×\u00a0")}\u00a0m`],
    ["Powierzchnia całkowita", m2(project.totalArea)],
    ["Powierzchnia netto", m2(project.netArea)],
    ["Powierzchnia dachu", m2(project.roofArea)],
    ["Kubatura ogrzewana", m3(project.heatedVolume)],
    ["Wysokość budynku", m(project.buildingHeight)],
    ["Wysokość okapu", m(project.eavesHeight)],
    ["Dach", ROOF_NAMES[project.roofType]],
    ["Kąt nachylenia dachu", `${project.roofAngle}°`],
    ...(Object.keys(TECHNOLOGY_LABELS) as (keyof typeof TECHNOLOGY_LABELS)[]).map(
      (key): Spec => [TECHNOLOGY_LABELS[key], project.technology?.[key]]
    ),
    ["Standard", project.standard],
  ];

  const hasPlans = floors.length > 0 || floorPlans.length > 0;
  const sections = [
    hasPlans && { id: "rzuty", label: "Rzuty" },
    elevations.length > 0 && { id: "elewacje", label: "Elewacje" },
    { id: "dzialka", label: "Działka i dane" },
    project.costs && { id: "koszty", label: "Koszty" },
    project.sketchfabUrl && { id: "model-3d", label: "Model 3D" },
  ].filter((item): item is { id: string; label: string } => Boolean(item));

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
    <div className={`projectDetail${mirrored ? " isMirrored" : ""}`}>
      <nav className="projectDetail__breadcrumb" aria-label="Ścieżka">
        <Link to="/projekty">Projekty</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{name}</span>
      </nav>

      {/* ---------- Zdjęcia i panel ---------- */}
      <div className="projectDetail__top">
        <div className="projectDetail__gallery">
          <ZoomImage
            src={mainImage}
            alt={`${name}, wizualizacja ${activeImage + 1}`}
            className="projectDetail__mainImage"
            onOpen={setLightbox}
            eager
          />
          <div className="projectDetail__galleryBar">
            {visualizations.length > 1 && (
              <div className="projectDetail__thumbs">
                {visualizations.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={index === activeImage ? "isActive" : ""}
                    aria-label={`Pokaż wizualizację ${index + 1}`}
                    aria-pressed={index === activeImage}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
            {mirrorButton}
          </div>
        </div>

        <aside className="projectDetail__panel">
          <span className="projectDetail__badge">{project.category}</span>
          <h1>{name}</h1>

          {variants.length > 1 && (
            <nav className="projectDetail__variants" aria-label="Wersje projektu">
              {variants.map((item) => (
                <Link
                  key={item.slug}
                  to={`/projekty/${item.slug}`}
                  className={item.slug === project.slug ? "isActive" : ""}
                  aria-current={item.slug === project.slug ? "page" : undefined}
                >
                  {VARIANT_LABELS[item.variant!]}
                </Link>
              ))}
            </nav>
          )}

          <SpecList items={summary} />

          {project.costs && (
            <a className="projectDetail__price" href="#koszty">
              <span>Stan deweloperski, szacunek {project.costs.year}</span>
              <strong>{price}</strong>
            </a>
          )}

          <div className="projectDetail__actions">
            <a className="projectDetail__btn" href="#zapytaj">
              Zapytaj o projekt
            </a>
            {project.drawingsPdfUrl && (
              <a
                className="projectDetail__btn projectDetail__btn--ghost"
                href={project.drawingsPdfUrl}
                download
              >
                Pobierz rysunki PDF
              </a>
            )}
          </div>
        </aside>
      </div>

      {/* ---------- Pasek sekcji ---------- */}
      <nav className="projectDetail__nav" aria-label="Sekcje projektu">
        <div className="projectDetail__navInner">
          <strong>{name}</strong>
          <div className="projectDetail__navLinks">
            {sections.map(({ id, label }) => (
              <a key={id} href={`#${id}`} aria-current={activeSection === id ? "true" : undefined}>
                {label}
              </a>
            ))}
          </div>
          {price && <span className="projectDetail__navPrice">{price}</span>}
          <a className="projectDetail__btn" href="#zapytaj">
            Zapytaj o projekt
          </a>
        </div>
      </nav>

      <div className="projectDetail__body" ref={bodyRef}>
        {/* ---------- Rzuty ---------- */}
        {hasPlans && (
          <section className="projectDetail__section" id="rzuty">
            <div className="projectDetail__head">
              <h2>Rzuty</h2>
              {mirrorButton}
            </div>

            {floors.length > 0 && (
              <div className="projectDetail__floors">
                {floors.map((floor) => (
                  <div key={floor.name}>
                    {floor.plan && (
                      <ZoomImage
                        src={floor.plan}
                        alt={`${name}, rzut: ${floor.name}`}
                        className="projectDetail__floorPlan"
                        onOpen={setLightbox}
                      />
                    )}
                    <h3>{floor.name}</h3>
                    <ul className="projectDetail__rooms">
                      {floor.rooms.map((room, index) => (
                        <li key={`${room.name}-${index}`}>
                          <span>{room.name}</span>
                          {room.area != null && (
                            <strong>
                              {m2(room.area)}
                              {room.extraArea != null && ` (${m2(room.extraArea)})`}
                            </strong>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <Drawings items={floorPlans} project={name} columns={3} onOpen={setLightbox} />
          </section>
        )}

        {/* ---------- Elewacje ---------- */}
        {elevations.length > 0 && (
          <section className="projectDetail__section" id="elewacje">
            <div className="projectDetail__head">
              <h2>Elewacje</h2>
            </div>
            <Drawings items={elevations} project={name} columns={4} onOpen={setLightbox} />
          </section>
        )}

        {/* ---------- Działka i dane techniczne ---------- */}
        <section className="projectDetail__section projectDetail__plotAndSpecs" id="dzialka">
          <div>
            <div className="projectDetail__head">
              <h2>Działka</h2>
            </div>
            {project.plotImage ? (
              <ZoomImage
                src={project.plotImage}
                alt={`${name}, działka`}
                className="projectDetail__plotImage"
                onOpen={setLightbox}
              />
            ) : (
              <div className="projectDetail__plotScheme">
                <div
                  className="projectDetail__plotRect"
                  style={{ aspectRatio: `${project.plotWidth} / ${project.plotLength}` }}
                >
                  <span className="projectDetail__plotW">{m(project.plotWidth)}</span>
                  <span className="projectDetail__plotL">{m(project.plotLength)}</span>
                  {/* obrys zabudowy w skali działki, droga na dole */}
                  {project.footprint && (
                    <svg
                      className="projectDetail__plotOutline"
                      viewBox={`0 0 ${project.plotWidth} ${project.plotLength}`}
                      aria-hidden="true"
                    >
                      {/* zadaszenia pod obrysem, żeby ściany zostały linią ciągłą */}
                      {project.canopies?.map((canopy, index) => (
                        <polyline key={index} points={svgPoints(canopy, project.plotLength)} />
                      ))}
                      <polygon points={svgPoints(project.footprint, project.plotLength)} />
                    </svg>
                  )}
                  <span className="projectDetail__plotHouse" style={footprintCenter(project)}>
                    {m2(project.buildingArea)}
                    <small>pow. zabudowy</small>
                  </span>
                </div>
                <p>
                  Minimalna działka {plot}.
                  {project.canopies && " Linia przerywana: zadaszenia."}
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="projectDetail__head">
              <h2>Dane techniczne</h2>
            </div>
            {project.description && (
              <p className="projectDetail__description">{project.description}</p>
            )}
            <SpecList items={specs} />
          </div>
        </section>

        {/* ---------- Koszty budowy ---------- */}
        {project.costs && <CostTable costs={project.costs} />}

        {/* ---------- Model 3D ---------- */}
        {project.sketchfabUrl && (
          <section className="projectDetail__section" id="model-3d">
            <div className="projectDetail__head">
              <h2>Model 3D</h2>
            </div>
            <div className="projectDetail__model3d">
              {show3d ? (
                <iframe
                  title={`Model 3D: ${name}`}
                  // po kliknięciu model startuje od razu (bez drugiego kliknięcia w Sketchfab)
                  src={project.sketchfabUrl.replace("autostart=0", "autostart=1")}
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setShow3d(true)}
                  style={{ backgroundImage: `url(${project.image})` }}
                >
                  <span className="projectDetail__model3dLabel">Wczytaj model 3D</span>
                  <small>Model otworzy się z serwisu Sketchfab</small>
                </button>
              )}
            </div>
          </section>
        )}

        {/* ---------- Kontakt ---------- */}
        <section className="projectDetail__section projectDetail__ask" id="zapytaj">
          <div>
            <h2>Zapytaj o projekt {name}</h2>
            <p>Sprawdzimy, czy dom pasuje do Twojej działki.</p>
          </div>
          <div className="projectDetail__actions">
            <a
              className="projectDetail__btn"
              href={`mailto:${MAIL}?subject=${encodeURIComponent(`Zapytanie o projekt ${name}`)}`}
            >
              {MAIL}
            </a>
            <a className="projectDetail__btn projectDetail__btn--ghost" href={PHONE.href}>
              Zadzwoń: {PHONE.label}
            </a>
          </div>
        </section>

        {/* ---------- Podobne projekty ---------- */}
        {similar.length > 0 && (
          <section className="projectDetail__section">
            <div className="projectDetail__head">
              <h2>Podobne projekty</h2>
            </div>
            <div className="projectDetail__row projectDetail__row--4">
              {similar.map((item) => (
                <Link key={item.slug} to={`/projekty/${item.slug}`} className="similarCard">
                  <img src={item.image} alt="" loading="lazy" />
                  <h3>{displayName(item.name)}</h3>
                  <p>
                    {m2(item.usableArea)}
                    {item.garageArea != null && ` + garaż ${m2(item.garageArea)}`}
                  </p>
                </Link>
              ))}
            </div>
          </section>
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
          <button type="button" autoFocus aria-label="Zamknij" onClick={() => setLightbox(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}

/** Rząd rysunków z podpisami; na telefonie przesuwany palcem w bok. */
function Drawings({
  items,
  project,
  columns,
  onOpen,
}: {
  items: Drawing[];
  project: string;
  columns: 3 | 4;
  onOpen: (src: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className={`projectDetail__row projectDetail__row--${columns}`}>
      {items.map(({ src, name }) => (
        <figure key={src}>
          <ZoomImage
            src={src}
            alt={`${project}, ${name}`}
            className="projectDetail__drawing"
            onOpen={onOpen}
          />
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function ZoomImage({
  src,
  alt,
  className,
  onOpen,
  eager,
}: {
  src: string;
  alt: string;
  className: string;
  onOpen: (src: string) => void;
  eager?: boolean;
}) {
  return (
    <button
      type="button"
      className={`projectDetail__zoom ${className}`}
      onClick={() => onOpen(src)}
      aria-label={`Powiększ: ${alt}`}
    >
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} />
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

function CostTable({ costs }: { costs: NonNullable<Project["costs"]> }) {
  const total = developerCost(costs);
  return (
    <section className="projectDetail__section" id="koszty">
      <div className="projectDetail__head">
        <h2>Koszty budowy</h2>
      </div>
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
            Razem, stan deweloperski
          </span>
          <span className="projectDetail__costValue" data-label="Minimalne">{zl(total[0])}</span>
          <span className="projectDetail__costValue" data-label="Średnie">{zl(total[1])}</span>
        </div>
      </div>

      <p className="projectDetail__costsNote">
        Ceny orientacyjne. Rzeczywisty koszt zależy od regionu, wykonawcy i wybranych materiałów.
        Nie obejmuje działki, przyłączy, projektu adaptacji ani wykończenia pod klucz.
      </p>
    </section>
  );
}
