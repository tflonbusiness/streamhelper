import { ExpandGlyph as ExpandMoreIcon } from '@/components/Icons'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  FormLabel,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { appScrollbarStyles } from '@/theme/scrollbar'

export const PageStack = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(4),
}))

export const RollActionBar = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'stretch',
  gap: theme.spacing(1),
  width: '100%',
  padding: theme.spacing(1.5),
  borderRadius: 20,
  border: '1px solid',
  borderColor: alpha(theme.palette.primary.main, 0.28),
  backgroundColor: alpha(theme.palette.primary.main, 0.06),
}))

export const RollKeyword = styled('mark')(({ theme }) => ({
  display: 'inline-block',
  maxWidth: '100%',
  color: theme.palette.primary.light,
  backgroundColor: alpha(theme.palette.primary.main, 0.13),
  borderRadius: 6,
  padding: theme.spacing(0.25, 0.75),
  fontWeight: 600,
  overflowWrap: 'anywhere',
}))

export const RollButton = styled(Button)(({ theme }) => ({
  flex: '0 0 auto',
  minWidth: 200,
  '&.MuiButton-sizeMedium': { minHeight: 44 },
  fontWeight: 600,
  fontSize: theme.typography.pxToRem(15),
  letterSpacing: '0.02em',
  boxShadow: theme.shadows[2],
  '&:hover': {
    boxShadow: theme.shadows[4],
  },
  '&.Mui-disabled': {
    boxShadow: 'none',
  },
}))

export const ListCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: '1px solid',
  borderColor: theme.palette.divider,
  borderRadius: 20,
  boxShadow: 'none',
  flex: 1,
  width: '100%',
  minWidth: 0,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
}))

export const ListCardContent = styled(CardContent)(({ theme }) => ({
  padding: theme.spacing(2),
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  '&:last-child': {
    paddingBottom: theme.spacing(2),
  },
}))

/** Fills a session workspace column so list bodies can scroll inside a fixed height. */
export const WorkspaceListCard = styled(ListCard)({
  flex: 1,
  width: '100%',
  minWidth: 0,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
})

export const WorkspaceListCardContent = styled(ListCardContent)({
  flex: 1,
  minHeight: 0,
})

/** Pinned section title row; stays visible while the body below scrolls. */
export const WorkspaceSectionHeader = styled(Box)(({ theme }) => ({
  flexShrink: 0,
  position: 'sticky',
  top: 0,
  zIndex: 1,
  marginLeft: theme.spacing(-2),
  marginRight: theme.spacing(-2),
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  paddingBottom: theme.spacing(1.5),
  marginBottom: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& > div:first-of-type': {
    marginBottom: 0,
  },
}))

export const WorkspaceSectionScrollBody = styled(Box)(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  overflowX: 'hidden',
  overflowY: 'auto',
  ...appScrollbarStyles(theme),
}))

export const ListHeaderStack = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(2),
}))

export const ListTitle = styled(Typography)({
  fontWeight: 600,
})

export const EmptyListText = styled(Typography)(({ theme }) => ({
  paddingBottom: theme.spacing(2),
}))

export const ListRowsStack = styled(Stack)(({ theme }) => ({
  containerType: 'inline-size',
  gap: theme.spacing(1),
  flex: 1,
  minHeight: 0,
  overflowX: 'hidden',
  overflowY: 'auto',
  ...appScrollbarStyles(theme),

}))

export const ListRowStack = styled(Stack)(({ theme }) => ({
  '@keyframes roll-arrival': {
    from: { backgroundColor: alpha(theme.palette.success.main, 0.18) },
  },
  flexWrap: 'wrap',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(1),
  paddingLeft: theme.spacing(1.5),
  paddingRight: theme.spacing(1.5),
  paddingTop: theme.spacing(1),
  paddingBottom: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.text.primary, 0.04),
  border: '1px solid',
  borderColor: theme.palette.divider,
}))

export const ListRowPrimaryStack = styled(Stack)({
  flex: '1 1 104px',
  minWidth: 0,
})

export const ListRowNameTooltipWrap = styled('span')({
  display: 'block',
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
})

export const ListRowName = styled(Typography)({
  overflowWrap: 'anywhere',
  fontWeight: 500,
})

export const ListRowMeta = styled(Typography)({
  flexShrink: 0,
  minWidth: 0,
  display: 'inline-flex',
  alignItems: 'center',
  lineHeight: 1.43,
})

export const ListRowMetaTooltipWrap = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  lineHeight: 0,
})

export const ParticipantExtraStack = styled(Stack)(({ theme }) => ({
  flexWrap: 'wrap',
  maxWidth: '100%',
  order: 1,
  flexBasis: '100%',
  '@container (min-width: 340px)': {
    order: 0,
    flexBasis: 'auto',
    maxWidth: '54%',
  },
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  flexShrink: 0,
}))

