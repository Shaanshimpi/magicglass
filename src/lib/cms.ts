import { cache } from 'react'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import contactUsMock from '@/data/contact_us_mock.json'
import industrySolutionsMock from '@/data/industry_solutions_mock.json'
import infrastructureMock from '@/data/infrastructure_mock.json'
import projectsMock from '@/data/projects_mock.json'
import { PDP_MOCK_DATA, PdpProductDetail, PdpRelatedProductItem } from '@/components/PDP/pdpData'
import { resolveProjectInfo, PdpLinkedProject } from '@/components/PDP/pdpProjectsRegistry'
import {
  CATEGORIES_INFO,
  ALL_PRODUCTS,
  TOP_3_FEATURED,
  normalizeCategory,
  CATEGORY_LABELS,
} from '@/components/ProductsCollection/products.data'
import { getProjectFallbackImage } from '@/lib/projectImages'
import { cachedCmsQuery, CMS_TAGS } from '@/lib/cache'

// Helper to safely get payload client
export async function getPayloadClient() {
  try {
    return await getPayload({ config: configPromise })
  } catch (err) {
    console.warn('Failed to initialize Payload CMS client:', err)
    return null
  }
}

async function getRequiredPayloadClient() {
  const payload = await getPayload({ config: configPromise })
  if (!payload) {
    throw new Error('Payload CMS client unavailable')
  }
  return payload
}

// Known uppercase or alias paths mapped to exact Linux filenames
const KNOWN_IMAGE_CASING_MAP: Record<string, string> = {
  '/images/products/details/FURNITURE.png': '/images/products/details/furniture.png',
  '/images/products/details/HIGH-RISE-BUILDINGS.png': '/images/products/details/high-rise-buildings.png',
  '/images/products/details/FACADES-REFLECTIVE-GLASS.png': '/images/products/details/facades-reflective.png',
  '/images/products/details/INTERIOR-DECOR.png': '/images/products/details/interiors.png',
  '/images/products/details/INTERIOR-DECOR-1.png': '/images/products/details/interiors.png',
  '/images/products/details/OVERHEAD-SPACES-1.png': '/images/apps/overhead-spaces.png',
  '/images/products/details/RAILINGS-STAIRCASE-AND-PARTITIONS-2.png': '/images/products/details/railings-staircase-partitions.png',
  '/images/projects/soliatre-business-hub.jpg': '/images/projects/solitaire-business-hub.jpg',
  'https://magicglass.co.in/wp-content/uploads/2025/04/Manik-Kodre.png': '/images/about/manik-kodre.png',
  'https://www.magicglass.co.in/wp-content/uploads/2025/04/Manik-Kodre.png': '/images/about/manik-kodre.png',
  '/wp-content/uploads/2025/04/Manik-Kodre.png': '/images/about/manik-kodre.png',
  'https://magicglass.co.in/wp-content/uploads/2025/04/Anup-Kodre.png': '/images/about/anup-kodre.png',
  'https://www.magicglass.co.in/wp-content/uploads/2025/04/Anup-Kodre.png': '/images/about/anup-kodre.png',
  '/wp-content/uploads/2025/04/Anup-Kodre.png': '/images/about/anup-kodre.png',
  'https://magicglass.co.in/wp-content/uploads/2025/04/Nitish-Kodre.png': '/images/about/nitish-kodre.png',
  'https://www.magicglass.co.in/wp-content/uploads/2025/04/Nitish-Kodre.png': '/images/about/nitish-kodre.png',
  '/wp-content/uploads/2025/04/Nitish-Kodre.png': '/images/about/nitish-kodre.png',
  'https://magicglass.co.in/wp-content/uploads/2023/11/Banner-2.png': '/images/contact/banner-2.png',
  'https://www.magicglass.co.in/wp-content/uploads/2023/11/Banner-2.png': '/images/contact/banner-2.png',
  '/wp-content/uploads/2023/11/Banner-2.png': '/images/contact/banner-2.png',
}

// Extract string URL from Payload media upload or fallback string
export function getMediaUrl(mediaField: any, fallbackUrl?: string): string {
  let url = ''

  const mediaUrl =
    typeof mediaField === 'string'
      ? mediaField
      : mediaField && typeof mediaField === 'object' && mediaField.url
      ? mediaField.url
      : ''

  const candidateUrl = typeof fallbackUrl === 'string' ? fallbackUrl.trim() : ''

  // Known static placeholder defaults that should yield to an authentic uploaded mediaField if present
  const staticDefaults = new Set([
    '/images/logo.png',
    '/images/FINAL_LOGO_WHITE.svg',
    '/images/hero-bg.jpg',
    '/images/prod-structural.jpg',
  ])

  if (candidateUrl && (!mediaUrl || !staticDefaults.has(candidateUrl))) {
    // If candidateUrl is provided and is an actual chosen URL (not just a static placeholder overriding a real upload)
    url = candidateUrl
  } else if (mediaUrl) {
    url = mediaUrl
  } else {
    url = candidateUrl || ''
  }

  if (url && KNOWN_IMAGE_CASING_MAP[url]) {
    return KNOWN_IMAGE_CASING_MAP[url]
  }

  // Normalize legacy WordPress uploads and hostname variants
  if (url.includes('Manik-Kodre.png') || url.includes('manik-kodre.png')) {
    return '/images/about/manik-kodre.png'
  }
  if (url.includes('Anup-Kodre.png') || url.includes('anup-kodre.png')) {
    return '/images/about/anup-kodre.png'
  }
  if (url.includes('Nitish-Kodre.png') || url.includes('nitish-kodre.png')) {
    return '/images/about/nitish-kodre.png'
  }
  if (url.includes('Banner-2.png') || url.includes('banner-2.png')) {
    return '/images/contact/banner-2.png'
  }

  return url
}

// Map alias route slugs to canonical PDP dataset keys
export function resolveCanonicalSlug(slug: string): string {
  if (PDP_MOCK_DATA[slug]) return slug
  const ALIAS_MAP: Record<string, string> = {
    'acoustic-laminated-glass': 'acoustic-lami-glass',
    'low-e-glass-processing': 'high-performance-low-e-glass',
    'ceramic-fritted-glass': 'ceramic-glass',
  }
  return ALIAS_MAP[slug] || slug
}

// ----------------------------------------------------
// Header Global
// ----------------------------------------------------
const HEADER_FALLBACK = {
  logo: '/images/logo.png',
  navLinks: [
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Toughened Glass', href: '/products/toughened-glass' },
    { label: 'Industry Solution', href: '/industry-solution' },
    { label: 'Infrastructure', href: '/infrastructure' },
    { label: 'Projects', href: '/projects' },
    { label: 'Contact Us', href: '/contact-us' },
  ],
  ctaButtons: [{ label: 'GET A QUOTE', href: '#quote', variant: 'primary' }],
  loaderBrandTag: '◆ MAGIC GLASS',
  loaderBrandTitle: "It's not just glass It's",
  loaderStatusText: 'INITIALIZING EXPERIENCE',
  loaderEstYear: 'EST. 2006',
}

const fetchHeaderCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = await payload.findGlobal({ slug: 'header', depth: 1 })
    if (data && data.navLinks && data.navLinks.length > 0) {
      return {
        logo: getMediaUrl(data.logo, '/images/logo.png'),
        navLinks: data.navLinks.map((item: any) => ({
          label: item.label,
          href: item.href,
        })),
        ctaButtons: data.ctaButtons?.map((item: any) => ({
          label: item.label,
          href: item.href,
          variant: item.variant,
        })) || [{ label: 'GET A QUOTE', href: '#quote', variant: 'primary' }],
        loaderBrandTag: data.loaderBrandTag || '◆ MAGIC GLASS',
        loaderBrandTitle: data.loaderBrandTitle || "It's not just glass It's",
        loaderStatusText: data.loaderStatusText || 'INITIALIZING EXPERIENCE',
        loaderEstYear: data.loaderEstYear || 'EST. 2006',
      }
    }
    return HEADER_FALLBACK
  },
  ['cms-header'],
  [CMS_TAGS.HEADER]
)

