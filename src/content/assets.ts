/**
 * Central asset registry for every page.
 *
 * Every image, video and logo the homepage renders is referenced from here, so a
 * final asset can be swapped by changing one path. Keep the documented aspect ratio
 * (see /asset-manifest.md) and the layout will not change.
 *
 * Temporary photography is from Unsplash (Unsplash License) and lives in
 * /public/assets/placeholders. Status for each entry is tracked in the manifest.
 */

export type ImageAsset = {
  id: string
  src: string
  alt: string
  width: number
  height: number
  /** CSS object-position, used where the crop matters (desktop when mobilePosition is also set). */
  position?: string
  /** Optional mobile (< md) CSS object-position when desktop and mobile crops differ. */
  mobilePosition?: string
  /** Responsive candidates (`url 640w, …`). Pair with a `sizes` attribute where the image is rendered. */
  srcSet?: string
  /**
   * An architectural render / design visualisation, not a photograph of something built.
   * Pages that show it say so (see docs/serenova-content.md, "Imagery").
   */
  visualisation?: boolean
}

export type VideoAsset = {
  id: string
  /** MP4/WebM source. Leave undefined until the final film exists: the poster/slides are shown instead. */
  src?: string
  poster: ImageAsset
}

/* -------------------------------------------------------------------------- */
/* Brand identity (see /asset-manifest.md, "Brand")                            */
/* -------------------------------------------------------------------------- */

export type BrandImage = { src: string; width: number; height: number }

/**
 * Official Products Palace artwork. `public/logo.png` and `public/favicon.png` are
 * the supplied masters (500×500 transparent canvases). The page uses copies with
 * the empty transparent margin trimmed off (artwork, colours and proportions
 * untouched), so the logo can be sized and aligned by its visible edges.
 *
 * Also read by vite.config.ts, which writes these values into the HTML partials
 * (favicon links, loader logo), so every brand path lives here.
 */
export const brandAssets = {
  /** Supplied masters (source of truth for every derivative below). */
  master: { logo: '/logo.png', favicon: '/favicon.png' },
  /** Full lock-up: gold arch + black "PRODUCTS PALACE / LIMITED". For light surfaces only. */
  logo: { src: '/assets/brand/logo-lockup.png', width: 495, height: 115 } satisfies BrandImage,
  /** Gold arch symbol alone (trimmed from favicon.png). Reads on light and dark surfaces. */
  mark: { src: '/assets/brand/logo-mark.png', width: 433, height: 350 } satisfies BrandImage,
  /**
   * PENDING: an approved light/reversed lock-up for dark surfaces (transparent
   * desktop header, footer). Until it exists those places show `mark`.
   */
  logoReversed: null as BrandImage | null,
  /** Browser icons: the supplied favicon plus generated .ico and Apple touch derivatives. */
  favicon: { png: '/favicon.png', ico: '/favicon.ico', appleTouch: '/apple-touch-icon.png' },
  /** Bump when the brand icons change, so browsers drop cached favicons. */
  version: '2',
}

const P = '/assets/placeholders'
const HOME_PHOTOS = '/assets/homepage'

const img = (id: string, src: string, alt: string, width: number, height: number, position?: string): ImageAsset => ({
  id,
  src: `${P}/${src}`,
  alt,
  width,
  height,
  position,
})

const homePhoto = (
  id: string,
  file: string,
  alt: string,
  width: number,
  height: number,
  position?: string,
  mobilePosition?: string,
): ImageAsset => ({
  id,
  src: `${HOME_PHOTOS}/${file}`,
  alt,
  width,
  height,
  position,
  mobilePosition,
})

export const heroSlides: ImageAsset[] = [
  homePhoto('hero-01', 'facade.webp', 'White residence with charcoal-framed glazing and palms at the frontage', 1578, 996, '60% 46%', '62% 45%'),
  homePhoto('hero-02', 'entry.webp', 'Open timber door looking through to a naturally lit hallway', 1535, 1024, '48% 50%', '43% 49%'),
  homePhoto('hero-03', 'living-staged.webp', 'Living room with a linen sofa and an open black staircase', 1675, 939, '55% 55%', '45% 65%'),
  homePhoto('hero-04', 'balcony.webp', 'Covered balcony with glass railing and pale tile', 1649, 954, '49% 49%', '49% 52%'),
]

export const heroFilm: VideoAsset = {
  id: 'hero-film',
  src: undefined,
  poster: heroSlides[0],
}

