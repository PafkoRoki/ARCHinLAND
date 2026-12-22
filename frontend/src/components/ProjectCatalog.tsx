import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { costFrom, developerCost, type Project } from "../data/projects";
import { liquidReveal } from "../lib/liquidReveal";
import "./ProjectCatalog.css";

interface ProjectCatalogProps {
  projects: Project[];
  hideHeader?: boolean; // na stronie głównej nagłówek daje SectionHeader
}

type SortOption =
  | "name"
  | "areaAsc"
  | "areaDesc";

/** Grupa filtrów: pola wyboru. W grupie można zaznaczyć kilka (lub), między grupami wszystkie naraz (i). */
interface FilterGroup {
  id: string;
  label: string;
  options: { value: string; label: string; test: (project: Project) => boolean }[];
}

/** Przycisk w pasku filtrów: otwiera panel z jedną lub kilkoma grupami (układ jak na extradom.pl). */
interface FilterPanel {
  id: string;
  label: string;
  groups: FilterGroup[];
}

const isRow = (project: Project) =>
  project.variant === "blizniak" || project.variant === "szeregowiec";

const range = (value: string, label: string, pick: (p: Project) => number, from: number, to = Infinity) => ({
  value,
  label,
  test: (p: Project) => pick(p) > from && pick(p) <= to,
});

// Opcje, których nie ma żaden projekt, same się chowają (gdy dojdą nowe domy, pokażą się bez zmian w kodzie).
const FILTER_PANELS: FilterPanel[] = [
  {
    id: "powierzchnia",
    label: "Powierzchnia",
    groups: [
      {
        id: "zabudowy",
        label: "Powierzchnia zabudowy",
        options: [
          range("do-70", "do 70 m²", (p) => p.buildingArea, 0, 70),
          range("70-100", "70-100 m²", (p) => p.buildingArea, 70, 100),
          range("100-130", "100-130 m²", (p) => p.buildingArea, 100, 130),
          range("130-plus", "ponad 130 m²", (p) => p.buildingArea, 130),
        ],
      },
      {
        id: "uzytkowa",
        label: "Powierzchnia użytkowa",
        options: [
          range("do-100", "do 100 m²", (p) => p.usableArea, 0, 100),
          range("100-150", "100-150 m²", (p) => p.usableArea, 100, 150),
          range("150-200", "150-200 m²", (p) => p.usableArea, 150, 200),
          range("200-plus", "ponad 200 m²", (p) => p.usableArea, 200),
        ],
      },
    ],
  },
  {
    id: "zabudowa",
    label: "Zabudowa",
    groups: [
      {
        id: "zabudowa",
        label: "Rodzaj zabudowy",
        options: [
          { value: "wolnostojacy", label: "Wolnostojący", test: (p) => !isRow(p) },
          { value: "blizniak", label: "Bliźniak", test: (p) => p.variant === "blizniak" },
          { value: "szeregowiec", label: "Szeregowiec", test: (p) => p.variant === "szeregowiec" },
        ],
      },
    ],
  },
  {
    id: "kondygnacje",
    label: "Kondygnacje",
    groups: [
      {
        id: "kondygnacje",
        label: "Kondygnacje",
        options: [
          { value: "1", label: "Parterowy", test: (p) => p.floors === 1 },
          { value: "antresola", label: "Z antresolą", test: (p) => p.floors === "Antresola" },
          { value: "2", label: "Piętrowy", test: (p) => p.floors === 2 },
        ],
      },
    ],
  },
  {
    id: "dach",
    label: "Dach",
    groups: [
      {
        id: "dach",
        label: "Rodzaj dachu",
        options: [
          { value: "▲", label: "Dwuspadowy", test: (p) => p.roofType === "▲" },
          { value: "◆", label: "Czterospadowy", test: (p) => p.roofType === "◆" },
          { value: "▬", label: "Płaski", test: (p) => p.roofType === "▬" },
        ],
      },
    ],
  },
  {
    id: "garaz",
    label: "Garaż",
    groups: [
      {
        id: "garaz",
        label: "Garaż",
        options: [
          { value: "bez", label: "Bez garażu", test: (p) => p.garage === 0 },
          { value: "z", label: "Z garażem", test: (p) => p.garage > 0 },
        ],
      },
    ],
  },
];

const ALL_GROUPS = FILTER_PANELS.flatMap((panel) => panel.groups);

type Selected = Record<string, string[]>;

const matchesSearch = (project: Project, search: string) => {
  const query = search.trim().toLowerCase();
  return !query || `${project.name} ${project.category}`.toLowerCase().includes(query);
};

