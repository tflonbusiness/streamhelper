import { Box, LinearProgress, Skeleton, TablePagination, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'

export type SessionHistoryPagination = {
  count: number
  page: number
  onPageChange: (page: number) => void
  rowsPerPage: number
}

type SessionHistoryListProps = {
  children: React.ReactNode
  empty: boolean
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: SessionHistoryPagination
  showSectionTitle?: boolean
}

export function SessionHistoryList({
  children,
  empty,
  loading,
  emptyMessage,
  toolbar,
  pagination,
  showSectionTitle,
}: SessionHistoryListProps) {
  const { t } = useTranslation()

  return (
    <Box>
      {showSectionTitle || toolbar ? (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            mb: 1,
          }}
        >
          {showSectionTitle ? (
            <Typography component="h3" sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.secondary' }}>
              {t('common.otherSessionsTitle')}
            </Typography>
          ) : null}
          {toolbar}
        </Box>
      ) : null}
      <Box sx={{ height: 4 }}>
        {loading ? <LinearProgress aria-label={t('common.loading')} /> : null}
      </Box>
      {empty && !loading ? (
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ px: 2, py: 3, textAlign: 'center', bgcolor: 'action.hover', borderRadius: '16px' }}
        >
          {emptyMessage}
        </Typography>
      ) : (
        <Box
          aria-busy={loading}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 296px), 1fr))',
            gap: 1.5,
          }}
        >
          {empty ? (
            <>
              <Skeleton variant="rounded" height={140} />
              <Skeleton variant="rounded" height={140} />
            </>
          ) : children}
        </Box>
      )}
      {pagination && pagination.count > pagination.rowsPerPage ? (
        <TablePagination
          slots={{ root: 'div' }}
          sx={{ border: 0, width: '100%' }}
          count={pagination.count}
          page={pagination.page - 1}
          onPageChange={(_, newPage) => pagination.onPageChange(newPage + 1)}
          rowsPerPage={pagination.rowsPerPage}
          rowsPerPageOptions={[pagination.rowsPerPage]}
          labelRowsPerPage=""
          labelDisplayedRows={({ from, to, count }) =>
            count !== -1
              ? t('table.displayedRows', { from, to, count })
              : t('table.displayedRowsMoreThan', { to })
          }
        />
      ) : null}
    </Box>
  )
}