export const getHeaderCmsData = cache(async () => {
  try {
    return await fetchHeaderCached()
  } catch (err) {
    console.warn('Header global fetch failed, using fallback:', err)
    return HEADER_FALLBACK
  }
})

// ----------------------------------------------------
// Footer Global
// ----------------------------------------------------
const getFooterFallback = () => ({
  logoUrl: '/images/logo.png',
  companyName: 'MAGIC GLASS PRIVATE LIMITED',
  corporateOffice: {
    heading: 'CORPORATE OFFICE',
    address:
      'Boulevard Towers Phase-2, 9th Floor, A1-901 & A1-902, Sadhu Vaswani Chowk, Camp, Pune, Maharashtra – 411001',
    phone: '+91-7774017900',
    email: 'info@magicglass.co.in',
    web: 'www.magicglass.co.in',
  },
  factoryOffice: {
    heading: 'FACTORY OFFICE',
    address:
      'Gurukripa Ind. Estate, National Highway No. 9, Survey No.: 813/8 & 813/9, At-Post Yavat, Tal: Daund, Dist: Pune Pin Code – 412214',
  },
  mainNavLinks: [
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Toughened Glass', href: '/products/toughened-glass' },
    { label: 'Industry Solution', href: '/industry-solution' },
    { label: 'Infrastructure', href: '/infrastructure' },
    { label: 'Projects', href: '/projects' },
    { label: 'Contact Us', href: '/contact-us' },
  ],
  glassSolutionsLinks: [
    { label: 'Toughened Glass', href: '/products/toughened-glass' },
    { label: 'DGU (Insulated Glass)', href: '/products/insulated-glass-dgu' },
    { label: 'Sentry Laminated Glass', href: '/products/sentry-laminated-glass' },
    { label: 'Acoustic Lami Glass', href: '/products/acoustic-lami-glass' },
    { label: 'High Performance LOW-E Glass', href: '/products/high-performance-low-e-glass' },
    { label: 'SKN-Ultra High-Performance Glass', href: '/products/skn-ultra-high-performance-glass' },
    { label: 'Ceramic Glass', href: '/products/ceramic-glass' },
    { label: 'Fire & Safety Glass', href: '/products/fire-safety-glass' },
  ],
  directConnectLinks: [
    { label: 'WhatsApp Sales Chat →', href: 'https://wa.me/917774017900', type: 'whatsapp' },
    { label: 'Call: +91-7774017900', href: 'tel:+917774017900', type: 'phone' },
    { label: 'sales@magicglass.co.in', href: 'mailto:sales@magicglass.co.in', type: 'email' },
  ],
  copyrightText: `© ${new Date().getFullYear()} Magic Glass Private Limited. All rights reserved.`,
  cityTagline: 'Pune, Maharashtra, India • Premier Architectural Glass Processing',
  wordmarkText: 'MAGIC GLASS',
})

const fetchFooterCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = (await payload.findGlobal({ slug: 'footer', depth: 1 })) as any
    if (data && data.corporateOffice?.heading) {
      return {
        logoUrl: getMediaUrl(data.logo, data.logoUrl || '/images/FINAL_LOGO_WHITE.svg'),
        companyName: data.companyName || 'MAGIC GLASS PRIVATE LIMITED',
        corporateOffice: data.corporateOffice,
        factoryOffice: data.factoryOffice,
        mainNavLinks: data.mainNavLinks || [],
        glassSolutionsLinks: data.glassSolutionsLinks || [],
        directConnectLinks: data.directConnectLinks || [],
        copyrightText:
          data.copyrightText || `© ${new Date().getFullYear()} Magic Glass Private Limited. All rights reserved.`,
        cityTagline: data.cityTagline || 'Pune, Maharashtra, India • Premier Architectural Glass Processing',
        wordmarkText: data.wordmarkText || 'MAGIC GLASS',
      }
    }
    return getFooterFallback()
  },
  ['cms-footer'],
  [CMS_TAGS.FOOTER]
)

export const getFooterCmsData = cache(async () => {
  try {
    return await fetchFooterCached()
  } catch (err) {
    console.warn('Footer global fetch failed, using fallback:', err)
    return getFooterFallback()
  }
})

// ----------------------------------------------------
// Quote Drawer Global
// ----------------------------------------------------
const QUOTE_DRAWER_FALLBACK = {
  projectCategories: ['Commercial Facade', 'Residential Interior', 'Skylight / Roof', 'Infrastructure'],
  glassTypes: [
    'DGU Insulated',
    'Low-E SKN Ultra',
    'Sentry Laminated',
    'Acoustic PVB',
    'Toughened HS',
    'Ceramic Fritted',
    'Mirror',
  ],
  cadDropzoneText: 'Drag & Drop CAD Drawings / Specifications (DWG, PDF, STEP)',
  submissionNotice: 'Our technical estimation team responds within 2 business hours.',
}

const fetchQuoteDrawerCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = await payload.findGlobal({ slug: 'quote-drawer', depth: 0 })
    if (data && data.projectCategories && data.projectCategories.length > 0) {
      return {
        projectCategories: data.projectCategories.map((c: any) => c.label || c),
        glassTypes: data.glassTypes?.map((g: any) => g.label || g) || [],
        cadDropzoneText: data.cadDropzoneText,
        submissionNotice: data.submissionNotice,
      }
    }
    return QUOTE_DRAWER_FALLBACK
  },
  ['cms-quote-drawer'],
  [CMS_TAGS.QUOTE_DRAWER]
)

export const getQuoteDrawerCmsData = cache(async () => {
  try {
    return await fetchQuoteDrawerCached()
  } catch (err) {
    console.warn('Quote Drawer global fetch failed, using fallback:', err)
    return QUOTE_DRAWER_FALLBACK
  }
})

