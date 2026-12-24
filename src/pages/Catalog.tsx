import { useState } from 'react'
import { FacetLinks, FACETS, KindSwitch, type Facet } from '../components/CatalogLinks'
import { ListLinks } from '../components/TopNav'
import type { Kind } from '../lib/types'
import { useTitle } from '../lib/useTitle'

export function Catalog() {
  useTitle('Danh mục')
  const [kind, setKind] = useState<Kind>('movie')
  return (
    <div className="page catalog">
      <h1>Danh mục</h1>
      <ListLinks />
      <section>
        <KindSwitch kind={kind} onChange={setKind} />
      </section>
      {(Object.keys(FACETS) as Facet[]).map((facet) => (
        <section key={facet}>
          <h2>{FACETS[facet].label}</h2>
          <FacetLinks facet={facet} kind={kind} />
        </section>
      ))}
    </div>
  )
}
