import { FaInstagram } from "react-icons/fa";
import { SiSketchfab } from "react-icons/si";
import { FiArrowUp } from "react-icons/fi";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { scrollToTarget } from "../lib/scrollToTarget";


const cn = (...classes: Array<string | undefined | false>) =>
  classes.filter(Boolean).join(" ");

// "#top" przewija skryptem — na podstronach (projekt, realizacja) nie ma sekcji #top
const Link = ({
  href,
  children,
  onClick,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    href={href}
    onClick={(event) => {
      onClick?.(event);
      if (href === "#top" && !document.getElementById("top")) {
        event.preventDefault();
        scrollToTarget(0);
      }
    }}
    {...props}
  >
    {children}
  </a>
);

interface ShinyTextProps {
  text?: string;
  isShining?: boolean;
  speed?: number;
  className?: string;
  children?: React.ReactNode;
}

interface FooterLink {
  label: string;
  href: string;
  icon?: React.ReactNode; // gdy podana, komórka pokazuje ikonę zamiast napisu
}

interface SocialLink {
  href: string;
  icon: React.ReactNode;
  ariaLabel: string;
}

interface FooterProps {
  socialLinks?: SocialLink[];
  links?: FooterLink[];
  companyDescription?: string;
  copyright?: {
    companyName?: string;
    year?: number;
    additionalText?: string;
  };
}

const ShinyText = ({
  text,
  children,
  isShining = false,
  speed = 1,
  className = ''
}: ShinyTextProps) => {
  const content = children || text;

  return (
    <div
      className={cn("text-inherit bg-clip-text inline-block transition-opacity", className)}
      style={{
        backgroundImage: 'linear-gradient(120deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(255, 255, 255, 0) 60%)',
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
        backgroundPosition: isShining ? '-100%' : '110%',
        transition: isShining ? `background-position ${speed}s linear` : 'none',
      }}
    >
      {content}
    </div>
  );
};

const DecryptText = ({
  text,
  className,
  isDecrypting = false,
  duration = 0.1
}: {
  text: string;
  className?: string;
  isDecrypting?: boolean;
  duration?: number;
}) => {
  const [displayText, setDisplayText] = useState(text);
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?/";

  useEffect(() => {
    if (!isDecrypting) {
      setDisplayText(text);
      return;
    }

    let interval: NodeJS.Timeout | undefined;
    let iteration = 0;

    if (interval) {
      clearInterval(interval);
    }

    interval = setInterval(() => {
      setDisplayText(prev =>
        prev.split("").map((char, index) => {
          if (char === " ") return " ";

          if (index < iteration) return text[index];

          return characters[Math.floor(Math.random() * characters.length)];
        }).join("")
      );

      iteration += 1 / 3;

      if (iteration >= text.length) {
        if (interval) {
          clearInterval(interval);
        }
        setDisplayText(text);
      }
    }, duration * 1000 / text.length);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isDecrypting, text, duration]);

  return <span className={className}>{displayText}</span>;
};

const AnimatedLink = ({
  href,
  children,
  className,
  ariaLabel
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string; // nazwa dla czytników ekranu, gdy w komórce jest ikona
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const textContent = typeof children === 'string' ? children : '';

  return (
    <motion.div
      className="relative overflow-hidden"
      whileHover="hover"
      initial="initial"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="absolute inset-0 bg-white/10 z-0"
        variants={{
          initial: { x: "-100%" },
          hover: { x: 0 }
        }}
        transition={{ duration: 0.3 }}
      />
      <Link
        href={href}
        aria-label={ariaLabel}
        className={cn("z-10 relative h-full", className)}
      >
        {typeof children === 'string' ? (
          <ShinyText isShining={isHovered} speed={1}>
            {/* numer telefonu zostaje czytelny — mieszanie znaków tylko na pozostałych linkach */}
            {href.startsWith('tel:') ? textContent : <DecryptText text={textContent} isDecrypting={isHovered} />}
          </ShinyText>
        ) : (
          // ikona: nazwę czyta czytnik z aria-label linku, sam rysunek jest ukryty
          <span aria-hidden={ariaLabel ? true : undefined} className="flex">{children}</span>
        )}
      </Link>
    </motion.div>
  );
};

const AnimatedIconLink = ({
  href,
  icon,
  ariaLabel,
  className
}: {
  href: string;
  icon: React.ReactNode;
  ariaLabel: string;
  className?: string;
}) => {
  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      whileHover="hover"
      initial="initial"
    >
      <motion.div
        className="absolute inset-0 bg-white/10 z-0"
        variants={{
          initial: { x: "-100%" },
          hover: { x: 0 }
        }}
        transition={{ duration: 0.3 }}
      />
      <Link
        href={href}
        aria-label={ariaLabel}
        // link wypełnia cały kafelek (na telefonie ~1/2 szerokości), nie tylko ikonę 32 px
        className="text-white hover:text-[var(--orange)] transition-colors z-10 relative self-stretch w-full flex items-center justify-center"
      >
        <span aria-hidden="true" className="flex">{icon}</span>
      </Link>
    </motion.div>
  );
};

export function Footer({
  socialLinks = [
    {
      href: "https://instagram.com",
      icon: <FaInstagram size={32} />,
      ariaLabel: "Instagram"
    },
    {
      href: "https://sketchfab.com/ARCHinLAND",
      icon: <SiSketchfab size={32} />,
      ariaLabel: "Sketchfab"
    }
  ],
  links = [
    { label: "Mail", href: "mailto:ARCHinLAND@wp.pl" },
    { label: "790 820 114", href: "tel:+48790820114" },
    { label: "Do góry", href: "#top", icon: <FiArrowUp size={28} /> },
    { label: "Projekty", href: "/#projects" }
  ],
  companyDescription = "ARCHITECTURE in LAND DEVELOPMENT",
  copyright = {
    companyName: "ARCHinLAND",
    year: new Date().getFullYear(),
    additionalText: "ARCHITECTURE in LAND DEVELOPMENT"
  }
}: FooterProps) {
  // licznik odwiedzin od początku (Cloudflare Web Analytics przez /api/odwiedziny, odświeżany co godzinę).
  // Gdy liczby nie ma (np. lokalnie albo bez klucza w Cloudflare), napis się nie pokazuje
  const [visits, setVisits] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/odwiedziny")
      .then((r) => (r.ok && r.status === 200 ? r.json() : null))
      .then((d) => {
        if (alive && d && typeof d.visits === "number" && d.visits > 0) setVisits(d.visits);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
  <footer className="w-full bg-[#2d2d2d] text-white relative z-50">
      <div className="w-full pb-8 min-[1250px]:pb-16">
        {/* szerokość jak w reszcie sekcji: --container i --gutter z globals.css */}
        <div className="container">
        <div className="grid grid-cols-1 min-[1250px]:grid-cols-12 min-[1250px]:grid-rows-2 border-t border-b border-[var(--border-inverse)]">

          <div className="flex min-[1250px]:hidden border-b border-[var(--border-inverse)]">
            {socialLinks.slice(0, 2).map((link, i) => (
              <AnimatedIconLink
                key={link.ariaLabel}
                href={link.href}
                icon={link.icon}
                ariaLabel={link.ariaLabel}
                className={cn(
                  "flex-1 aspect-square flex items-center justify-center",
                  i < socialLinks.length - 1 ? "border-r border-[var(--border-inverse)]" : ""
                )}
              />
            ))}
          </div>

          {socialLinks.slice(0, 2).map((link) => (
            <AnimatedIconLink
              key={link.ariaLabel}
              href={link.href}
              icon={link.icon}
              ariaLabel={link.ariaLabel}
              className="hidden min-[1250px]:flex min-[1250px]:col-span-1 min-[1250px]:row-span-1 border-r border-b border-[var(--border-inverse)] aspect-square items-center justify-center"
            />
          ))}

          {/* puste szare pole obok ikon (dawniej zdjęcie realizacji); na telefonie go nie ma */}
          <div className="hidden min-[1250px]:block min-[1250px]:col-span-8 min-[1250px]:row-span-1 border-b border-r border-[var(--border-inverse)]" aria-hidden="true" />

          <div className="grid grid-cols-2 min-[1250px]:hidden border-b border-[var(--border-inverse)]">
            {links.slice(0, 4).map((link, i) => (
              <AnimatedLink
                key={link.label}
                href={link.href}
                ariaLabel={link.icon ? link.label : undefined}
                className={cn(
                  "aspect-square flex items-center justify-center text-sm text-white hover:text-[var(--orange)] transition-colors w-full",
                  i % 2 === 0 ? "border-r border-[var(--border-inverse)]" : "",
                  i < 2 ? "border-b border-[var(--border-inverse)]" : ""
                )}
              >
                {link.icon ?? link.label}
              </AnimatedLink>
            ))}
          </div>

          {links.slice(0, 2).map((link, i) => (
            <AnimatedLink
              key={link.label}
              href={link.href}
              ariaLabel={link.icon ? link.label : undefined}
              className={cn(
                "hidden min-[1250px]:flex min-[1250px]:col-span-1 min-[1250px]:row-span-1 border-b border-[var(--border-inverse)] aspect-square items-center justify-center text-sm text-white hover:text-[var(--orange)] transition-colors w-full",
                i === 0 ? "border-r border-[var(--border-inverse)]" : ""
              )}
            >
              {link.icon ?? link.label}
            </AnimatedLink>
          ))}

          <div className="px-4 py-6 min-[1250px]:py-8 min-[1250px]:col-span-10 min-[1250px]:row-span-1 border-b min-[1250px]:border-b-0 min-[1250px]:border-r border-[var(--border-inverse)] text-xs text-white/70 leading-relaxed">
            <p>{companyDescription}</p>
          </div>

          {links.slice(2, 5).map((link, i) => (
            <AnimatedLink
              key={link.label}
              href={link.href}
              ariaLabel={link.icon ? link.label : undefined}
              className={cn(
                "hidden min-[1250px]:flex min-[1250px]:col-span-1 min-[1250px]:row-span-1 aspect-square items-center justify-center text-sm text-white hover:text-[var(--orange)] transition-colors w-full",
                i < links.slice(2, 5).length - 1 ? "border-r border-[var(--border-inverse)]" : ""
              )}
            >
              {link.icon ?? link.label}
            </AnimatedLink>
          ))}
        </div>

        <div className="py-6 min-[1250px]:py-8 text-center text-xs text-white/50">
          <p>{copyright.companyName} ©{copyright.year} Wszelkie prawa zastrzeżone</p>
          {copyright.additionalText && <p className="mt-2">{copyright.additionalText}</p>}
          {visits !== null && (
            // sama liczba, zapisana jak numer (01.475 = 475 odwiedzin), żeby nie rzucała się w oczy
            <p className="mt-2 tabular-nums" aria-hidden="true">01.{String(visits).padStart(3, "0")}</p>
          )}
        </div>
        </div>
      </div>

    </footer>
  );
}

export default Footer;