// -------------------------------------------------------
// Home Page Global
// -------------------------------------------------------
const HOME_PAGE_FALLBACK = {
  hero: {
    tagline: '',
    heading: 'Crafting Exceptional Glass Solutions for a Brighter World.',
    primaryCtaLabel: 'REQUEST TECHNICAL QUOTE',
    primaryCtaHref: '#quote',
    secondaryCtaLabel: 'DISCOVER FACTORY',
    secondaryCtaHref: '#heritage',
    scrollText: 'SCROLL',
    bgImage: '/images/hero-bg.jpg',
  },
  heritage: {
    eyebrow: '◆ ABOUT MAGIC GLASS',
    statementText:
      'Welcome to the world of Magic Glass. Since our inception in 2006, we have proudly upheld the promise of delivering uncompromising quality, earning the trust of countless happy customers.',
    ctaLabel: '↳ WHO WE ARE',
    ctaHref: '/about',
    stats: [
      { value: '600+', label: 'Projects Finished' },
      { value: '17+', label: 'Years of Experience' },
      { value: '80,000', label: 'Sq ft Factory Area' },
      { value: '500+', label: 'Customers' },
    ],
  },
  glassApplications: {
    eyebrow: ' GLASS APPLICATIONS',
    heading: 'GET EVERY GLASS APPLICATION UNDER ONE ROOF',
    topDescription:
      'Our glazing collection is defined by exceptional craftsmanship, refined design, and enduring quality.',
    ctaLabel: '↳ PRODUCT OVERVIEW',
    ctaHref: '/products',
    cards: [
      { title: 'RAILINGS, STAIRCASES AND DOORS', subtitle: 'Frameless Glass Entrances & Structural Balustrades', specs: 'Toughened Laminated Glass Panels, Patch-Fitting Door Glass, Glass Balustrades & Custom Staircase Assemblies.', image: '/images/apps/railings.png', hoverLink: '/products/toughened-glass' },
      { title: 'WINDOWS', subtitle: 'High Performance DGU & Low-E Solar Control', specs: 'Insulated Double Glazed Units (DGU) & High-Performance Low-E Solar Control Glass Panels.', image: '/images/apps/windows.png', hoverLink: '/products/insulated-glass-dgu' },
      { title: 'ROOF', subtitle: 'Structural Overhead Skylight Glass', specs: 'Heat Soaked SentryGlas® & PVB Structural Laminated Glass engineered for overhead safety.', image: '/images/apps/roof.png', hoverLink: '/products/sentry-laminated-glass' },
      { title: 'OVERHEAD SPACES', subtitle: 'Spider-Supported Overhead Glass', specs: 'Point-Supported Spider Glass Canopies, Atrium Glazing Panels & Heavy Wind Load Safety Systems.', image: '/images/apps/overhead-spaces.png', hoverLink: '/products/sentry-laminated-glass' },
      { title: 'GLASS LIFTS', subtitle: 'Curved & Toughened Shaft Enclosures', specs: 'Architectural Curved & Toughened Structural Glass for Panoramic Elevator Enclosures.', image: '/images/apps/glass-lifts.png', hoverLink: '/products/toughened-glass' },
      { title: 'PARTITIONS', subtitle: 'Soundproof & Privacy Interior Walls', specs: 'Acoustic 42dB Soundproof Laminated Glass, Acid-Frosted Privacy & Smart Switchable Glass Panels.', image: '/images/apps/partition.png', hoverLink: '/products/acoustic-lami-glass' },
    ],
  },
  craftsmanship: {
    eyebrow: 'MISSION & CRAFTSMANSHIP',
    heading: '"Delivering precision-engineered glass solutions for commercial facades and luxury interiors, crafted with uncompromising quality control from raw cut to final lamination."',
    cards: [
      { title: 'Precision Lamination Polish', description: 'Cleanroom autoclave & vacuum bag lamination (up to 4000 × 2500 mm) with PVB & SentryGlas® ensuring zero optical distortion.', image: '/images/craft-laminated.jpg' },
      { title: 'Robotic DGU Spacer Assembly', description: 'Double glazed unit secondary structural silicone sealant application with ≥90% argon gas filling (EN 1279 compliant) for optimal thermal insulation.', image: '/images/craft-dgu.jpg' },
      { title: 'Custom Ceramic Frit Patterns', description: 'High-temperature ceramic enamel screen-printed privacy dot matrix fused permanently into tempered glass.', image: '/images/craft-ceramic.jpg' },
    ],
  },
  trustBanner: {
    eyebrow: "◆ WE'RE TRUSTED BY LEADING PARTNERS",
    partners: [
      { name: 'Tribeca Developers', logoUrl: '/images/partners/tribeca.png' },
      { name: 'Solitaire', logoUrl: '/images/partners/solitaire.png' },
      { name: 'Nyati Group', logoUrl: '/images/partners/nyati.png' },
      { name: 'ABIL Group', logoUrl: '/images/partners/abil.png' },
      { name: 'Amar Builders', logoUrl: '/images/partners/amar-builders.png' },
      { name: 'ASCII', logoUrl: '/images/partners/ascii.png' },
      { name: 'Gujarat Guardian', logoUrl: '/images/partners/gujarat-guardian.png' },
      { name: 'Mantra Properties', logoUrl: '/images/partners/mantra.png' },
      { name: 'Ark', logoUrl: '/images/partners/ark.png' },
      { name: 'Legrand by Nouveaute', logoUrl: '/images/partners/legrand.png' },
      { name: 'Kesseböhmer', logoUrl: '/images/partners/kessebohmer.png' },
      { name: 'VTP Realty', logoUrl: '/images/partners/vtp.png' },
      { name: 'Gera Developments', logoUrl: '/images/partners/gera.png' },
      { name: 'G Interio', logoUrl: '/images/partners/g-interio.png' },
      { name: 'Godrej Properties', logoUrl: '/images/partners/godrej.png' },
      { name: 'Kasturi Housing', logoUrl: '/images/partners/kasturi.png' },
      { name: 'Sleek by Asian Paints', logoUrl: '/images/partners/sleek.png' },
      { name: 'Saint-Gobain', logoUrl: '/images/partners/saint-gobain.png' },
    ],
  },
  testimonials: [
    {
      id: 'the-oberoi-mumbai',
      quote:
        'For our landmark Nariman Point façades requiring 39.52 SKN 176 High-Performance Laminated DGU, Magic Glass provided remarkable acoustic isolation against coastal winds, thermal comfort, and immaculate crystal-clear views of the Arabian Sea.',
      author: 'Sanjay Narang',
      title: 'Director of Engineering, Oberoi Hotels & Resorts',
      avatar: 'https://media.magicglass.co.in/the-oberoi-nariman-point.jpg?v=20261104',
    },
    {
      id: 'godrej-properties',
      quote:
        'Magic Glass delivered exceptional acoustic laminated units for our high-rise luxury towers. Their precision tolerances, optical clarity, and strict adherence to dispatch timelines make them our preferred glass processing partner across West India.',
      author: 'Sunil Mathur',
      title: 'VP – Project Procurement, Godrej Properties',
      avatar: 'https://media.magicglass.co.in/runwal-central-park-chinchwad.jpg?v=20261104',
    },
    {
      id: 'my-windows',
      quote:
        'As a high-end fenestration and precision window systems provider, we require flawless squaring, hermetic DGU sealing, and pristine Low-E edge deletion. Magic Glass consistently exceeds international thermal and acoustic standards.',
      author: 'Rajesh Kulkarni',
      title: 'Technical Director, My Windows Systems',
      avatar: 'https://media.magicglass.co.in/dnk-square-viman-nagar.jpg?v=20261104',
    },
    {
      id: 'mantra-properties',
      quote:
        'From safety-laminated balcony railings to large-format solar control façade panels, Magic Glass provided impeccable quality control and zero site rejections across our Pune residential portfolio.',
      author: 'Vikas Agarwal',
      title: 'Chief Project Engineer, Mantra Properties',
      avatar: 'https://media.magicglass.co.in/riverdale-grove-kharadi.jpg?v=20261104',
    },
    {
      id: 'vantara-reliance',
      quote:
        'The specialized heavy-duty safety glass and custom acoustic laminated panels supplied by Magic Glass met our stringent architectural, environmental, and animal safety specifications with zero compromise.',
      author: 'Anand Shinde',
      title: 'Head of Infrastructure, Vantara Project',
      avatar: 'https://media.magicglass.co.in/bioaltus-gujarat.jpg?v=20261104',
    },
    {
      id: 'alcorp-dnk-square',
      quote:
        'On our DNK Square commercial project on Airport Road, the 6mm HD Grey DGU glass gave us both stunning modern exterior aesthetics and superior solar heat reduction for our corporate tenants. Execution was flawless.',
      author: 'Dhananjay Kothari',
      title: 'Managing Director, Alcorp Group',
      avatar: 'https://media.magicglass.co.in/dnk-square-viman-nagar.jpg?v=20261104',
    },
    {
      id: 'glazon-india',
      quote:
        'Partnering with Magic Glass on Bioaltus Gujarat (6mm ST 750) demonstrated their mastery over robotic DGU assembly, solar control glass processing, and rapid bulk order execution.',
      author: 'Ketan Patel',
      title: 'Managing Director, Glazon India Pvt Ltd',
      avatar: 'https://media.magicglass.co.in/bioaltus-gujarat.jpg?v=20261104',
    },
    {
      id: 'alumine-dabolim-airport',
      quote:
        'For the Dabolim International Airport terminal, our 12mm toughened safety glass needed to pass rigorous AAI transit safety benchmarks. Magic Glass delivered verified test certificates and flawless tempered panels.',
      author: 'Milind Deshpande',
      title: 'Chief Façade Consultant, Alumine Fabricator Pvt Ltd',
      avatar: 'https://media.magicglass.co.in/dabolim-airport-goa.jpg?v=20261104',
    },
    {
      id: 'runwal-realty',
      quote:
        'For Runwal Central Park in Chinchwad, the 13.52mm acoustic laminated glass provided superior noise attenuation for our luxury apartments while maintaining incredible structural stiffness for high-altitude balconies.',
      author: 'Pradeep Sawant',
      title: 'Senior Project Manager, Runwal Realty',
      avatar: 'https://media.magicglass.co.in/runwal-central-park-chinchwad.jpg?v=20261104',
    },
    {
      id: 'bajaj-auto-office',
      quote:
        'The 6mm SCN 145 toughened glass for our Sambhaji Nagar corporate office has zero roller-wave distortion and remarkable thermal performance. Magic Glass is our gold standard for architectural glazing.',
      author: 'Nitin Deshmukh',
      title: 'Facilities & Infrastructure Lead, Bajaj Auto Ltd',
      avatar: 'https://media.magicglass.co.in/bajaj-auto-sambhaji-nagar.jpg?v=20261104',
    },
  ],
  categorySwitcher: [
    { id: 'structural', title: 'Structural & Exterior Glazing Systems', badge: '01', subtitle: 'Structural & Exterior Glazing', specs: ['SentryGlas® Laminated Extra Clear Structural Glass Fins', 'Double Glazed DGU 28mm Insulated Facade Panels', 'Low-E & SKN Ultra Solar Control High-Performance Glass', 'Spider Fitting Glass Curtains & Canopy Systems'], image: '/images/prod-structural.jpg' },
    { id: 'interior', title: 'Interior Partitions & Decorative Systems', badge: '02', subtitle: 'Interior & Partitions', specs: ['Acoustic PVB 42dB Soundproof Conference Partitions', 'Ceramic Fritted Screen-Printed Privacy Dot Matrix Glass', 'Acid-Etched Frosted Satin Non-Fingerprint Glass', 'High-Clarity Silver & Tinted Architectural Mirrors'], image: '/images/prod-partitions.jpg' },
    { id: 'safety', title: 'Safety, Toughened & Curved Glass Processing', badge: '03', subtitle: 'Safety & Processing', specs: ['Heat Soaked Toughened Glass (HS) for Spontaneous Breakage Prevention', '3D Curved Architectural Glass Facades & Staircases', 'Fire-Rated EW60 / EI90 Clear Safety Barriers', 'Bullet-Resistant & High-Impact Laminated Security Panels'], image: '/images/prod-additional.jpg' },
  ],
}

const fetchHomePageCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = await payload.findGlobal({ slug: 'home-page', depth: 1 })
    if (data && data.hero?.heading) {
      return {
        hero: {
          ...data.hero,
          bgImage: getMediaUrl(data.hero.bgImage, data.hero.bgImageUrl || '/images/hero-bg.jpg'),
        },
        heritage: data.heritage,
        glassApplications: {
          ...data.glassApplications,
          cards: data.glassApplications?.cards?.map((c: any) => ({
            ...c,
            image: getMediaUrl(c.image, c.imageUrl),
          })),
        },
        craftsmanship: {
          ...data.craftsmanship,
          cards: data.craftsmanship?.cards?.map((c: any) => ({
            ...c,
            image: getMediaUrl(c.image, c.imageUrl),
          })),
        },
        trustBanner: {
          ...data.trustBanner,
          partners: data.trustBanner?.partners?.map((p: any) => ({
            ...p,
            logo: getMediaUrl(p.logo, p.logoUrl),
          })),
        },
        testimonials: data.testimonials?.map((t: any) => ({
          ...t,
          avatar: getMediaUrl(t.avatar, t.avatarUrl),
        })),
        categorySwitcher: data.categorySwitcher?.map((cs: any) => ({
          ...cs,
          specs: cs.specs?.map((s: any) => s.text || s),
          image: getMediaUrl(cs.image, cs.imageUrl),
        })),
      }
    }
    return HOME_PAGE_FALLBACK
  },
  ['cms-home-page'],
  [CMS_TAGS.HOME, CMS_TAGS.TRUST_BANNER]
)

export const getHomePageCmsData = cache(async () => {
  try {
    return await fetchHomePageCached()
  } catch (err) {
    console.warn('Home page global fetch failed, using fallback:', err)
    return HOME_PAGE_FALLBACK
  }
})

/**
 * Lightweight projection for /projects page so it does not fetch or serialize
 * the entire HomePageGlobal payload just to render the partner TrustBanner.
 */
const fetchTrustBannerCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = (await payload.findGlobal({
      slug: 'home-page',
      depth: 1,
      select: { trustBanner: true } as any,
    })) as any
    if (data?.trustBanner?.partners?.length) {
      return {
        ...data.trustBanner,
        partners: data.trustBanner.partners.map((p: any) => ({
          ...p,
          logo: getMediaUrl(p.logo, p.logoUrl),
        })),
      }
    }
    return HOME_PAGE_FALLBACK.trustBanner
  },
  ['cms-trust-banner'],
  [CMS_TAGS.HOME, CMS_TAGS.TRUST_BANNER]
)

export const getTrustBannerCmsData = cache(async () => {
  try {
    return await fetchTrustBannerCached()
  } catch (err) {
    console.warn('TrustBanner global fetch failed, using fallback:', err)
    return HOME_PAGE_FALLBACK.trustBanner
  }
})