export const aboutGallery: ImageAsset[] = [
  homePhoto('about-01', 'stair.webp', 'Black open staircase beside a softly lit tiled landing', 1621, 970, '55% 52%', '52% 52%'),
  homePhoto('about-02', 'bedroom-staged.webp', 'Bedroom with an upholstered bed and timber wardrobe', 1470, 1070, '46% 60%', '45% 60%'),
  homePhoto('about-03', 'kitchen.webp', 'Fitted kitchen with warm cabinetry and a pale worktop', 1534, 1025, '55% 53%', '51% 54%'),
  homePhoto('about-04', 'facade.webp', 'White residential frontage with dark-framed glazing and palms', 1578, 996, '62% 48%', '61% 48%'),
]

/**
 * "The lives we design around" carousel, one image per household (same order as
 * `people.stories` in home.ts). Scoped strictly to the homepage carousel.
 */
export const peopleImages: ImageAsset[] = [
  homePhoto('people-building', 'study-staged.webp', 'Study with a compact walnut desk beside a window', 1672, 941, '49% 56%', '45% 57%'),
  homePhoto('people-newlyweds', 'kitchen.webp', 'Fitted kitchen with a pale worktop and charcoal lower cabinets', 1534, 1025, '49% 54%', '46% 55%'),
  homePhoto('people-family', 'kids-staged.webp', 'Child’s room with a daybed near the window', 1535, 1024, '70% 58%', '73% 62%'),
  homePhoto('people-arrived', 'dining-staged.webp', 'Family dining area with a walnut table and soft upholstered chairs', 1024, 1536, '58% 58%', '59% 61%'),
]

export const expertiseFilm: VideoAsset = {
  id: 'expertise-film',
  src: undefined,
  poster: homePhoto(
    'expertise-film-poster',
    'living-staged.webp',
    'Living room with neutral linen furniture and a black open stair',
    1675,
    939,
    '55% 58%',
    '47% 63%',
  ),
}

/** "Our promise" cards (decorative, under a dark gradient), same order as `promises` in brand.ts. */
export const promiseImages: ImageAsset[] = [
  img('promise-safety', 'hero/hero-01.jpg', 'A home lit warmly at dusk', 1920, 1080),
  img('promise-quiet', 'about/lifestyle-02.jpg', 'A calm bedroom', 720, 600),
  img('promise-neighbours', 'projects/project-03.jpg', 'Homes with neighbouring balconies', 1400, 1220),
  img('promise-time', 'about/lifestyle-03.jpg', 'A kitchen ready for dinner at home', 520, 900),
  img('promise-quality', 'projects/project-04.jpg', 'Carefully detailed residential architecture', 1400, 1220),
]

/* The homepage "Our first address" section shows the featured development's own imagery
   (src/content/projects/), so it has no placeholder entries here. */

/* -------------------------------------------------------------------------- */
/* About page (see /asset-manifest.md, "About page")                           */
/* -------------------------------------------------------------------------- */

/**
 * About page imagery. All TEMP: existing pool-free placeholders, re-used in the
 * slot whose moment they suit best. None of them show the Products Palace
 * development; the first-address image carries an "illustrative" caption.
 */
export const aboutImages = {
  hero: img('about-hero', 'expertise/film-poster.jpg', 'A calm, sunlit living room in the late afternoon', 1920, 1080, 'center 60%'),
  story: img('about-story', 'hero/hero-01.jpg', 'A home lit warmly at dusk, with the lights already on inside', 1920, 1080, '40% center'),
  belief: img('about-belief', 'about/lifestyle-02.jpg', 'A calm bedroom made up for a good night’s rest', 720, 600),
  /** Decorative backdrop of the promise band, under a deep ink tint. */
  promise: img('about-promise', 'projects/project-03.jpg', 'Neighbouring homes with balconies', 1400, 1220),
}

/** "The lives we design around", one image per household (same order as `theLives.households` in about.ts). */
export const aboutPeopleImages: ImageAsset[] = [
  img('about-people-building', 'process/step-02.jpg', 'A woman working calmly at her laptop beside an open window in a quiet home study', 640, 900, 'center 30%'),
  img('about-people-newlyweds', 'about/lifestyle-03.jpg', 'A bright kitchen ready for cooking dinner together', 520, 900),
  img('about-people-family', 'process/step-04.jpg', 'A contemporary family maisonette with a landscaped lawn and paved driveway', 640, 900),
  img('about-people-arrived', 'projects/project-05.jpg', 'A spacious two-storey contemporary family residence with a landscaped front garden', 1400, 1220),
]

