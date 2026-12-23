import { useEffect } from 'react'
import Close from '../sections/Close'
import Court from '../sections/Court'
import Evidence from '../sections/Evidence'
import Fit from '../sections/Fit'
import Session from '../sections/Session'
import Team from '../sections/Team'

export default function Home() {
  useEffect(() => {
    document.title = 'PowerThru: what a watch can’t tell you'
  }, [])
  return (
    <>
      <Court />
      <Session />
      <Fit />
      <Evidence />
      <Team />
      <Close />
    </>
  )
}