// ----------------------------------------------------
// About Page Global
// ----------------------------------------------------
const ABOUT_PAGE_FALLBACK = {
  hero: {
    eyebrow: 'ABOUT MAGIC GLASS',
    title: 'About Magic Glass',
    tagline:
      'With "Build to Last" as our guiding philosophy, Magic Glass stands as a symbol of enduring strength and innovation in the glass processing industry.',
    facilityImage: '/images/hero-bg.jpg',
  },
  legacy: {
    eyebrow: 'OUR LEGACY',
    title: 'OUR LEGACY',
    headline: 'Welcome to the world of Magic Glass, where excellence is not just a commitment; it’s a legacy.',
    bodyText:
      'Since our inception in 2006, we have proudly upheld the promise of delivering uncompromising quality, earning the trust of countless happy customers. As a family-run enterprise, we are driven by a passion for perfection that has been passed down through generations.',
    buttonLabel: 'OUR SOLUTIONS ↗',
    buttonHref: '/industry-solution',
  },
  visionMission: {
    visionTitle: 'Setting the Gold Standard',
    visionDesc:
      'Our vision is to lead the global glass processing industry, setting the gold standard for quality, craftsmanship, and sustainability.',
    missionTitle: 'Uncompromising Quality',
    missionDesc:
      'To solidify our position as global leaders in the glass processing industry by consistently delivering exceptional quality, leveraging cutting-edge technology, and nurturing a culture of innovation.',
  },
  whyMagicGlass: [
    { number: '01', title: 'Certified Excellence', description: 'Adhering to rigorous national and international standards including BIS (IS 2553), European Norms (EN), and ISO 9001, reinforced by certified primary supplier validation for uncompromising architectural glass quality and safety.' },
    { number: '02', title: 'Quality Driven Innovation', description: 'Continuously adopting state-of-the-art European processing machinery, CNC edging, and advanced glass tempering technology.' },
    { number: '03', title: 'State-of-the-Art Facility', description: 'Spanning 150,000+ sq. ft. equipped with automated double-chamber furnaces and cleanroom lamination setups.' },
    { number: '04', title: 'Customer Focus', description: 'Dedicated technical consultation, custom BOQ engineering, and reliable nationwide project delivery for architects and builders.' },
  ],
  leadership: [
    { name: 'Manik Kodre', role: 'Chairman', image: '/images/about/manik-kodre.png', bio: 'With a vision for growth, innovation and excellence, Manik Kodre has been instrumental in shaping the journey of Magic Glass. Under his leadership, the company has continually evolved, strengthening its manufacturing capabilities and embracing advanced technology to meet the increasingly sophisticated demands of the glass industry. Driven by a commitment to quality, precision and customer satisfaction, Magic Glass has built a strong reputation and established lasting partnerships with leading businesses across India. Today, the company continues to invest in state-of-the-art infrastructure and cutting-edge manufacturing capabilities, positioning itself to meet the evolving needs of modern architecture and high-performance glass applications.' },
    { name: 'Anup Kodre', role: 'Managing Director', image: '/images/about/anup-kodre.png', bio: 'Anup Kodre’s innate talent for marketing and finance, coupled with his strong presence, eloquent communication and visionary leadership, has played a significant role in shaping the growth of Magic Glass. His strategic acumen and ability to cultivate strong relationships with key stakeholders have helped expand the company’s presence beyond Pune and Maharashtra into neighbouring states. With expertise in marketing, finance, strategy and business development, Anup continues to play an integral role in driving the company’s growth and strengthening its position in the Indian glass industry. He holds an MBA in Finance from the Sydney Institute of Technology.' },
    { name: 'Nitish Kodre', role: 'Director - Manufacturing & Operations', image: '/images/about/nitish-kodre.png', bio: 'Holding a Master’s degree in Architecture from Kingston University London, Nitish Kodre joined the family business upon completing his education, bringing with him a vision for manufacturing excellence, efficiency and world-class glass quality. Overseeing the company\'s manufacturing operations, he has been instrumental in driving process optimisation, technological advancement and continuous improvement across the factory. With a keen interest in machinery, glass processing technologies and manufacturing systems, he continually explores new innovations and approaches to enhance production capabilities, quality and efficiency. Through meticulous planning, analytical thinking and a commitment to innovation, he has helped develop a streamlined, end-to-end manufacturing process while continually advancing the company\'s operational capabilities and manufacturing standards.' },
  ],
  cta: {
    eyebrow: 'WHERE VISION MEETS EXECUTION',
    headline: 'Every great build begins with understanding',
    subtitle: 'Speak with our technical engineering team to consult on custom BOQ specifications or glass requirements.',
    buttonLabel: 'GET IN TOUCH ↗',
    buttonHref: '/contact-us',
  },
}

const fetchAboutPageCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = await payload.findGlobal({ slug: 'about-page', depth: 1 })
    if (data && data.hero?.title) {
      return {
        hero: {
          ...data.hero,
          facilityImage: getMediaUrl(data.hero.facilityImage, data.hero.facilityImageUrl || '/images/hero-bg.jpg'),
        },
        legacy: data.legacy,
        visionMission: data.visionMission,
        whyMagicGlass: data.whyMagicGlass,
        leadership: data.leadership?.map((l: any) => ({
          ...l,
          image: getMediaUrl(l.portrait, l.portraitUrl),
        })),
        cta: data.cta,
      }
    }
    return ABOUT_PAGE_FALLBACK
  },
  ['cms-about-page'],
  [CMS_TAGS.ABOUT]
)

export const getAboutPageCmsData = cache(async () => {
  try {
    return await fetchAboutPageCached()
  } catch (err) {
    console.warn('About page global fetch failed, using fallback:', err)
    return ABOUT_PAGE_FALLBACK
  }
})

// ----------------------------------------------------
// Products Page Global & Dynamic Products Collection
// ----------------------------------------------------
const PRODUCTS_PAGE_FALLBACK = {
  hero: {
    tag: '',
    title: 'Architectural Glass & Precision Processing',
    subtitle:
      'Engineered for high-rise curtain walls, acoustic speech isolation, fire containment barriers, and ionoplast structural fins.',
  },
  topFeaturedEyebrow: 'TOP 3 FEATURED SYSTEMS',
  topFeaturedTag: 'FLAGSHIP FAÇADES',
  featuredSystems: TOP_3_FEATURED,
  collectionEyebrow: 'MAGIC GLASS COLLECTION',
  collectionHeadline:
    'We offer a wide spectrum of bespoke architectural glass solutions where timeless design meets technical precision.',
  categoriesNav: CATEGORIES_INFO,
  allProducts: ALL_PRODUCTS,
}

const fetchProductsPageCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const [data, productsRes] = await Promise.all([
      payload.findGlobal({ slug: 'products-page', depth: 1 }) as Promise<any>,
      payload.find({
        collection: 'products',
        limit: 100,
        depth: 1,
        select: {
          slug: true,
          title: true,
          category: true,
          subheading: true,
          specs: true,
          introSummary: true,
          secondaryText: true,
          characteristics: true,
          heroImage: true,
          heroImageUrl: true,
        } as any,
      }),
    ])

    const dynamicProducts =
      productsRes.docs && productsRes.docs.length > 0
        ? productsRes.docs.map((doc: any) => {
            const normCat = normalizeCategory(doc.category)
            const catLabel =
              CATEGORY_LABELS[normCat as keyof typeof CATEGORY_LABELS] ||
              doc.category ||
              'Architectural Glazing'

            return {
              id: doc.slug,
              title: doc.title,
              category: normCat,
              categoryLabel: catLabel,
              badgeText: doc.subheading || catLabel.toUpperCase() || 'ARCHITECTURAL GLASS',
              thicknessRange:
                doc.specs?.find((s: any) => s.label?.toLowerCase().includes('thickness'))?.value ||
                'Custom Specifications',
              description: doc.introSummary || doc.secondaryText || '',
              features: doc.characteristics?.map((c: any) => c.item || c) || [],
              image: getMediaUrl(doc.heroImage, doc.heroImageUrl || '/images/prod-structural.jpg'),
            }
          })
        : ALL_PRODUCTS

    if (data && data.hero?.title) {
      return {
        hero: {
          ...data.hero,
          tag: '',
          subtitle: (data.hero.subtitle || '')
            .replace(/\s*Sourced and processed with world-class European technology\.?/gi, '')
            .trim(),
        },
        topFeaturedEyebrow: data.topFeaturedEyebrow || 'TOP 3 FEATURED SYSTEMS',
        topFeaturedTag: data.topFeaturedTag || 'FLAGSHIP FAÇADES',
        featuredSystems:
          data.featuredSystems && data.featuredSystems.length > 0
            ? data.featuredSystems.map((f: any) => ({
                id: f.productSlug || f.link?.replace('/products/', '') || 'sentry-laminated-glass',
                title: f.title,
                badgeText: f.badgeText || 'FLAGSHIP FAÇADE',
                categoryLabel: f.categoryLabel || 'Structural & Exterior Glazing',
                description: f.description || f.descriptionHighlight || '',
                image: getMediaUrl(f.featuredImage, f.featuredImageUrl || '/images/prod-structural.jpg'),
                link: f.link || `/products/${f.productSlug || ''}`,
              }))
            : TOP_3_FEATURED,
        collectionEyebrow: data.collectionEyebrow || 'MAGIC GLASS COLLECTION',
        collectionHeadline:
          data.collectionHeadline ||
          'We offer a wide spectrum of bespoke architectural glass solutions where timeless design meets technical precision.',
        categoriesNav: data.categoriesNav || CATEGORIES_INFO,
        allProducts: dynamicProducts,
      }
    }

    return PRODUCTS_PAGE_FALLBACK
  },
  ['cms-products-page'],
  [CMS_TAGS.PRODUCTS_PAGE, CMS_TAGS.PRODUCTS]
)

