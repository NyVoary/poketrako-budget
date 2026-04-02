import { Capacitor } from '@capacitor/core'

type HapticStyle = 'light' | 'medium' | 'heavy'

export function useHaptics() {
  async function impact(style: HapticStyle = 'light') {
    if (!Capacitor.isNativePlatform()) return
    try {
      const { Haptics, ImpactStyle } = await import('@capacitor/haptics')
      const styleMap: Record<HapticStyle, typeof ImpactStyle[keyof typeof ImpactStyle]> = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy,
      }
      await Haptics.impact({ style: styleMap[style] })
    } catch {
      // Haptics not available
    }
  }

  async function notification(type: 'success' | 'warning' | 'error' = 'success') {
    if (!Capacitor.isNativePlatform()) return
    try {
      const { Haptics, NotificationType } = await import('@capacitor/haptics')
      const typeMap = {
        success: NotificationType.Success,
        warning: NotificationType.Warning,
        error: NotificationType.Error,
      }
      await Haptics.notification({ type: typeMap[type] })
    } catch {
      // Haptics not available
    }
  }

  return { impact, notification }
}
