const MONTH_NAMES_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

const MONTH_NAMES_SHORT = [
  'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun',
  'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc',
]

const DAY_NAMES_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function useMonthNames() {
  function getMonthName(month: number): string {
    return MONTH_NAMES_FR[(month - 1) % 12] ?? ''
  }

  function getMonthShort(month: number): string {
    return MONTH_NAMES_SHORT[(month - 1) % 12] ?? ''
  }

  function getMonthLabel(year: number, month: number): string {
    return `${getMonthName(month)} ${year}`
  }

  return { MONTH_NAMES_FR, MONTH_NAMES_SHORT, DAY_NAMES_SHORT, getMonthName, getMonthShort, getMonthLabel }
}
