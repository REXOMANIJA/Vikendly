/**
 * What the admin forms say when a save throws instead of answering (no signal, the server took too long,
 * or a new version of the site went live while the form was open). Without this the whole page crashed.
 */
export type SaveProblem = { message: string; reload: boolean };

export function saveProblem(oldVersion: boolean, kept: boolean): SaveProblem {
  const typed = kept ? ' Ono što ste uneli ostalo je na ovom uređaju.' : '';
  if (oldVersion) {
    return {
      message: `Sajt je u međuvremenu ažuriran, pa kuća nije sačuvana.${typed} Osvežite stranicu${kept ? ', dodirnite „Vratite ih“' : ''} i sačuvajte ponovo.`,
      reload: true,
    };
  }
  return {
    message: `Nema odgovora od sajta.${typed} Proverite internet i u listi kuća da li je kuća ipak sačuvana, pa pokušajte ponovo.`,
    reload: false,
  };
}
