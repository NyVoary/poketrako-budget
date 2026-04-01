# Nouvelles fonctionnalités de gestion des transactions et mois

## Vue d'ensemble
Trois nouvelles fonctionnalités ont été ajoutées pour améliorer la gestion des dépenses et des mois :

1. **Fiche de détail des transactions** — Voir tous les détails d'une dépense/revenu
2. **Report du solde positif** — Le solde restant du mois précédent est automatiquement reporté
3. **Notification des dettes non réglées** — Les charges imprevues non payées s'affichent comme notifications

---

## 1️⃣ Fiche de détail des transactions

### Qu'est-ce que c'est ?
Quand vous cliquez sur une transaction (dépense ou revenu) dans la liste du mois, un panneau s'affiche avec **tous les détails** :
- Date exacte
- Type (Dépense ou Revenu)
- Montant
- Catégorie
- Description/Note
- Statut (Normal, Imprévu non réglé, Réglé)

### Comment l'utiliser ?
1. Ouvrez un mois (page "Détail du mois")
2. Allez sur l'onglet **Calendrier** ou **Liste**
3. **Cliquez sur une transaction** dans la liste
4. Un panneau "Détail de la transaction" s'affiche à droite
5. Cliquez **"Fermer"** pour refermer le panneau

### Exemple
```
Vous avez fait une dépense "Courses" mais ne vous souvenez pas du montant exact
→ Cliquez sur la ligne "Courses"
→ Voyez : Date (15 Mars), Montant (-25 000Ar), Catégorie (Alimentation)
```

---

## 2️⃣ Report du solde positif du mois précédent

### Qu'est-ce que c'est ?
**Avant :** Quand vous clôturiez un mois et en créiez un nouveau, le solde restant du mois précédent disparaissait.

**Maintenant :** Le solde positif est **automatiquement reporté** comme un revenu dans le nouveau mois.

### Exemple concret
```
Mois de Mars 2025 :
- Revenu : 450 000Ar
- Dépenses : 350 000Ar
- Solde à la fin : 100 000Ar

→ Vous cloturez Mars et créez Avril avec 450 000Ar de revenu

Avant cette fonctionnalité :
  Avril commençait avec 450 000Ar (solde 100 000 perdu ❌)

Après cette fonctionnalité :
  Avril a maintenant :
  - Revenu initial : 450 000Ar
  + Transaction auto "Report : Solde Mars 2025" : 100 000Ar
  = Solde total : 550 000Ar ✅
```

### Comment ça fonctionne ?
1. Vous cloturez le mois courant
2. Un nouveau mois est créé automatiquement
3. Une transaction **revenu** "Report : Solde [Mois Précédent]" est créée
4. Cette transaction apparaît dans la liste des transactions du nouveau mois
5. Le solde calculé inclut automatiquement ce report

### Important
- Le report se fait **automatiquement** — vous n'avez rien à faire
- Le report n'apparaît que si le mois précédent avait un **solde positif**
- Si le mois précédent était en déficit, rien n'est reporté

---

## 3️⃣ Notification des dettes non réglées

### Qu'est-ce que c'est ?
**Avant :** Les dépenses imprevues non réglées du mois précédent étaient créées automatiquement comme des dépenses du nouveau mois.

**Maintenant :** Ces dettes s'affichent comme une **section de notification**. Vous pouvez les régler quand vous le souhaitez.

### Exemple d'utilisation

```
Situation :
- Mois de Mars : Vous avez une dépense imprevue de 50 000Ar
  (ex: réparation urgente) que vous ne réglez que partiellement.
- Vous cloturez Mars et créez Avril.

Avant :
  Une transaction "Report : Réparation..." de 50 000Ar apparaissait
  automatiquement dans Avril comme dépense ❌

Après :
  Une section "Dettes à régler" apparaît en haut du mois d'Avril
  avec une carte rouge affichant :
    "Réparation urgente (Mars 2025) — 50 000Ar"
  Vous cliquez "Régler maintenant" quand vous le désirez ✅
```

### Comment l'utiliser ?

**Si vous avez une dette non réglée :**

1. Ouvrez le mois actif
2. Vous verrez une section **"Dettes à régler"** en rouge sous les charges fixes
3. Chaque carte affiche :
   - La description de la dépense
   - Le mois d'où elle provient
   - Le montant restant à payer
   - La catégorie (si applicable)

4. Pour régler une dette :
   - Cliquez le bouton **"Régler maintenant"**
   - Une transaction de dépense est créée dans le mois courant
   - La dette originale est marquée comme **réglée**
   - Elle disparaît de la section

### Exemple pratique
```
Vous avez noté une réparation urgente le 10 Mars (50 000Ar)
comme imprevue non réglée.

Au mois d'Avril, vous voyez :
┌─────────────────────────────────────────────┐
│ ⚠️ Dettes à régler (1)                 Impayé
├─────────────────────────────────────────────┤
│ Réparation urgente                          │
│ Mars 2025                          50 000Ar │
│ [Régler maintenant]                         │
└─────────────────────────────────────────────┘

Vous cliquez "Régler maintenant"
→ Une transaction "Réparation urgente" est créée dans Avril
→ La dette disparaît de la section
→ Votre solde d'Avril est mis à jour
```

---

## Questions fréquentes

### Q: Le solde du mois précédent est reporté automatiquement, comment je le voie ?
**R:** Regardez la liste des transactions du nouveau mois. Vous verrez une ligne :
```
Date: [Date de création du mois]
Description: Report : Solde [Mois Précédent]
Montant: +[solde] Ar (en vert = revenu)
Type: Revenu
```

### Q: Si je n'ai pas assez d'argent pour régler une dette, que se passe-t-il ?
**R:** Vous pouvez laisser la dette dans la section "Dettes à régler". Elle restera visible jusqu'à ce que vous cliquiez "Régler maintenant".

### Q: Les dettes se reportent indefiniment si je ne les règle pas ?
**R:** Oui. Chaque mois, les dettes non réglées s'affichent dans la section "Dettes à régler". Vous devez les régler manuellement.

### Q: Comment distinguer une dépense normale d'une imprevue ?
**R:**
- **Dépense normale** → statut "Normal" (aucun badge spécial)
- **Dépense imprevue non réglée** → statut "Imprévu — X Ar" (badge rouge)
- **Dépense imprevue réglée** → statut "Réglé" (badge vert)

### Q: Je veux voir le détail d'une transaction, mais je ne la vois pas dans la liste ?
**R:**
- Vérifiez que vous êtes dans le bon mois
- Essayez de changer d'onglet (Calendrier ↔ Liste)
- Si la transaction appartient à un mois clos, vous pouvez la voir mais pas la modifier

---

## Glossaire

| Terme | Signification |
|-------|---------------|
| **Solde** | Montant d'argent restant = Revenu + Revenus additionnels - Dépenses |
| **Report** | Reporter du mois N au mois N+1 |
| **Imprévu** | Dépense non prévue (marked avec `is_unexpected`) |
| **Réglé** | Une dépense imprevue dont vous avez payé le montant |
| **Non réglé** | Une dépense imprevue que vous n'avez pas encore payée |
| **Dépense** | Argent qui sort (montant négatif) |
| **Revenu** | Argent qui rentre (montant positif) |

---

## Résumé des changements

| Avant | Après |
|-------|-------|
| Pas de détail au clic | Cliquez = détail de la transaction ✅ |
| Solde perdu au changement de mois | Solde automatiquement reporté ✅ |
| Dettes auto-créées en dépenses | Dettes = notifications à régler manuellement ✅ |
