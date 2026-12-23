import { createSvgIcon } from '@mui/material/utils'

function widgetIcon(name: string, artwork: React.ReactNode) {
  return createSvgIcon(
    <g transform="rotate(-10 12 12)" fillRule="evenodd">{artwork}</g>,
    name,
  )
}

export const BonusBuyIcon = widgetIcon('BonusBuy', <>
  <path d="M12 5.2C10 1.8 8.5 1 6.7 1A3.5 3.5 0 0 0 4 6.8H3A1.5 1.5 0 0 0 1.5 8.3V10a1.5 1.5 0 0 0 1.5 1.5h7.8V6.8h2.4v4.7H21a1.5 1.5 0 0 0 1.5-1.5V8.3A1.5 1.5 0 0 0 21 6.8h-1A3.5 3.5 0 0 0 17.3 1C15.5 1 14 1.8 12 5.2Z
           M10.3 6.8H8c-3.8 0-3.6-3.6-1.3-3.6 1.3 0 2.7 2 3.6 3.6Z
           M13.7 6.8H16c3.8 0 3.6-3.6 1.3-3.6-1.3 0-2.7 2-3.6 3.6Z" />
  <path d="M3 13h7.8v9H6a3 3 0 0 1-3-3Zm10.2 0H21v6a3 3 0 0 1-3 3h-4.8Z" />
</>)

export const PrizeWheelIcon = widgetIcon('PrizeWheel', <>
  <path d="M9.7 1h4.6a.8.8 0 0 1 .7 1.2l-2.3 4a.8.8 0 0 1-1.4 0L9 2.2A.8.8 0 0 1 9.7 1Z" />
  <circle cx="12" cy="13" r="2.1" />
  {Array.from({ length: 8 }, (_, index) => (
    <path
      key={index}
      transform={`rotate(${index * 45} 12 13)`}
      d="M12.8 9.4V3.5Q16 3.8 18.15 5.7L13.95 9.9Q13.4 9.55 12.8 9.4Z"
    />
  ))}
</>)

// The die doubles as a chat bubble. Cutouts keep the pips clear at sidebar size.
export const ChatRollIcon = widgetIcon('ChatRoll',
  <path
    d="M7 2.5h10a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5h-6.5l-4.2 2.8a.85.85 0 0 1-1.3-.72v-2.55A4.5 4.5 0 0 1 2.5 15V7A4.5 4.5 0 0 1 7 2.5Z
       M6 7.25a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0
       M14.7 7.25a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0
       M10.35 11a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0
       M6 14.75a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0
       M14.7 14.75a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0"
  />,
)

export const MediaInteractiveIcon = widgetIcon('MediaInteractive', <>
  <path d="M2 7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z
           M9 8.3a1 1 0 0 1 1.5-.86l6.1 3.7a1 1 0 0 1 0 1.72l-6.1 3.7A1 1 0 0 1 9 15.7Z" />
</>)

export const FirstReactionIcon = widgetIcon('FirstReaction', <>
  <path d="M14.2 1.9a1.2 1.2 0 0 1 2.1 1L14.4 9h5.3a1.2 1.2 0 0 1 .9 2L9.5 22a1.2 1.2 0 0 1-2-1.2L9.7 14H4.4a1.2 1.2 0 0 1-.9-2Z" />
  <path d="M3 6.5h3M17.5 17.5h3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
</>)

export const GrowingJackpotIcon = widgetIcon('GrowingJackpot', <>
  <path d="M14.5 3h6a1 1 0 0 1 1 1v6a.85.85 0 0 1-1.45.6l-2.1-2.1-5.1 5.1a1.5 1.5 0 0 1-2.1 0L8 10.85l-3.35 3.3a1.5 1.5 0 0 1-2.1-2.1l4.4-4.4a1.5 1.5 0 0 1 2.1 0l2.75 2.75 4.05-4.05-2-2A.8.8 0 0 1 14.5 3Z" />
  <rect x="3" y="16" width="4.6" height="6" rx="1.25" />
  <rect x="9.7" y="15.5" width="4.6" height="6.5" rx="1.25" />
  <rect x="16.4" y="12.5" width="4.6" height="9.5" rx="1.25" />
</>)

export const RedVsBlackIcon = widgetIcon('RedVsBlack', <>
  <path d="M2 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z
           M9 6.5l4 5-4 5-4-5Z" />
  <path d="M18 5.5l2.9.9a2 2 0 0 1 1.4 2.4L18.9 21a2 2 0 0 1-2.5 1.4l-2.3-.6A4 4 0 0 0 18 18Z" />
</>)

export const TowerIcon = widgetIcon('Tower',
  <path d="M3 3h4v3h3V3h4v3h3V3h4v6l-2 3v6l1.5 2a1.2 1.2 0 0 1-1 2h-5v-4a2.5 2.5 0 0 0-5 0v4h-5a1.2 1.2 0 0 1-1-2L5 18v-6L3 9Z
           M6.5 9h11v1.8h-11Z" />,
)

export const SafeCrackIcon = widgetIcon('SafeCrack', <>
  <path d="M3 12a3 3 0 0 1 3-3V7a6 6 0 0 1 12 0v2a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z
           M9 9V7a3 3 0 0 1 6 0v2Z
           M10.7 16a2.3 2.3 0 1 1 2.6 0v2a1.3 1.3 0 0 1-2.6 0Z" />
</>)

export const LimitIcon = widgetIcon('Limit',
  <path d="M5 2h14a1.5 1.5 0 0 1 0 3v1c0 3-2.1 4.6-4 6 1.9 1.4 4 3 4 6v1a1.5 1.5 0 0 1 0 3H5a1.5 1.5 0 0 1 0-3v-1c0-3 2.1-4.6 4-6-1.9-1.4-4-3-4-6V5a1.5 1.5 0 0 1 0-3Z
           M8 5h8v1a4 4 0 0 1-1 2.5H9A4 4 0 0 1 8 6Z
           M8 19l4-4 4 4Z" />,
)

export const MarathonIcon = widgetIcon('Marathon', <>
  <rect x="3" y="2" width="3" height="21" rx="1.5" />
  <path d="M5.5 3H21v12H5.5Z M6 3h5v4H6ZM16 3h5v4h-5ZM11 7h5v4h-5ZM6 11h5v4H6ZM16 11h5v4h-5Z" />
</>)
