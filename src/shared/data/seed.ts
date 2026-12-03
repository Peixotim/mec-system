import type { Customer, Database, QuoteItem, ServiceEntry, ServiceOrder, Staff, Vehicle } from './model'

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

function member(id: string, name: string, username: string, role: Staff['role'], salt: string, passwordHash: string): Staff {
  return { id, name, username, role, salt, passwordHash, createdAt: daysAgo(90) }
}

// Sample accesses of the demo, all with the password nippon123.
const sampleStaff = () => [
  member('staffOwner', 'Dono da oficina', 'dono', 'owner', '05830f7013aa0ee676e2ab3f038677bc', '019993cd82bcd49289b5ccbd40059144b197df37f3847a2f44dcfd5e5b21460f'),
  member('staffMechanic', 'Rafael Nunes', 'mecanico', 'mechanic', '67f771e3808679be0b42b8309b8281aa', '8d44b113c3f754a6743a87e5c332cdfb38e9aaa1b9bbe384c012762ede1bf80e'),
  member('staffAttendant', 'Bia Martins', 'atendente', 'attendant', '69319e5e52ce0b13a04b19d218dd314c', '8840f1710a017ab4f2f969e941057fcd31e6cdd5d573225aabf9aa109d4d33d3'),
  member('staffFinance', 'Carla Dias', 'financeiro', 'finance', 'c2ba8fde22e3d38a30a3e5b1f86b5c89', 'e70316ded2e2ac44f5955a8439df90b1b658bae5e8f2b68d32e270487446bcb0'),
]

function customer(name: string, phone: string, accessCode: string): Customer {
  return { id: crypto.randomUUID(), name, phone, accessCode, createdAt: daysAgo(90) }
}

function vehicle(owner: Customer, plate: string, brand: string, model: string, year: number): Vehicle {
  return { id: crypto.randomUUID(), customerId: owner.id, plate, brand, model, year, createdAt: daysAgo(90) }
}

function item(description: string, kind: QuoteItem['kind'], quantity: number, price: number, cost: number): QuoteItem {
  return { id: crypto.randomUUID(), description, kind, quantity, unitPriceCents: price, unitCostCents: cost }
}

function entry(title: string, description: string): ServiceEntry {
  return {
    id: crypto.randomUUID(),
    title,
    description,
    createdAt: daysAgo(1),
    photos: [
      { id: crypto.randomUUID(), kind: 'before', fileName: 'sample' },
      { id: crypto.randomUUID(), kind: 'after', fileName: 'sample' },
    ],
  }
}

type OrderSeed = Pick<ServiceOrder, 'vehicleId' | 'complaint' | 'mileageKm' | 'status' | 'entries' | 'items'>

function order(number: number, age: number, seed: OrderSeed): ServiceOrder {
  return {
    ...seed,
    id: crypto.randomUUID(),
    token: crypto.randomUUID(),
    number,
    createdAt: daysAgo(age),
    finishedAt: seed.status === 'finished' ? daysAgo(0) : null,
  }
}

export function seedDatabase(): Database {
  const marina = customer('Marina Souza', '31988887777', '246810')
  const carlos = customer('Carlos Lima', '31977776666', '135790')
  const ana = customer('Ana Prado', '31966665555', '112233')
  const civic = vehicle(marina, 'ABC1D23', 'Honda', 'Civic', 2019)
  const argo = vehicle(carlos, 'QRT4F08', 'Fiat', 'Argo', 2021)
  const gol = vehicle(ana, 'JKL9B11', 'Volkswagen', 'Gol', 2015)
  const onix = vehicle(marina, 'MNO2C45', 'Chevrolet', 'Onix', 2022)

  return {
    staff: sampleStaff(),
    customers: [marina, carlos, ana],
    vehicles: [civic, argo, gol, onix],
    orders: [
      order(1, 12, {
        vehicleId: gol.id,
        complaint: 'Carro não liga pela manhã',
        mileageKm: 112400,
        status: 'finished',
        entries: [entry('Troca de bateria', 'Bateria 60 Ah instalada e sistema de carga testado.')],
        items: [item('Bateria 60 Ah', 'part', 1, 48000, 33000), item('Instalação e teste', 'labor', 1, 8000, 0)],
      }),
      order(2, 3, {
        vehicleId: civic.id,
        complaint: 'Barulho ao frear',
        mileageKm: 61200,
        status: 'inProgress',
        entries: [entry('Troca de pastilhas', 'Dianteiras, com limpeza das pinças.')],
        items: [item('Jogo de pastilhas', 'part', 1, 22000, 14000), item('Mão de obra', 'labor', 1, 10000, 0)],
      }),
      order(3, 2, {
        vehicleId: argo.id,
        complaint: 'Revisão dos 40 mil',
        mileageKm: 40100,
        status: 'awaitingApproval',
        entries: [],
        items: [item('Kit de revisão', 'part', 1, 74000, 51000), item('Mão de obra', 'labor', 2, 25000, 0)],
      }),
      order(4, 0, {
        vehicleId: onix.id,
        complaint: 'Ar-condicionado não gela',
        mileageKm: 28750,
        status: 'open',
        entries: [],
        items: [],
      }),
    ],
    nextOrderNumber: 5,
  }
}
