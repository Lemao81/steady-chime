import { CHIME_SOUND_FILES, DEFAULT_SETTINGS } from '@/constants'
import { getSettings } from '@/storage/settings'
import type { ChimeSound } from '@/types'
import ChimeTray from '../../modules/chime-tray/src/ChimeTrayModule'

export function useChimeSoundPreview(): (sound: ChimeSound) => void {
  function preview(sound: ChimeSound): void {
    const volume = getSettings()?.chimeVolume ?? DEFAULT_SETTINGS.chimeVolume

    void ChimeTray?.playChimeSound(CHIME_SOUND_FILES[sound], volume).catch(() => undefined)
  }

  return preview
}