export const getProductsPageCmsData = cache(async () => {
  try {
    return await fetchProductsPageCached()
  } catch (err) {
    console.warn('Products page global fetch failed, using fallback:', err)
    return PRODUCTS_PAGE_FALLBACK
  }
})

// ----------------------------------------------------
// All Products Basic Info (for PDP Related Products)
// ----------------------------------------------------
const ALL_PRODUCTS_BASIC_FALLBACK: PdpRelatedProductItem[] = ALL_PRODUCTS.map((p: any) => ({
  id: p.id,
  title: p.title,
  category: p.categoryLabel || p.category,
  subheading: p.badgeText || '',
  heroImage: p.image || '/images/prod-structural.jpg',
}))

const fetchAllProductsBasicCached = cachedCmsQuery(
  async (): Promise<PdpRelatedProductItem[]> => {
    const payload = await getRequiredPayloadClient()
    const res = await payload.find({
      collection: 'products',
      limit: 100,
      depth: 1,
      select: {
        slug: true,
        title: true,
        category: true,
        subheading: true,
        heroImage: true,
        heroImageUrl: true,
      } as any,
    })
    if (res.docs && res.docs.length > 0) {
      return res.docs.map((doc: any) => ({
        id: doc.slug,
        title: doc.title,
        category: doc.category,
        subheading: doc.subheading || '',
        heroImage: getMediaUrl(doc.heroImage, doc.heroImageUrl || '/images/prod-structural.jpg'),
      }))
    }
    return ALL_PRODUCTS_BASIC_FALLBACK
  },
  ['cms-all-products-basic'],
  [CMS_TAGS.PRODUCTS]
)

export const getAllProductsBasicCmsData = cache(async (): Promise<PdpRelatedProductItem[]> => {
  try {
    return await fetchAllProductsBasicCached()
  } catch (err) {
    console.warn('Failed to fetch products for relations:', err)
    return ALL_PRODUCTS_BASIC_FALLBACK
  }
})

// Helper to match a raw slider item against authentic projects collection
function matchProjectRecord(item: any, allProjects: any[]): PdpLinkedProject {
  const rawSrc =
    item.src ||
    item.imageUrl ||
    (typeof item.image === 'string' ? item.image : item.image?.url) ||
    ''
  const rawTitle = (item.title || '').trim().toLowerCase()
  const rawSlug = (item.slug || '').trim().toLowerCase()

  const matched = allProjects.find((p: any) => {
    if (!p) return false
    const pSlug = (p.id || p.slug || '').toLowerCase()
    const pTitle = (p.title || '').toLowerCase()
    if (rawSlug && (pSlug === rawSlug || pSlug.includes(rawSlug) || rawSlug.includes(pSlug))) return true
    if (rawTitle && (pTitle === rawTitle || pTitle.includes(rawTitle) || rawTitle.includes(pTitle))) return true
    if (rawSrc && (p.image === rawSrc || p.image?.includes(rawSrc) || (pSlug && rawSrc.includes(pSlug)))) return true
    return false
  })

  if (matched) {
    return {
      slug: matched.id || matched.slug,
      title: matched.title || item.title,
      developer: matched.developer || item.developer || '',
      location: matched.location || item.location || '',
      category: matched.category || item.category || 'Featured Project',
      src: matched.image || rawSrc || '/images/projects/balmoral-by-riverside.jpg',
      glassDescription: matched.glassDescription,
      application: matched.application,
    }
  }

  return resolveProjectInfo(item)
}

function findRelatedProjectsForProduct(
  productTitle: string,
  _productCategory: string,
  allProjects: any[]
): PdpLinkedProject[] {
  const pTitle = (productTitle || '').toLowerCase()

  const keywords: string[] = []
  if (pTitle.includes('toughen') || pTitle.includes('hs ') || pTitle.includes('heat soaked')) {
    keywords.push('toughened', 'safety', 'tempered', 'heat strengthened', '12mm')
  }
  if (pTitle.includes('laminat') || pTitle.includes('pvb') || pTitle.includes('sentry') || pTitle.includes('acoustic')) {
    keywords.push('laminated', 'pvb', 'sentry', 'acoustic', '13.52')
  }
  if (pTitle.includes('dgu') || pTitle.includes('insulat')) {
    keywords.push('dgu', 'insulated', 'double glazed', 'skn')
  }
  if (pTitle.includes('low-e') || pTitle.includes('reflect') || pTitle.includes('skn')) {
    keywords.push('low-e', 'skn', 'solar', 'st 750', 'st 408', 'hd grey')
  }
  if (pTitle.includes('ceramic') || pTitle.includes('frosted') || pTitle.includes('mirror')) {
    keywords.push('ceramic', 'frosted', 'decorative', 'fritted', 'mirror')
  }
  if (keywords.length === 0) {
    keywords.push(pTitle.split(' ')[0])
  }

  const matched = allProjects.filter((proj: any) => {
    const text = `${proj.glassDescription || ''} ${proj.application || ''} ${proj.title || ''} ${proj.tagline || ''}`.toLowerCase()
    return keywords.some((kw) => text.includes(kw))
  })

  const selected = (matched.length > 0 ? matched : allProjects).slice(0, 4)
  return selected.map((p: any) => ({
    slug: p.id || p.slug,
    title: p.title,
    developer: p.developer || '',
    location: p.location || '',
    category: p.category || 'Featured Project',
    src: p.image || '/images/projects/balmoral-by-riverside.jpg',
    glassDescription: p.glassDescription,
    application: p.application,
  }))
}

function resolveRelatedProductsForProduct(
  currentSlug: string,
  rawRelatedSlugs: string[],
  allProducts: PdpRelatedProductItem[]
): PdpRelatedProductItem[] {
  const normCurrent = resolveCanonicalSlug(currentSlug)

  const otherProducts = allProducts.filter(
    (p) => p.id !== currentSlug && resolveCanonicalSlug(p.id) !== normCurrent
  )

  const matches: PdpRelatedProductItem[] = []

  if (rawRelatedSlugs && rawRelatedSlugs.length > 0) {
    for (const rSlug of rawRelatedSlugs) {
      const normR = resolveCanonicalSlug(rSlug)
      const found = otherProducts.find(
        (p) => p.id === rSlug || resolveCanonicalSlug(p.id) === normR
      )
      if (found && !matches.some((m) => m.id === found.id)) {
        matches.push(found)
      }
    }
  }

  if (matches.length < 2) {
    for (const p of otherProducts) {
      if (!matches.some((m) => m.id === p.id)) {
        matches.push(p)
      }
      if (matches.length >= 2) break
    }
  }

  return matches.slice(0, 4)
}

// ----------------------------------------------------
// Products & PDP Collection
// ----------------------------------------------------
const fetchPdpProductDocCached = cachedCmsQuery(
  async (canonicalSlug: string): Promise<any | null> => {
    const payload = await getRequiredPayloadClient()
    const res = await payload.find({
      collection: 'products',
      where: { slug: { equals: canonicalSlug } },
      limit: 1,
      depth: 1,
    })
    return res.docs && res.docs.length > 0 ? res.docs[0] : null
  },
  ['cms-pdp-product'],
  [CMS_TAGS.PRODUCTS]
)

