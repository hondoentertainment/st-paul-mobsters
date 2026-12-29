import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** After an in-app link, show the linked entry, or the top of the new page. Back keeps its place. */
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    } else if (navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash, navigationType])

  return null
}
