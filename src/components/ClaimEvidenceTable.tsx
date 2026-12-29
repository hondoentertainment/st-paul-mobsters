import { Link } from 'react-router-dom'
import type { MobstersEvidenceRow } from '../content/mobstersEvidenceTable'

type ClaimEvidenceTableProps = {
  rows: MobstersEvidenceRow[]
  caption?: string
}

export function ClaimEvidenceTable({ rows, caption }: ClaimEvidenceTableProps) {
  return (
    <div className="claim-evidence-table-wrap">
      {/* Phones restyle the rows as blocks, which drops table meaning unless the roles are spelled out. */}
      <table role="table" className="claim-evidence-table">
        {caption ? <caption>{caption}</caption> : null}
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Claim (summary)</th>
            <th role="columnheader" scope="col">Evidence read</th>
            <th role="columnheader" scope="col">CitationId keys</th>
            <th role="columnheader" scope="col">What would change our mind</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row, i) => (
            <tr role="row" key={i}>
              <td role="cell" data-label="Claim">{row.claim}</td>
              <td role="cell" data-label="Evidence">{row.strengthLabel}</td>
              <td role="cell" data-label="Sources">
                <ul className="claim-evidence-table__ids">
                  {row.citationIds.map((id) => (
                    <li key={id}>
                      <Link to={{ pathname: '/lookup', search: `?id=${encodeURIComponent(id)}` }}>
                        {id}
                      </Link>
                    </li>
                  ))}
                </ul>
              </td>
              <td role="cell" data-label="What would change our mind">{row.whatWouldFalsify}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
