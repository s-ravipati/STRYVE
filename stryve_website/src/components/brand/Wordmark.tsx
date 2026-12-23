import Mark from './Mark'

/** The official lockup: mark plus wordmark artwork, in ink or white. */
export default function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="lockup" data-light={light || undefined}>
      <Mark mono={light} />
      <img
        src={light ? '/brand/powerthru-wordmark.png' : '/brand/powerthru-wordmark-dark.png'}
        width={1206}
        height={76}
        alt="PowerThru"
      />
    </span>
  )
}