/** Czy projekt spełnia zaznaczenia ze wszystkich grup (z pominięciem jednej, do liczenia jej opcji). */
const matchesFilters = (project: Project, selected: Selected, skip?: string) =>
  ALL_GROUPS.every((group) => {
    const values = selected[group.id];
    if (group.id === skip || !values?.length) return true;
    return group.options.some((option) => values.includes(option.value) && option.test(project));
  });

const projectsLabel = (count: number) =>
  count === 1 ? "projekt" : [2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100) ? "projekty" : "projektów";

export function ProjectCatalog({
  projects,
  hideHeader = false,
}: ProjectCatalogProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Selected>({});
  const [sort, setSort] = useState<SortOption>("name");
  const [openPanel, setOpenPanel] = useState<string | null>(null); // komputer: otwarty panel
  const [filtersOpen, setFiltersOpen] = useState(false); // telefon: wszystkie filtry

  // panele i grupy tylko z opcjami, które ma choć jeden projekt
  const panels = useMemo(
    () =>
      FILTER_PANELS.map((panel) => ({
        ...panel,
        groups: panel.groups
          .map((group) => ({ ...group, options: group.options.filter((option) => projects.some(option.test)) }))
          .filter((group) => group.options.length > 1),
      })).filter((panel) => panel.groups.length > 0),
    [projects]
  );

  // panel zamyka klik obok niego i klawisz Esc
  useEffect(() => {
    if (!openPanel) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element).closest?.(".filterDrop")) setOpenPanel(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPanel(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openPanel]);

  const searched = useMemo(() => projects.filter((project) => matchesSearch(project, search)), [projects, search]);

  const filteredProjects = useMemo(() => {
    const result = searched.filter((project) => matchesFilters(project, selected));

    return [...result].sort((a, b) => {
      switch (sort) {
        case "areaAsc":
          return a.usableArea - b.usableArea;

        case "areaDesc":
          return b.usableArea - a.usableArea;

        // alfabetycznie po nazwie domu; wersje tego samego domu zostają w swojej kolejności
        default:
          return (a.family ?? a.name).localeCompare(b.family ?? b.name, "pl", { sensitivity: "base" });
      }
    });
  }, [searched, selected, sort]);

  // aktywne filtry do paska pod przyciskami: "Zabudowa: Bliźniak ×"
  const active = ALL_GROUPS.flatMap((group) =>
    group.options
      .filter((option) => selected[group.id]?.includes(option.value))
      .map((option) => ({ group, option }))
  );
  const panelCount = (panel: FilterPanel) =>
    panel.groups.reduce((sum, group) => sum + (selected[group.id]?.length ?? 0), 0);

  const toggle = (groupId: string, value: string) =>
    setSelected((current) => {
      const values = current[groupId] ?? [];
      return {
        ...current,
        [groupId]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value],
      };
    });

  const clearFilters = () => {
    setSearch("");
    setSelected({});
  };

  /** Pola wyboru jednej grupy z liczbą projektów po zaznaczeniu. */
  const renderGroup = (group: FilterGroup) => (
    <fieldset key={group.id} className="filterGroup">
      <legend>{group.label}</legend>

      {group.options.map((option) => {
        const checked = selected[group.id]?.includes(option.value) ?? false;
        const count = searched.filter(
          (project) => option.test(project) && matchesFilters(project, selected, group.id)
        ).length;

        return (
          <label key={option.value} className={`filterCheck${!checked && count === 0 ? " is-empty" : ""}`}>
            <input
              type="checkbox"
              checked={checked}
              disabled={!checked && count === 0}
              onChange={() => toggle(group.id, option.value)}
            />
            <span>
              {option.label} <small>({count})</small>
            </span>
          </label>
        );
      })}
    </fieldset>
  );

  const sortSelect = (
    <label className="sortField">
      <span>Sortowanie</span>
      <select
        className="sortSelect"
        value={sort}
        onChange={(event) => setSort(event.target.value as SortOption)}
      >
        <option value="name">Alfabetycznie</option>
        <option value="areaAsc">Od najmniejszej powierzchni</option>
        <option value="areaDesc">Od największej powierzchni</option>
      </select>
    </label>
  );

  return (
    <section className={`catalog${hideHeader ? " catalog--inline" : ""}`}>
      {!hideHeader && <header className="catalogHeader">
        <div>
          <span className="catalogEyebrow">
            PROJEKTY ARCHITEKTONICZNE
          </span>

          <h1>Znajdź swój projekt</h1>

          <p>
            Przeglądaj projekty domów według powierzchni,
            konstrukcji i najważniejszych parametrów.
          </p>
        </div>

        <div className="catalogCount">
          <strong>{projects.length}</strong>
          <span>projektów</span>
        </div>
      </header>}

      <div className="catalogToolbar">
        <div className="searchBox">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            placeholder="Szukaj projektu"
            aria-label="Szukaj projektu"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* komputer: przyciski z rozwijanymi panelami */}
        <div className="filterBar">
          {panels.map((panel) => {
            const count = panelCount(panel);
            const open = openPanel === panel.id;
            return (
              <div key={panel.id} className="filterDrop">
                <button
                  type="button"
                  className={`filterButton${count ? " is-active" : ""}`}
                  aria-expanded={open}
                  aria-controls={`filtr-${panel.id}`}
                  onClick={() => setOpenPanel(open ? null : panel.id)}
                >
                  {panel.label}
                  {count > 0 && <span className="filterBadge">{count}</span>}
                </button>

                {open && (
                  <div id={`filtr-${panel.id}`} className="filterPanel">
                    {panel.groups.map(renderGroup)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* telefon: jeden przycisk na wszystkie filtry */}
        <button
          type="button"
          className="filtersToggle"
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />
          </svg>
          Filtry{active.length > 0 && ` (${active.length})`}
        </button>

        {sortSelect}
      </div>

      {filtersOpen && (
        <div id="catalog-filters" className="filterSheet">
          {panels.flatMap((panel) => panel.groups).map(renderGroup)}

          <button type="button" className="filtersApply" onClick={() => setFiltersOpen(false)}>
            Pokaż {filteredProjects.length} {projectsLabel(filteredProjects.length)}
          </button>
        </div>
      )}

      <div className="catalogResults">
        <div className="resultsInfo">
          <span className="resultsCount" aria-live="polite">
            {filteredProjects.length} {projectsLabel(filteredProjects.length)}
          </span>

          {(active.length > 0 || search) && (
            <div className="activeFilters">
              <span>Aktywne filtry:</span>

              {search && (
                <button type="button" className="activeChip" onClick={() => setSearch("")}>
                  „{search}”
                  <span aria-hidden="true">×</span>
                </button>
              )}

              {active.map(({ group, option }) => (
                <button
                  key={group.id + option.value}
                  type="button"
                  className="activeChip"
                  aria-label={`Usuń filtr ${group.label}: ${option.label}`}
                  onClick={() => toggle(group.id, option.value)}
                >
                  {group.label}: {option.label}
                  <span aria-hidden="true">×</span>
                </button>
              ))}

              <button type="button" className="activeChip activeChip--clear" onClick={clearFilters}>
                Wyczyść wszystkie ({active.length + (search ? 1 : 0)})
              </button>
            </div>
          )}
        </div>

        {filteredProjects.length > 0 ? (
          <div className="projectsGrid">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="emptyState">
            <strong>Nie znaleziono projektów</strong>
            <span>
              Spróbuj zmienić kryteria wyszukiwania.
            </span>

            <button onClick={clearFilters}>
              Wyczyść filtry
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectCard({
  project,
}: {
  project: Project;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HTMLImageElement>(null);

  // drugie zdjęcie odsłania się płynną plamą pod kursorem (przy ograniczonym ruchu zwykłe przenikanie z CSS)
  useEffect(() => {
    if (!frameRef.current || !hoverRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return liquidReveal(frameRef.current, hoverRef.current);
  }, [project.imageHover]);

  return (
    <Link
      to={`/projekty/${project.slug}`}
      className="projectCard"
    >
      <div className="projectImage" ref={frameRef}>
        <img
          src={project.image}
          alt={project.name}
          loading="lazy"
        />
        {project.imageHover && (
          <img
            ref={hoverRef}
            className="projectImageHover"
            src={project.imageHover}
            alt=""
            loading="lazy"
          />
        )}
        <div className="projectImageOverlay">
          <span>
            {/* etykieta jest wielkimi literami, ale jednostka zawsze małą: "DO 70m²" */}
            {project.category.split("m²").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="unit">m²</span>}
                {part}
              </Fragment>
            ))}
          </span>
        </div>
      </div>

      <div className="projectContent">
        <div className="projectTitle">
          <div>
            <span className="projectNumber">
              {project.id.toUpperCase()}
            </span>
            <h2>{project.name}</h2>
          </div>
        </div>

        <div className="mainArea">
          <strong>
            {project.usableArea.toLocaleString("pl-PL", {
              minimumFractionDigits: 1,
            })}{" "}
            m²
          </strong>
          <span>powierzchnia użytkowa</span>
        </div>

        {project.costs && (
          <p className="projectCost">
            Stan deweloperski <strong>{costFrom(developerCost(project.costs)[0])}</strong>
          </p>
        )}

        <div className="projectFooter">
          <span className="detailsButton">
            Zobacz
            <span>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}