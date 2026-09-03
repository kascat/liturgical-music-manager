export type ToastTipo = 'ok' | 'erro' | 'info' | ''

let timer: ReturnType<typeof setTimeout> | null = null

export const useAppToast = () => {
  const toast = useState<{ msg: string; tipo: ToastTipo }>('toast', () => ({ msg: '', tipo: '' }))

  function mostrarToast(msg: string, tipo: ToastTipo = 'ok') {
    toast.value = { msg, tipo }
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => { toast.value = { msg: '', tipo: '' } }, 3000)
  }

  return { toast, mostrarToast }
}
