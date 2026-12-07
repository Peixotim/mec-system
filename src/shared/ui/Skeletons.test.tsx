import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { DashboardSkeleton, DetailSkeleton, FormSkeleton, ListSkeleton, NarrowSkeleton, PageSkeleton, WorkshopSkeleton } from './Skeletons'

const skeletons = {
  workshop: <WorkshopSkeleton />,
  narrow: <NarrowSkeleton />,
  cards: <ListSkeleton />,
  rows: <ListSkeleton layout="rows" />,
  page: <PageSkeleton />,
  detail: <DetailSkeleton />,
  form: <FormSkeleton />,
  dashboard: <DashboardSkeleton />,
}

test.each(Object.entries(skeletons))('the %s skeleton announces the loading once', (_, skeleton) => {
  render(skeleton)

  expect(screen.getAllByRole('status')).toHaveLength(1)
  expect(screen.getByRole('status')).toHaveTextContent('Carregando')
})
