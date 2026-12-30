import { NativeModule, requireOptionalNativeModule } from 'expo'

declare class ChimeTrayModule extends NativeModule {
  playChimeSound(soundFile: string, volume: number, volumeReference: string): Promise<void>
}

export default requireOptionalNativeModule<ChimeTrayModule>('ChimeTray')
