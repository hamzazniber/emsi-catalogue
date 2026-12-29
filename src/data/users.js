// Comptes de démonstration locale uniquement.
export const users = [
  { id: 1, nom: "Utilisateur démo", login: "demo", motDePasse: "emsi123" },
  { id: 2, nom: "Administrateur", login: "admin", motDePasse: "admin123" },
  { id: 3, nom: "EMSI", login: "emsi", motDePasse: "emsi123" },
];

export function verifierLogin(identifiant, motDePasse) {
  return users.find(
    (user) => user.login === identifiant && user.motDePasse === motDePasse
  ) ?? null;
}