export const getPdpProductCmsData = cache(
  async (slug: string): Promise<PdpProductDetail | null> => {
    const canonicalSlug = resolveCanonicalSlug(slug)

    try {
      const [item, allProjects, allBasicProducts] = await Promise.all([
        fetchPdpProductDocCached(canonicalSlug),
        getProjectsCmsData(),
        getAllProductsBasicCmsData(),
      ])

      if (item) {
        let enrichedSliderProjects: PdpLinkedProject[] = []
        if (item.sliderImages && Array.isArray(item.sliderImages) && item.sliderImages.length > 0) {
          enrichedSliderProjects = item.sliderImages.map((s: any) => matchProjectRecord(s, allProjects))
        } else {
          enrichedSliderProjects = findRelatedProjectsForProduct(item.title, item.category, allProjects)
        }

        const rawRelatedSlugs: string[] = [
          ...(Array.isArray(item.relatedProducts)
            ? item.relatedProducts
                .map((p: any) => (typeof p === 'object' && p !== null ? p.slug || p.id : p))
                .filter(Boolean)
            : []),
          ...(Array.isArray(item.relatedProductSlugs)
            ? item.relatedProductSlugs.map((r: any) => r.slug || r).filter(Boolean)
            : []),
        ]
        const resolvedRelatedProducts = resolveRelatedProductsForProduct(
          canonicalSlug,
          rawRelatedSlugs,
          allBasicProducts
        )

        return {
          id: item.slug,
          indexNumber: item.indexNumber || '01',
          title: item.title,
          subheading: item.subheading,
          category: item.category,
          heroImage: getMediaUrl(item.heroImage, item.heroImageUrl),
          introSummary: item.introSummary || '',
          secondaryText: item.secondaryText || '',
          detailImages: [
            getMediaUrl(item.detailImages?.[0]?.image, item.detailImages?.[0]?.imageUrl),
            getMediaUrl(item.detailImages?.[1]?.image, item.detailImages?.[1]?.imageUrl),
          ],
          characteristics: item.characteristics?.map((c: any) => c.item || c) || [],
          specs: item.specs?.map((s: any) => ({
            icon: s.icon,
            label: s.label,
            value: s.value,
          })),
          galleryTitle: item.galleryTitle,
          galleryImageItems: item.galleryImages?.map((g: any) => ({
            src: getMediaUrl(g.image, g.src),
            title: g.title,
          })),
          galleryImages: [
            getMediaUrl(item.galleryImages?.[0]?.image, item.galleryImages?.[0]?.src),
            getMediaUrl(item.galleryImages?.[1]?.image, item.galleryImages?.[1]?.src),
            getMediaUrl(item.galleryImages?.[2]?.image, item.galleryImages?.[2]?.src),
            getMediaUrl(item.galleryImages?.[3]?.image, item.galleryImages?.[3]?.src),
          ],
          industries: item.industries?.map((ind: any) => ({
            title: ind.title,
            description: ind.description,
            image: getMediaUrl(ind.image, ind.imageUrl),
          })),
          sliderImages: enrichedSliderProjects,
          featuredProjects: enrichedSliderProjects,
          relatedProducts: resolvedRelatedProducts,
          relatedProductIds: [
            (resolvedRelatedProducts[0]?.id || 'clear-glass') as string,
            (resolvedRelatedProducts[1]?.id || 'hs-glass') as string,
          ],
        }
      }
    } catch (err) {
      console.warn(`PDP product fetch failed for slug '${slug}', using dynamic fallback:`, err)
    }

    const fallbackMock = PDP_MOCK_DATA[canonicalSlug]
    if (!fallbackMock) return null

    try {
      const [allProjects, allBasicProducts] = await Promise.all([
        getProjectsCmsData(),
        getAllProductsBasicCmsData(),
      ])

      const enrichedSliderProjects = (fallbackMock.sliderImages || []).map((s: any) =>
        matchProjectRecord(s, allProjects)
      )
      const resolvedRelatedProducts = resolveRelatedProductsForProduct(
        canonicalSlug,
        fallbackMock.relatedProductIds || [],
        allBasicProducts
      )

      return {
        ...fallbackMock,
        sliderImages: enrichedSliderProjects,
        featuredProjects: enrichedSliderProjects,
        relatedProducts: resolvedRelatedProducts,
        relatedProductIds: [
          (resolvedRelatedProducts[0]?.id || fallbackMock.relatedProductIds[0] || 'clear-glass') as string,
          (resolvedRelatedProducts[1]?.id || fallbackMock.relatedProductIds[1] || 'hs-glass') as string,
        ],
      }
    } catch {
      return fallbackMock
    }
  }
)

// ----------------------------------------------------
// Projects Portfolio Collection
// ----------------------------------------------------
const fetchProjectsCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const res = await payload.find({
      collection: 'projects',
      limit: 200,
      sort: 'order',
      depth: 1,
    })
    if (res.docs && res.docs.length > 0) {
      const sortedDocs = [...res.docs].sort((a: any, b: any) => {
        const orderA = typeof a.order === 'number' && a.order > 0 ? a.order : 9999
        const orderB = typeof b.order === 'number' && b.order > 0 ? b.order : 9999
        if (orderA !== orderB) return orderA - orderB
        return (a.id || 0) - (b.id || 0)
      })

      return sortedDocs.map((doc: any) => ({
        id: doc.slug,
        title: doc.title,
        category: doc.category,
        developer: doc.developer || '',
        location: doc.location || '',
        application: doc.application || '',
        glassDescription: doc.glassDescription || '',
        areaSqMtr: doc.areaSqMtr || 0,
        image: getMediaUrl(doc.image, doc.imageUrl) || getProjectFallbackImage({ id: doc.slug, title: doc.title }),
        heroFeatured: Boolean(doc.heroFeatured),
        tagline: doc.tagline || '',
        order: typeof doc.order === 'number' ? doc.order : 0,
      }))
    }
    return projectsMock
  },
  ['cms-projects'],
  [CMS_TAGS.PROJECTS]
)

export const getProjectsCmsData = cache(async () => {
  try {
    return await fetchProjectsCached()
  } catch (err) {
    console.warn('Projects collection fetch failed, using mock fallback:', err)
    return projectsMock
  }
})

// ----------------------------------------------------
// Projects Page Global & Hero Featured Projects
// ----------------------------------------------------
const fetchProjectsPageGlobalCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    return (await payload.findGlobal({
      slug: 'projects-page',
      depth: 0,
    })) as any
  },
  ['cms-projects-page'],
  [CMS_TAGS.PROJECTS_PAGE]
)

export const getProjectsPageCmsData = cache(async () => {
  const [allProjects, pageGlobal] = await Promise.all([
    getProjectsCmsData(),
    fetchProjectsPageGlobalCached().catch((err) => {
      console.warn('Projects page global fetch failed, using fallback:', err)
      return null
    }),
  ])

  let heroProjects: any[] = allProjects.filter((p: any) => p.heroFeatured)

  if (
    heroProjects.length === 0 &&
    pageGlobal?.hero?.featuredProjects &&
    Array.isArray(pageGlobal.hero.featuredProjects) &&
    pageGlobal.hero.featuredProjects.length > 0
  ) {
    heroProjects = pageGlobal.hero.featuredProjects
      .map((item: any) => {
        if (typeof item === 'object' && item !== null && (item.slug || item.title)) {
          return {
            id: item.slug || item.id,
            title: item.title,
            category: item.category,
            developer: item.developer || '',
            location: item.location || '',
            application: item.application || '',
            glassDescription: item.glassDescription || '',
            areaSqMtr: item.areaSqMtr || 0,
            image:
              getMediaUrl(item.image, item.imageUrl) ||
              getProjectFallbackImage({ id: item.slug || item.id, title: item.title }),
            heroFeatured: true,
            tagline: item.tagline || '',
          }
        }
        const found = allProjects.find((p: any) => p.id === item || (p as any).slug === item)
        return found ? { ...found, heroFeatured: true } : null
      })
      .filter(Boolean)
  }

  if (heroProjects.length === 0 && allProjects.length > 0) {
    heroProjects = allProjects.slice(0, 4)
  }

  return {
    allProjects,
    heroProjects,
    heroHeadline: pageGlobal?.hero?.headline || 'FEATURED ARCHITECTURAL FAÇADES',
    heroTagline:
      pageGlobal?.hero?.tagline ||
      'Pioneering structural glass engineering across landmark transit hubs, commercial towers, and luxury developments.',
  }
})

