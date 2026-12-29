import { createSlice } from "@reduxjs/toolkit";

/** @typedef {{ id: string, nom: string, prix: number }} ProduitPanier */
/** @typedef {ProduitPanier & { quantite: number }} ArticlePanier */
/** @typedef {{ articles: ArticlePanier[], enregistrement: boolean }} PanierState */

const panierSlice = createSlice({
  name: "panier",
  initialState: /** @type {PanierState} */ ({ articles: [], enregistrement: false }),
  reducers: {
    /** @param {PanierState} state @param {import("@reduxjs/toolkit").PayloadAction<ProduitPanier & { nombre?: number }>} action */
    ajouter: (state, { payload: { id, nom, prix, nombre = 1 } }) => {
      if (state.enregistrement || !Number.isSafeInteger(nombre) || nombre < 1) return;
      const article = state.articles.find((item) => item.id === id);
      if (article) article.quantite += nombre;
      else state.articles.push({ id, nom, prix, quantite: nombre });
    },
    /** @param {PanierState} state @param {import("@reduxjs/toolkit").PayloadAction<string>} action */
    diminuer: (state, { payload: id }) => {
      if (state.enregistrement) return;
      const index = state.articles.findIndex((item) => item.id === id);
      if (index === -1) return;
      if (state.articles[index].quantite === 1) state.articles.splice(index, 1);
      else state.articles[index].quantite -= 1;
    },
    /** @param {PanierState} state @param {import("@reduxjs/toolkit").PayloadAction<string>} action */
    retirer: (state, { payload: id }) => {
      if (state.enregistrement) return;
      state.articles = state.articles.filter((item) => item.id !== id);
    },
    vider: (state) => {
      state.articles = [];
    },
    commencerEnregistrement: (state) => {
      state.enregistrement = true;
    },
    terminerEnregistrement: (state) => {
      state.enregistrement = false;
    },
  },
});

export const {
  ajouter, diminuer, retirer, vider, commencerEnregistrement, terminerEnregistrement,
} = panierSlice.actions;
export default panierSlice.reducer;
