// Kick chat events supply the display name but no profile image.
export function RollAvatar({ name }: { name: string }) {
  const hue = [197, 165, 251, 30, 330][(name.charCodeAt(0) + name.length) % 5] ?? 197
  return (
    <span aria-hidden className="cr-avatar" style={{ color: 'hsl(' + hue + ' 92% 79%)' }}>
      {Array.from(name)[0]?.toUpperCase()}
    </span>
  )
}