// ----------------------------------------------------
// Industry Solution Page Global
// ----------------------------------------------------
const fetchIndustrySolutionCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = (await payload.findGlobal({ slug: 'industry-solution-page', depth: 1 })) as any
    if (
      data &&
      (data.hero?.title ||
        data.hero?.heroImage ||
        data.hero?.heroImageUrl ||
        (data.industries && data.industries.length > 0))
    ) {
      const industriesSource =
        Array.isArray(data.industries) && data.industries.length > 0
          ? data.industries.map((ind: any) => {
              const mainImg = getMediaUrl(ind.image, ind.imageUrl)
              const multiImgs =
                Array.isArray(ind.images) && ind.images.length > 0
                  ? Array.from(
                      new Set(
                        ind.images
                          .map((img: any) =>
                            typeof img === 'string' ? img : getMediaUrl(img?.image, img?.imageUrl)
                          )
                          .filter(Boolean) as string[]
                      )
                    )
                  : mainImg
                  ? [mainImg]
                  : []

              return {
                id: ind.id,
                title: ind.title,
                subtitle: ind.subtitle || '',
                image: mainImg,
                images: multiImgs,
                specs: ind.specs || '',
                description: ind.description || '',
              }
            })
          : industrySolutionsMock.industries

      return {
        page: {
          title: data.hero?.title || industrySolutionsMock.page.title,
          redTitle: industrySolutionsMock.page.redTitle,
          mainTitle: industrySolutionsMock.page.mainTitle,
          indexNumber: data.hero?.indexNumber || '04',
          category: data.hero?.category || industrySolutionsMock.page.category,
          heroImage: getMediaUrl(
            data.hero?.heroImage,
            data.hero?.heroImageUrl || industrySolutionsMock.page.heroImage
          ),
          fullWidthImage: getMediaUrl(
            data.hero?.heroImage,
            data.hero?.heroImageUrl || industrySolutionsMock.page.fullWidthImage
          ),
          ctaText: 'Enquire Now',
          eyebrow: '◆ INDUSTRY SOLUTIONS',
          subheading: data.hero?.subheading || industrySolutionsMock.page.subheading,
          introDescription: industrySolutionsMock.page.introDescription,
        },
        industries: industriesSource,
      }
    }
    return industrySolutionsMock
  },
  ['cms-industry-solution'],
  [CMS_TAGS.INDUSTRY_SOLUTION]
)

export const getIndustrySolutionCmsData = cache(async () => {
  try {
    return await fetchIndustrySolutionCached()
  } catch (err) {
    console.warn('Industry Solution fetch failed, using mock fallback:', err)
    return industrySolutionsMock
  }
})

// ----------------------------------------------------
// Infrastructure Page Global
// ----------------------------------------------------
const fetchInfrastructureCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = (await payload.findGlobal({ slug: 'infrastructure-page', depth: 1 })) as any
    if (
      data &&
      (data.hero?.title ||
        data.hero?.heroImage ||
        data.hero?.heroImageUrl ||
        (data.industries && data.industries.length > 0))
    ) {
      const industriesSource =
        Array.isArray(data.industries) && data.industries.length > 0
          ? data.industries.map((item: any) => {
              const mainImg = getMediaUrl(item.image, item.imageUrl)
              const multiImgs =
                Array.isArray(item.images) && item.images.length > 0
                  ? Array.from(
                      new Set(
                        item.images
                          .map((img: any) =>
                            typeof img === 'string' ? img : getMediaUrl(img?.image, img?.imageUrl)
                          )
                          .filter(Boolean) as string[]
                      )
                    )
                  : mainImg
                  ? [mainImg]
                  : []

              return {
                id: item.id,
                title: item.title,
                subtitle: item.subtitle || '',
                image: mainImg,
                images: multiImgs,
                objectPosition:
                  item.objectPosition || (item.id === 'toughening-plant' ? 'right center' : undefined),
                specs: item.specs || '',
                description: item.description || '',
              }
            })
          : infrastructureMock.industries

      return {
        page: {
          title: data.hero?.title || infrastructureMock.page.title,
          redTitle: infrastructureMock.page.redTitle,
          mainTitle: infrastructureMock.page.mainTitle,
          indexNumber: data.hero?.indexNumber || '05',
          category: data.hero?.category || infrastructureMock.page.category,
          heroImage: getMediaUrl(
            data.hero?.heroImage,
            data.hero?.heroImageUrl || infrastructureMock.page.heroImage
          ),
          fullWidthImage: getMediaUrl(
            data.hero?.heroImage,
            data.hero?.heroImageUrl || infrastructureMock.page.fullWidthImage
          ),
          ctaText: 'Enquire Now',
          eyebrow: '◆ OUR INFRASTRUCTURE',
          subheading: data.hero?.subheading || infrastructureMock.page.subheading,
          introDescription: infrastructureMock.page.introDescription,
        },
        industries: industriesSource,
      }
    }
    return infrastructureMock
  },
  ['cms-infrastructure'],
  [CMS_TAGS.INFRASTRUCTURE]
)

export const getInfrastructureCmsData = cache(async () => {
  try {
    return await fetchInfrastructureCached()
  } catch (err) {
    console.warn('Infrastructure fetch failed, using mock fallback:', err)
    return infrastructureMock
  }
})

// ----------------------------------------------------
// Contact Us Page Global
// ----------------------------------------------------
const fetchContactUsCached = cachedCmsQuery(
  async () => {
    const payload = await getRequiredPayloadClient()
    const data = (await payload.findGlobal({ slug: 'contact-us-page', depth: 1 })) as any
    if (
      data &&
      (data.hero?.title ||
        data.hero?.heroImage ||
        data.hero?.heroImageUrl ||
        (data.contactCards && data.contactCards.length > 0))
    ) {
      const contactCardsSource =
        Array.isArray(data.contactCards) && data.contactCards.length > 0
          ? data.contactCards.map((card: any) => ({
              id: card.id,
              title: card.title,
              detail: card.detail,
              icon: card.icon || 'location',
              actionText: card.actionText || '',
              actionUrl: card.actionUrl || null,
            }))
          : contactUsMock.contactCards

      return {
        page: {
          title: data.hero?.title || contactUsMock.page.title,
          redTitle: data.hero?.redTitle || contactUsMock.page.redTitle,
          mainTitle: contactUsMock.page.mainTitle,
          indexNumber: data.hero?.indexNumber || '06',
          category: data.hero?.category || contactUsMock.page.category,
          heroImage: getMediaUrl(
            data.hero?.heroImage,
            data.hero?.heroImageUrl || contactUsMock.page.heroImage
          ),
          ctaText: 'Contact Now',
          eyebrow: '◆ GET IN TOUCH',
          subheading: data.hero?.subheading || contactUsMock.page.subheading,
          introDescription: contactUsMock.page.introDescription,
        },
        contactCards: contactCardsSource,
        mapEmbedUrl: data.mapEmbedUrl || contactUsMock.mapEmbedUrl,
      }
    }
    return contactUsMock
  },
  ['cms-contact-us'],
  [CMS_TAGS.CONTACT_US]
)

export const getContactUsCmsData = cache(async () => {
  try {
    return await fetchContactUsCached()
  } catch (err) {
    console.warn('Contact Us fetch failed, using mock fallback:', err)
    return contactUsMock
  }
})
