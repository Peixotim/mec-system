import type { Customer, Database, QuoteItem, ServiceEntry, ServiceOrder, Vehicle } from './model'

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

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
