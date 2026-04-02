export function useFormatMoney() {
  function formatMoney(amount: number | null | undefined): string {
    if (amount === null || amount === undefined) return '0 Ar'
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount) + ' Ar'
  }

  function formatMoneyShort(amount: number | null | undefined): string {
    if (amount === null || amount === undefined) return '0 Ar'
    const abs = Math.abs(amount)
    if (abs >= 1_000_000) {
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(amount / 1_000_000) + 'M Ar'
    }
    if (abs >= 1_000) {
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(amount / 1_000) + 'k Ar'
    }
    return formatMoney(amount)
  }

  return { formatMoney, formatMoneyShort }
}
