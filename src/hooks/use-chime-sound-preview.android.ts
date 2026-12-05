import { CHIME_SOUND_FILES } from '@/constants'
import type { ChimeSound, ChimeSoundPreview, ChimeVolume } from '@/types'
import ChimeTray from '../../modules/chime-tray/src/ChimeTrayModule'

export function useChimeSoundPreview(): ChimeSoundPreview {
  function preview(sound: ChimeSound, volume: ChimeVolume): void {
    void ChimeTray?.playChimeSound(CHIME_SOUND_FILES[sound], volume).catch(() => undefined)
  }

  return preview
}
