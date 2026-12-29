// Abandonne une requête trop longue pour ne pas bloquer l'écran.
export function avecDelai(promesse, duree = 5000) {
  let minuterie;
  const limite = new Promise((_, reject) => {
    minuterie = setTimeout(() => reject(new Error("Délai dépassé.")), duree);
  });
  return Promise.race([promesse, limite]).finally(() => clearTimeout(minuterie));
}
