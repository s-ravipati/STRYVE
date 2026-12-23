const ROWS = [
  ['What it reads', 'Heart rate, pace, distance', 'One calf, compared with your warm-up', 'The raw electrical signal'],
  ['What you get', 'How hard your whole body worked', 'One clear message between sets', 'A plot for someone trained to read it'],
  ['Where it belongs', 'Every run, every day', 'Practice, during the drill', 'A lab or a clinic'],
]

export default function Fit() {
  return (
    <section id="fit" className="fit">
      <div className="wrap">
        <h2>Between the watch and the lab</h2>
        <p className="lede">
          Keep your watch. It’s good at what it does. PowerThru is for the question it can’t answer, without asking you
          to read an EMG plot mid-practice.
        </p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <td />
                <th scope="col">Smartwatch</th>
                <th scope="col" className="us">
                  PowerThru
                </th>
                <th scope="col">Lab EMG</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([h, a, b, c]) => (
                <tr key={h}>
                  <th scope="row">{h}</th>
                  <td data-col="Smartwatch">{a}</td>
                  <td data-col="PowerThru" className="us">
                    {b}
                  </td>
                  <td data-col="Lab EMG">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
