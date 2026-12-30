import type { Language, Strings } from '@/types'

export const CATALOG: Record<Language, Strings> = {
  en: {
    tabs: { home: 'Home', settings: 'Settings' },
    home: {
      nextChime: 'Next Chime',
      noNextChime: '—',
      tomorrow: 'tomorrow',
      activate: 'Activate',
      pause: 'Pause',
      summary: (interval, activeWindow, chimeSound) =>
        `Every ${interval} · ${activeWindow} · ${chimeSound}`,
    },
    settings: {
      interval: 'Interval',
      activeWindowStart: 'Active from',
      activeWindowEnd: 'Active until',
      chimeSound: 'Chime Sound',
      playChimeSound: 'Play Chime Sound',
      chimeVolume: 'Volume',
      decreaseChimeVolume: 'Decrease volume',
      increaseChimeVolume: 'Increase volume',
      volumeReference: 'Volume relative to',
      chimeDuringOtherAudio: 'Chime during other audio',
      vibrateWithSound: 'Vibrate with sound',
      vibrateInVibrateMode: 'Vibrate in vibrate mode',
      slotLimitExceeded: (maxSlots) =>
        `That would be more than ${maxSlots} Chimes a day. Choose a longer Interval or a shorter Active Window.`,
    },
    permissions: {
      notificationsDenied:
        'Notifications are turned off for SteadyChime, so it stays Paused. Turn them on in the system settings to activate it.',
      exactAlarmsDenied:
        'Chimes may be a few minutes late while “Alarms & reminders” is not allowed for SteadyChime.',
      openSystemSettings: 'Open settings',
    },
    notifications: { playingChime: 'Playing Chime' },
    chimeSounds: {
      'soft-bell': 'Soft Bell',
      'boxing-bell': 'Boxing Bell',
      'triangle-chime': 'Triangle Chime',
      'jaw-harp': 'Jaw Harp',
      'harmonic-guitar': 'Harmonic Guitar',
      'boom-piano': 'Boom Piano',
      glockenspiel: 'Glockenspiel',
      'singing-bowl': 'Singing Bowl',
      vibraphone: 'Vibraphone',
      marimba: 'Marimba',
      'tubular-bell': 'Tubular Bell',
    },
    volumeReferences: { alarm: 'Alarm volume', notification: 'Notification volume' },
    units: { minutes: 'min', hours: 'h' },
  },
  de: {
    tabs: { home: 'Start', settings: 'Einstellungen' },
    home: {
      nextChime: 'Nächstes Signal',
      noNextChime: '—',
      tomorrow: 'morgen',
      activate: 'Aktivieren',
      pause: 'Pausieren',
      summary: (interval, activeWindow, chimeSound) =>
        `Alle ${interval} · ${activeWindow} · ${chimeSound}`,
    },
    settings: {
      interval: 'Intervall',
      activeWindowStart: 'Aktiv ab',
      activeWindowEnd: 'Aktiv bis',
      chimeSound: 'Signalton',
      playChimeSound: 'Signalton abspielen',
      chimeVolume: 'Lautstärke',
      decreaseChimeVolume: 'Lautstärke verringern',
      increaseChimeVolume: 'Lautstärke erhöhen',
      volumeReference: 'Lautstärke relativ zu',
      chimeDuringOtherAudio: 'Signal bei anderer Wiedergabe',
      vibrateWithSound: 'Mit Ton vibrieren',
      vibrateInVibrateMode: 'Im Vibrationsmodus vibrieren',
      slotLimitExceeded: (maxSlots) =>
        `Das wären mehr als ${maxSlots} Signale am Tag. Wähle ein längeres Intervall oder einen kürzeren aktiven Zeitraum.`,
    },
    permissions: {
      notificationsDenied:
        'Benachrichtigungen sind für SteadyChime ausgeschaltet, deshalb bleibt es pausiert. Schalte sie in den Systemeinstellungen ein, um es zu aktivieren.',
      exactAlarmsDenied:
        'Signale können ein paar Minuten zu spät kommen, solange „Wecker und Erinnerungen“ für SteadyChime nicht erlaubt ist.',
      openSystemSettings: 'Einstellungen öffnen',
    },
    notifications: { playingChime: 'Signal wird abgespielt' },
    chimeSounds: {
      'soft-bell': 'Sanfte Glocke',
      'boxing-bell': 'Boxglocke',
      'triangle-chime': 'Triangel',
      'jaw-harp': 'Maulharfe',
      'harmonic-guitar': 'Gitarre Harmonisch',
      'boom-piano': 'Boom Piano',
      glockenspiel: 'Glockenspiel',
      'singing-bowl': 'Klangschale',
      vibraphone: 'Vibraphon',
      marimba: 'Marimba',
      'tubular-bell': 'Röhrenglocke',
    },
    volumeReferences: {
      alarm: 'Weckerlautstärke',
      notification: 'Benachrichtigungslautstärke',
    },
    units: { minutes: 'Min.', hours: 'Std.' },
  },
}
