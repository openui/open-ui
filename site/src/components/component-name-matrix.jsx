import React, { useState } from 'react'
import { componentOriginalNames, sources, sourcesCount } from '../sources'
import './component-name-matrix.css'

const SORT_OPTIONS = {
  COMPONENT_NAME: 'COMPONENT_NAME',
  MATCH_COUNT: 'MATCH_COUNT',
}

const getMatchName = (name) =>
  name
    .replace(/ /gi, '')
    .toLowerCase()
    .replace(/(\w+)(e|er)?(s|ing)$/, '$1')

const sourceComponentsByMatchName = sources.map((source) => {
  const componentsByMatchName = new Map()
  source.components.forEach((component) => {
    const matchName = getMatchName(component.name)
    if (!componentsByMatchName.has(matchName)) {
      componentsByMatchName.set(matchName, component)
    }
  })
  return componentsByMatchName
})

const rowsByMatchName = new Map()
componentOriginalNames.forEach((name) => {
  const matchName = getMatchName(name)
  const row = rowsByMatchName.get(matchName) ?? {
    matchName,
    count: 0,
    nameCounts: new Map(),
  }
  row.count++
  row.nameCounts.set(name, (row.nameCounts.get(name) ?? 0) + 1)
  rowsByMatchName.set(matchName, row)
})

// Label each row with the most common spelling of the component's name
const rows = [...rowsByMatchName.values()].map(({ matchName, count, nameCounts }) => ({
  matchName,
  count,
  label: [...nameCounts.entries()].sort((a, b) => b[1] - a[1])[0][0],
  percentage: Math.round((count / sourcesCount) * 100),
}))

const sortRows = (sort) =>
  [...rows].sort((a, b) =>
    sort === SORT_OPTIONS.MATCH_COUNT
      ? b.count - a.count || a.matchName.localeCompare(b.matchName)
      : a.matchName.localeCompare(b.matchName),
  )

const SortIcon = ({ direction, active }) => (
  <svg
    className="sort-icon"
    viewBox="0 0 10 10"
    aria-hidden="true"
    focusable="false"
    fill={active ? 'currentColor' : 'none'}
  >
    <path d={direction === 'ascending' ? 'M5 1.5 9 8.5H1Z' : 'M5 8.5 1 1.5H9Z'} />
  </svg>
)

const ComponentNameMatrix = () => {
  const [sort, setSort] = useState(SORT_OPTIONS.COMPONENT_NAME)
  const sortedRows = sortRows(sort)

  return (
    <div
      className="component-name-matrix"
      role="region"
      aria-labelledby="component-name-matrix-title"
      tabIndex={0}
    >
      <table>
        <caption>
          <span id="component-name-matrix-title">
            Component names across {sourcesCount} UI sources
          </span>
          . The Component and Match column headers are buttons that sort the table.
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              aria-sort={sort === SORT_OPTIONS.COMPONENT_NAME ? 'ascending' : undefined}
            >
              <button type="button" onClick={() => setSort(SORT_OPTIONS.COMPONENT_NAME)}>
                Component
                <SortIcon direction="ascending" active={sort === SORT_OPTIONS.COMPONENT_NAME} />
              </button>
            </th>
            <th
              scope="col"
              aria-sort={sort === SORT_OPTIONS.MATCH_COUNT ? 'descending' : undefined}
            >
              <button type="button" onClick={() => setSort(SORT_OPTIONS.MATCH_COUNT)}>
                Match
                <SortIcon direction="descending" active={sort === SORT_OPTIONS.MATCH_COUNT} />
              </button>
            </th>
            {sources.map((source) => (
              <th key={source.name} scope="col">
                <a target="_blank" rel="noopener noreferrer" href={source.url}>
                  {source.name}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map(({ matchName, label, percentage }) => (
            <tr key={matchName}>
              <th scope="row">{label}</th>
              <td>
                {percentage}%
                <span className="percentage-bar" style={{ width: percentage + '%' }} />
              </td>
              {sources.map((source, index) => {
                const component = sourceComponentsByMatchName[index].get(matchName)

                if (!component) {
                  return <td key={source.name} className="not-found" />
                }

                return (
                  <td key={source.name} className="found">
                    {component.url ? (
                      <a target="_blank" rel="noopener noreferrer" href={component.url}>
                        {component.name}
                      </a>
                    ) : (
                      component.name
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ComponentNameMatrix