export const RoleTagChip = styled(Chip)(({ theme }) => ({
  height: 24,
  fontSize: '0.75rem',
  fontWeight: 500,
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  color: theme.palette.text.secondary,
  border: '1px solid',
  borderColor: alpha(theme.palette.text.primary, 0.1),
}))

export const CoefficientChip = styled(Chip)(({ theme }) => ({
  height: 24,
  fontSize: '0.75rem',
  fontWeight: 500,
  backgroundColor: alpha(theme.palette.info.light, 0.12),
  color: theme.palette.info.light,
  border: '1px solid',
  borderColor: alpha(theme.palette.info.light, 0.24),
}))

export const SettingsLeftPanel = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(2),
  height: '100%',
}))

export const SettingsGroupPanel = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1.5),
  borderRadius: 16,
  overflowWrap: 'anywhere',
  '& .MuiSwitch-root': { margin: 0 },
  border: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: alpha(theme.palette.background.default, 0.55),
}))

export const SettingsGroupTitle = styled(Typography)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  color: theme.palette.text.secondary,
  fontWeight: 600,
  fontSize: '0.9375rem',
  marginBottom: theme.spacing(1.25),
  '& .MuiSvgIcon-root': {
    fontSize: '1rem',
    opacity: 0.85,
  },
}))

export const SettingsGroupTitleButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded: boolean }>(({ theme, expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  width: '100%',
  margin: 0,
  marginBottom: expanded ? theme.spacing(2) : 0,
  minHeight: 24,
  padding: 0,
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  textAlign: 'left',
  color: 'inherit',
  borderRadius: theme.shape.borderRadius,
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}))

export const SettingsGroupTitleMain = styled(SettingsGroupTitle)({
  marginBottom: 0,
  flex: 1,
  minWidth: 0,
})

export const SettingsGroupExpandIcon = styled(ExpandMoreIcon, {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded: boolean }>(({ theme, expanded }) => ({
  flexShrink: 0,
  fontSize: '1.25rem',
  color: theme.palette.text.secondary,
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shorter,
  }),
  transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
}))

export const SettingsToggleCard = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  padding: theme.spacing(0.5, 0),
  '& > .MuiSwitch-root': { order: 1 },
}))

export const SettingsToggleCardColumn = styled(SettingsToggleCard)({
  flexDirection: 'column',
  alignItems: 'stretch',
})

export const SettingsToggleCardRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row-reverse',
  alignItems: 'center',
  gap: theme.spacing(1),
}))

export const SettingsToggleCopy = styled(Box)({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
})

/** Dependent control in the same card, below the toggle row. */
export const SettingsToggleNestedField = styled(Box)(({ theme }) => ({
  paddingTop: theme.spacing(2),
  width: '100%',
}))

export const SettingsSectionLabel = styled(Typography)(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.secondary,
  fontWeight: 600,
  marginBottom: theme.spacing(0.75),
  fontSize: '0.8125rem',
}))

export const CombineFormLabel = styled(FormLabel)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: '0.8125rem',
  fontWeight: 600,
  marginBottom: theme.spacing(0.5),
}))

export const CombineRadioGroup = styled(RadioGroup)(({ theme }) => ({
  marginLeft: theme.spacing(-0.5),
}))

export const CombineOption = styled(FormControlLabel)(({ theme }) => ({
  marginRight: theme.spacing(2),
}))

export const ExclusionToggleRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  marginTop: theme.spacing(0.5),
}))

export const ExclusionToggleLabel = styled(Typography)({
  fontWeight: 500,
})

export const RolesSection = styled(Box)({})

export const RoleRowStack = styled(Stack, {
  shouldForwardProp: (prop) => prop !== 'enabled',
})<{ enabled?: boolean }>(({ theme, enabled = true }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  paddingLeft: theme.spacing(1),
  paddingRight: theme.spacing(1),
  paddingTop: theme.spacing(0.5),
  paddingBottom: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  border: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: theme.palette.background.paper,
  opacity: enabled ? 1 : 0.65,
  flexWrap: 'wrap',
}))

export const RoleLabel = styled(Typography)({
  overflowWrap: 'anywhere',
  flex: 1,
  minWidth: 0,
  fontWeight: 500,
})

export const KeywordField = styled(TextField)(({ theme }) => ({
  width: '100%',
  '& .MuiOutlinedInput-root': {
    backgroundColor: theme.palette.background.default,
  },
  '& .MuiFormHelperText-root': {
    minHeight: 20,
    margin: 0,
    marginTop: theme.spacing(0.5),
  },
}))

export const RoleWeightField = styled(TextField)(({ theme }) => ({
  width: 92,
  flexShrink: 0,
  '@container (max-width: 216px)': { width: '100%' },
  '& .MuiOutlinedInput-root': {
    backgroundColor: theme.palette.background.default,
    fontSize: '0.8125rem',
  },
}))
