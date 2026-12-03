import { openingHours, shopAddress, shopDescription, shopName, siteUrl } from '@/shared/config'

const { street, district, city, state } = shopAddress

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${street}, ${district}, ${city} - ${state}`)}`

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const time = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export const shopStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: shopName,
  description: shopDescription,
  url: siteUrl,
  image: `${siteUrl}/icon-512.png`,
  logo: `${siteUrl}/icon-512.png`,
  hasMap: mapsUrl,
  address: { '@type': 'PostalAddress', streetAddress: `${street}, ${district}`, addressLocality: city, addressRegion: state, addressCountry: 'BR' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: openingHours.days.map((day) => dayNames[day]),
    opens: time(openingHours.opens),
    closes: time(openingHours.closes),
  },
}
