import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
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

export function ProjectCatalog({
  projects,
  hideHeader = false,
}: ProjectCatalogProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Wszystkie");
  const [floors, setFloors] = useState("Wszystkie");
  const [roof, setRoof] = useState("Wszystkie");
  const [garage, setGarage] = useState("Wszystkie");
  const [building, setBuilding] = useState("Wszystkie");
  const [area, setArea] = useState("Wszystkie");
  const [sort, setSort] = useState<SortOption>("name");

  const filteredProjects = useMemo(() => {
    const result = projects.filter((project) => {
      const searchMatch =
        project.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        project.category
          .toLowerCase()
          .includes(search.toLowerCase());

      const categoryMatch =
        category === "Wszystkie" ||
        project.category === category;

      const floorsMatch =
        floors === "Wszystkie" ||
        project.floors.toString() === floors;

      const roofMatch =
        roof === "Wszystkie" ||
        project.roofType === roof;

      const garageMatch =
        garage === "Wszystkie" ||
        project.garage.toString() === garage;

      // zabudowa: bliźniak i szeregowiec to wersje domów, reszta jest wolnostojąca
      const buildingType =
        project.variant === "blizniak" || project.variant === "szeregowiec"
          ? project.variant
          : "wolnostojacy";
      const buildingMatch =
        building === "Wszystkie" || buildingType === building;

      let areaMatch = true;

      if (area === "do-100") {
        areaMatch = project.usableArea <= 100;
      }

      if (area === "100-150") {
        areaMatch =
          project.usableArea > 100 &&
          project.usableArea <= 150;
      }

      if (area === "150-200") {
        areaMatch =
          project.usableArea > 150 &&
          project.usableArea <= 200;
      }

      if (area === "200-plus") {
        areaMatch = project.usableArea > 200;
      }

      return (
        searchMatch &&
        categoryMatch &&
        floorsMatch &&
        roofMatch &&
        garageMatch &&
        buildingMatch &&
        areaMatch
      );
    });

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
  }, [
    projects,
    search,
    category,
    floors,
    roof,
    garage,
    building,
    area,
    sort,
  ]);

  const clearFilters = () => {
    setSearch("");
    setCategory("Wszystkie");
    setFloors("Wszystkie");
    setRoof("Wszystkie");
    setGarage("Wszystkie");
    setBuilding("Wszystkie");
    setArea("Wszystkie");
    setSort("name");
  };

  return (
    <section className="catalog">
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
          <strong>{filteredProjects.length}</strong>
          <span>projektów</span>
        </div>
      </header>}

      <div className="catalogToolbar">
        <div className="searchBox">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            placeholder="Szukaj projektu..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={category}
          onChange={(event) =>
            setCategory(event.target.value)
          }
        >
          <option>Wszystkie</option>
          <option value="do 70m²">do 70m²</option>
          <option value="Tradycyjny">Tradycyjny</option>
          <option value="Stodoła">Stodoła</option>
          <option value="Parterowy">Parterowy</option>
        </select>

        <select
          value={area}
          onChange={(event) =>
            setArea(event.target.value)
          }
        >
          <option value="Wszystkie">
            Pow. użytkowa
          </option>
          <option value="do-100">do 100 m²</option>
          <option value="100-150">100-150 m²</option>
          <option value="150-200">150-200 m²</option>
          <option value="200-plus">powyżej 200 m²</option>
        </select>

        <select
          value={floors}
          onChange={(event) =>
            setFloors(event.target.value)
          }
        >
          <option>Wszystkie</option>
          <option value="1">Parterowy</option>
          <option value="2">2 kondygnacje</option>
        </select>

        <select
          value={roof}
          onChange={(event) =>
            setRoof(event.target.value)
          }
        >
          <option>Wszystkie</option>
          <option value="▲">Dwuspadowy</option>
          <option value="◆">Czterospadowy</option>
          <option value="▬">Płaski</option>
        </select>

        <select
          value={garage}
          onChange={(event) =>
            setGarage(event.target.value)
          }
        >
          <option>Wszystkie</option>
          <option value="0">Bez garażu</option>
          <option value="1">1 stanowisko</option>
          <option value="2">2 stanowiska</option>
        </select>

        <select
          aria-label="Zabudowa"
          value={building}
          onChange={(event) =>
            setBuilding(event.target.value)
          }
        >
          <option value="Wszystkie">Zabudowa</option>
          <option value="wolnostojacy">Wolnostojący</option>
          <option value="blizniak">Bliźniak</option>
          <option value="szeregowiec">Szeregowiec</option>
        </select>
      </div>

      <div className="catalogResults">
        <div className="resultsInfo">
          <span>
            {filteredProjects.length} wyników
          </span>

          {(search ||
            category !== "Wszystkie" ||
            floors !== "Wszystkie" ||
            roof !== "Wszystkie" ||
            garage !== "Wszystkie" ||
            building !== "Wszystkie" ||
            area !== "Wszystkie") && (
            <button onClick={clearFilters}>
              Wyczyść filtry
            </button>
          )}

          {/* sortowanie obok liczby wyników, osobno od filtrów */}
          <label className="sortField">
            <span>Sortuj:</span>
            <select
              className="sortSelect"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as SortOption)
              }
            >
              <option value="name">Alfabetycznie</option>
              <option value="areaAsc">Od najmniejszej powierzchni</option>
              <option value="areaDesc">Od największej powierzchni</option>
            </select>
          </label>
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
          <span>{project.category}</span>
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