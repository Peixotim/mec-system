export const shopName = 'Nippon Drive'

export const shopTagline = 'Cada serviço, registrado.'

export const shopAddress = { street: 'Rua P, 69', district: 'Jardim Primavera', city: 'Coronel Fabriciano', state: 'MG' }

// Days follow Date.getDay: 0 is Sunday.
export const openingHours = { days: [1, 2, 3, 4, 5], opens: 8, closes: 18 }

export const shopDescription = `Oficina mecânica no ${shopAddress.district}, em ${shopAddress.city} (${shopAddress.state}). Segunda a sexta, das ${openingHours.opens}h às ${openingHours.closes}h. Acompanhe o serviço do seu carro com fotos de antes e depois.`

// Vercel exposes the production domain at build time; set NEXT_PUBLIC_SITE_URL for a custom one.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000')
