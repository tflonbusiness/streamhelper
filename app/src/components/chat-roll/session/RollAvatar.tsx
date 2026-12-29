import { useNickColor } from './nickname-color'

export function Nickname({ name }: { name: string }) {
  return <bdi style={{ color: useNickColor(name) }}>{name}</bdi>
}

export function RollAvatar({ name }: { name: string }) {
  return (
    <span aria-hidden className="cr-avatar" style={{ color: useNickColor(name) }}>
      {Array.from(name)[0]?.toUpperCase()}
    </span>
  )
}
