import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ArrowUpRight, ExternalLink, Github, Linkedin, Mail } from "lucide-react";
import { projects } from "./data/projects.js";
import { about } from "./data/about.js";
import { blogPosts } from "./data/blog.js";
import ditherImage from "./assets/images/fulldither.png";
import stashDitherImage from "./assets/images/stashdither.png";
import businessCard from "./assets/images/contact/business.png";

const pages = ["About", "Projects", "Blog", "Contact"];
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function navigate(page) {
  const path = page === "Home" ? `${basePath}/` : `${basePath}/${page.toLowerCase()}`;
  history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

function getLinkIcon(label) {
  const normalized = label.toLowerCase();
  if (normalized.includes("github")) return Github;
  if (normalized.includes("linkedin")) return Linkedin;
  if (normalized.includes("email")) return Mail;
  return ArrowUpRight;
}

function useFrontPageImagePreload() {
  useEffect(() => {
    const sources = [
      ditherImage,
      ...about.images.map((image) => image.src),
      ...projects.flatMap((project) => project.images?.map((image) => image.src) || []),
      ...blogPosts.map((post) => post.imageSrc).filter(Boolean),
    ];
    [...new Set(sources)].forEach((source) => {
      const image = new Image();
      image.decoding = "async";
      image.src = source;
    });
  }, []);
}

function FadeImage({ className = "", onLoad, ...props }) {
  const imageRef = useRef(null);
  const onLoadRef = useRef(onLoad);
  const notifiedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    onLoadRef.current = onLoad;
  }, [onLoad]);

  const markLoaded = (event) => {
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    setLoaded(true);
    onLoadRef.current?.(event);
  };

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) {
      markLoaded({ currentTarget: image });
    }
  }, []);

  return (
    <img
      {...props}
      ref={imageRef}
      className={`${className} image-load-in ${loaded ? "image-loaded" : ""}`}
      onLoad={markLoaded}
    />
  );
}

function renderMarkdownInline(text) {
  const tokenPattern = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|[/#][^\s)]*)\)|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|`([^`]+)`|\*([^*]+)\*|_([^_]+)_)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenPattern.exec(text))) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[2] && match[3]) {
      const href = match[3];
      const isExternal = /^https?:\/\//.test(href);
      parts.push(
        <a
          className="text-circuit-cyan underline underline-offset-2"
          href={href}
          key={`${match.index}-${href}`}
          onClick={isExternal ? undefined : (event) => {
            event.preventDefault();
            navigate(href === "/" ? "Home" : href.replace(/^\/+/, ""));
          }}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noreferrer" : undefined}
        >
          {match[2]}
        </a>,
      );
    } else if (match[4] || match[5]) {
      parts.push(<strong key={match.index}>{match[4] || match[5]}</strong>);
    } else if (match[6]) {
      parts.push(<del key={match.index}>{match[6]}</del>);
    } else if (match[7]) {
      parts.push(<code key={match.index}>{match[7]}</code>);
    } else if (match[8] || match[9]) {
      parts.push(<em key={match.index}>{match[8] || match[9]}</em>);
    } else {
      parts.push(match[0]);
    }
    lastIndex = tokenPattern.lastIndex;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

function MarkdownContent({ children, className = "" }) {
  const source = String(children || "").replace(/\r\n/g, "\n").trim();
  const lines = source.split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    if (!lines[index].trim()) {
      index += 1;
      continue;
    }
    const fence = lines[index].match(/^(```|~~~)\s*(.*)$/);
    if (fence) {
      const code = [];
      const language = fence[2];
      index += 1;
      while (index < lines.length && !lines[index].startsWith(fence[1])) {
        code.push(lines[index++]);
      }
      index += 1;
      blocks.push(<pre className="markdown-code" key={`code-${index}`}><code data-language={language || undefined}>{code.join("\n")}</code></pre>);
      continue;
    }
    const heading = lines[index].match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const Heading = `h${heading[1].length}`;
      blocks.push(<Heading key={`heading-${index}`}>{renderMarkdownInline(heading[2])}</Heading>);
      index += 1;
      continue;
    }
    if (/^[-*+]\s+/.test(lines[index])) {
      const items = [];
      while (index < lines.length && /^[-*+]\s+/.test(lines[index])) items.push(lines[index++].replace(/^[-*+]\s+/, ""));
      blocks.push(<ul key={`list-${index}`}>{items.map((item) => <li key={item}>{renderMarkdownInline(item)}</li>)}</ul>);
      continue;
    }
    if (/^>\s?/.test(lines[index])) {
      const quote = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) quote.push(lines[index++].replace(/^>\s?/, ""));
      blocks.push(<blockquote key={`quote-${index}`}>{quote.flatMap((item, quoteIndex) => [...renderMarkdownInline(item), ...(quoteIndex < quote.length - 1 ? [<br key={quoteIndex} />] : [])])}</blockquote>);
      continue;
    }
    const image = lines[index].match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      const postImage = blogPosts.flatMap((post) => post.images || []).find((item) => item.markdownPath === image[2]);
      blocks.push(<FadeImage className="markdown-image" src={postImage?.src || image[2]} alt={image[1]} key={`image-${index}`} />);
      index += 1;
      continue;
    }
    const paragraph = [];
    while (index < lines.length && lines[index].trim() && !/^(#{1,4})\s+/.test(lines[index]) && !/^[-*+]\s+/.test(lines[index]) && !/^>\s?/.test(lines[index]) && !/^(```|~~~)/.test(lines[index])) paragraph.push(lines[index++]);
    blocks.push(<p key={`paragraph-${index}`}>{paragraph.flatMap((item, paragraphIndex) => [...renderMarkdownInline(item), ...(paragraphIndex < paragraph.length - 1 ? [<br key={paragraphIndex} />] : [])])}</p>);
  }
  return <div className={`markdown-content ${className}`}>{blocks}</div>;
}