/* -------------------------------------------------------------------------- */
/* Serenova (see /asset-manifest.md, "Serenova")                               */
/* -------------------------------------------------------------------------- */

/**
 * Supplied Serenova imagery. Every image is an architectural render or interior design
 * visualisation (`visualisation: true`), never a photograph of finished homes.
 *
 * The supplied masters in /public/assets/serenova are never changed. The site serves WebP
 * derivatives from /public/assets/serenova/web (scripts/serenova-derivatives.py), at 640 /
 * 1080 / 1600 px wide (or the master's own width when it is narrower). `width`/`height` are
 * the master's, so the aspect ratio is always the original one.
 *
 * Signage in the exterior renders reads "Serenova Heights"; the site uses the name
 * "Serenova" (PENDING: confirm the official name).
 */
const SERENOVA = '/assets/serenova/web'

const render = (id: string, alt: string, width: number, height: number, position?: string): ImageAsset => {
  const widths = [...new Set([640, 1080, Math.min(width, 1600)])]
  return {
    id,
    src: `${SERENOVA}/${id}-1080.webp`,
    srcSet: widths.map((w) => `${SERENOVA}/${id}-${w}.webp ${w}w`).join(', '),
    alt,
    width,
    height,
    position,
    visualisation: true,
  }
}

export const serenovaImages = {
  /* Exteriors (renders) */
  evening: render('exterior-evening', 'Design visualisation of Serenova at dusk: the residences lit warmly from within, with a landscaped frontage and neighbours walking home', 1735, 906),
  facade: render('exterior-facade', 'Design visualisation of the Serenova facade by day: cream and limestone residences with deep balconies above a planted frontage', 1735, 906),
  corner: render('exterior-corner', 'Design visualisation of a Serenova residence block from the street corner, with balconies on every floor and planting along the boundary', 1448, 1086, '55% center'),
  entrancePortal: render('exterior-entrance-portal', 'Design visualisation of the limestone entrance to Serenova, with two residents walking home along a planted street', 1734, 907, '70% center'),
  entranceDrive: render('exterior-entrance-drive', 'Design visualisation of the drive into Serenova through its limestone entrance, with covered parking beneath the residences', 1734, 907, '35% center'),
  entranceCorner: render('exterior-entrance-corner', 'Design visualisation looking up at a Serenova residence block above its limestone entrance', 1448, 1086, '60% center'),
  green: render('exterior-green', 'Design visualisation of the Serenova residences seen across a green, with people walking and resting on benches', 1734, 907),
  aerialStreet: render('aerial-street', 'Aerial design visualisation of Serenova: a residence block and its entrance beside a tree-lined road', 1735, 906),
  aerialEstate: render('aerial-estate', 'Aerial design visualisation of the three Serenova residence blocks along a landscaped road, with the city on the horizon', 1536, 1024),
  /* Interiors (renders) */
  doubleHeight: render('interior-double-height', 'Interior design visualisation: a double-height living room with a staircase, a sofa around a low table and a dining table by tall windows', 1518, 1036),
  living: render('interior-living', 'Interior design visualisation: a living room with deep sofas, warm wood shelving and soft cove lighting', 1517, 1037),
  livingStair: render('interior-living-stair', 'Interior design visualisation: a living room beside an open staircase, with an armchair, a sofa and plants by the window', 1535, 1024),
  diningLiving: render('interior-dining-living', 'Interior design visualisation: a dining table for six set beneath a pendant light, opening onto the living room', 1537, 1023),
  diningKitchen: render('interior-dining-kitchen', 'Interior design visualisation: a dining table in front of a glazed kitchen, with the living room beyond', 1520, 1035),
  diningStair: render('interior-dining-stair', 'Interior design visualisation: a wooden dining table near the staircase, with the living room and its tall windows behind', 1537, 1023),
  kitchen: render('interior-kitchen', 'Interior design visualisation: a bright kitchen with an island, a long worktop and a wide window', 1504, 1046),
  bedroomLight: render('interior-bedroom-light', 'Interior design visualisation: a calm bedroom with sheer curtains drawn across tall windows', 1536, 1024),
  bedroomArt: render('interior-bedroom-art', 'Interior design visualisation: a bedroom with an upholstered headboard wall, a reading chair and framed artwork', 1520, 1035),
  dressing: render('interior-dressing', 'Interior design visualisation: a dressing area with lit wardrobes leading to an en-suite bathroom', 1536, 1024),
}
