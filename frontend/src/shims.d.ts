declare module 'vue-clipboard3' {
  export default function useClipboard(opts?: {
    toClipboard?: (text: string, container?: HTMLElement) => Promise<void>
    appendToBody?: boolean
  }): {
    toClipboard: (text: string, container?: HTMLElement) => Promise<void>
  }
}

declare module '@wangeditor/editor-for-vue' {
  import type { DefineComponent } from 'vue'
  export const Editor: DefineComponent<Record<string, unknown>>
  export const Toolbar: DefineComponent<Record<string, unknown>>
}