function MarkdownDescription({ children }) {
  return <MarkdownContent className="project-description">{children}</MarkdownContent>;
}

function useContentReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return ready;
}

function PageSkeleton({ variant }) {
  return (
    <div className={`loading-skeleton loading-skeleton-${variant}`} aria-label="Loading content">
      <span className="skeleton-bar skeleton-bar-long" />
      <span className="skeleton-bar skeleton-bar-short" />
      <span className="skeleton-node" />
    </div>
  );
}

function SocialLinks({ links = [] }) {
  return (
    <div className="social-links-component">
      {links.map((link) => (
        <a
          href={link.url}
          key={link.url}
          target={link.url.startsWith("http") ? "_blank" : undefined}
          rel={link.url.startsWith("http") ? "noreferrer" : undefined}
        >
          {(() => {
            const Icon = getLinkIcon(link.label);
            return <Icon size={17} strokeWidth={2} aria-hidden="true" />;
          })()}
          {link.label}
          <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

function getImageRows(images, dimensions, imageLayout) {
  if (imageLayout?.length) {
    const imageById = new Map(
      images.map((image, index) => [image.id ?? index, image]),
    );
    return imageLayout
      .map((row) => {
        const references = Array.isArray(row) ? row : row.images;
        return references
          .map((reference) =>
            typeof reference === "number"
              ? images[reference]
              : imageById.get(reference),
          )
          .filter(Boolean);
      })
      .filter((row) => row.length > 0);
  }

  const rows = [];
  let tallRow = [];

  const flushTallRow = () => {
    if (tallRow.length) rows.push(tallRow);
    tallRow = [];
  };

  images.forEach((image) => {
    const size = dimensions[image.src];
    const ratio = size ? size.width / size.height : 1;
    const isLong = ratio >= 1.45;
    const isTall = ratio <= 0.8;

    if (isLong) {
      flushTallRow();
      rows.push([image]);
    } else if (isTall) {
      tallRow.push(image);
      if (tallRow.length === 2) flushTallRow();
    } else {
      flushTallRow();
      rows.push([image]);
    }
  });

  flushTallRow();
  return rows;
}

function AboutPage() {
  const x_offsets = [0, -6, 3, 5];
  const z_index = [0, 2, 1];
  return (
    <div className="about-layout-page">
      <div className="about-copy-column">
        <MarkdownContent className="about-blurb">{about.blurb}</MarkdownContent>
        <SocialLinks links={about.links} />
      </div>
      <div className="about-image-stack" aria-label="Images">
        {about.images.map((image, index) => (
          <FadeImage
            className=""
            src={image.src}
            alt={image.alt}
            key={image.src}
            style={{ 
              "--x-offset": x_offsets[index], 
              "--index": index, 
              "zIndex": z_index[index]
             }}
          />
        ))}
      </div>
    </div>
  );
}

function ProjectsPage() {
  const ready = useContentReady();
  const [readyProjects, setReadyProjects] = useState(() => new Set(
    projects.filter((project) => !project.images?.length).map((project) => project.id),
  ));
  if (!ready) return <PageSkeleton variant="projects" />;
  return (
    <div className="projects-grid">
      {[0, 1, 2].map((column) => (
        <div className="project-column" key={`project-column-${column}`}>
          {projects
            .filter((_, index) => index % 3 === column)
            .map((project) => (
              <article
          className={`project-card relative min-h-[180px] border border-circuit-maroon bg-circuit-yellow p-5 ${readyProjects.has(project.id) ? "project-card--ready" : "project-card--loading"}`}
          key={project.id}
          style={{
            gridColumn: project.cardSpan
              ? `span ${project.cardSpan}`
              : undefined,
                backgroundColor: project.background,
          }}
        >
          {project.stickers?.map((sticker, stickerIndex) => (
            <img
              className="project-sticker"
              src={sticker.src}
              alt=""
              aria-hidden="true"
              key={`${sticker.src}-${stickerIndex}`}
              style={{
                width: sticker.size,
                top: `${sticker.top}%`,
                right: sticker.right == null ? "auto" : `${sticker.right}%`,
                left: sticker.left == null ? "auto" : `${sticker.left}%`,
              }}
            />
          ))}
          {project.images?.length > 0 && (
            <ProjectImageGrid
              images={project.images}
              imageLayout={project.imageLayout}
              title={project.title}
              onReady={() => setReadyProjects((current) => new Set(current).add(project.id))}
            />
          )}
          <small className="flex items-center gap-2 font-mono text-circuit-cyan">
            {project.current && (
              <span className="current-project-tag">CURRENT</span>
            )}
            {project.category} · {project.year}
          </small>
          <h2 className="my-1 font-display text-xl font-medium">
            {project.title}
          </h2>
          {project.subtitle && (
            <h3 className="mb-2 font-display text-m font-medium text-gray-500">
              {project.subtitle}
            </h3>
          )}
          <MarkdownDescription>{project.description}</MarkdownDescription>
          {(project.videos?.length > 0 || project.links?.length > 0) && (
            <div className="project-action-links">
              {project.videos?.map((video) => (
                <a href={video.url} key={video.url} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} strokeWidth={2.2} aria-hidden="true" />
                  {video.label || "Watch video"}
                </a>
              ))}
              {project.links?.map((link) => (
                <a href={link.url} key={link.url} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} strokeWidth={2.2} aria-hidden="true" />
                  {link.label || "Open link"}
                </a>
              ))}
            </div>
          )}
          {project.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2 font-mono text-[9px] text-circuit-cyan">
              {project.tags.map((tag) => (
                <span className="border border-circuit-cyan px-1.5 py-1" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          )}
              </article>
            ))}
        </div>
      ))}
    </div>
  )
}

function BlogCard({ post, index }) {
  const [ready, setReady] = useState(!post.imageSrc);

  return (
    <article className={`blog-card ${ready ? "blog-card--ready" : "blog-card--loading"}`}>
      {post.imageSrc && (
        <div className="blog-card-media">
          <FadeImage className="blog-card-image" src={post.imageSrc} alt={post.imageAlt || ""} onLoad={() => setReady(true)} />
        </div>
      )}
      <header className="blog-post-header">
        <small>{post.date || `FIELD NOTE  /  ${String(index + 1).padStart(2, "0")}`}</small>
        <h2>{post.title}</h2>
        {post.description && <p className="blog-excerpt">{post.description}</p>}
      </header>
      <button className="blog-read-more" type="button" onClick={() => navigate(`Blog/${post.slug}`)}>
        Read more <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </article>
  );
}

function BlogPage() {
  const ready = useContentReady();
  if (!ready) return <PageSkeleton variant="blog" />;

  return (
    <div className="blog-grid">
      {[0, 1, 2].map((column) => (
        <div className="blog-column" key={`blog-column-${column}`}>
          {blogPosts.filter((_, index) => index % 3 === column).map((post, index) => {
            return <BlogCard post={post} index={index} key={post.slug} />;
          })}
        </div>
      ))}
    </div>
  );
}

function BlogArticlePage({ post }) {
  return (
    <article className="blog-article-page">
      <button className="blog-back-link" type="button" onClick={() => navigate("Blog")}>
        ← Back to all posts
      </button>
      <header className="blog-article-header">
        <small>{post.date}</small>
        <h2>{post.title}</h2>
        {post.description && <p>{post.description}</p>}
      </header>
      {post.imageSrc && (
        <div className="blog-article-media">
          <FadeImage src={post.imageSrc} alt={post.imageAlt || ""} />
        </div>
      )}
      <MarkdownContent className="blog-article-content">{post.content}</MarkdownContent>
    </article>
  );
}

function ContactPage() {
  const handleCardMove = (event) => {
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.transform = `rotate(-2deg) rotateX(${y * -20}deg) rotateY(${x * 20}deg)`;
  };

  const resetCardTilt = (event) => {
    event.currentTarget.style.transform = "rotate(-2deg)";
  };

  const startCardHover = (event) => {
    event.currentTarget.style.transform = "rotate(-2deg)";
  };

  const finishCardSlide = (event) => {
    if (event.animationName === "contact-card-slide") {
      event.currentTarget.style.transform = "rotate(-2deg)";
      event.currentTarget.style.animation = "none";
    }
  };

  return (
    <div className="contact-page">
      <section
        className="contact-card contact-card--empty"
        aria-label="Contact card"
        onMouseEnter={startCardHover}
        onMouseMove={handleCardMove}
        onMouseLeave={resetCardTilt}
        onAnimationEnd={finishCardSlide}
      >
        <img src={businessCard} style={{position: "absolute", width: "100%"}} />
        <div className="contact-card__surface">
          <div className="contact-card__content">
            <div>
              <a href="mailto:akermanmilo@gmail.com">
                {Array.from("akermanmilo@gmail.com").map((letter, index) => (
                  <span key={`${letter}-${index}`} style={{ "--letter-index": index }}>
                    {letter === " " ? "\u00a0" : letter}
                  </span>
                ))}
              </a>
              <p className="contact-card__message">Hey! If you like building, or think I would be a good fit for your project, feel free to reach out!</p>
            </div>
          </div>
        </div>
      </section>
      <p className="contact-card-message">Hey! If you like building, or think I would be a good fit for your project, feel free to reach out!</p>
      <SocialLinks links={about.links} />
    </div>
  );
}

function InnerPageLayout({ page, children, plain = false }) {
  return (
    <main className={`inner-page ${plain ? "inner-page--plain" : ""} min-h-screen overflow-y-auto overflow-x-hidden bg-paper px-[7%] py-7`}>
      <header className="inner-header flex flex-wrap items-center justify-between gap-4 border-b border-[#d6d2c4] pb-4">
        <button className="bg-transparent px-2 py-1 font-mono text-xs" onClick={() => navigate("Home")}>
          ← Milo Akerman
        </button>
        <nav className="flex flex-wrap gap-3">
          {pages.map((item) => (
            <button className={`bg-transparent px-2 py-1 font-mono text-xs ${item === page ? "text-circuit-maroon underline" : ""}`} key={item} onClick={() => navigate(item)}>
              {item}
            </button>
          ))}
        </nav>
      </header>
      <section className="page-content mx-auto my-17.5 max-w-275">
        <small className="font-mono text-circuit-cyan">{page.toUpperCase()}</small>
        <h1 className="my-2 mb-10 font-nice text-5xl font-medium">{page}</h1>
        {children}
      </section>
    </main>
  );
}

function ProjectImageGrid({ images, imageLayout, title, onReady }) {
  const [dimensions, setDimensions] = useState({});
  const [containerWidth, setContainerWidth] = useState(0);
  const grid = useRef(null);
  const loadedSources = useRef(new Set());
  const readyNotified = useRef(false);
  const rows = getImageRows(images, dimensions, imageLayout);

  useLayoutEffect(() => {
    if (!grid.current) return undefined;
    const updateWidth = () => setContainerWidth(grid.current.clientWidth);
    const observer = new ResizeObserver(updateWidth);
    observer.observe(grid.current);
    updateWidth();
    return () => observer.disconnect();
  }, []);

  const getRowHeight = (row) => {
    if (!containerWidth) return 180;
    const availableWidth = containerWidth - (row.length - 1) * 8;
    const aspectRatioTotal = row.reduce((total, image) => {
      const size = dimensions[image.src];
      return total + (size ? size.width / size.height : 1);
    }, 0);
    return Math.max(120, availableWidth / aspectRatioTotal);
  };

  return (
    <div className="mb-4 grid gap-2" ref={grid}>
      {rows.map((row, rowIndex) => (
        <div
          className="flex items-start justify-center gap-2 overflow-hidden"
          key={`${rowIndex}-${row.map((image) => image.src).join("-")}`}
          style={{ height: getRowHeight(row) || "auto" }}
        >
          {row.map((image) => {
            const size = dimensions[image.src];
            const aspectRatio = size ? size.width / size.height : 1;
            return (
              <div
                className="project-image-placeholder"
                key={image.src}
                style={{ flex: `${aspectRatio} 1 0%` }}
              >
                <FadeImage
                  className="block max-w-full object-contain"
                  src={image.src}
                  alt={image.alt || `${title} project image`}
                  onLoad={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    loadedSources.current.add(image.src);
                    setDimensions((current) => ({
                      ...current,
                      [image.src]: { width: naturalWidth, height: naturalHeight },
                    }));
                    if (!readyNotified.current && loadedSources.current.size === new Set(images.map((item) => item.src)).size) {
                      readyNotified.current = true;
                      onReady?.();
                    }
                  }}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Home() {
  const canvas = useRef(null);
  const wireSvg = useRef(null);
  const titlePins = useRef([]);
  const menuPins = useRef([]);
  const diodePins = useRef([]);
  const diodeComponent = useRef(null);
  const updatePin = useRef(null);
  const drag = useRef(null);
  const wasDragged = useRef(false);

  const [positions, setPositions] = useState([
    { x: 7.6, y: 16.8 },
    { x: 79, y: 39.5 },
    { x: 68.3, y: 52.5 },
    { x: 72.8, y: 65.5 },
    { x: 69, y: 78.2 },
    { x: 55, y: 26.9 },
    { x: 27, y: 58 },
    { x: 8, y: 51 },
  ]);
  const contentReady = useContentReady();
  useFrontPageImagePreload();

  const measure = useCallback(() => {
    const box = canvas.current?.getBoundingClientRect();
    if (!box || !titlePins.current[0]) return;
    const point = (element) => {
      const rect = element.getBoundingClientRect();
      return {
        x: ((rect.left + rect.width / 2 - box.left) / box.width) * 1000,
        y: ((rect.top + rect.height / 2 - box.top) / box.height) * 600,
      };
    };
    menuPins.current.forEach((pin, index) => {
      if (!pin) return;
      const start = point(titlePins.current[index]);
      const end = point(pin);
      const bend = start.x + (end.x - start.x) * 0.52;
      const verticalWire = Math.abs(end.y - start.y) > Math.abs(end.x - start.x) || index == 2;
      let path = `M${start.x},${start.y} H${bend} V${end.y} H${end.x}`;

      if (index === 1 && diodeComponent.current) {
        diodeComponent.current.style.transform = verticalWire
          ? "rotate(90deg)"
          : "";
      }

      if (index === 1 && diodePins.current[0] && diodePins.current[1]) {
        const diodeIn = point(diodePins.current[0]);
        const diodeOut = point(diodePins.current[1]);
        const firstBend = start.x + (diodeIn.x - start.x) * 0.54;
        const secondBend = diodeOut.x + (end.x - diodeOut.x) * 0.52;
        path = `M${start.x},${start.y} H${firstBend} V${diodeIn.y} H${diodeIn.x} M${diodeOut.x},${diodeOut.y} H${secondBend} V${end.y} H${end.x}`;
      }

      if (index === 0 || index === 2) {
        if (verticalWire) {
          const decorationY = start.y + (end.y - start.y) * 0.62;
          path = `M${start.x},${start.y} H${bend} V${decorationY - 27} M${bend},${decorationY + 27} V${end.y} H${end.x}`;
        } else {
          const decorationX = start.x + (end.x - start.x) * 0.32;
          path = `M${start.x},${start.y} H${decorationX - 27} M${decorationX + 27},${start.y} H${bend} V${end.y} H${end.x}`;
        }
      }

      wireSvg.current
        ?.querySelectorAll(`[data-wire="${index}"]`)
        .forEach((wire) => wire.setAttribute("d", path));
      const decoration = wireSvg.current?.querySelector(
        `[data-decor="${index}"]`,
      );
      if (decoration) {
        const decorationPosition = verticalWire
          ? `${bend} ${start.y + (end.y - start.y) * 0.62}`
          : `${start.x + (end.x - start.x) * 0.32} ${start.y}`;
        decoration.setAttribute(
          "transform",
          `translate(${decorationPosition})${verticalWire ? " rotate(90)" : ""}`,
        );
      }

    });

    if (updatePin.current) {
      const start = point(titlePins.current[4]);
      const end = point(updatePin.current);
      const bend = start.x + (end.x - start.x) * 0.5;
      const path = `M${start.x},${start.y} H${bend} V${end.y} H${end.x}`;
      wireSvg.current
        ?.querySelectorAll('[data-wire="4"]')
        .forEach((wire) => wire.setAttribute("d", path));
      const decoration = wireSvg.current?.querySelector('[data-decor="4"]');
      if (decoration)
        decoration.setAttribute(
          "transform",
          `translate(${start.x + (end.x - start.x) * 0.38} ${start.y})`,
        );
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (canvas.current) observer.observe(canvas.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const startDrag = (event, index) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const rect = canvas.current.getBoundingClientRect();
    const element = event.currentTarget;
    drag.current = {
      index,
      pointerId: event.pointerId,
      startPointer: { x: event.clientX, y: event.clientY },
      startPosition: positions[index],
      rect,
      element,
      frame: 0,
    };
    wasDragged.current = false;
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", moveDrag, { passive: false });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
  };

  const moveDrag = (event) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointerId) return;
    event.preventDefault();
    const dx = event.clientX - current.startPointer.x;
    const dy = event.clientY - current.startPointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) wasDragged.current = true;
    if (current.frame) return;

    current.frame = requestAnimationFrame(() => {
      current.frame = 0;
      const widthPercent =
        (current.element.offsetWidth / current.rect.width) * 100;
      const heightPercent =
        (current.element.offsetHeight / current.rect.height) * 100;
      let x = current.startPosition.x + (dx / current.rect.width) * 100;
      let y = current.startPosition.y + (dy / current.rect.height) * 100;
      if (current.index === 5) {
        x = Math.max(widthPercent / 2, Math.min(100 - widthPercent / 2, x));
        y = Math.max(heightPercent / 2, Math.min(100 - heightPercent / 2, y));
      } else {
        x = Math.max(0, Math.min(100 - widthPercent, x));
        y = Math.max(0, Math.min(100 - heightPercent, y));
      }
      current.element.style.left = `${x}%`;
      current.element.style.top = `${y}%`;
      measure();
    });
  };

  const endDrag = (event) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointerId) return;
    if (current.frame) cancelAnimationFrame(current.frame);
    const x = parseFloat(current.element.style.left);
    const y = parseFloat(current.element.style.top);
    setPositions((previous) =>
      previous.map((position, index) =>
        index === current.index ? { x, y } : position,
      ),
    );
    drag.current = null;
    document.body.style.userSelect = "";
    window.removeEventListener("pointermove", moveDrag);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);
  };
  return (
    <main className="home-schematic">
      {!contentReady && <PageSkeleton variant="home" />}
      <header className="home-navbar">
        <button onClick={() => navigate("Home")}>Milo Akerman</button>
        <nav>
          {pages.map((p) => (
            <button key={p} onClick={() => navigate(p)}>
              {p}
            </button>
          ))}
        </nav>
      </header>
          <div style={{position: "absolute", opacity: "20%"}}>
          <FadeImage className="home-decorimg" src={stashDitherImage} alt="" aria-hidden="true" />
          </div>
      <div className="wire-layer" ref={canvas}>
        <svg
          ref={wireSvg}
          className="home-wires"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path className="wire-base" data-wire={i} />
              <path className="wire-current" data-wire={i} />
              {(i === 0 || i === 2) && (
                <g className="wire-decoration" data-decor={i}>
                  <rect x="-26" y="-10" width="52" height="20" />
                  <path
                    d={
                      i === 0
                        ? "M-26 0h8l5-7 9 14 9-14 9 14 5-7h7"
                        : "M-26 0h16m0-9v18m10-18v18m0-9h26"
                    }
                  />
                </g>
              )}
            </g>
          ))}
        </svg>
        <section
          className="title-component draggable"
          style={{ left: `${positions[0].x}%`, top: `${positions[0].y}%` }}
          onPointerDown={(e) => startDrag(e, 0)}
        >
          <small>//// PORTFOLIO v.1.0.0 rev1 by miloaker</small>
          <h1>Milo Akerman</h1>
          <MarkdownContent className="bio-placeholder"> 
              Hi! I am a Computer Engineer at Brown University. I like building 
              analog instruments, robots, computers, and everything in between. 
              You can keep up with my current projects on my [blog!](/blog)
            </MarkdownContent>
          {Array.from({ length: 5 }, (_, i) => (
              <span
                className="title-pin"
                style={{ top: `${18 + i * 16}%` }}
                key={i}
              >
                <span className="pin-lead" />
                <span
                  className="pin pin-right"
                  ref={(el) => (titlePins.current[i] = el)}
                />
                <span className="pin-number">{i + 1}</span>
              </span>
          ))}
        </section>
        <figure
          className="dither-component draggable"
          style={{ left: `${positions[7].x}%`, top: `${positions[7].y}%` }}
          onPointerDown={(e) => startDrag(e, 7)}
        >
          <FadeImage src={ditherImage} alt="Dithered portrait" />
          <figcaption>//// HEY! HOW'D I GET HERE?</figcaption>
        </figure>
        <nav className="home-menu">
          {pages.map((page, i) => (
            <button
              key={page}
              style={{
                left: `${positions[i + 1].x}%`,
                top: `${positions[i + 1].y}%`,
              }}
              className="menu-component draggable"
              onPointerDown={(e) => startDrag(e, i + 1)}
              onClick={(e) => {
                if (wasDragged.current) {
                  e.preventDefault();
                  wasDragged.current = false;
                } else navigate(page);
              }}
            >
              <span
                className="pin pin-left"
                ref={(el) => (menuPins.current[i] = el)}
              />
              <span className="menu-pin-meta">
                <span>{i + 1}</span>
              </span>
              {page}
            </button>
          ))}
        </nav>
        <div
          className="diode-component draggable"
          ref={diodeComponent}
          style={{ left: `${positions[5].x}%`, top: `${positions[5].y}%` }}
          onPointerDown={(e) => startDrag(e, 5)}
        >
          <span
            ref={(el) => (diodePins.current[0] = el)}
            className="diode-pin diode-in"
          />
          <svg viewBox="0 0 44 24" aria-label="Diode">
            <path d="M4 12h10m0-9 16 9-16 9V3m16-1v20m0-10h10" />
          </svg>
          <span
            ref={(el) => (diodePins.current[1] = el)}
            className="diode-pin diode-out"
          />
        </div>
        <article
          className="updates-component draggable"
          style={{ left: `${positions[6].x}%`, top: `${positions[6].y}%` }}
          onPointerDown={(e) => startDrag(e, 6)}
        >
          <small>UPDATES</small>
          <p>
            I am working on a HID device named AFMI (Adaptive Fine Motor Interface). 
            Follow my progress on the projects page!
          </p>
          <p>Hello, world! I made this website.</p>
          <span className="updates-pin">
            <span className="pin-number">5</span>
            <span className="pin-lead" />
            <span ref={updatePin} className="pin pin-right" />
          </span>
        </article>
      </div>
      <span className="home-coordinate">HOME · 01</span>
    </main>
  );
}

function App() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const update = () => setPath(location.pathname);
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);
  const relativePath = path.startsWith(basePath)
    ? path.slice(basePath.length)
    : path;
  const blogArticleMatch = relativePath.match(/^\/blog\/([^/]+)\/?$/);
  const blogArticle = blogArticleMatch
    ? blogPosts.find((post) => post.slug === blogArticleMatch[1])
    : null;
  if (blogArticle) {
    return <InnerPageLayout page="Blog" plain><BlogArticlePage post={blogArticle} /></InnerPageLayout>;
  }
  const page =
    pages.find((item) => `/${item.toLowerCase()}` === relativePath) || "Home";
  if (page === "Home") return <Home />;
  const pageContent = {
    About: <AboutPage />,
    Projects: <ProjectsPage />,
    Blog: <BlogPage />,
    Contact: <ContactPage />,
  }[page];
  return <InnerPageLayout page={page}>{pageContent}</InnerPageLayout>;
}

export default App;


