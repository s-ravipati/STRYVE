const SCORES = [
  { name: 'Our neural network', v: 0.47 },
  { name: 'Our simpler model', v: 0.46 },
  { name: 'Always guessing the most common answer', v: 0.17, base: true },
]

export default function Evidence() {
  return (
    <section id="evidence" className="evidence">
      <div className="wrap">
        <h2>What we know, and what we don’t</h2>
        <div className="ev-grid">
          <figure>
            <figcaption>
              <h3>Can a model spot fatigue in someone it’s never seen?</h3>
              <p>
                We trained on a public EMG data set of 13 people, holding out one person at a time and testing on them.
                Each score is a macro F1 across three classes, where 1.0 is perfect.
              </p>
            </figcaption>
            <ul className="chart">
              {SCORES.map((s) => (
                <li key={s.name} data-base={s.base || undefined}>
                  <span>{s.name}</span>
                  <div>
                    <i style={{ width: `${s.v * 100}%` }} />
                    <b>{s.v.toFixed(2)}</b>
                  </div>
                </li>
              ))}
            </ul>
            <p>
              Better than guessing, and a long way from finished. The two models are so close that the simpler one may be
              the right choice.
            </p>
          </figure>
          <div className="ledger">
            <div>
              <h3>Done</h3>
              <ul>
                <li>A third version of the sensor board</li>
                <li>Fatigue experiments on public EMG data</li>
              </ul>
            </div>
            <div>
              <h3>Not proven yet</h3>
              <ul>
                <li>A clean signal from our band during a basketball drill</li>
                <li>Those model scores on data from our own band</li>
                <li>That calf EMG adds anything motion alone can’t show</li>
                <li>
                  Predicting cramps. They’re the reason we started, but spotting fatigue and predicting a cramp are two
                  different problems.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
