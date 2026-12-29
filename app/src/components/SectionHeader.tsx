import { TableGlyph as TableRowsIcon } from '@/components/Icons'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography, { type TypographyProps } from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import { IconTile, type IconTileVariant, type TileIcon } from '@/components/IconTile'

export const sectionTableIcon: TileIcon = TableRowsIcon

export const SectionDivider = styled(Divider)(({ theme }) => ({
  marginLeft: theme.spacing(-3),
  marginRight: theme.spacing(-3),
  marginTop: theme.spacing(2),
  marginBottom: theme.spacing(1),
}))

const StyledHeaderRow = styled(Stack, {
  shouldForwardProp: (prop) => prop !== 'showDivider' && prop !== 'hasDescription',
})<{ showDivider?: boolean; hasDescription?: boolean }>(
  ({ theme, showDivider, hasDescription }) => ({
    alignItems: hasDescription ? 'flex-start' : 'center',
    justifyContent: 'space-between',
    marginBottom: showDivider ? 0 : theme.spacing(2),
  }),
)

const StyledHeaderMain = styled(Stack, {
  shouldForwardProp: (prop) => prop !== 'hasDescription',
})<{ hasDescription?: boolean }>(({ theme, hasDescription }) => ({
  flexDirection: 'row',
  flex: '1 1 min-content',
  minWidth: 'min(100%, 176px)',
  gap: theme.spacing(1.5),
  alignItems: hasDescription ? 'flex-start' : 'center',
  minHeight: hasDescription ? undefined : 40,
}))

const StyledHeaderText = styled(Stack)({ minWidth: 0, overflowWrap: 'anywhere' })

const StyledTitle = styled(Typography)<TypographyProps>({
  fontWeight: 600,
  fontSize: '1.125rem',
  lineHeight: 1.25,
})

const StyledDescription = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  marginTop: theme.spacing(0.5),
  lineHeight: 1.5,
  display: 'block',
  whiteSpace: 'normal',
  wordBreak: 'break-word',
  color: theme.palette.text.secondary,
}))

type SectionHeaderProps = {
  title: string
  description?: string
  icon: TileIcon
  iconVariant?: IconTileVariant
  action?: React.ReactNode
  titleComponent?: React.ElementType
  showDivider?: boolean
}

export function SectionHeader({
  title,
  description,
  icon,
  iconVariant = 'primary',
  action,
  titleComponent = 'h2',
  showDivider = true,
}: SectionHeaderProps) {
  const hasDescription = Boolean(description?.trim())

  return (
    <>
      <StyledHeaderRow
        direction="row"
        useFlexGap
        sx={{ flexWrap: 'wrap', gap: 1.5 }}
        showDivider={showDivider}
        hasDescription={hasDescription}
      >
        <StyledHeaderMain hasDescription={hasDescription}>
          <IconTile icon={icon} variant={iconVariant} />
          <StyledHeaderText>
            <StyledTitle variant="subtitle1" component={titleComponent}>
              {title}
            </StyledTitle>
            {description ? (
              <StyledDescription variant="caption">{description}</StyledDescription>
            ) : null}
          </StyledHeaderText>
        </StyledHeaderMain>
        {action ?? null}
      </StyledHeaderRow>
      {showDivider ? <SectionDivider /> : null}
    </>
  )
}
